// Service worker vendeck.com (generowany przez build: wersja i lista precache)
const VERSION = '__VERSION__';
const PRECACHE = __PRECACHE__;
const STATIC = `static-${VERSION}`;
const PAGES = 'pages-v1';
const IMAGES = 'images-v1';
const MAX_IMAGES = 200;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keep = [STATIC, PAGES, IMAGES];
    for (const k of await caches.keys()) if (!keep.includes(k)) await caches.delete(k);
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

async function trim(cacheName, max) {
  const c = await caches.open(cacheName);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Tylko GET z tej samej domeny — API (api.vendeck.com), mapa i inne domeny idą bez SW (bez cache)
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  // Strony: najpierw sieć, potem cache, na końcu strona offline
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const res = (await e.preloadResponse) || (await fetch(req));
        if (res.ok) (await caches.open(PAGES)).put(req, res.clone());
        return res;
      } catch {
        return (await caches.match(req)) || (await caches.match('/offline.html'));
      }
    })());
    return;
  }

  // Assety z hashem i obrazy: najpierw cache (pliki są niezmienne)
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/img/')) {
    e.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && url.pathname.startsWith('/img/')) {
        (await caches.open(IMAGES)).put(req, res.clone());
        trim(IMAGES, MAX_IMAGES);
      }
      return res;
    })());
    return;
  }

  // Pozostałe (fragmenty galerii, ikony, PDF): z cache, odświeżane w tle
  e.respondWith((async () => {
    const c = await caches.open(PAGES);
    const hit = await c.match(req);
    const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })());
});
