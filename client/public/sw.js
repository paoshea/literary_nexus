const CACHE_NAME = 'bookbridge-v2';
const STATIC_CACHE = 'bookbridge-static-v2';
const DYNAMIC_CACHE = 'bookbridge-dynamic-v2';

// Assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/offline.html',
  // Core app shell
  '/src/main.tsx',
  '/src/App.tsx',
  '/src/index.css',
  // Reading interface essentials
  '/src/components/mobile-reading-interface.tsx',
  '/src/services/offline-content-manager.ts',
  // Fonts and icons
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
];

// API endpoints to cache
const API_CACHE_PATTERNS = [
  /\/api\/books\/\d+$/,
  /\/api\/books\/\d+\/chapters$/,
  /\/api\/user\/reading-preferences$/,
  /\/api\/user\/bookmarks$/
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE).then((cache) => {
        console.log('Service Worker: Caching static assets');
        return cache.addAll(STATIC_ASSETS.filter(asset => !asset.startsWith('/src')));
      }).catch((error) => {
        console.log('Service Worker: Failed to cache some static assets, continuing anyway:', error);
        return Promise.resolve();
      }),
      caches.open(DYNAMIC_CACHE).then(() => {
        console.log('Service Worker: Dynamic cache initialized');
      })
    ]).then(() => {
      console.log('Service Worker: Installation complete');
      return self.skipWaiting();
    }).catch((error) => {
      console.log('Service Worker: Installation failed, but continuing:', error);
      return self.skipWaiting();
    })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
            console.log('Service Worker: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('Service Worker: Activation complete');
      return self.clients.claim();
    })
  );
});

// Fetch event - handle requests with cache-first strategy for static assets
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip chrome-extension requests
  if (url.protocol === 'chrome-extension:') {
    return;
  }

  event.respondWith(handleFetch(request));
});

async function handleFetch(request) {
  const url = new URL(request.url);

  try {
    // Handle different types of requests
    if (isStaticAsset(url)) {
      return await handleStaticAsset(request);
    } else if (isAPIRequest(url)) {
      return await handleAPIRequest(request);
    } else if (isBookContent(url)) {
      return await handleBookContent(request);
    } else {
      return await handleDynamicContent(request);
    }
  } catch (error) {
    console.error('Service Worker: Fetch error:', error);
    return await handleOfflineFallback(request);
  }
}

// Static assets - cache first
async function handleStaticAsset(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(STATIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    // Return offline fallback for essential assets
    if (request.url.includes('.css') || request.url.includes('.js')) {
      return new Response('/* Offline */', { 
        headers: { 'Content-Type': 'text/css' } 
      });
    }
    throw error;
  }
}

// API requests - network first, cache fallback
async function handleAPIRequest(request) {
  const url = new URL(request.url);
  
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok && shouldCacheAPI(url)) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
  } catch (error) {
    // Try cache for cacheable API requests
    if (shouldCacheAPI(url)) {
      const cachedResponse = await caches.match(request);
      if (cachedResponse) {
        // Add offline indicator header
        const response = cachedResponse.clone();
        response.headers.set('X-Served-By', 'sw-cache');
        return response;
      }
    }
    
    // Return offline API response
    return new Response(JSON.stringify({
      error: 'Offline',
      message: 'This content is not available offline'
    }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Book content - cache first for offline reading
async function handleBookContent(request) {
  const cachedResponse = await caches.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    // Check IndexedDB for offline book content
    return await getOfflineBookContent(request);
  }
}

// Dynamic content - network first
async function handleDynamicContent(request) {
  const url = new URL(request.url);
  
  try {
    const networkResponse = await fetch(request);
    
    // Cache successful responses for short term
    if (networkResponse.ok && request.url.includes(self.location.origin)) {
      const cache = await caches.open(DYNAMIC_CACHE);
      // Set a shorter TTL for dynamic content
      const response = networkResponse.clone();
      response.headers.set('sw-cached-at', Date.now().toString());
      cache.put(request, response);
    }
    
    return networkResponse;
  } catch (error) {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Check if we're truly offline before applying fallback logic
    const isActuallyOffline = await checkIfOffline();
    
    // If we're online, return a simple pass-through response
    if (!isActuallyOffline) {
      // For Safari compatibility, return a proper Response instead of throwing
      return fetch(request.clone()).catch(() => {
        return new Response('Network temporarily unavailable', { 
          status: 503, 
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain' } 
        });
      });
    }
    
    // Only use offline fallback when actually offline
    return await handleOfflineFallback(request);
  }
}

// Offline fallback - only show offline screen when actually offline
async function handleOfflineFallback(request) {
  const url = new URL(request.url);
  
  // Don't intercept HTML requests during normal operation
  if (request.headers.get('accept')?.includes('text/html')) {
    // Let the browser handle HTML requests naturally when online
    return undefined; // This allows the browser to handle the request normally
  }
  
  // Only handle non-HTML requests or when actually offline
  const isActuallyOffline = await checkIfOffline();
  
  if (isActuallyOffline) {
    // Only return offline page if truly offline and it's an HTML request
    if (request.headers.get('accept')?.includes('text/html')) {
      const offlineResponse = await caches.match('/offline.html');
      return offlineResponse || new Response('Offline', { 
        status: 503, 
        headers: { 'Content-Type': 'text/html' } 
      });
    }
  }
  
  return undefined; // Let browser handle normally
}

// Check if actually offline by testing connectivity
async function checkIfOffline() {
  try {
    // First check navigator.onLine (basic browser connectivity check)
    if (!navigator.onLine) {
      return true;
    }
    
    // Try to fetch a lightweight endpoint to test actual connectivity
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout
    
    const response = await fetch('/api/health', {
      method: 'HEAD',
      cache: 'no-cache',
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    return !response.ok; // We're offline if the health check fails
  } catch (error) {
    // Only return true for actual network errors, not deployment issues
    if (error.name === 'AbortError') {
      console.log('Service Worker: Health check timed out, checking again');
      return false; // Don't assume offline on timeout
    }
    return navigator.onLine === false; // Only offline if browser says so
  }
}

// Helper functions
function isStaticAsset(url) {
  const staticExtensions = ['.css', '.js', '.png', '.jpg', '.jpeg', '.svg', '.woff', '.woff2'];
  return staticExtensions.some(ext => url.pathname.includes(ext)) ||
         url.hostname === 'fonts.googleapis.com' ||
         url.hostname === 'fonts.gstatic.com';
}

function isAPIRequest(url) {
  return url.pathname.startsWith('/api/');
}

function isBookContent(url) {
  return url.pathname.includes('/books/') && 
         (url.pathname.includes('/content') || url.pathname.includes('/chapters'));
}

function shouldCacheAPI(url) {
  return API_CACHE_PATTERNS.some(pattern => pattern.test(url.pathname));
}

// Get offline book content from IndexedDB
async function getOfflineBookContent(request) {
  try {
    // This would integrate with the OfflineContentManager
    const url = new URL(request.url);
    const bookId = extractBookIdFromURL(url);
    
    if (bookId) {
      // In a real implementation, this would call IndexedDB
      // For now, return a placeholder offline response
      return new Response(JSON.stringify({
        error: 'Content not available offline',
        bookId: bookId,
        suggestion: 'Download this book for offline reading'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } catch (error) {
    console.error('Service Worker: Error getting offline content:', error);
  }
  
  return new Response('Book content not available offline', { status: 404 });
}

function extractBookIdFromURL(url) {
  const match = url.pathname.match(/\/books\/(\d+)/);
  return match ? match[1] : null;
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync triggered:', event.tag);
  
  if (event.tag === 'reading-progress-sync') {
    event.waitUntil(syncReadingProgress());
  } else if (event.tag === 'bookmarks-sync') {
    event.waitUntil(syncBookmarks());
  }
});

async function syncReadingProgress() {
  try {
    // Sync reading progress when back online
    const response = await fetch('/api/sync/reading-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(await getOfflineReadingProgress())
    });
    
    if (response.ok) {
      console.log('Service Worker: Reading progress synced');
      await clearOfflineReadingProgress();
    }
  } catch (error) {
    console.error('Service Worker: Failed to sync reading progress:', error);
  }
}

async function syncBookmarks() {
  try {
    // Sync bookmarks when back online
    const response = await fetch('/api/sync/bookmarks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(await getOfflineBookmarks())
    });
    
    if (response.ok) {
      console.log('Service Worker: Bookmarks synced');
      await clearOfflineBookmarks();
    }
  } catch (error) {
    console.error('Service Worker: Failed to sync bookmarks:', error);
  }
}

// Placeholder functions for offline data management
async function getOfflineReadingProgress() {
  // This would integrate with IndexedDB OfflineContentManager
  return {};
}

async function clearOfflineReadingProgress() {
  // Clear synced progress from IndexedDB
}

async function getOfflineBookmarks() {
  // This would integrate with IndexedDB OfflineContentManager
  return [];
}

async function clearOfflineBookmarks() {
  // Clear synced bookmarks from IndexedDB
}

// Push notifications for reading reminders
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push notification received');
  
  const options = {
    body: event.data ? event.data.text() : 'Time for your daily reading!',
    icon: '/icon-192.png',
    badge: '/icon-72.png',
    tag: 'reading-reminder',
    requireInteraction: false,
    actions: [
      {
        action: 'open',
        title: 'Open Book'
      },
      {
        action: 'dismiss',
        title: 'Later'
      }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification('BookBridge Reading Reminder', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked');
  
  event.notification.close();
  
  if (event.action === 'open') {
    event.waitUntil(
      clients.openWindow('/continue-reading')
    );
  }
});

// Message handling for communication with main thread
self.addEventListener('message', (event) => {
  console.log('Service Worker: Message received:', event.data);
  
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'CACHE_BOOK') {
    event.waitUntil(cacheBookForOffline(event.data.bookId));
  } else if (event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(clearDynamicCache());
  }
});

async function cacheBookForOffline(bookId) {
  try {
    const cache = await caches.open(DYNAMIC_CACHE);
    const bookUrls = [
      `/api/books/${bookId}`,
      `/api/books/${bookId}/chapters`,
      `/api/books/${bookId}/content`
    ];
    
    await Promise.all(
      bookUrls.map(async (url) => {
        try {
          const response = await fetch(url);
          if (response.ok) {
            await cache.put(url, response);
          }
        } catch (error) {
          console.error(`Failed to cache ${url}:`, error);
        }
      })
    );
    
    console.log(`Service Worker: Book ${bookId} cached for offline reading`);
  } catch (error) {
    console.error('Service Worker: Failed to cache book:', error);
  }
}

async function clearDynamicCache() {
  try {
    await caches.delete(DYNAMIC_CACHE);
    await caches.open(DYNAMIC_CACHE);
    console.log('Service Worker: Dynamic cache cleared');
  } catch (error) {
    console.error('Service Worker: Failed to clear dynamic cache:', error);
  }
}