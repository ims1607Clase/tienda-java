/* Extras del juego: música, ajustes, pausa, monedas, logros, taller del robot y estadísticas.
   Se carga antes de juego.js; juego.js llama a Extras.init({...}) con lo que necesita. */
(function (root) {
  'use strict';
  var $ = function (id) {
    return document.getElementById(id);
  };
  var C = null,
    prog = null;

  /* ---------- Catálogo ---------- */
  var COLORES = [
    { id: 'azul', nombre: 'Azul', v: 0x4dabf7, precio: 0 },
    { id: 'verde', nombre: 'Verde', v: 0x51cf66, precio: 0 },
    { id: 'rojo', nombre: 'Rojo', v: 0xff6b6b, precio: 20 },
    { id: 'naranja', nombre: 'Naranja', v: 0xffa94d, precio: 20 },
    { id: 'morado', nombre: 'Morado', v: 0xb197fc, precio: 40 },
    { id: 'rosa', nombre: 'Rosa', v: 0xf783ac, precio: 40 },
    { id: 'grafito', nombre: 'Grafito', v: 0x6c757d, precio: 60 },
    { id: 'oro', nombre: 'Oro', v: 0xffd43b, precio: 150 }
  ];
  var SOMBREROS = [
    { id: 'ninguno', nombre: 'Antena', ico: '📡', precio: 0 },
    { id: 'gorra', nombre: 'Gorra', ico: '🧢', precio: 30 },
    { id: 'casco', nombre: 'Casco', ico: '⛑️', precio: 40 },
    { id: 'fiesta', nombre: 'Fiesta', ico: '🥳', precio: 40 },
    { id: 'cocinero', nombre: 'Cocinero', ico: '👨‍🍳', precio: 50 },
    { id: 'copa', nombre: 'Chistera', ico: '🎩', precio: 80 },
    { id: 'corona', nombre: 'Corona', ico: '👑', precio: 200 }
  ];
  var LUCES = [
    { id: 'menta', nombre: 'Menta', v: 0x7dffb2, precio: 0 },
    { id: 'cian', nombre: 'Cian', v: 0x66d9e8, precio: 10 },
    { id: 'amarillo', nombre: 'Amarillo', v: 0xffe066, precio: 10 },
    { id: 'rosa', nombre: 'Rosa', v: 0xff8cc6, precio: 20 },
    { id: 'rojo', nombre: 'Rojo', v: 0xff6b6b, precio: 20 }
  ];
  var CAT = { color: COLORES, sombrero: SOMBREROS, luz: LUCES };
  function hex(n) {
    return '#' + ('000000' + n.toString(16)).slice(-6);
  }

  /* ---------- Logros ---------- */
  function mundosCompletos(u) {
    var l = C.NIVELES.filter(function (n) {
      return n.unidad === u;
    });
    return l.length > 0 && l.every(function (n) {
      return prog.hechos[n.id];
    });
  }
  function contar() {
    var h = 0,
      t = 0;
    C.NIVELES.forEach(function (n) {
      if (prog.hechos[n.id]) h++;
      if ((prog.estrellas[n.id] || 0) >= 3) t++;
    });
    return { hechos: h, tres: t, total: C.NIVELES.length };
  }
  function mundoTres(u) {
    var l = C.NIVELES.filter(function (n) {
      return n.unidad === u;
    });
    return l.length > 0 && l.every(function (n) {
      return (prog.estrellas[n.id] || 0) >= 3;
    });
  }
  var LOGROS = [
    { id: 'n1', ico: '🥇', nombre: 'Primer pedido', desc: 'Supera tu primer nivel.', tier: 1, m: 10, ok: function (c) { return c.hechos >= 1; } },
    { id: 'n5', ico: '🛒', nombre: 'Cliente habitual', desc: 'Supera 5 niveles.', tier: 1, m: 15, ok: function (c) { return c.hechos >= 5; } },
    { id: 'n10', ico: '📦', nombre: 'Tendero', desc: 'Supera 10 niveles.', tier: 1, m: 20, ok: function (c) { return c.hechos >= 10; } },
    { id: 'n25', ico: '🏪', nombre: 'Encargado', desc: 'Supera 25 niveles.', tier: 2, m: 40, ok: function (c) { return c.hechos >= 25; } },
    { id: 'n50', ico: '🏬', nombre: 'Gerente', desc: 'Supera 50 niveles.', tier: 2, m: 80, ok: function (c) { return c.hechos >= 50; } },
    { id: 'nTodos', ico: '🏆', nombre: 'Maestro de Java', desc: 'Supera todos los niveles disponibles.', tier: 3, m: 300, ok: function (c) { return c.hechos >= c.total; } },
    { id: 'e3', ico: '⭐', nombre: 'A la primera', desc: 'Consigue 3 estrellas en un nivel.', tier: 1, m: 10, ok: function (c) { return c.tres >= 1; } },
    { id: 'e3x10', ico: '🌟', nombre: 'Racha perfecta', desc: 'Consigue 3 estrellas en 10 niveles.', tier: 2, m: 50, ok: function (c) { return c.tres >= 10; } },
    { id: 'e3x30', ico: '💫', nombre: 'Sin una errata', desc: 'Consigue 3 estrellas en 30 niveles.', tier: 3, m: 150, ok: function (c) { return c.tres >= 30; } },
    { id: 'm1', ico: '🌱', nombre: 'Mundo 1 completado', desc: 'Termina el primer mundo.', tier: 1, m: 20, ok: function () { return mundosCompletos(1); } },
    { id: 'm2', ico: '🌿', nombre: 'Mundo 2 completado', desc: 'Termina el segundo mundo.', tier: 1, m: 20, ok: function () { return mundosCompletos(2); } },
    { id: 'm3', ico: '🤖', nombre: 'Robot programado', desc: 'Termina el mundo 3: has escrito tu propia clase Robot.', tier: 2, m: 40, ok: function () { return mundosCompletos(3); } },
    { id: 'm4', ico: '🧰', nombre: 'Mundo 4 completado', desc: 'Termina el cuarto mundo.', tier: 2, m: 40, ok: function () { return mundosCompletos(4); } },
    { id: 'm5', ico: '🧩', nombre: 'Mundo 5 completado', desc: 'Termina el quinto mundo.', tier: 2, m: 40, ok: function () { return mundosCompletos(5); } },
    { id: 'm6', ico: '🔧', nombre: 'Mundo 6 completado', desc: 'Termina el sexto mundo.', tier: 2, m: 40, ok: function () { return mundosCompletos(6); } },
    { id: 'm7', ico: '🧱', nombre: 'Mundo 7 completado', desc: 'Termina el séptimo mundo.', tier: 2, m: 40, ok: function () { return mundosCompletos(7); } },
    { id: 'm8', ico: '🚀', nombre: 'Mundo 8 completado', desc: 'Termina el octavo mundo.', tier: 2, m: 40, ok: function () { return mundosCompletos(8); } },
    { id: 'perfecto', ico: '💎', nombre: 'Mundo perfecto', desc: 'Consigue 3 estrellas en todos los niveles de un mundo.', tier: 3, m: 100, ok: function () { for (var u = 1; u <= 9; u++) if (mundoTres(u)) return true; return false; } },
    { id: 'ej50', ico: '▶️', nombre: 'Dale al play', desc: 'Ejecuta tu código 50 veces.', tier: 1, m: 15, ok: function () { return prog.stats.ejec >= 50; } },
    { id: 'ej250', ico: '⚙️', nombre: 'Máquina de compilar', desc: 'Ejecuta tu código 250 veces.', tier: 2, m: 50, ok: function () { return prog.stats.ejec >= 250; } },
    { id: 'fallo', ico: '🐞', nombre: 'Cazador de bugs', desc: 'Falla 10 veces: de los errores se aprende.', tier: 1, m: 10, ok: function () { return prog.stats.fallos >= 10; } },
    { id: 'pista', ico: '💡', nombre: 'Curioso', desc: 'Pide tu primera pista.', tier: 1, m: 5, ok: function () { return prog.stats.pistas >= 1; } },
    { id: 'sol', ico: '🧩', nombre: 'Mirar la solución', desc: 'Mira una solución (no pasa nada, pero se aprende más sin ella).', tier: 1, m: 0, ok: function () { return prog.stats.sol >= 1; } },
    { id: 'ric', ico: '🪙', nombre: 'Primer sueldo', desc: 'Gana 100 monedas en total.', tier: 1, m: 10, ok: function () { return prog.ganadas >= 100; } },
    { id: 'ric2', ico: '💰', nombre: 'Ahorrador', desc: 'Gana 500 monedas en total.', tier: 2, m: 50, ok: function () { return prog.ganadas >= 500; } },
    { id: 'taller', ico: '🎨', nombre: 'Estilo propio', desc: 'Cambia el aspecto de tu robot en el taller.', tier: 1, m: 10, ok: function () { return prog.stats.taller >= 1; } },
    { id: 'tiempo', ico: '⏱️', nombre: 'Una hora de código', desc: 'Juega durante una hora en total.', tier: 2, m: 40, ok: function () { return prog.stats.seg >= 3600; } }
  ];
  var TIER = ['', 'bronce', 'plata', 'oro'];
  var TIERN = ['', 'Bronce', 'Plata', 'Oro'];

  /* ---------- Avisos (toasts) ---------- */
  var colaToasts = [],
    mostrando = false;
  function toast(ico, titulo, texto) {
    colaToasts.push({ ico: ico, t: titulo, x: texto });
    if (!mostrando) siguienteToast();
  }
  function siguienteToast() {
    var d = colaToasts.shift();
    if (!d) {
      mostrando = false;
      return;
    }
    mostrando = true;
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<div class="ti">' + d.ico + '</div><div><small>' + (d.x ? '¡LOGRO DESBLOQUEADO!' : '') + '</small><b>' + d.t + '</b>' + (d.x ? '<span>' + d.x + '</span>' : '') + '</div>';
    $('toasts').appendChild(el);
    tono(784, 0.12, 'triangle', 0.08);
    tono(1047, 0.12, 'triangle', 0.08, 0.1);
    tono(1319, 0.3, 'triangle', 0.08, 0.2);
    setTimeout(function () {
      el.classList.add('fuera');
    }, 3600);
    setTimeout(function () {
      el.remove();
      siguienteToast();
    }, 4100);
  }
  function revisarLogros() {
    var c = contar(),
      nuevos = [];
    LOGROS.forEach(function (l) {
      if (!prog.logros[l.id] && l.ok(c)) {
        prog.logros[l.id] = Date.now();
        prog.monedas += l.m;
        prog.ganadas += l.m;
        nuevos.push(l);
        toast(l.ico, l.nombre, l.desc + (l.m ? ' <em>+' + l.m + ' 🪙</em>' : ''));
      }
    });
    if (nuevos.length) {
      C.guardar();
      pintarMonedas();
      revisarLogros(); /* una recompensa en monedas puede abrir otro logro */
    }
    return nuevos;
  }

  /* ---------- Audio: efectos y música de fondo (todo sintetizado) ---------- */
  var ctx = null,
    gEfx = null,
    gMus = null;
  function audio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      gEfx = ctx.createGain();
      gEfx.connect(ctx.destination);
      gMus = ctx.createGain();
      gMus.connect(ctx.destination);
      volumenes();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function volumenes() {
    if (!ctx) return;
    gEfx.gain.value = prog.mute ? 0 : prog.ajustes.efectos / 100;
    gMus.gain.value = prog.mute ? 0 : (prog.ajustes.musica / 100) * 0.55;
  }
  function tono(f, d, tipo, vol, retraso) {
    if (prog.mute || prog.ajustes.efectos <= 0) return;
    try {
      var a = audio();
      if (!a) return;
      var t = a.currentTime + (retraso || 0),
        o = a.createOscillator(),
        g = a.createGain();
      o.type = tipo || 'square';
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(vol || 0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g);
      g.connect(gEfx);
      o.start(t);
      o.stop(t + d + 0.02);
    } catch (e) {}
  }
  /* Música: acordes C - Am - F - G con arpegio, bajo y colchón suave (un bucle de 16 pulsos) */
  var NOTA = function (n) {
    return 440 * Math.pow(2, (n - 69) / 12);
  };
  var ACORDES = [
    [48, 60, 64, 67],
    [45, 57, 60, 64],
    [41, 53, 57, 60],
    [43, 55, 59, 62]
  ];
  var ARP = [0, 1, 2, 3, 2, 1, 2, 3];
  var mus = { on: false, t: 0, paso: 0, id: 0, modo: 'juego' };
  function nota(f, t, d, tipo, vol) {
    var o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = tipo;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g);
    g.connect(gMus);
    o.start(t);
    o.stop(t + d + 0.05);
  }
  function plan() {
    var seg = 60 / (mus.modo === 'menu' ? 84 : 104) / 2; /* corchea */
    while (mus.t < ctx.currentTime + 0.5) {
      var p = mus.paso,
        ac = ACORDES[Math.floor(p / 8) % 4],
        i = p % 8;
      if (i === 0) {
        nota(NOTA(ac[0]), mus.t, seg * 7.5, 'sine', 0.22);
        nota(NOTA(ac[1] + 12), mus.t, seg * 8, 'triangle', 0.045);
        nota(NOTA(ac[2] + 12), mus.t, seg * 8, 'triangle', 0.04);
      }
      if (i === 4 && mus.modo !== 'menu') nota(NOTA(ac[0]), mus.t, seg * 2, 'sine', 0.14);
      var n = ac[ARP[i]] + 12 + (mus.modo === 'menu' ? 12 : 0);
      nota(NOTA(n), mus.t, seg * 1.6, 'triangle', mus.modo === 'menu' ? 0.075 : 0.06);
      if (mus.modo === 'menu' && i % 4 === 2) nota(NOTA(ac[3] + 24), mus.t, seg * 1.2, 'sine', 0.04);
      mus.t += seg;
      mus.paso = (p + 1) % 32;
    }
  }
  function musica(encender, modo) {
    if (modo) mus.modo = modo;
    var quiere = encender && !prog.mute && prog.ajustes.musica > 0;
    if (quiere && !mus.on) {
      if (!audio()) return;
      mus.on = true;
      mus.t = ctx.currentTime + 0.1;
      mus.paso = 0;
      mus.id = setInterval(function () {
        try {
          plan();
        } catch (e) {}
      }, 120);
    } else if (!quiere && mus.on) {
      mus.on = false;
      clearInterval(mus.id);
    }
  }
  var musicaDeseada = true;
  function refrescarMusica() {
    volumenes();
    musica(musicaDeseada);
  }

  /* ---------- Monedas ---------- */
  function pintarMonedas() {
    document.querySelectorAll('.monedas-v').forEach(function (e) {
      e.textContent = prog.monedas;
    });
  }

  /* ---------- Ventana global ---------- */
  var cierraG = null;
  function abrirG(html, alCerrar) {
    $('modalGCaja').innerHTML = html;
    $('modalG').hidden = false;
    cierraG = alCerrar || null;
  }
  function cerrarG() {
    if ($('modalG').hidden) return;
    $('modalG').hidden = true;
    var f = cierraG;
    cierraG = null;
    if (f) f();
  }
  function btn(id, fn) {
    var e = $(id);
    if (e) e.onclick = function () {
      tono(520, 0.06, 'triangle', 0.06);
      fn();
    };
  }

  /* ---------- Ajustes ---------- */
  function aplicarAjustes() {
    document.documentElement.style.setProperty('--fed', prog.ajustes.fuente + 'px');
    volumenes();
    var v = $('velocidad');
    if (v && prog.ajustes.velocidad) v.value = String(prog.ajustes.velocidad);
  }
  function ajustes(desdePausa) {
    var a = prog.ajustes;
    abrirG(
      '<h3>⚙️ Ajustes</h3>' +
        '<div class="aj"><label>🎵 Música <b id="vM">' + a.musica + '</b>%</label><input type="range" id="rM" min="0" max="100" step="5" value="' + a.musica + '"></div>' +
        '<div class="aj"><label>🔊 Efectos <b id="vE">' + a.efectos + '</b>%</label><input type="range" id="rE" min="0" max="100" step="5" value="' + a.efectos + '"></div>' +
        '<div class="aj"><label>🔇 Silenciar todo</label><input type="checkbox" id="cMute"' + (prog.mute ? ' checked' : '') + '></div>' +
        '<div class="aj"><label>⌨️ Tamaño del código <b id="vF">' + a.fuente + '</b> px</label><input type="range" id="rF" min="12" max="22" step="1" value="' + a.fuente + '"></div>' +
        '<div class="aj"><label>⏩ Velocidad del robot</label><select id="sV">' +
        [['700', 'Lenta'], ['350', 'Normal'], ['120', 'Rápida'], ['30', 'Muy rápida']].map(function (o) {
          return '<option value="' + o[0] + '"' + (String(a.velocidad) === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join('') + '</select></div>' +
        '<div class="aj"><label>🖥️ Pantalla completa</label><button class="gbtn peq" id="bFS">Alternar</button></div>' +
        '<div class="aj"><label>🗑️ Borrar todo el progreso</label><button class="gbtn peq rojo" id="bBorrar">Borrar</button></div>' +
        '<div class="fila"><button class="gbtn verde" id="bOk">' + (desdePausa ? '◀ Volver' : 'Listo') + '</button></div>'
    );
    $('rM').oninput = function () {
      a.musica = +this.value;
      $('vM').textContent = a.musica;
      refrescarMusica();
      C.guardar();
    };
    $('rE').oninput = function () {
      a.efectos = +this.value;
      $('vE').textContent = a.efectos;
      volumenes();
      C.guardar();
    };
    $('rE').onchange = function () {
      tono(988, 0.09, 'square', 0.05);
    };
    $('cMute').onchange = function () {
      prog.mute = this.checked;
      C.guardar();
      C.pintarSonido();
      refrescarMusica();
    };
    $('rF').oninput = function () {
      a.fuente = +this.value;
      $('vF').textContent = a.fuente;
      aplicarAjustes();
      C.guardar();
    };
    $('sV').onchange = function () {
      a.velocidad = +this.value;
      aplicarAjustes();
      C.guardar();
    };
    btn('bFS', function () {
      try {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
      } catch (e) {}
    });
    var b = $('bBorrar');
    b.onclick = function () {
      if (b.getAttribute('data-s') !== '1') {
        b.setAttribute('data-s', '1');
        b.textContent = '¿Seguro? Pulsa otra vez';
        setTimeout(function () {
          b.removeAttribute('data-s');
          b.textContent = 'Borrar';
        }, 3000);
        return;
      }
      try {
        Object.keys(localStorage).forEach(function (k) {
          if (k.indexOf(C.clave) === 0) localStorage.removeItem(k);
        });
      } catch (e) {}
      location.reload();
    };
    btn('bOk', function () {
      cerrarG();
      if (desdePausa) pausa();
    });
  }

  /* ---------- Estadísticas ---------- */
  function fmtTiempo(s) {
    var h = Math.floor(s / 3600),
      m = Math.floor((s % 3600) / 60);
    return h ? h + ' h ' + m + ' min' : m + ' min';
  }
  function estadisticas() {
    var c = contar(),
      st = prog.stats,
      est = 0;
    C.NIVELES.forEach(function (n) {
      est += prog.estrellas[n.id] || 0;
    });
    var mundos = 0;
    for (var u = 1; u <= 9; u++) if (mundosCompletos(u)) mundos++;
    var fila = function (i, t, v) {
      return '<div class="est-f"><span>' + i + '</span><em>' + t + '</em><b>' + v + '</b></div>';
    };
    abrirG(
      '<h3>📊 Estadísticas</h3><div class="est-g">' +
        fila('✅', 'Niveles superados', c.hechos + ' / ' + c.total) +
        fila('⭐', 'Estrellas', est + ' / ' + c.total * 3) +
        fila('🌍', 'Mundos completados', mundos) +
        fila('▶️', 'Veces que has ejecutado', st.ejec) +
        fila('🐞', 'Fallos (de ahí se aprende)', st.fallos) +
        fila('💡', 'Pistas pedidas', st.pistas) +
        fila('🪙', 'Monedas ganadas en total', prog.ganadas) +
        fila('🏆', 'Logros', Object.keys(prog.logros).length + ' / ' + LOGROS.length) +
        fila('⏱️', 'Tiempo jugado', fmtTiempo(st.seg)) +
        '</div><div class="fila"><button class="gbtn verde" id="bOk">Cerrar</button></div>'
    );
    btn('bOk', cerrarG);
  }
  function creditos() {
    abrirG(
      '<h3>🏪 Tienda Java</h3><p>Un juego para aprender Java programando de verdad.</p><p>Programación · 1º DAM<br>Basado en los apuntes del profesor.</p>' +
        '<p class="peq-t">Hecho con Electron y Three.js. El intérprete de Java del juego es propio, por eso las órdenes del robot funcionan sin instalar nada.</p>' +
        '<div class="fila"><button class="gbtn verde" id="bOk">Cerrar</button></div>'
    );
    btn('bOk', cerrarG);
  }

  /* ---------- Pausa ---------- */
  var enPausa = false;
  function pausa() {
    if (enPausa && !$('modalG').hidden) return;
    enPausa = true;
    C.parar();
    abrirG(
      '<h3>⏸ Pausa</h3><div class="menu-v">' +
        '<button class="gbtn verde" id="pCont">▶ Continuar</button>' +
        '<button class="gbtn" id="pRein">↺ Reiniciar el nivel</button>' +
        '<button class="gbtn" id="pAj">⚙️ Ajustes</button>' +
        '<button class="gbtn" id="pMapa">🗺️ Elegir otro nivel</button>' +
        '<button class="gbtn" id="pTit">🏠 Menú principal</button></div>',
      function () {
        enPausa = false;
      }
    );
    btn('pCont', cerrarG);
    btn('pRein', function () {
      cerrarG();
      C.reiniciarNivel();
    });
    btn('pAj', function () {
      enPausa = true;
      $('modalG').hidden = true;
      cierraG = null;
      ajustes(true);
    });
    btn('pMapa', function () {
      cerrarG();
      C.irMapa();
    });
    btn('pTit', function () {
      cerrarG();
      C.pantalla('pTitulo');
      menuMusica();
    });
  }

  /* ---------- Pantalla de logros ---------- */
  function pintarLogros() {
    var n = Object.keys(prog.logros).length;
    $('logrosCont').textContent = n + ' / ' + LOGROS.length;
    var h = '';
    LOGROS.forEach(function (l) {
      var ok = !!prog.logros[l.id];
      h +=
        '<div class="logro ' + TIER[l.tier] + (ok ? ' ganado' : '') + '"><div class="copa">' + (ok ? l.ico : '🔒') + '</div><div class="lt"><b>' + (ok ? l.nombre : l.nombre) + '</b><span>' + l.desc + '</span><small>' + TIERN[l.tier] + (l.m ? ' · +' + l.m + ' 🪙' : '') + '</small></div></div>';
    });
    $('logrosLista').innerHTML = h;
  }
  function irLogros() {
    pintarLogros();
    C.pantalla('pLogros');
  }

  /* ---------- Taller del robot ---------- */
  var tallerPestana = 'color',
    prueba = null;
  function poseido(k, it) {
    return it.precio === 0 || !!prog.compras[k + ':' + it.id];
  }
  function aspectoGuardado() {
    return prog.aspecto;
  }
  function aplicarAspecto(a, dibujar) {
    if (!root.Escena) return;
    var col = COLORES.filter(function (x) { return x.id === a.color; })[0] || COLORES[0],
      luz = LUCES.filter(function (x) { return x.id === a.luz; })[0] || LUCES[0];
    root.Escena.aspecto({ color: col.v, sombrero: a.sombrero, luz: luz.v });
  }
  function irTaller() {
    prueba = { color: prog.aspecto.color, sombrero: prog.aspecto.sombrero, luz: prog.aspecto.luz };
    C.pantalla('pTaller');
    pintarTaller();
    setTimeout(function () {
      if (root.Escena && root.Escena.disponible) {
        root.Escena.montarTaller($('tallerEscena'));
        aplicarAspecto(prueba);
        $('tallerSin').hidden = true;
      } else $('tallerSin').hidden = false;
    }, 60);
  }
  function salirTaller() {
    if (root.Escena && root.Escena.disponible) {
      aplicarAspecto(prog.aspecto);
      root.Escena.salirTaller();
    }
    C.pantalla('pTitulo');
  }
  function pintarTaller() {
    pintarMonedas();
    var tabs = [['color', '🎨 Color'], ['sombrero', '🎩 Sombrero'], ['luz', '👀 Luces']];
    var h = '<div class="tabs-t">' + tabs.map(function (t) {
      return '<button class="tab-t' + (t[0] === tallerPestana ? ' on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div><div class="items-t">';
    CAT[tallerPestana].forEach(function (it) {
      var tengo = poseido(tallerPestana, it),
        puesto = prog.aspecto[tallerPestana] === it.id,
        probando = prueba[tallerPestana] === it.id;
      var muestra = it.v !== undefined ? '<i class="muestra" style="background:' + hex(it.v) + '"></i>' : '<i class="muestra ico">' + it.ico + '</i>';
      h +=
        '<button class="item-t' + (probando ? ' sel' : '') + (tengo ? '' : ' bloq') + '" data-i="' + it.id + '">' + muestra + '<b>' + it.nombre + '</b><small>' +
        (puesto ? '✔ Puesto' : tengo ? 'Tuyo' : '🪙 ' + it.precio) + '</small></button>';
    });
    h += '</div>';
    var sel = CAT[tallerPestana].filter(function (x) { return x.id === prueba[tallerPestana]; })[0];
    var tengoSel = sel && poseido(tallerPestana, sel);
    var accion = '';
    if (sel) {
      if (prog.aspecto[tallerPestana] === sel.id) accion = '<button class="gbtn" disabled>✔ Ya lo llevas</button>';
      else if (tengoSel) accion = '<button class="gbtn verde" id="tPoner">Ponérselo</button>';
      else if (prog.monedas >= sel.precio) accion = '<button class="gbtn naranja" id="tComprar">Comprar por 🪙 ' + sel.precio + '</button>';
      else accion = '<button class="gbtn" disabled>Te faltan ' + (sel.precio - prog.monedas) + ' 🪙</button>';
    }
    h += '<div class="accion-t">' + accion + '</div>';
    $('tallerPanel').innerHTML = h;
    Array.prototype.forEach.call($('tallerPanel').querySelectorAll('.tab-t'), function (b) {
      b.onclick = function () {
        tono(520, 0.05, 'triangle', 0.05);
        tallerPestana = b.getAttribute('data-t');
        pintarTaller();
      };
    });
    Array.prototype.forEach.call($('tallerPanel').querySelectorAll('.item-t'), function (b) {
      b.onclick = function () {
        tono(660, 0.05, 'triangle', 0.05);
        prueba[tallerPestana] = b.getAttribute('data-i');
        aplicarAspecto(prueba);
        pintarTaller();
      };
    });
    if ($('tPoner'))
      $('tPoner').onclick = function () {
        prog.aspecto[tallerPestana] = prueba[tallerPestana];
        prog.stats.taller++;
        C.guardar();
        tono(988, 0.09, 'square', 0.05);
        if (root.Escena) root.Escena.celebrarTaller();
        pintarTaller();
        revisarLogros();
      };
    if ($('tComprar'))
      $('tComprar').onclick = function () {
        prog.monedas -= sel.precio;
        prog.compras[tallerPestana + ':' + sel.id] = true;
        prog.aspecto[tallerPestana] = sel.id;
        prog.stats.taller++;
        C.guardar();
        SONIDO_COMPRA();
        if (root.Escena) root.Escena.celebrarTaller();
        pintarTaller();
        revisarLogros();
      };
  }
  function SONIDO_COMPRA() {
    tono(988, 0.09, 'square', 0.05);
    tono(1319, 0.2, 'square', 0.05, 0.09);
  }

  /* ---------- Menú principal ---------- */
  function menuMusica() {
    musicaDeseada = true;
    musica(true, 'menu');
  }
  function pintarMenu() {
    var hechos = contar().hechos;
    var b = $('btnJugar');
    if (b) b.textContent = hechos ? '▶ CONTINUAR' : '▶ JUGAR AHORA';
    pintarMonedas();
  }

  /* ---------- Arranque ---------- */
  function init(cfg) {
    C = cfg;
    prog = cfg.prog;
    prog.monedas = prog.monedas || 0;
    prog.ganadas = prog.ganadas || 0;
    prog.compras = prog.compras || {};
    prog.logros = prog.logros || {};
    prog.aspecto = prog.aspecto || { color: 'azul', sombrero: 'ninguno', luz: 'menta' };
    prog.stats = prog.stats || {};
    ['ejec', 'fallos', 'pistas', 'sol', 'seg', 'taller'].forEach(function (k) {
      prog.stats[k] = prog.stats[k] || 0;
    });
    prog.ajustes = prog.ajustes || {};
    var d = { musica: 50, efectos: 80, fuente: 14, velocidad: 350 };
    for (var k in d) if (prog.ajustes[k] === undefined) prog.ajustes[k] = d[k];
    aplicarAspecto(prog.aspecto);
    aplicarAjustes();
    pintarMonedas();
    pintarMenu();

    btn('btnLogros', irLogros);
    btn('btnLogrosVolver', function () {
      C.pantalla('pTitulo');
    });
    btn('btnTaller', irTaller);
    btn('btnTallerVolver', salirTaller);
    btn('btnAjustes', function () {
      ajustes(false);
    });
    btn('btnStats', estadisticas);
    btn('btnCreditos', creditos);
    btn('btnPausa', pausa);
    $('modalG').addEventListener('mousedown', function (e) {
      if (e.target === $('modalG') && !enPausa) cerrarG();
    });
    window.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('modalG').hidden) {
        cerrarG();
        return;
      }
      if (!$('pJuego').hidden && $('modal').hidden) pausa();
      else if ($('modal') && !$('modal').hidden) C.cerrarModal();
    });
    /* la música arranca con el primer clic (los navegadores no permiten sonar antes) */
    var primera = function () {
      window.removeEventListener('pointerdown', primera);
      window.removeEventListener('keydown', primera);
      menuMusica();
    };
    window.addEventListener('pointerdown', primera);
    window.addEventListener('keydown', primera);
    /* tiempo jugado: solo cuenta con la ventana visible */
    setInterval(function () {
      if (!document.hidden) {
        prog.stats.seg += 5;
        C.guardar();
      }
    }, 5000);
    revisarLogros();
  }

  root.Extras = {
    init: init,
    tono: tono,
    musica: function (modo) {
      musicaDeseada = true;
      musica(true, modo);
    },
    refrescarMusica: refrescarMusica,
    menuAbierto: pintarMenu,
    pintarMonedas: pintarMonedas,
    /* eventos del juego */
    ejecutar: function (ok) {
      prog.stats.ejec++;
      if (!ok) prog.stats.fallos++;
      C.guardar();
      revisarLogros();
    },
    pista: function () {
      prog.stats.pistas++;
      C.guardar();
      revisarLogros();
    },
    solucion: function () {
      prog.stats.sol++;
      C.guardar();
      revisarLogros();
    },
    /* nivel superado: devuelve las monedas ganadas ahora */
    victoria: function (viejo, nuevo) {
      var m = viejo ? Math.max(0, nuevo - viejo) * 10 : 10 + nuevo * 10;
      prog.monedas += m;
      prog.ganadas += m;
      C.guardar();
      pintarMonedas();
      revisarLogros();
      return m;
    },
    pausa: pausa,
    LOGROS: LOGROS
  };
})(window);
