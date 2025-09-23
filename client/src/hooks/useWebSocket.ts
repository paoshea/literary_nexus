import { useEffect, useState, useCallback, useRef } from 'react';
import { webSocketService, type ConnectionStatus, type WebSocketMessage } from '@/services/websocket-service';
import { useAuth } from '@/hooks/useAuth';

export interface UseWebSocketReturn {
  isConnected: boolean;
  isConnecting: boolean;
  connectionStatus: ConnectionStatus;
  subscribeToChannel: (channelName: string) => void;
  unsubscribeFromChannel: (channelName: string) => void;
  onMessage: (type: string, handler: (data: any) => void) => () => void;
  reconnect: () => void;
}

export function useWebSocket(): UseWebSocketReturn {
  const { user } = useAuth();
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(webSocketService.status);
  const statusCleanupRef = useRef<(() => void) | null>(null);
  const userIdRef = useRef<string | null>(null);

  // Handle connection setup and cleanup
  useEffect(() => {
    // Set up status change listener
    statusCleanupRef.current = webSocketService.onStatusChange(setConnectionStatus);

    // Connect if user is available
    if (user?.id && user.id !== userIdRef.current) {
      userIdRef.current = user.id;
      console.log('🔌 Connecting WebSocket for user:', user.id);
      webSocketService.connect(user.id);
    }

    // Cleanup on unmount
    return () => {
      if (statusCleanupRef.current) {
        statusCleanupRef.current();
        statusCleanupRef.current = null;
      }
    };
  }, [user?.id]);

  // Disconnect when user logs out
  useEffect(() => {
    if (!user?.id && userIdRef.current) {
      console.log('🔌 Disconnecting WebSocket: user logged out');
      webSocketService.disconnect();
      userIdRef.current = null;
    }
  }, [user?.id]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Don't disconnect on component unmount as this should be app-wide
      // Only disconnect when user logs out
    };
  }, []);

  const subscribeToChannel = useCallback((channelName: string) => {
    webSocketService.subscribeToChannel(channelName);
  }, []);

  const unsubscribeFromChannel = useCallback((channelName: string) => {
    webSocketService.unsubscribeFromChannel(channelName);
  }, []);

  const onMessage = useCallback((type: string, handler: (data: any) => void) => {
    return webSocketService.onMessage(type, handler);
  }, []);

  const reconnect = useCallback(() => {
    if (user?.id) {
      webSocketService.disconnect();
      setTimeout(() => {
        webSocketService.connect(user.id);
      }, 100);
    }
  }, [user?.id]);

  return {
    isConnected: connectionStatus.isConnected,
    isConnecting: connectionStatus.isConnecting,
    connectionStatus,
    subscribeToChannel,
    unsubscribeFromChannel,
    onMessage,
    reconnect
  };
}

/**
 * Hook for subscribing to a specific channel and listening for messages
 */
export function useWebSocketChannel(
  channelName: string, 
  messageType: string, 
  onMessage: (data: any) => void,
  enabled: boolean = true
) {
  const { subscribeToChannel, unsubscribeFromChannel, onMessage: onWebSocketMessage } = useWebSocket();
  const messageHandlerRef = useRef<(data: any) => void>(onMessage);
  const messageCleanupRef = useRef<(() => void) | null>(null);

  // Update message handler ref
  messageHandlerRef.current = onMessage;

  useEffect(() => {
    if (!enabled) return;

    // Subscribe to channel
    subscribeToChannel(channelName);

    // Set up message handler
    messageCleanupRef.current = onWebSocketMessage(messageType, (data) => {
      messageHandlerRef.current(data);
    });

    return () => {
      // Clean up message handler
      if (messageCleanupRef.current) {
        messageCleanupRef.current();
        messageCleanupRef.current = null;
      }
      
      // Unsubscribe from channel
      unsubscribeFromChannel(channelName);
    };
  }, [channelName, messageType, enabled, subscribeToChannel, unsubscribeFromChannel, onWebSocketMessage]);
}