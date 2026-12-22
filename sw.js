/* Chess Course Trainer service worker: network-first with offline cache fallback. */
var CACHE = 'cce-v1';
var ASSETS = ['.', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  // Only handle the chess app's own files. Other sites (relay, GitHub data) and
  // other pages on this address (like /mat-buddies/) go straight to the network.
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/mat-buddies') !== -1) return;
  // The chess engine: never pre-downloaded (not in ASSETS). Once it has been used it is served from
  // the cache, so it is downloaded once and works offline. A new version needs new file names.
  if (url.pathname.indexOf('/engine/') !== -1) {
    e.respondWith(caches.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (r) {
        if (r.ok) {
          var keep = r.clone();
          e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(e.request, keep); }));
        }
        return r;
      });
    }));
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then(function (r) {
        var copy = r.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return r;
      })
      .catch(function () {
        return caches.match(e.request, { ignoreSearch: true }).then(function (r) {
          return r || caches.match('index.html');
        });
      })
  );
});
