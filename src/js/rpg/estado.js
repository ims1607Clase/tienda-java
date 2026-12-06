/* ============================================================
   ESTADO Y PARTIDA GUARDADA (localStorage)
   ============================================================ */
(function (root) {
  'use strict';
  var CLAVE = 'javaquest-v1';
  var LOGROS = [
    { id: 'primero', nombre: 'Primer paso', desc: 'Supera tu primer reto de código.' },
    { id: 'cinco', nombre: 'Aprendiz', desc: 'Supera 5 misiones.' },
    { id: 'veinte', nombre: 'Programador', desc: 'Supera 20 misiones.' },
    { id: 'tres', nombre: 'Sin trampas', desc: 'Consigue 3 estrellas en una misión.' },
    { id: 'jefe1', nombre: 'Cazabugs', desc: 'Derrota a tu primer jefe.' },
    { id: 'jefe4', nombre: 'Exterminador', desc: 'Derrota a 4 jefes.' },
    { id: 'jefe8', nombre: 'Leyenda del Código', desc: 'Derrota a Nullus y salva el reino.' },
    { id: 'nivel5', nombre: 'Veterano', desc: 'Llega al nivel 5.' },
    { id: 'rico', nombre: 'Bolsillos llenos', desc: 'Reúne 200 monedas.' }
  ];
  var base = function () {
    return { v: 1, nombre: 'Aprendiz', aspecto: { ropa: '#4263eb', sombrero: 'mago', sombreroColor: '#5a3ec8', peinado: 'corto', pelo: '#4a3320', piel: '#ffd7ad', baston: true }, hechos: {}, jefes: {}, xp: 0, monedas: 0, logros: {}, tiempo: 0, ajustes: { musica: 0.5, sonido: 0.8 }, tutorial: false, region: 0, nuevo: true };
  };
  var S = base();
  function cargar() {
    try {
      var t = localStorage.getItem(CLAVE);
      if (t) {
        var o = JSON.parse(t);
        S = Object.assign(base(), o);
        S.ajustes = Object.assign(base().ajustes, o.ajustes || {});
        return true;
      }
    } catch (e) {}
    return false;
  }
  function guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(S));
    } catch (e) {}
  }
  function reiniciar() {
    var aj = S.ajustes;
    S = base();
    S.ajustes = aj;
    guardar();
  }
  function nivelXP(xp) {
    var n = 1,
      req = 60;
    while (xp >= req) {
      xp -= req;
      n++;
      req = Math.round(req * 1.35);
    }
    return { nivel: n, actual: xp, siguiente: req };
  }
  function contarHechos() {
    return Object.keys(S.hechos).length;
  }
  function contarJefes() {
    return Object.keys(S.jefes).length;
  }
  var avisos = [];
  function desbloquear(id) {
    if (S.logros[id]) return;
    S.logros[id] = Date.now();
    var l = LOGROS.filter(function (x) {
      return x.id === id;
    })[0];
    if (l) avisos.push(l);
  }
  function revisarLogros() {
    var h = contarHechos();
    if (h >= 1) desbloquear('primero');
    if (h >= 5) desbloquear('cinco');
    if (h >= 20) desbloquear('veinte');
    if (Object.keys(S.hechos).some(function (k) { return S.hechos[k] >= 3; })) desbloquear('tres');
    var j = contarJefes();
    if (j >= 1) desbloquear('jefe1');
    if (j >= 4) desbloquear('jefe4');
    if (j >= 8) desbloquear('jefe8');
    if (nivelXP(S.xp).nivel >= 5) desbloquear('nivel5');
    if (S.monedas >= 200) desbloquear('rico');
  }
  function dar(xp, monedas) {
    var antes = nivelXP(S.xp).nivel;
    S.xp += xp;
    S.monedas += monedas;
    var despues = nivelXP(S.xp).nivel;
    revisarLogros();
    guardar();
    return despues > antes ? despues : 0;
  }
  root.Estado = {
    get: function () { return S; },
    cargar: cargar, guardar: guardar, reiniciar: reiniciar, nivelXP: nivelXP, dar: dar, LOGROS: LOGROS, revisarLogros: revisarLogros,
    contarHechos: contarHechos, contarJefes: contarJefes, avisos: avisos
  };
})(window);
