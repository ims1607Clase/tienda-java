/* ============================================================
   JUEGO: pantallas (título, mapa, partida), diálogos del robot y del cliente, editor, animación y progreso.
   La lógica del robot está en mundo.js, la corrección en evaluador.js, el 3D en escena.js y los textos en niveles/.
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
  function azar(l) {
    return l[Math.floor(Math.random() * l.length)];
  }

  /* Órdenes del robot. «u» = primera unidad en la que se usan (así en la Unidad 1 solo salen cosas de la Unidad 1). */
  var CHULETA = [
    [1, 'Escribir', 'System.out.println("texto"); &nbsp; System.out.print("texto");'],
    [1, 'Leer del teclado', 'Scanner teclado = new Scanner(System.in); &nbsp; teclado.nextInt() &nbsp; teclado.nextDouble()'],
    [1, 'Clase Math', 'Math.sqrt(x) &nbsp; Math.pow(a, b) &nbsp; Math.abs(x) &nbsp; Math.max(a, b) &nbsp; Math.min(a, b)'],
    [2, 'Mover', 'mover(); &nbsp; mover(n);'],
    [2, 'Girar', 'girarIzquierda(); &nbsp; girarDerecha();'],
    [2, 'En la tienda', 'coger(); &nbsp; entregar();'],
    [2, 'Datos (int)', 'productoDelante() &nbsp; pedido(i) &nbsp; cuantosPide() &nbsp; getBolsa() &nbsp; getX() &nbsp; getY() &nbsp; getAncho() &nbsp; getAlto() &nbsp; getDinero()'],
    [2, 'Sensores (boolean)', 'hayPared() &nbsp; hayCliente()'],
    [2, 'Productos', 'TOMATE = 1 (2 €) &nbsp; PAN = 2 (1 €) &nbsp; REFRESCO = 3 (3 €) &nbsp; CALABAZA = 4 (4 €)'],
    [2, 'Delante de ti (productoDelante)', '0 nada · 1 a 4 estantería · 5 caja · 6 pared'],
    [3, 'Solo con el objeto Robot', 'nombreCliente() &nbsp; nombreProducto(n) &nbsp; precio(n)']
  ];

  /* ---------- 2. Progreso (se guarda en el propio ordenador) ---------- */
  var CLAVE = 'granja-java-v1';
  var prog = { hechos: {}, estrellas: {}, intro: {}, libre: false, mute: false };
  try {
    var guardado = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (guardado && guardado.hechos) for (var k in guardado) prog[k] = guardado[k];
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

  /* ---------- Sonido (sintetizado, sin archivos) ---------- */
  function tono(f, d, tipo, vol, retraso) {
    Extras.tono(f, d, tipo, vol, retraso);
  }
  var SONIDO = {
    click: function () {
      tono(520, 0.06, 'triangle', 0.06);
    },
    mover: function () {
      tono(140, 0.07, 'triangle', 0.07);
    },
    coger: function () {
      tono(660, 0.08, 'square', 0.04);
      tono(880, 0.08, 'square', 0.04, 0.07);
    },
    moneda: function () {
      tono(988, 0.09, 'square', 0.05);
      tono(1319, 0.25, 'square', 0.05, 0.09);
    },
    gana: function () {
      [523, 659, 784, 1047].forEach(function (f, i) {
        tono(f, 0.25, 'triangle', 0.09, i * 0.12);
      });
    },
    pierde: function () {
      tono(220, 0.18, 'sawtooth', 0.05);
      tono(165, 0.3, 'sawtooth', 0.05, 0.16);
    }
  };
  function pintarSonido() {
    $('btnSonido').textContent = $('btnSonido2').textContent = prog.mute ? '🔇' : '🔊';
  }
  function alternarSonido() {
    prog.mute = !prog.mute;
    guardarProg();
    pintarSonido();
    Extras.refrescarMusica();
    SONIDO.click();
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

  /* ---------- 4. Campo (3D; dibujo 2D de reserva si no hay WebGL) ---------- */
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
    $('hud').innerHTML =
      '<span class="chip">🧺 <b>' + f.bolsa.length + '</b>/3</span>' +
      '<span class="chip">💶 <b>' + f.dinero + ' €</b></span>' +
      (clientes.length ? '<span class="chip">🛒 <b>' + f.servidos + '</b>/' + clientes.length + '</span>' : '') +
      '<span class="chip">📍 ' + f.x + ', ' + f.y + '</span>';
    /* cliente que está en la caja */
    var n = clientes.length ? Math.min(f.cli, clientes.length - 1) : 0;
    $('avCliente').textContent = clientes.length && f.servidos >= clientes.length ? '😀' : CARAS[n % CARAS.length];
    $('nomCliente').textContent = 'Cliente ' + (n + 1);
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
    intentos = 0,
    vioSolucion = false,
    pagina = 0,
    paginas = [],
    pistasVistas = 0,
    modoMsg = false;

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
  var ultimoSonido = '';
  function mostrar(f, dur, conSonido) {
    vista = f;
    if (es3d) Escena.ir(f, dur || 0);
    else dibujar(f);
    pintarHud(f);
    if (conSonido && f.evento !== ultimoSonido) {
      if (f.evento === 'mover') SONIDO.mover();
      else if (f.evento === 'coger') SONIDO.coger();
      else if (f.evento === 'entregar') SONIDO.moneda();
    }
    ultimoSonido = f.evento;
  }

  function parar() {
    if (temporizador) clearInterval(temporizador);
    temporizador = null;
    $('btnStop').disabled = true;
  }

  function pintarTabs() {
    var h = '';
    var n = nivel.casos.length;
    if (n > 1) {
      for (var i = 0; i < n; i++) {
        var estado = evaluacion && evaluacion.corridas[i] ? (evaluacion.corridas[i].ok ? ' ok' : ' mal') : '';
        h += '<button class="tab' + (i === casoVista ? ' act' : '') + estado + '" data-i="' + i + '">Tienda ' + (i + 1) + '</button>';
      }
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
  function verCaso(alTerminar) {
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
          if (alTerminar) alTerminar();
          return;
        }
        var f = frames[i++];
        mostrar(f, +$('velocidad').value * 0.9, true);
        marcarLinea(f.linea || 0);
      },
      +$('velocidad').value
    );
    if (!frames.length && alTerminar) {
      parar();
      alTerminar();
    }
  }

  function pintarConsola(c) {
    var h = '';
    if (c) {
      h += esc(c.r.salida);
      var fallo = Mundo.motivoFallo(c.r);
      if (fallo) h += (h && !/\n$/.test(h) ? '\n' : '') + '<span class="e">' + esc(fallo) + '</span>';
    }
    $('consola').innerHTML = h || '<span style="color:#4f6f94">La consola aparecerá aquí cuando ejecutes.</span>';
  }

  function ejecutar() {
    if (!nivel || !$('modal').hidden) return;
    parar();
    intentos++;
    evaluacion = Evaluador.evaluar(nivel, ta.value);
    casoVista = evaluacion.caso >= 0 ? evaluacion.caso : 0;
    if (evaluacion.ok) casoVista = 0;
    if (evaluacion.ok) {
      var est = vioSolucion ? 1 : intentos === 1 ? 3 : intentos <= 3 ? 2 : 1;
      var viejoEst = prog.estrellas[nivel.id] || 0;
      prog.hechos[nivel.id] = true;
      prog.estrellas[nivel.id] = Math.max(viejoEst, est);
      guardarProg();
      monedasGanadas = Extras.victoria(viejoEst, prog.estrellas[nivel.id]);
      Extras.ejecutar(true);
      robotDice('<span class="ok">✔ ' + esc(evaluacion.mensaje) + '</span> ' + azar(ROBOT_OK));
    } else {
      SONIDO.pierde();
      Extras.ejecutar(false);
      if (es3d) Escena.fallo();
      robotDice('<span class="mal">✘ ' + esc(evaluacion.mensaje) + '</span> ' + azar(ROBOT_MAL));
      if (intentos >= 3) $('btnSol').hidden = false;
    }
    pintarTabs();
    verCaso(
      evaluacion.ok
        ? function () {
            setTimeout(victoria, 500);
          }
        : null
    );
  }
  $('btnRun').addEventListener('click', function () {
    SONIDO.click();
    ejecutar();
  });
  $('btnStop').addEventListener('click', parar);
  $('velocidad').addEventListener('change', function () {
    if (evaluacion) verCaso();
  });
  $('btnReset').addEventListener('click', function () {
    var b = $('btnReset');
    if (b.getAttribute('data-sure') !== '1') {
      b.setAttribute('data-sure', '1');
      b.textContent = '¿Seguro?';
      setTimeout(function () {
        b.removeAttribute('data-sure');
        b.textContent = '↺ Inicial';
      }, 2500);
      return;
    }
    b.removeAttribute('data-sure');
    b.textContent = '↺ Inicial';
    ta.value = nivel.inicio;
    guardarCodigo(nivel.id, ta.value);
    pintarEditor();
  });

  /* ---------- 6. Diálogos: robot y cliente ---------- */
  function robotDice(html) {
    modoMsg = true;
    $('txtRobot').innerHTML = '<p>' + html + '</p>' + pistasHtml();
    $('tagTeoria').textContent = '';
  }
  function pistasHtml() {
    var h = '';
    for (var i = 0; i < pistasVistas; i++) h += '<div class="pista"><b>Pista ' + (i + 1) + ':</b> ' + nivel.pistas[i] + '</div>';
    return h;
  }
  function pintarPagina() {
    modoMsg = false;
    $('txtRobot').innerHTML = paginas[pagina];
    $('tagTeoria').textContent = paginas.length > 1 ? '(' + (pagina + 1) + '/' + paginas.length + ')' : '';
    $('btnAnt').disabled = pagina === 0;
    $('btnSigPag').disabled = pagina >= paginas.length - 1;
  }
  $('btnSigPag').addEventListener('click', function () {
    SONIDO.click();
    if (modoMsg) return pintarPagina();
    if (pagina < paginas.length - 1) {
      pagina++;
      pintarPagina();
    }
  });
  $('btnAnt').addEventListener('click', function () {
    SONIDO.click();
    if (modoMsg) return pintarPagina();
    if (pagina > 0) {
      pagina--;
      pintarPagina();
    }
  });
  $('btnPista').addEventListener('click', function () {
    SONIDO.click();
    if (pistasVistas < nivel.pistas.length) {
      pistasVistas++;
      Extras.pista();
    }
    robotDice('Te echo una mano:');
    if (pistasVistas >= 2) $('btnSol').hidden = false;
  });
  $('btnChuleta').addEventListener('click', function () {
    SONIDO.click();
    var u = nivel.unidad;
    abrirModal(
      '<h3>📖 Órdenes del robot</h3><ul>' +
        CHULETA.filter(function (c) {
          return c[0] <= u && (c[1] !== 'Solo con el objeto Robot' || nivel.objetos);
        })
          .map(function (c) {
            var cod = nivel.objetos ? c[2].replace(/(^|&nbsp;\s*)(?=[a-z]\w*\()/g, '$1robot.') : c[2];
            return '<li><b>' + c[1] + ':</b> <code>' + cod + '</code></li>';
          })
          .join('') +
        '</ul>' +
        (nivel.objetos ? '<p>Recuerda: <code>Robot robot = new Robot();</code></p>' : '') +
        '<div class="fila"><button class="gbtn verde" id="mCerrar">Entendido</button></div>'
    );
    $('mCerrar').onclick = cerrarModal;
  });
  $('btnSol').addEventListener('click', function () {
    SONIDO.click();
    vioSolucion = true;
    Extras.solucion();
    abrirModal(
      '<h3>🧩 Una solución</h3><pre>' + esc(nivel.solucion) + '</pre><p>Intenta entender cada línea antes de copiarla.</p><div class="fila"><button class="gbtn verde" id="mCerrar">Cerrar</button></div>'
    );
    $('mCerrar').onclick = cerrarModal;
  });
  function ampliable(btn, caja, extra) {
    $(btn).addEventListener('click', function () {
      SONIDO.click();
      var g = $(caja).classList.toggle('grande');
      if (extra) extra(g);
    });
  }
  ampliable('btnAmpliarRobot', 'dRobot');
  ampliable('btnAmpliarCliente', 'dCliente', function (g) {
    $('masCliente').hidden = !g;
  });

  function textoCliente() {
    var d = DIALOGOS[nivel.id];
    if (d) {
      $('txtCliente').innerHTML = d.cliente;
      $('masCliente').innerHTML = '<b>Tu encargo:</b> ' + nivel.objetivo;
    } else {
      $('txtCliente').innerHTML = nivel.objetivo;
      $('masCliente').innerHTML = '';
    }
    $('masCliente').hidden = true;
    $('dCliente').classList.remove('grande');
  }

  /* ---------- Ventanas ---------- */
  function abrirModal(html) {
    $('modalCaja').innerHTML = html;
    $('modal').hidden = false;
  }
  function cerrarModal() {
    $('modal').hidden = true;
  }

  function indiceNivel(n) {
    return NIVELES.indexOf(n);
  }
  function siguienteNivel() {
    return NIVELES[indiceNivel(nivel) + 1] || null;
  }

  var monedasGanadas = 0;
  function victoria() {
    SONIDO.gana();
    if (es3d) Escena.celebrar();
    var est = prog.estrellas[nivel.id] || 1;
    var sig = siguienteNivel();
    var delMundo = NIVELES.filter(function (n) {
      return n.unidad === nivel.unidad;
    });
    var mundoCompleto = delMundo.every(function (n) {
      return prog.hechos[n.id];
    });
    var estrellas = '';
    for (var i = 0; i < 3; i++) estrellas += '<i style="animation-delay:' + i * 0.18 + 's">' + (i < est ? '⭐' : '☆') + '</i>';
    abrirModal(
      '<h3>' + (mundoCompleto && sig && sig.unidad !== nivel.unidad ? '¡Mundo ' + nivel.unidad + ' completado!' : '¡Nivel superado!') + '</h3>' +
        '<div class="estr">' + estrellas + '</div>' +
        '<p>' + esc(nivel.titulo) + '</p>' +
        (monedasGanadas ? '<div class="botin">+' + monedasGanadas + ' 🪙</div>' : '') +
        (nivel.desbloquea ? '<div class="desb">🔓 Has aprendido: ' + esc(nivel.desbloquea) + '</div>' : '') +
        '<div class="fila">' +
        (sig ? '<button class="gbtn verde" id="mSig">' + (sig.unidad !== nivel.unidad ? 'Siguiente mundo ▶' : 'Siguiente nivel ▶') + '</button>' : '') +
        '<button class="gbtn" id="mMapa">🗺️ Mapa</button>' +
        '<button class="gbtn" id="mRep">↺ Seguir mirando</button></div>'
    );
    if ($('mSig'))
      $('mSig').onclick = function () {
        cerrarModal();
        abrirNivel(sig.id);
      };
    $('mMapa').onclick = function () {
      cerrarModal();
      irMapa();
    };
    $('mRep').onclick = cerrarModal;
  }

  /* ---------- Pantallas ---------- */
  function pantalla(id) {
    ['pTitulo', 'pMapa', 'pJuego', 'pLogros', 'pTaller'].forEach(function (p) {
      $(p).hidden = p !== id;
    });
    if (id === 'pTitulo') {
      pintaRango();
      Extras.menuAbierto();
  pintaRango();
      Extras.musica('menu');
    } else if (id === 'pJuego') Extras.musica('juego');
    if (id === 'pJuego') {
      setTimeout(function () {
        if (es3d) Escena.ajustar();
        else if (vista) dibujar(vista);
      }, 30);
    }
  }

  function desbloqueado(n) {
    var i = indiceNivel(n);
    return prog.libre || i === 0 || prog.hechos[n.id] || prog.hechos[NIVELES[i - 1].id];
  }
  function primerPendiente() {
    return (
      NIVELES.filter(function (n) {
        return !prog.hechos[n.id];
      })[0] || NIVELES[0]
    );
  }

  /* Rangos: cuantas más estrellas, mejor título */
  var RANGOS = [
    [0, '🌱 Becario'],
    [12, '🛒 Cajero novato'],
    [30, '🤖 Aprendiz de robot'],
    [55, '💻 Programador junior'],
    [85, '⚙️ Programador'],
    [120, '🚀 Programador senior'],
    [160, '👑 Maestro de Java']
  ];
  function totalEstrellas() {
    var sum = 0;
    NIVELES.forEach(function (n) {
      sum += prog.estrellas[n.id] || 0;
    });
    return sum;
  }
  function rangoActual() {
    var e = totalEstrellas(),
      r = RANGOS[0],
      sig = null;
    RANGOS.forEach(function (x) {
      if (e >= x[0]) r = x;
    });
    sig = RANGOS[RANGOS.indexOf(r) + 1] || null;
    return { nombre: r[1], faltan: sig ? sig[0] - e : 0, sig: sig ? sig[1] : null };
  }
  function pintaRango() {
    var r = rangoActual(),
      hechos = NIVELES.filter(function (n) {
        return prog.hechos[n.id];
      }).length;
    $('rangoTitulo').innerHTML =
      '<b>' + esc(r.nombre) + '</b><span>' + hechos + '/' + NIVELES.length + ' niveles · ⭐ ' + totalEstrellas() + (r.sig ? ' · te faltan ' + r.faltan + ' ⭐ para ' + esc(r.sig) : ' · ¡rango máximo!') + '</span>';
  }

  function pintarMapa() {
    var porU = {};
    NIVELES.forEach(function (n) {
      (porU[n.unidad] = porU[n.unidad] || []).push(n);
    });
    var actual = primerPendiente();
    var h = '';
    Object.keys(porU).forEach(function (u) {
      var m = MUNDOS[u] || { nombre: 'Unidad ' + u, lugar: '', color: '#4dabf7', icono: '📦' };
      var lista = porU[u],
        hechos = lista.filter(function (n) {
          return prog.hechos[n.id];
        }).length,
        est = 0;
      lista.forEach(function (n) {
        est += prog.estrellas[n.id] || 0;
      });
      var cerrado = !desbloqueado(lista[0]),
        completo = hechos === lista.length,
        medalla = completo ? (est === lista.length * 3 ? '🥇' : est >= lista.length * 2 ? '🥈' : '🥉') : '',
        pct = Math.round((hechos / lista.length) * 100);
      var ant = MUNDOS[u - 1] ? MUNDOS[u - 1].nombre : '';
      h +=
        '<div class="mundo' + (cerrado ? ' cerrado' : '') + (completo ? ' completo' : '') + '" style="--mc:' + m.color + '"><div class="mundo-cab"><div class="ico">' + (cerrado ? '🔒' : m.icono) + '</div><div><small>MUNDO ' + u + '</small><b>' + esc(m.nombre) + '</b><span>' + esc(m.lugar) + ' · ' + hechos + '/' + lista.length + '</span></div>' + (medalla ? '<div class="medalla" title="Mundo completado">' + medalla + '</div>' : '') + '</div>' +
        '<div class="barra"><i style="width:' + pct + '%"></i></div><div class="nodos">';
      if (cerrado) h += '<div class="candado">🔒 Se abre al terminar el mundo anterior' + (ant ? ' («' + esc(ant) + '»)' : '') + '</div>';
      lista.forEach(function (n, i) {
        var cl = prog.hechos[n.id] ? 'hecho' : !desbloqueado(n) ? 'bloq' : n === actual ? 'actual' : '';
        var es = prog.estrellas[n.id] ? '⭐'.repeat(prog.estrellas[n.id]) : '';
        h += '<button class="nodo ' + cl + '" data-id="' + n.id + '" title="' + esc(n.titulo) + '"><span class="c">' + (cl === 'bloq' ? '🔒' : prog.hechos[n.id] ? '✓' : i + 1) + '</span><span class="t">' + esc(n.titulo) + (es ? '<br>' + es : '') + '</span></button>';
      });
      h += '</div></div>';
    });
    PENDIENTES.forEach(function (p) {
      h +=
        '<div class="mundo bloq" style="--mc:#6b7f99"><div class="mundo-cab"><div class="ico">🔒</div><div><small>MUNDO ' + p.unidad + '</small><b>' + esc(p.titulo) + '</b><span>Próximamente</span></div></div><div class="nodos"><div class="proximamente">Este mundo todavía no está listo.</div></div></div>';
    });
    $('mundos').innerHTML = h;
    $('progTxt').textContent = rangoActual().nombre + ' · ⭐ ' + totalEstrellas() + ' / ' + NIVELES.length * 3;
    $('chkLibre').checked = !!prog.libre;
    pintaRango();
  }
  $('mundos').addEventListener('click', function (e) {
    var b = e.target.closest('.nodo');
    if (!b || b.classList.contains('bloq')) return;
    SONIDO.click();
    abrirNivel(b.getAttribute('data-id'));
  });
  $('chkLibre').addEventListener('change', function () {
    prog.libre = this.checked;
    guardarProg();
    pintarMapa();
  });
  function irMapa() {
    parar();
    pintarMapa();
    pantalla('pMapa');
    var a = document.querySelector('.nodo.actual');
    if (a) a.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  $('btnJugar').addEventListener('click', function () {
    SONIDO.click();
    abrirNivel(primerPendiente().id);
  });
  $('btnMapa').addEventListener('click', function () {
    SONIDO.click();
    irMapa();
  });
  $('btnMapaVolver').addEventListener('click', function () {
    SONIDO.click();
    pantalla('pTitulo');
  });
  $('btnAtras').addEventListener('click', function () {
    SONIDO.click();
    irMapa();
  });
  $('btnSonido').addEventListener('click', alternarSonido);
  $('btnSonido2').addEventListener('click', alternarSonido);
  $('btnEditor').addEventListener('click', function () {
    SONIDO.click();
    document.body.classList.toggle('sin-editor');
    setTimeout(function () {
      if (es3d) Escena.ajustar();
      else if (vista) dibujar(vista);
    }, 280);
  });

  /* Separa la teoría de un nivel en «páginas» para que el robot las cuente poco a poco */
  function paginarTeoria(html) {
    var d = document.createElement('div');
    d.innerHTML = html;
    var res = [];
    Array.prototype.forEach.call(d.children, function (el) {
      if (el.tagName === 'PRE' && res.length) res[res.length - 1] += el.outerHTML;
      else res.push(el.outerHTML);
    });
    return res.length ? res : [html];
  }

  function abrirNivel(id) {
    parar();
    cerrarModal();
    nivel = NIVELES.filter(function (n) {
      return n.id === id;
    })[0];
    evaluacion = null;
    casoVista = 0;
    intentos = 0;
    vioSolucion = false;
    pistasVistas = 0;
    lineaActiva = 0;
    ultimoSonido = '';
    var guardadoCod = leerCodigo(id);
    ta.value = guardadoCod != null ? guardadoCod : nivel.inicio;
    pintarEditor();
    $('btnSol').hidden = true;
    $('btnPista').disabled = false;
    $('hud').hidden = !!nivel.soloConsola;

    var delMundo = NIVELES.filter(function (n) {
      return n.unidad === nivel.unidad;
    });
    var m = MUNDOS[nivel.unidad] || { nombre: '' };
    $('chipNivel').textContent = 'Mundo ' + nivel.unidad + ' · ' + (delMundo.indexOf(nivel) + 1) + '/' + delMundo.length + ' · ' + nivel.titulo;

    /* El robot cuenta primero la historia del mundo (solo la primera vez) y después la teoría del nivel */
    paginas = [];
    if (MUNDOS[nivel.unidad] && !prog.intro[nivel.unidad]) {
      paginas = MUNDOS[nivel.unidad].intro.map(function (t) {
        return '<p>' + t + '</p>';
      });
      prog.intro[nivel.unidad] = true;
      guardarProg();
    }
    paginas = paginas.concat(paginarTeoria(nivel.teoria));
    pagina = 0;
    pintarPagina();
    textoCliente();
    document.body.classList.remove('sin-editor');
    pantalla('pJuego');
    pintarTabs();
    verCaso();
  }

  /* ---------- 7. Arranque ---------- */
  pintarSonido();
  Extras.init({
    prog: prog,
    guardar: guardarProg,
    clave: CLAVE,
    NIVELES: NIVELES,
    pantalla: pantalla,
    irMapa: irMapa,
    parar: parar,
    pintarSonido: pintarSonido,
    cerrarModal: cerrarModal,
    reiniciarNivel: function () {
      if (nivel) abrirNivel(nivel.id);
    }
  });
  Extras.menuAbierto();
  window.__granja = { abrirNivel: abrirNivel, ejecutar: ejecutar, NIVELES: NIVELES, irMapa: irMapa };
})();
