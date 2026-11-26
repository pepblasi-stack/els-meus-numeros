/* Els Meus Números — service worker
   Desa l'app al mòbil perquè funcioni sense internet.
   IMPORTANT: canvia VERSIO a cada publicació perquè l'iPhone detecti la versió nova. */
const VERSIO = '1.9.0';
const CACHE = 'emn-' + VERSIO;
const FITXERS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FITXERS.map(u => new Request(u, {cache: 'reload'})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('emn-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.match(r, {ignoreSearch: true}).then(hit => hit || fetch(r).then(resp => {
      if (resp.ok && resp.type === 'basic') { const cp = resp.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
      return resp;
    }).catch(() => r.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
  );
});
