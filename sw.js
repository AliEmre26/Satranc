// Satranç Analiz — çevrimdışı önbellek
const V = 'sa-v2';
const CORE = ['./', 'index.html', 'app.js', 'openings.json', 'puzzles.csv', 'stockfish-18-lite-single.js', 'stockfish-18-lite-single.wasm', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const put = (req, res) => { if (res && res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(req, c)); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== location.origin) return;
  const fresh = req.mode === 'navigate' || /\/(index\.html|app\.js)?$/.test(u.pathname);
  if (fresh) {
    // sayfa ve kod: önce ağ (güncelleme gelsin), 4 sn'de yanıt yoksa önbellek
    e.respondWith(new Promise(res => {
      let done = false; const fb = () => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html'));
      const t = setTimeout(() => { if (!done) { done = true; fb().then(res); } }, 4000);
      fetch(req).then(r => { put(req, r); if (!done) { done = true; clearTimeout(t); res(r); } }).catch(() => { if (!done) { done = true; clearTimeout(t); fb().then(res); } });
    }));
  } else {
    // motor, bulmacalar, açılışlar: önce önbellek
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(x => put(req, x))));
  }
});
