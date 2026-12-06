/* Service worker: primero red (siempre la versión nueva) y, si no hay conexión, lo guardado */
var CACHE = 'reino-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    var c = r.clone(); caches.open(CACHE).then(function (ca) { ca.put(e.request, c); }); return r;
  }).catch(function () { return caches.match(e.request); }));
});
