const CACHE_NAME = 'coar-family-studio-v13';
const APP_SHELL = [
  './',
  './index.html',
  './offline.html',
  './manifest.json',
  './assets/mannequin-f-bob.webp',
  './assets/mannequin-f-wave.webp',
  './assets/mannequin-f-long.webp',
  './assets/mannequin-f-fit.webp',
  './assets/mannequin-m-short.webp',
  './assets/mannequin-m-fit.webp',
  './assets/lookbook-f-real.webp',
  './assets/lookbook-m-real.webp',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then((res) => { const clone = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, clone)); return res; }).catch(() => caches.match(req).then((m) => m || caches.match('./offline.html'))));
    return;
  }
  event.respondWith(caches.match(req).then((cached) => cached || fetch(req).then((res) => { if (res && res.status === 200 && res.type === 'basic') { const clone = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, clone)); } return res; }).catch(() => caches.match('./offline.html'))));
});
