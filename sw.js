const CACHE_NAME = 'pingdo-v3';
const ASSETS = ['./', './index.html', './style.css', './script.js', './advanced.js', './icon.svg', './manifest.json'];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', (e) => {
    e.respondWith(
        caches.match(e.request).then((cached) => cached || fetch(e.request))
    );
});
