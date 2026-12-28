// I+M · Cámara con etiquetas. Abierta directo: prueba con datos de ejemplo. Abierta desde la app (?app, dentro de la página de entrada): dibuja lo que la app le
// pasa por mensaje mientras está abierta. Esta página es pública: no trae nombres, lugares ni datos, no guarda nada y no se comunica con ningún servidor.
(function () {
'use strict';
var $ = function (i) { return document.getElementById(i); }, v = $('v'), cv = $('c'), g = cv.getContext('2d');
var COL = { ok: '#5fd39a', mal: '#ff6b62', ojo: '#f3b84b', nd: '#a3acae', sf: '#7cc4c8' }, APP = /[?&]app\b/.test(location.search) && window.parent !== window, ENV = null;
// Estados de ejemplo. El número es el de la etiqueta impresa.
var EQ = {
  1: { n: 'Extractor', tipo: 'giro', i: 1, E: [
    { b: 'Operando', k: 'ok', t: 'Operando', val: '4,2 A', gira: 1, D: [['Corriente', '4,2 A'], ['Lo habitual', '4,3 A']] },
    { b: 'Correa cortada', k: 'mal', t: 'Posible correa cortada', val: '1,9 A', gira: 0, D: [['Corriente', '1,9 A'], ['Lo habitual', '4,3 A'], ['Por qué', 'Motor con energía y sin carga']] },
    { b: 'Detenido', k: 'mal', t: 'Motor detenido', val: '0 A', gira: 0, D: [['Corriente', '0 A'], ['Lo habitual', '4,3 A']] },
    { b: 'Sin dato', k: 'nd', t: 'Sin dato reciente', val: '—', gira: 0, viejo: 1, D: [['Corriente', '—']] }] },
  2: { n: 'Boiler', tipo: 'temp', i: 0, E: [
    { b: 'Normal', k: 'ok', t: 'Temperatura normal', val: '58 °C', p: .58, D: [['Temperatura', '58 °C'], ['Rango de ejemplo', '55 a 65 °C']] },
    { b: 'Alta', k: 'mal', t: 'Temperatura alta', val: '84 °C', p: .84, D: [['Temperatura', '84 °C'], ['Rango de ejemplo', '55 a 65 °C']] },
    { b: 'Baja', k: 'ojo', t: 'Temperatura baja', val: '41 °C', p: .41, D: [['Temperatura', '41 °C'], ['Rango de ejemplo', '55 a 65 °C']] },
    { b: 'Sin dato', k: 'nd', t: 'Sin dato reciente', val: '—', p: 0, viejo: 1, D: [['Temperatura', '—']] }] },
  3: { n: 'Bomba', tipo: 'giro', i: 2, E: [
    { b: 'Operando', k: 'ok', t: 'Operando', val: '6,8 A', gira: 1, D: [['Corriente', '6,8 A'], ['Lo habitual', '6,7 A']] },
    { b: 'Detenida', k: 'mal', t: 'Motor detenido', val: '0 A', gira: 0, D: [['Corriente', '0 A'], ['Lo habitual', '6,7 A']] },
    { b: 'Sin dato', k: 'nd', t: 'Sin dato reciente', val: '—', gira: 0, viejo: 1, D: [['Corriente', '—']] }] },
  4: { n: 'Tablero', tipo: 'tab', i: 0, E: [], C: [ // eq = equipo que alimenta: su estado se ve también aquí
    { n: '1', b: 'Extractor', eq: 1 }, { n: '2', b: 'Control del boiler', eq: 2 }, { n: '3', b: 'Bomba', eq: 3 },
    { n: '4', b: 'Luces de la sala', k: 'ok', t: 'Con energía' }, { n: '5', b: 'Enchufes', k: 'ojo', t: 'Cortado por trabajo' }, { n: '6', b: 'Ventilador', k: 'nd', t: 'Sin medición' }] }
};
var FALLAS = { eq: ['No parte', 'Ruido o vibración', 'Fuga', 'Otra falla'], tab: ['Saltó y no vuelve', 'Sin energía', 'Calienta o huele', 'Otra falla'] };
var FA = {}; // fallas declaradas en esta prueba: '1' = equipo, '4:2' = circuito 2 del tablero. Se borran al cerrar la página.
if (APP) EQ = {};
var IDS = Object.keys(EQ), st = function (id) {
  if (APP) return EQ[id].s;
  var f = FA[id], e = EQ[id].E[EQ[id].i];
  if (EQ[id].C) { var L = EQ[id].C.map(function (c) { return cir(id, c); }), m = L.filter(function (x) { return x.k === 'mal'; }).length; return { k: m ? 'mal' : 'ok', b: m ? m + ' en falla' : 'Sin fallas', t: m ? (m > 1 ? m + ' circuitos en falla' : '1 circuito en falla') : 'Sin fallas', val: L.length + ' circuitos', D: [], L: L }; }
  return f ? { k: 'mal', b: 'Falla declarada', t: f.t, val: e.val, gira: e.gira, p: e.p, viejo: e.viejo, D: e.D, f: f } : e;
};
function cir(id, c) { var f = FA[id + ':' + c.n]; if (f) return { k: 'mal', t: f.t, f: f }; if (!c.eq) return c; var s = st(c.eq); return { k: s.k, t: s.k === 'ok' ? 'Con carga' : s.t }; }
function donde(id) { var x = ''; IDS.forEach(function (t) { (EQ[t].C || []).forEach(function (c) { if (String(c.eq) === String(id)) x = EQ[t].n + ', circuito ' + c.n; }); }); return x; }
var hora = function (min) { var d = new Date(Date.now() - min * 6e4); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ' Hrs'; };
var com = function (n, d) { return n.toFixed(d).replace('.', ','); };

// ---------- cámara ----------
var stream = null, pista = null, lector = null, ocupado = false, tEnv = 0, lado = 1280, W = 0, H = 0, wakeL = null;
var tam = 15; try { tam = Number(localStorage.getItem('imAr.tam')) || 15; } catch (e) { }
var M = nuevaMed();
function nuevaMed() { return { n: 0, con: 0, ms: 0, t0: performance.now(), max: {}, raras: 0 }; }
function falla(e) {
  var n = e && e.name, t = 'No se pudo abrir la cámara. Cierra otras apps que la usen y vuelve a intentar.';
  if (!navigator.mediaDevices) t = 'Este navegador no permite usar la cámara. Abre el enlace en Chrome o Safari.';
  else if (n === 'NotAllowedError') t = 'La cámara está bloqueada para esta página. Permítela en los ajustes del navegador y vuelve a intentar.';
  else if (n === 'NotFoundError') t = 'Este equipo no tiene cámara disponible.';
  $('err').textContent = t; $('err').hidden = false; $('ini').hidden = false; $('bGo').disabled = false; $('bGo').textContent = 'Abrir cámara';
}
function abrir() {
  $('bGo').disabled = true; $('bGo').textContent = 'Abriendo…'; $('err').hidden = true;
  if (!navigator.mediaDevices) return falla();
  return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } } }).then(function (s) {
    stream = s; pista = s.getVideoTracks()[0]; v.srcObject = s;
    pista.onended = function () { if (stream === s) { cerrar(); falla(); } };
    var cap = pista.getCapabilities ? pista.getCapabilities() : {}; $('bLuz').hidden = !cap.torch; $('bLuz').setAttribute('aria-pressed', 'false');
    return v.play();
  }).then(function () {
    $('ini').hidden = true; $('top').hidden = $('chips').hidden = false; $('bGo').disabled = false; $('bGo').textContent = 'Abrir cámara';
    if (!lector) { lector = new Worker('lector.js'); lector.onmessage = leido; lector.onerror = function () { ocupado = false; }; }
    ocupado = false; M = nuevaMed(); chips();
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wakeL = w; }).catch(function () { });
  }).catch(function (e) { cerrar(); falla(e); });
}
function cerrar() { var s = stream; stream = null; if (s) s.getTracks().forEach(function (t) { t.stop(); }); if (wakeL) { wakeL.release().catch(function () { }); wakeL = null; } }
document.addEventListener('visibilitychange', function () { if (document.hidden) { if (stream) { cerrar(); abrir.volver = 1; } } else if (abrir.volver) { abrir.volver = 0; abrir(); } });
$('bGo').onclick = abrir;
$('bLuz').onclick = function () { var on = this.getAttribute('aria-pressed') !== 'true', b = this; pista.applyConstraints({ advanced: [{ torch: on }] }).then(function () { b.setAttribute('aria-pressed', on); }).catch(function () { b.hidden = true; }); };

// ---------- lectura ----------
var lz = document.createElement('canvas'), lg = lz.getContext('2d', { willReadFrequently: true }), T = {}, msm = 0;
function enviar() {
  if (ocupado || !stream || !lector || v.readyState < 2 || !v.videoWidth) return;
  var k = Math.min(1, lado / Math.max(v.videoWidth, v.videoHeight)), w = Math.round(v.videoWidth * k), h = Math.round(v.videoHeight * k);
  if (lz.width !== w || lz.height !== h) { lz.width = w; lz.height = h; }
  lg.drawImage(v, 0, 0, w, h); var im = lg.getImageData(0, 0, w, h); ocupado = true; tEnv = performance.now(); lector.postMessage({ w: w, h: h, buf: im.data.buffer }, [im.data.buffer]);
}
function leido(e) {
  ocupado = false; var ms = e.data.ms, ya = performance.now(), hay = 0; msm = msm ? msm * .9 + ms * .1 : ms; M.n++; M.ms += ms;
  // Ajusta el detalle al teléfono: más resolución = lee de más lejos, pero demora más.
  if (M.n % 20 === 0) { if (msm > 95 && lado > 800) { lado -= 160; msm = 0; } else if (msm < 40 && lado < Math.min(1920, Math.max(v.videoWidth, v.videoHeight))) { lado += 160; msm = 0; } }
  var visto = {};
  e.data.L.forEach(function (m) {
    if (!EQ[m.id]) { M.raras++; if (m.id !== 97 && m.id !== 129 && m.id !== 160) ajena(m.id, ya); return; } if (visto[m.id]) return; visto[m.id] = 1; hay = 1;
    var p = m.c.map(aPantalla), o = T[m.id];
    if (!o) o = T[m.id] = { id: m.id, n: 0, c: p.map(function (q) { return q.slice(); }), ini: ya };
    o.d = p; o.t = ya; o.n++; o.dist = distancia(m.c);
    if (o.n === 3) { chips(); if (st(m.id).k === 'mal' && navigator.vibrate) navigator.vibrate(60); }
    if (o.n >= 5) M.max[m.id] = Math.max(M.max[m.id] || 0, o.dist);
  });
  if (hay) M.con++;
}
// Etiqueta bien leída que esta página no usa: se dice cuál es, en vez de quedarse en «Apunta a una etiqueta». Exige 4 lecturas seguidas, para no avisar por una lectura falsa.
var AJ = { id: 0, n: 0, t: 0 };
function ajena(id, ya) { if (AJ.id !== id || ya - AJ.t > 1200) AJ.n = 0; AJ.id = id; AJ.n++; AJ.t = ya; }
function ajenaTx(ya) {
  if (AJ.n < 4 || ya - AJ.t > 2500) return '';
  if (APP) return AJ.id < 10 ? 'La etiqueta ' + AJ.id + ' es de prueba y no corresponde a un equipo real. Usa las etiquetas desde la 10.' : 'La etiqueta ' + AJ.id + ' no tiene equipo asignado.';
  return 'La etiqueta ' + AJ.id + ' es de un equipo real. Ábrela desde la app I+M, en «Ver con la cámara».';
}
function aPantalla(q) { var s = Math.max(W / v.videoWidth, H / v.videoHeight); return [(W - v.videoWidth * s) / 2 + q[0] * v.videoWidth * s, (H - v.videoHeight * s) / 2 + q[1] * v.videoHeight * s]; }
function distancia(c) { // estimada: supone la cámara principal de un celular (unos 65° en el lado largo)
  var X = v.videoWidth, Y = v.videoHeight, L = function (a, b) { return Math.hypot((c[a][0] - c[b][0]) * X, (c[a][1] - c[b][1]) * Y); };
  return Math.max(X, Y) * .78 * tam / 100 / Math.max((L(0, 1) + L(2, 3)) / 2, (L(1, 2) + L(3, 0)) / 2);
}

// ---------- dibujo pegado al plano de la etiqueta ----------
function plano(c) { // homografía: cuadrado unitario centrado → 4 esquinas en pantalla
  var a = c[0], b = c[1], d = c[2], e = c[3], dx1 = b[0] - d[0], dx2 = e[0] - d[0], sx = a[0] - b[0] + d[0] - e[0], dy1 = b[1] - d[1], dy2 = e[1] - d[1], sy = a[1] - b[1] + d[1] - e[1], q = dx1 * dy2 - dx2 * dy1 || 1e-9;
  var G = (sx * dy2 - dx2 * sy) / q, h = (dx1 * sy - sx * dy1) / q, A = b[0] - a[0] + G * b[0], B = e[0] - a[0] + h * e[0], D = b[1] - a[1] + G * b[1], E = e[1] - a[1] + h * e[1];
  return function (x, y) { x += .5; y += .5; var w = G * x + h * y + 1; return w < .15 ? null : [(A * x + B * y + a[0]) / w, (D * x + E * y + a[1]) / w]; };
}
function linea(P, L, cierra) { g.beginPath(); for (var i = 0, z = 0; i < L.length; i++) { var p = P(L[i][0], L[i][1]); if (!p) { z = 0; continue; } if (z) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); z = 1; } if (cierra) g.closePath(); }
function arco(P, r, a, b) { var L = [], n = Math.max(3, Math.ceil(Math.abs(b - a) / .12)); for (var i = 0; i <= n; i++) { var t = a + (b - a) * i / n; L.push([Math.cos(t) * r, Math.sin(t) * r]); } linea(P, L); }
function dibuja(o, ya) {
  var P = plano(o.c), s = st(o.id), k = COL[s.k], sz = Math.hypot(o.c[0][0] - o.c[2][0], o.c[0][1] - o.c[2][1]) / 1.414, e = Math.min(1, (ya - o.ini) / 350), r = .8 + (sz > Math.min(W, H) * .3 ? .1 : .35) * (1 - Math.pow(1 - e, 3)), lw = Math.max(2, Math.min(7, sz * .045)), PI = Math.PI;
  g.globalAlpha = Math.min(1, Math.max(0, 1 - (ya - o.t - 350) / 350)) * e; g.lineCap = 'round'; g.lineJoin = 'round';
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var a = .62, b = .42; linea(P, [[q[0] * b, q[1] * a], [q[0] * a, q[1] * a], [q[0] * a, q[1] * b]]); g.strokeStyle = 'rgba(14,17,18,.6)'; g.lineWidth = lw * 2; g.stroke(); g.strokeStyle = k; g.lineWidth = lw; g.stroke(); });
  arco(P, r, 0, 2 * PI); g.strokeStyle = 'rgba(14,17,18,.55)'; g.lineWidth = lw * 3.2; g.stroke();
  if (s.L) { // un tramo del anillo por circuito, en orden de reloj desde arriba
    var pa = 2 * PI / s.L.length; g.textAlign = 'center'; g.textBaseline = 'middle';
    s.L.forEach(function (x, i) { var a = -PI / 2 + i * pa, q = P(Math.cos(a + pa / 2) * (r + .2), Math.sin(a + pa / 2) * (r + .2)); arco(P, r, a + .09, a + pa - .09); g.strokeStyle = COL[x.k]; g.lineWidth = lw * 2; g.stroke();
      if (q && sz > 60 && s.L.length < 17) { var ta = Math.min(22, Math.max(13, sz * .14)); g.font = '700 ' + ta + 'px system-ui,sans-serif'; g.lineWidth = 4; g.strokeStyle = 'rgba(14,17,18,.85)'; g.strokeText(EQ[o.id].C[i].n, q[0], q[1]); g.fillStyle = COL[x.k]; g.fillText(EQ[o.id].C[i].n, q[0], q[1]); } });
  } else if (EQ[o.id].tipo === 'temp') {
    arco(P, r, .75 * PI, 2.25 * PI); g.strokeStyle = 'rgba(238,241,240,.28)'; g.lineWidth = lw * 1.6; g.stroke();
    if (s.p) { arco(P, r, .75 * PI, (.75 + 1.5 * s.p * e) * PI); g.strokeStyle = k; g.stroke(); }
  } else {
    if (s.gira) o.a = (o.a || 0) + Math.min(50, ya - (o.ta || ya)) * .0035; o.ta = ya;
    for (var i = 0; i < 6; i++) { var a = (o.a || 0) + i * PI / 3; arco(P, r, a, a + (s.gira ? .62 : .2)); g.strokeStyle = k; g.lineWidth = lw * 1.6; g.stroke(); }
  }
  if (s.k === 'mal' && !quieto) { var f = (ya % 1400) / 1400; g.globalAlpha *= 1 - f; arco(P, r + f * .5, 0, 2 * PI); g.strokeStyle = k; g.lineWidth = lw; g.stroke(); }
  var top = 1e9, cx = (o.c[0][0] + o.c[1][0] + o.c[2][0] + o.c[3][0]) / 4; for (var j = 0; j < 16; j++) { var p = P(Math.cos(j * PI / 8) * r, Math.sin(j * PI / 8) * r); if (p) top = Math.min(top, p[1]); }
  g.globalAlpha = 1; return { x: cx, y: top, sz: sz };
}
var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, C = {};
function tarjeta(id) {
  var b = C[id]; if (!b) { b = C[id] = document.createElement('button'); b.onclick = function () { ficha(id); }; $('cards').appendChild(b); }
  var s = st(id), f = id + '|' + EQ[id].i + '|' + s.t + '|' + s.val + '|' + s.k + '|' + (APP ? s.h : hora(1)); if (b._f !== f) { b._f = f; b._k = 'card k-' + s.k; b.innerHTML = '<i></i><b></b><strong></strong><i class="h"></i>'; b.children[0].textContent = EQ[id].n; b.children[1].textContent = s.t; b.children[2].textContent = s.val; b.children[3].textContent = APP ? s.h || (s.L ? 'Toca para ver el detalle' : '') : s.f ? 'Declarada ' + s.f.h : s.L ? 'Toca para ver los circuitos' : s.viejo ? 'Último dato ' + hora(190) : 'Dato de las ' + hora(1); b._w = 0; }
  return b;
}
function cuadro(ya) {
  requestAnimationFrame(cuadro); if (!stream) return;
  var dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (w !== W || h !== H || cv.width !== Math.round(w * dpr)) { W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); T = {}; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); enviar();
  var puestas = [], malas = [];
  Object.keys(T).map(function (k) { return T[k]; }).sort(function (a, b) { return a.c[0][1] - b.c[0][1]; }).forEach(function (o) {
    if (ya - o.t > 700) { delete T[o.id]; if (C[o.id]) C[o.id].style.display = 'none'; chips(); return; }
    if (o.n < 2) return; // dos lecturas seguidas antes de mostrar: evita destellos falsos
    var L = Math.hypot(o.d[0][0] - o.d[2][0], o.d[0][1] - o.d[2][1]), mov = 0; o.d.forEach(function (q, i) { mov = Math.max(mov, Math.hypot(q[0] - o.c[i][0], q[1] - o.c[i][1])); });
    var al = mov > L * .5 ? 1 : mov > L * .06 ? .55 : .2; o.d.forEach(function (q, i) { o.c[i][0] += (q[0] - o.c[i][0]) * al; o.c[i][1] += (q[1] - o.c[i][1]) * al; });
    var p = dibuja(o, ya), b = tarjeta(o.id), cls = b._k + (p.sz < 46 ? ' mini' : ''); if (b.className !== cls) { b.className = cls; b._w = 0; } if (b.style.display === 'none') b.style.display = ''; if (!b._w) { b._w = b.offsetWidth; b._h = b.offsetHeight; }
    var x = Math.max(8, Math.min(W - b._w - (W > H && H <= 480 ? 190 : 8), p.x - b._w / 2)), y = Math.max(70, Math.min(H - 130 - b._h, p.y - b._h - 16));
    puestas.forEach(function (q) { if (x < q.x + q.w + 6 && q.x < x + b._w + 6 && y < q.y + q.h + 6 && q.y < y + b._h + 6) y = q.y + q.h + 8; });
    puestas.push({ x: x, y: y, w: b._w, h: b._h }); b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    if (p.y > y + b._h + 4) { g.beginPath(); g.moveTo(p.x, y + b._h); g.lineTo(p.x, p.y); g.strokeStyle = COL[st(o.id).k]; g.lineWidth = 2; g.stroke(); }
  });
  IDS.forEach(function (id) { if (st(id).k === 'mal' && !T[id] && (!EQ[id].C || EQ[id].C.some(APP ? function (c) { return !c.eq && c.k === 'mal'; } :function (c) { return FA[id + ':' + c.n]; }))) malas.push(EQ[id].n + ' (etiqueta ' + id + ')'); });
  var tx = malas.length ? 'En falla: ' + (malas.length > 3 ? malas.slice(0, 3).join(', ') + ' y ' + (malas.length - 3) + ' más' : malas.join(' y ')) + '. Búscalo con la cámara.' : Object.keys(T).length ? '' : 'Apunta a una etiqueta'; if (!Object.keys(T).length) tx = ajenaTx(ya) || tx; if ($('guia')._t !== tx) { $('guia')._t = tx; $('guia').textContent = tx; $('guia').hidden = !tx; }
}
requestAnimationFrame(cuadro);

// ---------- barra y hojas ----------
var VI = {};
function chips() {
  var n = $('chips'); if (!n.firstChild) IDS.forEach(function (id) { var b = document.createElement('button'); b.innerHTML = '<b></b><span></span>'; b.onclick = function () { ficha(id); }; n.appendChild(b); });
  IDS.forEach(function (id, i) { var b = n.children[i], s = st(id); if (T[id]) VI[id] = 1; b.hidden = !!APP && !VI[id] && s.k !== 'mal'; b.className = 'k-' + s.k + (T[id] ? ' ve' : ''); b.children[0].textContent = EQ[id].n; b.children[1].textContent = s.b; });
}
function el(t, x, c) { var e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; }
function hoja(t, arma) { var h = $('hoja'); h.innerHTML = ''; h.className = ''; h.scrollTop = 0; var a = el('h2', t); a.id = 'hT'; h.appendChild(a); arma(h); $('velo').hidden = h.hidden = false; }
function cierra() { if (APP) APP.ab = ''; $('velo').hidden = $('hoja').hidden = true; medir.on = 0; }
$('velo').onclick = cierra; addEventListener('keydown', function (e) { if (e.key === 'Escape') cierra(); });
function pares(h, L) { var d = el('dl'); L.forEach(function (p) { d.appendChild(el('dt', p[0])); d.appendChild(el('dd', p[1])); }); h.appendChild(d); }
function botones(h, L, sel, f) { var d = el('div', null, 'fila'); L.forEach(function (x, i) { var b = el('button', x); b.setAttribute('aria-pressed', i === sel); b.onclick = function () { f(i); }; d.appendChild(b); }); h.appendChild(d); }
function pie(h, L) { var d = el('div', null, 'pie'); L.concat([['Cerrar', cierra]]).forEach(function (x) { var b = el('button', x[0], x[2]); b.onclick = function () { x[1](b); }; d.appendChild(b); }); h.appendChild(d); }
function ficha(id) {
  if (APP) return fichaApp(id); medir.on = 0; hoja(EQ[id].n, function (h) { var s = st(id), dn = donde(id); h.className = 'k-' + s.k; h.appendChild(el('p', s.t, 'st'));
    if (s.L) { var u = el('ul', null, 'cir'); EQ[id].C.forEach(function (c, i) { var x = s.L[i], li = el('li', null, 'k-' + x.k), b = el('button'); b.appendChild(el('b', c.n)); b.appendChild(el('span', c.b)); b.appendChild(el('em', x.t)); b.onclick = function () { circuito(id, c); }; li.appendChild(b); u.appendChild(li); }); h.appendChild(u); }
    else {
      pares(h, (s.f ? [['Declarada', s.f.h]] : []).concat(s.D, [[s.viejo ? 'Último dato' : 'Hora del dato', hora(s.viejo ? 190 : 1)]], dn ? [['Se corta en', dn]] : [], T[id] ? [['Distancia aproximada', com(T[id].dist, 1) + ' m']] : []));
      h.appendChild(el('h3', 'Probar otro estado')); botones(h, EQ[id].E.map(function (x) { return x.b; }), s.f ? -1 : EQ[id].i, function (i) { delete FA[id]; EQ[id].i = i; chips(); ficha(id); });
    }
    pie(h, [s.f ? ['Marcar resuelta', function () { delete FA[id]; chips(); ficha(id); }] : ['Declarar falla', function () { s.L ? declara(id) : declara(id, null); }, 'pri']]); });
}
// ---------- datos de la app ----------
function avisa(m) { m.im = 'ar-ev'; window.parent.postMessage(m, location.origin); }
function pone(d) {
  var N = {}; Object.keys(d || {}).forEach(function (id) { if (!/^\d{1,3}$/.test(id)) return; var x = d[id] || {}, T_ = function (v, n) { return String(v == null ? '' : v).slice(0, n || 80); }, K = function (k) { return COL[k] ? k : 'nd'; };
    var s = { k: K(x.k), t: T_(x.t), b: T_(x.t), val: T_(x.val, 20), h: T_(x.h), p: +x.p || 0, D: (x.D || []).slice(0, 12).map(function (q) { return [T_(q[0]), T_(q[1], 220)]; }) };
    s.gira = x.gira ? 1 : 0; var C = x.tipo === 'tab' ? (x.C || []).slice(0, 60).map(function (c, i) { return { n: T_(c.n, 8) || String(i + 1), b: T_(c.b), k: K(c.k), t: T_(c.t), eq: c.e ? T_(c.e, 3) : '' }; }) : null; if (C && C.length) s.L = C;
    N[id] = { n: T_(x.n), tab: T_(x.tab), tipo: x.tipo, Q: x.Q ? 1 : 0, i: 0, E: [s], s: s, C: C && C.length ? C : null, F: (x.F || []).slice(0, 8).map(function (f) { return T_(f); }), S: (x.S || []).slice(0, 5).map(function (q) { return [T_(q[0], 4), T_(q[1])]; }), es: T_(x.es, 4) }; });
  EQ = N; IDS = Object.keys(EQ); Object.keys(T).forEach(function (k) { if (!EQ[k]) { delete T[k]; if (C[k]) C[k].style.display = 'none'; } }); $('chips').innerHTML = ''; if (stream) chips(); if (APP.ab && !$('hoja').hidden && EQ[APP.ab]) fichaApp(APP.ab);
}
function fichaApp(id) {
  medir.on = 0; APP.ab = id; hoja(EQ[id].n, function (h) { var e = EQ[id], s = e.s; h.className = 'k-' + s.k; h.appendChild(el('p', s.t, 'st'));
    if (s.L) { var u = el('ul', null, 'cir'); s.L.forEach(function (c) { var li = el('li', null, 'k-' + c.k), b = el('button'); b.appendChild(el('b', c.n)); b.appendChild(el('span', c.b)); b.appendChild(el('em', c.t)); if (EQ[c.eq]) b.onclick = function () { fichaApp(c.eq); }; else b.disabled = false; li.appendChild(b); u.appendChild(li); }); h.appendChild(u); }
    if (e.S.length && !s.L) { h.appendChild(el('h3', '¿Cómo está ahora?')); var ix = -1; e.S.forEach(function (q, i) { if (q[0] === e.es) ix = i; }); var av = el('p', '', 'ojo'); av.setAttribute('role', 'status');
      botones(h, e.S.map(function (q) { return q[1]; }), ix, function (i) { if (ENV) return; av.textContent = 'Guardando…'; if (navigator.vibrate) navigator.vibrate(12); pide({ e: 'estado', id: id, que: e.S[i][0] }, function (r) { av.textContent = r.ok ? '' : r.err || 'No se guardó. Intenta de nuevo.'; if (r.ok && navigator.vibrate) navigator.vibrate([20, 40, 20]); }); }); h.appendChild(av); }
    pares(h, (s.h && !s.L ? [['Dato', s.h]] : []).concat(e.tab ? [['Se corta en', e.tab]] : [], s.D));
    var B = [['Ver ficha', function () { avisa({ e: 'ficha', id: id }); }]]; if (e.F.length) B.push(['Declarar falla', function () { declaraApp(id); }, 'pri']); pie(h, B); });
}
function pide(m, f) { var n = Date.now() + '-' + Math.random().toString(36).slice(2, 8); m.n = n; ENV = { n: n, f: function (r) { ENV = null; f(r); } }; ENV.t = setTimeout(function () { if (ENV && ENV.n === n) ENV.f({ err: 'No hubo respuesta. Revisa la señal e intenta de nuevo.' }); }, 45000); avisa(m); }
function declaraApp(id) {
  var que = '', det = '', fs = -1; APP.ab = '';
  (function pinta() { hoja('Declarar falla', function (h) { var e = EQ[id]; if (!e) return cierra(); h.appendChild(el('p', e.n + (e.C ? ' (todo el tablero)' : ''), 'sub')); h.appendChild(el('h3', 'Qué pasa')); botones(h, e.F, e.F.indexOf(que), function (i) { que = e.F[i]; pinta(); });
    if (/^Saltó/.test(que)) h.appendChild(el('p', 'Si ya volvió a saltar, no insistas: llama a jefatura.', 'ojo')); if (/^Calienta/.test(que)) h.appendChild(el('p', 'No abras ni toques el tablero. Llama ahora a jefatura.', 'ojo'));
    if (e.Q) { h.appendChild(el('h3', '¿Quedó fuera de servicio?')); botones(h, ['No, sigue funcionando', 'Sí, fuera de servicio'], fs, function (i) { fs = i; pinta(); }); }
    var l = el('label', que === 'Otra falla' ? 'Cuál es la falla' : 'Detalle (opcional)', 'cam'), i = el('input'); i.maxLength = 200; i.value = det; i.oninput = function () { det = i.value; g.disabled = !listo(); }; l.appendChild(i); h.appendChild(l);
    var m = el('p', '', 'ojo'); m.setAttribute('role', 'status'); h.appendChild(m);
    pie(h, [['Declarar', function (b) { b.disabled = true; b.textContent = 'Guardando…'; m.textContent = ''; var n = Date.now() + '-' + Math.random().toString(36).slice(2, 8); clearTimeout(ENV && ENV.t);
      ENV = { n: n, f: function (r) { ENV = null; if (r.ok) { if (navigator.vibrate) navigator.vibrate([20, 40, 20]); hoja('✓ Falla declarada', function (h2) { h2.className = 'k-ok'; h2.appendChild(el('p', e.n + ': ' + que + (fs === 1 ? '. Fuera de servicio' : ''), 'st')); h2.appendChild(el('p', 'Quedó en I+M con tu nombre y la hora. José y Damián la ven en su Bandeja.', 'sub')); pie(h2, []); }); } else { b.disabled = false; b.textContent = 'Declarar'; m.textContent = r.err || 'No se guardó. Intenta de nuevo.'; } } };
      ENV.t = setTimeout(function () { if (ENV && ENV.n === n) ENV.f({ err: 'No hubo respuesta. Revisa en la ficha si quedó antes de repetir.' }); }, 45000); avisa({ e: 'falla', id: id, n: n, que: que, det: det, fs: fs === 1 ? 1 : 0 }); }, 'pri']]);
    var g = h.querySelector('.pie .pri'), listo = function () { return que && (!e.Q || fs >= 0) && (que !== 'Otra falla' || det.trim()); }; g.disabled = !listo(); }); })();
}
if (APP) {
  APP = { ab: '' }; document.documentElement.className = 'app'; document.querySelector('#top .demo').hidden = true;
  var cx = document.createElement('button'); cx.textContent = 'Cerrar cámara'; cx.onclick = function () { cerrar(); avisa({ e: 'cerrar' }); }; $('top').insertBefore(cx, $('top').firstChild); var c2 = cx.cloneNode(true); c2.onclick = cx.onclick; $('ini').appendChild(c2);
  window.addEventListener('message', function (e) { if (e.origin !== location.origin || e.source !== window.parent || !e.data) return;
    if (e.data.im === 'cam-datos') { pone(e.data.d); if (!APP.ini) { APP.ini = 1; abrir(); } } if (e.data.im === 'cam-res' && ENV && e.data.n === ENV.n) { clearTimeout(ENV.t); ENV.f(e.data); } });
  window.parent.postMessage({ im: 'ar-lista' }, location.origin);
}
function circuito(id, c) {
  hoja('Circuito ' + c.n, function (h) { var x = cir(id, c), k = id + ':' + c.n; h.className = 'k-' + x.k; h.appendChild(el('p', x.t, 'st'));
    pares(h, [['Tablero', EQ[id].n], ['Alimenta', c.b]].concat(x.f ? [['Declarada', x.f.h]] : []));
    pie(h, (c.eq ? [['Ver equipo', function () { ficha(c.eq); }]] : []).concat([FA[k] ? ['Marcar resuelta', function () { delete FA[k]; chips(); circuito(id, c); }] : ['Declarar falla', function () { declara(id, c); }, 'pri']])); });
}
function declara(id, c) { // c indefinido = tablero sin circuito elegido todavía
  var tab = !!EQ[id].C, el1 = c || null, que = -1;
  (function pinta() {
    hoja('Declarar falla', function (h) {
      h.appendChild(el('p', EQ[id].n + (el1 ? ', circuito ' + el1.n + ' (' + el1.b + ')' : ''), 'sub'));
      if (tab && !c) { h.appendChild(el('h3', 'Circuito')); botones(h, EQ[id].C.map(function (x) { return x.n + ' ' + x.b; }), EQ[id].C.indexOf(el1), function (i) { el1 = EQ[id].C[i]; pinta(); }); }
      var F = FALLAS[tab ? 'tab' : 'eq']; h.appendChild(el('h3', 'Qué pasa')); botones(h, F, que, function (i) { que = i; pinta(); });
      if (tab && que === 0) h.appendChild(el('p', 'Si volvió a saltar, no insistas: avisa a jefatura.', 'ojo'));
      if (tab && que === 2) h.appendChild(el('p', 'No abras ni toques el tablero. Avisa ahora a jefatura.', 'ojo'));
      h.appendChild(el('p', 'Es una prueba: no se envía a I+M.', 'sub'));
      pie(h, [['Declarar', function () { var k = tab ? id + ':' + el1.n : id; FA[k] = { t: F[que], h: hora(0) }; if (navigator.vibrate) navigator.vibrate(40); chips(); tab ? circuito(id, el1) : ficha(id); }, 'pri']]);
      h.querySelector('.pie .pri').disabled = que < 0 || tab && !el1;
    });
  })();
}
function datosMed() {
  var seg = (performance.now() - M.t0) / 1000;
  return [['Video', v.videoWidth + ' × ' + v.videoHeight], ['Detalle en uso', lado + ' px'], ['Tiempo por lectura', M.n ? Math.round(M.ms / M.n) + ' ms' : '—'], ['Lecturas por segundo', seg ? com(M.n / seg, 1) : '—'], ['Lecturas con etiqueta', M.n ? Math.round(M.con / M.n * 100) + ' %' : '—']]
    .concat(IDS.filter(function (id) { return !APP || M.max[id]; }).map(function (id) { return ['Más lejos, etiqueta ' + id, M.max[id] ? '≈ ' + com(M.max[id], 1) + ' m' : '—']; }), [['Lecturas equivocadas', String(M.raras)]]);
}
function medir() { if (medir.on) { var d = $('hoja').querySelector('dl'); if (d) datosMed().forEach(function (p, i) { d.children[i * 2 + 1].textContent = p[1]; }); clearTimeout(medir.t); medir.t = setTimeout(medir, 500); } }
$('bMed').onclick = function () {
  hoja('Medición', function (h) { h.appendChild(el('p', 'Aléjate hasta que el dibujo desaparezca y anota aquí hasta dónde llegó.')); pares(h, datosMed());
    h.appendChild(el('h3', 'Lado del cuadro negro impreso')); var L = [10, 15, 20]; botones(h, L.map(function (x) { return x + ' cm'; }), L.indexOf(tam), function (i) { tam = L[i]; try { localStorage.setItem('imAr.tam', tam); } catch (e) { } M = nuevaMed(); $('bMed').onclick(); });
    pie(h, [['Reiniciar', function () { M = nuevaMed(); }], ['Enviar', function (b) {
      var t = 'Prueba de cámara I+M\n' + datosMed().concat([['Etiqueta', tam + ' cm'], ['Equipo', navigator.userAgent]]).map(function (p) { return p[0] + ': ' + p[1]; }).join('\n');
      var copia = function () { navigator.clipboard.writeText(t).then(function () { b.textContent = 'Copiado'; }, function () { b.textContent = 'No se pudo copiar'; }); };
      if (navigator.share) navigator.share({ text: t }).catch(function (e) { if (e.name !== 'AbortError') copia(); }); else copia(); }, 'pri']]); });
  medir.on = 1; medir();
};
})();
