/* ============================================================
   AUDIO: música y efectos generados con WebAudio (sin archivos)
   ============================================================ */
(function (root) {
  'use strict';
  var ctx = null, gM = null, gS = null, timer = null, paso = 0, tema = null, pedido = null;
  var ESCALAS = {
    villa: [0, 2, 4, 7, 9, 12, 9, 7], valle: [0, 4, 7, 9, 12, 9, 7, 4], bosque: [0, 3, 5, 7, 10, 7, 5, 3], ciudad: [0, 2, 5, 7, 9, 7, 5, 2],
    torre: [0, 3, 7, 10, 12, 10, 7, 3], cueva: [0, 3, 5, 6, 7, 5, 3, 0], rio: [0, 2, 4, 7, 9, 7, 4, 2], montana: [0, 5, 7, 12, 7, 5, 2, 0],
    fortaleza: [0, 1, 5, 7, 8, 7, 5, 1], jefe: [0, 0, 3, 0, 5, 0, 3, 6], menu: [0, 4, 7, 11, 12, 11, 7, 4]
  };
  var TEMPO = { villa: 0.36, valle: 0.3, bosque: 0.4, ciudad: 0.28, torre: 0.38, cueva: 0.46, rio: 0.32, montana: 0.34, fortaleza: 0.26, jefe: 0.18, menu: 0.4 };
  var PISTAS = [['auto', '🎼 Automática (según la región)'], ['villa', 'Villa Main'], ['valle', 'Valle'], ['bosque', 'Bosque'], ['ciudad', 'Ciudad'], ['torre', 'Torre'], ['cueva', 'Cuevas'], ['rio', 'Río'], ['montana', 'Montañas'], ['fortaleza', 'Fortaleza'], ['menu', 'Menú'], ['jefe', 'Jefe final'], ['ninguna', '🔇 Sin música']];
  var BASE = { villa: 196, valle: 220, bosque: 174, ciudad: 207, torre: 185, cueva: 147, rio: 233, montana: 247, fortaleza: 131, jefe: 110, menu: 196 };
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
    var esc = ESCALAS[nombre] || ESCALAS.villa, base = BASE[nombre] || 196, tempo = TEMPO[nombre] || 0.34;
    paso = 0;
    function tocar() {
      var t = ctx.currentTime + 0.05, n = esc[paso % esc.length];
      nota(base * Math.pow(2, n / 12), t, tempo * 1.6, nombre === 'fortaleza' || nombre === 'jefe' ? 'square' : 'triangle', 0.5, gM);
      if (paso % 4 === 0) nota(base / 2 * Math.pow(2, esc[(paso >> 2) % esc.length] / 12), t, tempo * 3.5, 'sine', 0.7, gM);
      if (nombre === 'jefe' && paso % 2 === 0) nota(60, t, 0.1, 'square', 0.3, gM);
      if (nombre === 'jefe') nota(base * 2 * Math.pow(2, esc[(paso * 3) % esc.length] / 12), t + tempo / 2, tempo * 0.6, 'sawtooth', 0.18, gM);
      if (paso % 8 === 0 && nombre !== 'jefe') { [4, 7].forEach(function (iv) { nota(base * Math.pow(2, (n + iv) / 12), t, tempo * 7, 'sine', 0.22, gM); }); }
      if (paso % 2 === 1 && (nombre === 'ciudad' || nombre === 'fortaleza' || nombre === 'valle')) nota(base * 4 * Math.pow(2, esc[(paso * 5) % esc.length] / 12), t, tempo * 0.5, 'square', 0.12, gM);
      paso++;
    }
    tocar();
    timer = setInterval(tocar, tempo * 1000);
  }
  function parar() { clearInterval(timer); tema = null; }
  function refrescar() { if (pedido) musica(pedido); }
  function probar(nombre) { init(); if (!ctx) return; if (ctx.state === 'suspended') ctx.resume(); var an = pedido; musica(nombre === 'auto' ? (pedido || 'villa') : nombre === 'ninguna' ? (pedido || 'villa') : nombre); pedido = an; }
  function sfx(n) {
    init();
    if (!ctx) return;
    var t = ctx.currentTime;
    var S = {
      paso: [[180, 0.04, 'square', 0.15]], hablar: [[520, 0.05, 'square', 0.2], [620, 0.05, 'square', 0.2]], ok: [[523, 0.1, 'square', 0.5], [659, 0.1, 'square', 0.5], [784, 0.2, 'square', 0.5]],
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
