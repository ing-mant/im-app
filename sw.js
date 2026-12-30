// Service worker mínimo: hace instalable la app y guarda solo esta página de entrada y sus íconos.
// La app de Google nunca se guarda aquí (siempre se pide en vivo).
var CACHE = 'im-app-v10';
var ARCHIVOS = ['./', './index.html', './entrada.js', './manifest.json', './icono-192.png', './icono-512.png', './apple-touch-icon.png', './favicon-32.png', './icono.svg'];
// 28-12-2026: la página de entrada sale directo de la copia guardada, SIN despertar este archivo. Si Android demora o traba este proceso, antes no se
// dibujaba nada y quedaba el ícono quieto (S24). Si la copia no está, Chrome la pide a la red. Donde no existe addRoutes (Safari) sigue rapido().
// OJO: por esto, todo cambio en index.html exige subir el número de CACHE; si no, los equipos siguen con la anterior.
function rutas(e) { try { if (e.addRoutes) return Promise.resolve(e.addRoutes([{ condition: { urlPattern: { pathname: '/im-app/', search: '' }, requestMode: 'navigate' }, source: { cacheName: CACHE } }])).catch(function () {}); } catch (x) {} return Promise.resolve(); }
self.addEventListener('install', function (e) { e.waitUntil(rutas(e)); e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS.map(function (a) { return new Request(a, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return; // Google y el resto: directo a la red
  if (u.pathname.indexOf('/im-app/') === 0 && /^\/im-app\/(entrada\.js|index\.html)?$/.test(u.pathname)) { e.respondWith(rapido(e, /entrada/.test(u.pathname) ? './entrada.js' : './index.html')); return; }
  e.respondWith(fetch(e.request).then(function (r) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); return r; }).catch(function () { return caches.match(e.request); }));
});

// v6.74: primero la red (así un arreglo llega al tiro), pero si no contesta en 0,3 s se usa la copia guardada y la nueva queda para la próxima apertura.
// 26-12-2026: «contestar» es haber llegado COMPLETO y sin error. Antes bastaba con que empezara a llegar: si la señal se cortaba a medio bajar, o GitHub
// respondía con error, ganaba esa respuesta y la app quedaba pegada en el ícono, aunque hubiera una copia buena guardada.
function rapido(e, clave) {
  var red = fetch(e.request.url, { cache: 'no-store' }).then(function (r) {
    if (!r.ok) throw new Error('estado ' + r.status);
    return r.arrayBuffer().then(function (b) { return new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'text/html; charset=utf-8' } }); });
  });
  var copia = caches.open(CACHE).then(function (c) { return c.match(clave); }).catch(function () { return null; });
  e.waitUntil(red.then(function (r) { var cp = r.clone(); return caches.open(CACHE).then(function (c) { return c.put(clave, cp); }); }).catch(function () {}));
  var espera = new Promise(function (res) { setTimeout(res, 300); }).then(function () { return copia; }).then(function (r) { return r || red; });
  return Promise.race([red.catch(function () { return copia.then(function (r) { return r || Response.error(); }); }), espera]).catch(function () { return Response.error(); });
}

// 28-12-2026: avisos push. El texto llega cifrado hasta este equipo y aquí solo se muestra; este archivo no conoce equipos ni lugares.
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data.json(); } catch (x) {}
  var malo = !!d.e, T = String(d.t || 'Aviso de I+M'), o = { body: String(d.b || 'Abre la app para ver el detalle.'), tag: String(d.g || 'im'), renotify: true, requireInteraction: malo, icon: 'icono-192.png', timestamp: +d.h || Date.now(), vibrate: malo ? [300, 120, 300, 120, 600] : [120], data: { senal: 1 } };
  e.waitUntil(Promise.all([self.registration.showNotification(T, o), self.clients.matchAll({ type: 'window' }).then(function (L) { L.forEach(function (c) { c.postMessage({ im: 'senal', d: { t: T, b: o.body, g: o.tag, e: malo ? 1 : 0, s: d.s, h: +d.h || 0 } }); }); })]));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    var c = L.filter(function (x) { return /\/im-app\/(index\.html)?(\?|#|$)/.test(x.url); })[0]; if (!c) return self.clients.openWindow('./?senal=1');
    c.postMessage({ im: 'senal-abrir' }); return c.focus();
  }));
});
