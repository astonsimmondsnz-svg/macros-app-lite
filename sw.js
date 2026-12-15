// Keeps a full copy of the app on the phone. Only this app's own files are stored.
const APP = `macros ${registration.scope} `;
const CACHE = APP + '2a496a01685e';
const FILES = ['./', "./assets/dawn-3jXwTm4d.webp","./assets/dawn-dark-BUK4zS0l.webp","./assets/dawn-dark-soft-DjpitcEk.webp","./assets/dawn-eujG7_yM.webp","./assets/dawn-soft-BOJROjjQ.webp","./assets/day-1m1uMkdo.webp","./assets/day-G5JMMUSI.webp","./assets/day-dark-Be92e9oB.webp","./assets/day-dark-soft-iv_yyOSH.webp","./assets/day-soft-BCDVfdwD.webp","./assets/demoData-iEwaMdjl.js","./assets/dusk-CLAJDU8h.webp","./assets/dusk-TF2tdJzk.webp","./assets/dusk-dark-Czlf2z3u.webp","./assets/dusk-dark-soft-Ctsjjk8L.webp","./assets/dusk-soft-BGcTs0OI.webp","./assets/esm-Ca9E5NFH.js","./assets/female-back-hqUpNfL-.webp","./assets/female-front-CMflUwQr.webp","./assets/index-BrVSOUDR.js","./assets/index-DAmB9jsh.css","./assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2","./assets/inter-latin-opsz-normal-BwkfbSeq.woff2","./assets/male-back-6T26EN2h.webp","./assets/male-front-0b0xhsRv.webp","./assets/night-95P7C0NK.webp","./assets/night-Cbjh7qSH.webp","./assets/night-dark-D9SfW0TQ.webp","./assets/night-dark-soft-DL1AwXI1.webp","./assets/night-soft-L_086Vd9.webp","./assets/node.browser-Biv1VuJw.js","./assets/node.browser-DRXc7Cx1.js","./assets/sdk-bD2LaIk5.js","./assets/search.worker-wurHY9CS.js","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable.svg","./icons/icon.svg","./icons/maskable-512.png","./index.html","./manifest.json"];
// The big food lists rarely change, so they are kept apart and only fetched again when they do.
const KEEP = `macros-data ${registration.scope}`;
const DATA = {"./data/foods.json":"fc80425881bd","./data/products.json":"b96db482aed8"};
const dataKey = (path) => new URL(`${path}?v=${DATA[path]}`, registration.scope).href;
const dataPath = (url) => Object.keys(DATA).find((p) => new URL(p, registration.scope).pathname === url.pathname);
async function fill() {
  const c = await caches.open(KEEP);
  for (const p of Object.keys(DATA)) {
    if (await c.match(dataKey(p))) continue;
    const r = await fetch(new URL(p, registration.scope), { cache: 'no-cache' });
    if (!r.ok) throw new Error('data');
    await c.put(dataKey(p), r);
  }
}
self.addEventListener('install', (e) => {
  e.waitUntil(Promise.all([caches.open(CACHE).then((c) => c.addAll(FILES.filter((f) => f !== './index.html'))), fill()]).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  const now = Object.keys(DATA).map(dataKey);
  e.waitUntil(Promise.all([
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(APP) && k !== CACHE).map((k) => caches.delete(k)))),
    caches.open(KEEP).then((c) => c.keys().then((rs) => Promise.all(rs.filter((r) => !now.includes(r.url)).map((r) => c.delete(r))))),
  ]).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // Newest version when online, saved copy when offline or when the connection is too slow to wait for.
    const saved = () => caches.match('./', { cacheName: CACHE, ignoreVary: true });
    const fresh = fetch(e.request).then((r) => (r.ok ? r : Promise.reject()));
    fresh.catch(() => {});
    const slow = new Promise((done) => setTimeout(done, 3000)).then(saved).then((hit) => hit || fresh);
    e.respondWith(Promise.race([fresh, slow]).catch(saved));
    return;
  }
  const data = dataPath(url);
  if (data) { e.respondWith(caches.open(KEEP).then((c) => c.match(dataKey(data))).then((hit) => hit || fetch(e.request))); return; }
  e.respondWith(caches.match(e.request, { cacheName: CACHE, ignoreVary: true }).then((hit) => hit || fetch(e.request)));
});
