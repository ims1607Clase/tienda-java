/* ============================================================
   ENTRENAMIENTO
   Repaso espaciado, misión diaria con racha, modo examen, retos de lógica (sin Java),
   depurador paso a paso y panel de progreso.
   ============================================================ */
(function (root) {
  'use strict';
  var P = Retos.panel, el = P.el, esc = P.esc, boton = Retos.boton, estructura = Retos.estructura, mezclar = Retos.mezclar;
  var cfg = { salir: function () {}, hud: function () {} }, reloj = null, auto = null;

  function limpiar() { clearInterval(reloj); clearInterval(auto); reloj = auto = null; }
  function nivelesDe(u) { return NIVELES.filter(function (n) { return n.unidad === u; }); }
  function nivelPorId(id) { return NIVELES.filter(function (n) { return n.id === id; })[0]; }
  function salirTodo() { limpiar(); Retos.cerrar(); cfg.salir(); }
  function unidadMax() { var S = Estado.get(), m = 0; Object.keys(S.hechos).forEach(function (k) { var n = nivelPorId(k); if (n && n.unidad > m) m = n.unidad; }); return Math.min(8, Math.max(1, m + 1)); }

  /* ---------- Banco de retos de lógica (sin Java) ---------- */
  var LOGICA = [
    { p: 'int a = 7 / 2;\nSystem.out.println(a);', o: ['3.5', '3', '4', '3.0'], c: 1, e: 'Si los dos números son int, la división es entera: se pierde la parte decimal. 7 / 2 = 3.' },
    { p: 'int r = 17 % 5;\nSystem.out.println(r);', o: ['3', '2', '12', '0'], c: 1, e: '% es el resto de la división. 17 entre 5 da 3 y sobran 2.' },
    { q: 'Un cine deja entrar a quien tiene 18 años o más. ¿Qué condición es la correcta?', o: ['edad > 18', 'edad >= 18', 'edad < 18', 'edad == 18'], c: 1, e: 'Caso límite: con 18 años SÍ se entra, así que hace falta >=. Con > se quedaría fuera.' },
    { p: 'for (int i = 0; i < 5; i++) {\n    System.out.println("Hola");\n}', q: '¿Cuántas veces se imprime «Hola»?', o: ['4', '5', '6', 'Infinitas'], c: 1, e: 'i toma los valores 0, 1, 2, 3 y 4: son 5 vueltas. Cuando i vale 5 la condición i < 5 ya es falsa.' },
    { p: 'for (int i = 1; i <= 5; i++) {\n    System.out.println("Hola");\n}', q: '¿Cuántas veces se imprime «Hola»?', o: ['4', '5', '6', '1'], c: 1, e: 'i va de 1 a 5, ambos incluidos (<=): 5 vueltas.' },
    { p: 'int x = 10;\nx = x + 5;\nx -= 3;\nSystem.out.println(x);', o: ['15', '12', '18', '10'], c: 1, e: 'Primero x pasa a 15 y luego x -= 3 es x = x - 3, así que queda en 12.' },
    { p: 'boolean b = (3 > 2) && (5 < 4);\nSystem.out.println(b);', o: ['true', 'false', '1', 'Error'], c: 1, e: 'Con && hacen falta las dos condiciones. (5 < 4) es falsa, así que todo es false.' },
    { q: 'Quieres comprobar que x está entre 10 y 20, ambos incluidos. ¿Qué condición usas?', o: ['x >= 10 || x <= 20', 'x >= 10 && x <= 20', 'x > 10 && x < 20', 'x >= 10 & x <= 20 ||'], c: 1, e: 'Tienen que cumplirse las dos a la vez (&&) y los extremos entran, así que se usa >= y <=. Con || casi cualquier número valdría.' },
    { p: 'int n = 50;\nif (n > 0) {\n    System.out.println("positivo");\n} else if (n > 10) {\n    System.out.println("grande");\n} else {\n    System.out.println("negativo");\n}', q: '¿Qué imprime?', o: ['positivo', 'grande', 'negativo', 'positivo y grande'], c: 0, e: 'Se ejecuta solo el primer bloque cuya condición sea verdadera. n > 0 ya lo es, así que los else if no se miran.' },
    { p: 'int i = 1;\nwhile (i < 4) {\n    System.out.print(i);\n    i++;\n}', q: '¿Qué imprime?', o: ['123', '1234', '234', '12'], c: 0, e: 'Se imprime i mientras i < 4: 1, 2 y 3. Cuando i vale 4 la condición es falsa y el bucle termina.' },
    { p: 'int suma = 0;\nfor (int i = 1; i <= 4; i++) {\n    suma += i;\n}\nSystem.out.println(suma);', o: ['4', '10', '6', '24'], c: 1, e: 'Es un acumulador: 1 + 2 + 3 + 4 = 10.' },
    { p: 'int i = 0;\nwhile (i < 3) {\n    System.out.println(i);\n}', q: '¿Qué ocurre al ejecutarlo?', o: ['Imprime 0 1 2', 'Imprime 0 infinitas veces', 'No compila', 'No imprime nada'], c: 1, e: 'Falta i++ dentro del bucle: i nunca cambia, la condición siempre es verdadera y el bucle no termina. Es un bucle infinito.' },
    { p: 'for (int i = 1; i <= 10; i++) {\n    if (i == 4) {\n        break;\n    }\n    System.out.print(i + " ");\n}', q: '¿Qué imprime?', o: ['1 2 3 ', '1 2 3 4 ', '1 2 3 5 6 7 8 9 10 ', '4 '], c: 0, e: 'break sale del bucle por completo cuando i vale 4, antes de imprimirlo.' },
    { p: 'for (int i = 1; i <= 5; i++) {\n    if (i == 3) {\n        continue;\n    }\n    System.out.print(i + " ");\n}', q: '¿Qué imprime?', o: ['1 2 ', '1 2 4 5 ', '1 2 3 4 5 ', '3 '], c: 1, e: 'continue salta el resto de esa vuelta (no imprime el 3) y sigue con la siguiente.' },
    { p: 'double d = 9 / 2;\nSystem.out.println(d);', o: ['4.5', '4.0', '4', '5.0'], c: 1, e: '9 / 2 son dos int: da 4 (división entera) y después ese 4 se guarda como double: 4.0.' },
    { p: 'double d = (double) 9 / 2;\nSystem.out.println(d);', o: ['4.5', '4.0', '4', '5.0'], c: 0, e: 'El casting (double) convierte primero el 9 a 9.0, así que la división ya es con decimales: 4.5.' },
    { p: 'int n = 5;\nn++;\n++n;\nSystem.out.println(n);', o: ['5', '6', '7', '8'], c: 2, e: 'n++ y ++n suman 1 cada una: 5 → 6 → 7.' },
    { p: 'switch (2) {\n    case 1: System.out.print("a");\n    case 2: System.out.print("b");\n    case 3: System.out.print("c"); break;\n    default: System.out.print("d");\n}', q: '¿Qué imprime?', o: ['b', 'bc', 'bcd', 'abc'], c: 1, e: 'Entra en case 2 y, como no hay break, sigue ejecutando el case 3 hasta encontrar el break: «bc».' },
    { q: '¿Qué condición dice si el número n es par?', o: ['n / 2 == 0', 'n % 2 == 0', 'n % 2 == 1', 'n * 2 == 0'], c: 1, e: 'Un número es par si al dividirlo entre 2 el resto es 0: n % 2 == 0.' },
    { p: 'int x = 2;\nx = x * 3;\nSystem.out.println(x + 1);', o: ['3', '7', '6', '9'], c: 1, e: 'x pasa a valer 6, y se imprime x + 1 = 7 (x sigue valiendo 6).' },
    { p: 'int a = 3, b = 5;\nint t = a;\na = b;\nb = t;\nSystem.out.println(a + " " + b);', q: '¿Qué imprime?', o: ['3 5', '5 3', '5 5', '3 3'], c: 1, e: 'Es el intercambio con una variable auxiliar: t guarda el 3, a toma el 5 y b toma el 3.' }
  ];
  function itemLogica(r) { var q = r ? LOGICA[Math.floor(r() * LOGICA.length)] : mezclar(LOGICA)[0]; return { tipo: 'logica', q: q, nivel: { id: 'u0-logica', titulo: 'Lógica' } }; }
  function montarLogica(est, item, opts, cb) {
    est.cuerpo.innerHTML = ''; est.pie.innerHTML = '';
    var q = item.q, c = el('div');
    c.appendChild(el('div', 'titulo-q', '🧩 Reto de lógica'));
    if (q.q) c.appendChild(el('div', 'sub-q', esc(q.q)));
    if (q.p) { var cod = el('div', 'codigo'); q.p.split('\n').forEach(function (l, i) { var f = el('div', 'l'); f.innerHTML = '<i>' + (i + 1) + '</i><span>' + esc(l) + '</span>'; cod.appendChild(f); }); c.appendChild(cod); if (!q.q) c.appendChild(el('div', 'sub-q', '¿Qué imprime?')); }
    var o = el('div', 'opciones'), hecho = false;
    q.o.forEach(function (t, i) {
      var b = el('button', 'opcion'); b.textContent = t;
      b.onclick = function () {
        if (hecho) return;
        var ok = i === q.c; hecho = true; b.classList.add(ok ? 'ok' : 'mal'); o.children[q.c].classList.add('ok');
        Audio2.sfx(ok ? 'ok' : 'mal');
        if (ok) { Estado.get().logica++; Estado.metaSuma(1); } Estado.guardar();
        Retos.mensaje(est.pie, (ok ? '¡Correcto! ' : 'No era esa. ') + q.e, ok ? 'ok' : 'mal');
        est.pie.appendChild(boton('Siguiente ▶', ok ? 'ok' : '', function () { cb(ok, 0); }));
      };
      o.appendChild(b);
    });
    c.appendChild(o); est.cuerpo.appendChild(c);
  }

  /* ---------- Sesión de ejercicios ---------- */
  /* cfg: { titulo, items, unico, segundos, fin(resumen) } */
  function sesion(c) {
    limpiar();
    var i = 0, bien = 0, malos = [], restante = c.segundos || 0, terminado = false;
    function fin(motivo) {
      if (terminado) return; terminado = true; limpiar();
      c.fin({ bien: bien, total: c.items.length, malos: malos, motivo: motivo });
    }
    function pinta() {
      if (i >= c.items.length) return fin();
      var it = c.items[i], est = estructura(c.titulo + ' · ' + (i + 1) + '/' + c.items.length, null);
      var x = boton('✕ Salir', '', function () { limpiar(); (c.volver || hub)(); }); x.style.padding = '4px 12px'; est.cab.appendChild(x);
      if (c.segundos) { var t = el('span', 'tiempo'); t.style.cssText = 'font-weight:700;font-size:18px;color:#ffd43b'; est.cab.insertBefore(t, x); var upd = function () { t.textContent = '⏱ ' + Math.floor(restante / 60) + ':' + ('0' + (restante % 60)).slice(-2); }; upd(); clearInterval(reloj); reloj = setInterval(function () { restante--; upd(); if (restante <= 0) fin('tiempo'); }, 1000); }
      var after = function (ok) { if (ok) bien++; else malos.push(it); i++; pinta(); };
      if (it.tipo === 'logica') montarLogica(est, it, {}, after);
      else Retos.montarMini(est, it, { unico: !!c.unico, fallos: 0 }, function (ok, fallos) { after(ok && (c.unico || !fallos)); });
    }
    pinta();
  }
  function itemsDeNivel(n) { return Retos.opcionesMini(n); }
  function finPantalla(titulo, linea, xp, mon, extra, volver, txtVolver, extraBtn) {
    var sub = Estado.dar(xp, mon); Estado.guardar(); cfg.hud();
    var est = estructura(titulo, null);
    var r = el('div', 'recompensa'); r.appendChild(el('div', 'titulo-q', linea));
    var bo = el('div', 'botin'); bo.innerHTML = '<span>+' + xp + ' XP</span><span>+' + mon + ' 🪙</span>'; r.appendChild(bo);
    if (sub) r.appendChild(el('div', 'titulo-q', '⭐ ¡Subes al nivel ' + sub + '!'));
    if (extra) { var e = el('div', 'sub-q'); e.innerHTML = extra; r.appendChild(e); }
    est.cuerpo.appendChild(r); if (extraBtn) est.pie.appendChild(boton(extraBtn.txt, '', extraBtn.fn)); est.pie.appendChild(boton(txtVolver || 'Volver', 'oro', volver));
    Audio2.sfx(sub ? 'nivel' : 'victoria');
  }

  /* ---------- 1. Repaso espaciado ---------- */
  function repaso() {
    var S = Estado.get(), pend = Estado.pendientesRepaso().sort(function (a, b) { return (S.fallos[b] || 0) - (S.fallos[a] || 0) || Estado.caja(a) - Estado.caja(b); });
    var ids = pend.slice(0, 8), tope = unidadMax();
    var otros = mezclar(NIVELES.filter(function (n) { return n.unidad <= tope && ids.indexOf(n.id) < 0 && S.hechos[n.id]; }).map(function (n) { return n.id; }));
    var extra = mezclar(NIVELES.filter(function (n) { return n.unidad <= tope && ids.indexOf(n.id) < 0 && otros.indexOf(n.id) < 0; }).map(function (n) { return n.id; }));
    ids = ids.concat(otros).concat(extra).slice(0, 8);
    var items = [];
    ids.forEach(function (id) { var o = mezclar(itemsDeNivel(nivelPorId(id)))[0]; if (o) items.push(o); });
    items = mezclar(items);
    if (!items.length) return hub();
    sesion({ titulo: '🔁 Repaso', items: items, fin: function (r) {
      Estado.cuenta('repasos', r.bien); if (window.Portal) Portal.revisarColeccion();
      var nuevos = Estado.pendientesRepaso().length;
      finPantalla('🔁 Repaso', r.bien + ' de ' + r.total + ' a la primera', r.bien * 4 + 6, r.bien, nuevos ? 'Aún te tocan <b>' + nuevos + '</b> temas. Cada acierto retrasa el siguiente repaso de ese tema (1, 2, 4, 8, 16 días) y cada fallo lo trae de vuelta hoy.' : '¡Por hoy no te toca repasar nada! Los temas volverán cuando toque.', hub);
    } });
  }

  /* ---------- 2. Misión diaria con racha ---------- */
  function diaria() {
    var r = Sprites.azar(Sprites.hash(Estado.hoy())), tope = unidadMax();
    var niv = NIVELES.filter(function (n) { return n.unidad <= tope; });
    niv = niv.map(function (n) { return [r(), n]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (p) { return p[1]; });
    var items = [];
    for (var k = 0; k < niv.length && items.length < 3; k++) { var o = itemsDeNivel(niv[k]); if (o.length) items.push(o[Math.floor(r() * o.length)]); }
    items.push(itemLogica(r));
    var yaHecha = Estado.get().diaria === Estado.hoy();
    sesion({ titulo: '📅 Misión diaria', items: items, fin: function (res) {
      if (yaHecha) return finPantalla('📅 Misión diaria', 'Ya la habías completado hoy: ' + res.bien + ' de ' + res.total, 0, 0, 'Vuelve mañana para mantener la racha.', hub);
      Estado.completarDiaria();
      var rc = Estado.racha();
      var hito = { 3: [20, 0], 7: [50, 1], 14: [100, 1], 30: [250, 2] }[rc], extra = 'Cada día seguido aumenta el premio (hasta 7 días).';
      if (hito) { var S2 = Estado.get(); S2.inv.pocion += hito[1]; extra = '🎁 <b>¡Hito de ' + rc + ' días seguidos!</b> +' + hito[0] + ' 🪙' + (hito[1] ? ' y +' + hito[1] + ' 🧪' : '') + '<br>' + extra; Estado.dar(0, hito[0]); }
      Estado.revisarLogros();
      finPantalla('📅 Misión diaria', '¡Misión diaria completada! 🔥 Racha: ' + rc + (rc === 1 ? ' día' : ' días'), 30 + res.bien * 5, 12 + Math.min(rc, 14) * 2, extra, hub);
    } });
  }

  /* ---------- 3. Modo examen ---------- */
  function examenElegir() {
    limpiar(); var est = estructura('📝 Modo examen', null), S = Estado.get();
    est.cuerpo.appendChild(el('div', 'sub-q', '10 preguntas mezcladas de una unidad, 15 minutos y un solo intento por pregunta. Al final recibes tu nota y qué repasar.'));
    var g = el('div', 'rejilla');
    var fin = el('div', 'item practica', '<b>🎓 Examen final</b><small>20 preguntas de todas las unidades que has desbloqueado · 30 minutos<br>Mejor nota: ' + (S.examenes[0] !== undefined ? S.examenes[0] : '—') + '</small>');
    fin.onclick = function () { examen(0); }; g.appendChild(fin);
    for (var u = 1; u <= 8; u++) (function (u) {
      var mejor = S.examenes[u], it = el('div', 'item practica', '<b>' + u + '. ' + esc(Mundos.REGIONES[u].nombre) + '</b><small>' + esc(Mundos.REGIONES[u].tema) + '<br>Mejor nota: ' + (mejor !== undefined ? mejor : '—') + '</small>');
      it.onclick = function () { examen(u); }; g.appendChild(it);
    })(u);
    est.cuerpo.appendChild(g); est.pie.appendChild(boton('Volver', 'oro', hub));
  }
  function examen(u) {
    var pool = [], total = u ? 10 : 20, tope2 = unidadMax();
    mezclar(u ? nivelesDe(u) : NIVELES.filter(function (n) { return n.unidad <= tope2; })).forEach(function (n) { var o = itemsDeNivel(n); if (o.length) pool.push(mezclar(o)); });
    var items = [], k = 0;
    while (items.length < total && pool.length) { var l = pool[k % pool.length]; var it = l.shift(); if (it) items.push(it); if (!l.length) { pool.splice(k % pool.length, 1); continue; } k++; }
    items = mezclar(items);
    var nom = u ? 'Unidad ' + u : 'final';
    sesion({ titulo: '📝 Examen · ' + nom, items: items, unico: true, segundos: u ? 900 : 1800, fin: function (r) {
      var nota = Math.round(r.bien / r.total * 100) / 10, S = Estado.get();
      if (S.examenes[u] === undefined || nota > S.examenes[u]) S.examenes[u] = nota;
      Estado.revisarLogros();
      var rep = {};
      r.malos.forEach(function (m) { rep[m.nivel.id] = m.nivel.titulo; });
      var lista = Object.keys(rep).map(function (k) { return '• ' + esc(rep[k]); }).join('<br>');
      finPantalla('📝 Examen · ' + nom, 'Nota: ' + nota + ' / 10 (' + r.bien + ' de ' + r.total + ')' + (r.motivo === 'tiempo' ? ' · se acabó el tiempo' : ''), r.bien * 6 + (nota >= 5 ? 25 : 0), r.bien * 2, lista ? '<b>Repasa estos temas:</b><br>' + lista : '¡Sin ningún fallo! Estás listo para el examen de verdad.', examenElegir, 'Otro examen', r.malos.length ? { txt: '🔁 Repasar lo que fallé', fn: function () { repasarFallos(r.malos); } } : null);
    } });
  }


  /* ---------- Reto de amigos: mismo código = mismas preguntas; se compara nota y tiempo ---------- */
  function codigoNuevo(u) { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', c = u; for (var i = 0; i < 4; i++) c += a[Math.floor(Math.random() * a.length)]; return c; }
  function amigos() {
    limpiar(); var est = estructura('⚔ Reto de amigos', null), S = Estado.get();
    est.cuerpo.appendChild(el('div', 'sub-q', 'Todos los que usen el <b>mismo código</b> reciben las mismas 8 preguntas. Cuando acabes, copia tu resultado y pásaselo a tus amigos para ver quién acierta más (y quién es más rápido).'));
    var caja = el('div', 'cl-caja'); caja.appendChild(el('div', 'sub-q', '<b>Crear un reto</b>: elige la unidad.'));
    var g = el('div', 'rejilla');
    for (var u = 1; u <= 8; u++) (function (u) {
      var it = el('div', 'item practica', '<b>' + u + '. ' + esc(Mundos.REGIONES[u].nombre) + '</b><small>' + esc(Mundos.REGIONES[u].tema) + '</small>');
      it.onclick = function () { Audio2.sfx('clic'); retoAmigos(codigoNuevo(u)); }; g.appendChild(it);
    })(u);
    caja.appendChild(g); est.cuerpo.appendChild(caja);
    var caja2 = el('div', 'cl-caja'); caja2.appendChild(el('div', 'sub-q', '<b>Unirme a un reto</b>: escribe el código que te ha pasado tu amigo (5 caracteres, p. ej. <b>3KQZM</b>).'));
    var inp = el('input'); inp.type = 'text'; inp.maxLength = 5; inp.placeholder = '3KQZM'; inp.style.cssText = 'width:100%;font-size:22px;letter-spacing:3px;text-transform:uppercase';
    ['keydown', 'keyup'].forEach(function (ev) { inp.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    var msg = el('div', 'cl-msg mal'); msg.style.display = 'none';
    function unirme() { var c = inp.value.trim().toUpperCase(); if (!/^[1-8][A-Z0-9]{4}$/.test(c)) { msg.textContent = 'El código son 5 caracteres: un número del 1 al 8 y 4 letras o números.'; msg.style.display = ''; return; } retoAmigos(c); }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') unirme(); });
    caja2.appendChild(inp); caja2.appendChild(msg); est.cuerpo.appendChild(caja2);
    var rs = S.retosAmigos || {}, ks = Object.keys(rs);
    if (ks.length) est.cuerpo.appendChild(el('div', 'sub-q', '<b>Tus retos:</b> ' + ks.slice(-6).reverse().map(function (k) { return k + ' → ' + rs[k].b + '/' + rs[k].t + ' en ' + tiempoTxt(rs[k].s); }).join(' · ')));
    est.pie.appendChild(boton('Unirme', 'oro', unirme)); est.pie.appendChild(boton('Volver', '', hub));
  }
  function tiempoTxt(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function retoAmigos(cod) {
    var u = +cod[0], r = Sprites.azar(Sprites.hash('amigos-' + cod)), niv = nivelesDe(u);
    niv = niv.map(function (n) { return [r(), n]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (p) { return p[1]; });
    var items = [];
    for (var k = 0; k < niv.length && items.length < 8; k++) { var o = itemsDeNivel(niv[k]); if (o.length) items.push(o[Math.floor(r() * o.length)]); }
    if (!items.length) return amigos();
    var t0 = Date.now();
    sesion({ titulo: '⚔ Reto ' + cod, items: items, unico: true, volver: amigos, fin: function (res) {
      var S = Estado.get(), seg = Math.round((Date.now() - t0) / 1000), prim = !(S.retosAmigos && S.retosAmigos[cod]);
      S.retosAmigos = S.retosAmigos || {}; var ant = S.retosAmigos[cod];
      if (!ant || res.bien > ant.b || (res.bien === ant.b && seg < ant.s)) S.retosAmigos[cod] = { b: res.bien, t: res.total, s: seg };
      var txt = '⚔ Reto ' + cod + ' de Reino del Código: ' + res.bien + '/' + res.total + ' en ' + tiempoTxt(seg) + ' — ' + S.nombre + '. ¿Me superas? Entrenamiento › Reto de amigos › código ' + cod;
      var copiar = { txt: '📋 Copiar resultado', fn: function () { try { navigator.clipboard.writeText(txt); Audio2.sfx('ok'); } catch (e) {} } };
      finPantalla('⚔ Reto ' + cod, res.bien + ' de ' + res.total + ' aciertos en ' + tiempoTxt(seg), prim ? res.bien * 4 : 0, prim ? res.bien : 0,
        (prim ? 'Premio de la primera vez con este código.<br>' : 'Este código ya lo habías jugado: no da premio, pero cuenta tu mejor marca.<br>') + '<br><i style="opacity:.85">' + esc(txt) + '</i>', amigos, 'Más retos', copiar);
    } });
  }

  function repasarFallos(malos) {
    var items = malos.map(function (m) {
      if (m.tipo === 'logica') return m;
      var o = itemsDeNivel(m.nivel), igual = o.filter(function (x) { return x.tipo === m.tipo; })[0];
      return igual || o[0] || m;
    });
    sesion({ titulo: '🔁 Repaso de fallos', items: mezclar(items), fin: function (r) {
      finPantalla('🔁 Repaso de fallos', r.bien + ' de ' + r.total + ' a la primera', r.bien * 4, r.bien, r.bien === r.total ? '¡Los fallos de antes ya están dominados!' : 'Vuelve a intentarlo: cada vuelta ves una versión distinta del ejercicio.', examenElegir, 'Volver a exámenes');
    } });
  }

  /* ---------- 4. Retos de lógica ---------- */
  function logica() {
    var items = mezclar(LOGICA).slice(0, 8).map(function (q) { return { tipo: 'logica', q: q, nivel: { id: 'u0-logica', titulo: 'Lógica' } }; });
    sesion({ titulo: '🧩 Lógica sin código', items: items, fin: function (r) {
      finPantalla('🧩 Lógica sin código', r.bien + ' de ' + r.total + ' aciertos', r.bien * 3, r.bien, 'Estos ejercicios entrenan a «ser el ordenador»: seguir el programa a mano, sin escribirlo.', hub);
    } });
  }

  /* ---------- 5. Depurador paso a paso ---------- */
  var EJEMPLO = 'public class Main {\n    public static void main(String[] args) {\n        int suma = 0;\n        for (int i = 1; i <= 4; i++) {\n            if (i % 2 == 0) {\n                suma += i;\n            }\n        }\n        System.out.println("Suma de pares: " + suma);\n    }\n}\n';
  function depurador(codigoInicial, entradaInicial, unidad) {
    limpiar(); var est = estructura('🐞 Depurador paso a paso', null);
    var cuerpo = el('div'); cuerpo.style.cssText = 'display:grid;grid-template-columns:1.3fr 1fr;gap:16px;height:100%';
    var izq = el('div'), der = el('div'); der.style.cssText = 'display:flex;flex-direction:column;gap:10px';
    var sel = el('select'); sel.style.cssText = 'font:inherit;background:#2f2560;color:#fff;border:2px solid #4a3d99;border-radius:8px;padding:4px 8px;margin-bottom:8px;max-width:100%';
    sel.appendChild(new Option('— Cargar un ejemplo de los apuntes —', ''));
    NIVELES.forEach(function (n) { sel.appendChild(new Option(n.unidad + '. ' + n.titulo, n.id)); });
    var ta = el('textarea'); ta.spellcheck = false; ta.value = codigoInicial || EJEMPLO;
    ta.style.cssText = 'width:100%;height:380px;resize:none;background:#120c28;color:#e5deff;border:2px solid #4a3d99;border-radius:10px;padding:12px;font-size:14.5px;line-height:1.5;outline:none;white-space:pre;tab-size:4;font-family:JetBrains Mono,monospace';
    ta.addEventListener('keydown', function (e) { e.stopPropagation(); }); ta.addEventListener('keyup', function (e) { e.stopPropagation(); });
    var ent = el('textarea'); ent.placeholder = 'Entrada del teclado (una por línea), si el programa usa Scanner'; ent.value = entradaInicial || '';
    ent.style.cssText = 'width:100%;height:48px;resize:none;margin-top:8px;background:#120c28;color:#fff;border:2px solid #4a3d99;border-radius:8px;padding:6px 10px;font-size:13px';
    ent.addEventListener('keydown', function (e) { e.stopPropagation(); }); ent.addEventListener('keyup', function (e) { e.stopPropagation(); });
    sel.onchange = function () { var n = nivelPorId(sel.value); if (n) { ta.value = n.solucion; ent.value = n.casos[0].entrada || ''; } };
    izq.appendChild(sel); izq.appendChild(ta); izq.appendChild(ent);
    der.appendChild(el('div', 'mision', '<b class="t">¿Para qué sirve?</b>Ejecuta el programa <b>instrucción a instrucción</b> y te enseña cómo cambian las variables. Es la mejor forma de entender bucles y condiciones. Pulsa «Depurar» para empezar.'));
    cuerpo.appendChild(izq); cuerpo.appendChild(der); est.cuerpo.appendChild(cuerpo);
    est.pie.appendChild(boton('Volver', '', hub));
    est.pie.appendChild(boton('🐞 Depurar', 'oro', function () {
      var t = Evaluador.trazar(ta.value, ent.value);
      if (!t.pasos.length) { Retos.mensaje(est.pie, t.error ? t.error.split('\n')[0] : 'No hay nada que ejecutar.', 'mal'); return; }
      var S = Estado.get(); S.depurados++; Estado.revisarLogros(); Estado.guardar(); cfg.hud();
      traza(ta.value, ent.value, t);
    }));
  }
  function traza(codigo, entrada, t) {
    var est = estructura('🐞 Depurador paso a paso', null), pasos = t.pasos.slice(); pasos.push({ line: 0, vars: pasos[pasos.length - 1].vars, out: t.salida, fin: true });
    var k = 0, lineas = codigo.replace(/\n$/, '').split('\n');
    var g = el('div'); g.style.cssText = 'display:grid;grid-template-columns:1.3fr 1fr;gap:16px';
    var cod = el('div', 'codigo'); var filas = lineas.map(function (l, i) { var f = el('div', 'l'); f.innerHTML = '<i>' + (i + 1) + '</i><span>' + esc(l) + '</span>'; cod.appendChild(f); return f; });
    var der = el('div'); der.style.cssText = 'display:flex;flex-direction:column;gap:10px';
    var info = el('div', 'mision'), vars = el('div', 'apunte'), sal = el('div', 'salida mono');
    vars.style.cssText = 'margin:0;padding:10px 14px;font-size:15px';
    der.appendChild(info); der.appendChild(vars); der.appendChild(el('div', 'sub-q', 'Salida hasta ahora:')); der.appendChild(sal);
    if (t.error) der.appendChild(el('div', 'pista', '⚠ ' + esc(t.error).replace(/\n/g, '<br>')));
    if (t.truncado) der.appendChild(el('div', 'sub-q', 'Se muestran solo los primeros 600 pasos.'));
    g.appendChild(cod); g.appendChild(der); est.cuerpo.appendChild(g);
    var rango = el('input'); rango.type = 'range'; rango.min = 0; rango.max = pasos.length - 1; rango.value = 0; rango.style.cssText = 'flex:1;min-width:120px';
    function pinta() {
      var p = pasos[k]; filas.forEach(function (f, i) { f.style.background = p.line === i + 1 ? 'rgba(255,212,59,.28)' : ''; f.style.outline = p.line === i + 1 ? '1px solid #ffd43b' : ''; });
      if (p.line) { var ya = filas[p.line - 1]; ya.scrollIntoView({ block: 'nearest' }); }
      info.innerHTML = '<b class="t">Paso ' + (k + 1) + ' de ' + pasos.length + '</b>' + (p.fin ? 'El programa ha terminado.' : 'A punto de ejecutar la línea <b>' + p.line + '</b>:<br><code>' + esc((lineas[p.line - 1] || '').trim()) + '</code>');
      vars.innerHTML = '<h4 style="margin:0 0 6px">Variables</h4>' + (p.vars.length ? '<table style="width:100%;border-collapse:collapse">' + p.vars.map(function (v) { var ant = k > 0 ? pasos[k - 1].vars.filter(function (x) { return x.n === v.n; })[0] : null, cambia = !ant || ant.v !== v.v; return '<tr><td style="padding:2px 6px;color:#b9b0e6">' + esc(v.t) + '</td><td style="padding:2px 6px"><code>' + esc(v.n) + '</code></td><td style="padding:2px 6px;font-family:JetBrains Mono,monospace;' + (cambia ? 'color:#ffd43b;font-weight:700' : '') + '">' + esc(v.v) + '</td></tr>'; }).join('') + '</table>' : '<small>Aún no hay variables.</small>');
      sal.textContent = p.out || ' '; rango.value = k;
    }
    function ir(n) { k = Math.max(0, Math.min(pasos.length - 1, n)); pinta(); }
    rango.oninput = function () { ir(+rango.value); };
    est.pie.appendChild(boton('✎ Editar código', '', function () { depurador(codigo, entrada); }));
    est.pie.appendChild(rango);
    est.pie.appendChild(boton('⏮', '', function () { ir(0); }));
    est.pie.appendChild(boton('◀', '', function () { ir(k - 1); }));
    var bp = boton('▶ Auto', '', function () { if (auto) { clearInterval(auto); auto = null; bp.textContent = '▶ Auto'; } else { bp.textContent = '⏸ Pausa'; auto = setInterval(function () { if (k >= pasos.length - 1) { clearInterval(auto); auto = null; bp.textContent = '▶ Auto'; return; } ir(k + 1); }, 650); } });
    est.pie.appendChild(bp);
    est.pie.appendChild(boton('Siguiente paso ▶', 'oro', function () { ir(k + 1); }));
    est.pie.appendChild(boton('⏭', '', function () { ir(pasos.length - 1); }));
    pinta();
  }

  /* ---------- 6. Mi progreso ---------- */
  function progreso() {
    limpiar(); var est = estructura('📊 Mi progreso', null), S = Estado.get(), nx = Estado.nivelXP(S.xp);
    est.cuerpo.appendChild(el('div', 'mision', '<b class="t">' + esc(S.nombre) + ' · Nivel ' + nx.nivel + '</b>' + Estado.contarHechos() + ' / ' + NIVELES.length + ' misiones · ' + Estado.contarJefes() + ' / 8 jefes · 🔥 racha ' + Estado.racha() + ' · ' + Estado.pendientesRepaso().length + ' temas por repasar'));
    var tabla = el('div'); tabla.style.marginTop = '14px'; var flojas = [], fuertes = [];
    for (var u = 1; u <= 8; u++) {
      var tot = nivelesDe(u).length, hechos = nivelesDe(u).filter(function (n) { return S.hechos[n.id]; }).length, st = S.stats[u] || { ok: 0, mal: 0 }, n = st.ok + st.mal, acc = n ? Math.round(st.ok / n * 100) : null;
      if (acc !== null && n >= 6) (acc >= 80 ? fuertes : acc < 60 ? flojas : []).push(u);
      var fila = el('div', 'ajuste'); fila.innerHTML = '<label style="width:230px">' + u + '. ' + esc(Mundos.REGIONES[u].nombre) + (S.jefes[u] ? ' 🏆' : '') + '</label><div class="barra" style="flex:1;width:auto"><div style="width:' + hechos / tot * 100 + '%"></div></div><span style="width:70px">' + hechos + '/' + tot + '</span><span style="width:130px;color:' + (acc === null ? '#b9b0e6' : acc >= 80 ? '#51cf66' : acc < 60 ? '#ff8787' : '#ffd43b') + '">' + (acc === null ? 'sin datos' : 'acierto ' + acc + '%') + '</span>';
      tabla.appendChild(fila);
    }
    est.cuerpo.appendChild(tabla);
    var rec = flojas.length ? 'Tu punto flojo ahora mismo: <b>' + flojas.map(function (u) { return u + '. ' + Mundos.REGIONES[u].tema; }).join(', ') + '</b>. Dedícale un repaso o una práctica guiada.' : Estado.pendientesRepaso().length ? 'Haz un <b>repaso</b>: tienes temas con fallos pendientes.' : (function () { var s = NIVELES.filter(function (n) { return !S.hechos[n.id]; })[0]; return s ? 'Sigue con <b>' + esc(s.titulo) + '</b> (unidad ' + s.unidad + ').' : '¡Has completado todo! Prueba los exámenes.'; })();
    est.cuerpo.appendChild(el('div', 'mision', '<b class="t">💡 Recomendación</b>' + rec + (fuertes.length ? '<br>Vas fuerte en: ' + fuertes.map(function (u) { return Mundos.REGIONES[u].tema; }).join(', ') + '.' : '')));
    var pend = Estado.pendientesRepaso().sort(function (a, b) { return S.fallos[b] - S.fallos[a]; }).slice(0, 6);
    if (pend.length) {
      est.cuerpo.appendChild(el('h4', '', 'Temas con más fallos'));
      var gr = el('div', 'rejilla');
      pend.forEach(function (id) { var n = nivelPorId(id), it = el('div', 'item practica', '<b>' + esc(n.titulo) + '</b><small>Unidad ' + n.unidad + ' · ' + S.fallos[id] + ' fallo(s)</small>'); it.onclick = function () { Retos.mision(n, { nombre: 'Maestra Main' }, function () { progreso(); }); }; gr.appendChild(it); });
      est.cuerpo.appendChild(gr);
    }
    est.pie.appendChild(boton('📔 Diario de misiones', '', diario));
    est.pie.appendChild(boton('Volver', 'oro', hub));
  }
  function diario() {
    limpiar(); var est = estructura('📔 Diario de misiones', null), S = Estado.get(), f = S.fechas || {}, grupos = {};
    Object.keys(S.hechos).forEach(function (id) { var d = f[id] || 'antes'; (grupos[d] = grupos[d] || []).push(id); });
    var fechas = Object.keys(grupos).sort().reverse();
    if (!fechas.length) est.cuerpo.appendChild(el('div', 'sub-q', 'Todavía no has completado ninguna misión. ¡Habla con los aldeanos con ❗!'));
    fechas.forEach(function (d) {
      est.cuerpo.appendChild(el('h4', '', d === 'antes' ? 'Antes de llevar el diario' : esc(d)));
      var g = el('div', 'rejilla');
      grupos[d].forEach(function (id) { var n = nivelPorId(id); if (n) g.appendChild(el('div', 'item hecha', '<b>' + '⭐'.repeat(S.hechos[id] || 1) + ' ' + esc(n.titulo) + '</b><small>Unidad ' + n.unidad + '</small>')); });
      est.cuerpo.appendChild(g);
    });
    est.pie.appendChild(boton('Volver', 'oro', progreso));
  }

  /* ---------- Menú de entrenamiento ---------- */
  function hub() {
    limpiar(); P.abrir();
    var est = estructura('🧠 Entrenamiento', null), S = Estado.get(), pend = Estado.pendientesRepaso().length, rc = Estado.racha(), hecha = S.diaria === Estado.hoy();
    est.cuerpo.appendChild(el('div', 'sub-q', 'Practica fuera de la aventura para entender mejor la lógica. Cada ejercicio que falles volverá a salir en el repaso.'));
    var g = el('div', 'rejilla'); g.style.gridTemplateColumns = 'repeat(auto-fill, minmax(330px, 1fr))';
    [
      ['🎮 Portal de minijuegos', 'Contrarreloj, historias con consecuencias, colección y más', function () { Portal.abrir(); }, true],
      ['📅 Misión diaria', (hecha ? '✓ Hecha hoy. ' : 'Un reto corto cada día. ') + '🔥 Racha: ' + rc + (rc === 1 ? ' día' : ' días'), diaria, !hecha],
      ['🔁 Repaso', pend ? 'Hoy te tocan ' + pend + ' temas (fallos y repasos vencidos)' : 'Nada pendiente: mezcla de temas ya vistos', repaso, pend > 0],
      ['📝 Modo examen', '10 preguntas, 15 minutos, nota sobre 10', examenElegir],
      ['⚔ Reto de amigos', 'Mismo código, mismas preguntas: compara nota y tiempo', amigos],
      ['🧩 Lógica sin código', 'Sigue el programa a mano: bucles, condiciones, operadores', logica],
      ['🐞 Depurador', 'Ejecuta paso a paso y mira cambiar las variables', function () { depurador(null, '', unidadMax()); }],
      ['📊 Mi progreso', 'Aciertos por unidad, puntos flojos y qué repasar', progreso]
    ].forEach(function (c) {
      var it = el('div', 'item practica' + (c[3] ? ' sig' : ''), '<b style="font-size:19px">' + c[0] + '</b><small style="font-size:14px">' + c[1] + '</small>');
      it.style.padding = '16px 18px'; it.onclick = function () { Audio2.sfx('clic'); c[2](); }; g.appendChild(it);
    });
    est.cuerpo.appendChild(g);
    est.pie.appendChild(boton('Cerrar', 'oro', salirTodo));
  }

  root.Entreno = { salirTodo: salirTodo, sesion: sesion, finPantalla: finPantalla, itemLogica: itemLogica, itemsDeNivel: itemsDeNivel, unidadMax: unidadMax, nivelPorId: nivelPorId, limpiar: limpiar, init: function (c) { cfg = Object.assign(cfg, c); }, hub: hub, diaria: diaria, repaso: repaso, depurador: depurador, progreso: progreso };
})(window);
