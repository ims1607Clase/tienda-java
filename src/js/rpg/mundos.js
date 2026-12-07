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
  /* ---------- Herramientas para montar mapas ---------- */
  function kit(w, h) {
    var K = { w: w, h: h, suelo: new Uint8Array(w * h), obj: new Array(w * h), bloq: new Uint8Array(w * h), deco: [], npcs: [], portales: [] };
    K.ok = function (x, y) { return x >= 0 && y >= 0 && x < w && y < h; };
    K.idx = function (x, y) { return y * w + x; };
    K.poner = function (x, y, tipo, v) { if (!K.ok(x, y)) return; K.obj[K.idx(x, y)] = { tipo: tipo, v: v || 0 }; K.bloq[K.idx(x, y)] = 1; };
    /* deja libre (sin objetos ni bloqueo) un rectángulo; con camino=true lo pavimenta */
    K.libre = function (x0, y0, x1, y1, camino) {
      for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (K.ok(x, y)) { K.obj[K.idx(x, y)] = null; K.bloq[K.idx(x, y)] = 0; if (camino) K.suelo[K.idx(x, y)] = 1; else if (K.suelo[K.idx(x, y)] === 2) K.suelo[K.idx(x, y)] = 0; }
    };
    K.pav = function (x0, y0, x1, y1) { K.libre(x0, y0, x1, y1, true); };
    K.agua = function (x0, y0, x1, y1) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (K.ok(x, y)) { K.obj[K.idx(x, y)] = null; K.suelo[K.idx(x, y)] = 2; K.bloq[K.idx(x, y)] = 1; } };
    K.puente = function (x0, y0, x1, y1) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (K.ok(x, y)) { K.obj[K.idx(x, y)] = null; K.suelo[K.idx(x, y)] = 3; K.bloq[K.idx(x, y)] = 0; } };
    /* casa 3x3: x,y = esquina superior izquierda; la puerta queda en (x+1, y+2) */
    K.casa = function (x, y, v) {
      K.libre(x, y, x + 2, y + 2); K.suelo[K.idx(x, y)] = K.suelo[K.idx(x, y)] === 1 ? 0 : K.suelo[K.idx(x, y)];
      for (var j = 0; j < 3; j++) for (var i = 0; i < 3; i++) { K.bloq[K.idx(x + i, y + j)] = 1; K.suelo[K.idx(x + i, y + j)] = 0; }
      K.deco.push({ tipo: 'casa', x: x, y: y, v: v, ancho: 3, alto: 3 });
    };
    /* puesto de mercado 5x4: x,y = esquina superior izquierda; el vendedor está dentro (x+2, y+2) y se le habla desde delante del mostrador */
    K.puesto = function (x, y, v, npc) {
      K.libre(x, y, x + 4, y + 3);
      for (var j = 0; j < 4; j++) for (var i = 0; i < 5; i++) { K.bloq[K.idx(x + i, y + j)] = 1; K.suelo[K.idx(x + i, y + j)] = 1; }
      K.deco.push({ tipo: 'puesto', x: x, y: y, v: v, ancho: 5, alto: 3, sy: y + 2 });
      K.deco.push({ tipo: 'mostrador', x: x, y: y + 3, v: v, ancho: 5, alto: 1, dy: -4 });
      npc.x = x + 2; npc.y = y + 2; npc.alcance = 2.9; npc.acceso = { x: x + 2, y: y + 4 }; npc.dentro = true;
      K.npcs.push(npc);
    };
    /* torre centrada en la casilla (tx, ty) de una muralla: su base queda en esa fila */
    K.torre = function (tx, ty) {
      K.obj[K.idx(tx, ty)] = null; K.bloq[K.idx(tx, ty)] = 1;
      K.deco.push({ tipo: 'torreM', x: tx - 1, y: ty - 2, dx: 8, ancho: 2, alto: 3 });
    };
    /* muralla rectangular con huecos: gaps = [{lado:'N'|'S'|'E'|'O', pos, ancho}] (pos = casilla de inicio del hueco) */
    K.muralla = function (x0, y0, x1, y1, gaps, sinTorres) {
      function hueco(x, y) {
        return (gaps || []).some(function (g) {
          if (g.lado === 'N') return y === y0 && x >= g.pos && x < g.pos + g.ancho;
          if (g.lado === 'S') return y === y1 && x >= g.pos && x < g.pos + g.ancho;
          if (g.lado === 'O') return x === x0 && y >= g.pos && y < g.pos + g.ancho;
          return x === x1 && y >= g.pos && y < g.pos + g.ancho;
        });
      }
      for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
        if (!(x === x0 || x === x1 || y === y0 || y === y1) || hueco(x, y)) continue;
        var horiz = y === y0 || y === y1 || hueco(x, y + 1) === false && false;
        K.poner(x, y, horiz ? 'muro' : 'muroV', (x * 5 + y * 3) % 9 === 0 ? 1 : 0);
      }
      /* los tramos verticales acaban en la cara frontal si debajo hay hueco */
      for (var yy = y0 + 1; yy < y1; yy++) [x0, x1].forEach(function (xx) { if (!hueco(xx, yy) && hueco(xx, yy + 1)) K.poner(xx, yy, 'muro', 0); });
      if (sinTorres) return;
      K.torre(x0, y0); K.torre(x1, y0); K.torre(x0, y1); K.torre(x1, y1);
      (gaps || []).forEach(function (g) {
        if (g.lado === 'N') { K.torre(g.pos - 1, y0); K.torre(g.pos + g.ancho, y0); }
        else if (g.lado === 'S') { K.torre(g.pos - 1, y1); K.torre(g.pos + g.ancho, y1); }
        else if (g.lado === 'O') { K.torre(x0, g.pos - 1); K.torre(x0, g.pos + g.ancho); }
        else { K.torre(x1, g.pos - 1); K.torre(x1, g.pos + g.ancho); }
      });
    };
    K.arbusto = function (x, y) { K.deco.push({ tipo: 'arbusto', x: x, y: y, v: 0, sinBloqueo: true }); };
    return K;
  }
  function resultado(K, extra) {
    var o = { w: K.w, h: K.h, suelo: K.suelo, obj: K.obj, bloq: K.bloq, deco: K.deco, npcs: K.npcs, portales: K.portales, jefe: null };
    for (var k in extra) o[k] = extra[k];
    /* cofres del día: sitios libres y tranquilos, siempre los mismos en cada región */
    var rr = azar(hash('cofres' + (o.reg ? o.reg.id : 'x') + (o.villa ? 'v' : ''))), quiero = o.villa ? 3 : 4, hechos = 0, intentos = 0;
    o.cofres = [];
    function lejos(x, y) {
      var lista = K.npcs.map(function (n) { return [n.x, n.y]; }).concat(K.portales.map(function (q) { return [q.x, q.y]; }), [[o.inicio.x, o.inicio.y]]);
      if (o.jefe) lista.push([o.jefe.x, o.jefe.y]);
      return lista.every(function (q) { return Math.abs(q[0] - x) + Math.abs(q[1] - y) > 5; });
    }
    while (hechos < quiero && intentos++ < 800) {
      var cx = 4 + Math.floor(rr() * (K.w - 8)), cy = 4 + Math.floor(rr() * (K.h - 8)), ok = true;
      for (var dy = -1; dy <= 1 && ok; dy++) for (var dx = -1; dx <= 1; dx++) { var ii = K.idx(cx + dx, cy + dy); if (K.suelo[ii] !== 0 || K.obj[ii] || K.bloq[ii]) { ok = false; break; } }
      if (ok && K.deco.some(function (d) { return Math.abs(d.x - cx) < 3 && Math.abs(d.y - cy) < 3; })) ok = false;
      if (ok && o.cofres.some(function (c) { return Math.abs(c.x - cx) + Math.abs(c.y - cy) < 12; })) ok = false;
      if (ok && !lejos(cx, cy)) ok = false;
      if (!ok) continue;
      K.poner(cx, cy, 'cofre', 0);
      o.cofres.push({ id: (o.villa ? 'v' : 'r' + o.reg.id) + '-' + hechos, x: cx, y: cy });
      hechos++;
    }
    return o;
  }
  /* En los mapas de castillo, la masa de piedra se dibuja plana por arriba y con cara frontal en el borde. */
  function acabadoPiedra(K) {
    for (var y = 0; y < K.h; y++) for (var x = 0; x < K.w; x++) {
      var o = K.obj[K.idx(x, y)];
      if (!o || o.tipo !== 'masa') continue;
      var sur = K.ok(x, y + 1) ? K.obj[K.idx(x, y + 1)] : { tipo: 'masa' };
      var abajoLibre = !sur || (sur.tipo !== 'masa' && sur.tipo !== 'muro' && sur.tipo !== 'muroV');
      o.tipo = abajoLibre ? 'muro' : 'muroT'; o.v = abajoLibre && (x * 7 + y * 3) % 11 === 0 ? 1 : 0;
    }
  }

  /* ---------- Una región: aldea en dos calles (serpentina), con fortín del jefe ---------- */
  function construir(reg, niveles) {
    var W2 = 64, H2 = 40, K = kit(W2, H2), r = azar(hash('mapa' + reg.id)), bio = reg.bioma;
    var castillo = bio === 'torre' || bio === 'fortaleza';
    var nPnj = niveles.length - 1;
    /* relleno: bosque (o masa de piedra en los castillos) */
    var fil = { valle: 'arbol', bosque: 'arbol', ciudad: 'arbol', rio: 'arbol', montana: 'pino', cueva: 'roca' }[bio] || 'arbol';
    for (var y = 0; y < H2; y++) for (var x = 0; x < W2; x++) {
      if (castillo) K.poner(x, y, 'masa', 0);
      else if ((x < 2 || y < 2 || x >= W2 - 2 || y >= H2 - 2) || r() < (bio === 'bosque' ? 0.34 : bio === 'ciudad' ? 0.05 : 0.17)) K.poner(x, y, fil, Math.floor(r() * 3));
    }
    /* calles: A (norte) y B (sur) unidas por una carretera al este; la entrada está al oeste de A */
    var yA = 8, yB = 24, xE = 58;
    K.pav(3, yA, xE + 1, yA + 1); K.pav(xE, yA, xE + 1, yB + 1); K.pav(4, yB, xE + 1, yB + 1);
    K.pav(1, yA - 1, 5, yA + 2); /* plaza de entrada */
    /* aldeanos: casas (o salas) en fila A (de oeste a este) y fila B (de este a oeste) */
    var nA = Math.ceil(nPnj / 2), nB = nPnj - nA, huecos = [];
    function reparte(n, fila, yCasa) {
      for (var i = 0; i < n; i++) {
        var hx = Math.round(9 + (i + 0.5) * (46 / n)) - 1;
        huecos.push({ hx: hx, hy: yCasa, fila: fila, i: i, n: n });
      }
    }
    reparte(nA, 'A', 4); reparte(nB, 'B', 20);
    var ordenB = huecos.filter(function (h) { return h.fila === 'B'; }).sort(function (a, b) { return b.hx - a.hx; });
    var orden = huecos.filter(function (h) { return h.fila === 'A'; }).sort(function (a, b) { return a.hx - b.hx; }).concat(ordenB);
    var oficios = reg.oficios || ['aldeano'];
    orden.forEach(function (h, n) {
      var lvl = niveles[n], ay = h.hy + 3; /* fila de la entrada de la casa */
      if (castillo) {
        K.libre(h.hx - 1, h.hy, h.hx + 3, ay + 1, true); /* sala tallada en la piedra */
        K.pav(h.hx - 1, ay, h.hx + 3, ay + 1);
        K.poner(h.hx - 1, h.hy + 1, n % 2 ? 'libros' : 'cartel', 0); K.poner(h.hx + 3, h.hy + 1, n % 3 === 0 ? 'cofre' : 'farola', 0);
        K.poner(h.hx + 1, h.hy, 'farola', 0);
      } else {
        K.casa(h.hx, h.hy, (n + reg.id) % 5);
        K.pav(h.hx, ay, h.hx + 2, ay);
        K.libre(h.hx - 2, ay, h.hx + 4, ay, false);
        K.pav(h.hx, ay, h.hx + 2, ay);
        /* arbustos y farola a los lados */
        K.poner(h.hx - 2, ay, n % 2 ? 'farola' : 'arbusto', 0); K.poner(h.hx + 4, ay, 'arbusto', 0);
      }
      var nombre = NOMBRES[(hash(lvl.id) + n * 7) % NOMBRES.length];
      K.npcs.push({ tipo: 'quest', id: lvl.id, x: h.hx + 1, y: ay, nombre: nombre, oficio: oficios[n % oficios.length], aspecto: aspectoNPC(lvl.id, oficios[n % oficios.length]), nivel: lvl, orden: n });
    });
    /* zona central entre las dos calles: plaza, estanque, jardines (o río en la región del río) */
    var yM0 = yA + 3, yM1 = yB - 7; /* 11..17 */
    if (castillo) {
      K.pav(10, yA + 2, 11, yB - 1); K.pav(30, yA + 2, 31, yB - 1); K.pav(50, yA + 2, 51, yB - 1);
      K.libre(14, yM0 + 1, 27, yM1 - 1, true); K.libre(34, yM0 + 1, 47, yM1 - 1, true);
      [[15, 12], [26, 12], [15, 16], [26, 16], [35, 12], [46, 12], [35, 16], [46, 16]].forEach(function (p) { K.poner(p[0], p[1], 'farola', 0); });
    } else {
      /* pasos entre calles para que no haya que dar toda la vuelta */
      K.pav(14, yA + 2, 15, yB - 1); K.pav(36, yA + 2, 37, yB - 1);
      K.libre(18, yM0, 33, yM1, false);
      if (bio === 'rio') {
        K.agua(3, yM0 + 1, 62, yM1 - 1);
        K.puente(14, yM0, 15, yM1); K.puente(36, yM0, 37, yM1); K.puente(xE, yM0, xE + 1, yM1);
      } else if (bio === 'ciudad') {
        K.pav(20, yM0, 31, yM1); K.deco.push({ tipo: 'fuente', x: 25, y: yM0 + 2, ancho: 2, alto: 2 }); K.bloq[K.idx(25, yM0 + 2)] = K.bloq[K.idx(26, yM0 + 2)] = K.bloq[K.idx(25, yM0 + 3)] = K.bloq[K.idx(26, yM0 + 3)] = 1;
        K.libre(40, yM0, 56, yM1, false); K.casa(41, yM0 + 1, 2); K.casa(47, yM0 + 1, 4); K.casa(53, yM0 + 1, 1);
        K.libre(4, yM0, 12, yM1, false); K.casa(5, yM0 + 1, 3); K.casa(9, yM0 + 1, 0);
      } else {
        K.agua(21, yM0 + 1, 30, yM1 - 1); K.agua(22, yM0, 29, yM0); K.agua(22, yM1, 29, yM1);
        K.libre(44, yM0, 55, yM1, false); K.agua(46, yM0 + 1, 52, yM1 - 1);
      }
      /* despeja los bordes de las calles de árboles */
      K.libre(3, yA - 1, xE + 1, yA - 1, false); K.libre(4, yB + 2, xE + 1, yB + 3, false);
    }
    /* vallas a lo largo de las calles y casas/huertos extra en las zonas verdes */
    if (!castillo) {
      function vallar(yv, desde, hasta) {
        for (var vx = desde; vx <= hasta; vx++) {
          var kv = K.idx(vx, yv), cerca = orden.some(function (h) { return vx >= h.hx - 2 && vx <= h.hx + 4; });
          var pasillo = (vx >= 14 && vx <= 15) || (vx >= 36 && vx <= 37) || vx >= xE - 1;
          if (!cerca && !pasillo && K.suelo[kv] === 0 && !K.bloq[kv] && vx > 5) K.poner(vx, yv, 'valla', 0);
        }
      }
      vallar(yA - 1, 4, xE); vallar(yB - 1, 4, xE);
      if (bio !== 'rio' && bio !== 'ciudad') {
        vallar(yA + 2, 4, xE);
        K.libre(4, yM0 + 1, 13, yM1, false); K.casa(5, yM0 + 1, 1); K.casa(9, yM0 + 1, 3);
        for (var gx = 4; gx <= 12; gx++) { if (gx % 2 === 0) { K.arbusto(gx, yM1 - 1); K.arbusto(gx, yM1); } K.poner(gx, yM1 + 1, 'valla', 0); }
        K.libre(38, yM0 + 1, 43, yM1, false); K.casa(39, yM0 + 1, 4);
        for (var hxg = 38; hxg <= 43; hxg++) { K.arbusto(hxg, yM1); K.poner(hxg, yM1 + 1, 'valla', 0); }
        for (var hy4 = yM0 + 1; hy4 <= yM1; hy4++) K.poner(44, hy4, 'valla', 0);
      }
    }
    /* entrada y portal de salida */
    K.libre(1, yA - 1, 2, yA + 2, true); K.pav(1, yA - 1, 5, yA + 2);
    K.portales.push({ x: 1, y: yA, destino: 'atras' });
    K.libre(1, yA, 2, yA + 1, true);
    /* fortín del jefe (suroeste): muralla con torres alineadas y puerta al norte */
    var kx0 = 2, ky0 = 28, kx1 = castillo ? 61 : 24, ky1 = 38;
    K.libre(kx0, ky0, kx1, ky1);
    for (var yy = ky0; yy <= ky1; yy++) for (var xx = kx0; xx <= kx1; xx++) { K.suelo[K.idx(xx, yy)] = 1; K.obj[K.idx(xx, yy)] = null; K.bloq[K.idx(xx, yy)] = 0; }
    K.pav(9, yB + 2, 10, ky0); /* camino desde la calle B hasta la puerta */
    if (castillo) {
      K.libre(kx0 + 1, ky0 + 1, kx1 - 1, ky1 - 1, true);
      for (var px2 = 8; px2 <= 56; px2 += 6) { K.poner(px2, ky0 + 2, 'pilar', 0); K.poner(px2, ky1 - 3, 'pilar', 0); }
      for (var fx2 = 5; fx2 <= 59; fx2 += 18) { K.poner(fx2, ky0 + 1, 'farola', 0); K.poner(fx2, ky1 - 1, 'farola', 0); }
    } else {
      K.muralla(kx0, ky0, kx1, ky1, [{ lado: 'N', pos: 9, ancho: 2 }]);
      K.pav(9, ky0, 10, ky0);
      [[5, 31], [20, 31], [5, 35], [20, 35]].forEach(function (p) { K.poner(p[0], p[1], 'farola', 0); });
    }
    var bx = castillo ? 40 : 13, by = castillo ? 33 : 32, pxs = castillo ? 51 : 11;
    K.libre(kx0 + 1, ky0 + 1, kx1 - 1, ky1 - 1, true);
    if (castillo) { for (var ppx = 8; ppx <= 56; ppx += 6) { K.poner(ppx, ky0 + 2, 'pilar', 0); K.poner(ppx, ky1 - 3, 'pilar', 0); } }
    K.portales.push({ x: pxs, y: ky1 - 3, destino: 'siguiente' });
    K.libre(pxs, ky1 - 3, pxs + 1, ky1 - 2, true);
    /* zona sureste: estanque con huerto (aire libre) o barrio de casas (ciudad) */
    if (!castillo) {
      if (bio === 'ciudad') {
        K.pav(28, yB + 2, 29, 36); K.pav(28, 33, 60, 34);
        for (var cx3 = 31; cx3 <= 55; cx3 += 6) { K.libre(cx3 - 1, 29, cx3 + 3, 32, false); K.casa(cx3, 30 - 0, (cx3 + 1) % 5); K.libre(cx3 - 1, 35, cx3 + 3, 37, false); K.casa(cx3, 35, (cx3 + 3) % 5); }
      } else {
        K.libre(30, 29, 60, 38, false); K.agua(38, 31, 54, 36); K.pav(28, yB + 2, 29, 34);
        for (var hx3 = 31; hx3 <= 60; hx3 += 3) for (var hy3 = 29; hy3 <= 38; hy3 += 9) if (!K.bloq[K.idx(hx3, hy3)]) K.poner(hx3, hy3, fil, (hx3 + hy3) % 3);
      }
    }
    /* un poco de vida: flores sueltas y arbustos fuera de las calles */
    for (var fy = 3; fy < H2 - 3; fy++) for (var fx = 3; fx < W2 - 3; fx++) {
      var k2 = K.idx(fx, fy);
      if (!castillo && K.suelo[k2] === 0 && !K.obj[k2] && !K.bloq[k2] && r() < 0.06) K.arbusto(fx, fy);
    }
    if (castillo) acabadoPiedra(K);
    return resultado(K, { jefe: { x: bx, y: by, region: reg }, inicio: { x: 4, y: yA + 1 }, bioma: bio, reg: reg });
  }

  /* ---------- La fortaleza central (Villa Main) ---------- */
  function construirVilla() {
    var reg = REGIONES[0], K = kit(48, 34), r = azar(77);
    var X0 = 4, Y0 = 4, X1 = 43, Y1 = 29;
    for (var y = 0; y < K.h; y++) for (var x = 0; x < K.w; x++) {
      var dentro = x > X0 && x < X1 && y > Y0 && y < Y1;
      if (!dentro && y !== Y1 + 1 && !(y === Y1 + 2 && x > 20 && x < 27) && (x < X0 - 1 || x > X1 + 1 || y < Y0 - 1 || y > Y1 + 1 || r() < 0.55)) K.poner(x, y, 'arbol', Math.floor(r() * 3));
    }
    /* patio: salón de los portales, avenida central, plaza, calle transversal */
    K.pav(X0 + 1, Y0 + 1, X1 - 1, Y0 + 5);
    K.pav(23, Y0 + 6, 24, K.h - 1);
    K.pav(X0 + 1, 21, X1 - 1, 22);
    for (var yy = 11; yy <= 21; yy++) for (var xx = 17; xx <= 30; xx++) { var d = Math.sqrt((xx - 23.5) * (xx - 23.5) * 0.9 + (yy - 16) * (yy - 16) * 1.35); if (d < 4.8) K.pav(xx, yy, xx, yy); }
    K.libre(X0 + 1, Y0 + 6, X1 - 1, Y1 - 1, false);
    K.pav(23, Y0 + 6, 24, K.h - 1); K.pav(X0 + 1, 21, X1 - 1, 22);
    for (var yq = 11; yq <= 21; yq++) for (var xq = 17; xq <= 30; xq++) { var dq = Math.sqrt((xq - 23.5) * (xq - 23.5) * 0.9 + (yq - 16) * (yq - 16) * 1.35); if (dq < 4.8) K.pav(xq, yq, xq, yq); }
    K.muralla(X0, Y0, X1, Y1, [{ lado: 'S', pos: 23, ancho: 2 }]);
    K.libre(23, Y1, 24, K.h - 1, true);
    /* portales en el salón del norte */
    var px = [7, 11, 16, 20, 26, 30, 35, 39];
    px.forEach(function (x, n) {
      K.pav(x - 1, Y0 + 1, x + 2, Y0 + 5); K.portales.push({ x: x, y: Y0 + 1, destino: 'region', region: n + 1 });
      /* cada portal con su propia decoración, según la región */
      var DEC = [['arbusto', 'arbol'], ['pino', 'pino'], ['caja', 'cartel'], ['pilar', 'pilar'], ['roca', 'caja'], ['libros', 'cartel'], ['roca', 'pino'], ['cristal', 'farola']][n];
      [[x - 1, Y0 + 1, 0], [x - 1, Y0 + 2, 1], [x + 2, Y0 + 1, 1], [x + 2, Y0 + 2, 0]].forEach(function (q, k) {
        var t = DEC[k < 2 ? 0 : 1]; if (t === 'arbusto') K.deco.push({ tipo: 'arbusto', x: q[0], y: q[1], v: 0, sinBloqueo: true }); else K.poner(q[0], q[1], t, q[2]);
      });
    });
    [9, 18, 28, 37].forEach(function (fx) { K.poner(fx, Y0 + 5, 'farola', 0); });
    [5, 42].forEach(function (fx) { K.poner(fx, Y0 + 2, 'pilar', 0); K.poner(fx, Y0 + 4, 'pilar', 0); });
    /* portal de práctica, en la esquina tranquila del suroeste: se va despertando con las lecciones */
    K.pav(6, 24, 10, 28); K.pav(10, 26, 12, 27); K.portales.push({ x: 7, y: 24, destino: 'practica' });
    /* claro escondido: rodeado de árboles y rocas, con una sola entrada por el este, cristales y farolas */
    for (var ty = 22; ty <= 28; ty++) { K.poner(5, ty, 'pino', ty % 3); }
    for (var tx = 6; tx <= 10; tx++) { K.poner(tx, 22, tx % 2 ? 'arbol' : 'pino', tx % 3); K.poner(tx, 23, 'arbol', (tx + 1) % 3); }
    [[11, 22], [11, 23], [11, 24], [12, 23], [11, 28], [12, 28]].forEach(function (q) { K.poner(q[0], q[1], q[0] === 12 ? 'roca' : 'arbol', q[1] % 3); });
    K.poner(11, 25, 'roca', 1);
    K.poner(6, 26, 'cristal', 0); K.poner(10, 26, 'cristal', 1); K.poner(6, 28, 'farola', 0); K.poner(10, 28, 'farola', 0);
    /* fuente */
    K.deco.push({ tipo: 'fuente', x: 23, y: 14, ancho: 2, alto: 2 });
    for (var fj = 0; fj < 2; fj++) for (var fi = 0; fi < 2; fi++) K.bloq[K.idx(23 + fi, 14 + fj)] = 1;
    /* calle de tiendas: cada vendedor está dentro de su puesto, detrás del mostrador */
    K.pav(9, 15, 13, 16); K.pav(11, 17, 12, 21);
    K.pav(34, 15, 38, 16); K.pav(36, 17, 37, 21);
    K.puesto(9, 11, 1, { tipo: 'sastre', id: 'sastre', nombre: 'Sastre Rizos', oficio: 'sastre', aspecto: { piel: '#f1c27d', pelo: '#b5651d', ropa: '#d6336c', sombrero: 'gorra', peinado: 'corto' } });
    K.puesto(34, 11, 2, { tipo: 'biblioteca', id: 'biblioteca', nombre: 'Archivero Tomo', oficio: 'bibliotecario', aspecto: { piel: '#ffe0bd', pelo: '#aaaaaa', ropa: '#2b6cb0', sombrero: 'ninguno', peinado: 'calvo', baston: false } });
    K.npcs.push({ tipo: 'guia', id: 'guia', x: 23, y: 19, nombre: 'Maestra Main', oficio: 'archimaga', aspecto: { piel: '#ffd7ad', pelo: '#e8e8f0', ropa: '#7048e8', sombrero: 'mago', sombreroColor: '#5a3ec8', baston: true, peinado: 'largo' } });
    K.pav(12, 27, 22, 28); K.pav(25, 27, 35, 28);
    K.puesto(14, 23, 0, { tipo: 'tienda', id: 'tienda', nombre: 'Mercader Cobre', oficio: 'mercader', aspecto: { piel: '#c68642', pelo: '#5a3a1a', ropa: '#2f9e44', sombrero: 'paja', peinado: 'corto' } });
    K.puesto(29, 23, 3, { tipo: 'tablon', id: 'tablon', nombre: 'Heraldo Logro', oficio: 'cronista', aspecto: { piel: '#d9a066', pelo: '#1e1e1e', ropa: '#f08c00', sombrero: 'fiesta', peinado: 'corto' } });
    /* farolas y jardines */
    [[21, 12], [26, 12], [21, 20], [26, 20], [21, 26], [26, 26], [8, 22], [40, 22]].forEach(function (p) { if (!K.bloq[K.idx(p[0], p[1])]) K.poner(p[0], p[1], 'farola', 0); });
    for (var ay = Y0 + 7; ay < Y1; ay++) for (var ax = X0 + 2; ax < X1 - 1; ax++) {
      var kk = K.idx(ax, ay);
      if (K.suelo[kk] === 0 && !K.obj[kk] && !K.bloq[kk] && r() < 0.09) K.arbusto(ax, ay);
    }
    return resultado(K, { inicio: { x: 23, y: 18 }, bioma: 'villa', reg: reg, villa: true });
  }

  root.Mundos = { REGIONES: REGIONES, construir: construir, construirVilla: construirVilla, W: W, H: H, aspectoNPC: aspectoNPC };
})(window);
