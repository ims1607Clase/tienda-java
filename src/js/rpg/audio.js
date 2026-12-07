/* ============================================================
   AUDIO: música y efectos generados con WebAudio (sin archivos)
   ============================================================ */
(function (root) {
  'use strict';
  var ctx = null, gM = null, gS = null, timer = null, paso = 0, tema = null, pedido = null;
  /* Cada pista es una pequeña composición original: acordes por compás, melodía de 4 compases, bajo y batería. */
  var ACORDE = { M: [0, 4, 7], m: [0, 3, 7], d: [0, 3, 6], s: [0, 5, 7], q: [0, 7, 12] };
  var MAYOR = [0, 2, 4, 5, 7, 9, 11], MENOR = [0, 2, 3, 5, 7, 8, 10], PENTA = [0, 2, 4, 7, 9], FRIGIO = [0, 1, 3, 5, 7, 8, 10], DORICO = [0, 2, 3, 5, 7, 9, 10];
  var TEMAS = {
    villa: { raiz: 196, esc: MAYOR, paso: 0.30, ac: [[0, 'M'], [9, 'm'], [5, 'M'], [7, 'M']], mel: [4, -1, 2, 4, 7, -1, 4, 2, 5, -1, 4, 2, 0, -1, 1, 2, 4, -1, 7, 9, 7, -1, 4, 2, 1, 2, 1, -1, 0, -1, -1, -1], lead: 'triangle', bajo: 'r.f.r.f.', bat: { k: 'x...x...', s: '........', h: '..x...x.' }, pad: 'sine', arp: 0 },
    valle: { raiz: 220, esc: PENTA, paso: 0.26, ac: [[0, 'M'], [7, 'M'], [9, 'm'], [5, 'M']], mel: [0, 2, 4, 2, 5, 4, 2, 0, 1, 3, 5, 3, 6, 5, 3, 1, 2, 4, 6, 4, 7, 6, 4, 2, 4, 3, 2, 1, 0, -1, -1, -1], lead: 'square', bajo: 'r...f...', bat: { k: 'x.......', s: '....x...', h: 'x.x.x.x.' }, pad: 'triangle', arp: 1 },
    bosque: { raiz: 164.8, esc: MENOR, paso: 0.42, ac: [[0, 'm'], [8, 'M'], [3, 'M'], [10, 'M']], mel: [-1, -1, 4, -1, 2, -1, -1, 0, -1, -1, 5, -1, 4, -1, -1, 2, -1, 7, -1, -1, 4, -1, 2, -1, 0, -1, -1, -1, -1, -1, -1, -1], lead: 'sine', bajo: 'r.......', bat: { k: 'x.......', s: '........', h: '.......x' }, pad: 'triangle', arp: 0 },
    ciudad: { raiz: 207.7, esc: MAYOR, paso: 0.23, ac: [[0, 'M'], [5, 'M'], [9, 'm'], [7, 'M']], mel: [4, 4, -1, 2, 4, 7, 4, -1, 5, 5, -1, 4, 5, 9, 7, -1, 4, 4, -1, 2, 4, 7, 9, 7, 5, 4, 2, 1, 0, -1, 2, -1], lead: 'square', bajo: 'rrfrrfor', bat: { k: 'x..x..x.', s: '....x...', h: 'x.x.x.xx' }, pad: 'sine', arp: 0 },
    torre: { raiz: 185, esc: DORICO, paso: 0.34, ac: [[0, 'm'], [5, 'M'], [10, 'M'], [3, 'M']], mel: [7, -1, -1, 9, 7, -1, 4, -1, 5, -1, -1, 7, 5, -1, 2, -1, 4, -1, 7, -1, 9, -1, 11, 9, 7, -1, -1, -1, 4, -1, -1, -1], lead: 'sine', bajo: 'r.r.f.r.', bat: { k: 'x.......', s: '....x...', h: '........' }, pad: 'triangle', arp: 2 },
    cueva: { raiz: 123.5, esc: FRIGIO, paso: 0.5, ac: [[0, 'd'], [1, 'm'], [0, 'd'], [6, 'm']], mel: [-1, -1, -1, -1, 3, -1, -1, -1, -1, -1, -1, 1, -1, -1, -1, -1, -1, -1, 5, -1, -1, -1, -1, -1, 3, -1, 2, -1, -1, -1, -1, -1], lead: 'triangle', bajo: 'r.......', bat: { k: 'x.......', s: '........', h: '........' }, pad: 'sawtooth', arp: 0 },
    rio: { raiz: 233, esc: MAYOR, paso: 0.2, ac: [[0, 'M'], [4, 'm'], [9, 'm'], [7, 'M']], mel: [0, 2, 4, 7, 4, 2, 0, 2, 2, 4, 7, 9, 7, 4, 2, 4, 4, 7, 9, 11, 9, 7, 4, 7, 7, 4, 2, 0, 2, -1, -1, -1], lead: 'sine', bajo: 'r...r...', bat: { k: 'x.......', s: '........', h: '..x...x.' }, pad: 'triangle', arp: 1 },
    montana: { raiz: 164.8, esc: MAYOR, paso: 0.33, ac: [[0, 'q'], [5, 'q'], [7, 'q'], [0, 'q']], mel: [7, -1, -1, 7, 9, -1, 7, -1, 11, -1, -1, 9, 7, -1, -1, -1, 7, -1, -1, 7, 9, -1, 11, -1, 12, -1, 11, -1, 9, -1, -1, -1], lead: 'sawtooth', bajo: 'r.r.r.r.', bat: { k: 'x...x...', s: '..x...x.', h: '........' }, pad: 'triangle', arp: 0 },
    fortaleza: { raiz: 130.8, esc: MENOR, paso: 0.22, ac: [[0, 'm'], [0, 'm'], [8, 'M'], [7, 'M']], mel: [4, -1, 4, 5, 4, -1, 2, -1, 4, -1, 4, 7, 5, -1, 4, -1, 5, -1, 5, 7, 5, -1, 4, -1, 2, 3, 2, 1, 0, -1, -1, -1], lead: 'square', bajo: 'rrrorrfo', bat: { k: 'x.x.x.x.', s: '....x..x', h: 'xxxxxxxx' }, pad: 'sawtooth', arp: 0 },
    jefe: { raiz: 110, esc: FRIGIO, paso: 0.16, ac: [[0, 'm'], [1, 'M'], [0, 'm'], [6, 'd']], mel: [7, 7, 8, 7, 4, -1, 3, -1, 7, 7, 8, 7, 9, 8, 7, -1, 4, 4, 5, 4, 1, -1, 0, -1, 3, 4, 5, 6, 7, 8, 9, 10], lead: 'sawtooth', bajo: 'rrrrrrrr', bat: { k: 'x.x.x.xx', s: '..x...x.', h: 'xxxxxxxx' }, pad: 'square', arp: 0 },
    menu: { raiz: 196, esc: MAYOR, paso: 0.32, ac: [[0, 'M'], [7, 'M'], [9, 'm'], [4, 'm'], [5, 'M'], [0, 'M'], [5, 'M'], [7, 's']], mel: [7, -1, 4, 7, 9, -1, 7, -1, 11, -1, 9, 7, 12, -1, -1, -1, 9, -1, 7, 4, 5, -1, 7, 9, 7, -1, 4, 2, 0, -1, -1, -1], lead: 'triangle', bajo: 'r.f.r.f.', bat: { k: 'x...x...', s: '........', h: '..x...x.' }, pad: 'sine', arp: 1 }
  };
  var ruido = null;
  var PISTAS = [['auto', '🎼 Automática (según la región)'], ['villa', 'Villa Main'], ['valle', 'Valle'], ['bosque', 'Bosque'], ['ciudad', 'Ciudad'], ['torre', 'Torre'], ['cueva', 'Cuevas'], ['rio', 'Río'], ['montana', 'Montañas'], ['fortaleza', 'Fortaleza'], ['menu', 'Menú'], ['jefe', 'Jefe final'], ['ninguna', '🔇 Sin música']];
  function init() {
    if (ctx) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      gM = ctx.createGain(); gS = ctx.createGain();
      gM.connect(ctx.destination); gS.connect(ctx.destination);
      ajustar();
    } catch (e) { ctx = null; }
  }
  function ajustar() {
    if (!ctx) return;
    var a = Estado.get().ajustes;
    var k = a.silencio ? 0 : (a.general === undefined ? 1 : a.general);
    gM.gain.value = a.musica * 0.22 * k;
    gS.gain.value = a.sonido * 0.5 * k;
  }
  function nota(f, t, d, tipo, vol, dest) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + d + 0.05);
  }
  /* qué pista suena de verdad: la de la región, o la que el jugador haya elegido en Ajustes */
  function efectiva(nombre) {
    var p = Estado.get().ajustes.pista;
    if (p === 'ninguna') return null;
    if (p && p !== 'auto' && nombre !== 'jefe') return p;
    return nombre;
  }
  function golpe(t, tipo) {
    if (!ruido) { ruido = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); var d = ruido.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (tipo === 'k') {
      var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.connect(g); g.connect(gM); o.start(t); o.stop(t + 0.18);
    } else {
      var n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g2 = ctx.createGain(); n.buffer = ruido;
      f.type = tipo === 's' ? 'bandpass' : 'highpass'; f.frequency.value = tipo === 's' ? 1800 : 7000;
      g2.gain.setValueAtTime(tipo === 's' ? 0.5 : 0.18, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + (tipo === 's' ? 0.12 : 0.04));
      n.connect(f); f.connect(g2); g2.connect(gM); n.start(t); n.stop(t + 0.15);
    }
  }
  function grado(esc, g) { return esc[((g % esc.length) + esc.length) % esc.length] + 12 * Math.floor(g / esc.length); }
  function paso8(T, p, t) {
    var compas = Math.floor(p / 8) % T.ac.length, k = p % 8, ac = T.ac[compas], tri = ACORDE[ac[1]], raiz = T.raiz * Math.pow(2, ac[0] / 12), dur = T.paso;
    var mel = T.mel[p % T.mel.length];
    if (mel >= 0) nota(T.raiz * 2 * Math.pow(2, grado(T.esc, mel) / 12), t, dur * 1.7, T.lead, 0.5, gM);
    /* variación: cada 4 vueltas la melodía suena una octava arriba en el compás final */
    var b = T.bajo.charAt(k);
    if (b !== '.') nota(raiz / 2 * (b === 'f' ? 1.5 : b === 'o' ? 2 : 1), t, dur * 1.5, T.pad === 'square' ? 'square' : 'triangle', 0.55, gM);
    if (k === 0) tri.forEach(function (iv) { nota(raiz * Math.pow(2, iv / 12), t, dur * 8.2, T.pad, 0.16, gM); });
    if (T.arp) { var a = tri[(k * (T.arp === 2 ? 3 : 1)) % 3]; nota(raiz * 2 * Math.pow(2, a / 12), t + dur * 0.5, dur * 0.7, 'triangle', 0.14, gM); }
    ['k', 's', 'h'].forEach(function (x) { if (T.bat[x].charAt(k) === 'x') golpe(t, x); });
  }
  var sig = 0, pidx = 0, temaAct = null;
  /* sonido ambiente muy suave según la región: pájaros, gotas, viento, agua */
  function ambiente(t) {
    if (Estado.get().ajustes.ambiente === false || tema === 'jefe' || tema === 'menu') return;
    var r = Math.random();
    if ((tema === 'villa' || tema === 'valle' || tema === 'bosque') && r < 0.07) { var f = 2200 + Math.random() * 1500; nota(f, t, 0.07, 'sine', 0.08, gS); nota(f * 1.25, t + 0.09, 0.07, 'sine', 0.08, gS); }
    else if (tema === 'cueva' && r < 0.1) nota(900 + Math.random() * 300, t, 0.15, 'sine', 0.09, gS);
    else if (tema === 'rio' && r < 0.12) nota(400 + Math.random() * 300, t, 0.2, 'sine', 0.05, gS);
    else if ((tema === 'montana' || tema === 'torre') && r < 0.08) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(180, t); o.frequency.linearRampToValueAtTime(260, t + 1.2); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.6); g.gain.linearRampToValueAtTime(0.0001, t + 1.4); o.connect(g); g.connect(gS); o.start(t); o.stop(t + 1.5); }
    else if (tema === 'fortaleza' && r < 0.04) nota(70, t, 0.4, 'sawtooth', 0.06, gS);
  }
  function bucle() {
    if (!ctx || !temaAct) return;
    while (sig < ctx.currentTime + 0.3) { paso8(temaAct, pidx, sig); ambiente(sig); sig += temaAct.paso; pidx++; }
  }
  function musica(nombre) {
    pedido = nombre;
    init();
    if (!ctx) return;
    nombre = efectiva(nombre);
    if (!nombre) { parar(); return; }
    if (ctx.state === 'suspended') ctx.resume();
    if (tema === nombre) return;
    tema = nombre;
    clearInterval(timer);
    temaAct = TEMAS[nombre] || TEMAS.villa; pidx = 0; sig = ctx.currentTime + 0.08;
    bucle(); timer = setInterval(bucle, 60);
  }
  function parar() { clearInterval(timer); tema = null; temaAct = null; }
  function refrescar() { if (pedido) musica(pedido); }
  function probar(nombre) { init(); if (!ctx) return; if (ctx.state === 'suspended') ctx.resume(); var an = pedido; musica(nombre === 'auto' ? (pedido || 'villa') : nombre === 'ninguna' ? (pedido || 'villa') : nombre); pedido = an; }
  function sfx(n) {
    init();
    if (!ctx) return;
    var t = ctx.currentTime;
    var S = {
      paso: Estado.get().ajustes.ambiente === false ? null : ({ cueva: [[260, 0.03, 'square', 0.12]], torre: [[300, 0.03, 'square', 0.12]], fortaleza: [[240, 0.03, 'square', 0.12]], ciudad: [[210, 0.03, 'square', 0.12]], rio: [[110 + Math.floor(Math.random() * 30), 0.05, 'sine', 0.2]], montana: [[170, 0.05, 'sine', 0.2]] }[tema] || [[130 + Math.floor(Math.random() * 40), 0.04, 'triangle', 0.18]]), hablar: [[520, 0.05, 'square', 0.2], [620, 0.05, 'square', 0.2]], ok: [[523, 0.1, 'square', 0.5], [659, 0.1, 'square', 0.5], [784, 0.2, 'square', 0.5]],
      mal: [[220, 0.15, 'sawtooth', 0.5], [165, 0.25, 'sawtooth', 0.5]], moneda: [[988, 0.07, 'square', 0.4], [1319, 0.15, 'square', 0.4]], clic: [[700, 0.04, 'square', 0.25]],
      nivel: [[523, 0.12, 'triangle', 0.7], [659, 0.12, 'triangle', 0.7], [784, 0.12, 'triangle', 0.7], [1046, 0.35, 'triangle', 0.7]],
      compra: [[880, 0.06, 'square', 0.4], [1175, 0.06, 'square', 0.4], [1568, 0.15, 'square', 0.4]], rugido: [[90, 0.3, 'sawtooth', 0.7], [70, 0.4, 'sawtooth', 0.7]],
      golpe: [[120, 0.12, 'sawtooth', 0.7], [90, 0.2, 'square', 0.6]], portal: [[330, 0.15, 'sine', 0.6], [440, 0.15, 'sine', 0.6], [660, 0.3, 'sine', 0.6]],
      victoria: [[523, 0.15, 'square', 0.5], [523, 0.15, 'square', 0.5], [523, 0.15, 'square', 0.5], [784, 0.4, 'square', 0.5], [659, 0.15, 'square', 0.5], [784, 0.5, 'square', 0.5]]
    }[n];
    if (!S) return;
    var d = 0;
    S.forEach(function (x) { nota(x[0], t + d, x[1] * 1.4, x[2], x[3], gS); d += x[1]; });
  }
  root.Audio2 = { init: init, musica: musica, parar: parar, sfx: sfx, ajustar: ajustar, refrescar: refrescar, probar: probar, PISTAS: PISTAS };
})(window);
