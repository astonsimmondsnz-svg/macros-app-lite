// Keeps a full copy of the app on the phone. Only this app's own files are stored.
const APP = `macros ${registration.scope} `;
const CACHE = APP + '97f8a3ffe48a';
const FILES = ['./', "./assets/esm-Ca9E5NFH.js","./assets/index-CsTllBHQ.css","./assets/index-DXTYdMwr.js","./assets/node.browser-B1Z0MvcI.js","./assets/node.browser-DROrYP5q.js","./assets/sdk-Bc8mVOji.js","./assets/search.worker-CIriZlMn.js","./data/foods.json","./data/products.json","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable.svg","./icons/icon.svg","./icons/maskable-512.png","./index.html","./manifest.json"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.filter((f) => f !== './index.html'))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(APP) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // Newest version when online, saved copy when not.
    e.respondWith(fetch(e.request).then((r) => (r.ok ? r : Promise.reject())).catch(() => caches.match('./', { cacheName: CACHE, ignoreVary: true })));
    return;
  }
  e.respondWith(caches.match(e.request, { cacheName: CACHE, ignoreVary: true }).then((hit) => hit || fetch(e.request)));
});
