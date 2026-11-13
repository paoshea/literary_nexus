import { WebSocketServer, WebSocket } from 'ws';
import type { Server } from 'http';
import { storage } from './storage';
import { socketSessionUser } from './security/socket-session';
import { isFoundingUser, canReadBook } from './security/content-authorization';

export interface RealTimeClient {
  ws: WebSocket;
  userId: string;
  userRole: string;
  subscribedChannels: Set<string>;
  lastActivity: Date;
}

export interface RealTimeMessage {
  type: string;
  channel?: string;
  data: Record<string, unknown>;
  userId?: string;
  timestamp: Date;
  messageId: string;
}

export interface WebSocketMessage {
  type: string;
  channel?: string;
  data?: unknown;
  userId?: string;
}

export interface DocumentOperation {
  type: 'insert' | 'delete' | 'replace' | 'format';
  position: number;
  content?: string;
  length?: number;
  userId: string;
  timestamp: Date;
}

export interface CollaborativeSession {
  sessionId: string;
  documentId: string;
  documentType: 'photo_book' | 'book' | 'quote_book';
  participants: Map<string, RealTimeClient>;
  lastActivity: Date;
  operations: DocumentOperation[];
}

export class RealTimeManager {
  private wss: WebSocketServer;
  private clients = new Map<string, RealTimeClient>();
  private sessions = new Map<string, CollaborativeSession>();
  private channels = new Map<string, Set<string>>(); // channel -> userIds
  
  constructor(server: Server) {
    this.wss = new WebSocketServer({ 
      server, 
      path: '/realtime-ws',
      verifyClient: (info: { origin: string; secure: boolean; req: any }, done) => {
        socketSessionUser(info.req).then(user => {
          info.req.verifiedUserId = user?.id ?? user?.claims?.sub;
          done(!!info.req.verifiedUserId, 401, 'Unauthorized');
        }).catch(() => done(false, 401, 'Unauthorized'));
      }
    });
    
    this.setupWebSocketServer();
    this.startCleanupInterval();
  }

  private setupWebSocketServer() {
    this.wss.on('connection', (ws, req) => {
      console.log('New WebSocket connection established');
      
      ws.on('message', async (data) => {
        try {
          const message: RealTimeMessage = JSON.parse(data.toString());
          if (message.type === 'authenticate') {
            // Override both identity and role supplied by the client.
            await this.authenticateUser(ws, { userId: (req as any).verifiedUserId });
          } else {
            await this.handleMessage(ws, message);
          }
        } catch (error) {
          console.error('Error processing WebSocket message:', error);
          this.sendError(ws, 'Invalid message format');
        }
      });

      ws.on('close', () => {
        this.handleDisconnection(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.handleDisconnection(ws);
      });
    });
  }

  private async handleMessage(ws: WebSocket, message: RealTimeMessage) {
    const { type, data, channel } = message;
    
    switch (type) {
      case 'authenticate':
        await this.authenticateUser(ws, data);
        break;
        
      case 'subscribe':
        if (data && typeof data === 'object' && 'channel' in data) {
          await this.subscribeToChannel(ws, String(data.channel));
        }
        break;
        
      case 'unsubscribe':
        if (data && typeof data === 'object' && 'channel' in data) {
          this.unsubscribeFromChannel(ws, String(data.channel));
        }
        break;
        
      case 'join_collaboration':
        await this.joinCollaborativeSession(ws, data);
        break;
        
      case 'leave_collaboration':
        await this.leaveCollaborativeSession(ws, data);
        break;
        
      case 'collaborative_operation':
        await this.handleCollaborativeOperation(ws, data);
        break;
        
      case 'send_message':
        if (this.isValidInstantMessageData(data)) {
          await this.handleInstantMessage(ws, data);
        } else {
          this.sendError(ws, 'Invalid message data');
        }
        break;
        
      case 'typing_indicator':
        this.handleTypingIndicator(ws, data);
        break;
        
      case 'book_club_activity':
        await this.handleBookClubActivity(ws, data);
        break;
        
      case 'notification_read':
        await this.handleNotificationRead(ws, data);
        break;
        
      default:
        console.warn('Unknown message type:', type);
    }
  }

  private async authenticateUser(ws: WebSocket, data: any) {
    try {
      const { userId } = data;
      
      // The connection handler supplies the HTTP-session-verified ID.
      const user = await storage.getUser(userId);
      if (!user) {
        this.sendError(ws, 'Authentication failed');
        return;
      }

      const client: RealTimeClient = {
        ws,
        userId,
        userRole: user.platformRole || 'user',
        subscribedChannels: new Set(),
        lastActivity: new Date()
      };

      this.clients.set(userId, client);
      
      this.send(ws, {
        type: 'authenticated',
        data: { userId, userRole: client.userRole },
        userId,
        timestamp: new Date(),
        messageId: this.generateMessageId()
      });

      console.log(`User ${userId} authenticated for real-time features`);
    } catch (error) {
      console.error('Authentication error:', error);
      this.sendError(ws, 'Authentication failed');
    }
  }

  private async subscribeToChannel(ws: WebSocket, channelName: string) {
    const client = this.findClientByWs(ws);
    if (!client) return;
    if (!await this.canAccessDocumentChannel(channelName, client.userId)) {
      this.sendError(ws, 'Channel access denied');
      return;
    }

    client.subscribedChannels.add(channelName);
    
    if (!this.channels.has(channelName)) {
      this.channels.set(channelName, new Set());
    }
    this.channels.get(channelName)!.add(client.userId);

    this.send(ws, {
      type: 'subscribed',
      data: { channel: channelName },
      userId: client.userId,
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });

    console.log(`User ${client.userId} subscribed to channel: ${channelName}`);
  }

  private async canAccessDocumentChannel(channel: string, userId: string): Promise<boolean> {
    const user = await storage.getUser(userId);
    if (channel === 'family_book') return isFoundingUser(user);
    const match = channel.match(/^(quote_book|photo_book|book)_(\d+)$/);
    if (!match) return channel === `user_${userId}`;
    const id = Number(match[2]);
    if (match[1] === 'book') return canReadBook(await storage.getBook(id), user, storage);
    const story = await storage.getPhotoStory(id);
    if (id === 12) return isFoundingUser(user);
    return !!story && (story.userId === userId ||
      (story.storyData?.collaborators ?? []).some((c: any) => c.id === userId));
  }

  private unsubscribeFromChannel(ws: WebSocket, channelName: string) {
    const client = this.findClientByWs(ws);
    if (!client) return;

    client.subscribedChannels.delete(channelName);
    this.channels.get(channelName)?.delete(client.userId);

    this.send(ws, {
      type: 'unsubscribed',
      data: { channel: channelName },
      userId: client.userId,
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });
  }

  private async joinCollaborativeSession(ws: WebSocket, data: any) {
    const client = this.findClientByWs(ws);
    if (!client) return;

    const { documentId, documentType } = data;
    const sessionId = `${documentType}_${documentId}`;
    if (!await this.canAccessDocumentChannel(sessionId, client.userId)) {
      this.sendError(ws, 'Document access denied');
      return;
    }
    // Public readers may subscribe, but may not send collaborative document edits.
    // Family Book changes must go through the append-only HTTP authorization path.
    const document = documentType === 'book' ? await storage.getBook(Number(documentId)) :
      await storage.getPhotoStory(Number(documentId));
    if ((documentType !== 'book' && Number(documentId) === 12) ||
        (documentType === 'book' ? document?.authorUserId !== client.userId :
          document?.userId !== client.userId &&
          !(document?.storyData?.collaborators ?? []).some((c: any) => c.id === client.userId))) {
      this.sendError(ws, 'Document editing access denied');
      return;
    }

    let session = this.sessions.get(sessionId);
    if (!session) {
      session = {
        sessionId,
        documentId,
        documentType,
        participants: new Map(),
        lastActivity: new Date(),
        operations: []
      };
      this.sessions.set(sessionId, session);
    }

    session.participants.set(client.userId, client);
    session.lastActivity = new Date();

    // Notify all participants about new user joining
    this.broadcastToSession(sessionId, {
      type: 'user_joined_collaboration',
      data: {
        userId: client.userId,
        documentId,
        documentType,
        participantCount: session.participants.size
      },
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });

    this.send(ws, {
      type: 'collaboration_joined',
      data: {
        sessionId,
        documentId,
        documentType,
        participants: Array.from(session.participants.keys()),
        recentOperations: session.operations.slice(-50) // Last 50 operations
      },
      userId: client.userId,
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });

    console.log(`User ${client.userId} joined collaborative session: ${sessionId}`);
  }

  private async leaveCollaborativeSession(ws: WebSocket, data: any) {
    const client = this.findClientByWs(ws);
    if (!client) return;

    const { documentId, documentType } = data;
    const sessionId = `${documentType}_${documentId}`;
    const session = this.sessions.get(sessionId);

    if (session && session.participants.has(client.userId)) {
      session.participants.delete(client.userId);
      
      // Notify remaining participants
      this.broadcastToSession(sessionId, {
        type: 'user_left_collaboration',
        data: {
          userId: client.userId,
          documentId,
          documentType,
          participantCount: session.participants.size
        },
        timestamp: new Date(),
        messageId: this.generateMessageId()
      });

      // Clean up empty sessions
      if (session.participants.size === 0) {
        this.sessions.delete(sessionId);
      }
    }
  }

  private async handleCollaborativeOperation(ws: WebSocket, data: any) {
    const client = this.findClientByWs(ws);
    if (!client) return;

    const { documentId, documentType, operation } = data;
    const sessionId = `${documentType}_${documentId}`;
    const session = this.sessions.get(sessionId);

    if (!session || !session.participants.has(client.userId)) {
      this.sendError(ws, 'Not in collaborative session');
      return;
    }

    // Store operation
    const operationWithMetadata = {
      ...operation,
      userId: client.userId,
      timestamp: new Date(),
      operationId: this.generateMessageId()
    };

    session.operations.push(operationWithMetadata);
    session.lastActivity = new Date();

    // Keep only last 1000 operations
    if (session.operations.length > 1000) {
      session.operations = session.operations.slice(-1000);
    }

    // Broadcast to all other participants
    this.broadcastToSession(sessionId, {
      type: 'collaborative_operation',
      data: operationWithMetadata,
      timestamp: new Date(),
      messageId: this.generateMessageId()
    }, client.userId);

    // Persist important operations to database
    await this.persistOperation(documentId, documentType, operationWithMetadata);
  }

  private isValidInstantMessageData(data: Record<string, unknown>): data is {
    recipientId: string;
    content: string;
    messageType?: string;
  } {
    return typeof data.recipientId === 'string' && 
           typeof data.content === 'string' &&
           (data.messageType === undefined || typeof data.messageType === 'string');
  }

  private async handleInstantMessage(ws: WebSocket, data: {
    recipientId: string;
    content: string;
    messageType?: string;
  }) {
    const client = this.findClientByWs(ws);
    if (!client) return;

    const { recipientId, content, messageType = 'text' } = data;

    // Store message in database
    const message = await storage.createInstantMessage({
      senderId: client.userId,
      recipientId,
      content,
      messageType,
      createdAt: new Date()
    });

    // Send to recipient if online
    const recipient = this.clients.get(recipientId);
    if (recipient) {
      this.send(recipient.ws, {
        type: 'instant_message',
        data: {
          messageId: message.id,
          senderId: client.userId,
          content,
          messageType,
          timestamp: message.createdAt
        },
        userId: client.userId,
        timestamp: new Date(),
        messageId: this.generateMessageId()
      });
    }

    // Send confirmation to sender
    this.send(ws, {
      type: 'message_sent',
      data: {
        messageId: message.id,
        recipientId,
        delivered: !!recipient
      },
      userId: client.userId,
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });
  }

  private handleTypingIndicator(ws: WebSocket, data: any) {
    const client = this.findClientByWs(ws);
    if (!client) return;

    const { recipientId, isTyping } = data;
    const recipient = this.clients.get(recipientId);

    if (recipient) {
      this.send(recipient.ws, {
        type: 'typing_indicator',
        data: {
          userId: client.userId,
          isTyping
        },
        userId: client.userId,
        timestamp: new Date(),
        messageId: this.generateMessageId()
      });
    }
  }

  private async handleBookClubActivity(ws: WebSocket, data: any) {
    const client = this.findClientByWs(ws);
    if (!client) return;

    const { clubId, activityType, activityData } = data;

    // Handle different types of book club activities with specific channels
    switch (activityType) {
      case 'new_discussion':
        await this.notifyBookClubDiscussion(clubId, activityType, activityData, client.userId);
        break;
      case 'discussion_like':
        await this.notifyBookClubDiscussion(clubId, activityType, activityData, client.userId);
        break;
      case 'new_reply':
        await this.notifyBookClubDiscussion(clubId, activityType, activityData, client.userId);
        break;
      case 'progress_update':
        await this.notifyBookClubProgress(clubId, 'progress_update', activityData, client.userId);
        break;
      case 'new_event':
        await this.notifyBookClubEvent(clubId, 'new_event', activityData, client.userId);
        break;
      case 'event_rsvp':
        await this.notifyBookClubEvent(clubId, 'event_rsvp', activityData, client.userId);
        break;
      case 'event_reminder':
        await this.notifyBookClubEvent(clubId, 'event_reminder', activityData, client.userId);
        break;
      case 'event_starting':
        await this.notifyBookClubEvent(clubId, 'event_starting', activityData, client.userId);
        break;
      case 'member_presence':
        await this.notifyBookClubPresence(clubId, 'member_presence', activityData, client.userId);
        break;
      default:
        // Fallback to general book club channel
        const channelName = `book_club_${clubId}`;
        this.broadcastToChannel(channelName, {
          type: 'book_club_activity',
          data: {
            clubId,
            activityType,
            activityData,
            userId: client.userId
          },
          timestamp: new Date(),
          messageId: this.generateMessageId()
        });
    }

    // Store activity in database
    await storage.recordBookClubActivity({
      clubId,
      userId: client.userId,
      activityType,
      activityData,
      createdAt: new Date()
    });
  }

  private async handleNotificationRead(ws: WebSocket, data: any) {
    const client = this.findClientByWs(ws);
    if (!client) return;

    const { notificationId } = data;
    
    // Mark notification as read
    if (!await storage.markNotificationAsRead(notificationId, client.userId)) return;

    this.send(ws, {
      type: 'notification_marked_read',
      data: { notificationId },
      userId: client.userId,
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });
  }

  private handleDisconnection(ws: WebSocket) {
    const client = this.findClientByWs(ws);
    if (!client) return;

    console.log(`User ${client.userId} disconnected`);

    // Remove from all channels
    client.subscribedChannels.forEach(channel => {
      this.channels.get(channel)?.delete(client.userId);
    });

    // Remove from collaborative sessions
    this.sessions.forEach((session, sessionId) => {
      if (session.participants.has(client.userId)) {
        session.participants.delete(client.userId);
        
        // Notify other participants
        this.broadcastToSession(sessionId, {
          type: 'user_disconnected',
          data: {
            userId: client.userId,
            participantCount: session.participants.size
          },
          timestamp: new Date(),
          messageId: this.generateMessageId()
        });

        // Clean up empty sessions
        if (session.participants.size === 0) {
          this.sessions.delete(sessionId);
        }
      }
    });

    this.clients.delete(client.userId);
  }

  // Broadcasting methods
  public broadcastToChannel(channelName: string, message: RealTimeMessage, excludeUserId?: string) {
    const userIds = this.channels.get(channelName);
    if (!userIds) return;

    userIds.forEach(userId => {
      if (userId === excludeUserId) return;
      const client = this.clients.get(userId);
      if (client && client.ws.readyState === WebSocket.OPEN) {
        this.send(client.ws, message);
      }
    });
  }

  public broadcastToSession(sessionId: string, message: RealTimeMessage, excludeUserId?: string) {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    session.participants.forEach((client, userId) => {
      if (userId === excludeUserId) return;
      if (client.ws.readyState === WebSocket.OPEN) {
        this.send(client.ws, message);
      }
    });
  }

  public sendToUser(userId: string, message: RealTimeMessage): boolean {
    const client = this.clients.get(userId);
    if (client && client.ws.readyState === WebSocket.OPEN) {
      this.send(client.ws, message);
      return true;
    }
    return false;
  }

  // Utility methods
  private findClientByWs(ws: WebSocket): RealTimeClient | null {
    for (const client of this.clients.values()) {
      if (client.ws === ws) return client;
    }
    return null;
  }

  private send(ws: WebSocket, message: RealTimeMessage) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  private sendError(ws: WebSocket, error: string) {
    this.send(ws, {
      type: 'error',
      data: { error },
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async persistOperation(documentId: string, documentType: string, operation: any) {
    try {
      await storage.recordCollaborativeOperation({
        documentId,
        documentType,
        operation,
        userId: operation.userId,
        createdAt: operation.timestamp
      });
    } catch (error) {
      console.error('Error persisting collaborative operation:', error);
    }
  }

  private startCleanupInterval() {
    setInterval(() => {
      const now = new Date();
      const timeout = 30 * 60 * 1000; // 30 minutes

      // Clean up inactive sessions
      this.sessions.forEach((session, sessionId) => {
        if (now.getTime() - session.lastActivity.getTime() > timeout) {
          console.log(`Cleaning up inactive session: ${sessionId}`);
          this.sessions.delete(sessionId);
        }
      });

      // Clean up inactive clients
      this.clients.forEach((client, userId) => {
        if (now.getTime() - client.lastActivity.getTime() > timeout) {
          console.log(`Cleaning up inactive client: ${userId}`);
          if (client.ws.readyState === WebSocket.OPEN) {
            client.ws.close();
          }
          this.clients.delete(userId);
        }
      });
    }, 5 * 60 * 1000); // Run every 5 minutes
  }

  // Public API for triggering real-time events
  public async notifyBookClubDiscussion(clubId: string, activityType: string, activityData: any, userId?: string) {
    this.broadcastToChannel(`book_club_${clubId}_discussions`, {
      type: 'book_club_activity',
      data: {
        type: activityType,
        ...activityData,
        userId: userId
      },
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });
  }

  public async notifyBookClubProgress(clubId: string, activityType: string, activityData: any, userId?: string) {
    this.broadcastToChannel(`book_club_${clubId}_progress`, {
      type: 'book_club_activity',
      data: {
        type: activityType,
        ...activityData,
        userId: userId
      },
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });
  }

  public async notifyBookClubEvent(clubId: string, activityType: string, activityData: any, userId?: string) {
    this.broadcastToChannel(`book_club_${clubId}_events`, {
      type: 'book_club_activity',
      data: {
        type: activityType,
        ...activityData,
        userId: userId
      },
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });
  }

  public async notifyBookClubPresence(clubId: string, activityType: string, activityData: any, userId?: string) {
    this.broadcastToChannel(`book_club_${clubId}_presence`, {
      type: 'member_presence',
      data: {
        type: activityType,
        ...activityData,
        userId: userId
      },
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });
  }

  public async notifyCollaborationUpdate(documentId: string, documentType: string, updateData: any) {
    const sessionId = `${documentType}_${documentId}`;
    this.broadcastToSession(sessionId, {
      type: 'collaboration_update',
      data: updateData,
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });
  }

  public async sendRealTimeNotification(userId: string, notification: any) {
    const sent = this.sendToUser(userId, {
      type: 'real_time_notification',
      data: notification,
      timestamp: new Date(),
      messageId: this.generateMessageId()
    });

    if (!sent) {
      // Store for when user comes online
      await storage.createNotification({
        userId,
        type: notification.type,
        title: notification.title,
        content: notification.content,
        message: notification.message,
        metadata: notification.data
      });
    }
  }

  // Getters for monitoring
  public getConnectedUsers(): number {
    return this.clients.size;
  }

  public getActiveSessions(): number {
    return this.sessions.size;
  }

  public getChannelStats(): Map<string, number> {
    const stats = new Map<string, number>();
    this.channels.forEach((users, channel) => {
      stats.set(channel, users.size);
    });
    return stats;
  }
}

// Export singleton instance
let realTimeManager: RealTimeManager;

export function initializeRealTimeManager(server: Server): RealTimeManager {
  if (!realTimeManager) {
    realTimeManager = new RealTimeManager(server);
    console.log('Real-time manager initialized');
  }
  return realTimeManager;
}

export function getRealTimeManager(): RealTimeManager {
  if (!realTimeManager) {
    throw new Error('Real-time manager not initialized');
  }
  return realTimeManager;
}