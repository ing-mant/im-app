// Service worker mínimo: hace instalable la app y guarda solo esta página de entrada y sus íconos.
// La app de Google nunca se guarda aquí (siempre se pide en vivo).
var CACHE = 'im-app-v5';
var ARCHIVOS = ['./', './index.html', './entrada.js', './manifest.json', './icono-192.png', './icono-512.png', './apple-touch-icon.png', './favicon-32.png', './icono.svg'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return; // Google y el resto: directo a la red
  if (u.pathname.indexOf('/im-app/') === 0 && /^\/im-app\/(entrada\.js|index\.html)?$/.test(u.pathname)) { e.respondWith(rapido(e.request, /entrada/.test(u.pathname) ? './entrada.js' : './index.html')); return; }
  e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); return r; }).catch(function () { return caches.match(e.request); }));
});

// v6.74: primero la red (así un arreglo llega al tiro), pero si no contesta en 0,3 s se usa la copia guardada y la nueva queda para la próxima apertura.
function rapido(req, clave) {
  return caches.open(CACHE).then(function (c) {
    var red = fetch(req.url, { cache: 'no-store' }).then(function (r) { if (r.ok) c.put(clave, r.clone()); return r; });
    var espera = new Promise(function (res) { setTimeout(res, 300); }).then(function () { return c.match(clave); }).then(function (r) { return r || red; });
    return Promise.race([red.catch(function () { return c.match(clave).then(function (r) { return r || Response.error(); }); }), espera]);
  });
}
