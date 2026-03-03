// ===== Puzzle Master Service Worker =====

const CACHE_NAME = 'puzzle-master-v1.0.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/game.js',
  '/manifest.json',
  '/sw.js',
  // Icons (placeholder - these would need to be created)
  '/icons/icon-72x72.png',
  '/icons/icon-96x96.png',
  '/icons/icon-128x128.png',
  '/icons/icon-144x144.png',
  '/icons/icon-152x152.png',
  '/icons/icon-192x192.png',
  '/icons/icon-384x384.png',
  '/icons/icon-512x512.png',
  // Screenshots (placeholder - these would need to be created)
  '/screenshots/home-screen.jpg',
  '/screenshots/game-screen.jpg',
  '/screenshots/settings-screen.jpg',
  '/screenshots/mobile-home.jpg',
  '/screenshots/mobile-game.jpg'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event - serve cached content when offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Clone the request because it's consumed by fetch
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest).then(
          (response) => {
            // Check if we received a valid response
            if(!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response because it's consumed by cache.put
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        );
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Background sync for saving game data when offline
self.addEventListener('sync', (event) => {
  if (event.tag === 'save-game-data') {
    event.waitUntil(syncGameData());
  }
});

function syncGameData() {
  // This would sync saved game data when connection is restored
  // Implementation would depend on backend API
  return Promise.resolve();
}

// Push notifications (for future implementation)
self.addEventListener('push', (event) => {
  const options = {
    body: 'Your daily puzzle challenge is ready!',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'play',
        title: 'Play Now',
        icon: '/icons/icon-192x192.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icons/icon-192x192.png'
      }
    ]
  };

  if (event.data) {
    const payload = event.data.json();
    options.body = payload.body || options.body;
  }

  event.waitUntil(
    self.registration.showNotification('Puzzle Master', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'play') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Background fetch for large assets
self.addEventListener('backgroundfetch', (event) => {
  if (event.tag === 'download-puzzle-packs') {
    event.waitUntil(
      handleBackgroundFetch(event)
    );
  }
});

async function handleBackgroundFetch(event) {
  try {
    const registration = await event.updateUI({
      title: 'Downloading Puzzle Packs...'
    });

    // Handle successful download
    event.waitUntil(
      registration.match('/').then(response => {
        if (response) {
          return response.json();
        }
      })
    );
  } catch (error) {
    console.error('Background fetch failed:', error);
  }
}

// Cache management utilities
async function clearOldCaches() {
  const cacheNames = await caches.keys();
  const oldCaches = cacheNames.filter(name => name !== CACHE_NAME);
  
  await Promise.all(
    oldCaches.map(name => caches.delete(name))
  );
}

// Performance monitoring
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    clearOldCaches();
  }
});