/* ============================================================
   SPRITES EN PIXEL ART
   Todo el dibujo del juego se genera con código (no hay imágenes): baldosas, árboles, casas, personajes y jefes.
   Cada sprite se dibuja en su tamaño original (16 píxeles por casilla) y el motor lo amplía sin suavizar.
   ============================================================ */
(function (root) {
  'use strict';
  var T = 16;

  function lienzo(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return c;
  }
  function g(c) {
    return c.getContext('2d');
  }
  function azar(sem) {
    var s = (sem % 2147483647) + 1;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }
  function hash(str) {
    var h = 7;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 1000003;
    return h + 1;
  }
  function R(x, c, a, b, w, h) {
    x.fillStyle = c;
    x.fillRect(a, b, w, h);
  }
  function P(x, c, a, b) {
    x.fillStyle = c;
    x.fillRect(a, b, 1, 1);
  }
  /* mezcla un color hex con negro (f<1) o blanco (f>1) */
  function tono(hex, f) {
    var n = parseInt(hex.slice(1), 16),
      r = (n >> 16) & 255,
      gg = (n >> 8) & 255,
      b = n & 255;
    if (f < 1) {
      r *= f;
      gg *= f;
      b *= f;
    } else {
      var k = f - 1;
      r += (255 - r) * k;
      gg += (255 - gg) * k;
      b += (255 - b) * k;
    }
    return 'rgb(' + Math.round(r) + ',' + Math.round(gg) + ',' + Math.round(b) + ')';
  }
  function disco(x, c, cx, cy, rx, ry) {
    x.fillStyle = c;
    for (var j = -ry; j <= ry; j++)
      for (var i = -rx; i <= rx; i++) if ((i * i) / (rx * rx + 0.3) + (j * j) / (ry * ry + 0.3) <= 1) x.fillRect(Math.round(cx + i), Math.round(cy + j), 1, 1);
  }

  /* ---------- Biomas (colores de cada región) ---------- */
  var BIOMAS = {
    villa: { nombre: 'Villa Main', g: ['#5fb55a', '#4fa24d', '#79c96b'], camino: ['#d9b77a', '#c29a5e'], obst: 'arbol', arbol: ['#2f8a3c', '#3fa24a', '#246e30'], cielo: '#7ec8ff', flor: ['#ff6b6b', '#ffd43b', '#ffffff'] },
    valle: { nombre: 'Valle del Hola Mundo', g: ['#6cc263', '#5cb257', '#86d674'], camino: ['#e0c288', '#c9a56a'], obst: 'arbol', arbol: ['#34a047', '#45b858', '#278238'], cielo: '#8fd3ff', flor: ['#ff8fa3', '#ffe066', '#ffffff'] },
    bosque: { nombre: 'Bosque de las Decisiones', g: ['#3b7a45', '#336b3d', '#4a8d52'], camino: ['#a98a5a', '#8d7048'], obst: 'pino', arbol: ['#1f5c33', '#2a7342', '#17472a'], cielo: '#5a8f88', flor: ['#b197fc', '#ffd43b', '#ff8fa3'] },
    ciudad: { nombre: 'Ciudad de los Objetos', g: ['#9aa4b2', '#8b95a4', '#a9b3c0'], camino: ['#c6ccd6', '#aeb6c3'], obst: 'casa', arbol: ['#4fa05a', '#5fb86a', '#3b8a47'], cielo: '#a8c9ee', flor: ['#ff6b6b', '#ffd43b', '#74c0fc'] },
    torre: { nombre: 'Torre de las Clases', g: ['#5b6b9a', '#51608c', '#6879aa'], camino: ['#cdbf9a', '#b3a47f'], obst: 'pilar', arbol: ['#4a5a8a', '#5a6b9c', '#3b4a78'], cielo: '#3a4a7a', flor: ['#74c0fc', '#ffffff', '#b197fc'] },
    cueva: { nombre: 'Almacén de las Cuevas', g: ['#7a6652', '#6e5c4a', '#86725d'], camino: ['#b89a74', '#9e825e'], obst: 'roca', arbol: ['#8a7664', '#9c8873', '#6e5c4a'], cielo: '#2a2238', flor: ['#4dabf7', '#ff6b6b', '#69db7c'] },
    rio: { nombre: 'Río de los Ficheros', g: ['#8fc77a', '#7fb86d', '#a0d68a'], camino: ['#e8d6a0', '#d2be86'], obst: 'agua', arbol: ['#3f9d52', '#52b266', '#2f8444'], cielo: '#8ee0ff', flor: ['#ffffff', '#ffd43b', '#f783ac'] },
    montana: { nombre: 'Montañas de la Herencia', g: ['#d8e4ee', '#c9d7e4', '#e8f0f7'], camino: ['#a9b4c0', '#8e9ba9'], obst: 'roca', arbol: ['#8a98a8', '#a2b0bf', '#6f7d8d'], cielo: '#b9d6f2', flor: ['#74c0fc', '#ffffff', '#b197fc'] },
    fortaleza: { nombre: 'Fortaleza de los Datos', g: ['#2a2d4a', '#25283f', '#33375a'], camino: ['#4a4f7a', '#3b4066'], obst: 'cristal', arbol: ['#19e6ff', '#ff2bd6', '#8a5bff'], cielo: '#120c28', flor: ['#19e6ff', '#ff2bd6', '#ffe14d'] }
  };

  /* ---------- Baldosas ---------- */
  var cacheTiles = {};
  function baldosa(bioma, tipo, v, f) {
    var k = bioma + '|' + tipo + '|' + v + '|' + (f || 0);
    if (cacheTiles[k]) return cacheTiles[k];
    var b = BIOMAS[bioma],
      c = lienzo(T, T),
      x = g(c),
      r = azar(hash(k));
    if (tipo === 'suelo') {
      R(x, b.g[0], 0, 0, T, T);
      for (var i = 0; i < 26; i++) {
        var px = Math.floor(r() * T),
          py = Math.floor(r() * T),
          cc = r() > 0.5 ? b.g[1] : b.g[2];
        P(x, cc, px, py);
        if (r() > 0.55) P(x, cc, px, py - 1);
      }
      if (bioma === 'fortaleza') {
        x.strokeStyle = 'rgba(25,230,255,.18)';
        x.lineWidth = 1;
        x.strokeRect(0.5, 0.5, T - 1, T - 1);
      }
      if (bioma === 'ciudad' || bioma === 'torre') {
        x.fillStyle = 'rgba(0,0,0,.14)';
        x.fillRect(0, 7, T, 1);
        x.fillRect(0, 15, T, 1);
        x.fillRect(v % 2 ? 4 : 11, 0, 1, 7);
        x.fillRect(v % 2 ? 11 : 4, 8, 1, 7);
      }
      if (nieva(bioma)) {
        R(x, '#eaf3fb', 0, 0, T, T);
        for (var ns = 0; ns < 18; ns++) P(x, r() > 0.5 ? '#d3e3f3' : '#ffffff', Math.floor(r() * T), Math.floor(r() * T));
        for (var nh = 0; nh < 3; nh++) P(x, nh % 2 ? b.g[1] : b.g[0], Math.floor(r() * T), Math.floor(r() * T));
      } else if (v === 1 && b.flor && bioma !== 'cueva' && bioma !== 'fortaleza' && bioma !== 'ciudad') {
        var fc = b.flor[Math.floor(r() * b.flor.length)],
          fx = 3 + Math.floor(r() * 9),
          fy = 3 + Math.floor(r() * 9);
        P(x, '#2f8a3c', fx, fy + 1);
        P(x, fc, fx, fy);
        P(x, '#fff3', fx - 1, fy);
        P(x, fc, fx + 1, fy);
        P(x, fc, fx, fy - 1);
        P(x, '#ffd43b', fx, fy);
      }
    } else if (tipo === 'adoquin') {
      R(x, '#8f95a6', 0, 0, T, T);
      for (var ay = 0; ay < 4; ay++) for (var ax = 0; ax < 3; ax++) {
        var ox = (ay % 2) * 3 - 2 + ax * 6, oy = ay * 4;
        R(x, (ax + ay + v) % 3 ? '#a3a9b9' : '#989eb0', ox + 1, oy + 1, 5, 3);
        R(x, '#b8bdcc', ox + 1, oy + 1, 5, 1);
      }
      for (var aq = 0; aq < 6; aq++) P(x, '#7a8093', Math.floor(r() * T), Math.floor(r() * T));
    } else if (tipo === 'camino') {
      R(x, b.camino[0], 0, 0, T, T);
      for (var j = 0; j < 20; j++) {
        var qx = Math.floor(r() * T),
          qy = Math.floor(r() * T);
        P(x, b.camino[1], qx, qy);
        if (r() > 0.6) P(x, b.camino[1], qx + 1, qy);
      }
      if (bioma === 'fortaleza') {
        R(x, '#19e6ff', 7, 0, 2, T);
        x.globalAlpha = 0.25;
        R(x, '#19e6ff', 5, 0, 6, T);
        x.globalAlpha = 1;
      } else if (bioma === 'ciudad' || bioma === 'torre') {
        x.fillStyle = 'rgba(0,0,0,.18)';
        x.fillRect(0, 7, T, 1);
        x.fillRect(0, 15, T, 1);
        x.fillRect(v % 2 ? 3 : 10, 0, 1, 7);
        x.fillRect(v % 2 ? 10 : 3, 8, 1, 7);
      }
    } else if (tipo === 'agua') {
      R(x, '#3b8fe0', 0, 0, T, T);
      R(x, '#4aa3f0', 0, 0, T, 5);
      for (var w = 0; w < 5; w++) {
        var wy = (w * 3 + (f ? 2 : 0) + v) % T,
          wx = (w * 5 + (f ? 3 : 0)) % T;
        R(x, '#9fd4ff', wx, wy, 4, 1);
        R(x, '#2a6fc0', (wx + 6) % T, (wy + 3) % T, 3, 1);
      }
    } else if (tipo === 'orilla') {
      baldosa(bioma, 'agua', 0, f);
      R(x, '#3b8fe0', 0, 0, T, T);
      R(x, '#e8d6a0', 0, 12, T, 4);
      for (var s2 = 0; s2 < 6; s2++) P(x, '#c9b57c', Math.floor(r() * T), 12 + Math.floor(r() * 4));
      R(x, '#cfe8ff', 0, 11 + (f ? 0 : 1), T, 1);
    } else if (tipo === 'puente') {
      R(x, '#3b8fe0', 0, 0, T, T);
      R(x, '#a9743b', 0, 1, T, 14);
      for (var t = 0; t < 4; t++) R(x, t % 2 ? '#8e5c2c' : '#b98349', 0, 1 + t * 3.5, T, 3);
      R(x, '#5a3a1a', 0, 0, T, 1);
      R(x, '#5a3a1a', 0, 15, T, 1);
    }
    if (nieva(bioma)) {
      if (tipo === 'camino' || tipo === 'adoquin') for (var nc = 0; nc < 14; nc++) P(x, nc % 3 ? '#ffffff' : '#e3eef9', Math.floor(r() * T), Math.floor(r() * T));
      if (tipo === 'agua') { x.fillStyle = 'rgba(226,242,255,.62)'; x.fillRect(0, 0, T, T); for (var hg = 0; hg < 3; hg++) R(x, 'rgba(255,255,255,.75)', Math.floor(r() * 10), Math.floor(r() * 14), 3 + Math.floor(r() * 4), 1); }
    }
    cacheTiles[k] = c;
    return c;
  }
  /* Navidad: solo Villa Main se cubre de nieve */
  function nieva(bioma) { return bioma === 'villa' && root.Navidad && root.Navidad.activa(); }
  /* nieve sobre el borde superior de un sprite (árboles, tejados, bancos...) */
  var NEVABLES = { arbol: 1, pino: 1, casa: 1, seto: 1, banco: 1, penasco: 1, tronco: 1, barril: 1, caja: 1, puesto: 1, estatua: 1, cartel: 1, estandarte: 1, torreM: 1, muro: 1, muroV: 1, muroT: 1, mostrador: 1 };
  function nevar(c) {
    var x = c.getContext('2d'), w = c.width, h = c.height, im = x.getImageData(0, 0, w, h), d = im.data;
    for (var i = 0; i < w; i++) {
      var y0 = -1;
      for (var j = 0; j < h; j++) if (d[(j * w + i) * 4 + 3] > 200) { y0 = j; break; }
      if (y0 < 0) continue;
      var prof = 2 + ((i * 7 + y0) % 3 === 0 ? 1 : 0);
      for (var k = 0; k < prof && y0 + k < h; k++) {
        var o = ((y0 + k) * w + i) * 4;
        if (d[o + 3] < 200) continue;
        var col = k === prof - 1 && prof > 2 ? [207, 224, 242] : [246, 250, 255];
        d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2];
      }
    }
    x.putImageData(im, 0, 0);
  }

  /* bolas de luz del árbol de Navidad: x, y, color (el motor las hace parpadear) */
  var LUCES_NAV = [[9, 20, '#ff4d4d', '255,77,77'], [20, 16, '#4dabf7', '77,171,247'], [15, 14, '#ffd43b', '255,212,59'], [7, 28, '#4dabf7', '77,171,247'], [14, 25, '#ff4d4d', '255,77,77'], [23, 29, '#ffd43b', '255,212,59'], [11, 34, '#ffd43b', '255,212,59'], [19, 36, '#ff4d4d', '255,77,77'], [5, 38, '#4dabf7', '77,171,247'], [26, 38, '#ff4d4d', '255,77,77'], [15, 9, '#ff4d4d', '255,77,77']];

  /* ---------- Objetos grandes ---------- */
  var cacheObj = {};
  function objeto(bioma, tipo, v) {
    var kc = bioma + '|' + tipo + '|' + (v || 0), k = kc;
    if (cacheObj[kc]) return cacheObj[kc];
    var b = BIOMAS[bioma],
      r = azar(hash(k)),
      c,
      x;
    if (tipo === 'arbol') {
      c = lienzo(24, 32);
      x = g(c);
      R(x, '#000', 0, 0, 0, 0);
      x.globalAlpha = 0.25;
      disco(x, '#000', 12, 29, 8, 2);
      x.globalAlpha = 1;
      R(x, '#7b4a2a', 10, 18, 4, 11);
      R(x, '#5c3519', 10, 18, 1, 11);
      R(x, '#9a6a3c', 13, 19, 1, 9);
      var cols = b.arbol;
      disco(x, cols[2], 12, 13, 10, 9);
      disco(x, cols[0], 11, 11, 9, 8);
      disco(x, cols[1], 9, 8, 5, 4);
      disco(x, cols[1], 15, 12, 3, 3);
      for (var i = 0; i < 14; i++) P(x, i % 2 ? cols[2] : cols[1], 4 + Math.floor(r() * 16), 5 + Math.floor(r() * 14));
      if (v === 1) for (var m = 0; m < 4; m++) P(x, '#ff6b6b', 6 + Math.floor(r() * 12), 8 + Math.floor(r() * 9));
    } else if (tipo === 'pino') {
      c = lienzo(24, 32);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 12, 29, 7, 2);
      x.globalAlpha = 1;
      R(x, '#5c3519', 11, 23, 3, 6);
      var cs = b.arbol;
      for (var l = 0; l < 4; l++) {
        var w = 5 + l * 3,
          yy = 3 + l * 6;
        for (var j = 0; j < 8; j++) {
          var ww = Math.round((w * (j + 1)) / 8);
          R(x, j < 3 ? cs[1] : cs[0], 12 - ww, yy + j, ww * 2, 1);
        }
        R(x, cs[2], 12 - w, yy + 7, w * 2, 1);
      }
      if (v) {
        R(x, '#fff', 11, 2, 2, 1);
        R(x, '#fff', 8, 9, 3, 1);
      }
    } else if (tipo === 'roca') {
      c = lienzo(16, 16);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 8, 14, 6, 2);
      x.globalAlpha = 1;
      disco(x, b.arbol[2], 8, 9, 6, 5);
      disco(x, b.arbol[0], 7, 8, 5, 4);
      disco(x, b.arbol[1], 6, 6, 3, 2);
      R(x, b.arbol[2], 9, 11, 3, 1);
    } else if (tipo === 'pilar') {
      c = lienzo(16, 32);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 8, 30, 6, 2);
      x.globalAlpha = 1;
      R(x, '#a9b4d6', 4, 4, 8, 24);
      R(x, '#c8d1ee', 4, 4, 2, 24);
      R(x, '#8794bf', 10, 4, 2, 24);
      R(x, '#b8c3e4', 2, 1, 12, 4);
      R(x, '#b8c3e4', 2, 27, 12, 4);
      R(x, '#8794bf', 2, 4, 12, 1);
      for (var y2 = 8; y2 < 26; y2 += 6) R(x, '#8794bf', 6, y2, 4, 1);
    } else if (tipo === 'cristal') {
      c = lienzo(16, 24);
      x = g(c);
      var col = b.arbol[v % 3];
      x.globalAlpha = 0.3;
      disco(x, col, 8, 20, 7, 3);
      x.globalAlpha = 1;
      for (var q = 0; q < 8; q++) R(x, q < 3 ? tono(col, 1.5) : col, 8 - Math.min(q, 4), 19 - q * 2, Math.min(q, 4) * 2, 2);
      R(x, tono(col, 1.6), 7, 8, 2, 12);
      R(x, tono(col, 0.6), 10, 12, 2, 8);
      R(x, '#fff', 7, 6, 2, 2);
      x.globalAlpha = 0.25;
      disco(x, col, 8, 14, 8, 10);
      x.globalAlpha = 1;
    } else if (tipo === 'caja') {
      c = lienzo(16, 16);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 8, 14, 7, 2);
      x.globalAlpha = 1;
      R(x, '#a9743b', 2, 4, 12, 10);
      R(x, '#c58a4d', 2, 4, 12, 2);
      R(x, '#7c5126', 2, 13, 12, 1);
      R(x, '#7c5126', 2, 4, 1, 10);
      R(x, '#7c5126', 13, 4, 1, 10);
      R(x, '#7c5126', 7, 4, 2, 10);
    } else if (tipo === 'puesto') {
      /* tienda de mercado 5x3 casillas: toldo, estantes y trastienda donde se pone el vendedor */
      c = lienzo(80, 48);
      x = g(c);
      var col = [['#2f9e44', '#f1f3f5'], ['#d6336c', '#fff0f6'], ['#2b6cb0', '#e7f5ff'], ['#f08c00', '#fff3bf']][v % 4];
      /* trastienda */
      R(x, '#5b3a1e', 4, 17, 72, 31);
      for (var pl = 0; pl < 72; pl += 6) R(x, 'rgba(0,0,0,.18)', 4 + pl, 17, 1, 31);
      R(x, '#7b4a2a', 3, 16, 2, 32); R(x, '#7b4a2a', 75, 16, 2, 32);
      R(x, '#a06a3c', 3, 16, 1, 32); R(x, '#a06a3c', 75, 16, 1, 32);
      /* estantes */
      R(x, '#a9743b', 6, 30, 68, 2); R(x, '#7c5126', 6, 32, 68, 1);
      R(x, '#a9743b', 6, 40, 68, 2); R(x, '#7c5126', 6, 42, 68, 1);
      var ra = azar(hash('puesto' + v));
      for (var q = 0; q < 8; q++) {
        var bx = 8 + q * 8 + (q > 3 ? 0 : 0), vv = Math.floor(ra() * 3);
        if (v % 4 === 0) { /* pociones y pergaminos */
          var cc = ['#ff6b6b', '#4dabf7', '#69db7c', '#da77f2'][(q + vv) % 4];
          R(x, '#e9ecef', bx + 1, 22, 3, 2); R(x, cc, bx, 24, 5, 6); R(x, 'rgba(255,255,255,.5)', bx + 1, 25, 1, 3);
          if (q % 2) { R(x, '#f1e3b8', bx, 34, 6, 5); R(x, '#d8c48a', bx, 34, 6, 1); R(x, '#d8c48a', bx, 38, 6, 1); R(x, '#c92a2a', bx + 2, 36, 2, 1); }
          else { R(x, '#e9ecef', bx + 1, 35, 3, 2); R(x, ['#ffd43b', '#74c0fc'][vv % 2], bx, 37, 5, 3); }
        } else if (v % 4 === 1) { /* ropa colgada y sombreros */
          var rc = ['#e64980', '#7048e8', '#2f9e44', '#f59f00', '#1c7ed6'][(q + vv) % 5];
          R(x, '#ced4da', bx, 21, 6, 1); R(x, rc, bx, 22, 6, 7); R(x, tono(rc, 0.75), bx, 22, 1, 7); R(x, tono(rc, 1.25), bx + 1, 22, 4, 1);
          R(x, rc, bx - 1, 22, 1, 3); R(x, rc, bx + 6, 22, 1, 3);
          R(x, ['#e8590c', '#5f3dc4', '#2b8a3e'][vv], bx + 1, 36, 5, 3); R(x, ['#e8590c', '#5f3dc4', '#2b8a3e'][vv], bx + 2, 33, 3, 3);
        } else if (v % 4 === 2) { /* libros */
          for (var lb = 0; lb < 2; lb++) { var lc = ['#c92a2a', '#1971c2', '#2f9e44', '#e8590c', '#7048e8', '#f08c00'][Math.floor(ra() * 6)]; R(x, lc, bx + lb * 3, 22 + lb, 3, 8 - lb); R(x, 'rgba(255,255,255,.35)', bx + lb * 3, 24 + lb, 3, 1); }
          for (var lb2 = 0; lb2 < 2; lb2++) { var lc2 = ['#c92a2a', '#1971c2', '#2f9e44', '#e8590c', '#7048e8', '#f08c00'][Math.floor(ra() * 6)]; R(x, lc2, bx + lb2 * 3, 33 + lb2, 3, 7 - lb2); R(x, 'rgba(255,255,255,.35)', bx + lb2 * 3, 35 + lb2, 3, 1); }
        } else { /* tablón de anuncios y trofeos */
          if (q < 7) { R(x, '#f1e3b8', bx, 22 + (q % 3), 6, 7); R(x, '#3b2a14', bx + 1, 24 + (q % 3), 4, 1); R(x, '#3b2a14', bx + 1, 26 + (q % 3), 3, 1); P(x, '#e03131', bx + 2, 22 + (q % 3)); }
          if (q % 3 === 0) { R(x, '#ffd43b', bx + 1, 34, 4, 3); R(x, '#f59f00', bx + 2, 37, 2, 2); R(x, '#f59f00', bx, 39, 6, 1); }
        }
      }
      /* toldo a rayas con volante */
      for (var k = 0; k < 5; k++) R(x, k % 2 ? col[1] : col[0], k * 16, 3, 16, 12);
      R(x, tono(col[0], 0.7), 0, 1, 80, 2); R(x, tono(col[0], 1.25), 0, 3, 80, 1);
      for (var k2 = 0; k2 < 10; k2++) { var cs = k2 % 2 ? col[1] : col[0]; R(x, cs, k2 * 8, 15, 8, 2); R(x, cs, k2 * 8 + 1, 17, 6, 1); R(x, tono(cs, 0.75), k2 * 8 + 1, 18, 6, 1); R(x, 'rgba(0,0,0,.25)', k2 * 8, 19, 8, 1); }
      R(x, 'rgba(0,0,0,.18)', 0, 14, 80, 1);
      /* cartel */
      R(x, '#4a2f14', 28, 20, 24, 8); R(x, '#8a5a2e', 29, 21, 22, 6); R(x, '#4a2f14', 33, 18, 1, 2); R(x, '#4a2f14', 46, 18, 1, 2);
      if (v % 4 === 0) { R(x, '#ff6b6b', 37, 23, 5, 3); R(x, '#e9ecef', 38, 21, 3, 2); R(x, '#4dabf7', 43, 23, 5, 3); R(x, '#e9ecef', 44, 21, 3, 2); }
      else if (v % 4 === 1) { R(x, '#fff0f6', 35, 22, 4, 4); R(x, '#e64980', 36, 21, 2, 1); R(x, '#fff', 42, 21, 1, 5); R(x, '#fff', 45, 21, 1, 5); R(x, '#ffd43b', 43, 23, 2, 1); }
      else if (v % 4 === 2) { R(x, '#c92a2a', 36, 22, 4, 4); R(x, '#f1f3f5', 37, 22, 2, 4); R(x, '#1971c2', 41, 22, 4, 4); R(x, '#f1f3f5', 42, 22, 2, 4); }
      else { R(x, '#ffd43b', 38, 21, 6, 3); R(x, '#f59f00', 39, 24, 4, 2); R(x, '#ffd43b', 36, 22, 2, 2); R(x, '#ffd43b', 44, 22, 2, 2); }
    } else if (tipo === 'mostrador') {
      /* mostrador 5x1: encima, mercancía; el borde de arriba sobresale 4 px a la casilla de atrás */
      c = lienzo(80, 20);
      x = g(c);
      R(x, '#c58a4d', 0, 4, 80, 4); R(x, '#e0a766', 0, 4, 80, 1); R(x, '#7c5126', 0, 8, 80, 1);
      R(x, '#8a5a2e', 1, 9, 78, 9); for (var mp = 0; mp < 78; mp += 13) R(x, 'rgba(0,0,0,.2)', 1 + mp, 9, 1, 9);
      R(x, '#6b4423', 0, 9, 2, 10); R(x, '#6b4423', 78, 9, 2, 10); R(x, 'rgba(0,0,0,.28)', 0, 18, 80, 2);
      if (v % 4 === 0) { R(x, '#e9ecef', 8, 1, 3, 2); R(x, '#ff6b6b', 7, 2, 5, 3); R(x, '#ffd43b', 60, 3, 3, 1); R(x, '#f59f00', 61, 2, 3, 1); R(x, '#ffd43b', 64, 3, 3, 1); R(x, '#f1e3b8', 36, 2, 8, 2); R(x, '#c92a2a', 39, 2, 2, 2); }
      else if (v % 4 === 1) { R(x, '#e64980', 10, 0, 10, 4); R(x, '#fff0f6', 12, 1, 6, 1); R(x, '#adb5bd', 60, 2, 8, 2); R(x, '#ffd43b', 66, 1, 2, 3); }
      else if (v % 4 === 2) { R(x, '#1971c2', 8, 1, 10, 3); R(x, '#f1f3f5', 9, 2, 8, 1); R(x, '#c92a2a', 12, 0, 8, 1); R(x, '#f1e3b8', 58, 2, 8, 2); R(x, '#3b2a14', 60, 2, 4, 1); }
      else { R(x, '#f1e3b8', 8, 1, 7, 3); R(x, '#3b2a14', 9, 2, 5, 1); R(x, '#ffd43b', 60, 0, 6, 3); R(x, '#f59f00', 62, 3, 2, 1); }
    } else if (tipo === 'arbusto') {
      c = lienzo(16, 16);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 8, 14, 6, 2);
      x.globalAlpha = 1;
      disco(x, b.arbol[2], 8, 10, 6, 4);
      disco(x, b.arbol[0], 7, 9, 5, 3);
      disco(x, b.arbol[1], 6, 8, 2, 2);
      P(x, '#ff6b6b', 5, 9);
      P(x, '#ff6b6b', 10, 10);
    } else if (tipo === 'casa') {
      var hw = 48,
        hh = 48;
      c = lienzo(hw, hh);
      x = g(c);
      var techo = ['#c0392b', '#2b6cb0', '#7a4ec2', '#2f8f5b', '#d97706'][v % 5];
      x.globalAlpha = 0.25;
      disco(x, '#000', 24, 45, 20, 3);
      x.globalAlpha = 1;
      R(x, '#e8d9b5', 5, 22, 38, 22);
      R(x, '#cdbb92', 5, 22, 38, 3);
      R(x, '#b9a77d', 5, 41, 38, 3);
      for (var yy = 25; yy < 41; yy += 5) for (var xx = 5; xx < 43; xx += 8) R(x, 'rgba(0,0,0,.08)', xx + (yy % 10 ? 4 : 0), yy, 1, 5);
      R(x, '#7a5a3a', 34, 5, 5, 9);
      R(x, '#6a4a2a', 33, 4, 7, 2);
      for (var t = 0; t < 14; t++) {
        var rx = 18 - Math.round(t * 16 / 13), rw = 12 + Math.round(t * 32 / 13);
        R(x, t === 0 ? tono(techo, 1.3) : t % 3 === 0 ? tono(techo, 0.82) : techo, rx, 8 + t, rw, 1);
        R(x, tono(techo, 1.2), rx, 8 + t, 1, 1);
        R(x, tono(techo, 0.7), rx + rw - 1, 8 + t, 1, 1);
      }
      R(x, tono(techo, 0.7), 2, 21, 44, 2);
      R(x, '#6b4423', 20, 30, 9, 14);
      R(x, '#8a5a2e', 21, 31, 7, 13);
      P(x, '#ffd43b', 26, 38);
      R(x, '#9fd4ff', 9, 28, 7, 7);
      R(x, '#fff', 9, 28, 7, 1);
      R(x, '#6b4423', 12, 28, 1, 7);
      R(x, '#6b4423', 9, 31, 7, 1);
      R(x, '#9fd4ff', 33, 28, 7, 7);
      R(x, '#6b4423', 36, 28, 1, 7);
      R(x, '#6b4423', 33, 31, 7, 1);
      R(x, '#7a5a3a', 36, 10, 5, 8);
      R(x, '#6a4a2a', 35, 9, 7, 2);
    } else if (tipo === 'muro') {
      c = lienzo(16, 32);
      x = g(c);
      var pc = { villa: ['#b8b3c9', '#9d97b3', '#d3cfe2'], ciudad: ['#b9b4a6', '#9d9788', '#d6d1c3'], torre: ['#8c97c4', '#7580ad', '#a8b2da'], fortaleza: ['#3d4170', '#2d3057', '#555a94'], cueva: ['#6d6479', '#585064', '#857c91'] }[bioma] || ['#a9a4b8', '#8e889f', '#c6c1d6'];
      R(x, pc[1], 0, 14, 16, 18);
      R(x, pc[0], 0, 8, 16, 24);
      R(x, pc[0], 0, 2, 4, 8); R(x, pc[0], 6, 2, 4, 8); R(x, pc[0], 12, 2, 4, 8);
      R(x, pc[2], 0, 2, 4, 1); R(x, pc[2], 6, 2, 4, 1); R(x, pc[2], 12, 2, 4, 1);
      R(x, pc[2], 0, 8, 16, 1);
      for (var my = 12; my < 32; my += 5) for (var mx = 0; mx < 16; mx += 8) R(x, 'rgba(0,0,0,.18)', mx + ((my / 5 | 0) % 2 ? 4 : 0), my, 1, 5), R(x, 'rgba(0,0,0,.14)', 0, my, 16, 1);
      R(x, 'rgba(0,0,0,.22)', 0, 29, 16, 3);
      if (v === 1) { R(x, '#0d0a1f', 6, 16, 4, 7); R(x, '#0d0a1f', 7, 14, 2, 2); }
    } else if (tipo === 'valla') {
      c = lienzo(16, 16);
      x = g(c);
      x.globalAlpha = 0.2; R(x, '#000', 0, 14, 16, 2); x.globalAlpha = 1;
      R(x, '#7b4a2a', 1, 5, 3, 9); R(x, '#7b4a2a', 12, 5, 3, 9);
      R(x, '#a06a3c', 1, 5, 1, 9); R(x, '#a06a3c', 12, 5, 1, 9);
      R(x, '#9a6a3c', 0, 6, 16, 2); R(x, '#9a6a3c', 0, 10, 16, 2);
      R(x, '#c28a52', 0, 6, 16, 1); R(x, '#c28a52', 0, 10, 16, 1);
    } else if (tipo === 'muroV' || tipo === 'muroT') {
      c = lienzo(16, 16);
      x = g(c);
      var pc = { villa: ['#b8b3c9', '#9d97b3', '#d3cfe2'], ciudad: ['#b9b4a6', '#9d9788', '#d6d1c3'], torre: ['#8c97c4', '#7580ad', '#a8b2da'], fortaleza: ['#3d4170', '#2d3057', '#555a94'], cueva: ['#6d6479', '#585064', '#857c91'] }[bioma] || ['#a9a4b8', '#8e889f', '#c6c1d6'];
      if (tipo === 'muroT') {
        R(x, pc[0], 0, 0, 16, 16);
        for (var ti = 0; ti < 6; ti++) P(x, 'rgba(0,0,0,.12)', 2 + Math.floor(azar(hash(bioma + v + ti))() * 12), 2 + Math.floor(azar(hash(bioma + ti + v))() * 12));
        
      } else {
        /* tramo vertical de muralla visto desde arriba: franja de piedra con borde */
        R(x, pc[1], 3, 0, 10, 16);
        R(x, pc[0], 4, 0, 8, 16);
        R(x, pc[2], 4, 0, 1, 16); R(x, 'rgba(0,0,0,.22)', 11, 0, 1, 16);
        for (var vy = 2; vy < 16; vy += 5) R(x, 'rgba(0,0,0,.15)', 4, vy, 8, 1);
      }
    } else if (tipo === 'torreM') {
      c = lienzo(32, 48);
      x = g(c);
      var tc = { villa: ['#c9c4da', '#a9a3c1', '#e0dcee'], ciudad: ['#c9c3b3', '#a8a290', '#e2ddcf'], torre: ['#9ba6d4', '#7f8bbb', '#b9c3e8'], fortaleza: ['#454a82', '#323665', '#5f65a8'], cueva: ['#776e84', '#5f566c', '#938a9f'] }[bioma] || ['#bdb8cd', '#9a94ad', '#d8d3e6'];
      var techoC = { villa: '#c0392b', ciudad: '#2b6cb0', torre: '#7a4ec2', fortaleza: '#19e6ff', cueva: '#6b4a8a' }[bioma] || '#c0392b';
      x.globalAlpha = 0.25; disco(x, '#000', 16, 45, 14, 3); x.globalAlpha = 1;
      R(x, tc[0], 5, 18, 22, 28);
      R(x, tc[1], 20, 18, 7, 28);
      R(x, tc[2], 5, 18, 3, 28);
      for (var ty = 22; ty < 46; ty += 5) R(x, 'rgba(0,0,0,.16)', 5, ty, 22, 1);
      R(x, '#0d0a1f', 14, 26, 4, 8); R(x, '#0d0a1f', 15, 24, 2, 2);
      R(x, tc[1], 3, 16, 26, 3); R(x, tc[2], 3, 16, 26, 1);
      for (var tt = 0; tt < 12; tt++) { var tw = 4 + tt * 2; R(x, tt % 3 === 0 ? tono(techoC, 0.8) : techoC, 16 - tw / 2, 6 + tt, tw, 1); }
      R(x, tono(techoC, 1.25), 14, 6, 4, 1); R(x, tono(techoC, 0.7), 3, 17, 26, 1);
      R(x, '#5c3519', 15, 0, 1, 7);
      R(x, '#ff6b6b', 16, 0, 5, 3);
    } else if (tipo === 'fuente') {
      c = lienzo(32, 32);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 16, 28, 13, 3);
      x.globalAlpha = 1;
      disco(x, '#9aa4b2', 16, 22, 13, 6);
      disco(x, '#7e8896', 16, 23, 13, 6);
      disco(x, '#3b8fe0', 16, 21, 11, 4);
      disco(x, '#6fb6ff', 14, 20, 5, 2);
      R(x, '#b8c1ce', 14, 10, 4, 12);
      disco(x, '#b8c1ce', 16, 10, 5, 2);
      /* el chorro y las gotas se animan en el motor */
    } else if (tipo === 'cartel') {
      c = lienzo(16, 24);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 8, 21, 6, 2);
      x.globalAlpha = 1;
      R(x, '#6b4423', 7, 10, 2, 11);
      R(x, '#a9743b', 1, 2, 14, 9);
      R(x, '#c58a4d', 1, 2, 14, 1);
      R(x, '#7c5126', 1, 10, 14, 1);
      R(x, '#fff3d1', 3, 4, 10, 1);
      R(x, '#fff3d1', 3, 6, 8, 1);
      R(x, '#fff3d1', 3, 8, 6, 1);
    } else if (tipo === 'farola') {
      c = lienzo(16, 32);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 8, 29, 5, 2);
      x.globalAlpha = 1;
      R(x, '#3b4252', 7, 8, 2, 21);
      R(x, '#3b4252', 5, 28, 6, 2);
      R(x, '#3b4252', 5, 4, 6, 4);
      R(x, b === BIOMAS.fortaleza ? '#19e6ff' : '#ffe066', 6, 5, 4, 3);
      x.globalAlpha = 0.25;
      disco(x, b === BIOMAS.fortaleza ? '#19e6ff' : '#ffe066', 8, 6, 7, 6);
      x.globalAlpha = 1;
    } else if (tipo === 'cofre') {
      c = lienzo(16, 16);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 8, 14, 6, 2);
      x.globalAlpha = 1;
      R(x, '#8a5a2e', 2, 6, 12, 8);
      R(x, '#a9743b', 2, 3, 12, 4);
      R(x, '#ffd43b', 2, 6, 12, 1);
      R(x, '#ffd43b', 7, 7, 2, 3);
      R(x, '#5c3519', 2, 13, 12, 1);
    } else if (tipo === 'cofre_a') {
      c = lienzo(16, 16);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 8, 14, 6, 2);
      x.globalAlpha = 1;
      R(x, '#8a5a2e', 2, 8, 12, 6);
      R(x, '#a9743b', 2, 2, 12, 3);
      R(x, '#5c3519', 2, 5, 12, 3);
      R(x, '#ffd43b', 2, 8, 12, 1);
      R(x, '#fff3a0', 4, 6, 8, 2);
      R(x, '#5c3519', 2, 13, 12, 1);
    } else if (tipo === 'portal') {
      c = lienzo(32, 32);
      x = g(c);
      x.globalAlpha = 0.3;
      disco(x, '#000', 16, 29, 11, 2);
      x.globalAlpha = 1;
      R(x, '#6a6f8a', 3, 6, 5, 23);
      R(x, '#6a6f8a', 24, 6, 5, 23);
      R(x, '#8a90ad', 3, 3, 26, 5);
      R(x, '#a2a8c4', 3, 3, 26, 1);
      R(x, '#4f5470', 3, 28, 26, 2);
      disco(x, '#7c3aed', 16, 18, 8, 10);
      disco(x, '#a78bfa', 16, 18, 6, 8);
      disco(x, '#e9d5ff', 16, 18, 3, 5);
    } else if (tipo === 'penasco') {
      c = lienzo(16, 16); x = g(c);
      x.globalAlpha = 0.28; disco(x, '#000', 8, 14, 7, 2); x.globalAlpha = 1;
      var tam = [5, 6, 7][v % 3];
      disco(x, '#5d6372', 8, 10, tam + 1, 5); disco(x, '#7b8190', 8, 9, tam, 5); disco(x, '#9aa1b2', 7, 7, tam - 2, 3);
      R(x, '#b9bfcd', 5, 5, 3, 1); R(x, '#565b69', 9, 9, 3, 1); R(x, '#565b69', 6, 11, 2, 1); P(x, '#6b8f4e', 11, 8); P(x, '#6b8f4e', 12, 9);
    } else if (tipo === 'barril') {
      c = lienzo(16, 16); x = g(c);
      x.globalAlpha = 0.28; disco(x, '#000', 8, 14, 5, 2); x.globalAlpha = 1;
      R(x, '#8a5a2e', 4, 3, 8, 11); R(x, '#a9743b', 4, 3, 3, 11); R(x, '#5c3519', 11, 3, 1, 11);
      R(x, '#3b3f4a', 4, 5, 8, 1); R(x, '#3b3f4a', 4, 11, 8, 1); R(x, '#5c3519', 5, 3, 6, 1); R(x, '#c58a4d', 5, 4, 5, 1);
    } else if (tipo === 'banco') {
      c = lienzo(16, 16); x = g(c);
      x.globalAlpha = 0.25; disco(x, '#000', 8, 14, 7, 2); x.globalAlpha = 1;
      R(x, '#7c5126', 2, 5, 12, 2); R(x, '#a9743b', 2, 8, 12, 3); R(x, '#c58a4d', 2, 8, 12, 1); R(x, '#5c3519', 3, 11, 2, 3); R(x, '#5c3519', 11, 11, 2, 3); R(x, '#5c3519', 3, 5, 1, 3); R(x, '#5c3519', 12, 5, 1, 3);
    } else if (tipo === 'estatua') {
      c = lienzo(16, 32); x = g(c);
      x.globalAlpha = 0.28; disco(x, '#000', 8, 30, 7, 2); x.globalAlpha = 1;
      R(x, '#6d7385', 3, 24, 10, 6); R(x, '#9aa1b2', 3, 24, 10, 2); R(x, '#565b69', 3, 29, 10, 1);
      R(x, '#aeb4c4', 6, 11, 5, 13); R(x, '#cfd4e0', 6, 11, 2, 13); disco(x, '#aeb4c4', 8, 8, 3, 3); disco(x, '#cfd4e0', 7, 7, 1, 1);
      R(x, '#aeb4c4', 4, 12, 2, 8); R(x, '#aeb4c4', 11, 10, 2, 8); R(x, '#ffd43b', 12, 6, 1, 5); R(x, '#fff3a0', 12, 6, 1, 1);
      R(x, '#8a90a3', 6, 22, 5, 2);
    } else if (tipo === 'flores') {
      c = lienzo(16, 16); x = g(c);
      var cols = [['#ff6b6b', '#ffd43b'], ['#74c0fc', '#ffffff'], ['#f783ac', '#ffe066'], ['#b197fc', '#ffffff'], ['#ffd43b', '#ff922b']][v % 5];
      [[3, 10], [8, 7], [12, 11], [6, 13], [11, 4]].forEach(function (q, n) {
        R(x, '#2f8a3c', q[0], q[1] + 1, 1, 3); P(x, '#2f8a3c', q[0] - 1, q[1] + 2);
        P(x, cols[n % 2], q[0], q[1]); P(x, cols[n % 2], q[0] - 1, q[1]); P(x, cols[n % 2], q[0] + 1, q[1]); P(x, cols[n % 2], q[0], q[1] - 1); P(x, cols[(n + 1) % 2], q[0], q[1] + 0);
      });
    } else if (tipo === 'seto') {
      c = lienzo(16, 16); x = g(c);
      x.globalAlpha = 0.25; disco(x, '#000', 8, 14, 7, 2); x.globalAlpha = 1;
      R(x, '#1f6b34', 1, 4, 14, 10); R(x, '#2f8a3c', 1, 3, 14, 8); R(x, '#4cae56', 2, 3, 12, 2);
      for (var sq = 0; sq < 10; sq++) P(x, sq % 2 ? '#256f31' : '#5bc065', 2 + Math.floor(r() * 12), 4 + Math.floor(r() * 8));
    } else if (tipo === 'brasero') {
      c = lienzo(16, 24); x = g(c);
      x.globalAlpha = 0.28; disco(x, '#000', 8, 22, 5, 2); x.globalAlpha = 1;
      R(x, '#3b3f4a', 7, 14, 2, 8); R(x, '#2b2e38', 4, 21, 8, 1); R(x, '#4a4f5c', 3, 11, 10, 3); R(x, '#2b2e38', 4, 14, 8, 1);
      disco(x, '#e8590c', 8, 9, 4, 4); disco(x, '#ff922b', 8, 8, 3, 3); disco(x, '#ffd43b', 8, 8, 2, 2); P(x, '#fff3a0', 8, 7); R(x, '#ff922b', 7, 4, 2, 2); P(x, '#ffd43b', 8, 3);
    } else if (tipo === 'tronco') {
      c = lienzo(16, 16); x = g(c);
      x.globalAlpha = 0.25; disco(x, '#000', 8, 14, 7, 2); x.globalAlpha = 1;
      R(x, '#6b4423', 1, 7, 13, 6); R(x, '#8a5a2e', 1, 7, 13, 2); R(x, '#4a2f17', 1, 12, 13, 1); disco(x, '#d9a066', 2, 10, 2, 3); disco(x, '#a9743b', 2, 10, 1, 2); P(x, '#4cae56', 8, 7); P(x, '#4cae56', 9, 7);
    } else if (tipo === 'estandarte') {
      c = lienzo(16, 32); x = g(c);
      var bc = [['#7048e8', '#b197fc'], ['#c92a2a', '#ff8787'], ['#1971c2', '#74c0fc'], ['#2f9e44', '#8ce99a'], ['#f08c00', '#ffd43b']][v % 5];
      R(x, '#5c3519', 7, 2, 2, 28); R(x, '#ffd43b', 6, 1, 4, 2); R(x, bc[0], 3, 5, 10, 14); R(x, bc[1], 3, 5, 10, 2); P(x, bc[0], 4, 19); P(x, bc[0], 11, 19); R(x, bc[0], 5, 19, 6, 2); R(x, bc[0], 7, 21, 2, 2);
      R(x, '#fff3', 6, 9, 4, 4); R(x, bc[1], 7, 10, 2, 2);
    } else if (tipo === 'seta') {
      c = lienzo(16, 16); x = g(c);
      x.globalAlpha = 0.25; disco(x, '#000', 8, 14, 5, 2); x.globalAlpha = 1;
      R(x, '#f1e6d0', 7, 9, 3, 5); disco(x, '#c92a2a', 8, 8, 5, 4); R(x, '#c92a2a', 3, 8, 10, 2); P(x, '#fff', 6, 6); P(x, '#fff', 9, 7); P(x, '#fff', 11, 8);
      R(x, '#f1e6d0', 2, 12, 1, 1); R(x, '#d9c9a3', 12, 13, 1, 1);
    } else if (tipo === 'mesa') {
      c = lienzo(16, 16);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 8, 14, 7, 2);
      x.globalAlpha = 1;
      R(x, '#a9743b', 1, 5, 14, 6);
      R(x, '#c58a4d', 1, 5, 14, 2);
      R(x, '#7c5126', 2, 11, 2, 3);
      R(x, '#7c5126', 12, 11, 2, 3);
    } else if (tipo === 'libros') {
      c = lienzo(16, 24);
      x = g(c);
      x.globalAlpha = 0.25;
      disco(x, '#000', 8, 22, 7, 2);
      x.globalAlpha = 1;
      R(x, '#6b4423', 1, 2, 14, 20);
      R(x, '#4a2f17', 2, 3, 12, 18);
      var libros = ['#c0392b', '#2b6cb0', '#2f8f5b', '#d97706', '#7a4ec2'];
      for (var sh = 0; sh < 3; sh++) {
        R(x, '#6b4423', 2, 9 + sh * 6 - 1, 12, 1);
        for (var bk = 0; bk < 5; bk++) R(x, libros[(bk + sh * 2) % 5], 3 + bk * 2, 4 + sh * 6, 2, 5);
      }
    } else if (tipo === 'arbolnav') {
      /* árbol de Navidad grande: abeto con bolas, guirnalda y estrella (las luces parpadean en el motor) */
      c = lienzo(32, 48);
      x = g(c);
      x.globalAlpha = 0.25; disco(x, '#000', 16, 45, 10, 2); x.globalAlpha = 1;
      R(x, '#6b4423', 14, 38, 4, 8); R(x, '#4a2f17', 14, 38, 1, 8);
      var tiers = [[16, 6, 4], [16, 14, 7], [16, 23, 10], [16, 32, 13]];
      tiers.forEach(function (t, q) {
        for (var yy = 0; yy < (q ? 11 : 9); yy++) { var ww = Math.round(t[2] * (yy + 1) / (q ? 11 : 9)) + 1; R(x, yy % 3 === 2 ? '#1f6a33' : '#2a8a43', 16 - ww, t[1] - 4 + yy, ww * 2, 1); }
      });
      for (var gl = 0; gl < 4; gl++) { for (var gx2 = 0; gx2 < 24; gx2++) { var gy2 = 12 + gl * 8 + Math.round(Math.sin(gx2 / 24 * Math.PI) * 3); var gw2 = 5 + gl * 3; if (Math.abs(gx2 - 12) <= gw2) P(x, '#ffd43b', 4 + gx2, gy2); } }
      LUCES_NAV.forEach(function (l) { R(x, l[2], l[0], l[1], 2, 2); P(x, '#ffffff', l[0], l[1]); });
      R(x, '#ffe066', 15, 0, 2, 4); R(x, '#ffe066', 13, 2, 6, 1); R(x, '#fff3a0', 15, 1, 2, 2); P(x, '#fff3a0', 14, 3); P(x, '#fff3a0', 17, 3);
      for (var sn = 0; sn < 16; sn++) { var sy = 6 + Math.floor((sn * 29 % 31)), sx2 = 16 + (((sn * 13) % 25) - 12) * Math.min(1, (sy - 4) / 28); P(x, '#f4f9ff', Math.round(sx2), sy); }
    } else if (tipo === 'regalos') {
      c = lienzo(16, 16);
      x = g(c);
      x.globalAlpha = 0.25; disco(x, '#000', 8, 14, 7, 2); x.globalAlpha = 1;
      var rg = [['#d6336c', '#ffd43b'], ['#1c7ed6', '#f8f9fa'], ['#2f9e44', '#e03131']], q1 = rg[(v || 0) % 3], q2 = rg[((v || 0) + 1) % 3];
      R(x, q1[0], 1, 7, 8, 7); R(x, q1[1], 4, 7, 2, 7); R(x, q1[1], 1, 10, 8, 1); R(x, q1[1], 3, 5, 4, 2); R(x, tono(q1[0], 1.3), 1, 7, 8, 1);
      R(x, q2[0], 9, 9, 6, 5); R(x, q2[1], 11, 9, 2, 5); R(x, q2[1], 9, 11, 6, 1); R(x, q2[1], 10, 7, 4, 2);
    } else if (tipo === 'muneco') {
      c = lienzo(16, 24);
      x = g(c);
      x.globalAlpha = 0.22; disco(x, '#000', 8, 22, 6, 2); x.globalAlpha = 1;
      disco(x, '#dfe9f4', 8, 17, 6, 5); disco(x, '#ffffff', 8, 16, 5, 4); disco(x, '#dfe9f4', 8, 10, 4, 4); disco(x, '#ffffff', 8, 9, 3, 3);
      P(x, '#222', 7, 8); P(x, '#222', 10, 8); R(x, '#ff7a1a', 8, 10, 3, 1); P(x, '#ff7a1a', 11, 10);
      P(x, '#222', 8, 14); P(x, '#222', 8, 17); P(x, '#222', 8, 20);
      R(x, '#c92a2a', 4, 12, 9, 2); R(x, '#c92a2a', 4, 14, 2, 3);
      R(x, '#3b2a1a', 4, 4, 9, 1); R(x, '#3b2a1a', 5, 0, 7, 4); R(x, '#c92a2a', 5, 3, 7, 1);
      R(x, '#7c5126', 0, 11, 4, 1); R(x, '#7c5126', 13, 11, 3, 1); P(x, '#7c5126', 0, 10); P(x, '#7c5126', 15, 10);
    } else {
      c = lienzo(16, 16);
    }
    if (NEVABLES[tipo] && nieva(bioma)) nevar(c);
    cacheObj[kc] = c;
    return c;
  }

  /* ---------- Personajes ---------- */
  var cachePers = {};
  /* opciones: piel, pelo, ropa, ropa2, sombrero ('ninguno'|'mago'|'gorra'|'casco'|'corona'|'paja'|'cocinero'|'capucha'|'fiesta'), peinado ('corto'|'largo'|'calvo'|'melena'), barba, baston, capa */
  function personaje(o) {
    var key = JSON.stringify(o);
    if (cachePers[key]) return cachePers[key];
    var hoja = lienzo(16 * 4, 32 * 4), // 4 fotogramas × 4 direcciones (abajo, izquierda, derecha, arriba); cada celda 16×32 (hay sitio para sombreros)
      x = g(hoja);
    var dirs = ['abajo', 'izq', 'der', 'arriba'];
    dirs.forEach(function (dir, di) {
      for (var f = 0; f < 4; f++) {
        dibujarPersonaje(x, o, dir, f, f * 16, di * 32 + 8);
      }
    });
    cachePers[key] = hoja;
    return hoja;
  }
  function dibujarPersonaje(x, o, dir, f, ox, oy) {
    var piel = o.piel || '#ffd7ad',
      pelo = o.pelo || '#4a3320',
      ropa = o.ropa || '#4263eb',
      ropa2 = o.ropa2 || tono(ropa, 0.7),
      paso = f === 1 ? 1 : f === 3 ? -1 : 0,
      lado = dir === 'izq' || dir === 'der',
      dx = dir === 'der' ? 1 : 0;
    x.save();
    x.translate(ox, oy);
    /* sombra */
    x.globalAlpha = 0.28;
    disco(x, '#000', 8, 21, 5, 2);
    x.globalAlpha = 1;
    /* capa detrás */
    if (o.capa && (dir === 'abajo' || lado)) {
      R(x, o.capa, 4, 11, 8, 8);
      R(x, tono(o.capa, 0.75), 4, 17, 8, 2);
    }
    /* piernas */
    if (lado) {
      R(x, tono(ropa2, 0.6), 6, 17, 4, 3 + (paso > 0 ? 0 : 0));
      R(x, '#2d2a3a', 6 + paso, 19, 4, 2);
    } else {
      R(x, tono(ropa2, 0.6), 4, 17, 3, 3);
      R(x, tono(ropa2, 0.6), 9, 17, 3, 3);
      R(x, '#2d2a3a', 4, 19 + (paso > 0 ? 1 : 0), 3, 2 - (paso > 0 ? 1 : 0));
      R(x, '#2d2a3a', 9, 19 + (paso < 0 ? 1 : 0), 3, 2 - (paso < 0 ? 1 : 0));
    }
    /* cuerpo */
    R(x, ropa, 4, 10, 8, 8);
    R(x, tono(ropa, 1.25), 4, 10, 8, 1);
    R(x, ropa2, 4, 15, 8, 1);
    R(x, tono(ropa, 0.8), lado ? 4 : 4, 12, 1, 5);
    if (dir === 'abajo') {
      R(x, tono(ropa, 1.4), 7, 11, 2, 4);
      R(x, '#ffd43b', 7, 15, 2, 1);
    }
    /* brazos */
    if (lado) {
      R(x, tono(ropa, 0.85), dx ? 7 : 6, 11, 3, 6);
      R(x, piel, dx ? 7 : 6, 16 + (paso ? 0 : 0), 3, 2);
    } else {
      R(x, tono(ropa, 0.85), 2, 11 + (paso > 0 ? 1 : 0), 2, 6);
      R(x, tono(ropa, 0.85), 12, 11 + (paso < 0 ? 1 : 0), 2, 6);
      R(x, piel, 2, 16 + (paso > 0 ? 1 : 0), 2, 2);
      R(x, piel, 12, 16 + (paso < 0 ? 1 : 0), 2, 2);
    }
    /* bastón */
    if (o.baston) {
      var bx = dir === 'izq' ? 4 : 12;
      if (dir === 'arriba') bx = 3;
      R(x, '#8a5a2e', bx, 5, 1, 16);
      R(x, '#5c3519', bx, 5, 1, 1);
      disco(x, o.bastonColor || '#74c0fc', bx, 4, 1, 1);
      P(x, '#fff', bx, 3);
    }
    /* cabeza */
    R(x, piel, 4, 2, 8, 8);
    R(x, tono(piel, 0.9), 4, 9, 8, 1);
    if (dir === 'abajo') {
      R(x, '#222', 5, 5, 2, 2);
      R(x, '#222', 9, 5, 2, 2);
      P(x, '#fff', 5, 5);
      P(x, '#fff', 9, 5);
      R(x, '#d9786a', 7, 8, 2, 1);
      R(x, 'rgba(255,120,120,.35)', 4, 7, 2, 1);
      R(x, 'rgba(255,120,120,.35)', 10, 7, 2, 1);
    } else if (lado) {
      R(x, '#222', dx ? 9 : 5, 5, 2, 2);
      R(x, tono(piel, 0.9), dx ? 4 : 11, 4, 1, 4);
    }
    /* pelo */
    var ped = o.peinado || 'corto';
    if (ped !== 'calvo') {
      R(x, pelo, 4, 2, 8, 3);
      R(x, tono(pelo, 1.3), 5, 2, 3, 1);
      if (dir === 'arriba') R(x, pelo, 4, 2, 8, 8);
      else if (lado) R(x, pelo, dx ? 4 : 8, 2, 4, 6);
      else {
        R(x, pelo, 4, 2, 1, 4);
        R(x, pelo, 11, 2, 1, 4);
      }
      if (ped === 'largo' || ped === 'melena') {
        R(x, pelo, 3, 3, 1, 10);
        R(x, pelo, 12, 3, 1, 10);
        if (dir === 'arriba') R(x, pelo, 3, 2, 10, 12);
      }
    }
    if (o.barba && dir !== 'arriba') {
      R(x, o.barba, 4, 8, 8, 2);
      R(x, o.barba, 6, 10, 4, 1);
    }
    /* sombrero */
    var s = o.sombrero || 'ninguno';
    if (s === 'mago') {
      var hc = o.sombreroColor || '#5a3ec8';
      R(x, hc, 2, 3, 12, 2);
      R(x, tono(hc, 1.3), 2, 3, 12, 1);
      R(x, hc, 4, 0, 8, 3);
      R(x, hc, 5, -2, 6, 2);
      R(x, hc, 7, -4, 3, 2);
      R(x, '#ffd43b', 4, 2, 8, 1);
      P(x, '#ffd43b', 8, 0);
    } else if (s === 'gorra') {
      R(x, '#e03131', 3, 1, 10, 4);
      R(x, '#fa5252', 3, 1, 10, 1);
      if (dir === 'abajo') R(x, '#c92a2a', 3, 4, 10, 1);
      else if (dir === 'izq') R(x, '#c92a2a', 0, 4, 5, 1);
      else if (dir === 'der') R(x, '#c92a2a', 11, 4, 5, 1);
    } else if (s === 'casco') {
      R(x, '#adb5bd', 3, 0, 10, 5);
      R(x, '#dee2e6', 4, 0, 6, 1);
      R(x, '#868e96', 3, 4, 10, 1);
      R(x, '#e03131', 7, -2, 2, 3);
    } else if (s === 'corona') {
      R(x, '#ffd43b', 4, 0, 8, 3);
      for (var cq = 0; cq < 4; cq++) R(x, '#ffd43b', 4 + cq * 2 + (cq > 1 ? 0 : 0), -2, 2, 2);
      P(x, '#e03131', 6, 1);
      P(x, '#4dabf7', 9, 1);
    } else if (s === 'paja') {
      R(x, '#e8c66a', 0, 3, 16, 2);
      R(x, '#f2d98a', 3, 0, 10, 3);
      R(x, '#c9a33f', 3, 2, 10, 1);
    } else if (s === 'cocinero') {
      R(x, '#fff', 4, -1, 8, 5);
      disco(x, '#fff', 8, -3, 4, 2);
      R(x, '#dee2e6', 4, 3, 8, 1);
    } else if (s === 'capucha') {
      R(x, o.sombreroColor || '#495057', 3, 0, 10, 6);
      R(x, o.sombreroColor || '#495057', 3, 6, 2, 4);
      R(x, o.sombreroColor || '#495057', 11, 6, 2, 4);
    } else if (s === 'gorro') {
      R(x, '#d62828', 3, 1, 10, 3); R(x, '#d62828', 4, -1, 7, 2); R(x, '#d62828', 6, -3, 5, 2);
      if (dir === 'der') { R(x, '#d62828', 4, -4, 5, 2); disco(x, '#ffffff', 5, -5, 1, 1); } else { R(x, '#d62828', 8, -4, 4, 2); disco(x, '#ffffff', 12, -4, 1, 1); }
      R(x, '#ffffff', 2, 3, 12, 2); R(x, '#e9eef5', 2, 4, 12, 1);
    } else if (s === 'reno') {
      R(x, '#7c5126', 3, 3, 10, 2); R(x, '#5a3a1a', 3, 4, 10, 1);
      R(x, '#a9743b', 3, 0, 1, 4); R(x, '#a9743b', 12, 0, 1, 4); R(x, '#a9743b', 2, -2, 1, 3); R(x, '#a9743b', 13, -2, 1, 3);
      R(x, '#a9743b', 4, -3, 1, 3); R(x, '#a9743b', 11, -3, 1, 3); R(x, '#a9743b', 1, -3, 2, 1); R(x, '#a9743b', 13, -3, 2, 1);
      P(x, '#ffd43b', 8, 3);
    } else if (s === 'elfo') {
      R(x, '#2f9e44', 3, 1, 10, 4); R(x, '#2f9e44', 4, -1, 8, 2); R(x, '#2f9e44', 6, -3, 5, 2); R(x, '#2f9e44', 9, -5, 4, 2);
      R(x, '#c92a2a', 3, 4, 10, 1); P(x, '#ffd43b', 13, -6); P(x, '#ffd43b', 12, -5);
      R(x, '#2f9e44', 2, 3, 1, 3); R(x, '#2f9e44', 13, 3, 1, 3);
    } else if (s === 'acebo') {
      R(x, '#2b8a3e', 3, 2, 10, 2);
      for (var ah = 0; ah < 3; ah++) { R(x, '#37b24d', 3 + ah * 3, 0, 2, 2); P(x, '#2b8a3e', 4 + ah * 3, 1); }
      P(x, '#e03131', 7, 1); P(x, '#e03131', 9, 1); P(x, '#e03131', 8, 0);
    } else if (s === 'bruja') {
      R(x, '#3b2a5a', 1, 3, 14, 2); R(x, '#3b2a5a', 4, 0, 8, 3); R(x, '#3b2a5a', 6, -3, 5, 3); R(x, '#3b2a5a', 9, -5, 3, 2); R(x, '#f08c00', 4, 2, 8, 1);
    } else if (s === 'calabaza') {
      R(x, '#f76707', 3, 0, 10, 5); R(x, '#e8590c', 2, 2, 12, 2); R(x, '#2b8a3e', 7, -2, 2, 2); P(x, '#212529', 5, 2); P(x, '#212529', 10, 2); R(x, '#212529', 6, 4, 4, 1);
    } else if (s === 'sol') {
      R(x, '#212529', 3, 4, 10, 3); R(x, '#74c0fc', 4, 5, 3, 1); R(x, '#74c0fc', 9, 5, 3, 1); R(x, '#212529', 7, 4, 2, 1); R(x, '#ffd43b', 2, 1, 12, 2); R(x, '#f08c00', 4, -1, 8, 2);
    } else if (s === 'flores') {
      R(x, '#37b24d', 3, 2, 10, 1);
      P(x, '#ff6b6b', 4, 1); P(x, '#ffd43b', 7, 1); P(x, '#f783ac', 10, 1); P(x, '#74c0fc', 12, 1); P(x, '#ff6b6b', 8, 0); P(x, '#f783ac', 5, 0);
    } else if (s === 'fiesta') {
      R(x, '#cc5de8', 5, -1, 6, 3);
      R(x, '#cc5de8', 6, -3, 4, 2);
      R(x, '#cc5de8', 7, -5, 2, 2);
      P(x, '#ffd43b', 8, -6);
    }
    x.restore();
  }

  /* ---------- Jefes (los «bugs») ---------- */
  var cacheJefe = {};
  function jefe(o) {
    var key = JSON.stringify(o);
    if (cacheJefe[key]) return cacheJefe[key];
    var c = lienzo(48, 48),
      x = g(c),
      col = o.color || '#c0392b',
      r = azar(hash(key));
    x.globalAlpha = 0.3;
    disco(x, '#000', 24, 43, 18, 3);
    x.globalAlpha = 1;
    /* patas */
    for (var i = 0; i < 3; i++) {
      var py = 28 + i * 5;
      R(x, '#2a2230', 4 - i, py, 10, 2);
      R(x, '#2a2230', 34 + i, py, 10, 2);
      R(x, '#2a2230', 3 - i, py + 2, 3, 3);
      R(x, '#2a2230', 42 + i, py + 2, 3, 3);
    }
    /* cuerpo */
    disco(x, tono(col, 0.65), 24, 28, 17, 13);
    disco(x, col, 24, 26, 16, 12);
    disco(x, tono(col, 1.25), 20, 21, 9, 6);
    for (var k = 0; k < 6; k++) {
      var sx = 12 + Math.floor(r() * 24),
        sy = 20 + Math.floor(r() * 14);
      disco(x, tono(col, 0.75), sx, sy, 2, 2);
    }
    R(x, tono(col, 0.55), 23, 14, 2, 24);
    /* cabeza */
    disco(x, tono(col, 0.8), 24, 14, 10, 8);
    disco(x, tono(col, 1.05), 24, 13, 9, 7);
    /* ojos */
    var ojos = o.ojos || 2;
    for (var e = 0; e < ojos; e++) {
      var ex = ojos === 1 ? 24 : ojos === 2 ? 19 + e * 10 : 17 + e * 7;
      disco(x, '#fff', ex, 13, 3, 3);
      disco(x, o.ojoColor || '#e03131', ex, 14, 1, 2);
      P(x, '#000', ex, 14);
      R(x, '#1a1020', ex - 3, 9, 6, 1);
    }
    /* mandíbulas */
    R(x, '#1a1020', 18, 19, 12, 2);
    for (var t = 0; t < 5; t++) R(x, '#fff', 19 + t * 2, 19, 1, 2);
    /* antenas / cuernos */
    if (o.cuernos) {
      R(x, '#f1e3b5', 14, 3, 2, 7);
      R(x, '#f1e3b5', 32, 3, 2, 7);
      R(x, '#f1e3b5', 13, 1, 2, 3);
      R(x, '#f1e3b5', 33, 1, 2, 3);
    } else {
      R(x, '#2a2230', 18, 2, 1, 8);
      R(x, '#2a2230', 29, 2, 1, 8);
      disco(x, o.ojoColor || '#ffd43b', 18, 2, 2, 2);
      disco(x, o.ojoColor || '#ffd43b', 29, 2, 2, 2);
    }
    if (o.alas) {
      x.globalAlpha = 0.55;
      disco(x, '#cfe8ff', 6, 18, 6, 9);
      disco(x, '#cfe8ff', 42, 18, 6, 9);
      x.globalAlpha = 1;
    }
    if (o.circuitos) {
      for (var cc = 0; cc < 7; cc++) {
        var cx2 = 10 + Math.floor(r() * 28),
          cy2 = 20 + Math.floor(r() * 14);
        R(x, '#19e6ff', cx2, cy2, 4, 1);
        R(x, '#19e6ff', cx2 + 3, cy2, 1, 3);
        P(x, '#ff2bd6', cx2 + 3, cy2 + 3);
      }
    }
    cacheJefe[key] = c;
    return c;
  }

  /* ---------- Iconos pequeños (corazón, moneda, estrella, exclamación) ---------- */
  var cacheIco = {};
  function icono(nombre) {
    if (cacheIco[nombre]) return cacheIco[nombre];
    var c = lienzo(12, 12),
      x = g(c);
    if (nombre === 'corazon') {
      var f = ['011011000000', '111111100000'];
      R(x, '#e03131', 1, 2, 4, 3);
      R(x, '#e03131', 7, 2, 4, 3);
      R(x, '#e03131', 1, 4, 10, 3);
      R(x, '#e03131', 2, 7, 8, 1);
      R(x, '#e03131', 3, 8, 6, 1);
      R(x, '#e03131', 4, 9, 4, 1);
      R(x, '#e03131', 5, 10, 2, 1);
      R(x, '#ff8787', 2, 3, 2, 1);
    } else if (nombre === 'corazonVacio') {
      R(x, '#5a2a35', 1, 2, 4, 3);
      R(x, '#5a2a35', 7, 2, 4, 3);
      R(x, '#5a2a35', 1, 4, 10, 3);
      R(x, '#5a2a35', 2, 7, 8, 1);
      R(x, '#5a2a35', 3, 8, 6, 1);
      R(x, '#5a2a35', 4, 9, 4, 1);
      R(x, '#5a2a35', 5, 10, 2, 1);
    } else if (nombre === 'moneda') {
      disco(x, '#b8860b', 6, 6, 5, 5);
      disco(x, '#ffd43b', 6, 6, 4, 4);
      R(x, '#fff3a0', 4, 3, 2, 1);
      R(x, '#b8860b', 5, 4, 2, 4);
    } else if (nombre === 'estrella') {
      R(x, '#ffd43b', 5, 0, 2, 4);
      R(x, '#ffd43b', 0, 4, 12, 3);
      R(x, '#ffd43b', 2, 7, 8, 2);
      R(x, '#ffd43b', 1, 9, 3, 2);
      R(x, '#ffd43b', 8, 9, 3, 2);
      R(x, '#fff3a0', 5, 1, 1, 3);
    } else if (nombre === 'estrellaVacia') {
      R(x, '#4a4466', 5, 0, 2, 4);
      R(x, '#4a4466', 0, 4, 12, 3);
      R(x, '#4a4466', 2, 7, 8, 2);
      R(x, '#4a4466', 1, 9, 3, 2);
      R(x, '#4a4466', 8, 9, 3, 2);
    } else if (nombre === 'exclama') {
      R(x, '#ffd43b', 4, 0, 4, 12);
      R(x, '#000', 5, 1, 2, 6);
      R(x, '#000', 5, 9, 2, 2);
    }
    cacheIco[nombre] = c;
    return c;
  }

  /* Marcador de misión sobre las cabezas: ! disponible, ? en curso, ✓ hecha, candado */
  var cacheMarca = {};
  function marca(tipo) {
    if (cacheMarca[tipo]) return cacheMarca[tipo];
    var c = lienzo(12, 14),
      x = g(c);
    if (tipo === 'nueva') {
      R(x, '#000', 3, 0, 6, 12);
      R(x, '#ffd43b', 4, 1, 4, 7);
      R(x, '#ffd43b', 4, 9, 4, 3);
      R(x, '#fff3a0', 4, 1, 1, 6);
    } else if (tipo === 'hecha') {
      disco(x, '#0b5d2a', 6, 7, 5, 5);
      disco(x, '#40c057', 6, 7, 4, 4);
      R(x, '#fff', 3, 7, 2, 1);
      R(x, '#fff', 4, 8, 2, 1);
      R(x, '#fff', 5, 7, 1, 1);
      R(x, '#fff', 6, 6, 1, 1);
      R(x, '#fff', 7, 5, 1, 1);
      R(x, '#fff', 8, 4, 1, 1);
    } else if (tipo === 'bloq') {
      R(x, '#5c5873', 2, 6, 8, 7);
      R(x, '#8c88a6', 2, 6, 8, 1);
      R(x, '#5c5873', 3, 2, 1, 5);
      R(x, '#5c5873', 8, 2, 1, 5);
      R(x, '#5c5873', 3, 2, 6, 1);
      R(x, '#ffd43b', 5, 8, 2, 2);
    } else {
      R(x, '#4dabf7', 4, 0, 4, 2);
      R(x, '#4dabf7', 7, 2, 2, 3);
      R(x, '#4dabf7', 5, 5, 3, 2);
      R(x, '#4dabf7', 5, 8, 2, 2);
      R(x, '#4dabf7', 5, 11, 2, 2);
    }
    cacheMarca[tipo] = c;
    return c;
  }

  /* mascotas: 16x16, dos fotogramas de rebote */
  var cacheMasc = {};
  function mascota(tipo) {
    if (cacheMasc[tipo]) return cacheMasc[tipo];
    var c = lienzo(16, 16), x = g(c);
    x.globalAlpha = 0.25; disco(x, '#000', 8, 14, 5, 2); x.globalAlpha = 1;
    if (tipo === 'gato') {
      R(x, '#f08c3a', 4, 7, 8, 6); R(x, '#f08c3a', 9, 4, 5, 5); R(x, '#f08c3a', 9, 3, 1, 2); R(x, '#f08c3a', 13, 3, 1, 2);
      R(x, '#fff', 10, 5, 1, 1); R(x, '#fff', 12, 5, 1, 1); R(x, '#222', 10, 5, 1, 1); R(x, '#222', 12, 5, 1, 1);
      R(x, '#f08c3a', 2, 6, 2, 1); R(x, '#f08c3a', 2, 5, 1, 2); R(x, '#c46a1c', 5, 8, 6, 1); R(x, '#c46a1c', 5, 10, 6, 1);
    } else if (tipo === 'buho') {
      R(x, '#8a6a4a', 4, 4, 8, 9); R(x, '#a58360', 5, 9, 6, 4); R(x, '#8a6a4a', 4, 3, 2, 2); R(x, '#8a6a4a', 10, 3, 2, 2);
      R(x, '#fff', 5, 6, 2, 2); R(x, '#fff', 9, 6, 2, 2); R(x, '#111', 6, 7, 1, 1); R(x, '#111', 10, 7, 1, 1); R(x, '#ffb52e', 7, 8, 2, 2);
    } else if (tipo === 'slime') {
      R(x, '#4cd964', 3, 8, 10, 5); R(x, '#4cd964', 4, 6, 8, 2); R(x, '#8cf59a', 5, 7, 2, 1); R(x, '#222', 5, 9, 1, 2); R(x, '#222', 10, 9, 1, 2);
    } else if (tipo === 'robot') {
      R(x, '#adb5bd', 4, 7, 8, 6); R(x, '#ced4da', 5, 3, 7, 5); R(x, '#22b8cf', 6, 5, 2, 1); R(x, '#22b8cf', 9, 5, 2, 1); R(x, '#868e96', 8, 1, 1, 2); R(x, '#fa5252', 8, 0, 1, 1);
      R(x, '#fcc419', 7, 9, 2, 2); R(x, '#868e96', 4, 13, 3, 1); R(x, '#868e96', 9, 13, 3, 1); R(x, '#868e96', 3, 8, 1, 3); R(x, '#868e96', 12, 8, 1, 3);
    } else if (tipo === 'zorro') {
      R(x, '#e8590c', 4, 8, 8, 5); R(x, '#e8590c', 9, 5, 5, 5); R(x, '#e8590c', 9, 3, 2, 3); R(x, '#e8590c', 12, 3, 2, 3); R(x, '#fff', 12, 7, 2, 2); R(x, '#222', 11, 6, 1, 1); R(x, '#222', 14, 8, 1, 1);
      R(x, '#e8590c', 1, 8, 3, 3); R(x, '#fff', 1, 8, 1, 3); R(x, '#fff', 5, 11, 6, 2); R(x, '#a63d07', 5, 13, 2, 1); R(x, '#a63d07', 9, 13, 2, 1);
    } else if (tipo === 'muneco') {
      disco(x, '#dfe9f4', 8, 11, 5, 4); disco(x, '#ffffff', 8, 10, 4, 3); disco(x, '#dfe9f4', 8, 5, 3, 3); disco(x, '#ffffff', 8, 4, 2, 2);
      P(x, '#222', 7, 4); P(x, '#222', 9, 4); R(x, '#ff7a1a', 9, 5, 2, 1); R(x, '#c92a2a', 5, 7, 7, 1); R(x, '#3b2a1a', 5, 1, 6, 1); R(x, '#3b2a1a', 6, 0, 4, 1);
    } else if (tipo === 'reno') {
      R(x, '#a9743b', 4, 7, 8, 6); R(x, '#a9743b', 9, 4, 5, 5); R(x, '#d9a066', 5, 11, 6, 2); R(x, '#a9743b', 10, 0, 1, 4); R(x, '#a9743b', 13, 0, 1, 4); R(x, '#a9743b', 9, 1, 1, 2); R(x, '#a9743b', 14, 1, 1, 2);
      P(x, '#222', 11, 5); P(x, '#222', 13, 5); R(x, '#ff3b3b', 14, 7, 2, 2); R(x, '#7c5126', 5, 13, 2, 1); R(x, '#7c5126', 9, 13, 2, 1);
    } else if (tipo === 'murcielago') {
      R(x, '#3b2a5a', 6, 6, 4, 5); R(x, '#3b2a5a', 1, 5, 5, 3); R(x, '#3b2a5a', 10, 5, 5, 3); R(x, '#3b2a5a', 2, 8, 3, 2); R(x, '#3b2a5a', 11, 8, 3, 2);
      P(x, '#fff', 7, 7); P(x, '#fff', 9, 7); P(x, '#ff6b6b', 7, 7); P(x, '#ff6b6b', 9, 7); P(x, '#3b2a5a', 6, 5); P(x, '#3b2a5a', 9, 5);
    } else if (tipo === 'fantasma') {
      R(x, '#f1f3f5', 4, 5, 8, 8); R(x, '#f1f3f5', 5, 3, 6, 3); R(x, '#f1f3f5', 4, 13, 2, 1); R(x, '#f1f3f5', 7, 13, 2, 1); R(x, '#f1f3f5', 10, 13, 2, 1);
      R(x, '#212529', 6, 6, 1, 2); R(x, '#212529', 9, 6, 1, 2); R(x, '#212529', 7, 9, 2, 1); R(x, '#dee2e6', 4, 10, 8, 1);
    } else if (tipo === 'cangrejo') {
      R(x, '#e03131', 4, 8, 8, 4); R(x, '#e03131', 2, 5, 3, 3); R(x, '#e03131', 11, 5, 3, 3); R(x, '#c92a2a', 2, 5, 3, 1); R(x, '#c92a2a', 11, 5, 3, 1);
      P(x, '#fff', 6, 7); P(x, '#fff', 9, 7); P(x, '#111', 6, 7); P(x, '#111', 9, 7);
      R(x, '#c92a2a', 3, 12, 1, 2); R(x, '#c92a2a', 5, 12, 1, 2); R(x, '#c92a2a', 10, 12, 1, 2); R(x, '#c92a2a', 12, 12, 1, 2);
    } else if (tipo === 'helado') {
      R(x, '#e5b073', 6, 8, 4, 6); R(x, '#d19a58', 7, 10, 2, 1); R(x, '#d19a58', 7, 12, 2, 1);
      disco(x, '#f783ac', 8, 6, 3, 3); disco(x, '#ffec99', 8, 4, 3, 2); P(x, '#e03131', 8, 2); P(x, '#212529', 7, 6); P(x, '#212529', 9, 6);
    } else if (tipo === 'pinguino') {
      R(x, '#2b2f3a', 5, 4, 6, 9); R(x, '#ffffff', 6, 6, 4, 6); R(x, '#2b2f3a', 3, 7, 2, 4); R(x, '#2b2f3a', 11, 7, 2, 4);
      P(x, '#fff', 6, 5); P(x, '#fff', 9, 5); P(x, '#111', 6, 5); P(x, '#111', 9, 5); R(x, '#ff9f1a', 7, 6, 2, 1); R(x, '#ff9f1a', 5, 13, 2, 1); R(x, '#ff9f1a', 9, 13, 2, 1);
      R(x, '#d62828', 5, 8, 6, 1);
    } else {
      R(x, '#7048e8', 4, 7, 8, 6); R(x, '#7048e8', 9, 4, 5, 5); R(x, '#b197fc', 5, 9, 6, 4); R(x, '#fff', 11, 5, 1, 1); R(x, '#ff6b6b', 14, 7, 1, 1);
      R(x, '#5a3ec8', 5, 3, 3, 4); R(x, '#5a3ec8', 2, 9, 3, 2);
    }
    return (cacheMasc[tipo] = c);
  }
  /* Portal de práctica de Villa Main: crece con las regiones completadas (fase 0..8) */
  var FASES_COL = ['#4b4f63', '#4dabf7', '#38d9a9', '#a9e34b', '#ffd43b', '#ff922b', '#f783ac', '#9775fa', '#ffe066'];
  var cachePP = {};
  function portalPractica(fase) {
    fase = Math.max(0, Math.min(8, fase | 0));
    if (cachePP[fase]) return cachePP[fase];
    var c = lienzo(32, 32), x = g(c), col = FASES_COL[fase];
    x.globalAlpha = 0.3; disco(x, '#000', 16, 29, 11, 2); x.globalAlpha = 1;
    R(x, '#6a6f8a', 3, 6, 5, 23); R(x, '#6a6f8a', 24, 6, 5, 23); R(x, '#8a90ad', 3, 3, 26, 5); R(x, '#a2a8c4', 3, 3, 26, 1); R(x, '#4f5470', 3, 28, 26, 2);
    /* ocho runas en el arco: se encienden una por región completada */
    for (var i = 0; i < 8; i++) R(x, i < fase ? FASES_COL[Math.min(8, i + 1)] : '#3a3d52', 4 + i * 3, 5, 2, 2);
    if (fase === 0) {
      disco(x, '#2b2d3d', 16, 18, 8, 10); disco(x, '#3a3d52', 16, 18, 6, 8);
      R(x, '#1f2030', 13, 12, 1, 6); R(x, '#1f2030', 18, 16, 1, 7); R(x, '#8a90ad', 8, 8, 4, 1); R(x, '#8a90ad', 20, 9, 3, 1);
    } else {
      disco(x, col, 16, 18, 8, 10); disco(x, '#ffffff55', 16, 18, 6, 8); disco(x, '#ffffffcc', 16, 18, 3, 5);
      x.globalAlpha = 0.5; disco(x, col, 16, 18, 5, 7); x.globalAlpha = 1;
    }
    if (fase >= 8) { R(x, '#ffe066', 2, 1, 2, 2); R(x, '#ffe066', 28, 1, 2, 2); R(x, '#fff3a0', 15, 0, 2, 2); }
    return (cachePP[fase] = c);
  }
  root.Sprites = { lucesNav: LUCES_NAV, portalPractica: portalPractica, fasesCol: FASES_COL, mascota: mascota, T: T, BIOMAS: BIOMAS, baldosa: baldosa, objeto: objeto, personaje: personaje, jefe: jefe, icono: icono, marca: marca, lienzo: lienzo, hash: hash, azar: azar, tono: tono, disco: disco, R: R, P: P };
})(window);
