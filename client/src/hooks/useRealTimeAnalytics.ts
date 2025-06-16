import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';

export interface RealTimeAnalyticsData {
  platform?: {
    activeUsers: number;
    realtimeRevenue: number;
    newSignups: number;
    systemHealth: {
      status: string;
      uptime: number;
      responseTime: number;
    };
    liveMetrics: {
      cpuUsage: number;
      memoryUsage: number;
      activeConnections: number;
      requestsPerMinute: number;
    };
  };
  publisher?: {
    totalRevenue: number;
    activeAuthors: number;
    booksSold: number;
    marketplaceViews: number;
    realtimeMetrics: {
      salesThisHour: number;
      newSubmissions: number;
      conversionRate: number;
      topPerformingBooks: Array<{
        title: string;
        sales: number;
        revenue: number;
      }>;
    };
  };
  'self-publisher'?: {
    bookSales: number;
    readerEngagement: number;
    marketplaceRank: number;
    todayRevenue: number;
    realtimeActivity: {
      currentReaders: number;
      recentPurchases: number;
      reviewsReceived: number;
      marketplaceClicks: number;
    };
  };
  author?: {
    currentReaders: number;
    todayWordCount: number;
    recentBookViews: number;
    activeWritingSessions: number;
    realtimeEngagement: {
      likes: number;
      comments: number;
      shares: number;
    };
  };
  reader?: {
    currentReadingSession: number;
    todayReadingTime: number;
    booksInProgress: number;
    readingStreak: number;
    communityActivity: {
      newDiscussions: number;
      friendsReading: number;
      recommendationsReceived: number;
    };
  };
}

export interface UseRealTimeAnalyticsOptions {
  dashboardType: 'platform-owner' | 'publisher' | 'self-publisher' | 'author' | 'reader';
  autoConnect?: boolean;
  reconnectInterval?: number;
}

export function useRealTimeAnalytics(options: UseRealTimeAnalyticsOptions) {
  const { user, isAuthenticated } = useAuth();
  const [data, setData] = useState<RealTimeAnalyticsData>({});
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected' | 'error'>('disconnected');
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;
  
  const { dashboardType, autoConnect = true, reconnectInterval = 3000 } = options;

  const connect = useCallback(() => {
    if (!isAuthenticated || !user?.id) {
      setError('Authentication required for real-time analytics');
      return;
    }

    if (wsRef.current?.readyState === WebSocket.OPEN) {
      return; // Already connected
    }

    setConnectionStatus('connecting');
    setError(null);

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/analytics-ws`;
    
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnectionStatus('connected');
        setIsConnected(true);
        setError(null);
        reconnectAttemptsRef.current = 0;

        // Authenticate with the server
        ws.send(JSON.stringify({
          type: 'authenticate',
          userId: user.id
        }));

        // Subscribe to dashboard-specific analytics
        ws.send(JSON.stringify({
          type: 'subscribe',
          dashboard: dashboardType,
          userId: user.id
        }));
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          setLastUpdate(new Date());

          switch (message.type) {
            case 'connected':
              console.log('Real-time analytics connected');
              break;

            case 'platform-analytics':
              setData(prev => ({ ...prev, platform: message.data }));
              break;

            case 'publisher-analytics':
              setData(prev => ({ ...prev, publisher: message.data }));
              break;

            case 'self-publisher-analytics':
              setData(prev => ({ ...prev, 'self-publisher': message.data }));
              break;

            case 'author-analytics':
              setData(prev => ({ ...prev, author: message.data }));
              break;

            case 'reader-analytics':
              setData(prev => ({ ...prev, reader: message.data }));
              break;

            case 'analytics-update':
              setData(prev => ({ ...prev, [dashboardType]: message.data }));
              break;

            default:
              console.log('Unknown analytics message type:', message.type);
          }
        } catch (error) {
          console.error('Error parsing analytics message:', error);
          setError('Error parsing real-time data');
        }
      };

      ws.onclose = (event) => {
        setIsConnected(false);
        setConnectionStatus('disconnected');
        wsRef.current = null;

        if (event.code !== 1000 && reconnectAttemptsRef.current < maxReconnectAttempts) {
          // Attempt to reconnect unless it was a normal closure
          reconnectAttemptsRef.current++;
          setConnectionStatus('connecting');
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, reconnectInterval * Math.pow(2, reconnectAttemptsRef.current - 1)); // Exponential backoff
        } else if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
          setError('Max reconnection attempts reached. Please refresh the page.');
          setConnectionStatus('error');
        }
      };

      ws.onerror = (error) => {
        console.error('Analytics WebSocket error:', error);
        setError('Connection error occurred');
        setConnectionStatus('error');
      };

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setError('Failed to establish connection');
      setConnectionStatus('error');
    }
  }, [isAuthenticated, user?.id, dashboardType, reconnectInterval]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close(1000); // Normal closure
      wsRef.current = null;
    }

    setIsConnected(false);
    setConnectionStatus('disconnected');
    setError(null);
    reconnectAttemptsRef.current = 0;
  }, []);

  const reconnect = useCallback(() => {
    disconnect();
    setTimeout(() => {
      reconnectAttemptsRef.current = 0;
      connect();
    }, 100);
  }, [disconnect, connect]);

  // Auto-connect on mount if enabled
  useEffect(() => {
    if (autoConnect && isAuthenticated && user?.id) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect, isAuthenticated, user?.id, connect, disconnect]);

  // Handle dashboard type changes
  useEffect(() => {
    if (isConnected && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'subscribe',
        dashboard: dashboardType,
        userId: user?.id
      }));
    }
  }, [dashboardType, isConnected, user?.id]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    data,
    isConnected,
    connectionStatus,
    lastUpdate,
    error,
    connect,
    disconnect,
    reconnect,
    // Helper functions for specific data access
    getPlatformData: () => data.platform,
    getAuthorData: () => data.author,
    getReaderData: () => data.reader,
    // Connection state helpers
    isReconnecting: connectionStatus === 'connecting' && reconnectAttemptsRef.current > 0,
    reconnectAttempts: reconnectAttemptsRef.current,
    maxReconnectAttempts
  };
}

// Specialized hooks for each dashboard type
export function usePlatformOwnerAnalytics() {
  return useRealTimeAnalytics({ dashboardType: 'platform-owner' });
}

export function useAuthorAnalytics() {
  return useRealTimeAnalytics({ dashboardType: 'author' });
}

export function useReaderAnalytics() {
  return useRealTimeAnalytics({ dashboardType: 'reader' });
}