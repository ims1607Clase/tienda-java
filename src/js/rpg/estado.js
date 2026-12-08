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
    { id: 'perfecto', nombre: 'Matrícula de honor', desc: 'Saca un 10 en un examen.', secreto: true },
    { id: 'pasos', nombre: 'Buen comienzo', desc: 'Completa los primeros pasos.' },
    { id: 'compras5', nombre: 'Cliente fiel', desc: 'Haz 5 compras en la tienda.' },
    { id: 'aciertos100', nombre: 'Cerebrito', desc: 'Acierta 100 ejercicios.' },
    { id: 'estrellas10', nombre: 'Perfeccionista', desc: 'Consigue 3 estrellas en 10 misiones.' },
    { id: 'nivel10', nombre: 'Maestro del reino', desc: 'Llega al nivel 10.' },
    { id: 'racha14', nombre: 'Fuego eterno', desc: 'Mantén una racha de 14 días.', secreto: true }
  ];
  var base = function () {
    return { v: 1, nombre: 'Aprendiz', aspecto: { ropa: '#4263eb', sombrero: 'mago', sombreroColor: '#5a3ec8', peinado: 'corto', pelo: '#4a3320', piel: '#ffd7ad', baston: true }, hechos: {}, jefes: {}, xp: 0, monedas: 0, logros: {}, tiempo: 0, ajustes: { musica: 0.5, sonido: 0.8, general: 1, pista: 'auto', texto: 'normal', silencio: false, discord: true, diaNoche: 'auto', ambiente: true, online: true }, tutorial: false, region: 0, nuevo: true, fallos: {}, stats: {}, racha: 0, ultimoDia: '', diaria: '', examenes: {}, depurados: 0, logica: 0, vistos: {}, inv: { pocion: 0, pergamino: 0 }, comprado: {}, amigos: [], novedades: '', cofres: {}, enc: {}, cont: { sinpistas: 0, compras: 0, apuntes: 0, aciertos: 0, aspectos: 0, cofres: 0 }, fechas: {}, mascota: '', colorNombre: '', visitas: {}, meta: { f: '', n: 0, ok: 0, tot: 0, rc: 0, u: '' }, rep: {}, portal: {}, hist: {}, cosm: {}, titulo: '' };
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
        S = Object.assign(base(), o && typeof o === 'object' ? o : {});
        S.ajustes = Object.assign(base().ajustes, (o && o.ajustes) || {});
        sanear();
        return true;
      }
    } catch (e) {}
    return false;
  }
  /* por si la partida guardada viene rota o editada: los campos básicos siempre tienen el tipo correcto */
  function sanear() {
    var b = base();
    S.nombre = String(S.nombre == null ? b.nombre : S.nombre).replace(/[<>&"'`]/g, '').slice(0, 14) || b.nombre;
    ['hechos', 'jefes', 'aspecto'].forEach(function (k) { if (!S[k] || typeof S[k] !== 'object' || Array.isArray(S[k])) S[k] = b[k]; });
    ['xp', 'monedas'].forEach(function (k) { if (typeof S[k] !== 'number' || !isFinite(S[k]) || S[k] < 0) S[k] = b[k] || 0; });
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
    try { var o = JSON.parse(b.d); S = Object.assign(base(), o); S.ajustes = Object.assign(base().ajustes, o.ajustes || {}); sanear(); integra = true; guardar(); return true; } catch (e) { return false; }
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
  /* registra un acierto o fallo en un ejercicio de un nivel (alimenta el repaso y el progreso).
     Repaso inteligente: cada tema tiene una «caja» (0-4). Acertar la sube y retrasa el próximo repaso (1, 2, 4, 8, 16 días); fallar la baja a 0 y vuelve hoy. */
  var INTERVALOS = [0, 1, 2, 4, 8, 16];
  function sumaDias(n) { var d = new Date(); d.setDate(d.getDate() + n); return hoy(d); }
  function registrar(id, ok) {
    var u = parseInt(String(id).slice(1), 10) || 0, st = (S.stats[u] = S.stats[u] || { ok: 0, mal: 0 });
    S.cont = S.cont || {}; if (ok) S.cont.aciertos = (S.cont.aciertos || 0) + 1;
    if (ok) { st.ok++; if (S.fallos[id]) S.fallos[id] = Math.max(0, S.fallos[id] - 1); }
    else { st.mal++; S.fallos[id] = (S.fallos[id] || 0) + 1; }
    S.rep = S.rep || {}; var r = S.rep[id] || (S.rep[id] = { c: 0, p: hoy() });
    if (ok) { r.c = Math.min(5, r.c + 1); r.p = sumaDias(INTERVALOS[r.c]); } else { r.c = 0; r.p = hoy(); }
    guardar();
  }
  /* temas que tocan hoy: con fallos pendientes o cuyo repaso ya ha vencido */
  function pendientesRepaso() {
    var h = hoy(); S.rep = S.rep || {};
    return Object.keys(S.fallos).filter(function (k) { return S.fallos[k] > 0; }).concat(Object.keys(S.rep).filter(function (k) { return !(S.fallos[k] > 0) && S.rep[k].p <= h && S.rep[k].c < 5; }));
  }
  function caja(id) { return (S.rep && S.rep[id] && S.rep[id].c) || 0; }

  /* ---------- Meta diaria: N ejercicios al día, con premio y racha de metas ---------- */
  var META_OBJ = 5, alMeta = null;
  function metaDe() { var m = S.meta; if (!m) m = S.meta = { f: '', n: 0, ok: 0, tot: 0, rc: 0, u: '' }; if (m.f !== hoy()) { m.f = hoy(); m.n = 0; m.ok = 0; } return m; }
  function metaSuma(k) {
    var m = metaDe(), nueva = false, prem = null;
    m.n += (k === undefined ? 1 : k);
    if (!m.ok && m.n >= META_OBJ) {
      m.ok = 1; m.tot = (m.tot || 0) + 1; m.rc = m.u === ayer() ? (m.rc || 0) + 1 : 1; m.u = hoy(); m.max = Math.max(m.max || 0, m.rc); nueva = true;
      prem = { xp: 20, mon: 10 + Math.min(m.rc, 7) * 2, extra: '' };
      if (m.rc === 3) { prem.mon += 15; prem.extra = '🎁 ¡3 metas seguidas! +15 🪙 extra'; }
      if (m.rc === 7) { S.inv = S.inv || { pocion: 0, pergamino: 0 }; S.inv.pocion++; S.inv.pergamino++; prem.extra = '🎁 ¡7 metas seguidas! +1 🧪 y +1 📜'; }
      dar(prem.xp, prem.mon);
    }
    guardar(); if (alMeta) alMeta(m, nueva, prem);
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
    if (S.pasos && S.pasos.fin) desbloquear('pasos');
    if ((c.compras || 0) >= 5) desbloquear('compras5');
    if ((c.aciertos || 0) >= 100) desbloquear('aciertos100');
    if (Object.keys(S.hechos).filter(function (k) { return S.hechos[k] >= 3; }).length >= 10) desbloquear('estrellas10');
    if (nivelXP(S.xp).nivel >= 10) desbloquear('nivel10');
    if (S.racha >= 14) desbloquear('racha14');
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
    contarHechos: contarHechos, hoy: hoy, racha: racha, completarDiaria: completarDiaria, registrar: registrar, pendientesRepaso: pendientesRepaso, caja: caja, metaDe: metaDe, metaSuma: metaSuma, META_OBJ: META_OBJ, ayer: ayer, sumaDias: sumaDias, alMeta: function (f) { alMeta = f; }, contarJefes: contarJefes, avisos: avisos,
    integra: function () { return integra; }, copias: copias, restaurar: restaurar,
    cuenta: function (k, n) { S.cont = S.cont || {}; S.cont[k] = (S.cont[k] || 0) + (n === undefined ? 1 : n); }
  };
})(window);
