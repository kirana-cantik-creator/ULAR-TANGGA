/* Service worker: bisa dimainkan offline setelah dimuat sekali. Jaringan dulu, cache sebagai cadangan. */
const CACHE = 'kirana-ut-v1.3.1';
const FILES = ['./', './index.html', './style.css', './script.js', './manifest.json', './assets/logo.png', './assets/icon-192.png', './assets/icon-512.png', './assets/maskot.png', './assets/logo-kirana-cantik.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res && res.ok && new URL(e.request.url).origin === location.origin) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html'))));
});
