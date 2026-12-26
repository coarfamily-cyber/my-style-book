const CACHE_NAME = 'my-style-book-v82';
const APP_SHELL = [
  './',
  './index.html',
  './jarvis-sync.js',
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
  './assets/lip-warm-brick.webp',
  './assets/lip-cool-rose.webp',
  './assets/eye-brown-liner.webp',
  './assets/beauty-finder-hero.webp',
  './assets/main-cover.webp',
  './assets/studio-look-female.webp',
  './assets/studio-look-male.webp',
  './assets/fit-map-belted.jpg',
  './assets/mannequin-tee-wide.jpg',
  './assets/mannequin-shirt-denim.jpg',
  './assets/mannequin-longcoat-slacks.jpg',
  './assets/mannequin-knit-skirt.jpg',
  './assets/mannequin-tank-shorts.jpg',
  './assets/mannequin-cardigan-mini.jpg',
  './assets/mannequin-cropjacket-denim.jpg',
  './assets/mannequin-sweat-cargo.jpg',
  './assets/mannequin-wrap-dress.jpg',
  './assets/mannequin-maxi-skirt.jpg',
  './assets/shoe-sneakers.jpg',
  './assets/shoe-boots.jpg',
  './assets/shoe-heels.jpg',
  './assets/shoe-slippers.jpg',
  './assets/shoe-loafers.jpg',
  './assets/hair-studio-bob.jpg',
  './assets/hair-studio-medium-layered.jpg',
  './assets/hair-studio-long-straight.jpg',
  './assets/hair-studio-ponytail.jpg',
  './assets/body-type-slim.jpg',
  './assets/body-type-curvy.jpg',
  './assets/body-type-plus.jpg',
  './assets/beauty-cheek-cool.jpg',
  './assets/beauty-lip-cool.jpg',
  './assets/beauty-cheek-spring.jpg',
  './assets/beauty-lip-winter.jpg',
  './assets/beauty-lip-coral.jpg',
  './assets/beauty-lip-mlbb.jpg',
  './assets/beauty-lip-red.jpg',
  './assets/beauty-lip-mauve.jpg',
  './assets/flatlay-burgundy-denim.jpg',
  './assets/flatlay-black-argyle.jpg',
  './assets/acc-hat.jpg',
  './assets/acc-scarf.jpg',
  './assets/acc-bag.jpg',
  './assets/acc-sunglasses-watch.jpg',
  './assets/eye-cool-espresso.webp',
  './assets/blush-warm-peach.webp',
  './assets/blush-cool-pink.webp',
  './assets/item-necklace-gold.webp',
  './assets/item-watch-silver.webp',
  './assets/item-bag-black.webp',
  './assets/item-shoes-loafer.webp',
  './assets/wear-look-f.webp',
  './assets/wear-look-m.webp',
  './assets/shade-arm-swatch.webp',
  './assets/hair-f-short.webp',
  './assets/hair-f-tassel.webp',
  './assets/hair-f-bob.webp',
  './assets/hair-f-cbob.webp',
  './assets/hair-f-hushbob.webp',
  './assets/hair-f-bonnie.webp',
  './assets/hair-f-layered-mid.webp',
  './assets/hair-f-build.webp',
  './assets/hair-f-mid-c.webp',
  './assets/hair-f-mid-s.webp',
  './assets/hair-f-jelly.webp',
  './assets/hair-f-mid-hush.webp',
  './assets/hair-f-long-straight.webp',
  './assets/hair-f-long-layered.webp',
  './assets/hair-f-elizabeth.webp',
  './assets/hair-f-glam.webp',
  './assets/hair-f-lowbun.webp',
  './assets/hair-f-ponytail.webp',
  './assets/hair-m-crop.webp',
  './assets/hair-m-ivy.webp',
  './assets/hair-m-pomade.webp',
  './assets/hair-m-dandy.webp',
  './assets/hair-m-part.webp',
  './assets/hair-m-leaf.webp',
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
  if (req.url.includes('hair_trends.json') || req.url.includes('style_trends.json') || req.url.includes('styling_rules.json') || req.url.includes('makeup_trends.json')) {
    event.respondWith(fetch(req).then((res) => { if (res && res.ok) { const clone = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, clone)); } return res; }).catch(() => caches.match(req).then((m) => m || new Response('{"items":[]}', { headers: { 'Content-Type': 'application/json' } }))));
    return;
  }
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then((res) => { const clone = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, clone)); return res; }).catch(() => caches.match(req).then((m) => m || caches.match('./offline.html'))));
    return;
  }
  event.respondWith(caches.match(req).then((cached) => cached || fetch(req).then((res) => { if (res && res.status === 200 && res.type === 'basic') { const clone = res.clone(); caches.open(CACHE_NAME).then((c) => c.put(req, clone)); } return res; }).catch(() => caches.match('./offline.html'))));
});
