// Unified cache management patterns for consistent data handling
// This file standardizes cache invalidation and management across the application

import { QueryClient } from "@tanstack/react-query";
import { queryClient } from "./queryClient";

// Cache key patterns for consistent invalidation
export const CACHE_KEYS = {
  // User and authentication
  AUTH_USER: "/api/auth/user",
  USER_PROFILE: "/api/users/profile",
  
  // Books and content
  BOOKS: "/api/books",
  BOOK_CHAPTERS: "/api/books/:id/chapters",
  PHOTO_STORIES: "/api/photo-stories",
  QUOTE_BOOKS: "/api/quote-books",
  
  // Community and social
  MESSAGES: "/api/messages",
  NOTIFICATIONS: "/api/notifications",
  FORUM_POSTS: "/api/forum/posts",
  
  // Analytics and data
  ANALYTICS: "/api/analytics",
  STATISTICS: "/api/statistics",
  
  // Media and templates
  MEDIA_FILES: "/api/media/files",
  TEMPLATES: "/api/templates",
  
  // Platform and admin
  PLATFORM_STATS: "/api/platform/stats",
  FOUNDING_MEMBERS: "/api/founding-members",
} as const;

// Cache invalidation helpers
export function invalidateAuthCache(): void {
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.AUTH_USER] });
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.USER_PROFILE] });
}

export function invalidateBookCache(bookId?: string): void {
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.BOOKS] });
  if (bookId) {
    queryClient.invalidateQueries({ 
      queryKey: [CACHE_KEYS.BOOK_CHAPTERS.replace(':id', bookId)] 
    });
  }
}

export function invalidatePhotoStoryCache(): void {
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.PHOTO_STORIES] });
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.TEMPLATES] });
}

export function invalidateQuoteBookCache(): void {
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.QUOTE_BOOKS] });
}

export function invalidateMessagingCache(threadId?: string): void {
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.MESSAGES] });
  if (threadId) {
    queryClient.invalidateQueries({ 
      queryKey: ["/api/messages/thread", threadId] 
    });
  }
}

export function invalidateNotificationCache(): void {
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.NOTIFICATIONS] });
  queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
}

export function invalidateForumCache(): void {
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.FORUM_POSTS] });
}

export function invalidateAnalyticsCache(): void {
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.ANALYTICS] });
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.STATISTICS] });
}

export function invalidateMediaCache(): void {
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.MEDIA_FILES] });
}

export function invalidatePlatformCache(): void {
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.PLATFORM_STATS] });
  queryClient.invalidateQueries({ queryKey: [CACHE_KEYS.FOUNDING_MEMBERS] });
}

// Selective cache clearing for performance
export function clearUserSpecificCache(): void {
  invalidateAuthCache();
  invalidateMessagingCache();
  invalidateNotificationCache();
  invalidateAnalyticsCache();
}

export function clearContentCache(): void {
  invalidateBookCache();
  invalidatePhotoStoryCache();
  invalidateQuoteBookCache();
  invalidateForumCache();
}

export function clearAllCache(): void {
  queryClient.clear();
}

// Cache warming strategies
export function warmEssentialCache(): void {
  // Pre-fetch critical data
  queryClient.prefetchQuery({
    queryKey: [CACHE_KEYS.AUTH_USER],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  queryClient.prefetchQuery({
    queryKey: ["/api/notifications/unread-count"],
    staleTime: 30 * 1000, // 30 seconds
  });
}

// Cache optimization settings
export const CACHE_CONFIG = {
  // Standard cache times
  SHORT_CACHE: 30 * 1000,       // 30 seconds
  MEDIUM_CACHE: 5 * 60 * 1000,   // 5 minutes
  LONG_CACHE: 30 * 60 * 1000,    // 30 minutes
  PERSISTENT_CACHE: Infinity,     // Until manual invalidation
  
  // Retry configuration
  RETRY_COUNT: 3,
  RETRY_DELAY: 1000,
  
  // Stale time recommendations by data type
  STALE_TIMES: {
    // Real-time data
    notifications: 30 * 1000,
    messages: 5 * 1000,
    liveStats: 10 * 1000,
    
    // User data
    userProfile: 5 * 60 * 1000,
    userSettings: 10 * 60 * 1000,
    
    // Content data
    books: 10 * 60 * 1000,
    chapters: 15 * 60 * 1000,
    quotes: 5 * 60 * 1000,
    
    // Static data
    templates: 30 * 60 * 1000,
    systemSettings: 60 * 60 * 1000,
    
    // Analytics
    dailyStats: 5 * 60 * 1000,
    monthlyStats: 30 * 60 * 1000,
  }
} as const;

// Cache status monitoring
export function getCacheStats(): {
  totalQueries: number;
  staleCacheEntries: number;
  activeFetches: number;
} {
  const cache = queryClient.getQueryCache();
  const queries = cache.getAll();
  
  return {
    totalQueries: queries.length,
    staleCacheEntries: queries.filter(q => q.isStale()).length,
    activeFetches: queries.filter(q => q.state.fetchStatus === 'fetching').length,
  };
}

// Development helpers
export function logCacheStats(): void {
  if (process.env.NODE_ENV === 'development') {
    const stats = getCacheStats();
    console.log('Cache Stats:', stats);
    
    const cache = queryClient.getQueryCache();
    const queries = cache.getAll();
    
    console.group('Active Queries:');
    queries.forEach(query => {
      console.log({
        key: query.queryKey,
        state: query.state.status,
        stale: query.isStale(),
        fetching: query.state.fetchStatus === 'fetching',
        lastUpdated: query.state.dataUpdatedAt,
      });
    });
    console.groupEnd();
  }
}

// Cache cleanup utilities
export function cleanupStaleCache(): void {
  const cache = queryClient.getQueryCache();
  const staleQueries = cache.getAll().filter(q => q.isStale());
  
  staleQueries.forEach(query => {
    // Remove queries that haven't been accessed in over an hour
    const lastAccessed = query.state.dataUpdatedAt;
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    
    if (lastAccessed < oneHourAgo) {
      queryClient.removeQueries({ queryKey: query.queryKey });
    }
  });
}

// Setup automatic cache cleanup
export function setupCacheCleanup(): void {
  // Clean up stale cache every 10 minutes
  setInterval(cleanupStaleCache, 10 * 60 * 1000);
}

// Cache debugging utilities
export function debugQuery(queryKey: string[]): void {
  if (process.env.NODE_ENV === 'development') {
    const cache = queryClient.getQueryCache();
    const query = cache.find({ queryKey });
    
    if (query) {
      console.group(`Query Debug: ${queryKey.join(' > ')}`);
      console.log('State:', query.state);
      console.log('Options:', query.options);
      console.log('Observers:', query.getObserversCount());
      console.groupEnd();
    } else {
      console.log(`Query not found: ${queryKey.join(' > ')}`);
    }
  }
}