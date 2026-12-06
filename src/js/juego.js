/* ============================================================
   PANTALLA DEL JUEGO
   Conecta todo: lista de niveles, misión, editor, campo animado, consola y progreso.
   La lógica del robot está en mundo.js y la corrección en evaluador.js (aquí solo se dibuja).
   Secciones: 1 utilidades · 2 progreso · 3 editor · 4 campo (dibujo) · 5 ejecución · 6 paneles · 7 arranque
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 1. Utilidades ---------- */
  function $(id) {
    return document.getElementById(id);
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var CHULETA = [
    ['Mover', 'mover(); &nbsp; mover(n);'],
    ['Girar', 'girarIzquierda(); &nbsp; girarDerecha();'],
    ['En la tienda', 'coger(); &nbsp; entregar();'],
    ['Sensores (boolean)', 'hayPared() &nbsp; hayCliente()'],
    ['Datos (int)', 'productoDelante() &nbsp; pedido(i) &nbsp; cuantosPide() &nbsp; getBolsa() &nbsp; getX() &nbsp; getY() &nbsp; getAncho() &nbsp; getAlto() &nbsp; getDinero()'],
    ['Productos', 'TOMATE = 1 (2 €) &nbsp; PAN = 2 (1 €) &nbsp; REFRESCO = 3 (3 €) &nbsp; CALABAZA = 4 (4 €)'],
    ['Delante de ti (productoDelante)', '0 nada · 1 a 4 estantería · 5 caja · 6 pared']
  ];

  /* ---------- 2. Progreso (se guarda en el propio ordenador) ---------- */
  var CLAVE = 'granja-java-v1';
  var prog = { hechos: {} };
  try {
    var guardado = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (guardado && guardado.hechos) prog = guardado;
  } catch (e) {}
  function guardarProg() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(prog));
    } catch (e) {}
  }
  function leerCodigo(id) {
    try {
      return localStorage.getItem(CLAVE + '-codigo-' + id);
    } catch (e) {
      return null;
    }
  }
  function guardarCodigo(id, txt) {
    try {
      localStorage.setItem(CLAVE + '-codigo-' + id, txt);
    } catch (e) {}
  }

  /* ---------- 3. Editor de código ---------- */
  var JKW =
    /(\/\/.*$)|("(?:[^"\\\n]|\\.)*")|('(?:[^'\\\n]|\\.)')|\b(if|else|switch|case|default|break|continue|return|for|while|do|int|double|float|long|short|byte|char|boolean|final|public|private|protected|class|static|void|new|true|false|null|try|catch|finally|throw|throws|import)\b|\b(\d+(?:\.\d+)?)\b/gm;
  function resaltar(code) {
    return esc(code).replace(JKW, function (m, c, s, ch, k, n) {
      return c
        ? '<span class="c">' + c + '</span>'
        : s || ch
          ? '<span class="s">' + (s || ch) + '</span>'
          : k
            ? '<span class="k">' + k + '</span>'
            : '<span class="n">' + n + '</span>';
    });
  }
  var ta = $('ta'),
    hl = $('hl'),
    gut = $('gut'),
    wrap = $('wrap');
  var lineaActiva = 0;

  function pintarEditor() {
    hl.innerHTML = resaltar(ta.value) + '\n';
    var n = ta.value.split('\n').length,
      g = '';
    for (var i = 1; i <= n; i++) g += '<span class="lin' + (i === lineaActiva ? ' act' : '') + '">' + i + '</span>';
    gut.innerHTML = g;
    gut.scrollTop = wrap.scrollTop;
  }
  function marcarLinea(n) {
    if (n === lineaActiva) return;
    lineaActiva = n;
    pintarEditor();
  }
  ta.addEventListener('input', function () {
    pintarEditor();
    if (nivel) guardarCodigo(nivel.id, ta.value);
  });
  wrap.addEventListener('scroll', function () {
    gut.scrollTop = wrap.scrollTop;
  });
  ta.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      insertar('    ');
    } else if (e.key === 'Enter' && !e.ctrlKey) {
      e.preventDefault();
      var antes = ta.value.slice(0, ta.selectionStart),
        linea = antes.slice(antes.lastIndexOf('\n') + 1),
        sangria = (linea.match(/^\s*/) || [''])[0];
      if (/\{\s*$/.test(linea)) sangria += '    ';
      insertar('\n' + sangria);
    } else if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault();
      ejecutar();
    }
  });
  function insertar(txt) {
    var a = ta.selectionStart,
      b = ta.selectionEnd;
    ta.value = ta.value.slice(0, a) + txt + ta.value.slice(b);
    ta.selectionStart = ta.selectionEnd = a + txt.length;
    ta.dispatchEvent(new Event('input'));
  }

  /* ---------- 4. Campo (dibujo en canvas) ---------- */
  var lienzo = $('lienzo'),
    cx = lienzo.getContext('2d');
  var es3d = Escena.iniciar($('escena3d'), $('burbuja'), $('flotantes'));
  if (!es3d) {
    $('escena3d').style.display = 'none';
    lienzo.hidden = false;
  }
  var EMOJI = 'Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif';

  var CARAS = ['🧑', '👩', '👨', '👵', '👴', '🧒', '🧔', '👱'];
  function rr(x, y, w, h, r) {
    cx.beginPath();
    cx.moveTo(x + r, y);
    cx.arcTo(x + w, y, x + w, y + h, r);
    cx.arcTo(x + w, y + h, x, y + h, r);
    cx.arcTo(x, y + h, x, y, r);
    cx.arcTo(x, y, x + w, y, r);
    cx.closePath();
  }
  function emojiTxt(txt, x, y, px) {
    cx.font = Math.round(px) + 'px ' + EMOJI;
    cx.fillText(txt, x, y);
  }

  function dibujar(f) {
    /* f = { grid, x, y, d, bolsa, cli } — los clientes salen del caso que se está viendo */
    var clientes = (nivel && nivel.casos[casoVista].clientes) || [];
    var dpr = window.devicePixelRatio || 1,
      W = lienzo.clientWidth,
      H = lienzo.clientHeight;
    if (lienzo.width !== Math.round(W * dpr) || lienzo.height !== Math.round(H * dpr)) {
      lienzo.width = Math.round(W * dpr);
      lienzo.height = Math.round(H * dpr);
    }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    var filas = f.grid.length,
      cols = Math.max.apply(
        null,
        f.grid.map(function (r) {
          return r.length;
        })
      );
    var t = Math.floor(Math.min((W - 24) / cols, (H - 24) / filas, 78));
    var ox = Math.round((W - t * cols) / 2),
      oy = Math.round((H - t * filas) / 2);
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    var cajaX = -1,
      cajaY = -1;

    /* suelo y paredes */
    for (var y = 0; y < filas; y++) {
      for (var x = 0; x < f.grid[y].length; x++) {
        var c = f.grid[y][x],
          px = ox + x * t,
          py = oy + y * t;
        cx.fillStyle = (x + y) % 2 ? '#efe3c6' : '#e7d9b8';
        cx.fillRect(px, py, t, t);
        if (c === '#') {
          cx.fillStyle = '#4b5870';
          cx.fillRect(px, py, t, t);
          cx.fillStyle = '#6f7f9c';
          cx.fillRect(px, py, t, t * 0.26);
          cx.fillStyle = 'rgba(0,0,0,.18)';
          cx.fillRect(px, py + t * 0.26, t, 3);
        }
      }
    }
    /* estanterías y caja (con sombra) */
    for (y = 0; y < filas; y++) {
      for (x = 0; x < f.grid[y].length; x++) {
        c = f.grid[y][x];
        px = ox + x * t;
        py = oy + y * t;
        var prod = { t: '🍅', p: '🍞', r: '🥤', c: '🎃' }[c];
        if (prod) {
          cx.fillStyle = 'rgba(0,0,0,.22)';
          rr(px + 4, py + 7, t - 6, t - 6, 8);
          cx.fill();
          cx.fillStyle = '#8f5f33';
          rr(px + 2, py + 3, t - 4, t - 5, 8);
          cx.fill();
          cx.fillStyle = '#b57d47';
          rr(px + 2, py + 3, t - 4, t * 0.62, 8);
          cx.fill();
          cx.fillStyle = '#7a4f28';
          cx.fillRect(px + 6, py + t * 0.5, t - 12, 3);
          var e = t * 0.27;
          emojiTxt(prod, px + t * 0.28, py + t * 0.3, e);
          emojiTxt(prod, px + t * 0.5, py + t * 0.3, e);
          emojiTxt(prod, px + t * 0.72, py + t * 0.3, e);
          emojiTxt(prod, px + t * 0.39, py + t * 0.72, e);
          emojiTxt(prod, px + t * 0.61, py + t * 0.72, e);
        } else if (c === 'X') {
          cajaX = x;
          cajaY = y;
          cx.fillStyle = 'rgba(0,0,0,.22)';
          rr(px + 4, py + 8, t - 6, t - 8, 8);
          cx.fill();
          cx.fillStyle = '#2f7f86';
          rr(px + 2, py + t * 0.36, t - 4, t * 0.62, 8);
          cx.fill();
          cx.fillStyle = '#58b7bd';
          rr(px + 2, py + t * 0.36, t - 4, t * 0.26, 8);
          cx.fill();
          emojiTxt('🧾', px + t * 0.5, py + t * 0.78, t * 0.3);
        }
      }
    }
    /* cliente en la caja, con su pedido */
    if (cajaX >= 0 && f.cli < clientes.length) {
      var cxp = ox + cajaX * t + t / 2,
        cyp = oy + cajaY * t;
      emojiTxt(CARAS[f.cli % CARAS.length], cxp, cyp + t * 0.22, t * 0.6);
      var pedido = clientes[f.cli],
        bw = Math.max(t * 0.7, pedido.length * t * 0.34 + t * 0.2),
        by = cyp - t * 0.5,
        bx = Math.min(Math.max(cxp - bw / 2, ox), ox + t * cols - bw);
      cx.fillStyle = 'rgba(0,0,0,.2)';
      rr(bx + 2, by + 3, bw, t * 0.46, 9);
      cx.fill();
      cx.fillStyle = '#ffffff';
      rr(bx, by, bw, t * 0.46, 9);
      cx.fill();
      pedido.forEach(function (n, i) {
        emojiTxt(Mundo.PRODUCTOS[n].icono, bx + t * 0.2 + t * 0.34 * (i + 0.5), by + t * 0.24, t * 0.3);
      });
    }
    /* robot (se dibuja mirando a la derecha y se gira) */
    var rx = ox + f.x * t + t / 2,
      ry = oy + f.y * t + t / 2;
    cx.fillStyle = 'rgba(0,0,0,.25)';
    cx.beginPath();
    cx.ellipse(rx, ry + t * 0.3, t * 0.3, t * 0.1, 0, 0, 6.3);
    cx.fill();
    cx.save();
    cx.translate(rx, ry);
    cx.rotate([-Math.PI / 2, 0, Math.PI / 2, Math.PI][f.d]);
    cx.fillStyle = '#2b6cb0';
    rr(-t * 0.32, -t * 0.32, t * 0.64, t * 0.64, t * 0.16);
    cx.fill();
    cx.fillStyle = '#4dabf7';
    rr(-t * 0.3, -t * 0.34, t * 0.6, t * 0.56, t * 0.16);
    cx.fill();
    cx.fillStyle = '#10243a';
    rr(-t * 0.02, -t * 0.22, t * 0.3, t * 0.4, t * 0.1);
    cx.fill();
    cx.fillStyle = '#7dffb2';
    cx.beginPath();
    cx.arc(t * 0.1, -t * 0.08, t * 0.05, 0, 6.3);
    cx.arc(t * 0.1, t * 0.08, t * 0.05, 0, 6.3);
    cx.fill();
    cx.fillStyle = '#ffb454';
    cx.beginPath();
    cx.moveTo(t * 0.46, 0);
    cx.lineTo(t * 0.33, -t * 0.09);
    cx.lineTo(t * 0.33, t * 0.09);
    cx.closePath();
    cx.fill();
    cx.restore();
    /* bolsa del robot */
    if (f.bolsa && f.bolsa.length) {
      var gw = f.bolsa.length * t * 0.3 + t * 0.2;
      cx.fillStyle = '#ffffff';
      rr(rx - gw / 2, ry - t * 0.78, gw, t * 0.4, 8);
      cx.fill();
      cx.strokeStyle = '#c9b88f';
      cx.stroke();
      f.bolsa.forEach(function (n, i) {
        emojiTxt(Mundo.PRODUCTOS[n].icono, rx - gw / 2 + t * 0.1 + t * 0.3 * (i + 0.5), ry - t * 0.58, t * 0.27);
      });
    }
    if (f.evento === 'entregar' && cajaX >= 0) {
      emojiTxt('💶', ox + cajaX * t + t / 2, oy + cajaY * t - t * 0.3, t * 0.5);
    }
  }

  function pintarHud(f) {
    var clientes = (nivel && nivel.casos[casoVista].clientes) || [];
    var cola = '';
    for (var i = f.cli; i < clientes.length; i++) cola += CARAS[i % CARAS.length];
    $('hud').innerHTML =
      '<span>🧺 Bolsa: <b>' +
      f.bolsa.length +
      '</b>/3</span><span>💶 Dinero: <b>' +
      f.dinero +
      ' €</b></span>' +
      (clientes.length
        ? '<span>🛒 Atendidos: <b>' + f.servidos + '</b>/' + clientes.length + '</span><span>Cola: ' + (cola || '—') + '</span>'
        : '') +
      '<span>Posición: (' +
      f.x +
      ', ' +
      f.y +
      ')</span>';
  }

  window.addEventListener('resize', function () {
    if (vista && !es3d) dibujar(vista);
  });

  /* ---------- 5. Ejecución y animación ---------- */
  var nivel = null,
    evaluacion = null,
    casoVista = 0,
    vista = null,
    temporizador = null,
    intentos = 0;

  function fotoInicial(caso) {
    var est = Mundo.crearEstado(caso);
    return {
      grid: est.grid.map(function (f) {
        return f.join('');
      }),
      x: est.x,
      y: est.y,
      d: est.d,
      bolsa: [],
      cli: 0,
      servidos: 0,
      dinero: 0,
      evento: ''
    };
  }
  function mostrar(f, dur) {
    vista = f;
    if (es3d) Escena.ir(f, dur || 0);
    else dibujar(f);
    pintarHud(f);
  }

  function parar() {
    if (temporizador) clearInterval(temporizador);
    temporizador = null;
    $('btnStop').disabled = true;
  }

  function pintarTabs() {
    var h = '';
    var n = nivel.casos.length;
    if (n > 1 || evaluacion) {
      for (var i = 0; i < n; i++) {
        var estado = evaluacion && evaluacion.corridas[i] ? (evaluacion.corridas[i].ok ? ' ok' : ' mal') : '';
        h +=
          '<button class="tab' +
          (i === casoVista ? ' act' : '') +
          estado +
          '" data-i="' +
          i +
          '">' +
          (n > 1 ? 'Caso ' + (i + 1) : 'Campo') +
          '</button>';
      }
    } else {
      h = '<span class="vel">Campo</span>';
    }
    $('tabsCaso').innerHTML = h;
  }
  $('tabsCaso').addEventListener('click', function (e) {
    var b = e.target.closest('.tab');
    if (!b) return;
    casoVista = +b.getAttribute('data-i');
    pintarTabs();
    verCaso();
  });

  /* Muestra un caso: si ya se ejecutó, lo anima; si no, enseña el campo inicial. */
  function verCaso() {
    parar();
    marcarLinea(0);
    var caso = nivel.casos[casoVista];
    var ini = fotoInicial(caso);
    if (es3d) {
      Escena.pedidos(caso.clientes || []);
      Escena.cargar(ini.grid, (caso.clientes || []).length, ini);
    }
    mostrar(ini);
    var c = evaluacion && evaluacion.corridas[casoVista];
    pintarConsola(c);
    if (!c) return;
    var frames = c.r.frames,
      i = 0;
    $('btnStop').disabled = false;
    temporizador = setInterval(
      function () {
        if (i >= frames.length) {
          parar();
          marcarLinea(0);
          return;
        }
        var f = frames[i++];
        mostrar(f, +$('velocidad').value * 0.9);
        marcarLinea(f.linea || 0);
      },
      +$('velocidad').value
    );
  }

  function pintarConsola(c) {
    var h = '';
    if (c) {
      h += esc(c.r.salida);
      var fallo = Mundo.motivoFallo(c.r);
      if (fallo) h += (h && !/\n$/.test(h) ? '\n' : '') + '<span class="e">' + esc(fallo) + '</span>';
    }
    $('consola').innerHTML = h || '<span style="color:#547063">La consola aparecerá aquí cuando ejecutes.</span>';
  }

  function ejecutar() {
    if (!nivel) return;
    parar();
    intentos++;
    evaluacion = Evaluador.evaluar(nivel, ta.value);
    casoVista = evaluacion.caso >= 0 ? evaluacion.caso : 0;
    var r = $('resultado');
    r.textContent = evaluacion.mensaje + (evaluacion.ok && nivel.desbloquea ? '  🔓 Has desbloqueado: ' + nivel.desbloquea : '');
    r.className = 'resultado ' + (evaluacion.ok ? 'ok' : 'mal');
    if (evaluacion.ok) {
      prog.hechos[nivel.id] = true;
      guardarProg();
      pintarLista();
      var sig = siguienteNivel();
      $('btnSig').hidden = !sig;
    } else {
      $('btnSig').hidden = true;
      if (intentos >= 3) mostrarSolucionBoton();
    }
    pintarTabs();
    verCaso();
  }
  $('btnRun').addEventListener('click', ejecutar);
  $('btnStop').addEventListener('click', function () {
    parar();
  });
  $('velocidad').addEventListener('change', function () {
    if (evaluacion) verCaso();
  });
  $('btnReset').addEventListener('click', function () {
    var b = $('btnReset');
    if (b.getAttribute('data-sure') !== '1') {
      b.setAttribute('data-sure', '1');
      b.textContent = '¿Seguro? Se borra tu código';
      setTimeout(function () {
        b.removeAttribute('data-sure');
        b.textContent = '↺ Código inicial';
      }, 2500);
      return;
    }
    b.removeAttribute('data-sure');
    b.textContent = '↺ Código inicial';
    ta.value = nivel.inicio;
    guardarCodigo(nivel.id, ta.value);
    pintarEditor();
  });
  $('btnSig').addEventListener('click', function () {
    var s = siguienteNivel();
    if (s) abrirNivel(s.id);
  });

  /* ---------- 6. Paneles ---------- */
  function siguienteNivel() {
    var i = NIVELES.indexOf(nivel);
    return NIVELES[i + 1] || null;
  }

  function pintarLista() {
    var h = '',
      unidades = {};
    NIVELES.forEach(function (n) {
      (unidades[n.unidad] = unidades[n.unidad] || []).push(n);
    });
    Object.keys(unidades).forEach(function (u) {
      h += '<div class="unidad"><h3>Unidad ' + String(u).padStart(2, '0') + '</h3>';
      unidades[u].forEach(function (n, i) {
        h +=
          '<button class="nivel' +
          (prog.hechos[n.id] ? ' hecho' : '') +
          (nivel && nivel.id === n.id ? ' act' : '') +
          '" data-id="' +
          n.id +
          '"><span class="n">' +
          (prog.hechos[n.id] ? '✓' : i + 1) +
          '</span>' +
          esc(n.titulo) +
          '</button>';
      });
      h += '</div>';
    });
    PENDIENTES.forEach(function (p) {
      h +=
        '<div class="unidad"><h3>Unidad ' +
        String(p.unidad).padStart(2, '0') +
        '</h3><button class="nivel bloq" data-pend="' +
        p.unidad +
        '"><span class="n">🔒</span>' +
        esc(p.titulo) +
        '</button></div>';
    });
    $('lista').innerHTML = h;
    var hechos = NIVELES.filter(function (n) {
      return prog.hechos[n.id];
    }).length;
    $('progTxt').textContent = hechos + ' / ' + NIVELES.length + ' niveles';
    $('progBar').style.width = (100 * hechos) / NIVELES.length + '%';
  }
  $('lista').addEventListener('click', function (e) {
    var b = e.target.closest('.nivel');
    if (!b) return;
    if (b.getAttribute('data-pend')) return abrirPendiente(+b.getAttribute('data-pend'));
    abrirNivel(b.getAttribute('data-id'));
  });

  function abrirPendiente(u) {
    var p = PENDIENTES.filter(function (x) {
      return x.unidad === u;
    })[0];
    $('mision').innerHTML =
      '<span class="apartado">Unidad ' +
      u +
      ' · próximamente</span><h2>' +
      esc(p.titulo) +
      '</h2><div class="pend"><p>Esta unidad está en los apuntes del profe, pero todavía no tiene niveles en el juego.</p>' +
      '<p><b>Idea:</b> ' +
      esc(p.idea) +
      '</p><p>Para añadirla hay que crear sus niveles (mira <code>docs/GUIA-NIVELES.md</code>).</p></div>';
  }

  function mostrarSolucionBoton() {
    var d = $('sol');
    if (d) d.hidden = false;
  }

  function abrirNivel(id) {
    parar();
    nivel = NIVELES.filter(function (n) {
      return n.id === id;
    })[0];
    evaluacion = null;
    casoVista = 0;
    intentos = 0;
    lineaActiva = 0;
    var guardado = leerCodigo(id);
    ta.value = guardado != null ? guardado : nivel.inicio;
    pintarEditor();
    $('resultado').textContent = 'Escribe tu código y pulsa «Ejecutar» (Ctrl + Enter).';
    $('resultado').className = 'resultado';
    $('btnSig').hidden = true;

    var u = NIVELES.filter(function (n) {
      return n.unidad === nivel.unidad;
    });
    var h =
      '<span class="apartado">Unidad ' +
      nivel.unidad +
      ' · ' +
      esc(nivel.apartado) +
      '</span><h2>' +
      (u.indexOf(nivel) + 1) +
      '. ' +
      esc(nivel.titulo) +
      '</h2>' +
      nivel.teoria +
      '<div class="objetivo"><b class="t">Misión</b>' +
      nivel.objetivo +
      '</div><div class="pistas" id="pistas"></div>' +
      '<button class="btn" id="btnPista">💡 Pedir una pista</button>' +
      '<details><summary>Órdenes del robot</summary><ul>' +
      CHULETA.map(function (c) {
        return '<li><b>' + c[0] + ':</b> <code>' + c[1] + '</code></li>';
      }).join('') +
      '</ul></details>' +
      '<details id="sol" hidden><summary>Ver una solución</summary><pre>' +
      esc(nivel.solucion) +
      '</pre></details>';
    $('mision').innerHTML = h;
    $('mision').scrollTop = 0;
    var vistas = 0;
    $('btnPista').addEventListener('click', function () {
      if (vistas < nivel.pistas.length) {
        var d = document.createElement('div');
        d.className = 'pista';
        d.innerHTML = '<b>Pista ' + (vistas + 1) + ':</b> ' + nivel.pistas[vistas++];
        $('pistas').appendChild(d);
      }
      if (vistas >= nivel.pistas.length) this.disabled = true;
      if (vistas >= 2) mostrarSolucionBoton();
    });

    pintarTabs();
    verCaso();
    pintarLista();
  }

  /* ---------- 7. Arranque ---------- */
  var primero =
    NIVELES.filter(function (n) {
      return !prog.hechos[n.id];
    })[0] || NIVELES[0];
  abrirNivel(primero.id);
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') parar();
  });
  window.__granja = { abrirNivel: abrirNivel, ejecutar: ejecutar, NIVELES: NIVELES };
})();
