/* ============================================================
   EXTRAS: tienda del mercader, clasificación entre compañeros (por tarjetas), copia de seguridad de la partida
   y novedades de cada versión.
   ============================================================ */
(function (root) {
  'use strict';
  var P = Retos.panel, el = P.el, esc = P.esc, boton = P.boton;
  var cfg = { hud: function () {}, cerrar: function () {} };
  var VERSION_NOVEDADES = '3';
  var NOVEDADES = [
    '📚 Apuntes con aspecto de web: índice, buscador, código coloreado y botones para practicar.',
    '🧩 Más variantes de ejercicios (no se repiten hasta verlas todas) y explicación después de cada respuesta.',
    '🏰 Mapas nuevos: Villa Main es una fortaleza y los personajes se pasean por ella.',
    '⌨ Editor de código con colores, números de línea, autocierre y atajos (escribe sout, for, if… y pulsa Tab).',
    '🛒 Mercader: gasta tus monedas en pociones, pergaminos y sombreros.',
    '🔔 Avisos de actualización dentro del juego (¡si lees esto, funciona!).',
    '🏆 Clasificación con tarjetas de compañeros, copia de seguridad de la partida, mando y pantalla completa (F11).'
  ];
  var TIENDA = [
    { id: 'pocion', ico: '🧪', nombre: 'Poción de vida', desc: 'Un corazón extra en tu próximo combate contra un jefe.', precio: 25, tipo: 'inv' },
    { id: 'pergamino', ico: '📜', nombre: 'Pergamino de pista', desc: 'Tu próxima pista en un reto de código no te quita estrellas.', precio: 15, tipo: 'inv' },
    { id: 'sombrero:capucha', ico: '🧙', nombre: 'Sombrero: capucha', desc: 'Para el sastre.', precio: 20, tipo: 'sombrero' },
    { id: 'sombrero:paja', ico: '👒', nombre: 'Sombrero: paja', desc: 'Para el sastre.', precio: 20, tipo: 'sombrero' },
    { id: 'sombrero:casco', ico: '⛑', nombre: 'Sombrero: casco', desc: 'Para el sastre.', precio: 40, tipo: 'sombrero' },
    { id: 'sombrero:corona', ico: '👑', nombre: 'Sombrero: corona', desc: 'Para el sastre.', precio: 60, tipo: 'sombrero' }
  ];
  function inv() { var S = Estado.get(); S.inv = S.inv || { pocion: 0, pergamino: 0 }; S.comprado = S.comprado || {}; return S; }
  function tengoSombrero(id) { return ['mago', 'gorra', 'ninguno'].indexOf(id) >= 0 || !!inv().comprado['sombrero:' + id]; }

  function tienda() {
    P.abrir(); Motor.bloquear(true);
    function pinta() {
      var S = inv(), est = P.estructura('🛒 Mercader Cobre', null);
      est.cuerpo.appendChild(el('div', 'sub-q', '«¡Pasa, pasa! Tus monedas valen oro aquí.»  Tienes <b>' + S.monedas + ' 🪙</b> · 🧪 ' + S.inv.pocion + ' · 📜 ' + S.inv.pergamino));
      var g = el('div', 'rejilla');
      TIENDA.forEach(function (it) {
        var ya = it.tipo === 'sombrero' && S.comprado[it.id];
        var d = el('div', 'item' + (ya ? ' hecha' : ''), '<b>' + it.ico + ' ' + esc(it.nombre) + '</b><small>' + esc(it.desc) + '<br>' + (ya ? '✔ Comprado' : '<b>' + it.precio + ' 🪙</b>') + '</small>');
        if (!ya) d.onclick = function () {
          if (S.monedas < it.precio) { Audio2.sfx('mal'); return; }
          S.monedas -= it.precio;
          if (it.tipo === 'inv') S.inv[it.id]++; else S.comprado[it.id] = 1;
          Estado.guardar(); cfg.hud(); Audio2.sfx('compra'); pinta();
        };
        g.appendChild(d);
      });
      est.cuerpo.appendChild(g);
      est.pie.appendChild(boton('Salir', 'oro', function () { Retos.cerrar(); Motor.bloquear(false); }));
    }
    pinta();
  }

  /* ---------- clasificación por tarjetas ---------- */
  function miTarjeta() {
    var S = Estado.get(), n = Estado.nivelXP(S.xp);
    var o = { n: S.nombre, nv: n.nivel, xp: S.xp, m: Estado.contarHechos(), j: Estado.contarJefes(), r: Estado.racha() };
    return 'JQ1:' + btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  }
  function leerTarjeta(t) {
    try { var m = t.trim().match(/JQ1:([A-Za-z0-9+/=]+)/); if (!m) return null; var o = JSON.parse(decodeURIComponent(escape(atob(m[1])))); return typeof o.n === 'string' && isFinite(o.xp) ? { n: o.n.slice(0, 14), nv: +o.nv | 0, xp: +o.xp | 0, m: +o.m | 0, j: +o.j | 0, r: +o.r | 0 } : null; } catch (e) { return null; }
  }
  function clasificacion(volver) {
    P.abrir(); Motor.bloquear(true);
    function pinta(aviso) {
      var S = Estado.get(); S.amigos = S.amigos || [];
      var est = P.estructura('🏆 Clasificación de compañeros', null), n = Estado.nivelXP(S.xp);
      est.cuerpo.appendChild(el('div', 'sub-q', 'No hay servidor: os pasáis la <b>tarjeta</b> de progreso por el chat y la pegáis aquí. Se ordena por experiencia.'));
      var filas = S.amigos.map(function (a) { return { n: a.n, nv: a.nv, xp: a.xp, m: a.m, j: a.j, r: a.r, yo: false, amigo: a }; });
      filas.push({ n: S.nombre + ' (tú)', nv: n.nivel, xp: S.xp, m: Estado.contarHechos(), j: Estado.contarJefes(), r: Estado.racha(), yo: true });
      filas.sort(function (a, b) { return b.xp - a.xp; });
      var t = el('table'); t.style.cssText = 'width:100%;border-collapse:collapse;margin:10px 0;font-size:15px';
      t.innerHTML = '<tr style="color:#ffd43b;text-align:left"><th>#</th><th>Jugador</th><th>Nv</th><th>XP</th><th>Misiones</th><th>Jefes</th><th>🔥</th><th></th></tr>';
      filas.forEach(function (f, i) {
        var tr = el('tr'); tr.style.cssText = 'border-top:1px solid #3a3170;' + (f.yo ? 'background:rgba(255,212,59,.15);font-weight:700' : '');
        tr.innerHTML = '<td>' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</td><td>' + esc(f.n) + '</td><td>' + f.nv + '</td><td>' + f.xp + '</td><td>' + f.m + '/63</td><td>' + f.j + '/8</td><td>' + f.r + '</td>';
        var td = el('td'); if (!f.yo) { var x = el('button', 'btn', '✕'); x.style.padding = '2px 8px'; x.onclick = function () { S.amigos.splice(S.amigos.indexOf(f.amigo), 1); Estado.guardar(); pinta(); }; td.appendChild(x); } tr.appendChild(td); t.appendChild(tr);
      });
      est.cuerpo.appendChild(t);
      var ta = el('textarea'); ta.placeholder = 'Pega aquí la tarjeta de un compañero (empieza por JQ1:)'; ta.style.cssText = 'width:100%;height:60px;background:#120c28;color:#fff;border:2px solid #4a3d99;border-radius:8px;padding:8px;font-size:13px;resize:none';
      ta.addEventListener('keydown', function (e) { e.stopPropagation(); }); ta.addEventListener('keyup', function (e) { e.stopPropagation(); });
      est.cuerpo.appendChild(ta);
      if (aviso) est.cuerpo.appendChild(el('div', 'sub-q', aviso));
      est.pie.appendChild(boton('📋 Copiar mi tarjeta', '', function (b) { try { navigator.clipboard.writeText(miTarjeta()); b.textContent = '¡Copiada!'; } catch (e) { ta.value = miTarjeta(); ta.select(); } }));
      est.pie.appendChild(boton('➕ Añadir tarjeta', '', function () {
        var a = leerTarjeta(ta.value); if (!a) return pinta('Esa tarjeta no es válida.');
        var k = S.amigos.filter(function (x) { return x.n === a.n; })[0]; if (k) S.amigos[S.amigos.indexOf(k)] = a; else S.amigos.push(a);
        Estado.guardar(); pinta('Añadido: ' + a.n);
      }));
      est.pie.appendChild(boton('Cerrar', 'oro', function () { Retos.cerrar(); if (volver) volver(); else Motor.bloquear(false); }));
    }
    pinta();
  }

  /* ---------- copia de seguridad ---------- */
  function exportar() {
    Estado.guardar();
    var blob = new Blob([localStorage.getItem('javaquest-v1') || '{}'], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'reino-del-codigo-partida.json';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function importar(alTerminar) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = function () {
      var f = i.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try { var o = JSON.parse(r.result); if (!o || o.v !== 1 || typeof o.xp !== 'number') throw 0; localStorage.setItem('javaquest-v1', JSON.stringify(o)); location.reload(); }
        catch (e) { alert('Ese archivo no es una partida válida.'); }
        alTerminar && alTerminar();
      };
      r.readAsText(f);
    };
    i.click();
  }

  /* ---------- novedades ---------- */
  function novedades(forzar) {
    var S = Estado.get();
    if (!forzar && (S.nuevo || S.novedades === VERSION_NOVEDADES)) return;
    S.novedades = VERSION_NOVEDADES; Estado.guardar();
    P.abrir(); Motor.bloquear(true);
    var est = P.estructura('✨ Novedades', null);
    est.cuerpo.appendChild(el('div', 'sub-q', 'Esto es lo nuevo desde la última vez que jugaste:'));
    var ul = el('div'); NOVEDADES.forEach(function (t) { ul.appendChild(el('div', 'tarjeta', t)); }); est.cuerpo.appendChild(ul);
    est.pie.appendChild(boton('¡A jugar!', 'oro', function () { Retos.cerrar(); Motor.bloquear(false); }));
  }

  /* ---------- aviso de actualización: mensaje de un personaje, abajo a la derecha ---------- */
  function avisoActualizacion(d) {
    var caja = document.getElementById('aviso-actu');
    if (!caja) { caja = el('div'); caja.id = 'aviso-actu'; document.body.appendChild(caja); }
    var lista = d.estado === 'lista';
    caja.innerHTML = '';
    var cv = el('canvas'); cv.width = 16; cv.height = 16; var c2 = cv.getContext('2d'); c2.imageSmoothingEnabled = false;
    try { c2.drawImage(Sprites.personaje({ piel: '#ffd7ad', pelo: '#e8e8f0', ropa: '#7048e8', sombrero: 'mago', sombreroColor: '#5a3ec8', baston: true, peinado: 'largo' }), 0, 8, 16, 16, 0, 0, 16, 16); } catch (e) {}
    var cab = el('div', 'actu-cab'); cab.appendChild(cv); cab.appendChild(el('b', '', 'Maestra Main'));
    var cuerpo = el('div', 'actu-txt', lista
      ? '¡Aprendiz! Ha llegado una <b>versión nueva</b> del reino (' + esc(d.version || '') + '). Ya la tengo preparada: ¿actualizamos ahora?'
      : 'Psst… hay una versión nueva del reino (' + esc(d.version || '') + '). La estoy descargando; te aviso cuando esté lista.');
    caja.appendChild(cab); caja.appendChild(cuerpo);
    var bt = el('div', 'actu-bt');
    if (lista) {
      var si = el('button', 'btn ok', 'Actualizar ahora'); si.onclick = function () { Estado.guardar(); window.actualizador.instalar(); };
      var no = el('button', 'btn', 'Luego'); no.onclick = function () { caja.classList.remove('visible'); };
      bt.appendChild(si); bt.appendChild(no);
    } else { var ok = el('button', 'btn', 'Vale'); ok.onclick = function () { caja.classList.remove('visible'); }; bt.appendChild(ok); }
    caja.appendChild(bt);
    caja.classList.add('visible'); Audio2.sfx('hablar');
  }
  if (window.actualizador) window.actualizador.alRecibir(avisoActualizacion);

  function version() { try { return window.actualizador ? window.actualizador.version() : 'versión de pruebas'; } catch (e) { return '?'; } }
  root.Extras = { version: version, probarAviso: avisoActualizacion, init: function (c) { cfg = c; }, tienda: tienda, clasificacion: clasificacion, exportar: exportar, importar: importar, novedades: novedades, tengoSombrero: tengoSombrero, miTarjeta: miTarjeta };
})(window);
