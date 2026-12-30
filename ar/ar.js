// I+M · Cámara con etiquetas. Solo funciona abierta por la app (?app, dentro de la página de entrada): dibuja lo que la app le pasa por mensaje mientras está abierta.
// Esta página es pública y no sabe nada: la etiqueta es solo un número; nombres, estados y datos llegan de la app con sesión iniciada, no se guardan aquí y se borran al cerrar.
// Diseño (28-12-2026): geometría pegada a la etiqueta, textos siempre horizontales; cada estado = símbolo + texto + color; nada se anima como si hubiera sensores.
(function () {
'use strict';
var $ = function (i) { return document.getElementById(i); }, v = $('v'), cv = $('c'), g = cv.getContext('2d');
if (!/[?&]app\b/.test(location.search) || window.parent === window) return; // abierta por fuera: no hace nada
var COL = { ok: '#6fdc9f', mal: '#ff928c', ojo: '#ffce69', nd: '#cbd5e1', sf: '#a9c4e4' }, SEL = '#8ce8ef', EQ = {}, IDS = [], ENV = null, FIJ = '', FOCO = '', AB = '';
// ---------- íconos (24 × 24, trazo 2) ----------
var ASPA = '<circle cx="12" cy="12" r="1.500"/><path d="M12 10.500c-2.500-2.500-1-5.500 1.500-5 1.500.5 1 3-1.500 5zM13.300 12.800c3.400-1 5.200 1.800 3.500 3.600-1.200 1-3-.6-3.500-3.600zM10.700 12.800c-.9 3.400-4.200 3.500-4.900 1.100-.3-1.500 2-2.300 4.900-1.100z"/>';
var IC = {
  ext: '<path d="M3 3h18v18H3z"/>' + ASPA + '<path d="M17 7l5-5M18 2h4v4"/>', iny: '<path d="M3 3h18v18H3z"/>' + ASPA + '<path d="M22 2l-5 5M17 3v4h4"/>',
  uma: '<path d="M2 5h20v14H2zM9 5v14M3 17 8 7"/><circle cx="15.500" cy="12" r="3.500"/><path d="M15.500 8.500v7M12 12h7"/>', pre: '<path d="M3 21h5v-5h5v-5h5M18 11V3M14.500 6.500 18 3l3.500 3.500"/>',
  bom: '<circle cx="11" cy="14" r="6.500"/><path d="M9 11l5 3-5 3zM1 14h3.500M15.500 9V3H22"/>', cal: '<path d="M5 6h14v16H5zM9 6V2h3v4M12 18.500c2.200 0 3.500-1.400 3.500-3.200 0-2-2-3-2.500-5-2.200 1.200-4.500 3-4.500 5 0 1.800 1.300 3.200 3.500 3.200z"/>',
  est: '<path d="M5 6v12c0 2 3 3.500 7 3.500s7-1.500 7-3.500V6"/><ellipse cx="12" cy="6" rx="7" ry="3.500"/><path d="M5.500 13c2-1.500 4 1.500 6.500 0s4.500 1.500 6.500 0"/>', chi: '<path d="M12 2v20M3.300 7l17.400 10M20.700 7 3.300 17M9.500 3.500 12 6l2.500-2.500M9.500 20.500 12 18l2.500 2.500"/>',
  gen: '<circle cx="12" cy="12" r="9.500"/><path d="M6 12c1.500-5 4.500-5 6 0s4.500 5 6 0"/>', tcl: '<path d="M4 2h16v20H4zM12 7v10M7.700 9.500l8.600 5M16.300 9.500l-8.600 5"/>',
  tlu: '<path d="M4 2h16v20H4zM9.500 7v4M14.500 7v4M8 11h8v2a4 4 0 0 1-8 0zM12 17v2.500"/>', deb: '<path d="M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4"/>'
};
var SY = { // un símbolo distinto por estado: se entiende sin mirar el color
  op: '<circle cx="12" cy="12" r="10"/><path d="M7 12.500l3.500 3.500L17 8.500"/>', de: '<path d="M12 2.500 22.500 21h-21zM12 9v5.500M12 17.600v.4"/>', fa: '<path d="M12 2.500 22.500 21h-21zM12 9v5.500M12 17.600v.4"/>', ap: '<path d="M3 3h18v18H3zM7 12h10"/>',
  fs: '<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8zM8.500 8.500l7 7M15.500 8.500l-7 7"/>', ds: '<circle cx="12" cy="12" r="10"/><path d="M9.500 8v8M14.500 8v8"/>', nr: '<circle cx="12" cy="12" r="10" stroke-dasharray="3.500 3"/><path d="M12 6.500V12l4 2.500"/>'
};
function svg(d, z, c) { return '<svg class="' + (c || '') + '" viewBox="0 0 24 24" width="' + z + '" height="' + z + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
function el(t, x, c) { var e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; }
function ico(d, z, c) { var s = el('span', null, c || 'i'); s.innerHTML = svg(d, z); return s; }
var avisa = function (m) { m.im = 'ar-ev'; window.parent.postMessage(m, location.origin); }, vib = function (p) { if (navigator.vibrate) navigator.vibrate(p); };

// ---------- cámara ----------
var stream = null, pista = null, lector = null, ocupado = false, lado = 1280, W = 0, H = 0, wakeL = null, nLec = 0, msm = 0;
function falla(e) {
  var n = e && e.name, t = 'No se pudo abrir la cámara. Cierra otras apps que la usen y vuelve a intentar.';
  if (!navigator.mediaDevices) t = 'Este navegador no permite usar la cámara. Abre la app en Chrome o Safari.';
  else if (n === 'NotAllowedError') t = 'La cámara está bloqueada. Permítela en los ajustes del navegador y vuelve a intentar.';
  else if (n === 'NotFoundError') t = 'Este equipo no tiene cámara disponible.';
  $('err').textContent = t; $('err').hidden = false; $('ini').hidden = false; $('bGo').hidden = false; $('bGo').disabled = false; $('bGo').textContent = 'Abrir cámara';
}
function abrir() {
  $('bGo').disabled = true; $('bGo').textContent = 'Abriendo…'; $('err').hidden = true; if (!navigator.mediaDevices) return falla();
  return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } } }).then(function (s) {
    stream = s; pista = s.getVideoTracks()[0]; v.srcObject = s; pista.onended = function () { if (stream === s) { cerrar(); falla(); } };
    var cap = pista.getCapabilities ? pista.getCapabilities() : {}; bLuz.hidden = !cap.torch; bLuz.setAttribute('aria-pressed', 'false'); return v.play();
  }).then(function () {
    $('ini').hidden = true; $('top').hidden = $('abajo').hidden = false;
    if (!lector) { lector = new Worker('lector.js'); lector.onmessage = leido; lector.onerror = function () { ocupado = false; }; }
    ocupado = false; pinta(); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wakeL = w; }).catch(function () { });
  }).catch(function (e) { cerrar(); falla(e); });
}
function cerrar() { var s = stream; stream = null; if (s) s.getTracks().forEach(function (t) { t.stop(); }); if (wakeL) { wakeL.release().catch(function () { }); wakeL = null; } }
document.addEventListener('visibilitychange', function () { if (document.hidden) { if (stream) { cerrar(); abrir.volver = 1; } } else if (abrir.volver) { abrir.volver = 0; abrir(); } });
$('bGo').onclick = abrir;
var bX = el('button', '✕ Cerrar'), reg = el('span', 'Registro manual', 'reg'), bLuz = el('button', 'Linterna'); bLuz.id = 'bLuz'; bLuz.hidden = true;
bX.onclick = function () { cerrar(); EQ = {}; IDS = []; avisa({ e: 'cerrar' }); }; $('top').append(bX, reg, bLuz);
bLuz.onclick = function () { var on = bLuz.getAttribute('aria-pressed') !== 'true'; pista.applyConstraints({ advanced: [{ torch: on }] }).then(function () { bLuz.setAttribute('aria-pressed', on); }).catch(function () { bLuz.hidden = true; }); };

// ---------- lectura ----------
var lz = document.createElement('canvas'), lg = lz.getContext('2d', { willReadFrequently: true }), T = {}, AJ = { id: 0, n: 0, t: 0 };
function enviar() {
  if (ocupado || !stream || !lector || v.readyState < 2 || !v.videoWidth) return;
  var k = Math.min(1, lado / Math.max(v.videoWidth, v.videoHeight)), w = Math.round(v.videoWidth * k), h = Math.round(v.videoHeight * k); if (lz.width !== w || lz.height !== h) { lz.width = w; lz.height = h; }
  lg.drawImage(v, 0, 0, w, h); var im = lg.getImageData(0, 0, w, h); ocupado = true; lector.postMessage({ w: w, h: h, buf: im.data.buffer }, [im.data.buffer]);
}
function leido(e) {
  ocupado = false; var ms = e.data.ms, ya = performance.now(), visto = {}; msm = msm ? msm * .9 + ms * .1 : ms;
  // Ajusta el detalle al teléfono: más resolución = lee de más lejos, pero demora más.
  if (++nLec % 20 === 0) { if (msm > 95 && lado > 800) { lado -= 160; msm = 0; } else if (msm < 40 && lado < Math.min(1920, Math.max(v.videoWidth, v.videoHeight))) { lado += 160; msm = 0; } }
  e.data.L.forEach(function (m) {
    if (!EQ[m.id]) { if (m.id !== 97 && m.id !== 129 && m.id !== 160) { if (AJ.id !== m.id || ya - AJ.t > 1200) AJ.n = 0; AJ.id = m.id; AJ.n++; AJ.t = ya; } return; } // 97, 129 y 160: lecturas falsas conocidas
    if (visto[m.id]) return; visto[m.id] = 1; var p = m.c.map(aPantalla), o = T[m.id]; if (!o) o = T[m.id] = { id: String(m.id), n: 0, c: p.map(function (q) { return q.slice(); }), ini: ya };
    o.d = p; o.t = ya; o.n++;
  });
}
function aPantalla(q) { var s = Math.max(W / v.videoWidth, H / v.videoHeight); return [(W - v.videoWidth * s) / 2 + q[0] * v.videoWidth * s, (H - v.videoHeight * s) / 2 + q[1] * v.videoHeight * s]; }

// ---------- dibujo pegado al plano de la etiqueta ----------
function plano(c) { // homografía: cuadrado unitario centrado → 4 esquinas en pantalla
  var a = c[0], b = c[1], d = c[2], e = c[3], dx1 = b[0] - d[0], dx2 = e[0] - d[0], sx = a[0] - b[0] + d[0] - e[0], dy1 = b[1] - d[1], dy2 = e[1] - d[1], sy = a[1] - b[1] + d[1] - e[1], q = dx1 * dy2 - dx2 * dy1 || 1e-9;
  var G = (sx * dy2 - dx2 * sy) / q, h = (dx1 * sy - sx * dy1) / q, A = b[0] - a[0] + G * b[0], B = e[0] - a[0] + h * e[0], D = b[1] - a[1] + G * b[1], E = e[1] - a[1] + h * e[1];
  return function (x, y) { x += .5; y += .5; var w = G * x + h * y + 1; return w < .15 ? null : [(A * x + B * y + a[0]) / w, (D * x + E * y + a[1]) / w]; };
}
function arcoP(r, a, b) { var L = [], n = Math.max(3, Math.ceil(Math.abs(b - a) / .12)); for (var i = 0; i <= n; i++) { var t = a + (b - a) * i / n; L.push([Math.cos(t) * r, Math.sin(t) * r]); } return L; }
function gira(L, a) { var c = Math.cos(a), s = Math.sin(a); return L.map(function (p) { return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; }); }
function caja(x, y) { return [[-x, -y], [x, -y], [x, y], [-x, y], [-x, -y]]; }
// forma propia de cada tipo, alrededor de la etiqueta (medidas en lados de etiqueta). Cada una es una lista de trazos.
var PI = Math.PI, FL = function (x, y, a, r) { return [[x, y], gira([[0, 0], [r, 0]], a).map(function (q) { return [q[0] + x, q[1] + y]; })[1]]; };
function flecha(a, r1, r2) { var p = [Math.cos(a) * r1, Math.sin(a) * r1], q = [Math.cos(a) * r2, Math.sin(a) * r2], d = r2 > r1 ? a + PI : a; return [[p, q], [FL(q[0], q[1], d - .6, .13)[1], q, FL(q[0], q[1], d + .6, .13)[1]]]; }
function sinP(x0, x1, y, h) { var L = []; for (var i = 0; i <= 24; i++) L.push([x0 + (x1 - x0) * i / 24, y + Math.sin(i / 24 * 2 * PI) * h]); return L; }
var FORMA = {
  ext: function () { var o = [arcoP(.9, 0, 2 * PI)]; [-PI / 4, PI / 4, 3 * PI / 4, 5 * PI / 4].forEach(function (a) { o = o.concat(flecha(a, .98, 1.24)); }); return o; },
  iny: function () { var o = [arcoP(.9, 0, 2 * PI)]; [-PI / 4, PI / 4, 3 * PI / 4, 5 * PI / 4].forEach(function (a) { o = o.concat(flecha(a, 1.24, .98)); }); return o; },
  uma: function () { return [caja(1.15, .72), [[-.72, -.72], [-.72, .72]], [[-1.1, .62], [-.77, -.62]]]; },
  pre: function () { return [caja(.72, .95), [[-.25, -1.12], [0, -1.32], [.25, -1.12]], [[-.25, -1.3], [0, -1.5], [.25, -1.3]]]; },
  bom: function () { return [arcoP(.88, 0, 2 * PI), [[-1.3, -.1], [-.9, -.1]], [[-1.3, .1], [-.9, .1]], [[.9, -.1], [1.3, -.1]], [[.9, .1], [1.3, .1]]]; },
  cal: function () { return [caja(.8, .8), [[-.3, -.8], [-.3, -1.08], [.05, -1.08], [.05, -.8]]]; },
  est: function () { return [gira(arcoP(.76, 0, PI), PI).map(function (p) { return [p[0], p[1] * .45 - .72]; }).concat([[.76, .72]], arcoP(.76, 0, PI).map(function (p) { return [p[0], p[1] * .45 + .72]; }), [[-.76, -.72]])]; },
  chi: function () { var L = []; for (var i = 0; i <= 6; i++) L.push([Math.cos(i * PI / 3) * 1.05, Math.sin(i * PI / 3) * 1.05]); return [L]; },
  gen: function () { return [caja(1.05, .75), sinP(-.45, .45, 1, .13)]; },
  tcl: function () { return [caja(.76, .76), [[-.76, -.95], [.76, -.95]], [[-.76, -.76], [-.76, -.95]], [[.76, -.76], [.76, -.95]]]; },
  tlu: function () { return [caja(.76, .76), [[-.76, .92], [.76, .92]], [[-.76, 1.06], [.76, 1.06]]]; },
  deb: function () { return [caja(.76, .76)].concat([[-.76, -.76], [.76, -.76], [0, .76]].map(function (p) { return arcoP(.1, 0, 2 * PI).map(function (q) { return [q[0] + p[0], q[1] + p[1]]; }); })); }
};
Object.keys(FORMA).forEach(function (k) { FORMA[k] = FORMA[k](); });
function linea(P, L) { g.beginPath(); for (var i = 0, z = 0; i < L.length; i++) { var p = P(L[i][0], L[i][1]); if (!p) { z = 0; continue; } if (z) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); z = 1; } }
function dibuja(o, ya) {
  var P = plano(o.c), s = EQ[o.id], k = COL[s.k], sz = 1e9, foco = o.id === FOCO, e = Math.min(1, (ya - o.ini) / 250), lw; for (var i = 0; i < 4; i++) sz = Math.min(sz, Math.hypot(o.c[i][0] - o.c[(i + 1) % 4][0], o.c[i][1] - o.c[(i + 1) % 4][1])); lw = Math.max(2, Math.min(6, sz * .035)) * (s.sy === 'fs' ? 1.5 : 1);
  g.globalAlpha = Math.min(1, Math.max(0, 1 - (ya - o.t - 250) / 350)) * e * (foco ? 1 : .5); g.lineCap = 'round'; g.lineJoin = 'round';
  var tr = function (L, c, w, d) { linea(P, L); g.setLineDash([]); g.strokeStyle = 'rgba(10,17,25,.72)'; g.lineWidth = w + 5; g.stroke(); if (d) g.setLineDash([w * 3, w * 2.6]); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.setLineDash([]); };
  if (sz >= 45) FORMA[s.ti].forEach(function (L) { tr(L, k, lw, s.sy === 'nr'); });
  if (foco || sz < 45) [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var a = .6, b = .34; tr([[q[0] * b, q[1] * a], [q[0] * a, q[1] * a], [q[0] * a, q[1] * b]], foco ? SEL : k, Math.max(3, lw), 0); });
  g.globalAlpha = 1; var top = 1e9, bot = -1e9; [[-1, -1.3], [1, -1.3], [0, -1.5], [-1, 1.15], [1, 1.15]].forEach(function (q) { var f = sz < 45 ? .55 : 1, p = P(q[0] * f, q[1] * f); if (p) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); } });
  return { x: (o.c[0][0] + o.c[1][0] + o.c[2][0] + o.c[3][0]) / 4, y: top, y2: bot, sz: sz };
}
// rótulo junto a la etiqueta: siempre horizontal. Con varias a la vista o de lejos, solo símbolo y nombre.
var C = {};
function rotulo(id, corto) {
  var b = C[id]; if (!b) { b = C[id] = el('button'); b.tabIndex = -1; b.onclick = function () { FIJ = id; FOCO = id; vib(8); pinta(); }; $('rot').appendChild(b); }
  var s = EQ[id], f = [s.n, s.t, s.k, s.sy, s.val, corto].join('|'); if (b._f !== f) { b._f = f; b.className = 'rt k-' + s.k + (corto ? ' corto' : ''); b.innerHTML = svg(SY[s.sy], corto ? 24 : 30) + '<b></b><span></span>'; b.children[1].textContent = s.n; b.children[2].textContent = corto ? '' : s.t + (s.val && s.vv ? ' · ' + s.val : ''); b._w = 0; }
  return b;
}
var cand = '', tCand = 0, vistos = '';
function cuadro(ya) {
  requestAnimationFrame(cuadro); if (!stream) return;
  var dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (w !== W || h !== H || cv.width !== Math.round(w * dpr)) { W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); T = {}; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); enviar(); if (!$('hoja').hidden) { Object.keys(C).forEach(function (i) { C[i].style.display = 'none'; }); return; }
  var V = []; Object.keys(T).forEach(function (k) { var o = T[k]; if (ya - o.t > 600) { delete T[k]; if (C[k]) C[k].style.display = 'none'; return; } if (o.n < 2) return; // dos lecturas seguidas antes de mostrar
    var L = Math.hypot(o.d[0][0] - o.d[2][0], o.d[0][1] - o.d[2][1]), mov = 0; o.d.forEach(function (q, i) { mov = Math.max(mov, Math.hypot(q[0] - o.c[i][0], q[1] - o.c[i][1])); });
    var al = mov > L * .5 ? 1 : mov > L * .06 ? .55 : .2; o.d.forEach(function (q, i) { o.c[i][0] += (q[0] - o.c[i][0]) * al; o.c[i][1] += (q[1] - o.c[i][1]) * al; }); V.push(o); });
  // foco: la más cercana al centro, estable 350 ms; al tocar un equipo queda fijo mientras siga a la vista
  var ab = $('abajo').offsetHeight, cy = (H - (W > H ? 0 : ab)) / 2, cx = (W - (W > H && ab < H && $('abajo').offsetWidth < W * .7 ? $('abajo').offsetWidth : 0)) / 2, mejor = '', dm = 1e9; V.forEach(function (o) { var x = 0, y = 0; o.c.forEach(function (q) { x += q[0] / 4; y += q[1] / 4; }); var d = Math.hypot(x - cx, y - cy) - (o.id === FOCO ? 40 : 0); if (d < dm) { dm = d; mejor = o.id; } });
  if (FIJ && !T[FIJ]) FIJ = ''; if (FIJ) mejor = FIJ; if (mejor !== cand) { cand = mejor; tCand = ya; } if (mejor && mejor !== FOCO && (ya - tCand > 350 || !FOCO)) { FOCO = mejor; vib(EQ[mejor].k === 'mal' ? [30, 50, 30] : 12); pinta(); }
  var vs = V.map(function (o) { return o.id; }).sort().join() + '|' + (AJ.n >= 4 && ya - AJ.t < 2500 ? AJ.id : ''); if (vs !== vistos) { vistos = vs; pinta(); }
  var puestas = []; V.sort(function (a, b) { return (b.id === FOCO) - (a.id === FOCO); }).forEach(function (o) {
    var p = dibuja(o, ya), b = rotulo(o.id, V.length > 2 || p.sz < 45 || o.id !== FOCO); if (b.style.display === 'none') b.style.display = ''; if (!b._w) { b._w = b.offsetWidth; b._h = b.offsetHeight; }
    var lim = W > H && $('abajo').offsetWidth < W * .7 ? H - 8 : H - ab - 8, x = Math.max(8, Math.min(W - b._w - 8, p.x - b._w / 2)), y = p.y - b._h - 10; if (y < 72) y = Math.max(72, Math.min(lim - b._h, p.y2 + 10));
    if (V.some(function (q) { if (q === o) return false; var X = q.c.map(function (z) { return z[0]; }), Y = q.c.map(function (z) { return z[1]; }); return x < Math.max.apply(0, X) && x + b._w > Math.min.apply(0, X) && y < Math.max.apply(0, Y) && y + b._h > Math.min.apply(0, Y); })) y = (o.c[0][1] + o.c[1][1] + o.c[2][1] + o.c[3][1]) / 4 - b._h / 2; // nunca encima de la etiqueta de otro equipo
    puestas.forEach(function (q) { if (x < q.x + q.w + 6 && q.x < x + b._w + 6 && y < q.y + q.h + 6 && q.y < y + b._h + 6) y = q.y + q.h + 8; }); y = Math.min(y, lim - b._h);
    if (y + b._h < p.y - 24 || y > p.y2 + 24) { var ly = y + b._h < p.y ? y + b._h : y; g.beginPath(); g.moveTo(x + b._w / 2, ly); g.lineTo(p.x, y + b._h < p.y ? p.y : p.y2); g.strokeStyle = COL[EQ[o.id].k]; g.lineWidth = 2; g.stroke(); } // rótulo corrido: una línea lo une a su etiqueta
    puestas.push({ x: x, y: y, w: b._w, h: b._h }); b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
  });
}
requestAnimationFrame(cuadro);

// ---------- tarjeta fija de abajo ----------
var ORD = { fs: 0, fa: 1, de: 1, ap: 2, nr: 3, ds: 4, op: 5 };
function dts(L, c) { var d = el('dl', null, c); L.forEach(function (p) { var x = el('div'); x.append(el('dt', p[0]), el('dd', p[1])); d.appendChild(x); }); return d; }
function cabeza(id) { // identidad + estado: lo mismo en la tarjeta y en la ficha
  var s = EQ[id], f = document.createDocumentFragment(), a = el('div', null, 'cab'), n = el('div', null, 'nom'), st = el('div', null, 'est'), tx = el('div'); a.appendChild(ico(IC[s.ti], 34, 'ti')); n.append(el('b', s.n), el('span', s.tn)); a.appendChild(n);
  if (s.val) { var t = el('div', null, 'temp' + (s.vv ? '' : ' vieja')); t.append(el('b', s.val), el('span', s.vl ? s.vl : s.vv === 2 ? 'Sensor, en vivo' : s.vv ? 'Medida a mano' : 'Sin lectura de hoy')); a.appendChild(t); }
  st.appendChild(ico(SY[s.sy], 36, 'sy')); tx.appendChild(el('b', s.t)); if (s.m) tx.appendChild(el('em', s.m)); if (s.h) tx.appendChild(el('span', s.h)); st.appendChild(tx); f.append(a, st); return f;
}
// tablero asociado: botón que abre en la app el plano con el camino a pie desde este equipo
var TB = 'Asociado al tablero', RUTA = '<path d="M5 21a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM19 8a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM7.500 18.500H16a3.500 3.500 0 0 0 0-7H8a3.500 3.500 0 0 1 0-7h8.500"/>';
function datos(s) { return s.tb ? s.R.filter(function (q) { return q[0] !== TB; }) : s.R; }
function bTab(id) { var s = EQ[id], q = s.tb && s.R.filter(function (z) { return z[0] === TB; })[0]; if (!q) return null; var b = el('button', null, 'btb'), t = el('span'); b.innerHTML = svg(RUTA, 28); t.append(el('small', TB), el('b', q[1]), el('em', 'Ver el camino desde aquí')); b.appendChild(t); b.onclick = function () { vib(12); avisa({ e: 'tablero', id: id }); }; return b; }
function pinta() {
  var F = $('foco'), O = $('otros'), ids = Object.keys(T).filter(function (i) { return T[i].n >= 2; }), s = EQ[FOCO]; O.innerHTML = ''; reg.textContent = ids.length > 1 ? ids.length + ' equipos a la vista' : s && s.sr ? s.sr : s && s.sn ? 'Con sensor, en vivo' : 'Registro manual, sin sensores';
  if (ids.length > 2) ids.filter(function (i) { return i !== FOCO; }).sort(function (a, b) { return ORD[EQ[a].sy] - ORD[EQ[b].sy]; }).forEach(function (i) { var b = el('button', null, 'k-' + EQ[i].k); b.innerHTML = svg(SY[EQ[i].sy], 22); b.appendChild(el('span', EQ[i].n)); b.onclick = function () { FIJ = FOCO = i; vib(8); pinta(); }; O.appendChild(b); });
  F.innerHTML = ''; if (!s || !T[FOCO] && AJ.n >= 4 && performance.now() - AJ.t < 2500) { F.className = 'vacia'; var aj = AJ.n >= 4 && performance.now() - AJ.t < 2500; F.append(el('b', aj ? 'Esta etiqueta no es de un equipo' : 'Apunta a la etiqueta de un equipo'), el('span', aj ? 'Etiqueta ' + AJ.id + '. Avísale a jefatura.' : 'De 0,5 a 3 metros, con la etiqueta completa a la vista.')); return; }
  F.className = 'k-' + s.k + ' s-' + s.sy; F.appendChild(cabeza(FOCO)); var dR = datos(s), bT = bTab(FOCO); if (dR.length) F.appendChild(dts(dR.slice(0, 3), 'dat')); if (bT) F.appendChild(bT); if (!T[FOCO]) F.appendChild(el('p', 'Fuera de cuadro: es el último equipo que miraste.', 'fc'));
  var id = FOCO, A = el('div', null, 'acc'), b = el('button', 'Ver ficha'); b.onclick = function () { ficha(id); }; A.appendChild(b);
  if (s.fs) { var q = el('button', null, 'bfs'); q.innerHTML = svg(SY.fs, 24); q.appendChild(el('span', 'Dejar fuera de servicio')); q.setAttribute('aria-label', 'Dejar ' + s.n + ' fuera de servicio'); q.onclick = function () { fuera(id); }; A.appendChild(q); }
  if (s.vs) { var z = el('button', null, 'bvs'); z.innerHTML = svg(SY.op, 24); z.appendChild(el('span', 'Volver a servicio')); z.onclick = function () { vuelve(id); }; A.appendChild(z); }
  F.appendChild(A);
}

// ---------- hojas ----------
function hoja(id, arma) { var h = $('hoja'), s = EQ[id]; h.innerHTML = ''; h.className = s ? 'k-' + s.k + ' s-' + s.sy : ''; h.scrollTop = 0; arma(h); $('velo').hidden = h.hidden = false; var t = h.querySelector('h2,.nom b'); if (t) t.id = 'hT'; }
function cierra() { if (ENV) return; AB = ''; $('velo').hidden = $('hoja').hidden = true; pinta(); }
$('velo').onclick = cierra; addEventListener('keydown', function (e) { if (e.key === 'Escape') cierra(); });
function botones(h, L, sel, f, c) { var d = el('div', null, 'fila ' + (c || '')); L.forEach(function (x, i) { var b = el('button', x); b.type = 'button'; b.setAttribute('aria-pressed', i === sel); b.onclick = function () { vib(8); f(i, b); }; d.appendChild(b); }); h.appendChild(d); return d; }
function pie(h, L) { var d = el('div', null, 'pie'); L.forEach(function (x) { var b = el('button', x[0], x[2]); b.onclick = function () { x[1](b); }; d.appendChild(b); }); h.appendChild(d); return d; }
function ficha(id) {
  AB = id; hoja(id, function (h) { var s = EQ[id]; h.appendChild(cabeza(id));
    if (s.S.length) { h.appendChild(el('h3', '¿Cómo está ahora?')); var ix = -1; s.S.forEach(function (q, i) { if (q[0] === s.es) ix = i; }); var av = el('p', '', 'ojo'); av.setAttribute('role', 'status');
      botones(h, s.S.map(function (q) { return q[1]; }), ix, function (i) { if (ENV) return; av.textContent = 'Guardando…'; pide({ e: 'estado', id: id, que: s.S[i][0] }, function (r) { av.textContent = r.ok ? '' : r.err || 'No se guardó. Intenta de nuevo.'; if (r.ok) vib([20, 40, 20]); }); }, 'una'); h.appendChild(av); }
    var L = (s.vh ? [[s.val + (s.vv ? '' : ' (antigua)'), s.vh]] : []).concat(datos(s), s.D), bT = bTab(id); if (bT) h.appendChild(bT); if (L.length) h.appendChild(dts(L, 'lar'));
    if (s.C) { h.appendChild(el('h3', 'Qué alimenta')); var u = el('ul', null, 'cir'); s.C.forEach(function (c) { var li = el('li', null, 'k-' + c.k), b = el('button'); b.innerHTML = svg(SY[c.sy] || SY.nr, 24); var t = el('span', c.b); t.appendChild(el('em', (c.n ? 'Automático ' + c.n + ' · ' : '') + c.t)); b.appendChild(t); if (EQ[c.eq]) b.onclick = function () { ficha(c.eq); }; else b.disabled = true; li.appendChild(b); u.appendChild(li); }); h.appendChild(u); }
    if (s.fs) pie(h, [['Dejar fuera de servicio', function () { fuera(id); }, 'bfs']]); if (s.vs) pie(h, [['Volver a servicio', function () { vuelve(id); }, 'bvs']]);
    pie(h, [['Abrir en la app', function () { avisa({ e: 'ficha', id: id }); }]].concat(s.F.length ? [['Declarar falla', function () { declara(id); }]] : [], [['Cerrar', cierra]])); });
}
function pide(m, f) { var n = Date.now() + '-' + Math.random().toString(36).slice(2, 8); m.n = n; ENV = { n: n, f: function (r) { clearTimeout(ENV.t); ENV = null; f(r); } }; ENV.t = setTimeout(function () { if (ENV && ENV.n === n) ENV.f({ err: 'No hubo respuesta. Revisa la ficha antes de repetir.' }); }, 45000); avisa(m); }
function escrito(h, rot, ph, val) { var l = el('label', rot, 'cam'), i = el('textarea'); i.rows = 2; i.maxLength = 200; i.placeholder = ph; i.value = val || ''; l.appendChild(i); h.appendChild(l); return i; }
function listoHoja(id, t, sub) { hoja('', function (h) { h.className = 'k-ok'; var d = el('div', null, 'hecho'); d.appendChild(ico(SY.op, 56, 'sy')); d.append(el('h2', t), el('p', sub)); h.appendChild(d); pie(h, [['Seguir mirando', cierra, 'pri']]); }); vib([20, 40, 20]); }
function titulo(h, t, id) { h.append(el('h2', t), el('p', EQ[id].n + ' · ' + EQ[id].tn, 'sub')); }
// Fuera de servicio: el equipo queda fijo (aunque la cámara vea otro), motivo escrito obligatorio y confirmación con su nombre.
function fuera(id) {
  AB = ''; hoja(id, function (h) { var s = EQ[id], nom = s.n; h.className = 'k-mal'; titulo(h, '¿Por qué queda fuera de servicio?', id); h.appendChild(el('p', 'Toca un motivo o escríbelo.', 'sub'));
    var i, fi = botones(h, s.M, -1, function (k, b) { i.value = s.M[k]; [].forEach.call(fi.children, function (x) { x.setAttribute('aria-pressed', x === b); }); mira(); }, 'mot'); i = escrito(h, 'Motivo (obligatorio)', 'Qué le pasa al equipo');
    if (/^(tcl|tlu)$/.test(s.ti)) h.appendChild(el('p', 'Si salta de nuevo, calienta o huele: no lo abras ni insistas. Llama a jefatura.', 'ojo'));
    h.appendChild(el('p', 'Esto solo lo registra: el equipo puede seguir con energía.', 'nota')); var m = el('p', '', 'ojo'); m.setAttribute('role', 'status'); h.appendChild(m);
    var P = pie(h, [['Cancelar', cierra], ['Confirmar: ' + nom + ' fuera de servicio', function (b) { var t = i.value.trim(); if (t.length < 4 || ENV) return; b.disabled = true; m.textContent = 'Guardando…'; pide({ e: 'fs', id: id, det: t }, function (r) { if (r.ok) return listoHoja(id, nom + ' quedó fuera de servicio', 'Se avisó a jefatura. Motivo: ' + t); m.textContent = r.err || 'No se guardó. Intenta de nuevo.'; mira(); }); }, 'conf']]), c = P.lastChild; P.className = 'pie col';
    var mira = function () { c.disabled = i.value.trim().length < 4 || !!ENV; }; i.oninput = function () { [].forEach.call(fi.children, function (x) { x.setAttribute('aria-pressed', 'false'); }); mira(); }; mira(); });
}
function vuelve(id) {
  AB = ''; hoja(id, function (h) { var s = EQ[id], nom = s.n; titulo(h, 'Volver a servicio', id); if (s.m) h.appendChild(el('p', 'Estaba fuera de servicio por: ' + s.m, 'sub')); var i = escrito(h, 'Qué se hizo (obligatorio)', 'Ej.: se cambió la correa y quedó operando'), m = el('p', '', 'ojo'); m.setAttribute('role', 'status'); h.appendChild(m);
    var P = pie(h, [['Cancelar', cierra], ['Confirmar: ' + nom + ' en servicio', function (b) { var t = i.value.trim(); if (t.length < 4 || ENV) return; b.disabled = true; m.textContent = 'Guardando…'; pide({ e: 'vuelve', id: id, det: t }, function (r) { if (r.ok) return listoHoja(id, nom + ' volvió a servicio', t); m.textContent = r.err || 'No se guardó. Intenta de nuevo.'; b.disabled = false; }); }, 'pri']]), c = P.lastChild; P.className = 'pie col'; c.disabled = true; i.oninput = function () { c.disabled = i.value.trim().length < 4; }; });
}
function declara(id) { // falla que NO deja el equipo fuera de servicio
  var que = ''; AB = ''; hoja(id, function (h) { var s = EQ[id], nom = s.n; titulo(h, 'Declarar una falla', id); h.appendChild(el('p', 'El equipo sigue funcionando. Si no se puede usar, déjalo fuera de servicio.', 'sub')); var fi = botones(h, s.F, -1, function (k, b) { que = s.F[k]; [].forEach.call(fi.children, function (x) { x.setAttribute('aria-pressed', x === b); }); mira(); }, 'mot'), i = escrito(h, 'Detalle', 'Obligatorio si es otra falla'), m = el('p', '', 'ojo'); m.setAttribute('role', 'status'); h.appendChild(m);
    var P = pie(h, [['Cancelar', cierra], ['Declarar falla', function (b) { b.disabled = true; m.textContent = 'Guardando…'; pide({ e: 'falla', id: id, que: que, det: i.value.trim(), fs: 0 }, function (r) { if (r.ok) return listoHoja(id, 'Falla declarada', nom + ': ' + (que === 'Otra falla' ? i.value.trim() : que) + '. Jefatura la ve en su Bandeja.'); m.textContent = r.err || 'No se guardó. Intenta de nuevo.'; mira(); }); }, 'pri']]), c = P.lastChild; P.className = 'pie col';
    var mira = function () { c.disabled = !que || que === 'Otra falla' && i.value.trim().length < 4; }; i.oninput = mira; mira(); });
}

// ---------- datos de la app ----------
function pone(d) {
  var N = {}, S = function (x, n) { return String(x == null ? '' : x).slice(0, n || 80); }, K = function (k) { return COL[k] ? k : 'nd'; }, Y = function (y) { return SY[y] ? y : 'nr'; }, par = function (L, n) { return (L || []).slice(0, n).map(function (q) { return [S(q[0], 40), S(q[1], 220)]; }); };
  Object.keys(d || {}).forEach(function (id) { if (!/^\d{1,3}$/.test(id)) return; var x = d[id] || {};
    N[id] = { n: S(x.n), ti: IC[x.ti] ? x.ti : 'tlu', tn: S(x.tn), k: K(x.k), sy: Y(x.sy), t: S(x.t), m: S(x.m, 220), h: S(x.h, 120), val: S(x.val, 20), vh: S(x.vh), vv: x.vv === 2 ? 2 : x.vv ? 1 : 0, sn: x.sn ? 1 : 0, vl: S(x.vl, 60), sr: S(x.sr, 70), R: par(x.R, 6), D: par(x.D, 10), es: S(x.es, 4), fs: x.fs ? 1 : 0, vs: x.vs ? 1 : 0, tb: x.tb ? 1 : 0,
      M: (x.M || []).slice(0, 9).map(function (f) { return S(f); }), F: (x.F || []).slice(0, 8).map(function (f) { return S(f); }), S: (x.S || []).slice(0, 5).map(function (q) { return [S(q[0], 4), S(q[1])]; }),
      C: x.C && x.C.length ? x.C.slice(0, 60).map(function (c) { return { n: S(c.n, 12), b: S(c.b, 120), k: K(c.k), sy: Y(c.sy), t: S(c.t), eq: c.e ? S(c.e, 3) : '' }; }) : null }; });
  EQ = N; IDS = Object.keys(EQ); Object.keys(T).forEach(function (k) { if (!EQ[k]) { delete T[k]; if (C[k]) C[k].style.display = 'none'; } }); if (!EQ[FOCO]) FOCO = ''; if (stream) pinta(); if (AB && !ENV && EQ[AB]) ficha(AB);
}
$('iT').textContent = 'Ver equipos con la cámara'; $('iP').textContent = 'Apunta a la etiqueta de un equipo o tablero.'; $('bGo').hidden = false; var c2 = el('button', 'Volver a la app'); c2.onclick = bX.onclick; $('ini').appendChild(c2);
var ini = 0; window.addEventListener('message', function (e) { if (e.origin !== location.origin || e.source !== window.parent || !e.data) return;
  if (e.data.im === 'cam-datos') { pone(e.data.d); if (!ini) { ini = 1; abrir(); } } if (e.data.im === 'cam-res' && ENV && e.data.n === ENV.n) ENV.f(e.data); });
window.parent.postMessage({ im: 'ar-lista' }, location.origin);
})();
