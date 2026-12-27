// Lee las etiquetas en un hilo aparte: la imagen se procesa en el teléfono y se descarta; nada se guarda ni se envía.
// js-aruco2 entrega los cuadriláteros candidatos; aquí se afinan los bordes (fracción de píxel) y se lee el código con interpolación,
// para reconocer etiquetas más pequeñas o más lejanas que con la lectura original.
if (typeof importScripts === 'function') importScripts('aruco.js');
var det = new AR.Detector({ dictionaryName: 'ARUCO_MIP_36h12' }), N = 6, ERR = 3; // hasta 3 celdas dañadas de 36 (el código admite 5)
det.dictionary.tau = ERR + 1;
det.notTooNear = function (c) { return c; };
det.findMarkers = function (img, cand) {
  var por = {};
  cand.forEach(function (q) { var r = lee(img, q); if (r && (!por[r.id] || r.e < por[r.id].e)) por[r.id] = r; });
  return Object.keys(por).map(function (k) { return por[k]; });
};
function px(im, x, y) { // bilineal
  var a = Math.floor(x), b = Math.floor(y); if (a < 0 || b < 0 || a >= im.width - 1 || b >= im.height - 1) return -1;
  var u = x - a, w = y - b, i = b * im.width + a, d = im.data; return (d[i] * (1 - u) + d[i + 1] * u) * (1 - w) + (d[i + im.width] * (1 - u) + d[i + im.width + 1] * u) * w;
}
function afina(im, q) { // cada lado: busca el salto negro→blanco en su normal y ajusta una recta
  var cx = (q[0].x + q[1].x + q[2].x + q[3].x) / 4, cy = (q[0].y + q[1].y + q[2].y + q[3].y) / 4, R = [];
  for (var s = 0; s < 4; s++) {
    var a = q[s], b = q[(s + 1) % 4], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy); if (L < 8) return null;
    var nx = dy / L, ny = -dx / L; if ((a.x + dx / 2 - cx) * nx + (a.y + dy / 2 - cy) * ny < 0) { nx = -nx; ny = -ny; }
    var al = Math.min(4, Math.max(2, L * .07)), P = [];
    for (var i = 0, n = Math.min(24, Math.max(8, Math.round(L / 3))); i < n; i++) {
      var t = .1 + .8 * i / (n - 1), x = a.x + dx * t, y = a.y + dy * t, sg = 0, so = 0;
      for (var o = -al; o <= al; o += .5) { var f = px(im, x + nx * (o + .75), y + ny * (o + .75)), d = px(im, x + nx * (o - .75), y + ny * (o - .75)); if (f < 0 || d < 0) continue; var g = f - d; if (g > 8) { g *= g; sg += g; so += g * o; } }
      if (sg) P.push([x + nx * so / sg, y + ny * so / sg]);
    }
    if (P.length < 5) return null;
    var r = recta(P); P = P.map(function (p) { return [p, Math.abs((p[0] - r[0]) * r[2] + (p[1] - r[1]) * r[3])]; }).sort(function (u, w) { return u[1] - w[1]; }).slice(0, Math.ceil(P.length * .75)).map(function (p) { return p[0]; });
    R.push(recta(P));
  }
  var C = [];
  for (s = 0; s < 4; s++) { var u = R[(s + 3) % 4], w = R[s], D = u[2] * w[3] - u[3] * w[2]; if (Math.abs(D) < .1) return null; var c1 = u[0] * u[2] + u[1] * u[3], c2 = w[0] * w[2] + w[1] * w[3], X = (c1 * w[3] - c2 * u[3]) / D, Y = (u[2] * c2 - w[2] * c1) / D; if (Math.hypot(X - q[s].x, Y - q[s].y) > 8) return null; C.push({ x: X, y: Y }); }
  return C;
}
function recta(P) { // punto medio y normal (mínimos cuadrados)
  var n = P.length, x = 0, y = 0, a = 0, b = 0, c = 0; P.forEach(function (p) { x += p[0]; y += p[1]; }); x /= n; y /= n;
  P.forEach(function (p) { var u = p[0] - x, w = p[1] - y; a += u * u; b += u * w; c += w * w; }); var t = .5 * Math.atan2(2 * b, a - c); return [x, y, -Math.sin(t), Math.cos(t)];
}
function plano(c) { // cuadrado unitario → imagen
  var a = c[0], b = c[1], d = c[2], e = c[3], p = b.x - d.x, q = e.x - d.x, sx = a.x - b.x + d.x - e.x, r = b.y - d.y, s = e.y - d.y, sy = a.y - b.y + d.y - e.y, D = p * s - q * r || 1e-9, G = (sx * s - q * sy) / D, H = (p * sy - sx * r) / D;
  return function (x, y) { var w = G * x + H * y + 1; return [((b.x - a.x + G * b.x) * x + (e.x - a.x + H * e.x) * y + a.x) / w, ((b.y - a.y + G * b.y) * x + (e.y - a.y + H * e.y) * y + a.y) / w]; };
}
function lee(im, q) {
  var c = afina(im, q); if (!c) return null;
  var P = plano(c), T = N + 2, V = [], i, j, bor = 0, bla = 0, nb = 0;
  for (i = 0; i < T; i++) for (j = 0; j < T; j++) { var v = 0; for (var k = 0; k < 5; k++) { var p = P((j + .5 + [0, -.2, .2, -.2, .2][k]) / T, (i + .5 + [0, -.2, -.2, .2, .2][k]) / T), z = px(im, p[0], p[1]); if (z < 0) return null; v += z; } V.push(v / 5); }
  for (i = 0; i < T; i++) [[i, -.55], [i, T - .45], [-.55, i], [T - .45, i]].forEach(function (o) { var p = P((o[0] + .5) / T, (o[1] + .5) / T), z = px(im, p[0], p[1]); if (z >= 0) { bla += z; nb++; } });
  var B = [], I = []; for (i = 0; i < T; i++) for (j = 0; j < T; j++) (i === 0 || j === 0 || i === T - 1 || j === T - 1 ? B : I).push(V[i * T + j]);
  B.forEach(function (x) { bor += x; }); bor /= B.length; if (!nb) return null; bla /= nb; if (bla - bor < 18) return null; // sin borde blanco alrededor no es etiqueta
  var um = (bor + bla) / 2; if (B.filter(function (x) { return x > um; }).length > 2) return null;
  // realce suave: con pocas filas de píxeles por celda, las vecinas se contagian
  var bit = I.map(function (x, n) { var f = (n / N | 0) + 1, h = n % N + 1, s = (V[(f - 1) * T + h] + V[(f + 1) * T + h] + V[f * T + h - 1] + V[f * T + h + 1]) / 4; return x + .35 * (x - s) > um ? 1 : 0; });
  for (var r = 0; r < 4; r++) {
    var F = []; for (i = 0; i < N; i++) F.push(bit.slice(i * N, i * N + N)); var m = det.dictionary.find(F);
    if (m) return { id: m.id, e: m.distance, corners: [0, 1, 2, 3].map(function (k) { return c[(k + r) % 4]; }) };
    var G = []; for (i = 0; i < N; i++) for (j = 0; j < N; j++) G.push(bit[(N - 1 - i) + j * N]); bit = G; // gira 90° antihorario
  }
  return null;
}
if (typeof importScripts === 'function') onmessage = function (e) {
  var t = performance.now(), d = e.data, L = [];
  try { L = det.detectImage(d.w, d.h, new Uint8ClampedArray(d.buf)).map(function (m) { return { id: m.id, c: m.corners.map(function (p) { return [p.x / d.w, p.y / d.h]; }) }; }); } catch (x) { }
  postMessage({ L: L, ms: performance.now() - t });
};
