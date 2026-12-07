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
    { id: 'rico', nombre: 'Bolsillos llenos', desc: 'Reúne 200 monedas.' },
    { id: 'racha3', nombre: 'Constancia', desc: 'Completa la misión diaria 3 días seguidos.' },
    { id: 'examen9', nombre: 'Sobresaliente', desc: 'Saca un 9 o más en un examen.' },
    { id: 'depurador', nombre: 'Cazador de bugs', desc: 'Usa el depurador paso a paso.' },
    { id: 'logica10', nombre: 'Mente lógica', desc: 'Resuelve 10 retos de lógica.' },
    { id: 'cofre10', nombre: 'Cazatesoros', desc: 'Abre 10 cofres.', secreto: true },
    { id: 'noche', nombre: 'Noctámbulo', desc: 'Juega de noche, entre las 00:00 y las 05:00.', secreto: true },
    { id: 'mascota', nombre: 'Compañero fiel', desc: 'Consigue tu primera mascota.', secreto: true },
    { id: 'exploradora', nombre: 'Trotamundos', desc: 'Visita las 8 regiones.', secreto: true },
    { id: 'coleccion', nombre: 'Coleccionista', desc: 'Compra todos los sombreros de la tienda.', secreto: true },
    { id: 'encargos', nombre: 'Manitas', desc: 'Completa 6 encargos de los vendedores.', secreto: true },
    { id: 'racha7', nombre: 'Imparable', desc: 'Mantén una racha de 7 días.', secreto: true },
    { id: 'perfecto', nombre: 'Matrícula de honor', desc: 'Saca un 10 en un examen.', secreto: true }
  ];
  var base = function () {
    return { v: 1, nombre: 'Aprendiz', aspecto: { ropa: '#4263eb', sombrero: 'mago', sombreroColor: '#5a3ec8', peinado: 'corto', pelo: '#4a3320', piel: '#ffd7ad', baston: true }, hechos: {}, jefes: {}, xp: 0, monedas: 0, logros: {}, tiempo: 0, ajustes: { musica: 0.5, sonido: 0.8, general: 1, pista: 'auto', texto: 'normal', silencio: false, discord: true, diaNoche: 'auto', ambiente: true, online: true }, tutorial: false, region: 0, nuevo: true, fallos: {}, stats: {}, racha: 0, ultimoDia: '', diaria: '', examenes: {}, depurados: 0, logica: 0, vistos: {}, inv: { pocion: 0, pergamino: 0 }, comprado: {}, amigos: [], novedades: '', cofres: {}, enc: {}, cont: { sinpistas: 0, compras: 0, apuntes: 0, aciertos: 0, aspectos: 0, cofres: 0 }, fechas: {}, mascota: '', colorNombre: '', visitas: {} };
  };
  var S = base();
  var integra = true; /* false si la partida guardada se editó a mano */
  function cargar() {
    try {
      var t = localStorage.getItem(CLAVE);
      if (t) {
        var f = localStorage.getItem(CLAVE + '-f');
        integra = f ? Firma.valida(t, f) : true; /* partidas antiguas sin sello: se aceptan y se sellan al guardar */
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
      var t = JSON.stringify(S);
      localStorage.setItem(CLAVE, t);
      /* una partida manipulada sigue jugándose, pero nunca recupera un sello válido */
      localStorage.setItem(CLAVE + '-f', integra ? Firma.firmar(t) : 'manipulada');
      /* copias automáticas: como mucho una cada 15 minutos, se guardan las 3 últimas */
      if (integra && (S.xp > 0 || Object.keys(S.hechos).length)) {
        var bak = copias();
        if (!bak.length || Date.now() - bak[0].t > 15 * 60000) { bak.unshift({ t: Date.now(), d: t }); localStorage.setItem(CLAVE + '-bak', JSON.stringify(bak.slice(0, 3))); }
      }
    } catch (e) {}
  }
  function copias() { try { var b = JSON.parse(localStorage.getItem(CLAVE + '-bak') || '[]'); return Array.isArray(b) ? b : []; } catch (e) { return []; } }
  function restaurar(i) {
    var b = copias()[i]; if (!b) return false;
    try { var o = JSON.parse(b.d); S = Object.assign(base(), o); S.ajustes = Object.assign(base().ajustes, o.ajustes || {}); integra = true; guardar(); return true; } catch (e) { return false; }
  }
  function reiniciar() {
    var aj = S.ajustes;
    S = base();
    S.ajustes = aj;
    integra = true;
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
  function hoy(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function ayer() { var d = new Date(); d.setDate(d.getDate() - 1); return hoy(d); }
  /* racha vigente (se pierde si ayer no se hizo la diaria) */
  function racha() { return S.ultimoDia === hoy() || S.ultimoDia === ayer() ? S.racha : 0; }
  function completarDiaria() {
    if (S.diaria === hoy()) return false;
    S.racha = S.ultimoDia === ayer() ? S.racha + 1 : 1;
    S.ultimoDia = hoy(); S.diaria = hoy(); S.cont = S.cont || {}; S.cont.diarias = (S.cont.diarias || 0) + 1;
    revisarLogros(); guardar();
    return true;
  }
  /* registra un acierto o fallo en un ejercicio de un nivel (alimenta el repaso y el progreso) */
  function registrar(id, ok) {
    var u = parseInt(String(id).slice(1), 10) || 0, st = (S.stats[u] = S.stats[u] || { ok: 0, mal: 0 });
    S.cont = S.cont || {}; if (ok) S.cont.aciertos = (S.cont.aciertos || 0) + 1;
    if (ok) { st.ok++; if (S.fallos[id]) S.fallos[id] = Math.max(0, S.fallos[id] - 1); }
    else { st.mal++; S.fallos[id] = (S.fallos[id] || 0) + 1; }
    guardar();
  }
  function pendientesRepaso() { return Object.keys(S.fallos).filter(function (k) { return S.fallos[k] > 0; }); }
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
    if (S.racha >= 3) desbloquear('racha3');
    if (Object.keys(S.examenes).some(function (k) { return S.examenes[k] >= 9; })) desbloquear('examen9');
    if (S.depurados >= 1) desbloquear('depurador');
    if (S.logica >= 10) desbloquear('logica10');
    var c = S.cont || {};
    if ((c.cofres || 0) >= 10) desbloquear('cofre10');
    var hh = new Date().getHours(); if (hh >= 0 && hh < 5) desbloquear('noche');
    if (S.mascota) desbloquear('mascota');
    if (Object.keys(S.visitas || {}).filter(function (k) { return +k >= 1; }).length >= 8) desbloquear('exploradora');
    if (['capucha', 'paja', 'casco', 'corona'].every(function (n) { return S.comprado['sombrero:' + n]; })) desbloquear('coleccion');
    if (Object.keys(S.enc || {}).reduce(function (a, k) { return a + (S.enc[k].cobrados || 0); }, 0) >= 6) desbloquear('encargos');
    if (S.racha >= 7) desbloquear('racha7');
    if (Object.keys(S.examenes).some(function (k) { return S.examenes[k] >= 10; })) desbloquear('perfecto');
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
    contarHechos: contarHechos, hoy: hoy, racha: racha, completarDiaria: completarDiaria, registrar: registrar, pendientesRepaso: pendientesRepaso, contarJefes: contarJefes, avisos: avisos,
    integra: function () { return integra; }, copias: copias, restaurar: restaurar,
    cuenta: function (k, n) { S.cont = S.cont || {}; S.cont[k] = (S.cont[k] || 0) + (n === undefined ? 1 : n); }
  };
})(window);
