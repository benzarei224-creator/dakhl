/* Dakhl Egg PWA: versioned cache and safe update from the older web app. */
const CACHE = 'egg-dakhl-v2';
const FILES = ['./','./index.html','./manifest.webmanifest','./icon.png','./icon512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && ['egg-dakhl-v1','dakhl-1.0.6-benyamin','dakhl-1.0.7-optional-signin'].includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => caches.open(CACHE).then(c => c.match('./index.html'))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(r => r || fetch(e.request))));
});
