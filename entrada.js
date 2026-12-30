// Página de entrada de la app I+M (lo que cambia seguido vive aquí; index.html solo carga este archivo sin caché).
(function(){
if(window.__imEnt)return;window.__imEnt=1; // 26-12-2026: index.html puede cargar este archivo dos veces (red y copia guardada); corre una sola
var st=document.createElement('style');st.textContent="html,body{overscroll-behavior:none}\n  :root { --fondo: #24585e; --claro: #7cc4c8; --texto: #ffffff; }\n  html, body { margin: 0; height: 100%; background: var(--fondo); color: var(--texto); overflow: hidden;\n    font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif; }\n  /* la app de Google ocupa toda la pantalla; en iPhone instalado respeta la muesca */\n  #app { position: fixed; left: 0; right: 0; top: calc(var(--vt, 0px) + env(safe-area-inset-top, 0px)); bottom: auto; width: 100%;\n    height: calc(var(--vh, 100%) - env(safe-area-inset-top, 0px)); border: 0; background: #0e1112; }\n  body { background: #0e1112; }\n  #carga { position: fixed; inset: 0; background: var(--fondo); z-index: 3; display: flex; flex-direction: column; align-items: center; justify-content: center;\n    gap: 16px; text-align: center; padding: 24px 16px; transition: opacity .3s; }\n  #carga.off { opacity: 0; pointer-events: none; }\n  /* animaci\u00f3n de carga: la llave aprieta la tuerca del \u00ab+\u00bb de I+M */\n  .llv{width:184px;height:115px;display:block;overflow:visible;margin:0;font-family:\"Barlow Condensed\",\"Arial Narrow\",system-ui,sans-serif;font-weight:700}\n/* la I es una llave doble: va hasta la tuerca, la aprieta y vuelve a su lugar */\n.llv .lli{transform-origin:63.5px 42.6px;animation:lli 2.6s cubic-bezier(.35,0,.25,1) infinite}\n.llv .tuerca{transform-origin:98px 72px;animation:tuerca 2.6s cubic-bezier(.35,0,.25,1) infinite}\n.llv .lm{transform-origin:154.5px 113px;animation:lm 2.6s cubic-bezier(.35,0,.25,1) infinite}\n@keyframes lli{\n  0%,8%{transform:translate(0,0) rotate(0)}\n  28%{transform:translate(34.5px,29.4px) rotate(15deg)}      /* llega inclinada y toma la tuerca */\n  34%{transform:translate(34.5px,29.4px) rotate(15deg)}\n  52%{transform:translate(34.5px,29.4px) rotate(75deg)}       /* aprieta (sentido del reloj) */\n  58%{transform:translate(34.5px,29.4px) rotate(75deg)}\n  64%{transform:translate(25.5px,37.4px) rotate(75deg)}       /* se suelta */\n  84%,100%{transform:translate(0,0) rotate(0)}            /* vuelve a ser la I */\n}\n@keyframes tuerca{0%,34%{transform:rotate(0)}52%,100%{transform:rotate(60deg)}}\n@keyframes lm{\n  0%,12%{transform:none}\n  20%{transform:scale(.97,1.05)}                                      /* \u00a1eh! se sorprende */\n  30%{transform:translate(6px,0) skewX(-14deg) scale(1.06,.86)}       /* se encoge y echa la parte de arriba hacia atr\u00e1s */\n  38%{transform:translate(6px,0) skewX(-12deg) scale(1.07,.85)}       /* tiembla */\n  46%{transform:translate(7px,0) skewX(-16deg) scale(1.05,.87)}\n  55%{transform:translate(9px,0) skewX(-20deg) scale(1.12,.78)}       /* el golpe: se aplasta */\n  66%{transform:translate(-2px,0) skewX(6deg) scale(.95,1.08)}        /* rebota */\n  76%{transform:translate(1px,0) skewX(-2deg) scale(1.02,.98)}\n  84%,100%{transform:none}\n}\n@media (prefers-reduced-motion:reduce){.llv .lli,.llv .tuerca,.llv .lm{animation:none}}\n  /* el logo queda exactamente al centro; el texto y el bot\u00f3n van debajo, en posici\u00f3n fija */\n  #carga p { margin: 0; opacity: .85; position: absolute; left: 16px; right: 16px; top: calc(50% + 84px); }\n  #carga .btn { position: absolute; top: calc(50% + 124px); }\n  .btn { color: var(--fondo); background: var(--claro); padding: 12px 22px; border-radius: 12px; font-weight: 600;\n    text-decoration: none; border: 0; font: inherit; font-weight: 600; cursor: pointer; }\n  /* aviso de instalaci\u00f3n (solo cuando se abre en el navegador, no instalada) */\n  #inst { position: fixed; left: 12px; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom, 0px)); z-index: 5;\n    background: #1f2527; color: #eef1f0; border: 1px solid #343d40; border-radius: 14px; padding: 12px 14px;\n    display: none; align-items: center; gap: 12px; box-shadow: 0 10px 30px rgba(0,0,0,.4); font-size: 15px; }\n  #inst.on { display: flex; }\n  #inst img { width: 40px; height: 40px; border-radius: 10px; flex: none; }\n  #inst div { flex: 1; min-width: 0; line-height: 1.3; }\n  #inst small { display: block; opacity: .8; font-size: 13px; }\n  #inst .x { background: transparent; color: #a3acae; border: 0; font-size: 20px; padding: 4px 8px; cursor: pointer; }\n  /* v4.69: bot\u00f3n de Face ID (Safari solo permite Face ID en esta p\u00e1gina, no dentro de la app de Google) */\n  #fid { position: fixed; left: 50%; transform: translateX(-50%); width: min(420px, calc(100% - 24px)); bottom: calc(16px + env(safe-area-inset-bottom, 0px)); z-index: 6;\n    background: #1f2527; color: #eef1f0; border: 1px solid #343d40; border-radius: 16px; padding: 14px; box-sizing: border-box;\n    display: none; flex-direction: column; align-items: stretch; gap: 8px; box-shadow: 0 10px 30px rgba(0,0,0,.45); text-align: center; }\n  #fid.on { display: flex; }\n  #fid .btn { font-size: 17px; padding: 14px 22px; display: flex; align-items: center; justify-content: center; gap: 10px; }\n  #fid .btn[disabled] { opacity: .6; }\n  #fid small { color: #f2b8a2; font-size: 13px; min-height: 0; }\n  #fid small:empty { display: none; }\n  #fid .lnk { background: none; border: 0; color: #7cc4c8; font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; padding: 4px; cursor: pointer; }\n  #fid .lnk[hidden] { display: none; }\n  #fid .nota { color: #a3acae; font-size: 13px; }\n  #fid .nota:empty { display: none; }\n";document.head.appendChild(st);
document.body.innerHTML="<iframe id=\"app\" title=\"I+M Mantenci\u00f3n\" allow=\"camera; microphone; geolocation; clipboard-read; clipboard-write; fullscreen; web-share\" allowfullscreen></iframe>\n<div id=\"carga\">\n  <svg class=\"llv\" viewBox=\"40 21 160 100\" aria-hidden=\"true\">\n  <path class=\"lm\" fill=\"#ffffff\" d=\"M119.5 113 V31 H133.5 L154.5 84 L175.5 31 H189.5 V113 H177.5 V60 L158.5 104 H150.5 L131.5 60 V113 Z\"/>\n  <g class=\"tuerca\">\n    <polygon points=\"106.7,72.0 102.3,79.5 93.7,79.5 89.3,72.0 93.7,64.5 102.3,64.5\" fill=\"#7cc4c8\"/>\n    <polygon points=\"103.7,72.0 100.9,77.0 95.1,77.0 92.3,72.0 95.1,67.0 100.9,67.0\" fill=\"#5ea6ab\"/>\n    <circle cx=\"98\" cy=\"72\" r=\"2.8\" fill=\"#24585e\"/>\n  </g>\n  <g class=\"lli\"><g transform=\"translate(63.5 72) scale(1.05) translate(-63.5 -72)\">\n    <g transform=\"rotate(-15 63.5 44)\"><mask id=\"c1\"><rect x=\"0\" y=\"0\" width=\"240\" height=\"180\" fill=\"#fff\"/><rect x=\"56.0\" y=\"1.5\" width=\"15.0\" height=\"45\" rx=\"1.5\" fill=\"#000\"/><rect x=\"47.5\" y=\"-6.399999999999999\" width=\"32\" height=\"40\" fill=\"#000\"/></mask><circle cx=\"63.5\" cy=\"44\" r=\"13\" fill=\"#ffffff\" mask=\"url(#c1)\"/></g>\n    <g transform=\"rotate(-15 63.5 100)\"><mask id=\"c2\"><rect x=\"0\" y=\"0\" width=\"240\" height=\"180\" fill=\"#fff\"/><rect x=\"56.0\" y=\"97.5\" width=\"15.0\" height=\"45\" rx=\"1.5\" fill=\"#000\"/><rect x=\"47.5\" y=\"110.4\" width=\"32\" height=\"40\" fill=\"#000\"/></mask><circle cx=\"63.5\" cy=\"100\" r=\"13\" fill=\"#ffffff\" mask=\"url(#c2)\"/></g>\n    <rect x=\"57.5\" y=\"48\" width=\"12\" height=\"48\" fill=\"#ffffff\"/>\n  </g></g>\n</svg>\n  <p>Cargando Ingenier\u00eda + Mantenimiento\u2026</p>\n  <a class=\"btn\" id=\"ir\" href=\"#\" hidden>Entrar</a>\n</div>\n<div id=\"inst\">\n  <img src=\"icono-192.png\" alt=\"\">\n  <div><b id=\"instT\">Instalar I+M como app</b><small id=\"instS\">Queda en tu pantalla de inicio con su \u00edcono.</small></div>\n  <button class=\"btn\" id=\"instB\" type=\"button\">Instalar</button>\n  <button class=\"x\" id=\"instX\" type=\"button\" aria-label=\"Cerrar\">\u00d7</button>\n</div>\n<div id=\"fid\" role=\"dialog\" aria-live=\"polite\">\n  <button class=\"btn\" id=\"fidB\" type=\"button\"><svg viewBox=\"0 0 24 24\" width=\"22\" height=\"22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9v1M15 9v1M12 9v4h-1M9 16c1.8 1.3 4.2 1.3 6 0\"/></svg><span id=\"fidT\">Face ID</span></button>\n  <small id=\"fidE\"></small>\n  <span class=\"nota\" id=\"fidN\"></span>\n  <button class=\"lnk\" id=\"fidR\" type=\"button\" hidden>Activar Face ID de nuevo</button>\n</div>";

  // Única dirección de la app (la misma que ya tiene el equipo). Esta página no contiene datos ni claves.
  var APP = 'https://script.google.com/macros/s/AKfycbwx5dVRtiMdf1LwXNkhXkhAoQt-VVjq6vHr4d5jpD7unWbl6t6mJLILWZUEeo97Dxht3A/exec?app';
  // iPhone/iPad: Safari no guarda la clave ni el patrón dentro de una app instalada con la app de Google adentro.
  // Por eso en Apple se usa la página ios.html: mismo ícono, pero abre la app en Safari (ahí sí se guarda todo).
  var esIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var fr = document.getElementById('app'), carga = document.getElementById('carga'), ir = document.getElementById('ir');
  var ok = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec\?app$/.test(APP);
  var appWin = null, conPing = false, tCarga = null, nPing = 0, esperaPong = null, ocultaDesde = 0;
  // ---- v6.74 (25-12-2026): apertura rápida ----
  // El código de la app (2,7 MB) casi nunca cambia y se bajaba en cada apertura. Ahora queda guardado aquí (solo el código: ningún dato del hotel) y a
  // Google se le pide la página liviana con «&cod=<revisión>» (Google reserva «c» y «sid»: con ellos responde error). Google manda la huella del código vigente y el cargador la comprueba antes de usarlo; si
  // algo no calza o falta, se borra la copia y se pide la página completa, como siempre.
  var COD = '', ligera = false, sinLigera = false, viva = false, cargo = false, intentos = 0, tVivo = null, tLenta = null;
  try { COD = localStorage.getItem('codRev') || ''; } catch (x) {}
  function base(modo, fn) { // una sola ficha en IndexedDB
    return new Promise(function (res) { try {
      var q = indexedDB.open('im-cod', 1); q.onupgradeneeded = function () { q.result.createObjectStore('c'); };
      q.onerror = q.onblocked = function () { res(null); };
      q.onsuccess = function () { try { var db = q.result, t = db.transaction('c', modo), p = fn(t.objectStore('c')); t.oncomplete = function () { db.close(); res(p.result === undefined ? true : p.result); }; t.onerror = t.onabort = function () { db.close(); res(null); }; } catch (x) { res(null); } };
    } catch (x) { res(null); } });
  }
  function codBorrar() { COD = ''; try { localStorage.removeItem('codRev'); } catch (x) {} base('readwrite', function (o) { return o.delete('v'); }); }
  var codP = COD ? base('readonly', function (o) { return o.get('v'); }).then(function (v) { return v && v.c === COD && v.app && v.css ? v : null; }) : Promise.resolve(null);
  // Con varias cuentas de Google abiertas en el navegador, Google responde «No se puede abrir el archivo» y la app no abría. En ese caso el marco se
  // carga sin las cuentas del navegador (credentialless). Se nota solo: Google termina de cargar y la app no da señales. Queda recordado en el equipo.
  var puedeSC = 'credentialless' in HTMLIFrameElement.prototype, sinCuentas = false;
  try { sinCuentas = puedeSC && localStorage.getItem('sinCuentas') === '1'; } catch (x) {}
  function otroMarco() { if (!puedeSC) return false; sinCuentas = !sinCuentas; return true; }
  // Cada carga usa un marco NUEVO. Antes se pasaba por «about:blank» y esa página en blanco quedaba en el historial: el gesto lateral del touchpad, el
  // botón «atrás» del mouse o del teléfono la mostraban y la pantalla quedaba toda en negro. Un marco nuevo no deja nada en el historial.
  function ponerMarco() {
    var n = document.createElement('iframe'); n.id = 'app'; n.title = 'I+M Mantención'; n.allow = fr.allow; n.setAttribute('allowfullscreen', '');
    if (sinCuentas) n.credentialless = true;
    ligera = !!COD && !sinLigera; viva = false; cargo = false; appWin = null; conPing = false;
    if (esperaPong) { clearTimeout(esperaPong.a); clearTimeout(esperaPong.b); esperaPong = null; }
    n.addEventListener('load', function () {
      if (n !== fr) return; clearTimeout(tVivo);
      // Google terminó de cargar: si la app no da señales, lo que hay es una página de error (o alguien navegó el marco a otra parte)
cargo = true; if (appWin) { if (appWin.closed) cargar('Reconectando…'); return; } // el marco se fue a otra parte: se repone
      if (!viva) tVivo = setTimeout(function () { if (!viva && n === fr) reintentar(); }, 2500);
    });
    n.src = APP + (ligera ? '&cod=' + COD : ''); fr.parentNode.replaceChild(n, fr); fr = n;
  }
  function reintentar() {
    if (++intentos > 3) { rendirse(); return; }
    if (viva || ligera) sinLigera = true; // la liviana falló o no terminó de abrir: la próxima va completa, con el mismo marco
    else if (!otroMarco() && intentos > 1) { rendirse(); return; }
    lanzar('Conectando con Google…');
  }
  function rendirse() { ir.hidden = false; carga.querySelector('p').textContent = navigator.onLine ? 'La app no respondió desde aquí. Entra directo:' : 'Sin señal. Se abrirá sola cuando vuelva.'; }
  window.addEventListener('online', function () { if (!carga.classList.contains('off')) cargar(); });
  function lanzar(txt) {
    carga.classList.remove('off'); ir.hidden = true; carga.querySelector('p').textContent = txt || 'Cargando Ingeniería + Mantenimiento…';
    camCerrar(); clearTimeout(tCarga); clearTimeout(tVivo); clearTimeout(tLenta); ponerMarco();
    tLenta = setTimeout(function () { if (!carga.classList.contains('off') && ir.hidden) carga.querySelector('p').textContent = 'Google está demorando más de lo normal…'; }, 7000);
    // con señal lenta NO se empieza de nuevo: se ofrece entrar directo y se sigue esperando; recién a los 45 s se intenta otra vez
    tCarga = setTimeout(function () { if (carga.classList.contains('off')) return; ir.hidden = false; tCarga = setTimeout(function () { if (!carga.classList.contains('off')) reintentar(); }, 30000); }, 15000);
  }
  // la cortina se quita cuando la app avisa que ya se dibujó
  function cargar(txt) { intentos = 0; lanzar(txt); }
  // v4.65: al volver de segundo plano (pantalla bloqueada, otra app), Android a veces descarta la app de adentro y queda todo negro.
  // Se le pregunta «¿sigues viva?» dos veces; si no contesta, se vuelve a cargar sola. Así nadie tiene que cerrar la app a mano.
  function ping() { if (!appWin) return; try { appWin.postMessage({ im: 'ping', n: ++nPing }, '*'); } catch (x) {} }
  function revisarViva() {
    if (!ok || esperaPong || !carga.classList.contains('off')) return;
    if (!appWin || appWin.closed) { cargar('Reconectando…'); return; }
    if (!conPing) return; // app de adentro aún sin esta función: no se arriesga una recarga
    ping();
    esperaPong = { a: setTimeout(ping, 2500), b: setTimeout(function () { esperaPong = null; cargar('Reconectando…'); }, 6000) };
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { ocultaDesde = Date.now(); return; }
    if (ocultaDesde && Date.now() - ocultaDesde > 3000) setTimeout(revisarViva, 300);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) setTimeout(revisarViva, 300); });
  if (ok) {
    ir.href = APP;
    cargar();
  } else {
    carga.querySelector('p').textContent = 'Falta configurar la dirección';
  }
  var cam = null;
  function camCerrar() { if (!cam) return; cam.fr.remove(); cam = null; }
  function camPasa(m) { if (m.im === 'cam-datos') cam.d = m.d; try { cam.fr.contentWindow.postMessage(m, location.origin); } catch (x) {} }
  function camAvisa(m) { m.im = 'cam-ev'; try { cam.src.postMessage(m, cam.org); } catch (x) {} }
  function camAbrir(d, src, org) {
    camCerrar(); var n = document.createElement('iframe'); n.title = 'Cámara'; n.allow = 'camera; screen-wake-lock';
    n.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:5;background:#0e1112'; cam = { fr: n, d: d, src: src, org: org }; n.src = 'ar/?app'; document.body.appendChild(n);
  }
  // ¿el mensaje viene de un marco que vive DENTRO de esta página? (la app de Google va en marcos anidados; todos tienen esta página como la de más arriba)
  function deAdentro(w) { try { return !!w && w !== window && window.top === window && w.top === window; } catch (x) { return false; } }
  // la app pide recargar (botón ↻ adentro): se vuelve a pedir a Google desde aquí
  window.addEventListener('message', function (e) {
    // Seguridad (13-11-2026): solo se atiende a la app que esta misma página muestra adentro. Antes bastaba con que el mensaje viniera de
    // cualquier página alojada en googleusercontent.com (cualquiera puede crear una) y esa página podía leer y escribir la memoria de la app.
    var deGoogle = (e.origin === 'https://script.google.com' || /^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin)) && deAdentro(e.source);
    // memoria de la app (clave, patrón, preferencias): se guarda aquí, en el origen propio, porque en iPhone la app de adentro no puede guardar nada
    if (deGoogle && e.data && e.data.im === 'ls-get') {
      var d = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('app:') === 0) d[k.slice(4)] = localStorage.getItem(k); } } catch (x) {}
      var src = e.source, org = e.origin, enviado = false;
      var enviar = function (c) { if (enviado) return; enviado = true; try { src.postMessage({ im: 'ls-datos', datos: d, fid: !!c, cod: COD }, org); } catch (x) {} };
      fidCap.then(enviar, function () { enviar(false); }); setTimeout(function () { enviar(false); }, 1200);
    }
    if (deGoogle && e.data && e.data.im === 'fid-boton') { fidMostrar(e.data, e.source, e.origin); }
    if (deGoogle && e.data && e.data.im === 'fid-ocultar') { fidCerrar(); }
    if (deGoogle && e.data && e.data.im === 'ls-set') { try { localStorage.setItem('app:' + e.data.k, String(e.data.v)); } catch (x) {} }
    if (deGoogle && e.data && e.data.im === 'ls-del') { try { localStorage.removeItem('app:' + e.data.k); } catch (x) {} }
    // vibración: Chrome no deja vibrar a la app de adentro (va en un marco de Google), así que vibra esta página por ella
    if (deGoogle && e.data && e.data.im === 'vibrar' && navigator.vibrate) {
      var p = e.data.p; p = Array.isArray(p) ? p.slice(0, 10).map(function (n) { return Math.max(0, Math.min(1000, +n || 0)); }) : Math.max(0, Math.min(1000, +p || 0));
      try { navigator.vibrate(p); } catch (x) {}
    }
    if (deGoogle && e.data && (e.data.im === 'vivo' || e.data.im === 'cod-pedir' || e.data.im === 'listo')) { viva = true; clearTimeout(tVivo);
      if (puedeSC) try { if (sinCuentas) localStorage.setItem('sinCuentas', '1'); else localStorage.removeItem('sinCuentas'); } catch (x) {} }
    if (deGoogle && e.data && e.data.im === 'cod-pedir') { var sc = e.source, oc = e.origin, pide = String(e.data.c || '');
      codP.then(function (v) { if (v && v.c === pide) { try { sc.postMessage({ im: 'cod-datos', css: v.css, app: v.app }, oc); } catch (x) {} } else { codBorrar(); sinLigera = true; lanzar(); } }); }
    if (deGoogle && e.data && e.data.im === 'cod-mal' && !carga.classList.contains('off')) { codBorrar(); sinLigera = true; lanzar(); }
    if (deGoogle && e.data && e.data.im === 'cod-set' && /^[0-9a-f]{12}$/.test(e.data.c) && typeof e.data.app === 'string' && typeof e.data.css === 'string' && e.data.app.length < 12e6) {
      var nv = { c: e.data.c, css: e.data.css, app: e.data.app };
      base('readwrite', function (o) { return o.put(nv, 'v'); }).then(function (q) { if (!q) return; COD = nv.c; sinLigera = false; codP = Promise.resolve(nv); try { localStorage.setItem('codRev', COD); } catch (x) {} }); }
    if (deGoogle && e.data && e.data.im === 'listo') { appWin = e.source; carga.classList.add('off'); ir.hidden = true; clearTimeout(tCarga); clearTimeout(tLenta); clearTimeout(tVivo); intentos = 0; ping(); if (avAbrir) { avAbrir = false; avPasa({ im: 'senal-abrir' }); } }
    if (deGoogle && e.data && e.data.im === 'pong') { conPing = true; if (esperaPong) { clearTimeout(esperaPong.a); clearTimeout(esperaPong.b); esperaPong = null; } }
    if (deGoogle && e.data && e.data.im === 'recargar' && ok) { cargar(); }
    // cámara (27-12-2026): Google no deja usarla en su marco; se abre la página ar/ encima. Aquí nada se guarda: solo se pasan los mensajes entre la app y la cámara.
    if (deGoogle && e.data && e.data.im === 'cam-abrir') camAbrir(e.data.d, e.source, e.origin);
    if (deGoogle && cam && e.source === cam.src && (e.data.im === 'cam-datos' || e.data.im === 'cam-res')) camPasa(e.data);
    if (deGoogle && cam && e.source === cam.src && e.data.im === 'cam-cerrar') camCerrar();
    if (cam && e.origin === location.origin && e.source === cam.fr.contentWindow && e.data) {
      if (e.data.im === 'ar-lista') { camPasa({ im: 'cam-datos', d: cam.d }); camAvisa({ e: 'ok' }); }
      if (e.data.im === 'ar-ev' && /^(cerrar|ficha|tablero|falla|estado|fs|vuelve)$/.test(e.data.e)) camAvisa({ e: e.data.e, id: e.data.id, n: e.data.n, que: e.data.que, det: e.data.det, fs: e.data.fs === 1 ? 1 : 0 });
    }
    if (deGoogle && e.data && e.data.im === 'push-ver') avVer(e.data, e.source, e.origin);
    if (deGoogle && e.data && e.data.im === 'push-pedir') avPedir(e.data, e.source, e.origin);
    if (deGoogle && e.data && e.data.im === 'push-quitar') avSub().then(function (s) { return s && s.unsubscribe(); }).catch(function () {}).then(function () { avResp(e.data.n, e.source, e.origin, {}); });
    if (deGoogle && e.data && e.data.im === 'vp') { vistaRevisar(); if (e.data.rep) repintar(); clearTimeout(tCese); tCese = setTimeout(repintar, 2600); } // la app avisa que se está escribiendo
  });
  // ---- 28-12-2026: avisos push ----
  // La suscripción vive aquí (el marco de Google no puede). La app entrega la clave pública, firma y registra el equipo; esta página no guarda nada.
  var avOk = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window, avAbrir = /[?&]senal=1/.test(location.search);
  if (avAbrir) try { history.replaceState(null, '', location.pathname); } catch (x) {}
  function avPasa(m) { if (appWin) try { appWin.postMessage(m, '*'); } catch (x) {} }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (e) { if (!e.data || e.data.im !== 'senal' && e.data.im !== 'senal-abrir') return; if (e.data.im === 'senal-abrir' && !carga.classList.contains('off')) { avAbrir = true; return; } avPasa(e.data); });
  function avResp(n, src, org, r) { r.im = 'push-res'; r.n = n; try { src.postMessage(r, org); } catch (x) {} }
  function avSub() { return avOk ? navigator.serviceWorker.ready.then(function (g) { return g.pushManager.getSubscription(); }) : Promise.resolve(null); }
  function avEst(s) { return { sop: true, perm: avOk ? Notification.permission : '', sub: s ? s.toJSON() : null }; }
  function avVer(m, src, org) {
    if (!avOk) { avResp(m.n, src, org, esIOS ? { sop: true, ios: true } : { sop: false, err: 'Este navegador no permite avisos. En Android usa Chrome.' }); return; }
    avSub().then(function (s) { avResp(m.n, src, org, avEst(s)); }, function () { avResp(m.n, src, org, avEst(null)); });
  }
  function avPedir(m, src, org) { // el permiso exige un toque en ESTA página: por eso el botón se muestra aquí
    if (!avOk || !/^[A-Za-z0-9_-]{80,100}$/.test(m.pub)) { avResp(m.n, src, org, { err: 'Este equipo no permite avisos.' }); return; }
    var c = document.createElement('div'), t = document.createElement('p'), b = document.createElement('button'), z = document.createElement('button'), fin = function (r) { c.remove(); avResp(m.n, src, org, r); };
    c.style.cssText = 'position:fixed;inset:0;z-index:9;background:rgba(10,20,22,.86);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center'; c.setAttribute('role', 'dialog'); c.id = 'avCaja';
    t.textContent = 'Toca «Permitir» y luego acepta las notificaciones cuando el equipo pregunte.'; t.style.cssText = 'max-width:30ch;font-size:19px;line-height:1.4;margin:0;color:#fff';
    b.textContent = 'Permitir'; z.textContent = 'Ahora no'; [b, z].forEach(function (x, i) { x.type = 'button'; x.style.cssText = 'font:600 18px system-ui,sans-serif;min-height:56px;min-width:220px;border-radius:14px;cursor:pointer;' + (i ? 'background:none;color:#fff;border:1.5px solid #7cc4c8' : 'background:#7cc4c8;color:#0e2326;border:0'); });
    z.onclick = function () { fin({ err: 'No se activó.' }); };
    b.onclick = function () {
      b.disabled = true; Notification.requestPermission().then(function (p) {
        if (p !== 'granted') { fin({ perm: p, err: 'El equipo no dio permiso. Actívalo en Ajustes, en las notificaciones de la app I+M.' }); return; }
        var u = ub64(m.pub.replace(/-/g, '+').replace(/_/g, '/')); t.textContent = 'Activando…';
        return navigator.serviceWorker.ready.then(function (g) { var op = { userVisibleOnly: true, applicationServerKey: u }; return g.pushManager.subscribe(op).catch(function () { return g.pushManager.getSubscription().then(function (s) { return s && s.unsubscribe(); }).then(function () { return g.pushManager.subscribe(op); }); }); }).then(function (s) { fin(avEst(s)); });
      }).catch(function () { fin({ err: 'No se pudo activar. Revisa la señal e intenta otra vez.' }); });
    };
    c.append(t, b, z); document.body.appendChild(c); b.focus();
  }
  // ---- v5.04: la pantalla no se «sube» al escribir ----
  // En iPad/iPhone, al escribir dentro de la app (sobre todo con teclado físico), Safari corría TODA esta página hacia arriba:
  // la ventana quedaba pegada arriba y el resto de la pantalla en negro. Aquí la página nunca queda corrida: se devuelve a su
  // lugar y la app ocupa siempre exactamente la parte visible (con el teclado en pantalla, lo que queda sobre él).
  var vv = window.visualViewport, raiz = document.documentElement, vT1 = null, vT2 = null, vT3 = null;
  function vistaAjustar() {
    if (vv && vv.scale && Math.abs(vv.scale - 1) > 0.02) return; // con zoom de dedos no se interviene
    var H = window.innerHeight, h = vv ? vv.height : H;
    var corrida = (vv && vv.offsetTop > 0.5) || window.pageYOffset > 0.5 || raiz.scrollTop > 0.5 || document.body.scrollTop > 0.5;
    if (corrida) { try { window.scrollTo(0, 0); } catch (x) {} raiz.scrollTop = 0; document.body.scrollTop = 0; }
    var off = vv ? Math.max(0, vv.offsetTop) : 0; // si el equipo no deja devolverla, la app se acomoda a lo que se ve
    raiz.style.setProperty('--vt', Math.round(off) + 'px');
    raiz.style.setProperty('--vh', H - h > 80 ? Math.round(h) + 'px' : '100%');
  }
  // 28-12-2026: al cerrar una ventana en el iPad, Safari a veces deja el marco sin dibujar (todo negro) hasta salir de la app y volver. La app avisa al
  // cerrar y aquí se obliga a dibujarlo de nuevo: no recarga nada ni se nota.
  // Con una ventana abierta la app avisa cada 2 s: si los avisos cesan (tCese), la ventana se cerró, y también se dibuja de nuevo.
  var tRep = null, tCese = null;
  function repintar() { if (!esIOS || document.hidden) return; clearTimeout(tRep); var f = fr; f.style.transform = 'translateZ(0)'; tRep = setTimeout(function () { f.style.transform = ''; }, 120); }
  function vistaRevisar() { vistaAjustar(); clearTimeout(vT1); clearTimeout(vT2); clearTimeout(vT3); vT1 = setTimeout(vistaAjustar, 80); vT2 = setTimeout(vistaAjustar, 300); vT3 = setTimeout(vistaAjustar, 700); }
  if (vv) { vv.addEventListener('resize', vistaRevisar); vv.addEventListener('scroll', vistaRevisar); }
  window.addEventListener('scroll', vistaRevisar, { passive: true }); window.addEventListener('resize', vistaRevisar); window.addEventListener('orientationchange', vistaRevisar);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') vistaRevisar(); });
  vistaRevisar();
  // ---- v4.69: Face ID (iPhone/iPad) · v6.43: huella (Android) ----
  // Face ID entrega una llave (extensión PRF de WebAuthn) que la app usa para abrir la clave guardada cifrada en este equipo.
  // Aquí no se guarda ninguna clave: solo se pide Face ID y se le pasa la llave a la app de Google que lo pidió.
  // v6.43 (22-12-2026): también huella en Android. La app decide a quién se la ofrece; en Android solo a Damián.
  var esAnd = !esIOS && /Android/i.test(navigator.userAgent), esWin = !esIOS && !esAnd && /Windows/i.test(navigator.userAgent),
    FT = esIOS ? 'Face ID' : esWin ? 'PIN' : 'huella', FL = esIOS ? 'Face ID' : esWin ? 'el PIN' : 'la huella', EQ = esIOS ? 'iPad' : esWin ? 'computador' : 'teléfono';
  var fidCap = Promise.resolve(false);
  // v6.47: Windows sin lector biométrico: sirve el PIN (Windows Hello o Administrador de contraseñas de Google). No se pregunta antes si hay
  // Windows Hello, porque la llave de Google funciona sin él; si nada sirve, al activarlo se avisa y el patrón sigue.
  if (esWin && window.PublicKeyCredential) fidCap = Promise.resolve(true);
  if ((esIOS || esAnd) && window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
    try { fidCap = PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(function () { return false; }); } catch (x) {}
  }
  var fidBox = document.getElementById('fid'), fidB = document.getElementById('fidB'), fidT = document.getElementById('fidT'), fidE = document.getElementById('fidE');
  var fidReq = null, fidN = document.getElementById('fidN'), fidR = document.getElementById('fidR');
  fidR.textContent = 'Activar ' + FL + ' de nuevo';
  if (esWin) fidB.querySelector('svg').innerHTML = '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'; // candado
  if (esAnd) fidB.querySelector('svg').innerHTML = '<path d="M5 8.5a8 8 0 0 1 14 0M4 13a8 8 0 0 1 16 0v2M8 19.5c-.7-1.8-1-4-1-6.5a5 5 0 0 1 10 0c0 2.5.2 4 .6 5.5M12 13c0 3 .3 5.5 1.3 8"/>'; // huella
  function b64(buf) { var u = new Uint8Array(buf), s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function ub64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function azar(n) { return crypto.getRandomValues(new Uint8Array(n)); }
  function fidMostrar(m, src, org) {
    fidReq = { n: m.n, modo: m.modo === 'activar' ? 'activar' : 'entrar', nombre: String(m.nombre || '').slice(0, 60), id: m.id || '', salt: m.salt || '', src: src, org: org };
    fidT.textContent = m.texto || FT; fidE.textContent = ''; fidB.disabled = false; fidR.hidden = true; fidBox.classList.add('on');
    // al activar: la llave debe quedar en el llavero de Apple (Contraseñas); guardada en Chrome se puede perder al sincronizar
    fidN.textContent = fidReq.modo === 'activar' ? (esIOS ? 'Si el iPad pregunta dónde guardar la llave de acceso, elige «Contraseñas».' : esWin ? 'Si pregunta dónde guardar la llave, elige «Administrador de contraseñas de Google» o «Windows Hello». Puedes usar el PIN.' : 'Si el teléfono pregunta dónde guardar la llave de acceso, elige «Google».') : '';
    fidReq.auto = 0;
    // v4.70: al entrar se pide Face ID solo, sin tocar el botón (un toque menos). Si Safari no lo permite sin toque, queda el botón.
    if (fidReq.modo === 'entrar' && document.visibilityState === 'visible') setTimeout(function () { fidIniciar(true); }, 150);
  }
  function fidCerrar() { fidReq = null; fidBox.classList.remove('on'); fidE.textContent = ''; fidN.textContent = ''; fidR.hidden = true; }
  // v4.76: si el iPad dice que no hay llave guardada, se vuelve a activar (la app pide la clave una vez y crea una llave nueva)
  fidR.addEventListener('click', function () { fidResponder({ ok: false, err: 'rehacer' }); });
  function fidResponder(r) {
    var q = fidReq; if (!q) return; fidCerrar(); r.im = 'fid-res'; r.n = q.n;
    try { q.src.postMessage(r, q.org); } catch (x) {}
  }
  function fidPrf(cred) { var x = cred && cred.getClientExtensionResults ? cred.getClientExtensionResults() : {}; return x && x.prf ? x.prf : null; }
  fidB.addEventListener('click', function () { fidIniciar(false); });
  // al volver a la app se pide Face ID solo una vez más; si ya falló, queda el botón (no se repite la ventana del iPad)
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && fidReq && fidReq.modo === 'entrar' && !fidB.disabled && !fidReq.fallo) setTimeout(function () { fidIniciar(true); }, 400); });
  function fidIniciar(auto) {
    var q = fidReq; if (!q || fidB.disabled) return;
    if (auto && (q.fallo || q.auto >= 2)) return; q.auto += auto ? 1 : 0; var t0 = Date.now();
    fidB.disabled = true; fidE.textContent = '';
    var salt = ub64(q.salt), p;
    if (q.modo === 'activar') {
      p = navigator.credentials.create({ publicKey: {
        rp: { name: 'I+M Mantención', id: location.hostname },
        user: { id: azar(16), name: q.nombre || 'I+M', displayName: q.nombre || 'I+M' },
        challenge: azar(32),
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'required', requireResidentKey: true },
        hints: ['client-device'], attestation: 'none',
        timeout: 60000, extensions: { prf: { eval: { first: salt } } } } }).then(function (c) {
          // Siempre se pide una segunda vez: así queda comprobado que la llave abre (recién ahí la app borra el patrón). Además Samsung Pass
          // no informa nada al crear la llave y solo la entrega al usarla: por eso aquí no se descarta el equipo.
          if (fidReq !== q) return;
          q.id = b64(c.rawId); q.modo = 'confirmar'; q.auto = 0;
          fidT.textContent = 'Confirmar con ' + FT; fidE.textContent = ''; fidN.textContent = 'Un paso más: confirma con ' + FL + '.'; fidB.disabled = false;
          setTimeout(function () { if (fidReq === q) fidIniciar(true); }, 400);
        });
    } else {
      p = navigator.credentials.get({ publicKey: {
        challenge: azar(32), rpId: location.hostname, allowCredentials: [{ type: 'public-key', id: ub64(q.id) }],
        userVerification: 'required', timeout: 60000, extensions: { prf: { eval: { first: salt } } } } }).then(function (a) {
          if (fidReq !== q) return;
          var x = fidPrf(a);
          if (!x || !x.results || !x.results.first) { fidResponder({ ok: false, err: 'sin-prf' }); return; }
          fidResponder({ ok: true, id: q.id, prf: b64(x.results.first), conf: q.modo === 'confirmar' });
        });
    }
    p.catch(function (er) {
      if (fidReq !== q) return;
      fidB.disabled = false;
      if (auto && Date.now() - t0 < 700) return; // Safari no dejó pedirlo sin toque: queda el botón, sin aviso
      q.fallo = true;
      // cerrar la ventana del iPad y «no hay llave guardada» llegan igual (NotAllowedError): se ofrecen ambas salidas
      if (q.modo === 'entrar' || q.modo === 'confirmar') {
        fidE.textContent = 'No se completó ' + FL + '. Toca el botón para intentar otra vez.';
        if (q.modo === 'entrar') { fidN.textContent = 'Si el ' + EQ + ' dice que no tienes llave de acceso guardada:'; fidR.hidden = false; }
        return;
      }
      fidE.textContent = er && er.name === 'InvalidStateError' ? 'Ya existe una llave para este equipo. Toca para intentar otra vez.' : 'No se activó ' + FL + '. Toca el botón para intentar otra vez.';
    });
  }
  // ---- instalación como app ----
  var instalada = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  var inst = document.getElementById('inst'), instB = document.getElementById('instB'), instS = document.getElementById('instS');
  var pedirInst = null, pedido = /instalar/.test(location.search);
  if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(function () {}); }
  function mostrarInst() { if (instalada) return; inst.classList.add('on'); }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pedirInst = e; if (pedido || !localStorage.getItem('instNo')) mostrarInst(); });
  instB.addEventListener('click', function () {
    if (pedirInst) { pedirInst.prompt(); pedirInst.userChoice.then(function () { inst.classList.remove('on'); pedirInst = null; }); return; }
    if (esIOS) { instS.textContent = 'En Safari: toca Compartir (cuadrado con flecha) → «Agregar a pantalla de inicio» → Agregar.'; instB.hidden = true; return; }
    instS.textContent = 'En Chrome: menú ⋮ → «Instalar aplicación» (o «Agregar a pantalla de inicio»).'; instB.hidden = true;
  });
  document.getElementById('instX').addEventListener('click', function () { inst.classList.remove('on'); try { localStorage.setItem('instNo', '1'); } catch (e) {} });
  window.addEventListener('appinstalled', function () { inst.classList.remove('on'); });
  if (!instalada && (pedido || (esIOS && !localStorage.getItem('instNo')))) { setTimeout(mostrarInst, 1200); }
  if (pedido) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }

})();
