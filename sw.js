// Keeps Trackpick's own files on the device so it opens without internet.
const CACHE = 'trackpick-v26';
const FILES = ['./', './index.html', './app.js', './data/games.txt', './data/catalog.txt', './data/series.txt', './data/full.txt', './data/lists.txt'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const mine = url.origin === location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (e.request.method !== 'GET' || (!mine && !font)) return;
  // Network first, so updates show up; fall back to the saved copy offline.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)) } return r })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
