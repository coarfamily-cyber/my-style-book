const CACHE_NAME = 'my-stylist-v107';
const CORE = [
  './',
  './index.html',
  './jarvis-sync.js',
  './manifest.json',
  './assets/main-cover.webp',
  './assets/look-camel-belted.jpg',
  './assets/look-charcoal-double.jpg',
  './assets/look-mocha-balmacaan.jpg',
  './assets/look-rose-pleats.jpg',
  './assets/look-ivory-puffer-denim.jpg',
  './assets/look-black-longpuffer.jpg',
  './assets/look-mustang-corduroy.jpg',
  './assets/look-tweed-burgundy.jpg',
  './assets/look-mini-check-boots.jpg',
  './assets/look-blazer-hotpants-boots.jpg',
  './assets/look-shearling-minidress-boots.jpg',
  './assets/look-cardigan-pleatsmini-boots.jpg',
  './assets/look-brown-redwoven.jpg',
  './assets/look-white-crop-denim.jpg',
  './assets/look-charcoal-brownwoven.jpg',
  './assets/look-poodlefur-lace.jpg',
  './assets/look-brownfur-pattern.jpg',
  './assets/look-capri-huntingcap.jpg',
  './assets/look-check-fleece-midi.jpg',
  './assets/look-sage-lightpuffer.jpg',
  './assets/look-flower-knit-clog.jpg',
  './assets/look-cashmere-camel.jpg',
  './assets/look-burgundy-mohair.jpg',
  './assets/look-alpaca-pleats.jpg',
  './assets/look-ruffle-oneshoulder-denim.jpg',
  './assets/look-whitefur-longdress.jpg',
  './assets/look-coatfit-blackpuffer.jpg',
  './assets/look-pinkpompom-shorts.jpg',
  './assets/look-taupe-ecofur.jpg',
  './assets/look-navy-woolcoat.jpg',
  './assets/look-darkbrown-mustang.jpg',
  './assets/look-taupe-shortpuffer.jpg',
  './assets/look-silver-cropfur.jpg',
  './assets/look-grey-halfcoat-mini.jpg',
  './assets/look-ivory-fur-jogger.jpg',
  './assets/look-cream-belted-puffer.jpg',
  './assets/look-beige-mustang-cord.jpg',
  './assets/look-beige-cropfur-boots.jpg',
  './assets/look-black-belted-longcoat.jpg',
  './assets/look-hairy-black-cardigan.jpg',
  './assets/look-ivory-offshoulder-skort.jpg',
  './assets/look-shearling-peachtee.jpg',
  './assets/look-lavender-polo-coat.jpg',
  './assets/look-cocoa-shearling-coat.jpg',
  './assets/look-khaki-buckle-cargo.jpg',
  './assets/look-camel-creamwide.jpg',
  './assets/look-grey-redmuffler.jpg',
  './assets/look-ivory-denim.jpg',
  './assets/look-allblack-silkcoat.jpg',
  './assets/look-camel-bluelayered.jpg',
  './assets/look-yellowgreen-layered.jpg',
  './assets/look-oatmeal-shawlcollar.jpg',
  './assets/look-espresso-pleats.jpg',
  './assets/look-kieunse-burgundy-mustang.jpg',
  './assets/look-kieunse-camel-latte.jpg',
  './assets/look-kieunse-leather-jacket.jpg',
  './assets/look-kieunse-leather-puffer.jpg',
  './assets/look-kieunse-longskirt-wrap.jpg',
  './assets/look-kieunse-suit-set.jpg',
  './assets/look-kieunse-tweed-white.jpg',
  './assets/look-kieunse-white-dress.jpg',
  './assets/look-kieunse-white-shirt-black.jpg',
  './assets/look-kieunse-white-shirt-denim.jpg',
  './assets/look-kieunse-whiteskirt-cardigan.jpg',
  './assets/look-kieunse-whitewide-pastel.jpg',
  './assets/flatlay-burgundy-denim.jpg',
  './assets/flatlay-black-argyle.jpg',
  './assets/beauty-prod-base.jpg',
  './assets/beauty-prod-eye.jpg',
  './assets/beauty-prod-cheek.jpg',
  './assets/beauty-prod-lip.jpg',
  './assets/shoe-boots.jpg',
  './assets/shoe-heels.jpg',
  './assets/shoe-loafers.jpg',
  './assets/shoe-sneakers.jpg',
  './assets/shoe-slippers.jpg',
  './assets/acc-bag.jpg',
  './assets/acc-scarf.jpg',
  './assets/acc-hat.jpg',
  './assets/acc-sunglasses-watch.jpg'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  if (e.request.url.includes('hair_trends.json') || e.request.url.includes('style_trends.json') || e.request.url.includes('styling_rules.json') || e.request.url.includes('makeup_trends.json')) {
    e.respondWith(fetch(e.request).then(res => {
      if (res && res.ok) { const clone = res.clone(); caches.open(CACHE_NAME).then(c => c.put(e.request, clone)); }
      return res;
    }).catch(() => caches.match(e.request).then(m => m || new Response('{"items":[]}', { headers: { 'Content-Type': 'application/json' } }))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    const clone = res.clone();
    caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
    return res;
  }).catch(() => caches.match('./index.html'))));
});
