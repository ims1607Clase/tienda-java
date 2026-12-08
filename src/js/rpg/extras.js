/* ============================================================
   EXTRAS: tienda del mercader, clasificación entre compañeros (por tarjetas), copia de seguridad de la partida
   y novedades de cada versión.
   ============================================================ */
(function (root) {
  'use strict';
  var P = Retos.panel, el = P.el, esc = P.esc, boton = P.boton;
  var cfg = { hud: function () {}, cerrar: function () {} };
  /* Novedades por versión (la más nueva, primero). Para publicar una actualización: añade aquí una entrada nueva ARRIBA con
     el número siguiente y solo lo que cambia; cada jugador verá únicamente lo que no había visto. */
  var VERSIONES = [
    { v: '12', titulo: 'Primeros pasos y ranking semanal', items: [
      'Al empezar eliges tu nombre (sin palabras feas) y en el ranking cada nombre es único.',
      'Primeros pasos guiados: una lista corta en la barra superior con premio al completarla.',
      'Nuevo ranking «Esta semana»: cuenta la XP ganada y se reinicia cada lunes.',
      '6 logros nuevos y 3 títulos nuevos (Cerebrito, Imparable y Maestro del reino).',
      'Mi perfil: guarda o copia una imagen con tu personaje y tus estadísticas para enseñarla en Discord, y comparte tu perfil público con un enlace.',
      'Reto de amigos (Entrenamiento): con el mismo código todos reciben las mismas 8 preguntas; compara nota y tiempo.',
      'Eventos de temporada: cosméticos de Halloween (15 oct - 2 nov) y de verano (21 jun - 15 sep), además de los de Navidad.'
    ] },
    { v: '11', titulo: 'Navidad en Villa Main', items: [
      'Villa Main se llena de nieve: suelo nevado, estanque helado, copos que caen y árboles con nieve encima (hasta el 7 de enero).',
      'Árboles de Navidad con luces que parpadean en la plaza y en cada rincón, regalos y muñecos de nieve por el mapa.',
      'Papá Noel está en la plaza: háblale una vez al día para recibir un regalo. Con su primer regalo ganas el gorro de Papá Noel.',
      'Cosméticos navideños en el mercader (solo en Navidad): sombreros de reno, elfo y acebo, capas, mascotas (muñeco de nieve, reno y pingüino) y colores de nombre.',
      'Se ganan con los regalos de Papá Noel: el gorro (1 día), el título «Duende de Navidad» (5 días) y la capa de nieve (10 días).'
    ] },
    { v: '10', titulo: 'Portal de minijuegos', items: [
      'Villa Main ahora es mucho más grande: cada región tiene su propio rincón temático (prado, pinar, ciudad, torre, cantera, río, montañas y fortaleza) en vez de estar todos juntos.',
      '14 nuevos habitantes que no dan misiones: te dan consejos para aprender a programar y razonar con lógica (cada vez uno distinto).',
      'Nuevo Portal de práctica escondido en un claro de Villa Main: empieza dormido y se va iluminando (una runa por región completada, cambia de color y brilla más) a medida que avanzas en las lecciones.',
      'Dentro del portal: Contrarreloj, Predice la salida, Rellena huecos, Ordena el código y Caza-errores. También desde el menú de pausa.',
      'Historias con consecuencias: lee el código, decide y mira cómo tus fallos cambian el final. Con un final perfecto la historia te recordará.',
      'Meta diaria: completa 5 ejercicios al día para ganar premio; se ve en la barra superior.',
      '⏱ Contrarreloj de 60 segundos con bonus por tramos y premio doble la primera vez del día.',
      'Colección: capas, mascotas (robot, zorro), sombreros y títulos que se ganan jugando.',
      'Pistas escalonadas (idea, casi la solución, solución) y 🔁 repaso inteligente que te recuerda los temas que más fallas.'
    ] },
    { v: '9', titulo: 'Competición y dificultad', items: [
      'Ranking online renovado: clasifícate por nivel y XP, monedas, misiones, jefes, racha o logros, y mira en qué puesto estás.',
      'Dificultad progresiva: cuanto más nivel tienes, más preguntas de práctica, jefes con más vida y estrellas más exigentes (a cambio, más recompensa). Se puede quitar con el «Modo relajado» en Ajustes → Juego.',
      'Las novedades ahora solo muestran lo que ha cambiado en cada versión.'
    ] },
    { v: '8', titulo: 'Versiones anteriores', items: [
    'Apuntes con aspecto de web: índice, buscador, código coloreado y botones para practicar.',
    'Más variantes de ejercicios (no se repiten hasta verlas todas) y explicación después de cada respuesta.',
    'Mapas nuevos: Villa Main es una fortaleza y los personajes se pasean por ella.',
    '⌨ Editor de código con colores, números de línea, autocierre y atajos (escribe sout, for, if… y pulsa Tab).',
    'Mercader: gasta tus monedas en pociones, pergaminos y sombreros.',
    'Avisos de actualización dentro del juego (¡si lees esto, funciona!).',
    'Clasificación con tarjetas de compañeros, copia de seguridad de la partida, mando y pantalla completa (F11).',
    'Clasificación renovada con podio: las tarjetas y las copias de seguridad llevan sello y no se pueden editar.',
    'Menú de pausa nuevo con tu perfil y accesos en cuadrícula.',
    'Villa Main tiene calle de tiendas: los vendedores te saludan desde su puesto antes de abrir la tienda.',
    '⌨ Los diálogos se pasan también con E, Espacio o Enter. Y puedes salir de una misión a mitad con «✕ Salir».',
    'Menú principal rediseñado.',
    'Cofres escondidos en cada región: ábrelos una vez al día para ganar monedas y objetos.',
    'Los jefes ahora se burlan de ti y no te dejan pasar hasta que ayudes a todos los aldeanos de la región.',
    'Música nueva: cada región tiene su propia melodía, bajo y batería (originales, sin derechos de autor).',
    'Logros secretos: descúbrelos jugando.',
    'Encargos de los vendedores, vender y trocar objetos, capas, mascotas y colores de nombre.',
    'Ciclo día/noche con farolas encendidas, sonido ambiente por región y copias automáticas de la partida.',
    'Diario de misiones, premios por racha y ranking online opcional.',
    'Guardado en la nube con código para pasar tu partida de un dispositivo a otro.',
    'Comparte tu progreso con una imagen y reporta fallos desde Ajustes → Información.'
    ] }
  ];
  var VERSION_NOVEDADES = VERSIONES[0].v;
  var TIENDA = [
    { id: 'pocion', ico: '🧪', nombre: 'Poción de vida', desc: 'Un corazón extra en tu próximo combate contra un jefe.', precio: 25, tipo: 'inv' },
    { id: 'pergamino', ico: '📜', nombre: 'Pergamino de pista', desc: 'Tu próxima pista en un reto de código no te quita estrellas.', precio: 15, tipo: 'inv' },
    { id: 'sombrero:capucha', ico: '🧙', nombre: 'Sombrero: capucha', desc: 'Para el sastre.', precio: 20, tipo: 'sombrero' },
    { id: 'sombrero:paja', ico: '👒', nombre: 'Sombrero: paja', desc: 'Para el sastre.', precio: 20, tipo: 'sombrero' },
    { id: 'sombrero:casco', ico: '⛑', nombre: 'Sombrero: casco', desc: 'Para el sastre.', precio: 40, tipo: 'sombrero' },
    { id: 'sombrero:corona', ico: '👑', nombre: 'Sombrero: corona', desc: 'Para el sastre.', precio: 60, tipo: 'sombrero' },
    { id: 'capa:#d6336c', ico: '🟥', nombre: 'Capa carmesí', desc: 'Para el sastre.', precio: 50, tipo: 'capa' },
    { id: 'capa:#1c7ed6', ico: '🟦', nombre: 'Capa zafiro', desc: 'Para el sastre.', precio: 50, tipo: 'capa' },
    { id: 'capa:#2f9e44', ico: '🟩', nombre: 'Capa esmeralda', desc: 'Para el sastre.', precio: 50, tipo: 'capa' },
    { id: 'capa:#f59f00', ico: '🟨', nombre: 'Capa dorada', desc: 'Para el sastre.', precio: 90, tipo: 'capa' },
    { id: 'mascota:gato', ico: '🐱', nombre: 'Mascota: gato', desc: 'Te sigue a todas partes.', precio: 80, tipo: 'mascota' },
    { id: 'mascota:buho', ico: '🦉', nombre: 'Mascota: búho', desc: 'Sabio y callado.', precio: 100, tipo: 'mascota' },
    { id: 'mascota:slime', ico: '🟢', nombre: 'Mascota: slime', desc: 'Blandito y simpático.', precio: 70, tipo: 'mascota' },
    { id: 'mascota:dragon', ico: '🐉', nombre: 'Mascota: dragoncito', desc: 'Pequeño pero fiero.', precio: 160, tipo: 'mascota' },
    { id: 'color:#ffd43b', ico: '✨', nombre: 'Nombre dorado', desc: 'Tu nombre brilla en dorado.', precio: 30, tipo: 'color' },
    { id: 'color:#ff8fab', ico: '🌸', nombre: 'Nombre rosa', desc: 'Tu nombre en rosa.', precio: 30, tipo: 'color' },
    { id: 'color:#66d9e8', ico: '💎', nombre: 'Nombre cian', desc: 'Tu nombre en cian.', precio: 30, tipo: 'color' },
    { id: 'color:#8ce99a', ico: '🍀', nombre: 'Nombre verde', desc: 'Tu nombre en verde.', precio: 30, tipo: 'color' },
    /* Navidad: solo a la venta del 1 de diciembre al 7 de enero */
    { id: 'sombrero:reno', ico: '🦌', nombre: 'Sombrero: reno', desc: 'Navidad · para el sastre.', precio: 40, tipo: 'sombrero', nav: true },
    { id: 'sombrero:elfo', ico: '🧝', nombre: 'Sombrero: elfo', desc: 'Navidad · para el sastre.', precio: 40, tipo: 'sombrero', nav: true },
    { id: 'sombrero:acebo', ico: '🌿', nombre: 'Sombrero: acebo', desc: 'Navidad · para el sastre.', precio: 50, tipo: 'sombrero', nav: true },
    { id: 'capa:#c1121f', ico: '🎅', nombre: 'Capa de Papá Noel', desc: 'Navidad · para el sastre.', precio: 60, tipo: 'capa', nav: true },
    { id: 'capa:#1b5e20', ico: '🎄', nombre: 'Capa de abeto', desc: 'Navidad · para el sastre.', precio: 60, tipo: 'capa', nav: true },
    { id: 'mascota:muneco', ico: '⛄', nombre: 'Mascota: muñeco de nieve', desc: 'Navidad · no se derrite.', precio: 90, tipo: 'mascota', nav: true },
    { id: 'mascota:reno', ico: '🦌', nombre: 'Mascota: reno', desc: 'Navidad · nariz roja.', precio: 120, tipo: 'mascota', nav: true },
    { id: 'mascota:pinguino', ico: '🐧', nombre: 'Mascota: pingüino', desc: 'Navidad · con bufanda.', precio: 100, tipo: 'mascota', nav: true },
    { id: 'color:#ff4d4d', ico: '🎁', nombre: 'Nombre rojo navideño', desc: 'Navidad · tu nombre en rojo.', precio: 30, tipo: 'color', nav: true },
    { id: 'color:#d8f0ff', ico: '❄️', nombre: 'Nombre nevado', desc: 'Navidad · tu nombre en blanco hielo.', precio: 30, tipo: 'color', nav: true },
    /* Halloween (15 oct - 2 nov) */
    { id: 'sombrero:bruja', ico: '🧙‍♀️', nombre: 'Sombrero: bruja', desc: 'Halloween · para el sastre.', precio: 45, tipo: 'sombrero', temp: 'halloween' },
    { id: 'sombrero:calabaza', ico: '🎃', nombre: 'Sombrero: calabaza', desc: 'Halloween · para el sastre.', precio: 45, tipo: 'sombrero', temp: 'halloween' },
    { id: 'capa:#5f3dc4', ico: '🦇', nombre: 'Capa de murciélago', desc: 'Halloween · para el sastre.', precio: 60, tipo: 'capa', temp: 'halloween' },
    { id: 'mascota:murcielago', ico: '🦇', nombre: 'Mascota: murciélago', desc: 'Halloween · vuela contigo.', precio: 100, tipo: 'mascota', temp: 'halloween' },
    { id: 'mascota:fantasma', ico: '👻', nombre: 'Mascota: fantasma', desc: 'Halloween · muy amistoso.', precio: 110, tipo: 'mascota', temp: 'halloween' },
    { id: 'color:#ff922b', ico: '🎃', nombre: 'Nombre calabaza', desc: 'Halloween · tu nombre en naranja.', precio: 30, tipo: 'color', temp: 'halloween' },
    /* Verano (21 jun - 15 sep) */
    { id: 'sombrero:sol', ico: '😎', nombre: 'Sombrero: gafas de sol', desc: 'Verano · para el sastre.', precio: 40, tipo: 'sombrero', temp: 'verano' },
    { id: 'sombrero:flores', ico: '🌺', nombre: 'Sombrero: corona de flores', desc: 'Verano · para el sastre.', precio: 45, tipo: 'sombrero', temp: 'verano' },
    { id: 'capa:#fab005', ico: '🏖', nombre: 'Capa de playa', desc: 'Verano · para el sastre.', precio: 55, tipo: 'capa', temp: 'verano' },
    { id: 'mascota:cangrejo', ico: '🦀', nombre: 'Mascota: cangrejo', desc: 'Verano · camina de lado.', precio: 90, tipo: 'mascota', temp: 'verano' },
    { id: 'mascota:helado', ico: '🍦', nombre: 'Mascota: helado', desc: 'Verano · no se derrite (casi).', precio: 90, tipo: 'mascota', temp: 'verano' },
    { id: 'color:#22b8cf', ico: '🌊', nombre: 'Nombre mar', desc: 'Verano · tu nombre en turquesa.', precio: 30, tipo: 'color', temp: 'verano' },
    /* se ganan jugando (Portal de minijuegos → Colección): no salen a la venta */
    { id: 'capa:#1a1b41', ico: '🌌', nombre: 'Capa de la noche', precio: 0, tipo: 'capa', ganado: true },
    { id: 'capa:#e8590c', ico: '🔥', nombre: 'Capa de brasas', precio: 0, tipo: 'capa', ganado: true },
    { id: 'capa:#74c0fc', ico: '❄️', nombre: 'Capa de hielo', precio: 0, tipo: 'capa', ganado: true },
    { id: 'mascota:robot', ico: '🤖', nombre: 'Mascota: robot', precio: 0, tipo: 'mascota', ganado: true },
    { id: 'mascota:zorro', ico: '🦊', nombre: 'Mascota: zorro', precio: 0, tipo: 'mascota', ganado: true },
    { id: 'color:#e599f7', ico: '💜', nombre: 'Nombre violeta', precio: 0, tipo: 'color', ganado: true }
  ];
  var VENTA = { pocion: 10, pergamino: 6 };
  var TRUEQUES = [
    { txt: '2 🧪 → 3 📜', da: { pocion: 2 }, da2: '2 🧪', recibe: { pergamino: 3 } },
    { txt: '3 📜 → 1 🧪', da: { pergamino: 3 }, recibe: { pocion: 1 } },
    { txt: '60 🪙 → 2 🧪 + 2 📜', da: { monedas: 60 }, recibe: { pocion: 2, pergamino: 2 } }
  ];
  function inv() { var S = Estado.get(); S.inv = S.inv || { pocion: 0, pergamino: 0 }; S.comprado = S.comprado || {}; return S; }
  function tengoSombrero(id) { return ['mago', 'gorra', 'ninguno'].indexOf(id) >= 0 || !!inv().comprado['sombrero:' + id]; }

  function tienda(pestana) {
    P.abrir(); Motor.bloquear(true);
    var tab = pestana || 'comprar';
    /* Antes de comprar: tarjeta con cómo te quedaría; hay que confirmar */
    var TIPOS = { sombrero: 'Sombrero', capa: 'Capa', mascota: 'Mascota', color: 'Color del nombre', inv: 'Objeto' };
    function confirmar(it) {
      var S = inv(), a = Object.assign({}, S.aspecto), masc = S.mascota || '', col = S.colorNombre || '', v = it.id.split(':')[1];
      if (it.tipo === 'sombrero') { a.sombrero = v; a.baston = v === 'mago'; }
      else if (it.tipo === 'capa') a.capa = v;
      else if (it.tipo === 'mascota') masc = v;
      else if (it.tipo === 'color') col = v;
      var falta = it.precio - S.monedas;
      var vel = el('div'); vel.style.cssText = 'position:fixed;inset:0;z-index:900;background:#0c0818d9;display:flex;align-items:center;justify-content:center;padding:16px';
      var t = el('div'); t.style.cssText = 'width:100%;max-width:560px;background:linear-gradient(180deg,#2a2152,#1c1540);border:3px solid #6a58c9;border-radius:22px;padding:22px;box-shadow:0 20px 60px #000b;display:flex;gap:22px;flex-wrap:wrap;align-items:center;justify-content:center';
      function cerrar() { vel.remove(); document.removeEventListener('keydown', tecla, true); }
      function tecla(e) { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } }
      document.addEventListener('keydown', tecla, true);
      vel.onclick = function (e) { if (e.target === vel) cerrar(); };
      if (it.tipo !== 'inv') {
        var cv = el('canvas'); cv.width = 30; cv.height = 24;
        cv.style.cssText = 'width:210px;height:168px;image-rendering:pixelated;border-radius:16px;border:3px solid #6a58c9;background:radial-gradient(ellipse at 50% 85%,#5b6fc4 0%,#3b4a8a 55%,#2c386e 100%)';
        var cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
        cx.fillStyle = 'rgba(0,0,0,.22)'; cx.beginPath(); cx.ellipse(10, 22.5, 6, 1.3, 0, 0, 7); cx.fill();
        try { cx.drawImage(Sprites.personaje(a), 0, 4, 16, 24, 2, 0, 16, 24); if (masc) cx.drawImage(Sprites.mascota(masc), 0, 0, 16, 16, 14, 8, 16, 16); } catch (e) {}
        t.appendChild(cv);
      }
      var d = el('div'); d.style.cssText = 'flex:1;min-width:210px;text-align:left';
      var chip = '<span style="display:inline-block;background:#3d3080;color:#d9d2ff;border-radius:999px;padding:2px 12px;font-size:13px;margin-bottom:8px">' + TIPOS[it.tipo] + (it.nav ? ' · Navidad' : '') + '</span>';
      var nom = esc(S.nombre || 'Aprendiz');
      d.innerHTML = chip +
        '<div style="font-size:24px;font-weight:700;line-height:1.15">' + it.ico + ' ' + esc(it.nombre.replace(/^[^:]+: /, '')) + '</div>' +
        (it.tipo === 'color' ? '<div style="font-size:22px;font-weight:700;margin:8px 0;color:' + v + '">' + nom + '</div>' : '') +
        '<div style="color:#b9b0e6;margin:8px 0 14px;font-size:15px;line-height:1.35">' + (it.tipo === 'inv' ? esc(it.desc) : 'Así te quedaría. Lo puedes cambiar cuando quieras en el sastre.') + '</div>' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span style="background:#120c28;border:2px solid #4a3d99;border-radius:12px;padding:6px 14px;font-size:20px;font-weight:700;color:#ffd43b">' + it.precio + ' 🪙</span>' +
        '<span style="font-size:14px;color:' + (falta > 0 ? '#ff8787' : '#b9b0e6') + '">' + (falta > 0 ? 'Te faltan <b>' + falta + ' 🪙</b>' : 'Te quedarán <b>' + (S.monedas - it.precio) + ' 🪙</b>') + '</span></div>';
      var fila = el('div'); fila.style.cssText = 'display:flex;gap:10px;margin-top:16px';
      var bn = boton('Ahora no', '', function () { Audio2.sfx('clic'); cerrar(); });
      var bc = boton('Comprar', 'oro', function () {
        var S2 = inv(); if (S2.monedas < it.precio) { Audio2.sfx('mal'); return; }
        S2.monedas -= it.precio;
        if (it.tipo === 'inv') S2.inv[it.id]++; else S2.comprado[it.id] = 1;
        if (it.tipo === 'mascota' && !S2.mascota) S2.mascota = it.id.split(':')[1];
        Estado.cuenta('compras'); Estado.revisarLogros(); Estado.guardar(); cfg.hud(); Audio2.sfx('compra'); cerrar(); pinta();
      });
      bc.style.flex = '1'; bn.style.flex = '0 0 auto';
      if (falta > 0) { bc.disabled = true; bc.style.opacity = '.45'; bc.style.cursor = 'not-allowed'; }
      fila.appendChild(bn); fila.appendChild(bc); d.appendChild(fila); t.appendChild(d); vel.appendChild(t); document.body.appendChild(vel);
    }
    function pinta() {
      var S = inv(), est = P.estructura('🛒 Mercader Cobre', null);
      est.cuerpo.appendChild(el('div', 'sub-q', '«¡Pasa, pasa! Tus monedas valen oro aquí.»  Tienes <b>' + S.monedas + ' 🪙</b> · 🧪 ' + S.inv.pocion + ' · 📜 ' + S.inv.pergamino));
      var pes = el('div'); pes.style.cssText = 'display:flex;gap:8px;margin:6px 0 10px';
      [['comprar', '🛍 Comprar'], ['vender', '💰 Vender'], ['trocar', '🔁 Trocar']].forEach(function (t) {
        var b = boton(t[1], tab === t[0] ? 'oro' : '', function () { tab = t[0]; pinta(); }); b.style.padding = '6px 14px'; pes.appendChild(b);
      });
      est.cuerpo.appendChild(pes);
      var g = el('div', 'rejilla');
      if (tab === 'comprar') TIENDA.filter(function (t) { return !t.ganado && (!window.Navidad || Navidad.disponible(t)); }).forEach(function (it) {
        var ya = it.tipo !== 'inv' && S.comprado[it.id];
        var d = el('div', 'item' + (ya ? ' hecha' : ''), '<b>' + it.ico + ' ' + esc(it.nombre) + '</b><small>' + esc(it.desc) + '<br>' + (ya ? '✔ Comprado' : '<b>' + it.precio + ' 🪙</b>') + '</small>');
        if (!ya && S.monedas < it.precio) d.style.opacity = '.6';
        if (!ya) d.onclick = function () { Audio2.sfx('clic'); confirmar(it); };
        g.appendChild(d);
      });
      else if (tab === 'vender') {
        [['pocion', '🧪 Poción de vida'], ['pergamino', '📜 Pergamino de pista']].forEach(function (v) {
          var n = S.inv[v[0]], d = el('div', 'item' + (n ? '' : ' bloq'), '<b>' + v[1] + '</b><small>Tienes ' + n + '<br><b>Vender por ' + VENTA[v[0]] + ' 🪙</b></small>');
          if (n) d.onclick = function () { S.inv[v[0]]--; S.monedas += VENTA[v[0]]; Estado.guardar(); cfg.hud(); Audio2.sfx('moneda'); pinta(); };
          g.appendChild(d);
        });
      } else TRUEQUES.forEach(function (t) {
        var ok = Object.keys(t.da).every(function (k) { return (k === 'monedas' ? S.monedas : S.inv[k]) >= t.da[k]; });
        var d = el('div', 'item' + (ok ? '' : ' bloq'), '<b>🔁 ' + t.txt + '</b><small>' + (ok ? 'Pulsa para trocar' : 'No tienes lo suficiente') + '</small>');
        if (ok) d.onclick = function () {
          Object.keys(t.da).forEach(function (k) { if (k === 'monedas') S.monedas -= t.da[k]; else S.inv[k] -= t.da[k]; });
          Object.keys(t.recibe).forEach(function (k) { S.inv[k] += t.recibe[k]; });
          Estado.guardar(); cfg.hud(); Audio2.sfx('compra'); pinta();
        };
        g.appendChild(d);
      });
      est.cuerpo.appendChild(g);
      est.pie.appendChild(boton('Salir', 'oro', function () { Retos.cerrar(); Motor.bloquear(false); }));
    }
    pinta();
  }

  /* ---------- clasificación por tarjetas firmadas ---------- */
  function limpiaNombre(n) { return String(n || '').replace(/[<>&"'`]/g, '').trim().slice(0, 14) || 'Aprendiz'; }
  function miTarjeta() {
    if (!Estado.integra()) return null;
    var S = Estado.get(), n = Estado.nivelXP(S.xp);
    var p = btoa(unescape(encodeURIComponent(JSON.stringify({ n: limpiaNombre(S.nombre), nv: n.nivel, xp: S.xp | 0, m: Estado.contarHechos(), j: Estado.contarJefes(), r: Estado.racha(), c: S.monedas | 0, l: Object.keys(S.logros || {}).length, t: Date.now() }))));
    return 'JQ2:' + p + '.' + Firma.firmar(p);
  }
  /* devuelve el jugador si la tarjeta es auténtica y coherente; si no, null */
  function leerTarjeta(t) {
    try {
      var m = String(t).trim().match(/^JQ2:([A-Za-z0-9+/=]+)\.([0-9a-f]{32})$/); if (!m || !Firma.valida(m[1], m[2])) return null;
      var o = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
      if (typeof o.n !== 'string' || !(o.xp >= 0 && o.xp < 1e6) || !(o.m >= 0 && o.m <= 63) || !(o.j >= 0 && o.j <= 8) || !(o.r >= 0 && o.r <= 400)) return null;
      if (Estado.nivelXP(o.xp).nivel !== o.nv) return null;
      return { n: limpiaNombre(o.n), nv: o.nv | 0, xp: o.xp | 0, m: o.m | 0, j: o.j | 0, r: o.r | 0, t: +o.t || 0, raw: String(t).trim() };
    } catch (e) { return null; }
  }
  function clasificacion(volver) {
    P.abrir(); Motor.bloquear(true);
    function pinta(msg, ok) {
      var S = Estado.get(), integra = Estado.integra(), n = Estado.nivelXP(S.xp);
      /* solo se guardan tarjetas (texto firmado); cada vez se vuelven a verificar y las alteradas desaparecen */
      S.amigos = (S.amigos || []).filter(function (x) { return typeof x === 'string'; });
      var amigos = S.amigos.map(leerTarjeta).filter(Boolean);
      S.amigos = amigos.map(function (a) { return a.raw; });
      var est = P.estructura('🏆 Clasificación de compañeros', null);
      est.cuerpo.appendChild(el('div', 'sub-q', 'Se ordena por experiencia. Cada tarjeta lleva un <b>sello</b>: si alguien la edita a mano, deja de valer.'));
      var filas = amigos.map(function (a) { return { n: a.n, nv: a.nv, xp: a.xp, m: a.m, j: a.j, r: a.r, yo: false }; });
      if (integra) filas.push({ n: limpiaNombre(S.nombre), nv: n.nivel, xp: S.xp, m: Estado.contarHechos(), j: Estado.contarJefes(), r: Estado.racha(), yo: true });
      filas.sort(function (a, b) { return b.xp - a.xp; });
      if (filas.length >= 2) {
        var pod = el('div', 'cl-podio');
        [1, 0, 2].forEach(function (i) { var f = filas[i]; if (!f) return; var d = el('div', 'cl-pod p' + (i + 1)); d.innerHTML = '<div class="med">' + ['🥇', '🥈', '🥉'][i] + '</div><b>' + esc(f.n) + (f.yo ? ' (tú)' : '') + '</b><small>Nv ' + f.nv + ' · ' + f.xp + ' XP</small>'; pod.appendChild(d); });
        est.cuerpo.appendChild(pod);
      }
      var tab = el('div'); tab.innerHTML = '<div class="cl-fila cab"><span>#</span><span>Jugador</span><span>Nv</span><span>XP</span><span>Misión</span><span>Jefes</span><span>🔥</span><span></span></div>';
      filas.forEach(function (f, i) {
        var r = el('div', 'cl-fila' + (f.yo ? ' yo' : ''));
        r.innerHTML = '<span>' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span><span class="nom">' + esc(f.n) + (f.yo ? ' (tú)' : '') + '</span><span>' + f.nv + '</span><span>' + f.xp + '</span><span>' + f.m + '/63</span><span>' + f.j + '/8</span><span>' + f.r + '</span>';
        var td = el('span'); if (!f.yo) { var x = el('button', 'btn-mini', '✕'); x.style.cssText = 'width:26px;height:24px;font-size:12px'; x.title = 'Quitar'; x.onclick = function () { S.amigos = S.amigos.filter(function (_, k) { return k !== amigos.findIndex(function (a) { return a.n === f.n; }); }); Estado.guardar(); pinta(); }; td.appendChild(x); } r.appendChild(td); tab.appendChild(r);
      });
      est.cuerpo.appendChild(tab);
      if (!integra) est.cuerpo.appendChild(el('div', 'cl-msg mal', '⚠ Tu partida se ha modificado fuera del juego, así que no puedes aparecer en la clasificación ni compartir tarjeta.'));
      var caja = el('div', 'cl-caja');
      caja.appendChild(el('div', 'sub-q', 'Pega aquí la tarjeta de un compañero (empieza por <b>JQ2:</b>)'));
      var ta = el('textarea'); ta.addEventListener('keydown', function (e) { e.stopPropagation(); }); ta.addEventListener('keyup', function (e) { e.stopPropagation(); });
      caja.appendChild(ta);
      if (msg) caja.appendChild(el('div', 'cl-msg ' + (ok ? 'bien' : 'mal'), msg));
      est.cuerpo.appendChild(caja);
      var cp = boton('📋 Copiar mi tarjeta', '', function (b) { var t = miTarjeta(); if (!t) return; try { navigator.clipboard.writeText(t); b.textContent = '✔ ¡Copiada!'; } catch (e) { ta.value = t; ta.select(); } });
      if (!integra) cp.disabled = true;
      est.pie.appendChild(cp);
      est.pie.appendChild(boton('➕ Añadir tarjeta', '', function () {
        var a = leerTarjeta(ta.value);
        if (!a) return pinta('❌ Tarjeta no válida: está alterada, incompleta o es de una versión antigua.', false);
        if (a.n === limpiaNombre(S.nombre) && integra) return pinta('Esa tarjeta es la tuya.', false);
        var k = amigos.findIndex(function (x) { return x.n === a.n; });
        if (k >= 0) { if (a.t < amigos[k].t) return pinta('Ya tienes una tarjeta más reciente de ' + a.n + '.', false); S.amigos[k] = a.raw; } else S.amigos.push(a.raw);
        Estado.guardar(); pinta('✔ Añadido: ' + a.n, true);
      }));
      est.pie.appendChild(boton('🌐 Ranking online', '', function () { Retos.cerrar(); rankingOnline(); }));
      est.pie.appendChild(boton('📤 Compartir', '', compartir));
      est.pie.appendChild(boton('Cerrar', 'oro', function () { Retos.cerrar(); if (volver) volver(); else Motor.bloquear(false); }));
    }
    pinta();
  }

  /* ---------- ranking online (opcional) ---------- */
  var API = 'https://reinodelcodigo.vercel.app/api/ranking';
  function uid() { try { var u = localStorage.getItem('jq-uid'); if (!u) { u = ''; for (var i = 0; i < 24; i++) u += Math.floor(Math.random() * 16).toString(16); localStorage.setItem('jq-uid', u); } return u; } catch (e) { return ''; } }
  var CATS = [['xp', '⭐ Nivel y XP'], ['w', '📅 Esta semana'], ['c', '🪙 Monedas'], ['m', '📘 Misiones'], ['j', '👾 Jefes'], ['r', '🔥 Racha'], ['l', '🏆 Logros']];
  var CAT_TXT = { xp: 'experiencia', w: 'XP ganada esta semana', c: 'monedas', m: 'misiones superadas', j: 'jefes derrotados', r: 'racha de días', l: 'logros' };
  var catActual = 'xp';
  function rankingOnline() {
    P.abrir(); Motor.bloquear(true);
    var datos = null, msgGuardado = '';
    function pinta(msg, ok) {
      var est = P.estructura('🌐 Ranking online', null), S = Estado.get(), yoNombre = limpiaNombre(S.nombre);
      est.cuerpo.appendChild(el('div', 'sub-q', 'Compite con todos los jugadores. Solo se publica tu nombre, nivel, XP, monedas, misiones, jefes, racha y logros, y solo si tú pulsas «Publicar».'));
      var tabs = el('div', 'rk-tabs');
      CATS.forEach(function (c) { var b = el('button', c[0] === catActual ? 'sel' : '', c[1]); b.onclick = function () { Audio2.sfx('clic'); catActual = c[0]; pinta('Cargando…', true); ver(); }; tabs.appendChild(b); });
      est.cuerpo.appendChild(tabs);
      if (msg) est.cuerpo.appendChild(el('div', 'cl-msg ' + (ok ? 'bien' : 'mal'), esc(msg)));
      if (datos) {
        if (datos.yo) est.cuerpo.appendChild(el('div', 'rk-yo', '📍 Vas el <b>nº ' + datos.yo.pos + '</b> de ' + datos.total + ' jugadores en ' + CAT_TXT[catActual] + '.'));
        else if (datos.total) est.cuerpo.appendChild(el('div', 'sub-q', 'Aún no apareces aquí: pulsa «Publicar mi puntuación» para entrar en la clasificación (' + datos.total + ' jugadores).'));
        if (catActual === 'w') est.cuerpo.appendChild(el('div', 'sub-q', 'Cuenta la XP que ganas desde tu primera publicación de la semana. Se reinicia cada lunes: ¡todos empiezan de cero!'));
        var tab = el('div');
        var col = function (k, t) { return '<span' + (catActual === k ? ' class="act"' : '') + '>' + t + '</span>'; };
        tab.innerHTML = '<div class="cl-fila on cab"><span>#</span><span>Jugador</span>' + col('xp', 'Nv') + col('xp', catActual === 'w' ? '+XP' : 'XP') + col('c', '🪙') + col('m', '📘') + col('j', '👾') + col('r', '🔥') + col('l', '🏆') + '</div>';
        datos.top.forEach(function (f, i) {
          var r = el('div', 'cl-fila on' + (f.n === yoNombre ? ' yo' : ''));
          r.innerHTML = '<span>' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span><span class="nom">' + esc(f.n) + '</span>' + col('xp', f.nv) + col('xp', catActual === 'w' ? '+' + (f.g || 0) : f.xp) + col('c', f.c) + col('m', f.m + '/63') + col('j', f.j + '/8') + col('r', f.r) + col('l', f.l);
          tab.appendChild(r);
        });
        if (!datos.top.length) tab.appendChild(el('div', 'sub-q', 'Aún no hay nadie. ¡Sé el primero!'));
        est.cuerpo.appendChild(tab);
      }
      est.pie.appendChild(boton('👤 Mi perfil', '', function () { perfil(); }));
      est.pie.appendChild(boton('🔄 Actualizar', '', ver));
      var pub = boton('📤 Publicar mi puntuación', 'oro', publicar); if (!Estado.integra()) pub.disabled = true; est.pie.appendChild(pub);
      est.pie.appendChild(boton('Cerrar', '', function () { Retos.cerrar(); Motor.bloquear(false); }));
    }
    function ver(msg) {
      fetch(API + '?cat=' + catActual + '&uid=' + encodeURIComponent(uid())).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (x) { if (!x.ok) return pinta(x.j.error || 'No se pudo cargar.', false); datos = x.j; pinta(typeof msg === 'string' ? msg : '', true); })
        .catch(function () { pinta('Sin conexión con el ranking.', false); });
    }
    function publicar() {
      var t = miTarjeta(); if (!t) return;
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uid: uid(), tarjeta: t }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (x) { if (!x.ok) return pinta(x.j.error || 'No se pudo publicar.', false); Audio2.sfx('ok'); ver('✔ Puntuación publicada.'); })
        .catch(function () { pinta('Sin conexión con el ranking.', false); });
    }
    pinta('Cargando…', true); ver();
  }


  /* ---------- Mi perfil: tarjeta compartible como imagen + enlace público ---------- */
  var PERFIL_URL = 'https://reinodelcodigo.vercel.app/perfil?n=';
  function dibujaTarjeta() {
    var S = Estado.get(), n = Estado.nivelXP(S.xp), cv = document.createElement('canvas'); cv.width = 900; cv.height = 480;
    var c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 900, 480); g.addColorStop(0, '#2c2470'); g.addColorStop(1, '#0f1033');
    c.fillStyle = g; c.fillRect(0, 0, 900, 480);
    c.fillStyle = 'rgba(255,255,255,.05)'; for (var i = 0; i < 40; i++) { c.beginPath(); c.arc((i * 193) % 900, (i * 89) % 480, 2 + i % 3, 0, 7); c.fill(); }
    c.strokeStyle = '#6a58c9'; c.lineWidth = 6; c.strokeRect(10, 10, 880, 460);
    /* personaje */
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(200, 415, 90, 14, 0, 0, 7); c.fill();
    c.imageSmoothingEnabled = false;
    try { var a = Object.assign({}, S.aspecto); c.drawImage(Sprites.personaje(a), 0, 4, 16, 24, 100, 120, 200, 300); if (S.mascota) c.drawImage(Sprites.mascota(S.mascota), 0, 0, 16, 16, 280, 320, 100, 100); } catch (e) {}
    c.imageSmoothingEnabled = true;
    var tit = ''; try { tit = Portal.tituloActual() || ''; } catch (e) {}
    c.textBaseline = 'alphabetic'; c.fillStyle = S.colorNombre || '#ffffff'; c.font = '700 54px system-ui, sans-serif'; c.fillText(limpiaNombre(S.nombre), 430, 120);
    if (tit) { c.fillStyle = '#ffd43b'; c.font = '600 26px system-ui, sans-serif'; c.fillText('« ' + tit + ' »', 430, 160); }
    c.fillStyle = '#b8b0ff'; c.font = '600 28px system-ui, sans-serif'; c.fillText('Nivel ' + n.nivel, 430, 215);
    var pct = n.siguiente ? Math.min(1, n.actual / n.siguiente) : 1;
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(430, 232, 400, 18); c.fillStyle = '#ffd43b'; c.fillRect(430, 232, 400 * pct, 18);
    var st = [['📘', Estado.contarHechos() + '/63', 'misiones'], ['👾', Estado.contarJefes() + '/8', 'jefes'], ['🔥', Estado.racha(), 'racha'], ['🏆', Object.keys(S.logros || {}).length, 'logros']];
    st.forEach(function (x, k) { var X = 430 + (k % 2) * 210, Y = 305 + Math.floor(k / 2) * 80; c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(X, Y - 36, 190, 66); c.fillStyle = '#fff'; c.font = '700 30px system-ui, sans-serif'; c.fillText(x[0] + ' ' + x[1], X + 10, Y); c.fillStyle = '#b8b0ff'; c.font = '16px system-ui, sans-serif'; c.fillText(x[2], X + 12, Y + 22); });
    c.fillStyle = '#ffd43b'; c.font = '700 26px system-ui, sans-serif'; c.fillText('REINO DEL CÓDIGO', 40, 60);
    c.fillStyle = '#b8b0ff'; c.font = '16px system-ui, sans-serif'; c.fillText('Aprende Java jugando · reinodelcodigo.vercel.app', 40, 462);
    return cv;
  }
  function perfil() {
    P.abrir(); Motor.bloquear(true);
    var S = Estado.get(), est = P.estructura('👤 Mi perfil', null), cv = dibujaTarjeta();
    cv.style.cssText = 'width:100%;max-width:640px;border-radius:14px;display:block;margin:0 auto';
    est.cuerpo.appendChild(cv);
    var msg = el('div', 'cl-msg bien'); msg.style.display = 'none'; est.cuerpo.appendChild(msg);
    function di(t, ok) { msg.className = 'cl-msg ' + (ok ? 'bien' : 'mal'); msg.textContent = t; msg.style.display = ''; }
    est.cuerpo.appendChild(el('div', 'sub-q', 'Tu perfil público (si has publicado tu puntuación en el ranking): <b>' + esc(PERFIL_URL + encodeURIComponent(limpiaNombre(S.nombre))) + '</b>'));
    est.pie.appendChild(boton('⬇ Guardar imagen', 'oro', function () {
      cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mi-perfil-reino-del-codigo.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); di('✔ Imagen guardada: súbela a Discord.', true); });
    }));
    est.pie.appendChild(boton('📋 Copiar imagen', '', function () {
      try { cv.toBlob(function (b) { navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(function () { di('✔ Imagen copiada: pégala en Discord con Ctrl+V.', true); }, function () { di('Tu navegador no deja copiar imágenes: usa «Guardar imagen».', false); }); }); } catch (e) { di('Tu navegador no deja copiar imágenes: usa «Guardar imagen».', false); }
    }));
    est.pie.appendChild(boton('🔗 Copiar enlace', '', function () { try { navigator.clipboard.writeText(PERFIL_URL + encodeURIComponent(limpiaNombre(S.nombre))); di('✔ Enlace copiado. Funciona cuando has publicado en el ranking.', true); } catch (e) { di('No se pudo copiar.', false); } }));
    est.pie.appendChild(boton('Cerrar', '', function () { Retos.cerrar(); Motor.bloquear(false); }));
  }

  /* ---------- guardado en la nube con código ---------- */
  var API_BASE = 'https://reinodelcodigo.vercel.app/api/';
  function nube() {
    P.abrir(); Motor.bloquear(true);
    function pinta(msg, ok) {
      var est = P.estructura('☁ Guardado en la nube', null), S = Estado.get(), cod = ''; try { cod = localStorage.getItem('jq-nube') || ''; } catch (e) {}
      est.cuerpo.appendChild(el('div', 'sub-q', 'Guarda tu partida en la nube y recupérala en <b>cualquier dispositivo</b> con un código. Quien tenga el código puede cargar tu partida, así que no lo compartas.'));
      if (cod) est.cuerpo.appendChild(el('div', 'mision', '<b class="t">Tu código</b><span style="font-size:26px;letter-spacing:2px;font-weight:700;color:#ffd43b">' + esc(cod) + '</span><br>Apúntalo en un sitio seguro. «Guardar ahora» actualiza la copia de la nube.'));
      if (msg) est.cuerpo.appendChild(el('div', 'cl-msg ' + (ok ? 'bien' : 'mal'), esc(msg)));
      var caja = el('div', 'cl-caja'); caja.appendChild(el('div', 'sub-q', 'Recuperar una partida: escribe el código (formato <b>ABCD-EFGH-JKLM</b>). Sustituirá la partida de este dispositivo.'));
      var inp = el('input'); inp.type = 'text'; inp.maxLength = 14; inp.placeholder = 'ABCD-EFGH-JKLM'; inp.style.cssText = 'width:100%;font-size:20px;letter-spacing:2px;text-transform:uppercase';
      ['keydown', 'keyup'].forEach(function (ev) { inp.addEventListener(ev, function (e) { e.stopPropagation(); }); });
      caja.appendChild(inp); est.cuerpo.appendChild(caja);
      var guardar = boton(cod ? '☁ Guardar ahora' : '☁ Crear copia en la nube', 'oro', function () {
        if (!Estado.integra()) return pinta('Tu partida está modificada: no se puede subir.', false);
        Estado.guardar(); var datos = localStorage.getItem('javaquest-v1') || '{}';
        fetch(API_BASE + 'nube', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ datos: datos, firma: Firma.firmar(datos), codigo: cod }) })
          .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (x) { if (!x.ok) return pinta(x.j.error || 'No se pudo guardar.', false); try { localStorage.setItem('jq-nube', x.j.codigo); } catch (e) {} Audio2.sfx('ok'); pinta('✔ Guardado en la nube. Apunta tu código.', true); })
          .catch(function () { pinta('Sin conexión.', false); });
      });
      var rec = boton('⬇ Recuperar con código', '', function (b) {
        var c = inp.value.trim().toUpperCase(); if (!c) return pinta('Escribe un código.', false);
        if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = '¿Seguro? Pulsa otra vez'; return; }
        fetch(API_BASE + 'nube?c=' + encodeURIComponent(c)).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (x) {
            if (!x.ok) return pinta(x.j.error || 'No se pudo recuperar.', false);
            if (!Firma.valida(x.j.datos, x.j.firma)) return pinta('Esa copia está dañada o modificada.', false);
            localStorage.setItem('javaquest-v1', x.j.datos); localStorage.setItem('javaquest-v1-f', x.j.firma); localStorage.setItem('jq-nube', c); location.reload();
          }).catch(function () { pinta('Sin conexión.', false); });
      });
      est.pie.appendChild(guardar); est.pie.appendChild(rec); est.pie.appendChild(boton('Cerrar', '', function () { Retos.cerrar(); Motor.bloquear(false); }));
    }
    pinta();
  }

  /* ---------- reportar un fallo ---------- */
  function reportar() {
    P.abrir(); Motor.bloquear(true);
    function pinta(msg, ok) {
      var est = P.estructura('🐞 Reportar un fallo', null);
      est.cuerpo.appendChild(el('div', 'sub-q', 'Cuéntanos qué ha pasado y dónde. Se envía la versión del juego y si juegas en web o app, nada más.'));
      if (msg) est.cuerpo.appendChild(el('div', 'cl-msg ' + (ok ? 'bien' : 'mal'), esc(msg)));
      var ta = el('textarea'); ta.placeholder = 'Ejemplo: en el Valle, al hablar con la granjera, el juego se queda en negro…'; ta.maxLength = 1000; ta.style.cssText = 'width:100%;min-height:140px';
      var co = el('input'); co.type = 'text'; co.maxLength = 80; co.placeholder = 'Contacto (opcional): correo o Discord'; co.style.cssText = 'width:100%;margin-top:8px';
      [ta, co].forEach(function (x) { ['keydown', 'keyup'].forEach(function (ev) { x.addEventListener(ev, function (e) { e.stopPropagation(); }); }); });
      est.cuerpo.appendChild(ta); est.cuerpo.appendChild(co);
      est.pie.appendChild(boton('📨 Enviar', 'oro', function () {
        fetch(API_BASE + 'fallo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texto: ta.value, contacto: co.value, id: uid(), version: version(), via: window.actualizador ? 'app' : 'web', region: String(Estado.get().region) }) })
          .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (x) { if (!x.ok) return pinta(x.j.error || 'No se pudo enviar.', false); Retos.cerrar(); Motor.bloquear(false); alert('¡Gracias! Hemos recibido tu reporte.'); })
          .catch(function () { pinta('Sin conexión.', false); });
      }));
      est.pie.appendChild(boton('Cancelar', '', function () { Retos.cerrar(); Motor.bloquear(false); }));
    }
    pinta();
  }

  /* ---------- tarjeta de progreso para compartir ---------- */
  function compartir() {
    var S = Estado.get(), nx = Estado.nivelXP(S.xp), W = 800, H = 420, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2a1f66'); g.addColorStop(1, '#120d2b'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#6c55d6'; x.lineWidth = 6; x.strokeRect(10, 10, W - 20, H - 20);
    x.imageSmoothingEnabled = false; x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(40, 70, 220, 300);
    x.drawImage(Sprites.personaje(S.aspecto), 0, 0, 16, 32, 60, 90, 180, 260);
    x.fillStyle = '#ffd43b'; x.font = '700 22px Fredoka, sans-serif'; x.fillText('REINO DEL CÓDIGO', 290, 62);
    x.fillStyle = S.colorNombre || '#fff'; x.font = '700 44px Fredoka, sans-serif'; x.fillText(limpiaNombre(S.nombre), 290, 118);
    x.fillStyle = '#b9b0e6'; x.font = '600 26px Fredoka, sans-serif'; x.fillText('Nivel ' + nx.nivel + ' · ' + S.xp + ' XP', 290, 156);
    var logros = Object.keys(S.logros || {}).length, datos = [['📘', Estado.contarHechos() + ' / 63 misiones'], ['👾', Estado.contarJefes() + ' / 8 jefes'], ['🔥', 'Racha de ' + Estado.racha() + ' días'], ['🏆', logros + ' / ' + Estado.LOGROS.length + ' logros']];
    x.font = '600 30px Fredoka, sans-serif'; datos.forEach(function (d, i) { x.fillStyle = '#fff'; x.fillText(d[0] + '  ' + d[1], 290, 214 + i * 46); });
    x.fillStyle = '#8a82c4'; x.font = '600 20px Fredoka, sans-serif'; x.fillText('Aprende Java jugando · reinodelcodigo.vercel.app', 290, H - 34);
    c.toBlob(function (b) {
      var f = new File([b], 'mi-progreso.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'Mi progreso en Reino del Código', text: 'Aprendo Java jugando a Reino del Código: reinodelcodigo.vercel.app' }).catch(function () {});
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mi-progreso.png'; document.body.appendChild(a); a.click(); a.remove(); }
    });
  }

  /* ---------- copia de seguridad (sellada) ---------- */
  function exportar() {
    Estado.guardar();
    if (!Estado.integra()) return alert('Tu partida está modificada: no se puede exportar una copia sellada.');
    var datos = localStorage.getItem('javaquest-v1') || '{}';
    var blob = new Blob([JSON.stringify({ v: 2, datos: datos, firma: Firma.firmar(datos) })], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'reino-del-codigo-partida.json';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function importar(alTerminar) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = function () {
      var f = i.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var o = JSON.parse(r.result);
          if (!o || o.v !== 2 || typeof o.datos !== 'string') throw 1;
          if (!Firma.valida(o.datos, o.firma)) throw 2;
          var d = JSON.parse(o.datos); if (!d || d.v !== 1 || typeof d.xp !== 'number') throw 3;
          localStorage.setItem('javaquest-v1', o.datos); localStorage.setItem('javaquest-v1-f', o.firma); location.reload();
        } catch (e) { alert(e === 2 ? 'Esa copia ha sido modificada y no se puede cargar.' : e === 1 ? 'Archivo de una versión antigua o no válido: exporta una copia nueva desde esta versión.' : 'Ese archivo no es una partida válida.'); }
        alTerminar && alTerminar();
      };
      r.readAsText(f);
    };
    i.click();
  }

  /* ---------- novedades ---------- */
  function novedades(forzar) {
    var S = Estado.get(), visto = parseInt(S.novedades, 10) || 0;
    if (!forzar && (S.nuevo || visto >= parseInt(VERSION_NOVEDADES, 10))) return;
    S.novedades = VERSION_NOVEDADES; Estado.guardar();
    /* al abrir solas: solo lo que no habías visto; desde el botón: la última versión y, si quieres, las anteriores */
    var nuevas = VERSIONES.filter(function (x) { return parseInt(x.v, 10) > visto; });
    if (forzar || !nuevas.length) nuevas = [VERSIONES[0]];
    var antiguas = forzar ? VERSIONES.slice(1) : [];
    P.abrir(); Motor.bloquear(true);
    var est = P.estructura('✨ Novedades', null);
    function pintaVersion(x, dest, plegada) {
      var cab = el('div', 'nov-cab', '<span class="nov-v">v' + esc(x.v) + '</span> <b>' + esc(x.titulo) + '</b>'); dest.appendChild(cab);
      var ul = el('div'); x.items.forEach(function (t) { ul.appendChild(el('div', 'tarjeta', t)); }); dest.appendChild(ul);
    }
    est.cuerpo.appendChild(el('div', 'sub-q', forzar ? 'Lo último del reino:' : 'Esto es lo nuevo desde la última vez que jugaste:'));
    nuevas.forEach(function (x) { pintaVersion(x, est.cuerpo); });
    if (antiguas.length) {
      var mas = el('div'); mas.style.display = 'none'; antiguas.forEach(function (x) { pintaVersion(x, mas); });
      var bt = boton('📜 Ver versiones anteriores', '', function () { mas.style.display = ''; bt.style.display = 'none'; });
      bt.style.margin = '10px 0'; est.cuerpo.appendChild(bt); est.cuerpo.appendChild(mas);
    }
    est.pie.appendChild(boton('¡A jugar!', 'oro', function () { Retos.cerrar(); Motor.bloquear(false); }));
  }

  /* ---------- aviso de actualización: mensaje de un personaje, abajo a la derecha ---------- */
  function avisoActualizacion(d) {
    var caja = document.getElementById('aviso-actu');
    if (!caja) { caja = el('div'); caja.id = 'aviso-actu'; document.body.appendChild(caja); }
    var lista = d.estado === 'lista';
    caja.innerHTML = '';
    var cv = el('canvas'); cv.width = 16; cv.height = 16; var c2 = cv.getContext('2d'); c2.imageSmoothingEnabled = false;
    try { c2.drawImage(Sprites.personaje({ piel: '#ffd7ad', pelo: '#e8e8f0', ropa: '#7048e8', sombrero: 'mago', sombreroColor: '#5a3ec8', baston: true, peinado: 'largo' }), 0, 8, 16, 16, 0, 0, 16, 16); } catch (e) {}
    var cab = el('div', 'actu-cab'); cab.appendChild(cv); cab.appendChild(el('b', '', 'Maestra Main'));
    var cuerpo = el('div', 'actu-txt', lista
      ? '¡Aprendiz! Ha llegado una <b>versión nueva</b> del reino (' + esc(d.version || '') + '). Ya la tengo preparada: ¿actualizamos ahora?'
      : 'Psst… hay una versión nueva del reino (' + esc(d.version || '') + '). La estoy descargando; te aviso cuando esté lista.');
    caja.appendChild(cab); caja.appendChild(cuerpo);
    var bt = el('div', 'actu-bt');
    if (lista) {
      var si = el('button', 'btn ok', 'Actualizar ahora'); si.onclick = function () { Estado.guardar(); window.actualizador.instalar(); };
      var no = el('button', 'btn', 'Luego'); no.onclick = function () { caja.classList.remove('visible'); };
      bt.appendChild(si); bt.appendChild(no);
    } else { var ok = el('button', 'btn', 'Vale'); ok.onclick = function () { caja.classList.remove('visible'); }; bt.appendChild(ok); }
    caja.appendChild(bt);
    caja.classList.add('visible'); Audio2.sfx('hablar');
  }
  if (window.actualizador) window.actualizador.alRecibir(avisoActualizacion);

  function version() { try { return window.actualizador ? window.actualizador.version() : 'versión de pruebas'; } catch (e) { return '?'; } }
  root.Extras = { perfil: perfil, version: version, probarAviso: avisoActualizacion, init: function (c) { cfg = c; }, tienda: tienda, clasificacion: clasificacion, exportar: exportar, importar: importar, novedades: novedades, uid: uid, nube: nube, reportar: reportar, compartir: compartir, tengoSombrero: tengoSombrero, TIENDA: TIENDA, miTarjeta: miTarjeta };
})(window);
