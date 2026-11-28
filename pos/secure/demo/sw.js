const CACHE_NAME = 'nexuspos-v1.0.0';
const ASSETS = [
    './index.html',
    './css/style.css',
    './css/components.css',
    './js/api.js',
    './js/store.js',
    './js/app.js',
    './js/modules/auth.js',
    './js/modules/pos.js',
    './js/modules/products.js',
    './js/modules/categories.js',
    './js/modules/inventory.js',
    './js/modules/sales.js',
    './js/modules/suppliers.js',
    './js/modules/reports.js',
    './js/modules/users.js',
    './js/modules/shops.js',
    './manifest.json'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS);
        })
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    // API calls bypass cache or handle offline gracefully
    if (event.request.url.includes('../index.php')) {
        event.respondWith(
            fetch(event.request).catch(() => {
                return new Response(JSON.stringify({ status: 503, message: "Offline mode: Network request failed." }), {
                    headers: { 'Content-Type': 'application/json' }
                });
            })
        );
        return;
    }

    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            return cachedResponse || fetch(event.request);
        })
    );
});