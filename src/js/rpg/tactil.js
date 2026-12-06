/* ============================================================
   TÁCTIL: joystick, botón de hablar y de correr, aviso de orientación
   y registro de la app instalable (PWA). Solo actúa en pantallas táctiles.
   ============================================================ */
(function () {
  'use strict';
  var esTactil = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
  var esElectron = /Electron/i.test(navigator.userAgent);
  if (!esTactil || esElectron) return;
  document.body.classList.add('tactil');

  function el(tag, id) { var e = document.createElement(tag); e.id = id; e.className = id; return e; }
  var zona = el('div', 'joy-zona'), base = el('div', 'joy-base'), knob = el('div', 'joy-knob');
  base.appendChild(knob); zona.appendChild(base);
  var bHablar = el('button', 'tac-hablar'), bCorrer = el('button', 'tac-correr');
  bHablar.innerHTML = '💬<small>Hablar</small>'; bCorrer.innerHTML = '🏃<small>Correr</small>';
  var caja = el('div', 'tac-caja'); caja.appendChild(zona); caja.appendChild(bCorrer); caja.appendChild(bHablar);
  document.body.appendChild(caja);

  var id = null, ox = 0, oy = 0, R = 52, corre = false;
  function vector(e) {
    var dx = e.clientX - ox, dy = e.clientY - oy, d = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(1, d / R);
    knob.style.transform = 'translate(' + (dx / d * Math.min(d, R)) + 'px,' + (dy / d * Math.min(d, R)) + 'px)';
    if (k < 0.25) return Motor.tactil(0, 0, corre);
    Motor.tactil(dx / d * k, dy / d * k, corre);
  }
  zona.addEventListener('pointerdown', function (e) {
    if (id !== null) return; id = e.pointerId; zona.setPointerCapture(id);
    var r = zona.getBoundingClientRect();
    ox = Math.max(r.left + R, Math.min(r.right - R, e.clientX)); oy = Math.max(r.top + R, Math.min(r.bottom - R, e.clientY));
    base.style.left = (ox - r.left) + 'px'; base.style.top = (oy - r.top) + 'px'; base.classList.add('on'); vector(e);
  });
  zona.addEventListener('pointermove', function (e) { if (e.pointerId === id) vector(e); });
  function suelta(e) { if (e.pointerId !== id) return; id = null; base.classList.remove('on'); base.style.left = base.style.top = ''; knob.style.transform = ''; Motor.tactil(0, 0, corre); }
  zona.addEventListener('pointerup', suelta); zona.addEventListener('pointercancel', suelta);
  bCorrer.addEventListener('pointerdown', function (e) { e.preventDefault(); corre = !corre; bCorrer.classList.toggle('on', corre); if (id === null) Motor.tactil(0, 0, corre); });
  bHablar.addEventListener('pointerdown', function (e) { e.preventDefault(); Motor.accion(); });

  /* mostrar solo mientras se puede caminar; el botón de hablar se ilumina junto a alguien */
  setInterval(function () {
    var hud = document.getElementById('hud'), jugando = hud && !hud.classList.contains('oculto');
    var ver = jugando && !Motor.estaBloqueado();
    caja.style.display = ver ? '' : 'none';
    bHablar.classList.toggle('cerca', ver && Motor.hayCerca());
    if (!ver && id !== null) { id = null; base.classList.remove('on'); knob.style.transform = ''; Motor.tactil(0, 0, corre); }
  }, 120);

  /* aviso para girar el móvil */
  var av = el('div', 'tac-girar'); av.innerHTML = '<div>📱↻<br><b>Gira el móvil</b><br>Se juega mejor en horizontal</div><button class="btn">Entendido</button>';
  document.body.appendChild(av);
  av.querySelector('button').onclick = function () { av.dataset.ok = 1; av.style.display = 'none'; };

  /* evita el zoom por doble toque y el menú contextual al mantener pulsado */
  document.addEventListener('contextmenu', function (e) { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); });
  var ultimo = 0; document.addEventListener('touchend', function (e) { var n = Date.now(); if (n - ultimo < 320 && !/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); ultimo = n; }, { passive: false });

  /* app instalable y funcionamiento sin conexión */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {});
})();
