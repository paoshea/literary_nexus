import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { IncomingMessage } from "http";
import { URL } from "url";
import session from "express-session";
import { createHash } from "crypto";

// Message types for real-time collaboration
export interface CollaborativeEditMessage {
  type: 'collaborative_edit';
  documentId: number;
  userId: string;
  operation: 'insert' | 'delete' | 'replace' | 'format';
  position: number;
  content?: string;
  length?: number;
  version: number;
  timestamp: number;
}

export interface DocumentStatusMessage {
  type: 'document_status';
  documentId: number;
  activeUsers: Array<{
    userId: string;
    displayName: string;
    profileImageUrl?: string;
    cursorPosition: number;
    isTyping: boolean;
  }>;
  version: number;
}

export interface CommentMessage {
  type: 'document_comment';
  documentId: number;
  userId: string;
  commentId: number;
  content: string;
  position: number;
  selectedText?: string;
  commentType: 'comment' | 'suggestion' | 'question';
}

export interface LiveReadingMessage {
  type: 'live_reading_sync';
  sessionId: number;
  currentPage: number;
  readingProgress: number;
  hostId: string;
  participantCount: number;
}

export interface QASessionMessage {
  type: 'qa_session';
  sessionId: number;
  messageType: 'chat' | 'question' | 'answer' | 'system';
  userId?: string;
  displayName: string;
  content: string;
  isHighlighted?: boolean;
}

type WebSocketMessage = 
  | CollaborativeEditMessage 
  | DocumentStatusMessage 
  | CommentMessage 
  | LiveReadingMessage 
  | QASessionMessage;

interface ConnectedClient {
  ws: WebSocket;
  userId: string;
  displayName: string;
  rooms: Set<string>;
  lastActivity: Date;
  isAuthenticated: boolean;
  sessionId?: string;
  ipAddress: string;
  userAgent: string;
  connectionAttempts: number;
}

export class RealtimeCollaborationService {
  private wss: WebSocketServer;
  private clients = new Map<string, ConnectedClient>();
  private rooms = new Map<string, Set<string>>(); // roomId -> Set of connectionIds
  private documentVersions = new Map<number, number>(); // documentId -> version
  private typingUsers = new Map<string, Set<string>>(); // roomId -> Set of userIds
  private rateLimitMap = new Map<string, { count: number; lastReset: number }>(); // IP -> rate limit data
  private failedAuthAttempts = new Map<string, { count: number; lastAttempt: number }>(); // IP -> failed attempts
  private sessionStore: any; // Express session store reference

  constructor(server: Server, sessionStore?: any) {
    this.sessionStore = sessionStore;
    this.wss = new WebSocketServer({ 
      server, 
      path: '/ws/collaboration',
      perMessageDeflate: false
    });

    this.setupWebSocketServer();
    this.startCleanupInterval();
    this.startRateLimitCleanup();
  }

  private setupWebSocketServer() {
    this.wss.on('connection', (ws: WebSocket, request: IncomingMessage) => {
      const connectionId = this.generateConnectionId();
      const clientIP = this.getClientIP(request);
      const userAgent = request.headers['user-agent'] || 'unknown';
      
      // Rate limiting check
      if (!this.checkRateLimit(clientIP)) {
        this.logSecurityEvent('RATE_LIMIT_EXCEEDED', { ip: clientIP, userAgent });
        ws.close(1008, 'Rate limit exceeded');
        return;
      }
      
      // Initialize client with minimal data until authenticated
      this.clients.set(connectionId, {
        ws,
        userId: '',
        displayName: '',
        rooms: new Set(),
        lastActivity: new Date(),
        isAuthenticated: false,
        ipAddress: clientIP,
        userAgent,
        connectionAttempts: 0
      });
      
      ws.on('message', async (data) => {
        try {
          const message = JSON.parse(data.toString());
          
          // Require authentication for all messages except 'authenticate'
          if (message.type !== 'authenticate' && !this.isClientAuthenticated(connectionId)) {
            this.logSecurityEvent('UNAUTHENTICATED_MESSAGE_ATTEMPT', { 
              connectionId, 
              messageType: message.type, 
              ip: clientIP 
            });
            ws.send(JSON.stringify({
              type: 'auth_required',
              message: 'Authentication required'
            }));
            return;
          }
          
          await this.handleMessage(connectionId, ws, message);
        } catch (error) {
          console.error('Error handling WebSocket message:', error);
          this.logSecurityEvent('MESSAGE_PARSE_ERROR', { connectionId, error: error instanceof Error ? error.message : 'Unknown error' });
          ws.send(JSON.stringify({
            type: 'error',
            message: 'Invalid message format'
          }));
        }
      });

      ws.on('close', () => {
        this.handleDisconnection(connectionId);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.logSecurityEvent('WEBSOCKET_ERROR', { connectionId, error: error instanceof Error ? error.message : 'Unknown error' });
        this.handleDisconnection(connectionId);
      });

      // Send welcome message with security notice
      ws.send(JSON.stringify({
        type: 'connection_established',
        connectionId,
        timestamp: Date.now(),
        message: 'Authentication required to proceed'
      }));
    });
  }

  private async handleMessage(connectionId: string, ws: WebSocket, message: any) {
    switch (message.type) {
      case 'authenticate':
        await this.handleAuthentication(connectionId, ws, message);
        break;
      case 'join_document':
        await this.handleJoinDocument(connectionId, message);
        break;
      case 'leave_document':
        await this.handleLeaveDocument(connectionId, message);
        break;
      case 'collaborative_edit':
        await this.handleCollaborativeEdit(connectionId, message);
        break;
      case 'cursor_position':
        await this.handleCursorPosition(connectionId, message);
        break;
      case 'typing_status':
        await this.handleTypingStatus(connectionId, message);
        break;
      case 'document_comment':
        await this.handleDocumentComment(connectionId, message);
        break;
      case 'join_reading_session':
        await this.handleJoinReadingSession(connectionId, message);
        break;
      case 'reading_progress':
        await this.handleReadingProgress(connectionId, message);
        break;
      case 'qa_message':
        await this.handleQAMessage(connectionId, message);
        break;
      default:
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Unknown message type'
        }));
    }
  }

  private async handleAuthentication(connectionId: string, ws: WebSocket, message: any) {
    const client = this.clients.get(connectionId);
    if (!client) {
      ws.close(1008, 'Invalid connection');
      return;
    }
    
    try {
      // Validate required authentication fields
      if (!message.sessionToken && !message.sessionId) {
        this.handleAuthFailure(connectionId, client.ipAddress, 'Missing session credentials');
        return;
      }
      
      // Prevent too many authentication attempts
      client.connectionAttempts++;
      if (client.connectionAttempts > 3) {
        this.logSecurityEvent('EXCESSIVE_AUTH_ATTEMPTS', { 
          connectionId, 
          ip: client.ipAddress,
          attempts: client.connectionAttempts 
        });
        ws.close(1008, 'Too many authentication attempts');
        return;
      }
      
      // Validate session token/cookie
      const validatedUser = await this.validateSessionAuthentication(message);
      if (!validatedUser) {
        this.handleAuthFailure(connectionId, client.ipAddress, 'Invalid session');
        return;
      }
      
      // Additional security: Verify user still exists and is active
      const user = await storage.getUser(validatedUser.userId);
      if (!user) {
        this.handleAuthFailure(connectionId, client.ipAddress, 'User not found');
        return;
      }
      
      // Check if user account is suspended or banned (using subscriptionTier as proxy for account status)
      if (user.subscriptionTier === 'suspended' || user.subscriptionTier === 'banned') {
        this.logSecurityEvent('SUSPENDED_USER_ACCESS_ATTEMPT', { 
          userId: user.id, 
          ip: client.ipAddress,
          subscriptionStatus: user.subscriptionTier 
        });
        ws.send(JSON.stringify({
          type: 'auth_error',
          message: 'Account access restricted'
        }));
        ws.close(1008, 'Account restricted');
        return;
      }
      
      // Successfully authenticated - update client
      client.userId = user.id;
      client.displayName = `${user.firstName} ${user.lastName}`;
      client.isAuthenticated = true;
      client.sessionId = message.sessionId;
      client.lastActivity = new Date();
      
      // Log successful authentication
      this.logSecurityEvent('WEBSOCKET_AUTH_SUCCESS', { 
        userId: user.id, 
        connectionId, 
        ip: client.ipAddress 
      });
      
      // Reset failed attempts for this IP
      this.failedAuthAttempts.delete(client.ipAddress);
      
      ws.send(JSON.stringify({
        type: 'authenticated',
        userId: user.id,
        displayName: client.displayName,
        sessionId: client.sessionId
      }));
      
    } catch (error) {
      console.error('Authentication error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.handleAuthFailure(connectionId, client.ipAddress, `Authentication failed: ${errorMessage}`);
    }
  }

  private async handleJoinDocument(connectionId: string, message: any) {
    const client = this.clients.get(connectionId);
    if (!client || !client.isAuthenticated) {
      this.logSecurityEvent('UNAUTHENTICATED_ROOM_ACCESS', { connectionId, documentId: message.documentId });
      return;
    }
    
    // Validate document access authorization
    const hasAccess = await this.validateDocumentAccess(client.userId, message.documentId);
    if (!hasAccess) {
      this.logSecurityEvent('UNAUTHORIZED_DOCUMENT_ACCESS', { 
        userId: client.userId, 
        documentId: message.documentId,
        ip: client.ipAddress 
      });
      client.ws.send(JSON.stringify({
        type: 'access_denied',
        message: 'Access denied to this document'
      }));
      return;
    }

    const roomId = `doc_${message.documentId}`;
    
    // Add client to room
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }
    this.rooms.get(roomId)!.add(connectionId);
    client.rooms.add(roomId);
    
    // Log successful room join
    this.logSecurityEvent('DOCUMENT_ROOM_JOINED', { 
      userId: client.userId, 
      documentId: message.documentId,
      connectionId 
    });

    // Update database with online status
    try {
      await storage.updateDocumentCollaboratorStatus(
        message.documentId,
        client.userId,
        true,
        connectionId
      );

      // Get current document version
      const document = await storage.getCollaborativeDocument(message.documentId);
      if (document) {
        this.documentVersions.set(message.documentId, document?.version || 1);
      }

      // Broadcast updated participant list
      await this.broadcastDocumentStatus(message.documentId);

      client.ws.send(JSON.stringify({
        type: 'joined_document',
        documentId: message.documentId,
        version: document?.version || 1,
        content: document?.content || '',
        participants: await this.getDocumentParticipants(message.documentId)
      }));
    } catch (error) {
      console.error('Error joining document:', error);
    }
  }

  private async handleLeaveDocument(connectionId: string, message: any) {
    const client = this.clients.get(connectionId);
    if (!client) return;

    const roomId = `doc_${message.documentId}`;
    
    // Remove client from room
    if (this.rooms.has(roomId)) {
      this.rooms.get(roomId)!.delete(connectionId);
      if (this.rooms.get(roomId)!.size === 0) {
        this.rooms.delete(roomId);
      }
    }
    client.rooms.delete(roomId);

    // Update database with offline status
    try {
      await storage.updateDocumentCollaboratorStatus(
        message.documentId,
        client.userId,
        false
      );

      // Broadcast updated participant list
      await this.broadcastDocumentStatus(message.documentId);
    } catch (error) {
      console.error('Error leaving document:', error);
    }
  }

  private async handleCollaborativeEdit(connectionId: string, message: CollaborativeEditMessage) {
    const client = this.clients.get(connectionId);
    if (!client) return;

    try {
      // Validate edit operation
      const currentVersion = this.documentVersions.get(message.documentId) || 1;
      if (message.version !== currentVersion) {
        client.ws.send(JSON.stringify({
          type: 'version_conflict',
          documentId: message.documentId,
          currentVersion,
          yourVersion: message.version
        }));
        return;
      }

      // Apply edit to database
      const newVersion = await storage.applyDocumentEdit({
        documentId: message.documentId,
        userId: client.userId,
        operation: message.operation,
        position: message.position,
        content: message.content,
        length: message.length || 0,
        version: currentVersion
      });

      // Update version tracking
      this.documentVersions.set(message.documentId, newVersion);

      // Broadcast edit to all clients in the document room
      const roomId = `doc_${message.documentId}`;
      const broadcastMessage: CollaborativeEditMessage = {
        ...message,
        version: newVersion,
        timestamp: Date.now()
      };

      this.broadcastToRoom(roomId, broadcastMessage, connectionId);

      // Send confirmation to sender
      client.ws.send(JSON.stringify({
        type: 'edit_applied',
        documentId: message.documentId,
        version: newVersion,
        operation: message.operation
      }));
    } catch (error) {
      console.error('Error handling collaborative edit:', error);
      client.ws.send(JSON.stringify({
        type: 'edit_error',
        message: 'Failed to apply edit'
      }));
    }
  }

  private async handleCursorPosition(connectionId: string, message: any) {
    const client = this.clients.get(connectionId);
    if (!client) return;

    try {
      // Update cursor position in database
      await storage.updateCollaboratorCursor(
        message.documentId,
        client.userId,
        message.position,
        message.selectedText
      );

      // Broadcast cursor position to other users
      const roomId = `doc_${message.documentId}`;
      this.broadcastToRoom(roomId, {
        type: 'cursor_update',
        documentId: message.documentId,
        userId: client.userId,
        displayName: client.displayName,
        position: message.position,
        selectedText: message.selectedText
      }, connectionId);
    } catch (error) {
      console.error('Error updating cursor position:', error);
    }
  }

  private async handleTypingStatus(connectionId: string, message: any) {
    const client = this.clients.get(connectionId);
    if (!client) return;

    const roomId = `doc_${message.documentId}`;
    
    if (!this.typingUsers.has(roomId)) {
      this.typingUsers.set(roomId, new Set());
    }

    const typingSet = this.typingUsers.get(roomId)!;
    
    if (message.isTyping) {
      typingSet.add(client.userId);
    } else {
      typingSet.delete(client.userId);
    }

    // Broadcast typing status
    this.broadcastToRoom(roomId, {
      type: 'typing_status',
      documentId: message.documentId,
      userId: client.userId,
      displayName: client.displayName,
      isTyping: message.isTyping,
      typingUsers: Array.from(typingSet)
    }, connectionId);
  }

  private async handleDocumentComment(connectionId: string, message: any) {
    const client = this.clients.get(connectionId);
    if (!client) return;

    try {
      // Save comment to database
      const comment = await storage.createDocumentComment({
        documentId: message.documentId,
        userId: client.userId,
        content: message.content,
        commentType: message.commentType || 'comment',
        position: message.position,
        selectedText: message.selectedText
      });

      // Broadcast comment to all users in the document
      const roomId = `doc_${message.documentId}`;
      this.broadcastToRoom(roomId, {
        type: 'new_comment',
        documentId: message.documentId,
        comment: {
          id: comment.id,
          userId: client.userId,
          displayName: client.displayName,
          content: message.content,
          commentType: message.commentType,
          position: message.position,
          selectedText: message.selectedText,
          createdAt: comment.createdAt
        }
      });
    } catch (error) {
      console.error('Error creating document comment:', error);
    }
  }

  private async handleJoinReadingSession(connectionId: string, message: any) {
    const client = this.clients.get(connectionId);
    if (!client) return;

    const roomId = `reading_${message.sessionId}`;
    
    // Add client to reading session room
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }
    this.rooms.get(roomId)!.add(connectionId);
    client.rooms.add(roomId);

    try {
      // Update participant status in database
      await storage.joinReadingSession(message.sessionId, client.userId, client.displayName);

      // Get current session status
      const session = await storage.getLiveReadingSession(message.sessionId);
      
      client.ws.send(JSON.stringify({
        type: 'joined_reading_session',
        sessionId: message.sessionId,
        currentPage: session?.currentPage || 1,
        participantCount: session?.participantCount || 0,
        status: session?.status || 'scheduled'
      }));

      // Broadcast new participant
      this.broadcastToRoom(roomId, {
        type: 'reading_participant_joined',
        sessionId: message.sessionId,
        userId: client.userId,
        displayName: client.displayName,
        participantCount: (session?.participantCount || 0) + 1
      }, connectionId);
    } catch (error) {
      console.error('Error joining reading session:', error);
    }
  }

  private async handleReadingProgress(connectionId: string, message: any) {
    const client = this.clients.get(connectionId);
    if (!client) return;

    try {
      // Update reading progress in database
      await storage.updateLiveReadingProgress(
        message.sessionId,
        client.userId,
        message.currentPage,
        message.readingProgress
      );

      // Broadcast progress to other participants
      const roomId = `reading_${message.sessionId}`;
      this.broadcastToRoom(roomId, {
        type: 'reading_progress_update',
        sessionId: message.sessionId,
        userId: client.userId,
        displayName: client.displayName,
        currentPage: message.currentPage,
        readingProgress: message.readingProgress
      }, connectionId);
    } catch (error) {
      console.error('Error updating reading progress:', error);
    }
  }

  private async handleQAMessage(connectionId: string, message: any) {
    const client = this.clients.get(connectionId);
    if (!client) return;

    try {
      // Save message to database
      const qaMessage = await storage.createQAMessage({
        sessionId: message.sessionId,
        userId: client.userId,
        displayName: client.displayName,
        content: message.content,
        messageType: message.messageType || 'chat'
      });

      // Broadcast message to all session participants
      const roomId = `qa_${message.sessionId}`;
      this.broadcastToRoom(roomId, {
        type: 'qa_message',
        sessionId: message.sessionId,
        messageId: qaMessage.id,
        userId: client.userId,
        displayName: client.displayName,
        content: message.content,
        messageType: message.messageType,
        timestamp: Date.now()
      });
    } catch (error) {
      console.error('Error handling QA message:', error);
    }
  }

  private async broadcastDocumentStatus(documentId: number) {
    const participants = await this.getDocumentParticipants(documentId);
    const statusMessage: DocumentStatusMessage = {
      type: 'document_status',
      documentId,
      activeUsers: participants,
      version: this.documentVersions.get(documentId) || 1
    };

    const roomId = `doc_${documentId}`;
    this.broadcastToRoom(roomId, statusMessage);
  }

  private async getDocumentParticipants(documentId: number) {
    try {
      const collaborators = await storage.getDocumentCollaborators(documentId);
      return collaborators
        .filter(c => c.isOnline)
        .map(c => ({
          userId: c.userId,
          displayName: c.displayName || 'Anonymous',
          profileImageUrl: c.profileImageUrl,
          cursorPosition: c.cursorPosition || 0,
          isTyping: false // Will be updated by typing status messages
        }));
    } catch (error) {
      console.error('Error getting document participants:', error);
      return [];
    }
  }

  private broadcastToRoom(roomId: string, message: any, excludeConnectionId?: string) {
    const room = this.rooms.get(roomId);
    if (!room) return;

    const messageStr = JSON.stringify(message);
    
    for (const connectionId of Array.from(room)) {
      if (connectionId === excludeConnectionId) continue;
      
      const client = this.clients.get(connectionId);
      if (client && client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(messageStr);
        client.lastActivity = new Date();
      }
    }
  }

  private handleDisconnection(connectionId: string) {
    const client = this.clients.get(connectionId);
    if (!client) return;

    // Remove from all rooms
    for (const roomId of Array.from(client.rooms)) {
      const room = this.rooms.get(roomId);
      if (room) {
        room.delete(connectionId);
        if (room.size === 0) {
          this.rooms.delete(roomId);
        }
      }

      // Update database status for document rooms
      if (roomId.startsWith('doc_')) {
        const documentId = parseInt(roomId.replace('doc_', ''));
        storage.updateDocumentCollaboratorStatus(documentId, client.userId, false)
          .catch(error => console.error('Error updating collaborator status:', error));
      }
    }

    this.clients.delete(connectionId);
  }

  private generateConnectionId(): string {
    return `conn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private startCleanupInterval() {
    // Clean up inactive connections every 5 minutes
    setInterval(() => {
      const now = new Date();
      const inactiveThreshold = 5 * 60 * 1000; // 5 minutes

      for (const [connectionId, client] of this.clients.entries()) {
        if (now.getTime() - client.lastActivity.getTime() > inactiveThreshold) {
          if (client.ws.readyState !== WebSocket.OPEN) {
            this.handleDisconnection(connectionId);
          }
        }
      }
    }, 5 * 60 * 1000);
  }
  
  private startRateLimitCleanup() {
    // Reset rate limits every minute
    setInterval(() => {
      const now = Date.now();
      const oneMinute = 60 * 1000;
      
      for (const [ip, data] of this.rateLimitMap.entries()) {
        if (now - data.lastReset > oneMinute) {
          this.rateLimitMap.delete(ip);
        }
      }
      
      // Clean up old failed auth attempts (older than 15 minutes)
      const fifteenMinutes = 15 * 60 * 1000;
      for (const [ip, data] of this.failedAuthAttempts.entries()) {
        if (now - data.lastAttempt > fifteenMinutes) {
          this.failedAuthAttempts.delete(ip);
        }
      }
    }, 60 * 1000);
  }

  // Public methods for external use
  public async notifyDocumentUpdate(documentId: number, userId: string, updateType: string) {
    const roomId = `doc_${documentId}`;
    this.broadcastToRoom(roomId, {
      type: 'document_updated',
      documentId,
      userId,
      updateType,
      timestamp: Date.now()
    });
  }

  public async startLiveReadingSession(sessionId: number) {
    const roomId = `reading_${sessionId}`;
    this.broadcastToRoom(roomId, {
      type: 'reading_session_started',
      sessionId,
      timestamp: Date.now()
    });
  }

  public getActiveConnections(): number {
    return this.clients.size;
  }

  public getRoomCount(): number {
    return this.rooms.size;
  }
  
  // Security helper methods
  private getClientIP(request: IncomingMessage): string {
    const forwarded = request.headers['x-forwarded-for'] as string;
    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }
    return request.socket.remoteAddress || 'unknown';
  }
  
  private checkRateLimit(ip: string): boolean {
    const now = Date.now();
    const limit = 30; // 30 connections per minute per IP
    const window = 60 * 1000; // 1 minute
    
    if (!this.rateLimitMap.has(ip)) {
      this.rateLimitMap.set(ip, { count: 1, lastReset: now });
      return true;
    }
    
    const data = this.rateLimitMap.get(ip)!;
    if (now - data.lastReset > window) {
      data.count = 1;
      data.lastReset = now;
      return true;
    }
    
    data.count++;
    return data.count <= limit;
  }
  
  private isClientAuthenticated(connectionId: string): boolean {
    const client = this.clients.get(connectionId);
    return client ? client.isAuthenticated : false;
  }
  
  private async validateSessionAuthentication(message: any): Promise<{ userId: string } | null> {
    try {
      // Method 1: Validate session cookie if provided
      if (message.sessionCookie) {
        const sessionData = await this.parseSessionCookie(message.sessionCookie);
        if (sessionData && sessionData.user) {
          return { userId: sessionData.user.id };
        }
      }
      
      // Method 2: Validate session ID if provided
      if (message.sessionId && this.sessionStore) {
        const sessionData = await this.getSessionData(message.sessionId);
        if (sessionData && sessionData.user) {
          return { userId: sessionData.user.id };
        }
      }
      
      // Method 3: Validate JWT token if provided
      if (message.sessionToken) {
        const tokenData = await this.validateJWTToken(message.sessionToken);
        if (tokenData && tokenData.userId) {
          return { userId: tokenData.userId };
        }
      }
      
      return null;
    } catch (error) {
      console.error('Session validation error:', error);
      return null;
    }
  }
  
  private async parseSessionCookie(cookieHeader: string): Promise<any> {
    try {
      // Parse express session cookie
      const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
        const [key, value] = cookie.trim().split('=');
        acc[key] = value;
        return acc;
      }, {} as any);
      
      const sessionId = cookies['connect.sid'];
      if (!sessionId) return null;
      
      // Decode session ID (remove s: prefix and signature)
      const decodedSessionId = sessionId.startsWith('s:') ? 
        sessionId.slice(2).split('.')[0] : sessionId;
      
      return await this.getSessionData(decodedSessionId);
    } catch (error) {
      console.error('Cookie parsing error:', error);
      return null;
    }
  }
  
  private async getSessionData(sessionId: string): Promise<any> {
    try {
      if (!this.sessionStore) return null;
      
      return new Promise((resolve) => {
        this.sessionStore.get(sessionId, (err: any, session: any) => {
          if (err || !session) {
            resolve(null);
          } else {
            resolve(session);
          }
        });
      });
    } catch (error) {
      console.error('Session data retrieval error:', error);
      return null;
    }
  }
  
  private async validateJWTToken(token: string): Promise<{ userId: string } | null> {
    try {
      // Simple JWT validation - in production, use proper JWT library
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      
      const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
      
      // Check expiration
      if (payload.exp && Date.now() >= payload.exp * 1000) {
        return null;
      }
      
      // Return user ID if valid
      return payload.sub ? { userId: payload.sub } : null;
    } catch (error) {
      console.error('JWT validation error:', error);
      return null;
    }
  }
  
  private async validateDocumentAccess(userId: string, documentId: number): Promise<boolean> {
    try {
      // Check if user has access to the document
      const document = await storage.getCollaborativeDocument(documentId);
      if (!document) return false;
      
      // Check if user is the owner
      if (document.ownerId === userId) return true;
      
      // Check if user is a collaborator
      const collaborators = await storage.getDocumentCollaborators(documentId);
      return collaborators.some(c => c.userId === userId);
    } catch (error) {
      console.error('Document access validation error:', error);
      return false;
    }
  }
  
  private handleAuthFailure(connectionId: string, ip: string, reason: string) {
    const client = this.clients.get(connectionId);
    if (!client) return;
    
    // Track failed attempts
    const failedData = this.failedAuthAttempts.get(ip) || { count: 0, lastAttempt: 0 };
    failedData.count++;
    failedData.lastAttempt = Date.now();
    this.failedAuthAttempts.set(ip, failedData);
    
    // Log security event
    this.logSecurityEvent('WEBSOCKET_AUTH_FAILURE', {
      connectionId,
      ip,
      reason,
      attempts: failedData.count,
      userAgent: client.userAgent
    });
    
    // Send error response
    client.ws.send(JSON.stringify({
      type: 'auth_error',
      message: 'Authentication failed',
      reason: 'Invalid credentials'
    }));
    
    // Close connection if too many failures
    if (failedData.count >= 5) {
      client.ws.close(1008, 'Too many failed authentication attempts');
    }
  }
  
  private logSecurityEvent(eventType: string, details: any) {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      eventType,
      service: 'realtime-collaboration',
      ...details
    };
    
    // Log to console with security prefix
    console.log(`[SECURITY] ${timestamp} ${eventType}:`, JSON.stringify(details));
    
    // In production, you would also send this to a security monitoring system
    // securityMonitor.logEvent(logEntry);
  }
}

export let realtimeCollaboration: RealtimeCollaborationService;

export function initializeRealtimeCollaboration(server: Server, sessionStore?: any) {
  realtimeCollaboration = new RealtimeCollaborationService(server, sessionStore);
  return realtimeCollaboration;
}