/* ============================================================
   MUNDOS DE LA AVENTURA
   Datos de cada región (una por unidad del curso) y el generador de sus mapas.
   Cada región es un camino que serpentea de izquierda a derecha: a lo largo van los aldeanos
   que piden ayuda (un reto cada uno) y al final está el jefe de la región, que cierra el paso al portal siguiente.
   ============================================================ */
(function (root) {
  'use strict';
  var W = 48,
    H = 30;

  var REGIONES = [
    {
      id: 0,
      unidad: 0,
      bioma: 'villa',
      nombre: 'Villa Main',
      historia: ['Bienvenido a Villa Main, aprendiz. Aquí empieza todo programador: con un método main.', 'Los Bugs han invadido el reino del código. Solo quien domine Java podrá detenerlos.', 'Cruza los portales, ayuda a los aldeanos y derrota a los jefes de cada región.'],
      color: '#5fb55a'
    },
    {
      id: 1,
      unidad: 1,
      bioma: 'valle',
      nombre: 'Valle del Hola Mundo',
      tema: 'Primeros pasos con Java',
      historia: ['Un valle verde donde los programas dan sus primeros pasos: escribir, guardar datos y leer del teclado.', 'Sintax, el Bug Distraído, ha embrujado a los aldeanos: se les olvidan los puntos y coma.'],
      jefe: { nombre: 'Sintax, el Bug Distraído', color: '#d9480f', ojos: 2, ojoColor: '#ffe066', frase: '¡Jijiji! ¡Tu código nunca compilará!' },
      oficios: ['granjera', 'pastor', 'panadero', 'herrera', 'pescador', 'cartero', 'campesina', 'molinero', 'tabernero'],
      color: '#6cc263'
    },
    {
      id: 2,
      unidad: 2,
      bioma: 'bosque',
      nombre: 'Bosque de las Decisiones',
      tema: 'Condiciones, bucles y métodos',
      historia: ['En este bosque cada camino se bifurca. Para no perderse hay que decidir (if, switch) y repetir (bucles).', 'Loopus, el Bug Infinito, atrapa a los viajeros en bucles sin salida.'],
      jefe: { nombre: 'Loopus, el Bug Infinito', color: '#7048e8', ojos: 3, ojoColor: '#ff8787', frase: 'Estarás aquí… ¡por siempre! ¡Por siempre! ¡Por siempre!' },
      oficios: ['guardabosques', 'leñador', 'cazadora', 'herbolaria', 'ermitaño', 'bardo', 'cartógrafa', 'mensajero', 'druida', 'explorador', 'arquera', 'domador', 'vigía', 'guía'],
      color: '#3b7a45'
    },
    {
      id: 3,
      unidad: 3,
      bioma: 'ciudad',
      nombre: 'Ciudad de los Objetos',
      tema: 'POO: clases y objetos',
      historia: ['En la ciudad todo es un objeto: cada habitante tiene atributos y sabe hacer cosas con sus métodos.', 'Objetor, el Bug Sin Clase, ha borrado los planos de los edificios.'],
      jefe: { nombre: 'Objetor, el Bug Sin Clase', color: '#1971c2', ojos: 2, ojoColor: '#74c0fc', cuernos: true, frase: '¡Sin molde no hay objetos! ¡Sin objetos no hay ciudad!' },
      oficios: ['alcaldesa', 'arquitecto', 'notario', 'bibliotecaria', 'joyero', 'sastre', 'guardia', 'cronista'],
      color: '#9aa4b2'
    },
    {
      id: 4,
      unidad: 4,
      bioma: 'torre',
      nombre: 'Torre de las Clases',
      tema: 'Clases, constructores, herencia e interfaces',
      historia: ['Una torre de siete pisos donde se guardan los planos de todas las clases del reino.', 'Abstractus, el Bug Fantasma, no tiene forma: se esconde en las clases abstractas.'],
      jefe: { nombre: 'Abstractus, el Bug Fantasma', color: '#9c36b5', ojos: 1, ojoColor: '#ffd43b', alas: true, frase: 'No puedes crearme… ¡soy abstracto!' },
      oficios: ['archimaga', 'aprendiz', 'bibliotecario', 'alquimista', 'astrónoma', 'escriba', 'portero'],
      color: '#5b6b9a'
    },
    {
      id: 5,
      unidad: 5,
      bioma: 'cueva',
      nombre: 'Almacén de las Cuevas',
      tema: 'Arrays, Strings, listas y mapas',
      historia: ['Bajo la montaña hay un enorme almacén: estanterías infinitas de arrays, listas y mapas.', 'Arrayón, el Bug Desbordado, se sale de los límites de todo lo que toca.'],
      jefe: { nombre: 'Arrayón, el Bug Desbordado', color: '#e8590c', ojos: 4, ojoColor: '#fff3bf', cuernos: true, frase: '¡Índice fuera de límites! ¡Ja, ja, ja!' },
      oficios: ['minero', 'almacenera', 'tasador', 'fundidora', 'cargador', 'contable', 'capataz', 'buscador'],
      color: '#7a6652'
    },
    {
      id: 6,
      unidad: 6,
      bioma: 'rio',
      nombre: 'Río de los Ficheros',
      tema: 'Ficheros y flujos de datos',
      historia: ['Un río caudaloso arrastra pergaminos: los ficheros donde el reino guarda su memoria.', 'Fichero, el Bug Devorador, se come los datos que no se cierran bien.'],
      jefe: { nombre: 'Fichero, el Bug Devorador', color: '#0c8599', ojos: 2, ojoColor: '#b2f2bb', alas: true, frase: '¡Glup! ¡Me comeré tus datos!' },
      oficios: ['barquero', 'escriba', 'archivera', 'pescadora', 'lavandera', 'molinera'],
      color: '#8fc77a'
    },
    {
      id: 7,
      unidad: 7,
      bioma: 'montana',
      nombre: 'Montañas de la Herencia',
      tema: 'POO avanzada, excepciones, wrappers y API',
      historia: ['En lo alto de las montañas viven los linajes más antiguos: clases que heredan de clases.', 'Herencio, el Bug Ancestral, lanza excepciones a todo el que se acerca.'],
      jefe: { nombre: 'Herencio, el Bug Ancestral', color: '#364fc7', ojos: 2, ojoColor: '#ffe066', cuernos: true, alas: true, frase: '¡Heredarás… mis errores!' },
      oficios: ['yeti sabio', 'montañera', 'ermitaña', 'guía alpino', 'herrero', 'vigía'],
      color: '#d8e4ee'
    },
    {
      id: 8,
      unidad: 8,
      bioma: 'fortaleza',
      nombre: 'Fortaleza de los Datos',
      tema: 'Bases de datos con JDBC',
      historia: ['La última fortaleza guarda todos los datos del reino en tablas brillantes.', 'Nullus, el Rey de los Bugs, te espera en lo más alto. Solo una consulta perfecta podrá detenerlo.'],
      jefe: { nombre: 'Nullus, el Rey de los Bugs', color: '#212529', ojos: 3, ojoColor: '#ff2bd6', cuernos: true, circuitos: true, frase: 'NullPointerException… ¡es todo lo que te espera!' },
      oficios: ['arquitecto de datos', 'guardiana', 'consultor', 'técnica', 'centinela'],
      color: '#2a2d4a'
    }
  ];

  var NOMBRES = ['Aldric', 'Brisa', 'Cora', 'Dario', 'Elara', 'Fermín', 'Gala', 'Hugo', 'Irene', 'Jasper', 'Kira', 'Leo', 'Marta', 'Nico', 'Olga', 'Pablo', 'Quinn', 'Rita', 'Saúl', 'Tala', 'Uriel', 'Vera', 'Wen', 'Xavi', 'Yara', 'Zoe', 'Abel', 'Bruna', 'Cai', 'Dana', 'Eloy', 'Fiona', 'Gael', 'Hana', 'Iker', 'Jade', 'Kai', 'Lola', 'Mateo', 'Nora'];
  var PIELES = ['#ffd7ad', '#f1c27d', '#d9a066', '#ffe0bd', '#c68642', '#8d5524'];
  var PELOS = ['#4a3320', '#1e1e1e', '#b5651d', '#e0b04a', '#8d5524', '#aaaaaa', '#c0392b', '#2b6cb0'];
  var ROPAS = ['#e8590c', '#7048e8', '#2b8a3e', '#c2255c', '#1971c2', '#f08c00', '#0c8599', '#862e9c', '#d6336c', '#5c940d'];
  var SOMBREROS = ['ninguno', 'ninguno', 'gorra', 'paja', 'capucha', 'cocinero', 'ninguno', 'casco'];
  var PEINADOS = ['corto', 'largo', 'melena', 'corto', 'calvo'];

  function azar(sem) {
    var s = (sem % 2147483647) + 1;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }
  function hash(str) {
    var h = 11;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 1000003;
    return h + 1;
  }
  function aspectoNPC(clave, oficio) {
    var r = azar(hash(clave));
    var o = {
      piel: PIELES[Math.floor(r() * PIELES.length)],
      pelo: PELOS[Math.floor(r() * PELOS.length)],
      ropa: ROPAS[Math.floor(r() * ROPAS.length)],
      sombrero: SOMBREROS[Math.floor(r() * SOMBREROS.length)],
      peinado: PEINADOS[Math.floor(r() * PEINADOS.length)]
    };
    if (/mag|alquim|astr|druid|sabio/.test(oficio)) {
      o.sombrero = 'mago';
      o.sombreroColor = ['#5a3ec8', '#c2255c', '#1c7ed6', '#2f9e44'][Math.floor(r() * 4)];
      o.baston = true;
    }
    if (/panader|cociner|tabern/.test(oficio)) o.sombrero = 'cocinero';
    if (/granj|pastor|campes|molin/.test(oficio)) o.sombrero = 'paja';
    if (/guardia|vig|centinela|guardiana|portero/.test(oficio)) o.sombrero = 'casco';
    if (/ermit|monje|capuch/.test(oficio)) o.sombrero = 'capucha';
    if (r() > 0.82 && o.peinado !== 'largo' && o.peinado !== 'melena') o.barba = o.pelo;
    return o;
  }

  /* ---------- Generador de mapas ---------- */
  function construir(reg, niveles) {
    var r = azar(hash('mapa' + reg.id)),
      suelo = new Uint8Array(W * H),
      obj = new Array(W * H),
      bloq = new Uint8Array(W * H),
      deco = [],
      npcs = [],
      portales = [];
    function ok(x, y) {
      return x >= 0 && y >= 0 && x < W && y < H;
    }
    function idx(x, y) {
      return y * W + x;
    }
    function poner(x, y, tipo, v, bloquea) {
      if (!ok(x, y)) return;
      obj[idx(x, y)] = { tipo: tipo, v: v || 0 };
      if (bloquea !== false) bloq[idx(x, y)] = 1;
    }
    function camino(x0, y0, x1, y1) {
      var x = x0,
        y = y0,
        pts = [];
      function marca(a, b) {
        for (var dy = 0; dy < 2; dy++)
          for (var dx = 0; dx < 2; dx++) {
            if (ok(a + dx, b + dy)) suelo[idx(a + dx, b + dy)] = 1;
          }
        pts.push([a, b]);
      }
      var sx = x1 > x0 ? 1 : -1,
        sy = y1 > y0 ? 1 : -1;
      while (x !== x1) {
        marca(x, y);
        x += sx;
      }
      while (y !== y1) {
        marca(x, y);
        y += sy;
      }
      marca(x, y);
      return pts;
    }
    function despejar(x, y, rx, ry) {
      for (var j = -ry; j <= ry; j++)
        for (var i = -rx; i <= rx; i++)
          if (ok(x + i, y + j)) {
            obj[idx(x + i, y + j)] = null;
            bloq[idx(x + i, y + j)] = 0;
          }
    }

    /* camino principal: sinuoso, de izquierda (entrada) a derecha (jefe) */
    var tramos = [[4, 14]],
      nx = 4;
    var altos = [7, 22, 8, 21, 9];
    var k = 0;
    while (nx < W - 14) {
      nx += 8 + Math.floor(r() * 4);
      if (nx > W - 14) nx = W - 14;
      tramos.push([nx, altos[k++ % altos.length] + Math.floor(r() * 3)]);
    }
    tramos.push([W - 12, 14]);
    var linea = [];
    for (var t = 0; t < tramos.length - 1; t++) {
      var a = tramos[t],
        b = tramos[t + 1];
      /* horizontal en y de a, vertical en x de b */
      var p1 = camino(a[0], a[1], b[0], a[1]);
      var p2 = camino(b[0], a[1], b[0], b[1]);
      linea = linea.concat(p1, p2);
    }
    /* distancia al camino (para los obstáculos) */
    var dist = new Uint8Array(W * H).fill(9);
    var cola = [];
    for (var i = 0; i < W * H; i++)
      if (suelo[i] === 1) {
        dist[i] = 0;
        cola.push(i);
      }
    for (var q = 0; q < cola.length; q++) {
      var c = cola[q],
        cx = c % W,
        cy = (c / W) | 0;
      if (dist[c] >= 4) continue;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var xx = cx + d[0],
          yy = cy + d[1];
        if (ok(xx, yy) && dist[idx(xx, yy)] > dist[c] + 1) {
          dist[idx(xx, yy)] = dist[c] + 1;
          cola.push(idx(xx, yy));
        }
      });
    }

    /* río (región 6): dos tiras de agua que cruza el camino por un puente */
    var rios = [];
    if (reg.bioma === 'rio') {
      rios = [Math.floor(W * 0.3), Math.floor(W * 0.62)];
      rios.forEach(function (rx, n) {
        for (var y = 0; y < H; y++)
          for (var x = rx; x < rx + 3; x++) {
            var wob = Math.round(Math.sin(y / 3 + n) * 1);
            var xx = x + wob;
            if (!ok(xx, y)) continue;
            suelo[idx(xx, y)] = suelo[idx(xx, y)] === 1 ? 3 : 2;
            if (suelo[idx(xx, y)] === 2) bloq[idx(xx, y)] = 1;
          }
      });
    }

    /* puntos a lo largo del camino para los aldeanos */
    var nPnj = niveles.length - 1; /* el último reto es el del jefe */
    var spots = [];
    var util = linea.filter(function (p) {
      return p[0] > 8 && p[0] < W - 18;
    });
    for (var n = 0; n < nPnj; n++) {
      var pu = util[Math.floor(((n + 0.5) / nPnj) * util.length)] || util[util.length - 1];
      spots.push(pu);
    }
    var usados = [];
    spots.forEach(function (p, n) {
      var arriba = n % 2 === 0;
      var sx2 = p[0] + (n % 3 === 0 ? 0 : 1),
        sy2 = p[1] + (arriba ? -3 : 4);
      sy2 = Math.max(3, Math.min(H - 4, sy2));
      sx2 = Math.max(4, Math.min(W - 8, sx2));
      /* pequeña plaza y senda hasta el camino principal */
      for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) if (ok(sx2 + i, sy2 + j)) suelo[idx(sx2 + i, sy2 + j)] = reg.bioma === 'rio' && suelo[idx(sx2 + i, sy2 + j)] === 2 ? 1 : 1;
      var yy = sy2;
      var paso = arriba ? 1 : -1;
      while (yy !== p[1] + (arriba ? 0 : 1) && Math.abs(yy - p[1]) > 0 && ok(sx2, yy)) {
        suelo[idx(sx2, yy)] = 1;
        suelo[idx(sx2 + 1 < W ? sx2 + 1 : sx2, yy)] = 1;
        yy += paso;
        if (Math.abs(yy - p[1]) > 8) break;
      }
      usados.push([sx2, sy2]);
    });

    /* obstáculos: bosque alrededor del camino */
    var tipoObs = { arbol: 'arbol', pino: 'pino', casa: 'arbol', pilar: 'pilar', roca: 'roca', agua: 'arbol', cristal: 'cristal' }[Sprites.BIOMAS[reg.bioma].obst];
    var prob = reg.bioma === 'ciudad' ? 0.18 : reg.bioma === 'torre' ? 0.22 : 0.62;
    for (var y = 0; y < H; y++)
      for (var x = 0; x < W; x++) {
        var d0 = dist[idx(x, y)];
        var borde = x < 2 || y < 2 || x >= W - 2 || y >= H - 2;
        if (suelo[idx(x, y)] !== 0) continue;
        if (borde) {
          poner(x, y, tipoObs, (x + y) % 3);
          continue;
        }
        if (d0 >= 3 && r() < prob) poner(x, y, tipoObs, Math.floor(r() * 3));
        else if (d0 === 2 && r() < prob * 0.45) poner(x, y, tipoObs, Math.floor(r() * 3));
      }
    /* en la ciudad, edificios de verdad entre las calles */
    if (reg.bioma === 'ciudad') {
      for (var cy = 3; cy < H - 5; cy += 4)
        for (var cx2 = 3; cx2 < W - 5; cx2 += 5) {
          var libre = true;
          for (var j2 = -1; j2 <= 2 && libre; j2++) for (var i2 = -1; i2 <= 3; i2++) if (!ok(cx2 + i2, cy + j2) || dist[idx(cx2 + i2, cy + j2)] < 3 || suelo[idx(cx2 + i2, cy + j2)] !== 0) libre = false;
          if (libre && r() < 0.8) {
            for (var jj = 0; jj < 3; jj++) for (var ii = 0; ii < 3; ii++) {
              obj[idx(cx2 + ii, cy + jj)] = null;
              bloq[idx(cx2 + ii, cy + jj)] = 1;
            }
            deco.push({ tipo: 'casa', x: cx2, y: cy, v: Math.floor(r() * 5), ancho: 3, alto: 3 });
          }
        }
    }
    /* decoración sin colisión (flores, matas) */
    for (var yy2 = 2; yy2 < H - 2; yy2++)
      for (var xx2 = 2; xx2 < W - 2; xx2++) {
        if (suelo[idx(xx2, yy2)] === 0 && !obj[idx(xx2, yy2)] && !bloq[idx(xx2, yy2)] && r() < 0.05) deco.push({ tipo: 'arbusto', x: xx2, y: yy2, v: 0, sinBloqueo: true });
      }

    /* aldeanos */
    var oficios = reg.oficios || ['aldeano'];
    spots.forEach(function (p, n) {
      var pos = usados[n];
      despejar(pos[0], pos[1], 2, 2);
      var lvl = niveles[n];
      var oficio = oficios[n % oficios.length];
      var nombre = NOMBRES[(hash(lvl.id) + n * 7) % NOMBRES.length];
      npcs.push({ tipo: 'quest', id: lvl.id, x: pos[0], y: pos[1], nombre: nombre, oficio: oficio, aspecto: aspectoNPC(lvl.id, oficio), nivel: lvl, orden: n });
      /* decoración junto al aldeano */
      var lado = n % 2 ? -2 : 2;
      if (reg.bioma === 'valle' || reg.bioma === 'rio' || reg.bioma === 'ciudad') {
        var hx = pos[0] + lado + (lado > 0 ? 1 : -3),
          hy = pos[1] - 3;
        if (ok(hx, hy) && ok(hx + 2, hy + 2)) {
          for (var jj2 = 0; jj2 < 3; jj2++) for (var ii2 = 0; ii2 < 3; ii2++) {
            if (!(jj2 === 2 && ii2 === 1)) {
              obj[idx(hx + ii2, hy + jj2)] = null;
              bloq[idx(hx + ii2, hy + jj2)] = 1;
              suelo[idx(hx + ii2, hy + jj2)] = reg.bioma === 'rio' && suelo[idx(hx + ii2, hy + jj2)] === 2 ? 0 : suelo[idx(hx + ii2, hy + jj2)];
            }
          }
          deco.push({ tipo: 'casa', x: hx, y: hy, v: n, ancho: 3, alto: 3 });
        }
      } else {
        poner(pos[0] + lado, pos[1], n % 2 ? 'libros' : 'cartel', 0, true);
        if (n % 3 === 0) poner(pos[0] - lado, pos[1] + 1, 'cofre', 0, true);
      }
    });

    /* entrada, jefe y salida */
    despejar(2, 13, 2, 3);
    for (var ey = 12; ey <= 16; ey++) for (var ex = 2; ex <= 6; ex++) if (ok(ex, ey)) suelo[idx(ex, ey)] = 1;
    var bx = W - 10,
      by = 14;
    despejar(bx, by, 6, 5);
    for (var jy = -4; jy <= 5; jy++) for (var jx = -6; jx <= 6; jx++) if (jx * jx / 40 + jy * jy / 28 <= 1) suelo[idx(bx + jx, by + jy)] = 1;
    despejar(W - 4, 13, 2, 3);
    for (var gy = 12; gy <= 16; gy++) for (var gx = W - 6; gx <= W - 3; gx++) if (ok(gx, gy)) suelo[idx(gx, gy)] = 1;
    portales.push({ x: 1, y: 13, destino: 'atras' });
    portales.push({ x: W - 3, y: 13, destino: 'siguiente' });
    /* el bloqueo de los portales */
    [[1, 13], [W - 3, 13]].forEach(function (p) {
      for (var j = 0; j < 2; j++) for (var i = 0; i < 2; i++) bloq[idx(p[0] + i, p[1] + j)] = 0;
    });
    /* antorchas / farolas en la arena del jefe y en la entrada */
    [[bx - 6, by - 4], [bx + 6, by - 4], [bx - 6, by + 5], [bx + 6, by + 5]].forEach(function (p) {
      poner(p[0], p[1], reg.bioma === 'fortaleza' || reg.bioma === 'torre' || reg.bioma === 'cueva' ? 'farola' : 'arbusto', 0, true);
    });
    poner(5, 11, 'farola', 0, true);
    poner(5, 17, 'farola', 0, true);

    return { w: W, h: H, suelo: suelo, obj: obj, bloq: bloq, deco: deco, npcs: npcs, portales: portales, jefe: { x: bx + 3, y: by, region: reg }, inicio: { x: 5, y: 14 }, bioma: reg.bioma, reg: reg };
  }

  /* ---------- La aldea central ---------- */
  function construirVilla() {
    var reg = REGIONES[0],
      r = azar(77);
    var w = 40,
      h = 28,
      suelo = new Uint8Array(w * h),
      obj = new Array(w * h),
      bloq = new Uint8Array(w * h),
      deco = [],
      npcs = [],
      portales = [];
    function idx(x, y) {
      return y * w + x;
    }
    function poner(x, y, tipo, v) {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      obj[idx(x, y)] = { tipo: tipo, v: v || 0 };
      bloq[idx(x, y)] = 1;
    }
    /* plaza central redonda y caminos radiales */
    var cx = 20,
      cy = 15;
    for (var y = 0; y < h; y++)
      for (var x = 0; x < w; x++) {
        var d = Math.sqrt((x - cx) * (x - cx) * 0.8 + (y - cy) * (y - cy) * 1.15);
        if (d < 5.2) suelo[idx(x, y)] = 1;
        if (Math.abs(x - cx) <= 1 && y > cy) suelo[idx(x, y)] = 1;
      }
    /* caminos hacia los 8 portales (arco superior) */
    var posPortal = [];
    for (var n = 0; n < 8; n++) {
      var ang = Math.PI * (1.05 + (n / 7) * 0.9);
      var px = Math.round(cx + Math.cos(ang) * 15),
        py = Math.round(cy + Math.sin(ang) * 10.5);
      px = Math.max(3, Math.min(w - 5, px));
      py = Math.max(3, Math.min(h - 8, py));
      posPortal.push([px, py]);
      /* senda del centro al portal */
      var steps = 40;
      for (var s = 0; s <= steps; s++) {
        var tx = Math.round(cx + ((px - cx) * s) / steps),
          ty = Math.round(cy + ((py + 2 - cy) * s) / steps);
        suelo[idx(tx, ty)] = 1;
        suelo[idx(Math.min(w - 1, tx + 1), ty)] = 1;
        suelo[idx(tx, Math.min(h - 1, ty + 1))] = 1;
      }
      for (var j = -1; j <= 2; j++) for (var i = -1; i <= 2; i++) suelo[idx(px + i, py + 2 + j)] = 1;
    }
    /* bosque alrededor */
    for (var y2 = 0; y2 < h; y2++)
      for (var x2 = 0; x2 < w; x2++) {
        var borde = x2 < 2 || y2 < 2 || x2 >= w - 2 || y2 >= h - 2;
        if (suelo[idx(x2, y2)] === 0 && (borde || r() < 0.1)) poner(x2, y2, 'arbol', Math.floor(r() * 3));
      }
    /* limpiar zonas de portales */
    posPortal.forEach(function (p) {
      for (var j = -1; j <= 3; j++) for (var i = -1; i <= 3; i++) {
        obj[idx(p[0] + i, p[1] + j)] = null;
        bloq[idx(p[0] + i, p[1] + j)] = 0;
      }
    });
    for (var n2 = 0; n2 < 8; n2++) portales.push({ x: posPortal[n2][0], y: posPortal[n2][1], destino: 'region', region: n2 + 1 });
    /* fuente en el centro */
    for (var j3 = -1; j3 <= 0; j3++) for (var i3 = -1; i3 <= 0; i3++) bloq[idx(cx + i3, cy + j3 - 3)] = 1;
    deco.push({ tipo: 'fuente', x: cx - 1, y: cy - 4, ancho: 2, alto: 2 });
    /* casas y personajes de la aldea */
    function limpiar(x0, y0, ww, hh) {
      for (var j = 0; j < hh; j++) for (var i = 0; i < ww; i++) {
        obj[idx(x0 + i, y0 + j)] = null;
        bloq[idx(x0 + i, y0 + j)] = 1;
      }
    }
    [[3, 17, 0], [33, 17, 2], [3, 22, 3], [33, 22, 4]].forEach(function (c) {
      for (var j = -1; j <= 3; j++) for (var i = -1; i <= 3; i++) {
        if (suelo[idx(c[0] + i, c[1] + j)] === 0) {
          obj[idx(c[0] + i, c[1] + j)] = null;
        }
      }
      limpiar(c[0], c[1], 3, 3);
      deco.push({ tipo: 'casa', x: c[0], y: c[1], v: c[2], ancho: 3, alto: 3 });
    });
    function despejar(x0, y0, rx, ry) {
      for (var j = -ry; j <= ry; j++) for (var i = -rx; i <= rx; i++) {
        obj[idx(x0 + i, y0 + j)] = null;
        bloq[idx(x0 + i, y0 + j)] = 0;
        if (suelo[idx(x0 + i, y0 + j)] === 0) suelo[idx(x0 + i, y0 + j)] = 1;
      }
    }
    despejar(14, 22, 2, 1);
    despejar(26, 22, 2, 1);
    despejar(20, 24, 2, 1);
    npcs.push({ tipo: 'guia', id: 'guia', x: 20, y: 19, nombre: 'Maestra Main', oficio: 'archimaga', aspecto: { piel: '#ffd7ad', pelo: '#e8e8f0', ropa: '#7048e8', sombrero: 'mago', sombreroColor: '#5a3ec8', baston: true, peinado: 'largo', bastonColor: '#ffd43b' } });
    npcs.push({ tipo: 'sastre', id: 'sastre', x: 14, y: 22, nombre: 'Sastre Rizos', oficio: 'sastre', aspecto: { piel: '#f1c27d', pelo: '#b5651d', ropa: '#d6336c', sombrero: 'gorra', peinado: 'corto' } });
    npcs.push({ tipo: 'biblioteca', id: 'biblioteca', x: 26, y: 22, nombre: 'Archivero Tomo', oficio: 'bibliotecario', aspecto: { piel: '#ffe0bd', pelo: '#aaaaaa', ropa: '#2b6cb0', sombrero: 'ninguno', peinado: 'calvo', barba: '#aaaaaa' } });
    npcs.push({ tipo: 'tablon', id: 'tablon', x: 20, y: 24, nombre: 'Heraldo Logro', oficio: 'cronista', aspecto: { piel: '#d9a066', pelo: '#1e1e1e', ropa: '#f08c00', sombrero: 'fiesta', peinado: 'corto' } });
    for (var yy = 2; yy < h - 2; yy++)
      for (var xx = 2; xx < w - 2; xx++) if (suelo[idx(xx, yy)] === 0 && !obj[idx(xx, yy)] && !bloq[idx(xx, yy)] && r() < 0.06) deco.push({ tipo: 'arbusto', x: xx, y: yy, v: 0, sinBloqueo: true });
    return { w: w, h: h, suelo: suelo, obj: obj, bloq: bloq, deco: deco, npcs: npcs, portales: portales, jefe: null, inicio: { x: 20, y: 15 }, bioma: 'villa', reg: reg, villa: true };
  }

  root.Mundos = { REGIONES: REGIONES, construir: construir, construirVilla: construirVilla, W: W, H: H, aspectoNPC: aspectoNPC };
})(window);
