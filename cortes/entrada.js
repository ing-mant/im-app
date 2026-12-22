// Página de acceso personal (v1.2, 22/12/26). Solo muestra la página del servidor; aquí no hay datos ni claves.
// La llave que autoriza un computador fijo se guarda en este navegador y solo se le entrega a la página de Google que está adentro.
(function () {
  var URL_ = 'https://script.google.com/macros/s/AKfycbwx5dVRtiMdf1LwXNkhXkhAoQt-VVjq6vHr4d5jpD7unWbl6t6mJLILWZUEeo97Dxht3A/exec?cortes=1', K = 'imCortesEq';
  // #a=<firma>: administración de Damián; se borra de la dirección apenas se lee y no viaja a GitHub
  var h = /^#a=([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(location.hash); if (h) { URL_ = URL_.replace('cortes=1', 'd=' + h[1] + '&s=' + h[2]); history.replaceState(null, '', location.pathname); }
  if (window.top !== window.self) { document.body.textContent = 'Esta página no se puede mostrar dentro de otra.'; return; }
  var st = document.createElement('style'); st.textContent = 'html,body{margin:0;height:100%;overflow:hidden;background:#24585e;color:#fff;font:18px system-ui,sans-serif}iframe{position:fixed;inset:0;width:100%;height:100%;border:0;background:#f3f4f2}#c{position:fixed;inset:0;display:grid;place-content:center;gap:14px;text-align:center;padding:20px;background:#24585e}#c.off{display:none}button{font:inherit;font-weight:700;padding:12px 22px;border:0;border-radius:12px;background:#7cc4c8;color:#17383c}';
  document.head.appendChild(st);
  var f = document.createElement('iframe'); f.title = 'Acceso personal'; f.referrerPolicy = 'origin'; f.credentialless = true; /* sin las cuentas de Google del navegador: con varias abiertas, Google muestra «No se puede abrir el archivo» */ var c = document.createElement('div'); c.id = 'c'; c.setAttribute('role', 'status'); c.textContent = 'Cargando…';
  document.body.appendChild(f); document.body.appendChild(c); f.src = URL_;
  var lento = setTimeout(function () { c.innerHTML = '<span>No carga. Revisa tu conexión.</span><button type="button">Reintentar</button>'; c.querySelector('button').onclick = function () { location.reload(); }; }, 25000);
  var lee = function () { try { return localStorage.getItem(K) || ''; } catch (e) { return ''; } };
  addEventListener('message', function (e) {
    if (!/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin) || !e.data) return;
    if (e.data.im === 'listo' || e.data.im === 'ctPide') { clearTimeout(lento); c.className = 'off'; }
    if (e.data.im === 'ctPide' && e.source) e.source.postMessage({ im: 'ctEquipo', v: lee() }, e.origin);
    if (e.data.im === 'ctGuarda') { var v = String(e.data.v || ''); try { if (/^[a-f0-9]{48}$/.test(v)) localStorage.setItem(K, v); else if (!v) localStorage.removeItem(K); } catch (x) { } }
  });
})();
