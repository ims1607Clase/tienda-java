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
    K.adoq = function (x0, y0, x1, y1) { K.libre(x0, y0, x1, y1, true); for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (K.ok(x, y)) K.suelo[K.idx(x, y)] = 4; };
    K.prado = function (x0, y0, x1, y1) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (K.ok(x, y) && K.suelo[K.idx(x, y)] === 0) K.suelo[K.idx(x, y)] = 5; };
    K.agua = function (x0, y0, x1, y1) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (K.ok(x, y)) { K.obj[K.idx(x, y)] = null; K.suelo[K.idx(x, y)] = 2; K.bloq[K.idx(x, y)] = 1; } };
    K.puente = function (x0, y0, x1, y1) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (K.ok(x, y)) { K.obj[K.idx(x, y)] = null; K.suelo[K.idx(x, y)] = 3; K.bloq[K.idx(x, y)] = 0; } };
    /* casa 3x3: x,y = esquina superior izquierda; la puerta queda en (x+1, y+2) */
    K.casa = function (x, y, v) {
      K.libre(x, y, x + 2, y + 2); K.suelo[K.idx(x, y)] = K.suelo[K.idx(x, y)] === 1 ? 0 : K.suelo[K.idx(x, y)];
      for (var j = 0; j < 3; j++) for (var i = 0; i < 3; i++) { K.bloq[K.idx(x + i, y + j)] = 1; K.suelo[K.idx(x + i, y + j)] = 0; }
      /* quita las flores y matojos que hubiera debajo de la casa y en su puerta */
      K.deco = K.deco.filter(function (d) { return !(d.sinBloqueo && d.x >= x && d.x <= x + 2 && d.y >= y && d.y <= y + 3); });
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
    K.muralla = function (x0, y0, x1, y1, gaps, sinTorres, frente) {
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
        var horiz = frente || y === y0 || y === y1 || hueco(x, y + 1) === false && false;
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
    var rr = azar(hash('cofres' + (o.reg ? o.reg.id : 'x') + (o.villa ? 'v' : ''))), quiero = o.villa ? 6 : 4, hechos = 0, intentos = 0;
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

  /* ---------- Villa Main: un pueblo grande con un rincón temático para cada portal ---------- */
  var CONSEJOS = [
    ['Antes de escribir código, escribe los pasos en español o en papel. Eso es pensar el algoritmo, y es lo más importante.', 'Si no sabes explicar el problema con palabras, todavía no estás listo para programarlo.', 'Primero entiende, luego teclea: el ordenador solo hace lo que tú le dices, paso a paso.'],
    ['Haz una traza: una tabla con el valor de cada variable después de cada línea. Con eso descubres casi cualquier error de lógica.', 'Cuando dudes de lo que hace un bucle, ejecútalo a mano con papel y lápiz las primeras vueltas.', 'Leer el código como lo lee el ordenador, línea a línea y sin adivinar, es una habilidad que se entrena.'],
    ['Un error no es un fracaso: es una pista. Lee el mensaje entero, que casi siempre te dice la línea y el tipo de fallo.', 'Cuando algo falla, cambia una sola cosa cada vez. Si cambias cinco, no sabrás cuál arregló o rompió el programa.', 'Pregúntate antes de ejecutar: «¿qué espero que pase?». Si pasa otra cosa, ahí está el aprendizaje.'],
    ['Divide un problema grande en problemas pequeños y resuelve uno cada vez. Casi todo ejercicio difícil es una suma de fáciles.', 'Si un ejercicio te abruma, resuelve primero el caso más simple y luego ve ampliándolo.', 'Pensar en entrada, proceso y salida te ordena la cabeza: ¿qué recibo, qué hago y qué devuelvo?'],
    ['Con System.out.println puedes ver el valor de una variable mientras el programa corre. Es la mejor lupa del programador.', 'Pon un println antes y después de la línea sospechosa y verás dónde cambia lo que esperabas.', 'Cuando encuentres el fallo, quita los println de prueba para que el resultado quede limpio.'],
    ['Prueba tu programa con valores límite: 0, 1, un número negativo, el mayor y el menor posible. Ahí se esconden los bugs.', 'Antes de dar un ejercicio por bueno, pruébalo con al menos tres entradas distintas.', 'Si sabes el resultado de antemano, comparar con lo que da tu programa es la forma más rápida de comprobarlo.'],
    ['Dale nombres claros a las variables: precioTotal y edad dicen más que a y b2. Tu yo del futuro te lo agradecerá.', 'El código se lee muchas más veces de las que se escribe: déjalo ordenado, con sangría y espacios.', 'Un comentario bueno cuenta el «por qué», no repite lo que ya dice el código.'],
    ['Cuidado: = asigna un valor y == compara. Confundirlos en un if es de los fallos más típicos.', 'Con && tienen que cumplirse las dos condiciones; con || basta con que se cumpla una.', 'Un else if solo se mira si las condiciones de antes han salido falsas. El orden importa.'],
    ['Un for es ideal cuando sabes cuántas veces repetir; un while, cuando depende de una condición que va cambiando.', 'Si tu bucle no termina nunca, mira si la variable de la condición cambia dentro del bucle.', 'Cuidado con el «uno de más» o «uno de menos»: revisa si el bucle debe usar < o <=.'],
    ['El resto, %, sirve para saber si un número es par, si es múltiplo de otro o para repetir un ciclo.', 'En Java, dividir dos enteros da otro entero: 7 / 2 es 3. Si quieres decimales, usa un double.', 'Una variable es una caja con nombre y tipo: guarda el tipo correcto en cada caja.'],
    ['Practica un poco cada día: veinte minutos diarios valen más que cuatro horas un domingo.', 'Si llevas veinte minutos atascado, levántate, bebe agua y vuelve. El cerebro sigue pensando por detrás.', 'Explicar tu código en voz alta, aunque sea a un patito de goma, te hace encontrar el fallo tú solo.'],
    ['Copiar sin entender no enseña. Escribe el ejemplo con tus palabras, cambia los valores y mira qué pasa.', 'Resolver el mismo ejercicio de dos formas distintas es una de las mejores prácticas que existen.', 'No te compares con nadie: compárate con el tú de la semana pasada.'],
    ['Antes de un examen, haz ejercicios sin mirar los apuntes. Releer da sensación de saber, practicar da el saber.', 'Lo que más se aprende es de los ejercicios que fallas: apunta por qué fallaste y repítelos días después.', 'Si te equivocas en un test del juego, lee la explicación y vuelve a intentarlo: así se fija.'],
    ['Programar es resolver problemas con lógica; el lenguaje es solo el idioma. Aprende a pensar y cualquier lenguaje te saldrá más fácil.', 'Pregunta sin miedo: preguntar bien (qué intentaste, qué esperabas, qué pasó) es parte del oficio.', 'Cada programador que admiras empezó sin saber qué era una variable. Paciencia: vas bien.']
  ];
  var CONSEJEROS = [
    ['Maestro Pseudo', 'maestro', 24, 16], ['Dama Traza', 'cronista', 56, 17], ['Ermitaño Depura', 'ermitaño', 40, 12], ['Cartero Divide', 'cartero', 22, 32],
    ['Bibliotecaria Lógica', 'bibliotecaria', 58, 33], ['Monje Println', 'monje', 24, 50], ['Escriba Claro', 'escriba', 56, 51], ['Guardiana Condición', 'guardiana', 16, 24],
    ['Herrero Bucle', 'herrero', 61, 40], ['Boticario Resto', 'boticario', 16, 42], ['Pastora Constante', 'pastora', 61, 24], ['Cocinero Examen', 'cocinero', 34, 32],
    ['Pescador Paciencia', 'pescador', 40, 46], ['Cartógrafa Pregunta', 'cartógrafa', 47, 50]
  ];
  /* que ningún vecino se parezca al jugador (túnica azul/morada, sombrero de mago y bastón) */
  var TIERRAS = ['#8a5a2e', '#2b8a3e', '#c2255c', '#e8590c', '#0c8599', '#f08c00', '#5c940d', '#a61e4d'];
  function distinto(a, k) {
    if (a.sombrero === 'mago') a.sombrero = ['ninguno', 'gorra', 'capucha', 'paja'][k % 4];
    a.baston = false; delete a.sombreroColor;
    if (/^#(7048e8|1971c2|862e9c|4263eb|5a3ec8)$/i.test(a.ropa)) a.ropa = TIERRAS[k % TIERRAS.length];
    return a;
  }
  function construirVilla() {
    var reg = REGIONES[0], W2 = 80, H2 = 60, K = kit(W2, H2), r = azar(77);
    /* poner un objeto solo en suelo libre (nunca sobre caminos) */
    function libreT(x, y) { return K.ok(x, y) && (K.suelo[K.idx(x, y)] === 0 || K.suelo[K.idx(x, y)] === 5) && !K.obj[K.idx(x, y)] && !K.bloq[K.idx(x, y)]; }
    function T(x, y, t, v) { if (libreT(x, y)) K.poner(x, y, t, v); }
    function flor(x, y, v) { if (libreT(x, y)) K.deco.push({ tipo: 'flores', x: x, y: y, v: v === undefined ? Math.floor(r() * 5) : v, sinBloqueo: true }); }
    function arbusto(x, y) { if (libreT(x, y)) K.arbusto(x, y); }
    function arbol(x, y) { T(x, y, r() < 0.55 ? 'arbol' : 'pino', Math.floor(r() * 3)); }
    function bosquecillo(cx, cy, rad, dens) { for (var j = -rad; j <= rad; j++) for (var i = -rad; i <= rad; i++) if (i * i + j * j <= rad * rad && r() < dens) arbol(cx + i, cy + j); }
    function ya(x, y, t, v) { K.poner(x, y, t, v || 0); }

    /* ---- terreno: bosque exterior, bosquecillos, prados con flores y estanques ---- */
    for (var y = 0; y < H2; y++) for (var x = 0; x < W2; x++)
      if (x < 4 || x > W2 - 5 || y < 4 || y > H2 - 5) { if (r() < 0.94) K.poner(x, y, r() < 0.6 ? 'arbol' : 'pino', Math.floor(r() * 3)); }
    for (var q = 0; q < 34; q++) bosquecillo(6 + Math.floor(r() * 68), 6 + Math.floor(r() * 48), 2 + Math.floor(r() * 3), 0.55);
    for (var m = 0; m < 26; m++) { var mx = 6 + Math.floor(r() * 68), my = 6 + Math.floor(r() * 48), mr = 2 + Math.floor(r() * 3); K.prado(mx - mr, my - mr, mx + mr, my + mr); }

    /* ---- caminos principales ---- */
    K.pav(6, 16, 73, 17); K.pav(6, 32, 73, 33); K.pav(6, 50, 73, 51);
    K.pav(40, 6, 41, 52); K.pav(16, 16, 17, 51); K.pav(60, 16, 61, 51);

    /* ---- plaza central de adoquín con fuente, estatuas, bancos y jardineras ---- */
    for (var yy = 23; yy <= 42; yy++) for (var xx = 30; xx <= 51; xx++) { var d = Math.sqrt((xx - 40.5) * (xx - 40.5) * 0.85 + (yy - 32.5) * (yy - 32.5) * 1.3); if (d < 7.2) K.adoq(xx, yy, xx, yy); }
    K.adoq(31, 28, 50, 29); K.adoq(31, 40, 50, 41); K.adoq(40, 23, 41, 42);
    K.deco.push({ tipo: 'fuente', x: 40, y: 31, ancho: 2, alto: 2 });
    for (var fj = 0; fj < 2; fj++) for (var fi = 0; fi < 2; fi++) K.bloq[K.idx(40 + fi, 31 + fj)] = 1;
    K.puesto(31, 24, 1, { tipo: 'sastre', id: 'sastre', nombre: 'Sastre Rizos', oficio: 'sastre', aspecto: { piel: '#f1c27d', pelo: '#b5651d', ropa: '#d6336c', sombrero: 'gorra', peinado: 'corto' } });
    K.puesto(46, 24, 2, { tipo: 'biblioteca', id: 'biblioteca', nombre: 'Archivero Tomo', oficio: 'bibliotecario', aspecto: { piel: '#ffe0bd', pelo: '#aaaaaa', ropa: '#2b6cb0', sombrero: 'ninguno', peinado: 'calvo', baston: false } });
    K.npcs.push({ tipo: 'guia', id: 'guia', x: 40, y: 35, nombre: 'Maestra Main', oficio: 'archimaga', aspecto: { piel: '#ffd7ad', pelo: '#e8e8f0', ropa: '#7048e8', sombrero: 'mago', sombreroColor: '#5a3ec8', baston: true, peinado: 'largo' } });
    K.puesto(31, 36, 0, { tipo: 'tienda', id: 'tienda', nombre: 'Mercader Cobre', oficio: 'mercader', aspecto: { piel: '#c68642', pelo: '#5a3a1a', ropa: '#2f9e44', sombrero: 'paja', peinado: 'corto' } });
    K.puesto(46, 36, 3, { tipo: 'tablon', id: 'tablon', nombre: 'Heraldo Logro', oficio: 'cronista', aspecto: { piel: '#d9a066', pelo: '#1e1e1e', ropa: '#f08c00', sombrero: 'fiesta', peinado: 'corto' } });
    [[36, 30, 'banco'], [44, 30, 'banco'], [36, 35, 'banco'], [44, 35, 'banco'], [35, 32, 'estatua'], [46, 32, 'estatua']].forEach(function (p) { ya(p[0], p[1], p[2]); });
    [[37, 28], [44, 28], [37, 41], [44, 41], [33, 31], [48, 31], [33, 35], [48, 35]].forEach(function (p) { ya(p[0], p[1], 'farola'); });
    [[34, 29], [47, 29], [34, 40], [47, 40]].forEach(function (p, k) { ya(p[0], p[1], 'seto'); flor(p[0] + 1, p[1], k); });
    K.libre(40, 34, 41, 38, false); K.adoq(40, 34, 41, 38);

    /* ---- monumento del norte: el Primer Programador, entre estandartes y braseros ---- */
    K.adoq(36, 6, 45, 12);
    ya(38, 9, 'estatua'); ya(43, 9, 'estatua');
    [[36, 6, 0], [45, 6, 2], [38, 6, 1], [43, 6, 3]].forEach(function (p) { ya(p[0], p[1], 'estandarte', p[2]); });
    [[38, 11], [43, 11], [38, 7], [43, 7]].forEach(function (p) { ya(p[0], p[1], 'brasero'); });
    [[37, 12], [44, 12]].forEach(function (p) { ya(p[0], p[1], 'seto'); });
    K.adoq(40, 6, 41, 12);

    /* ---- jardín del descanso (sur): estanque con sauces y un jardín con estatua ---- */
    K.agua(28, 43, 36, 48); K.agua(26, 45, 28, 47);
    [[27, 43], [37, 44], [29, 49], [35, 49], [25, 44]].forEach(function (p) { T(p[0], p[1], 'arbol', 1); });
    [[31, 42, 'banco'], [34, 42, 'banco'], [37, 49, 'banco']].forEach(function (p) { T(p[0], p[1], p[2]); });
    K.prado(43, 43, 55, 49);
    for (var fx = 43; fx <= 55; fx++) for (var fy = 43; fy <= 49; fy++) if ((fx + fy) % 3 === 0) flor(fx, fy);
    ya(49, 46, 'estatua'); [[44, 43], [54, 43], [44, 49], [54, 49]].forEach(function (p) { ya(p[0], p[1], 'seto'); });
    [[47, 44, 'banco'], [51, 44, 'banco']].forEach(function (p) { ya(p[0], p[1], p[2]); });
    K.pav(42, 46, 56, 47);

    /* ---- un rincón temático por región (el portal queda arriba; delante, el camino) ---- */
    function sitio(n, x, y, ry, adoquin, tema) {
      (adoquin ? K.adoq : K.pav)(x - 2, y, x + 3, y + 5); K.pav(x, y + 6, x + 1, ry);
      K.portales.push({ x: x, y: y, destino: 'region', region: n });
      tema(x, y, function (f) { for (var j = y - 3; j <= y + 8; j++) for (var i = x - 9; i <= x + 10; i++) f(i, j); });
    }
    /* 1 · Valle del Hola Mundo: prado florido con casita, huerto y valla */
    sitio(1, 9, 8, 16, false, function (x, y, rec) {
      K.prado(x - 9, y - 3, x + 10, y + 8);
      rec(function (i, j) { var u = r(); if (u < 0.3) flor(i, j); else if (u < 0.4) arbusto(i, j); if ((i < x - 6 || i > x + 8) && r() < 0.55) arbol(i, j); });
      for (var i = x - 7; i <= x + 8; i++) if (i < x || i > x + 1) T(i, y + 6, 'valla', 0);
      K.casa(x + 5, y, 1); K.pav(x + 3, y + 3, x + 7, y + 3);
      [[x + 4, y + 1, 'barril'], [x + 8, y + 3, 'barril'], [x - 4, y + 3, 'banco'], [x - 4, y + 1, 'seta']].forEach(function (p) { T(p[0], p[1], p[2]); });
      ya(x - 2, y, 'farola'); ya(x + 3, y, 'farola'); ya(x - 2, y + 2, 'cristal');
      for (var h = 0; h < 4; h++) { T(x - 6 + h, y + 4, 'seto', 0); }
    });
    /* 2 · Bosque de las Decisiones: pinar espeso con luciérnagas, setas y troncos */
    sitio(2, 28, 8, 16, false, function (x, y, rec) {
      rec(function (i, j) { if (Math.abs(i - x) > 3 || j < y || j > y + 6) { var u = r(); if (u < 0.78) T(i, j, u < 0.6 ? 'pino' : 'arbol', (i * 3 + j) % 3); else if (u < 0.86) T(i, j, 'seta', 0); else if (u < 0.9) T(i, j, 'tronco', 0); } });
      [[x - 2, y + 2], [x + 3, y + 3], [x - 4, y + 5], [x + 5, y + 1], [x - 3, y - 1], [x + 6, y + 4]].forEach(function (q) { ya(q[0], q[1], 'cristal', q[0] % 2); });
      ya(x - 2, y, 'tronco'); ya(x + 3, y, 'seta');
    });
    /* 3 · Ciudad de los Objetos: calle empedrada con casas, estandartes y barriles */
    sitio(3, 51, 8, 16, true, function (x, y, rec) {
      K.adoq(x - 10, y + 4, x + 11, y + 5);
      K.casa(x - 8, y + 1, 0); K.casa(x + 6, y + 1, 1);
      [[x - 5, y + 3, 'barril'], [x + 5, y + 3, 'caja'], [x - 5, y + 7, 'cartel'], [x + 5, y + 7, 'cartel'], [x - 7, y + 7, 'caja'], [x + 8, y + 7, 'barril'], [x - 3, y + 6, 'farola'], [x + 4, y + 6, 'farola'], [x - 6, y + 6, 'banco'], [x + 7, y + 6, 'banco']].forEach(function (q) { T(q[0], q[1], q[2], 0); });
      rec(function (i, j) { if (r() < 0.1) arbusto(i, j); else if (r() < 0.08) flor(i, j); });
      ya(x - 2, y, 'estandarte', 0); ya(x + 3, y, 'estandarte', 1); ya(x - 2, y + 3, 'barril'); ya(x + 3, y + 3, 'caja', 1);
    });
    /* 4 · Torre de las Clases: patio amurallado con estatuas, libros y estandartes */
    sitio(4, 69, 8, 16, true, function (x, y, rec) {
      K.adoq(x - 5, y - 2, x + 6, y + 5); K.adoq(x, y + 6, x + 1, y + 7);
      K.muralla(x - 6, y - 3, x + 7, y + 6, [{ lado: 'S', pos: x, ancho: 2 }], false, true);
      [[x - 4, y + 1, 'libros'], [x + 5, y + 1, 'libros'], [x - 4, y + 4, 'estatua'], [x + 5, y + 4, 'estatua'], [x - 4, y - 1, 'pilar'], [x + 5, y - 1, 'pilar'], [x - 1, y - 2, 'estandarte'], [x + 2, y - 2, 'estandarte'], [x - 3, y + 5, 'seto'], [x + 4, y + 5, 'seto']].forEach(function (q, k) { ya(q[0], q[1], q[2], k % 3); });
      K.torre(x - 6, y + 1); K.torre(x + 7, y + 1);
      ya(x - 2, y + 2, 'cristal', 0); ya(x + 3, y + 2, 'cristal', 1);
      for (var u = x - 8; u <= x + 9; u++) { flor(u, y + 9); }
    });
    /* 5 · Almacén de las Cuevas: cantera con peñascos, braseros, barriles y minerales */
    sitio(5, 9, 24, 32, true, function (x, y, rec) {
      rec(function (i, j) { var u = r(); if ((Math.abs(i - x) > 3 || j > y + 5 || j < y - 1) && u < 0.5) T(i, j, 'penasco', (i + j) % 3); else if (u > 0.95) T(i, j, 'pino', 0); });
      [[x - 5, y + 2, 'cristal'], [x + 6, y + 2, 'cristal'], [x - 6, y + 4, 'cristal'], [x - 4, y + 4, 'barril'], [x + 5, y + 4, 'caja'], [x + 5, y + 5, 'barril'], [x + 4, y + 6, 'cartel']].forEach(function (q) { T(q[0], q[1], q[2], 0); });
      ya(x - 2, y, 'brasero'); ya(x + 3, y, 'brasero'); ya(x - 2, y + 3, 'penasco', 2); ya(x + 3, y + 3, 'caja', 1);
    });
    /* 6 · Río de los Ficheros: río con puente, estanque, bancos, libros y sauces */
    sitio(6, 69, 24, 32, false, function (x, y, rec) {
      K.prado(x - 9, y - 3, x + 10, y + 5);
      K.agua(x - 4, y + 6, x + 8, y + 7); K.puente(x, y + 6, x + 1, y + 7);
      K.agua(x + 5, y, x + 8, y + 3);
      rec(function (i, j) { var u = r(); if (u < 0.2) flor(i, j); else if (u < 0.3) arbusto(i, j); if (r() < 0.07) T(i, j, 'arbol', (i + j) % 3); });
      [[x - 4, y + 2, 'libros'], [x - 4, y + 4, 'banco'], [x + 4, y + 5, 'cartel'], [x - 5, y + 5, 'valla'], [x - 3, y + 5, 'farola'], [x + 4, y - 1, 'arbol'], [x - 4, y - 1, 'arbol'], [x + 4, y + 4, 'banco'], [x - 6, y + 2, 'barril']].forEach(function (q) { T(q[0], q[1], q[2], 0); });
      ya(x - 2, y, 'libros'); ya(x + 3, y, 'farola'); ya(x - 2, y + 2, 'cristal', 1); ya(x + 3, y + 3, 'cartel');
    });
    /* 7 · Montañas de la Herencia: peñascos enormes, pinos nevados, menhires y brasero */
    sitio(7, 9, 42, 50, false, function (x, y, rec) {
      rec(function (i, j) { if (j < y - 1) return; var u = r(); if ((i + j) % 3 === 0 && u < 0.75) T(i, j, 'penasco', (i * 2 + j) % 3); else if (u < 0.5) T(i, j, 'pino', (i + j) % 3); else if (u > 0.96) T(i, j, 'tronco', 0); });
      [[x - 5, y + 1], [x + 6, y + 1], [x - 5, y + 4], [x + 6, y + 4]].forEach(function (q) { ya(q[0], q[1], 'pilar'); });
      ya(x - 2, y + 2, 'cristal', 0); ya(x + 3, y + 2, 'cristal', 1); ya(x - 2, y, 'brasero'); ya(x + 3, y, 'brasero'); ya(x + 3, y + 4, 'penasco', 1);
    });
    /* 8 · Fortaleza de los Datos: castillo con foso y puente levadizo, torres intermedias, servidores y braseros */
    sitio(8, 69, 42, 50, true, function (x, y, rec) {
      K.agua(x - 7, y - 4, x + 8, y + 7); K.adoq(x - 5, y - 2, x + 6, y + 5);
      K.adoq(x - 6, y - 3, x + 7, y + 6);
      K.adoq(x, y + 6, x + 1, y + 7); K.puente(x, y + 7, x + 1, y + 7);
      K.muralla(x - 6, y - 3, x + 7, y + 6, [{ lado: 'S', pos: x, ancho: 2 }], false, true);
      K.torre(x - 6, y + 1); K.torre(x + 7, y + 1); K.torre(x - 1, y - 3 + 0); K.torre(x + 2, y - 3);
      [[x - 4, y - 1, 'caja'], [x - 4, y + 3, 'caja'], [x + 5, y - 1, 'caja'], [x + 5, y + 3, 'caja'], [x - 3, y + 1, 'brasero'], [x + 4, y + 1, 'brasero'], [x - 3, y + 4, 'estandarte'], [x + 4, y + 4, 'estandarte']].forEach(function (q, k) { ya(q[0], q[1], q[2], k < 4 ? 0 : 2); });
      ya(x - 2, y + 2, 'cristal', 0); ya(x + 3, y + 2, 'cristal', 1);
    });

    /* ---- el portal de práctica: escondido en un claro del oeste, rodeado de árboles y setas ---- */
    K.adoq(6, 36, 11, 39); K.pav(12, 38, 17, 39); K.portales.push({ x: 8, y: 36, destino: 'practica' });
    for (var gx = 5; gx <= 12; gx++) { K.poner(gx, 35, gx % 2 ? 'pino' : 'arbol', gx % 3); K.poner(gx, 40, gx % 2 ? 'arbol' : 'pino', gx % 3); }
    for (var gy = 35; gy <= 40; gy++) { K.poner(5, gy, 'pino', gy % 3); if (gy < 38 || gy > 39) K.poner(12, gy, 'arbol', gy % 3); }
    K.poner(11, 37, 'cristal', 1); K.poner(6, 38, 'cristal', 0); K.poner(6, 39, 'brasero', 0); K.poner(11, 36, 'brasero', 0);
    K.poner(7, 36, 'seta', 0); K.poner(10, 36, 'seta', 0); K.poner(6, 36, 'tronco', 0); K.adoq(8, 36, 9, 36);

    /* ---- adornos a lo largo de los caminos: farolas cada pocos pasos y flores (nunca delante de una casa) ---- */
    function juntoCasa(x, y) { return K.deco.some(function (d) { return d.tipo === 'casa' && x >= d.x - 1 && x <= d.x + 3 && y >= d.y - 1 && y <= d.y + 5; }); }
    for (var ax = 8; ax < 73; ax += 8) { [[ax, 15], [ax, 18], [ax, 31], [ax, 34], [ax, 49], [ax, 52]].forEach(function (p) { if (libreT(p[0], p[1]) && (p[0] < 38 || p[0] > 43) && !juntoCasa(p[0], p[1])) K.poner(p[0], p[1], 'farola', 0); }); }
    for (var ay = 10; ay < 52; ay += 6) { [[15, ay], [18, ay], [59, ay], [62, ay]].forEach(function (p) { if (libreT(p[0], p[1]) && !juntoCasa(p[0], p[1])) K.poner(p[0], p[1], 'farola', 0); }); }
    for (var fx2 = 7; fx2 < 73; fx2++) { flor(fx2, 15); flor(fx2, 18); flor(fx2, 31); flor(fx2, 34); }
    /* flores y matojos sueltos */
    for (var by = 5; by < H2 - 5; by++) for (var bx = 5; bx < W2 - 5; bx++) { var u2 = r(); if (u2 < 0.035) arbusto(bx, by); else if (u2 < 0.06) flor(bx, by); }

    /* ---- Navidad: árboles decorados en la plaza, regalos, muñecos de nieve y Papá Noel ---- */
    if (root.Navidad && Navidad.activa()) {
      function okN(x, y) { var sv = K.suelo[K.idx(x, y)]; return K.ok(x, y) && sv !== 2 && sv !== 3 && !K.obj[K.idx(x, y)] && !K.bloq[K.idx(x, y)]; }
      function nav(x, y, t, v) { if (okN(x, y)) K.poner(x, y, t, v || 0); }
      [[38, 26], [43, 26], [38, 39], [43, 39]].forEach(function (p) { nav(p[0], p[1], 'arbolnav'); });
      [[37, 26, 0], [39, 26, 1], [42, 26, 2], [44, 26, 1], [37, 39, 2], [39, 39, 0], [42, 39, 1], [44, 39, 2], [33, 33, 0], [48, 33, 1]].forEach(function (p) { nav(p[0], p[1], 'regalos', p[2]); });
      /* un arbolito a la entrada de cada rincón de región y muñecos de nieve por los prados */
      [[12, 13], [31, 13], [54, 13], [66, 13], [12, 29], [66, 29], [12, 47], [66, 47]].forEach(function (p) { for (var dj = 0; dj < 4; dj++) for (var di = 0; di < 4; di++) if (okN(p[0] + di, p[1] + dj) && K.suelo[K.idx(p[0] + di, p[1] + dj)] !== 1) { nav(p[0] + di, p[1] + dj, 'arbolnav'); return; } });
      [[22, 22], [58, 22], [24, 40], [58, 40], [30, 20], [52, 20], [34, 46], [47, 46], [20, 54], [60, 54], [25, 27], [55, 27]].forEach(function (p, k) { nav(p[0], p[1], 'muneco'); nav(p[0] + 1, p[1], 'regalos', k); });
      K.libre(43, 34, 43, 34, false);
      K.npcs.push({ tipo: 'noel', id: 'noel', x: 43, y: 34, nombre: 'Papá Noel', oficio: 'regalos', aspecto: { piel: '#ffd7ad', pelo: '#ffffff', barba: '#ffffff', ropa: '#c1121f', sombrero: 'gorro', peinado: 'corto' } });
    }

    /* ---- consejeros: solo hablan y te dan consejos para aprender a programar y razonar ---- */
    CONSEJEROS.forEach(function (c, k) {
      K.libre(c[2], c[3], c[2], c[3], false);
      K.npcs.push({ tipo: 'consejo', id: 'consejo' + k, x: c[2], y: c[3], nombre: c[0], oficio: c[1], aspecto: distinto(aspectoNPC('consejo' + k, c[1]), k), consejos: CONSEJOS[k] });
    });
    return resultado(K, { inicio: { x: 40, y: 37 }, bioma: 'villa', reg: reg, villa: true });
  }

  root.Mundos = { REGIONES: REGIONES, construir: construir, construirVilla: construirVilla, W: W, H: H, aspectoNPC: aspectoNPC };
})(window);
