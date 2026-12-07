/* ============================================================
   MOTOR DEL MUNDO
   Dibuja el mapa en un canvas 2D, mueve al héroe (WASD / flechas), detecta colisiones,
   y avisa a la interfaz cuando el héroe habla con un aldeano, entra en un portal o se acerca a un jefe.
   ============================================================ */
(function (root) {
  'use strict';
  var T = 16;
  var cv, cx, S = 3, VW = 0, VH = 0;
  var M = null; /* mapa actual */
  var cap = [null, null]; /* suelo prerenderizado (2 fotogramas del agua) */
  var padA = false, padS = false, padCorre = false;
  var tacX = 0, tacY = 0, tacCorre = false; /* controles táctiles */
  var pet = { x: 0, y: 0, tipo: '', t: 0 };
  var heroe = { x: 0, y: 0, dir: 'abajo', anda: false, t: 0, hoja: null };
  var teclas = {};
  var cam = { x: 0, y: 0 };
  var bloqueado = true;
  var fade = { a: 1, objetivo: 0, cb: null };
  var reloj = 0, ultimo = 0;
  var cerca = null; /* qué hay al alcance: {tipo, ref} */
  var parts = [];
  var cb = {};
  var cdPortal = 0;
  var estadoNPC = function () { return 'nueva'; }; /* lo define la interfaz: devuelve 'nueva' | 'hecha' | 'bloq' | null */
  var portalAbierto = function () { return true; };
  var fasePractica = function () { return 0; };

  function resize() {
    var w = cv.clientWidth, h = cv.clientHeight, d = window.devicePixelRatio || 1;
    /* en pantallas muy grandes o de alta densidad se dibuja a menos píxeles (el CSS lo estira nítido): el rendimiento se nota mucho */
    d = Math.max(0.5, Math.min(d, Math.sqrt(2100000 / Math.max(1, w * h))));
    cv.width = Math.floor(w * d);
    cv.height = Math.floor(h * d);
    S = Math.max(2, Math.round(Math.min(cv.width / (T * 21), cv.height / (T * 12.5))));
    VW = cv.width / S;
    VH = cv.height / S;
    cx.imageSmoothingEnabled = false;
  }

  function celdaBloq(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= M.w || ty >= M.h) return true;
    var i = ty * M.w + tx;
    return M.bloq[i] === 1 || M.suelo[i] === 2;
  }
  function libre(x, y) {
    var hx = 0.28;
    if (celdaBloq(Math.floor(x - hx), Math.floor(y - 0.2)) || celdaBloq(Math.floor(x + hx), Math.floor(y - 0.2)) || celdaBloq(Math.floor(x - hx), Math.floor(y + 0.1)) || celdaBloq(Math.floor(x + hx), Math.floor(y + 0.1))) return false;
    for (var i = 0; i < M.npcs.length; i++) {
      var n = M.npcs[i],
        dx = x - ((n.px === undefined ? n.x : n.px) + 0.5),
        dy = y - ((n.py === undefined ? n.y : n.py) + 0.7);
      if (dx * dx + dy * dy < 0.5) return false;
    }
    if (M.jefe && !M.jefe.vencido) {
      var jx = x - (M.jefe.x + 0.5),
        jy = (y - (M.jefe.y + 0.8)) * 1.4;
      if (jx * jx + jy * jy < 2.3) return false;
    }
    return true;
  }

  /* chorro de la fuente, gotas que caen en arco y ondas en el agua */
  function fuenteAnimada(ox, oy) {
    var h = 7 + Math.round(2 * Math.sin(reloj * 5) + Math.sin(reloj * 3.1));
    cx.globalAlpha = 0.9; cx.fillStyle = '#9fd4ff'; cx.fillRect(ox + 15, oy + 10 - h, 2, h);
    cx.fillStyle = '#e8f6ff'; cx.fillRect(ox + 15, oy + 10 - h, 2, 2);
    cx.globalAlpha = 0.7; cx.fillStyle = '#cfeaff'; cx.fillRect(ox + 14, oy + 10 - h + 1, 1, 1); cx.fillRect(ox + 17, oy + 10 - h + 2, 1, 1);
    for (var i = 0; i < 8; i++) {
      var f = (reloj * 0.9 + i / 8) % 1, lado = i % 2 ? 1 : -1, amp = 5 + (i % 4) * 2;
      var gx = ox + 16 + lado * f * amp, gy = oy + 10 - h + 2 + f * f * (h + 9) - Math.sin(f * Math.PI) * 4;
      cx.globalAlpha = 0.9 - f * 0.4; cx.fillStyle = i % 3 ? '#cfeaff' : '#ffffff'; cx.fillRect(Math.round(gx), Math.round(gy), 1, 1);
    }
    for (var k = 0; k < 3; k++) {
      var t = (reloj * 0.6 + k / 3) % 1, rx = 3 + t * 9, ry = 1 + t * 3.2;
      cx.globalAlpha = 0.65 * (1 - t); cx.fillStyle = '#ffffff';
      for (var a = 0; a < 14; a++) { var an = a / 14 * Math.PI * 2; cx.fillRect(Math.round(ox + 16 + Math.cos(an) * rx), Math.round(oy + 21 + Math.sin(an) * ry), 1, 1); }
    }
    cx.globalAlpha = 1;
  }

  function prerender() {
    for (var f = 0; f < 2; f++) {
      var c = Sprites.lienzo(M.w * T, M.h * T),
        x = c.getContext('2d');
      for (var j = 0; j < M.h; j++)
        for (var i = 0; i < M.w; i++) {
          var s = M.suelo[j * M.w + i],
            v = (i * 31 + j * 17 + (i * j) % 7) % 7,
            tipo = s === 1 ? 'camino' : s === 2 ? 'agua' : s === 3 ? 'puente' : s === 4 ? 'adoquin' : 'suelo';
          if (s === 5) v = 1;
          x.drawImage(Sprites.baldosa(M.bioma, tipo, v, f), i * T, j * T);
        }
      cap[f] = c;
    }
  }

  function cargar(mapa, spawn) {
    M = mapa;
    M.jefe && (M.jefe.vencido = M.jefe.vencido || false);
    prerender();
    heroe.x = (spawn ? spawn.x : M.inicio.x) + 0.5;
    heroe.y = (spawn ? spawn.y : M.inicio.y) + 0.5;
    pet.x = heroe.x - 0.8; pet.y = heroe.y;
    heroe.dir = 'abajo';
    parts = [];
    cdPortal = 1;
    centrarCamara(true);
  }
  function ponerAspecto(a) {
    heroe.hoja = Sprites.personaje(a);
  }
  function centrarCamara(brusco) {
    var tx = heroe.x * T - VW / 2,
      ty = heroe.y * T - VH / 2,
      mw = M.w * T,
      mh = M.h * T;
    tx = mw <= VW ? (mw - VW) / 2 : Math.max(0, Math.min(mw - VW, tx));
    ty = mh <= VH ? (mh - VH) / 2 : Math.max(0, Math.min(mh - VH, ty));
    if (brusco) {
      cam.x = tx;
      cam.y = ty;
    } else {
      cam.x = tx;
      cam.y = ty;
    }
  }

  function actualizar(dt) {
    reloj += dt;
    if (fade.a !== fade.objetivo) {
      var d = dt * 3;
      fade.a = fade.a < fade.objetivo ? Math.min(fade.objetivo, fade.a + d) : Math.max(fade.objetivo, fade.a - d);
      if (fade.a === fade.objetivo && fade.cb) {
        var f = fade.cb;
        fade.cb = null;
        f();
      }
    }
    if (!M) return;
    if (cdPortal > 0) cdPortal -= dt;
    var mx = 0,
      my = 0;
    if (!bloqueado) {
      if (teclas.ArrowLeft || teclas.KeyA) mx -= 1;
      if (teclas.ArrowRight || teclas.KeyD) mx += 1;
      if (teclas.ArrowUp || teclas.KeyW) my -= 1;
      if (teclas.ArrowDown || teclas.KeyS) my += 1;
      if (tacX || tacY) { mx = tacX; my = tacY; }
    }
    /* mando: palanca izquierda o cruceta; A = hablar, Start = pausa */
    try {
      var gps = navigator.getGamepads ? navigator.getGamepads() : [], gp = null;
      for (var gi = 0; gi < gps.length; gi++) if (gps[gi]) { gp = gps[gi]; break; }
      if (gp && !bloqueado) {
        var ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
        if (gp.buttons[14] && gp.buttons[14].pressed) ax = -1;
        if (gp.buttons[15] && gp.buttons[15].pressed) ax = 1;
        if (gp.buttons[12] && gp.buttons[12].pressed) ay = -1;
        if (gp.buttons[13] && gp.buttons[13].pressed) ay = 1;
        if (Math.abs(ax) > 0.35) mx += ax > 0 ? 1 : -1;
        if (Math.abs(ay) > 0.35) my += ay > 0 ? 1 : -1;
        mx = Math.max(-1, Math.min(1, mx)); my = Math.max(-1, Math.min(1, my));
        padCorre = !!(gp.buttons[2] && gp.buttons[2].pressed);
      }
      if (gp) {
        var a0 = !!(gp.buttons[0] && gp.buttons[0].pressed), st = !!(gp.buttons[9] && gp.buttons[9].pressed);
        if (a0 && !padA && !bloqueado && cerca && cb.interactuar) cb.interactuar(cerca);
        if (st && !padS) cb.escape && cb.escape();
        padA = a0; padS = st;
      }
    } catch (ge) {}
    heroe.anda = mx !== 0 || my !== 0;
    if (heroe.anda) {
      var l = Math.sqrt(mx * mx + my * my),
        v = (teclas.ShiftLeft || teclas.ShiftRight || padCorre || tacCorre ? 6.8 : 4.6) * dt;
      var nx = heroe.x + (mx / l) * v,
        ny = heroe.y + (my / l) * v;
      if (libre(nx, heroe.y)) heroe.x = nx;
      if (libre(heroe.x, ny)) heroe.y = ny;
      var dh = mx < 0 ? 'izq' : 'der', dv = my < 0 ? 'arriba' : 'abajo';
      if (!my) heroe.dir = dh;
      else if (!mx) heroe.dir = dv;
      else if (heroe.dir !== dh && heroe.dir !== dv) heroe.dir = dv; /* en diagonal se mantiene la dirección que ya llevaba */
      var antes = Math.floor(heroe.t * 8);
      heroe.t += dt * (teclas.ShiftLeft || teclas.ShiftRight ? 1.4 : 1);
      if (Math.floor(heroe.t * 8) !== antes && Math.floor(heroe.t * 8) % 2 === 0) {
        Audio2.sfx('paso');
        if (Math.random() < 0.6) parts.push({ x: heroe.x * T, y: heroe.y * T, vx: (Math.random() - 0.5) * 8, vy: -Math.random() * 6, v: 0.4, c: 'rgba(255,255,255,.45)', r: 1 });
      }
    } else heroe.t = 0;
    if (pet.tipo) {
      var pdx = heroe.x - pet.x, pdy = heroe.y - pet.y, pd = Math.sqrt(pdx * pdx + pdy * pdy);
      if (pd > 1.3) { var pv = Math.min(pd - 1.1, (pd > 4 ? 9 : 5.2) * dt); var px2 = pet.x + pdx / pd * pv, py2 = pet.y + pdy / pd * pv; if (libre(px2, pet.y)) pet.x = px2; if (libre(pet.x, py2)) pet.y = py2; pet.t += dt; if (pd > 8) { pet.x = heroe.x - 0.8; pet.y = heroe.y; } }
      else pet.t += dt * 0.3;
    }
    heroe.x = Math.max(0.5, Math.min(M.w - 0.5, heroe.x));
    heroe.y = Math.max(0.6, Math.min(M.h - 0.3, heroe.y));

    /* los personajes se pasean cerca de su sitio (se paran si les hablas o hay un panel abierto) */
    M.npcs.forEach(function (n) {
      if (n.px === undefined) { n.px = n.x; n.py = n.y; n.espera = 1 + Math.random() * 3; n.paso = 0; }
      var dh = Math.hypot(heroe.x - (n.px + 0.5), heroe.y - (n.py + 0.7));
      if (bloqueado || dh < 2.2) { n.anda = false; return; }
      if (n.meta) {
        var ddx = n.meta.x - n.px, ddy = n.meta.y - n.py, dd = Math.hypot(ddx, ddy);
        if (dd < 0.08) { n.meta = null; n.anda = false; n.espera = 1.5 + Math.random() * 4; return; }
        var vv = 0.9 * dt, nx2 = n.px + ddx / dd * vv, ny2 = n.py + ddy / dd * vv;
        var bx2 = celdaBloq(Math.floor(nx2 + 0.5), Math.floor(n.py + 0.7)), by2 = celdaBloq(Math.floor(n.px + 0.5), Math.floor(ny2 + 0.7));
        var cerH = Math.hypot(heroe.x - (nx2 + 0.5), heroe.y - (ny2 + 0.7)) < 0.9;
        if (cerH || (bx2 && by2) || celdaBloq(Math.floor(nx2 + 0.5), Math.floor(ny2 + 0.7))) { n.meta = null; n.anda = false; n.espera = 1; return; }
        n.px = nx2; n.py = ny2; n.anda = true; n.paso += dt;
        n.mira = Math.abs(ddx) > Math.abs(ddy) ? (ddx < 0 ? 'izq' : 'der') : ddy < 0 ? 'arriba' : 'abajo';
      } else {
        n.anda = false; n.espera -= dt;
        if (n.espera <= 0) {
          var ax = n.x + Math.round((Math.random() * 2 - 1) * 2), ay = n.y + Math.round((Math.random() * 2 - 1) * 1.5);
          if (!celdaBloq(ax, ay) && !celdaBloq(ax, ay + 1) && (ax !== Math.floor(heroe.x) || ay !== Math.floor(heroe.y))) n.meta = { x: ax, y: ay };
          else n.espera = 1;
        }
      }
    });

    /* qué tengo cerca */
    cerca = null;
    var mejor = 3;
    M.npcs.forEach(function (n) {
      var dx = heroe.x - ((n.px === undefined ? n.x : n.px) + 0.5),
        dy = heroe.y - ((n.py === undefined ? n.y : n.py) + 0.7),
        d2 = Math.sqrt(dx * dx + dy * dy);
      if (!n.anda) n.mira = d2 < 3.2 ? (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'der' : 'izq') : dy > 0 ? 'abajo' : 'arriba') : 'abajo';
      if (d2 < (n.alcance || 1.7) && d2 < mejor) {
        mejor = d2;
        cerca = { tipo: 'npc', ref: n };
      }
    });
    (M.cofres || []).forEach(function (cf) {
      var cd = Math.sqrt(Math.pow(heroe.x - (cf.x + 0.5), 2) + Math.pow(heroe.y - (cf.y + 0.5), 2));
      if (cd < 1.6 && cd < mejor) { mejor = cd; cerca = { tipo: 'cofre', ref: cf }; }
    });
    if (M.jefe && !M.jefe.vencido) {
      var jd = Math.sqrt(Math.pow(heroe.x - (M.jefe.x + 0.5), 2) + Math.pow(heroe.y - (M.jefe.y + 0.8), 2));
      if (jd < 3.2 && jd < (cerca ? mejor + 1.2 : 2.9)) cerca = { tipo: 'jefe', ref: M.jefe };
    }
    M.portales.forEach(function (p) {
      var d3 = Math.sqrt(Math.pow(heroe.x - (p.x + 1), 2) + Math.pow(heroe.y - (p.y + 1.4), 2));
      if (d3 < 1.0 && cdPortal <= 0 && !bloqueado) {
        if (portalAbierto(p)) {
          cdPortal = 1;
          cb.portal && cb.portal(p);
        } else {
          cdPortal = 1.5;
          cb.portalCerrado && cb.portalCerrado(p);
        }
      }
    });
    cb.cerca && cb.cerca(cerca);

    /* partículas */
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.v -= dt;
      if (p.v <= 0) {
        parts.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.g === undefined ? 14 : p.g) * dt;
    }
    ambiente(dt);
    centrarCamara(false);
  }

  function ambiente(dt) {
    if (!M || parts.length > 120) return;
    var b = M.bioma;
    if (Math.random() > dt * 6) return;
    var px = cam.x + Math.random() * VW,
      py = cam.y + Math.random() * VH;
    if (b === 'montana') parts.push({ x: px, y: cam.y - 4, vx: -6, vy: 14 + Math.random() * 10, v: 4, c: '#fff', r: 1, g: 0 });
    else if (b === 'bosque' || b === 'cueva' || b === 'fortaleza' || b === 'torre') parts.push({ x: px, y: py, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, v: 2.5, c: b === 'fortaleza' ? '#19e6ff' : b === 'cueva' ? '#69db7c' : '#fff3a0', r: 1, g: 0, luz: true });
    else if (b === 'valle' || b === 'villa' || b === 'rio') parts.push({ x: cam.x - 4, y: py, vx: 12 + Math.random() * 6, vy: 3 + Math.random() * 3, v: 6, c: b === 'villa' ? '#ffd0e0' : '#ffffffaa', r: 1, g: 0 });
  }

  function dibujarSprite(img, sx, sy, sw, sh, dx, dy) {
    cx.drawImage(img, sx, sy, sw, sh, Math.round(dx), Math.round(dy), sw, sh);
  }

  /* texturas reutilizables: un degradado se crea una sola vez y luego se estira (mucho más barato que crear uno por luz y fotograma) */
  var glowTex = {}, vigTex = null;
  function brillo(rgb) {
    if (glowTex[rgb]) return glowTex[rgb];
    var c = Sprites.lienzo(64, 64), x = c.getContext('2d'), g2 = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g2.addColorStop(0, 'rgba(' + rgb + ',1)'); g2.addColorStop(1, 'rgba(' + rgb + ',0)');
    x.fillStyle = g2; x.fillRect(0, 0, 64, 64);
    return (glowTex[rgb] = c);
  }
  function vineta() {
    if (vigTex) return vigTex;
    var c = Sprites.lienzo(160, 90), x = c.getContext('2d'), g2 = x.createRadialGradient(80, 45, 90 * 0.45, 80, 45, 160 * 0.75);
    g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.45)');
    x.fillStyle = g2; x.fillRect(0, 0, 160, 90);
    return (vigTex = c);
  }

  /* árbol de Navidad: las bolas de luz parpadean */
  function lucesArbol(ox, oy) {
    cx.save(); cx.globalCompositeOperation = 'lighter';
    Sprites.lucesNav.forEach(function (l, i) {
      var a = Math.max(0, Math.sin(reloj * 3 + i * 1.9));
      if (a < 0.15) return;
      cx.globalAlpha = a * 0.85;
      cx.drawImage(brillo(l[3]), ox + l[0] - 4, oy + l[1] - 4, 10, 10);
    });
    cx.restore();
  }
  /* nieve que cae en Villa Main (solo en Navidad): copos calculados con el reloj, sin estado */
  function nieve() {
    if (!M || M.bioma !== 'villa' || !window.Navidad || !Navidad.activa()) return;
    var W = cv.width, H = cv.height, k = Math.max(1, Math.round(S * 0.8));
    cx.fillStyle = '#ffffff';
    for (var i = 0; i < 130; i++) {
      var capa = i % 3, vel = 18 + capa * 14 + (i % 7) * 2, tam = k * (capa === 2 ? 2 : 1);
      var x = ((i * 0.6180339) % 1) * W + Math.sin(reloj * (0.6 + capa * 0.3) + i) * 18 * S / 3 + reloj * (6 + capa * 3) * S / 3;
      var y = ((i * 0.3819660) % 1) * H + reloj * vel * S / 3;
      x = ((x % W) + W) % W; y = ((y % H) + H) % H;
      cx.globalAlpha = capa === 0 ? 0.55 : capa === 1 ? 0.75 : 0.95;
      cx.fillRect(Math.round(x), Math.round(y), tam, tam);
    }
    cx.globalAlpha = 1;
  }

  function dibujar() {
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.fillStyle = M ? Sprites.BIOMAS[M.bioma].g[1] : '#000';
    cx.fillRect(0, 0, cv.width, cv.height);
    if (!M) return;
    cx.setTransform(S, 0, 0, S, 0, 0);
    cx.imageSmoothingEnabled = false;
    var ox = Math.round(cam.x * S) / S,
      oy = Math.round(cam.y * S) / S;
    cx.translate(-ox, -oy);
    var bx = Math.max(0, Math.floor(ox)), by = Math.max(0, Math.floor(oy)),
      bw = Math.min(M.w * T - bx, Math.ceil(cv.width / S) + 2), bh = Math.min(M.h * T - by, Math.ceil(cv.height / S) + 2);
    if (bw > 0 && bh > 0) cx.drawImage(cap[Math.floor(reloj * 2) % 2], bx, by, bw, bh, bx, by, bw, bh);

    var lista = [];
    var x0 = Math.max(0, Math.floor(cam.x / T) - 2),
      x1 = Math.min(M.w - 1, Math.ceil((cam.x + VW) / T) + 2),
      y0 = Math.max(0, Math.floor(cam.y / T) - 3),
      y1 = Math.min(M.h - 1, Math.ceil((cam.y + VH) / T) + 3);
    for (var j = y0; j <= y1; j++)
      for (var i = x0; i <= x1; i++) {
        var o = M.obj[j * M.w + i];
        if (o) lista.push({ y: (j + 1) * T, o: o, i: i, j: j, k: 'obj' });
      }
    M.deco.forEach(function (d) {
      var h = d.alto || 1;
      if (d.x > x1 + 4 || d.x + 4 < x0 || d.y > y1 + 4 || d.y + 4 < y0) return;
      lista.push({ y: (d.sy !== undefined ? d.sy : d.y + h) * T - (d.tipo === 'arbusto' ? 0 : 1), d: d, k: 'deco' });
    });
    M.portales.forEach(function (p) {
      lista.push({ y: (p.y + 2) * T, p: p, k: 'portal' });
    });
    M.npcs.forEach(function (n) {
      lista.push({ y: ((n.py === undefined ? n.y : n.py) + 0.7) * T, n: n, k: 'npc' });
    });
    if (M.jefe) lista.push({ y: (M.jefe.y + 0.8) * T, j: M.jefe, k: 'jefe' });
    if (pet.tipo) lista.push({ y: pet.y * T, k: 'mascota' });
    lista.push({ y: heroe.y * T, k: 'heroe' });
    lista.sort(function (a, b) {
      return a.y - b.y;
    });

    lista.forEach(function (e) {
      if (e.k === 'obj') {
        var spr = e.o._s || (e.o._s = Sprites.objeto(M.bioma, e.o.tipo, e.o.v));
        cx.drawImage(spr, Math.round(e.i * T + T / 2 - spr.width / 2), e.j * T + T - spr.height);
        if (e.o.tipo === 'arbolnav') lucesArbol(Math.round(e.i * T + T / 2 - spr.width / 2), e.j * T + T - spr.height);
      } else if (e.k === 'deco') {
        var d = e.d,
          s2 = d._s || (d._s = Sprites.objeto(M.bioma, d.tipo, d.v));
        cx.drawImage(s2, d.x * T + (d.dx || 0), d.y * T + (d.dy || 0));
        if (d.tipo === 'fuente') fuenteAnimada(d.x * T, d.y * T);
      } else if (e.k === 'portal') {
        var p = e.p,
          ab = portalAbierto(p),
          sp = p.destino === 'practica' ? Sprites.portalPractica(fasePractica()) : Sprites.objeto(M.bioma, 'portal', 0);
        cx.globalAlpha = ab ? 1 : 0.55;
        cx.drawImage(sp, p.x * T, p.y * T - 4);
        cx.globalAlpha = 1;
        if (ab) {
          var pul = 0.35 + 0.25 * Math.sin(reloj * 4 + p.x);
          if (p.destino === 'practica') {
            var fp = fasePractica(), cpp = Sprites.fasesCol[Math.min(8, fp)];
            cx.globalAlpha = pul; Sprites.disco(cx, cpp, p.x * T + 16, p.y * T + 14, 6, 8); cx.globalAlpha = 1;
            for (var q = 0; q < Math.min(8, 1 + fp); q++) { var an = reloj * 1.6 + q * 2.4; cx.globalAlpha = 0.8; Sprites.disco(cx, '#fff', p.x * T + 16 + Math.cos(an) * (7 + q % 3), p.y * T + 14 + Math.sin(an) * (9 + q % 2), 1, 1); }
            cx.globalAlpha = 1;
          } else Sprites.disco(cx, 'rgba(200,170,255,' + pul + ')', p.x * T + 16, p.y * T + 14, 5, 7);
        } else cx.drawImage(Sprites.marca('bloq'), p.x * T + 10, p.y * T + 8);
      } else if (e.k === 'npc') {
        var n = e.n,
          hoja = Sprites.personaje(n.aspecto),
          fila = { abajo: 0, izq: 1, der: 2, arriba: 3 }[n.mira || 'abajo'],
          bob = !n.anda && Math.sin(reloj * 2 + n.x) > 0.7 ? 1 : 0,
          nxp = n.px === undefined ? n.x : n.px, nyp = n.py === undefined ? n.y : n.py,
          nfr = n.anda ? [0, 1, 0, 3][Math.floor(n.paso * 6) % 4] : 0;
        dibujarSprite(hoja, nfr * 16, fila * 32, 16, 32, nxp * T + 0.5 * T - 8, (nyp + 0.7) * T - 29 - bob);
        var m = n.tipo === 'quest' ? estadoNPC(n) : n.tipo === 'guia' ? 'nueva' : null;
        if (m) cx.drawImage(Sprites.marca(m), Math.round(nxp * T + T / 2 - 6), Math.round((nyp + 0.7) * T - 38 - Math.abs(Math.sin(reloj * 3)) * 2));
      } else if (e.k === 'mascota') {
        cx.drawImage(Sprites.mascota(pet.tipo), Math.round(pet.x * T - 8), Math.round(pet.y * T - 12 - Math.abs(Math.sin(pet.t * 9)) * 2));
      } else if (e.k === 'jefe') {
        var jf = e.j.region.jefe,
          spj = Sprites.jefe({ color: jf.color, ojos: jf.ojos, ojoColor: jf.ojoColor, cuernos: jf.cuernos, alas: jf.alas, circuitos: jf.circuitos });
        cx.drawImage(spj, Math.round((e.j.x + 0.5) * T - 24), Math.round((e.j.y + 0.8) * T - 43 + Math.sin(reloj * 2) * 1.5));
      } else {
        var fila2 = { abajo: 0, izq: 1, der: 2, arriba: 3 }[heroe.dir],
          fr = heroe.anda ? [0, 1, 0, 3][Math.floor(heroe.t * 8) % 4] : 0;
        if (heroe.hoja) cx.drawImage(heroe.hoja, fr * 16, fila2 * 32, 16, 32, Math.round((heroe.x * T - 8) * S) / S, Math.round((heroe.y * T - 29) * S) / S, 16, 32);
      }
    });

    /* partículas */
    parts.forEach(function (p) {
      cx.globalAlpha = Math.max(0, Math.min(1, p.v * (p.luz ? 0.8 : 2)));
      cx.fillStyle = p.c;
      cx.fillRect(Math.round(p.x), Math.round(p.y), p.r, p.r);
      if (p.luz) {
        cx.globalAlpha *= 0.25;
        cx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, p.r + 2, p.r + 2);
      }
    });
    cx.globalAlpha = 1;

    /* etiquetas de portales de la villa */
    if (M.villa) {
      cx.setTransform(1, 0, 0, 1, 0, 0);
      cx.textAlign = 'center';
      cx.font = '700 ' + Math.round(S * 4.4) + 'px Fredoka, sans-serif';
      M.portales.forEach(function (p) {
        var r = p.destino === 'practica' ? { nombre: 'Práctica' } : Mundos.REGIONES[p.region],
          sx = (p.x * T + 16 - ox) * S,
          sy = (p.y * T + 46 - oy) * S;
        var ab = portalAbierto(p),
          txt = p.destino === 'practica' ? '✨ ' + r.nombre : p.region + '. ' + r.nombre;
        cx.fillStyle = 'rgba(10,8,24,.7)';
        var w = cx.measureText(txt).width + S * 6;
        cx.fillRect(sx - w / 2, sy - S * 5, w, S * 7);
        cx.fillStyle = ab ? '#fff' : '#8c88a6';
        cx.fillText(txt, sx, sy);
      });
    }

    /* ambiente: viñeta y tinte */
    cx.setTransform(1, 0, 0, 1, 0, 0);
    var tint = { cueva: 'rgba(10,0,30,.32)', fortaleza: 'rgba(20,0,50,.25)', bosque: 'rgba(0,25,10,.15)', torre: 'rgba(10,10,50,.15)' }[M.bioma];
    if (tint) {
      cx.fillStyle = tint;
      cx.fillRect(0, 0, cv.width, cv.height);
    }
    var ciclo = cicloDia();
    if (ciclo.a > 0 && M.bioma !== 'cueva') {
      cx.fillStyle = ciclo.c.replace('A', ciclo.a);
      cx.fillRect(0, 0, cv.width, cv.height);
      if (ciclo.noche > 0.25) {
        cx.globalCompositeOperation = 'lighter';
        var luz = function (wx, wy) {
          var sx = (wx - ox) * S, sy = (wy - oy) * S, rr = S * 30;
          if (sx < -rr || sy < -rr || sx > cv.width + rr || sy > cv.height + rr) return;
          cx.globalAlpha = 0.55 * ciclo.noche;
          cx.drawImage(brillo('255,200,90'), sx - rr, sy - rr, rr * 2, rr * 2);
        };
        var lx0 = Math.max(0, Math.floor(ox / T) - 3), lx1 = Math.min(M.w - 1, Math.ceil((ox + VW) / T) + 3), ly0 = Math.max(0, Math.floor(oy / T) - 3), ly1 = Math.min(M.h - 1, Math.ceil((oy + VH) / T) + 3);
        for (var ly = ly0; ly <= ly1; ly++) for (var lx = lx0; lx <= lx1; lx++) { var lo = M.obj[ly * M.w + lx]; if (lo && lo.tipo === 'farola') luz(lx * T + T / 2, ly * T + 2); }
        M.deco.forEach(function (d) { if (d.tipo === 'farola') luz(d.x * T + T / 2, d.y * T + 2); });
        luz(heroe.x * T, heroe.y * T - 8);
        cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
      }
    }
    nieve();
    cx.imageSmoothingEnabled = true;
    cx.drawImage(vineta(), 0, 0, cv.width, cv.height);
    cx.imageSmoothingEnabled = false;
    if (fade.a > 0) {
      cx.fillStyle = 'rgba(8,6,20,' + fade.a + ')';
      cx.fillRect(0, 0, cv.width, cv.height);
    }
  }

  /* ciclo día/noche: por defecto sigue la hora real del jugador */
  function cicloDia() {
    var m = (Estado.get().ajustes || {}).diaNoche || 'auto', h = new Date().getHours() + new Date().getMinutes() / 60;
    if (m === 'dia') return { a: 0, noche: 0, c: '' };
    if (m === 'noche') h = 23;
    var n = h >= 21 || h < 5.5 ? 1 : h >= 19 ? (h - 19) / 2 : h < 7.5 ? 1 - (h - 5.5) / 2 : 0;
    if (n <= 0) return { a: 0, noche: 0, c: '' };
    var atardecer = (h >= 18 && h < 21) || (h >= 5.5 && h < 8);
    return { a: Math.round(n * 38) / 100, noche: n, c: n > 0.5 || !atardecer ? 'rgba(10,15,60,A)' : 'rgba(80,30,50,A)' };
  }
  var elPanel = null;
  function panelAbierto() { if (elPanel === null) elPanel = document.getElementById('panel') || false; return !!elPanel && !elPanel.classList.contains('oculto') && !pideVista; }
  var pideVista = false;
  function bucle(t) {
    var dt = Math.min(0.033, (t - ultimo) / 1000 || 0);
    ultimo = t;
    actualizar(dt);
    /* con un panel abierto (lección, reto, tienda...) el mapa de detrás no se vuelve a dibujar: ahorra batería y fotogramas */
    if (!panelAbierto()) dibujar();
    requestAnimationFrame(bucle);
  }

  function init(canvas) {
    cv = canvas;
    cx = cv.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', function (e) {
      if (/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) return;
      teclas[e.code] = true;
      if (/^Arrow/.test(e.key) || e.key === ' ') e.preventDefault();
      if ((e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') && !e.repeat && !bloqueado && cerca && cb.interactuar) {
        e.preventDefault();
        cb.interactuar(cerca);
      }
      if (e.key === 'Escape' && !e.repeat) cb.escape && cb.escape();
    });
    window.addEventListener('keyup', function (e) {
      teclas[e.code] = false;
    });
    window.addEventListener('blur', function () {
      teclas = {};
    });
    requestAnimationFrame(bucle);
  }

  function transicion(fn) {
    bloqueado = true;
    fade.objetivo = 1;
    fade.cb = function () {
      fn();
      fade.objetivo = 0;
      fade.cb = function () {
        bloqueado = false;
      };
    };
  }
  function chispas(x, y, color, n) {
    for (var i = 0; i < (n || 24); i++) parts.push({ x: x * T, y: y * T - 10, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 50 - 10, v: 0.9, c: color || '#ffd43b', r: 2 });
  }

  /* para pruebas: dibuja el mapa entero en una imagen (escala 2) */
  function vistaMapa() {
    var g = [cv.width, cv.height, S, VW, VH, cam.x, cam.y, fade.a];
    cv.width = M.w * T * 2; cv.height = M.h * T * 2; S = 2; VW = M.w * T; VH = M.h * T; cam.x = 0; cam.y = 0; fade.a = 0;
    cx.imageSmoothingEnabled = false; pideVista = true; dibujar(); pideVista = false;
    var url = cv.toDataURL('image/png');
    cv.width = g[0]; cv.height = g[1]; S = g[2]; VW = g[3]; VH = g[4]; cam.x = g[5]; cam.y = g[6]; fade.a = g[7];
    return url;
  }

  root.Motor = {
    vistaMapa: vistaMapa,
    init: init,
    cargar: cargar,
    ponerAspecto: ponerAspecto,
    ponerMascota: function (t) { pet.tipo = t || ''; pet.x = heroe.x - 0.8; pet.y = heroe.y; },
    transicion: transicion,
    chispas: chispas,
    heroe: heroe,
    mapa: function () { return M; },
    bloquear: function (b) { bloqueado = !!b; if (b) teclas = {}; },
    estaBloqueado: function () { return bloqueado; },
    tactil: function (x, y, corre) { tacX = x; tacY = y; tacCorre = !!corre; },
    accion: function () { if (!bloqueado && cerca && cb.interactuar) cb.interactuar(cerca); },
    cofre: function (cf, abierto) { if (!M) return; var i = cf.y * M.w + cf.x; if (M.obj[i]) { M.obj[i].tipo = abierto ? 'cofre_a' : 'cofre'; } },
    cofres: function () { return M ? (M.cofres || []) : []; },
    hayCerca: function () { return !!cerca && !bloqueado; },
    on: function (nombre, f) { cb[nombre] = f; },
    marcaNPC: function (f) { estadoNPC = f; },
    portalAbierto: function (f) { portalAbierto = f; },
    fasePractica: function (f) { fasePractica = f; },
    fadeIn: function () { fade.a = 1; fade.objetivo = 0; fade.cb = function () { bloqueado = false; }; }
  };
})(window);
