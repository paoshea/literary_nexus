import { useAuth } from '@/hooks/useAuth';

export interface WebSocketMessage {
  type: string;
  channel?: string;
  data?: unknown;
  userId?: string;
  timestamp?: Date;
  messageId?: string;
}

export interface ConnectionStatus {
  isConnected: boolean;
  isConnecting: boolean;
  lastError?: string;
  reconnectAttempts: number;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private connectionStatus: ConnectionStatus = {
    isConnected: false,
    isConnecting: false,
    reconnectAttempts: 0
  };
  private reconnectTimer: NodeJS.Timeout | null = null;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // Start with 1 second
  private messageHandlers = new Map<string, (data: any) => void>();
  private statusHandlers = new Set<(status: ConnectionStatus) => void>();
  private subscribedChannels = new Set<string>();
  private isAuthenticated = false;
  private currentUserId: string | null = null;

  connect(userId?: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected');
      return;
    }

    if (this.connectionStatus.isConnecting) {
      console.log('WebSocket connection already in progress');
      return;
    }

    this.updateConnectionStatus({
      ...this.connectionStatus,
      isConnecting: true,
      lastError: undefined
    });

    try {
      // Get WebSocket URL - use the current host
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host;
      const wsUrl = `${protocol}//${host}/realtime-ws`;

      console.log('🔌 Connecting to WebSocket:', wsUrl);
      this.ws = new WebSocket(wsUrl);
      this.currentUserId = userId || null;

      this.ws.onopen = () => {
        console.log('✅ WebSocket connected');
        this.updateConnectionStatus({
          isConnected: true,
          isConnecting: false,
          lastError: undefined,
          reconnectAttempts: 0
        });

        // Authenticate if we have user ID
        if (this.currentUserId) {
          this.authenticate(this.currentUserId);
        }

        // Re-subscribe to channels
        this.subscribedChannels.forEach(channel => {
          this.subscribeToChannel(channel);
        });
      };

      this.ws.onclose = (event) => {
        console.log('🔌 WebSocket connection closed:', event.code, event.reason);
        this.updateConnectionStatus({
          isConnected: false,
          isConnecting: false,
          lastError: event.reason || 'Connection closed',
          reconnectAttempts: this.connectionStatus.reconnectAttempts
        });

        this.isAuthenticated = false;
        
        // Attempt reconnection if not manually closed
        if (event.code !== 1000 && this.connectionStatus.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect();
        }
      };

      this.ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        this.updateConnectionStatus({
          ...this.connectionStatus,
          lastError: 'Connection error',
          isConnecting: false
        });
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      this.updateConnectionStatus({
        ...this.connectionStatus,
        isConnecting: false,
        lastError: 'Failed to connect'
      });
    }
  }

  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.close(1000, 'Manual disconnect');
      this.ws = null;
    }

    this.isAuthenticated = false;
    this.subscribedChannels.clear();
    
    this.updateConnectionStatus({
      isConnected: false,
      isConnecting: false,
      lastError: undefined,
      reconnectAttempts: 0
    });
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer) return;

    const delay = Math.min(this.reconnectDelay * Math.pow(2, this.connectionStatus.reconnectAttempts), 30000);
    console.log(`⏳ Scheduling reconnect in ${delay}ms (attempt ${this.connectionStatus.reconnectAttempts + 1}/${this.maxReconnectAttempts})`);

    this.reconnectTimer = setTimeout(() => {
      this.updateConnectionStatus({
        ...this.connectionStatus,
        reconnectAttempts: this.connectionStatus.reconnectAttempts + 1
      });
      
      this.reconnectTimer = null;
      this.connect(this.currentUserId || undefined);
    }, delay);
  }

  private authenticate(userId: string): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    const message: WebSocketMessage = {
      type: 'authenticate',
      data: {
        userId,
        userRole: 'user' // This could be determined based on user data
      }
    };

    this.send(message);
  }

  subscribeToChannel(channelName: string): void {
    this.subscribedChannels.add(channelName);

    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.isAuthenticated) {
      console.log(`📝 Queued subscription to channel: ${channelName}`);
      return;
    }

    const message: WebSocketMessage = {
      type: 'subscribe',
      data: { channel: channelName }
    };

    this.send(message);
    console.log(`📡 Subscribed to channel: ${channelName}`);
  }

  unsubscribeFromChannel(channelName: string): void {
    this.subscribedChannels.delete(channelName);

    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

    const message: WebSocketMessage = {
      type: 'unsubscribe',
      data: { channel: channelName }
    };

    this.send(message);
    console.log(`📡 Unsubscribed from channel: ${channelName}`);
  }

  onMessage(type: string, handler: (data: any) => void): () => void {
    this.messageHandlers.set(type, handler);
    
    // Return cleanup function
    return () => {
      this.messageHandlers.delete(type);
    };
  }

  onStatusChange(handler: (status: ConnectionStatus) => void): () => void {
    this.statusHandlers.add(handler);
    
    // Send current status immediately
    handler(this.connectionStatus);
    
    // Return cleanup function
    return () => {
      this.statusHandlers.delete(handler);
    };
  }

  private send(message: WebSocketMessage): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('Cannot send message: WebSocket not connected');
      return;
    }

    try {
      this.ws.send(JSON.stringify(message));
    } catch (error) {
      console.error('Failed to send WebSocket message:', error);
    }
  }

  private handleMessage(message: WebSocketMessage): void {
    console.log('📨 Received WebSocket message:', message.type, message.data);

    switch (message.type) {
      case 'authenticated':
        this.isAuthenticated = true;
        console.log('🔐 WebSocket authenticated');
        // Re-subscribe to channels now that we're authenticated
        this.subscribedChannels.forEach(channel => {
          this.subscribeToChannel(channel);
        });
        break;

      case 'subscribed':
        console.log('📡 Successfully subscribed to channel:', message.data);
        break;

      case 'new_quote_added':
      case 'collaborative_operation':
      case 'instant_message':
      case 'book_club_activity':
      case 'notification':
      case 'co_reading_updated':
        const handler = this.messageHandlers.get(message.type);
        if (handler) {
          handler(message.data);
        }
        break;

      default:
        console.log('🔍 Unknown message type:', message.type);
    }
  }

  private updateConnectionStatus(status: ConnectionStatus): void {
    this.connectionStatus = status;
    this.statusHandlers.forEach(handler => handler(status));
  }

  // Public getter for connection status
  get status(): ConnectionStatus {
    return { ...this.connectionStatus };
  }

  get isConnected(): boolean {
    return this.connectionStatus.isConnected;
  }
}

// Create singleton instance
export const webSocketService = new WebSocketService();