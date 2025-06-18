import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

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
}

export class RealtimeCollaborationService {
  private wss: WebSocketServer;
  private clients = new Map<string, ConnectedClient>();
  private rooms = new Map<string, Set<string>>(); // roomId -> Set of connectionIds
  private documentVersions = new Map<number, number>(); // documentId -> version
  private typingUsers = new Map<string, Set<string>>(); // roomId -> Set of userIds

  constructor(server: Server) {
    this.wss = new WebSocketServer({ 
      server, 
      path: '/ws/collaboration',
      perMessageDeflate: false
    });

    this.setupWebSocketServer();
    this.startCleanupInterval();
  }

  private setupWebSocketServer() {
    this.wss.on('connection', (ws: WebSocket, request) => {
      const connectionId = this.generateConnectionId();
      
      ws.on('message', async (data) => {
        try {
          const message = JSON.parse(data.toString());
          await this.handleMessage(connectionId, ws, message);
        } catch (error) {
          console.error('Error handling WebSocket message:', error);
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
        this.handleDisconnection(connectionId);
      });

      // Send welcome message
      ws.send(JSON.stringify({
        type: 'connection_established',
        connectionId,
        timestamp: Date.now()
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
    try {
      const user = await storage.getUser(message.userId);
      if (!user) {
        ws.send(JSON.stringify({
          type: 'auth_error',
          message: 'User not found'
        }));
        return;
      }

      this.clients.set(connectionId, {
        ws,
        userId: message.userId,
        displayName: `${user.firstName} ${user.lastName}`,
        rooms: new Set(),
        lastActivity: new Date()
      });

      ws.send(JSON.stringify({
        type: 'authenticated',
        userId: message.userId,
        displayName: `${user.firstName} ${user.lastName}`
      }));
    } catch (error) {
      console.error('Authentication error:', error);
      ws.send(JSON.stringify({
        type: 'auth_error',
        message: 'Authentication failed'
      }));
    }
  }

  private async handleJoinDocument(connectionId: string, message: any) {
    const client = this.clients.get(connectionId);
    if (!client) return;

    const roomId = `doc_${message.documentId}`;
    
    // Add client to room
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }
    this.rooms.get(roomId)!.add(connectionId);
    client.rooms.add(roomId);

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
        this.documentVersions.set(message.documentId, document.version);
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
      await storage.updateReadingProgress(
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
    
    for (const connectionId of room) {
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
    for (const roomId of client.rooms) {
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
}

export let realtimeCollaboration: RealtimeCollaborationService;

export function initializeRealtimeCollaboration(server: Server) {
  realtimeCollaboration = new RealtimeCollaborationService(server);
  return realtimeCollaboration;
}