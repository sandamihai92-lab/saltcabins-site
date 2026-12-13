// Service worker for the Ocnele Mari map pages only (registered with a narrow scope).
var V = 'harta-v1';
var CORE = [
  '/harta-ocnele-mari.html',
  '/en/ocnele-mari-map.html',
  '/fonts/lora.woff', '/fonts/dmsans.woff', '/fonts/montserrat.woff',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'
];
var MAX_RUNTIME = 400;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(CORE.map(function (u) { return c.add(new Request(u, { mode: u.indexOf('http') === 0 ? 'cors' : 'same-origin' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('harta-') === 0 && k !== V && k !== V + '-rt'; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function trim(cache) {
  cache.keys().then(function (ks) { if (ks.length > MAX_RUNTIME) { for (var i = 0; i < ks.length - MAX_RUNTIME; i++) cache.delete(ks[i]); } });
}

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  // pages: network first, cached copy when offline
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(function (res) {
      var copy = res.clone(); caches.open(V).then(function (c) { c.put(u.pathname, copy); });
      return res;
    }).catch(function () { return caches.match(u.pathname).then(function (m) { return m || caches.match(r); }); }));
    return;
  }
  // map tiles, photos, Leaflet, fonts: cache first, keep what was viewed
  var rt = /tile\.openstreetmap\.org$/.test(u.hostname) || /wikimedia\.org$/.test(u.hostname) || u.hostname === 'cdnjs.cloudflare.com' || u.pathname.indexOf('/fonts/') === 0;
  if (rt) {
    e.respondWith(caches.match(r).then(function (m) {
      return m || fetch(r).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) { var copy = res.clone(); caches.open(V + '-rt').then(function (c) { c.put(r, copy); trim(c); }); }
        return res;
      });
    }));
  }
});
