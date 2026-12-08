/* ============================================================
   APLICACIÓN: pantalla de título, interfaz, diálogos, regiones y progreso.
   ============================================================ */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var el = Retos.panel.el, esc = Retos.panel.esc, boton = Retos.panel.boton;
  var mapas = {}; /* mapas ya construidos (para recordar el estado de los jefes) */
  var regionActual = 0, enJuego = false, dialogoAbierto = false, pausaAbierta = false;

  function nivelesDe(u) { return NIVELES.filter(function (n) { return n.unidad === u; }); }
  function mapa(id) {
    if (!mapas[id]) {
      mapas[id] = id === 0 ? Mundos.construirVilla() : Mundos.construir(Mundos.REGIONES[id], nivelesDe(id));
      if (mapas[id].jefe) mapas[id].jefe.vencido = !!Estado.get().jefes[id];
    }
    return mapas[id];
  }
  function toast(titulo, texto) {
    var t = el('div', 'toast', '<b>' + esc(titulo) + '</b>' + esc(texto));
    $('#toasts').appendChild(t);
    setTimeout(function () { t.style.transition = 'opacity .5s'; t.style.opacity = 0; setTimeout(function () { t.remove(); }, 600); }, 4200);
  }
  /* ---------- Primeros pasos: objetivos para los primeros minutos, con premio ---------- */
  var PASOS = [
    { id: 'reto', t: 'Supera tu primer reto de código', ayuda: 'Habla con la guía y entra en una misión.', mon: 15, ok: function (S) { return Estado.contarHechos() >= 1; } },
    { id: 'cofre', t: 'Abre un cofre escondido', ayuda: 'Hay cofres por todo el reino: mira en los rincones.', mon: 10, ok: function (S) { return (S.cont.cofres || 0) >= 1; } },
    { id: 'sastre', t: 'Cambia tu aspecto con el sastre', ayuda: 'El sastre Rizos está en la calle de tiendas.', mon: 10, ok: function (S) { return (S.cont.aspectos || 0) >= 1; } },
    { id: 'tienda', t: 'Compra algo en la tienda', ayuda: 'El Mercader Cobre vende pociones, sombreros y mascotas.', mon: 10, ok: function (S) { return (S.cont.compras || 0) >= 1; } },
    { id: 'apuntes', t: 'Abre los apuntes', ayuda: 'Desde el menú principal o con la biblioteca.', mon: 10, ok: function (S) { return (S.cont.apuntes || 0) >= 1; } }
  ];
  var PASOS_BONUS = 40;
  function revisarPasos() {
    var S = Estado.get(), p = $('#hud-pasos'); if (!p) return;
    S.pasos = S.pasos || {}; S.cont = S.cont || {};
    if (S.pasos.fin) { p.style.display = 'none'; return; }
    /* quien ya lleva camino hecho no necesita esta guía */
    if (!S.pasos.visto && Estado.contarHechos() >= 5) { S.pasos.fin = 1; Estado.guardar(); p.style.display = 'none'; return; }
    S.pasos.visto = 1;
    var cambios = false;
    PASOS.forEach(function (q) {
      if (!S.pasos[q.id] && q.ok(S)) { S.pasos[q.id] = 1; S.monedas += q.mon; cambios = true; toast('✔ Paso cumplido', q.t + ' · +' + q.mon + ' monedas'); Audio2.sfx('moneda'); }
    });
    var hechos = PASOS.filter(function (q) { return S.pasos[q.id]; }).length;
    if (hechos === PASOS.length && !S.pasos.fin) {
      S.pasos.fin = 1; S.monedas += PASOS_BONUS; S.inv = S.inv || { pocion: 0, pergamino: 0 }; S.inv.pocion++; cambios = true; Estado.revisarLogros();
      setTimeout(function () { toast('🎉 ¡Primeros pasos completados!', '+' + PASOS_BONUS + ' monedas y una poción de vida.'); Audio2.sfx('victoria'); }, 1200);
    }
    if (cambios) { Estado.guardar(); $('#hud-monedas b').textContent = S.monedas; }
    p.style.display = S.pasos.fin ? 'none' : '';
    p.innerHTML = '🧭 <b>' + hechos + '/' + PASOS.length + '</b>';
    p.title = 'Primeros pasos';
  }
  function abrirPasos() {
    var S = Estado.get(); Retos.panel.abrir(); Motor.bloquear(true);
    var est = Retos.panel.estructura('🧭 Primeros pasos', null);
    est.cuerpo.appendChild(el('div', 'sub-q', 'Cumple estos objetivos para empezar con buen pie. Cada uno da monedas, y al terminar todos hay un <b>bonus de ' + PASOS_BONUS + ' monedas y una poción</b>.'));
    var g = el('div'); g.style.cssText = 'display:grid;gap:10px;margin-top:10px';
    PASOS.forEach(function (q) {
      var h = !!(S.pasos && S.pasos[q.id]);
      var d = el('div', 'meta-caja', '<b>' + (h ? '✔ ' : '▫ ') + esc(q.t) + '</b> <span style="float:right;color:#ffd43b">+' + q.mon + ' 🪙</span><br><small style="color:#b9b0e6">' + esc(q.ayuda) + '</small>');
      if (h) { d.style.borderColor = '#51cf66'; d.style.opacity = '.75'; }
      g.appendChild(d);
    });
    est.cuerpo.appendChild(g);
    est.pie.appendChild(boton('Cerrar', 'oro', function () { Retos.cerrar(); Motor.bloquear(false); }));
  }
  var _pasosBtn = $('#hud-pasos'); if (_pasosBtn) _pasosBtn.onclick = function () { Audio2.sfx('clic'); abrirPasos(); };
  function revisarAvisos() {
    while (Estado.avisos.length) { var l = Estado.avisos.shift(); toast('🏆 Logro: ' + l.nombre, l.desc); }
  }

  /* ---------- HUD ---------- */
  function hud() {
    var S = Estado.get(), nx = Estado.nivelXP(S.xp);
    $('#hud-nombre').textContent = S.nombre + ' · Nv ' + nx.nivel; $('#hud-nombre').style.color = S.colorNombre || '';
    $('#hud-xp').style.width = (nx.actual / nx.siguiente * 100) + '%';
    $('#hud-monedas b').textContent = S.monedas;
    var c = $('#hud-retrato'), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 32, 32);
    x.drawImage(Sprites.personaje(S.aspecto), 0, 2, 16, 16, 0, 0, 32, 32);
    if (window.Portal) Portal.pintaMeta();
    revisarPasos();
    revisarAvisos();
  }
  Retos.ponerHud(hud);
  function ponerRegion(id) {
    var r = Mundos.REGIONES[id];
    $('#hud-region').textContent = id === 0 ? 'Villa Main' : id + '. ' + r.nombre;
  }

  /* ---------- Discord (solo en la app de escritorio) ---------- */
  function presenciaDiscord() {
    if (!window.actualizador || !window.actualizador.presencia) return;
    var S = Estado.get();
    if (S.ajustes.discord === false) return window.actualizador.presencia(null);
    var n = Estado.nivelXP(S.xp).nivel;
    if (!enJuego) return window.actualizador.presencia({ detalle: 'Jugando a Reino del Código', estado: 'En el menú principal' });
    var reg = regionActual === 0 ? 'Villa Main' : Mundos.REGIONES[regionActual].nombre;
    window.actualizador.presencia({ detalle: 'Explorando: ' + reg, estado: 'Nivel ' + n + ' · ' + Estado.contarHechos() + '/63 misiones' });
  }
  setInterval(presenciaDiscord, 15000); setTimeout(presenciaDiscord, 3000);

  /* ---------- Diálogos ---------- */
  var tipeo = null;
  function retrato(aspecto) {
    var c = $('#dlg-retrato'), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 64, 72);
    x.drawImage(Sprites.personaje(aspecto), 0, 0, 16, 18, 0, 0, 64, 72);
  }
  /* lineas: array de textos; al acabar muestra los botones [{txt, cls, fn}] */
  function hablar(npc, lineas, botones, jefe) {
    dialogoAbierto = true; Motor.bloquear(true);
    $('#aviso-cerca').classList.add('oculto');
    $('#dialogo').classList.remove('oculto');
    if (jefe) { var c = $('#dlg-retrato'), x = c.getContext('2d'); x.clearRect(0, 0, 64, 72); x.drawImage(Sprites.jefe({ color: jefe.color, ojos: jefe.ojos, ojoColor: jefe.ojoColor, cuernos: jefe.cuernos, alas: jefe.alas, circuitos: jefe.circuitos }), 0, 0, 48, 48, 4, 8, 56, 56); }
    else retrato(npc.aspecto);
    $('#dlg-nombre').textContent = jefe ? jefe.nombre : npc.nombre + (npc.oficio ? ' · ' + npc.oficio.charAt(0).toUpperCase() + npc.oficio.slice(1) : '');
    var i = 0, cont = $('#dlg-botones'), txt = $('#dlg-texto');
    function linea() {
      cont.innerHTML = ''; txt.textContent = ''; clearInterval(tipeo);
      var s = lineas[i], k = 0;
      tipeo = setInterval(function () {
        k += 2; txt.textContent = s.slice(0, k);
        if (k % 4 === 0) Audio2.sfx('hablar');
        if (k >= s.length) { clearInterval(tipeo); botonesFin(); }
      }, { lento: 42, normal: 22, rapido: 9 }[Estado.get().ajustes.texto] || 22);
      function botonesFin() {
        txt.textContent = s; dlgLista = Date.now(); cont.innerHTML = '';
        if (i < lineas.length - 1) cont.appendChild(boton('Siguiente ▶', '', function () { i++; linea(); }));
        else (botones || [{ txt: 'Cerrar', fn: cerrarDialogo }]).forEach(function (b) { cont.appendChild(boton(b.txt, b.cls || '', function () { b.fn(); })); });
      }
      txt.onclick = function () { if (tipeo) { clearInterval(tipeo); txt.textContent = s; botonesFin(); } };
    }
    linea();
  }
  /* E, Espacio o Enter: acaban de escribir la línea y pasan a la siguiente (o pulsan el botón principal) */
  var dlgLista = 0;
  window.addEventListener('keydown', function (e) {
    if (!dialogoAbierto || !(e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    var cont = $('#dlg-botones');
    if (tipeo && !cont.children.length) return $('#dlg-texto').click(); /* acaba de escribir la línea */
    if (Date.now() - dlgLista < 250) return; /* evita pasar sin leer */
    var b = cont.querySelector('.btn.oro') || cont.querySelector('.btn');
    if (b) b.click();
  }, true);
  function cerrarDialogo() {
    clearInterval(tipeo); $('#dialogo').classList.add('oculto'); dialogoAbierto = false; Motor.bloquear(false);
  }

  /* ---------- Estado de misiones ---------- */
  function hecha(n) { return !!Estado.get().hechos[n.id]; }
  function marcaNPC(n) {
    if (n.tipo !== 'quest') return n.tipo === 'guia' && !Estado.get().tutorial ? 'nueva' : null;
    if (hecha(n.nivel)) return 'hecha';
    if (n.orden === 0) return 'nueva';
    var prev = mapa(n.nivel.unidad).npcs[n.orden - 1];
    return hecha(prev.nivel) ? 'nueva' : 'bloq';
  }
  Motor.marcaNPC(marcaNPC);
  function todasHechas(id) { return mapa(id).npcs.every(function (n) { return n.tipo !== 'quest' || hecha(n.nivel); }); }
  Motor.portalAbierto(function (p) {
    if (p.destino === 'atras') return true;
    if (p.destino === 'practica') return Portal.fase().abierto;
    if (p.destino === 'siguiente') return !!Estado.get().jefes[regionActual];
    if (p.destino === 'region') return p.region === 1 || !!Estado.get().jefes[p.region - 1];
    return true;
  });

  Motor.fasePractica(function () { return Portal.fase().n; });

  /* ---------- Cargar regiones ---------- */
  function irA(id, spawn, rapido) {
    function hacer() {
      regionActual = id;
      var m = mapa(id);
      Motor.cargar(m, spawn);
      marcarCofres();
      ponerRegion(id);
      Estado.get().region = id; Estado.get().visitas = Estado.get().visitas || {}; Estado.get().visitas[id] = 1; Estado.revisarLogros(); Estado.guardar(); revisarAvisos();
      Audio2.musica(m.bioma);
    }
    if (rapido) { hacer(); Motor.fadeIn(); } else { Audio2.sfx('portal'); Motor.transicion(hacer); }
  }
  Motor.on('portal', function (p) {
    if (p.destino === 'practica') { irA(0, { x: 9, y: 38 }, true); setTimeout(function () { Portal.abrir(); }, 60); return; }
    if (p.destino === 'atras') {
      var vp = mapa(0).portales.filter(function (q) { return q.region === regionActual; })[0];
      irA(0, vp ? { x: vp.x + 1, y: vp.y + 3 } : null);
    } else if (p.destino === 'siguiente') {
      if (regionActual < 8) irA(regionActual + 1);
      else { irA(0, { x: 40, y: 37 }); setTimeout(final, 1500); }
    } else if (p.destino === 'region') irA(p.region);
  });
  Motor.on('portalCerrado', function (p) {
    if (p.destino === 'practica') { toast('🌀 El portal duerme', 'Completa tu primera misión para despertarlo. Se irá abriendo con cada región que termines.'); Audio2.sfx('mal'); return; }
    var msg = p.destino === 'siguiente' ? 'El portal está sellado: derrota al jefe de esta región.' : 'Aún no puedes entrar: derrota al jefe de la región anterior.';
    toast('🔒 Portal cerrado', msg); Audio2.sfx('mal');
  });
  function final() {
    hablar({ nombre: 'Maestra Main', oficio: 'archimaga', aspecto: mapa(0).npcs[0].aspecto }, ['¡Lo has conseguido! Nullus ha caído y el reino del código vuelve a la calma.', 'Ahora eres un programador de verdad. Sigue practicando: cada reto que repitas te hará más fuerte.'], [{ txt: 'Gracias, maestra', cls: 'oro', fn: cerrarDialogo }]);
  }

  /* ---------- Interacción ---------- */
  Motor.on('cerca', function (c) {
    var av = $('#aviso-cerca');
    if (!c || dialogoAbierto || Motor.estaBloqueado()) { av.classList.add('oculto'); return; }
    var txt = c.tipo === 'jefe' ? 'Desafiar a ' + c.ref.region.jefe.nombre : c.tipo === 'cofre' ? 'Abrir cofre' : 'Hablar con ' + c.ref.nombre;
    if (av._txt !== txt) { av._txt = txt; av.innerHTML = '<b>E</b>' + esc(txt); }
    av.classList.remove('oculto');
  });
  Motor.on('interactuar', function (c) {
    Audio2.sfx('clic');
    if (c.tipo === 'jefe') return hablarJefe(c.ref);
    if (c.tipo === 'cofre') return abrirCofre(c.ref);
    var n = c.ref;
    if (n.tipo === 'quest') return hablarQuest(n);
    if (n.tipo === 'guia') return hablarGuia(n);
    if (n.tipo === 'consejo') return hablarConsejo(n);
    if (n.tipo === 'noel') return hablarNoel(n);
    if (n.tipo === 'sastre' || n.tipo === 'biblioteca' || n.tipo === 'tablon' || n.tipo === 'tienda') return hablarTienda(n);
  });
  /* Papá Noel (solo en Navidad): un regalo al día; los regalos acumulados desbloquean cosméticos */
  function hablarNoel(n) {
    var S = Estado.get(), nom = S.nombre; S.noel = S.noel || { n: 0, dia: '' };
    if (S.noel.dia === Estado.hoy()) {
      var cons = ['Un bucle sin condición de salida es como mi trineo sin freno: no acaba nunca. 🛷', 'Prueba tu código con pocos datos antes de probarlo con muchos, ' + nom + '.', 'Los renos y los programas funcionan mejor con instrucciones claras, una detrás de otra. 🦌'];
      return hablar(n, ['¡Jo, jo, jo! Hoy ya te di tu regalo, ' + nom + '. Vuelve mañana.', '🎄 ' + cons[S.noel.n % cons.length]]);
    }
    S.noel.dia = Estado.hoy(); S.noel.n++;
    var k = S.noel.n, txt;
    if (k % 3 === 0) { S.inv.pocion++; txt = '1 🧪 poción de vida'; } else { var m = 15 + (k % 5) * 5; Estado.dar(0, m); txt = m + ' 🪙'; }
    Estado.guardar(); Audio2.sfx('moneda'); hud();
    var lineas = [k === 1 ? '¡Jo, jo, jo! ¡Feliz Navidad, ' + nom + '! Toma mi gorro, te sentará genial.' : '¡Jo, jo, jo! ¡Feliz Navidad, ' + nom + '! Aquí tienes tu regalo de hoy.', '🎁 Regalo ' + k + ': ' + txt + '. ¡Vuelve mañana!'];
    hablar(n, lineas);
    setTimeout(function () { Portal.revisarColeccion(); }, 400);
  }
  /* consejeros: solo hablan; cada vez que les hablas te dan un consejo distinto */
  function hablarConsejo(n) {
    var S = Estado.get(); S.consejos = S.consejos || {};
    var i = S.consejos[n.id] | 0, l = n.consejos, nom = S.nombre;
    S.consejos[n.id] = (i + 1) % l.length;
    var saludos = ['¡Hola, ' + nom + '! Te cuento algo que me ayudó mucho.', 'Ven, ' + nom + ', un consejo de programador a programador.', '¿Tienes un momento, ' + nom + '? Esto te va a servir.', 'Buen día, ' + nom + '. Guarda esto en la cabeza:'];
    hablar(n, [saludos[Math.floor(Math.random() * saludos.length)], '💡 ' + l[i]]);
  }
  /* cofres: uno por sitio y día; el premio sale siempre igual para ese cofre y ese día */
  function marcarCofres() {
    var S = Estado.get(); S.cofres = S.cofres || {};
    Motor.cofres().forEach(function (cf) { Motor.cofre(cf, S.cofres[cf.id] === Estado.hoy()); });
  }
  function abrirCofre(cf) {
    var S = Estado.get(); S.cofres = S.cofres || {};
    if (S.cofres[cf.id] === Estado.hoy()) { Audio2.sfx('mal'); return toast('📦 Cofre vacío', 'Ya lo abriste hoy. Mañana habrá algo nuevo.'); }
    S.cofres[cf.id] = Estado.hoy();
    var r = Sprites.azar(Sprites.hash(cf.id + Estado.hoy()))(), txt, nv = Estado.nivelXP(S.xp).nivel;
    if (r < 0.62) { var m = 12 + Math.floor((r / 0.62) * 24) + nv; Estado.dar(0, m); txt = '+' + m + ' 🪙'; }
    else if (r < 0.82) { S.inv.pocion++; txt = '+1 🧪 poción de vida'; }
    else if (r < 0.96) { S.inv.pergamino++; txt = '+1 📜 pergamino de pista'; }
    else { Estado.dar(40, 60); txt = '¡Botín raro! +60 🪙 y +40 XP'; }
    Estado.cuenta('cofres'); Estado.guardar(); Motor.cofre(cf, true); Motor.chispas(cf.x + 0.5, cf.y, '#ffd43b', 24); Audio2.sfx('moneda');
    toast('📦 ¡Cofre abierto!', txt); hud();
  }
  /* los vendedores saludan antes de abrir su tienda */
  function hablarTienda(n) {
    var S = Estado.get(), nom = S.nombre, nv = Estado.nivelXP(S.xp).nivel;
    function azar(a) { return a[Math.floor(Math.random() * a.length)]; }
    var d = {
      tienda: {
        lin: [azar(['¡Bienvenido a mi tienda, ' + nom + '! Tengo de todo un poco.', '¡Pasa, pasa, ' + nom + '! Hoy los precios están de lo más razonables.', 'Ah, un cliente con pinta de programador. ¡Acércate al mostrador!']),
          'Pociones para aguantar a los jefes, pergaminos para pedir pistas… Tienes 🪙 ' + (S.monedas || 0) + ' monedas. ¿Qué te pongo?'],
        ok: '🛒 Ver la tienda', no: 'Solo miraba', fn: function () { Extras.tienda(); }
      },
      sastre: {
        lin: [azar(['¡Adelante, ' + nom + '! Soy Rizos, el mejor sastre del reino.', '¡Qué buen ojo! Entra, que acabo de planchar unas capas nuevas.']),
          'Cambiar de aspecto es gratis: gorros, colores de ropa y pelo… Un buen look se nota hasta compilando.'],
        ok: '👕 Cambiar de aspecto', no: 'Otro día', fn: abrirSastre
      },
      biblioteca: {
        lin: [azar(['Shhh… bienvenido al archivo, ' + nom + '.', 'Ah, ' + nom + '. Justo estaba ordenando los apuntes.']),
          'Aquí guardo la teoría de las ocho unidades. Puedes repasar lo que quieras, las veces que quieras.'],
        ok: '📖 Abrir los apuntes', no: 'Luego', fn: abrirGrimorio
      },
      tablon: {
        lin: [azar(['¡Oíd, oíd! Llega ' + nom + ', de nivel ' + nv + '.', '¡Salve, ' + nom + '! El Heraldo lleva la cuenta de tus hazañas.']),
          'Llevas ' + Estado.contarHechos() + ' de ' + NIVELES.length + ' misiones y ' + Estado.contarJefes() + ' de 8 jefes derrotados. ¿Quieres ver tus logros?'],
        ok: '🏆 Ver logros', no: 'Luego', fn: abrirLogros
      }
    }[n.tipo];
    var botones = [{ txt: d.ok, cls: 'oro', fn: function () { cerrarDialogo(); d.fn(); } }], lin = d.lin.slice();
    var en = encargoDe(n.tipo);
    if (en) { lin.push(en.linea); if (en.boton) botones.push(en.boton); }
    botones.push({ txt: d.no, fn: cerrarDialogo });
    hablar(n, lin, botones);
  }
  /* encargos: cada vendedor te pide, en orden, dos cosas; se cuentan desde que aceptas */
  var ENCARGOS = {
    tienda: [{ t: 'Abre 3 cofres escondidos por el reino', c: 'cofres', n: 3, mon: 40 }, { t: 'Acierta 20 ejercicios', c: 'aciertos', n: 20, mon: 30, item: 'pocion' }],
    sastre: [{ t: 'Cambia de aspecto 2 veces en mi taller', c: 'aspectos', n: 2, mon: 30 }, { t: 'Compra 2 cosas en la tienda', c: 'compras', n: 2, mon: 25, item: 'pergamino' }],
    biblioteca: [{ t: 'Abre los apuntes 3 veces', c: 'apuntes', n: 3, mon: 30 }, { t: 'Acierta 40 ejercicios', c: 'aciertos', n: 40, mon: 50, item: 'pocion' }],
    tablon: [{ t: 'Completa una misión diaria', c: 'diarias', n: 1, mon: 35 }, { t: 'Abre 6 cofres', c: 'cofres', n: 6, mon: 50, item: 'pergamino' }]
  };
  function encargoDe(tipo) {
    var S = Estado.get(), lista = ENCARGOS[tipo]; if (!lista) return null;
    S.enc = S.enc || {}; S.cont = S.cont || {};
    var e = S.enc[tipo] = S.enc[tipo] || { i: 0, base: null, cobrados: 0 };
    if (e.i >= lista.length) return { linea: '📋 Ya has completado todos mis encargos. ¡Gracias, ' + S.nombre + '!' };
    var q = lista[e.i], hecho = e.base === null ? 0 : (S.cont[q.c] || 0) - e.base, premio = q.mon + ' 🪙' + (q.item ? ' y 1 ' + (q.item === 'pocion' ? '🧪' : '📜') : '');
    if (e.base === null) return { linea: '📋 Tengo un encargo para ti: ' + q.t + '. Te pagaré ' + premio + '.', boton: { txt: '📋 Aceptar encargo', fn: function () { e.base = S.cont[q.c] || 0; Estado.guardar(); cerrarDialogo(); toast('📋 Encargo aceptado', q.t); } } };
    if (hecho >= q.n) return { linea: '📋 ¡Lo has conseguido! «' + q.t + '». Toma tu recompensa: ' + premio + '.', boton: { txt: '🎁 Cobrar ' + premio, cls: 'oro', fn: function () {
      Estado.dar(0, q.mon); if (q.item) S.inv[q.item]++; e.i++; e.base = null; e.cobrados++; Estado.guardar(); cerrarDialogo(); Audio2.sfx('victoria'); toast('🎁 Encargo cumplido', '+' + premio); hud(); revisarAvisos();
    } } };
    return { linea: '📋 Encargo en curso: ' + q.t + ' (' + Math.min(hecho, q.n) + '/' + q.n + ').' };
  }
  function hablarQuest(n) {
    var m = marcaNPC(n);
    if (m === 'bloq') {
      var prev = mapa(n.nivel.unidad).npcs[n.orden - 1];
      return hablar(n, ['Hmm… todavía no puedo explicarte lo mío. Antes ayuda a ' + prev.nombre + ', que está más atrás en el camino.']);
    }
    var hecho = m === 'hecha';
    var lin = hecho ? ['¡Gracias otra vez por tu ayuda con «' + n.nivel.titulo + '»! ¿Quieres repetir la práctica?'] : ['¡Hola, viajero! Los Bugs me han causado un problema: «' + n.nivel.titulo + '». ¿Me ayudas?'];
    hablar(n, lin, [
      { txt: hecho ? 'Repetir misión' : 'Ayudar', cls: 'oro', fn: function () { cerrarDialogo(); Retos.mision(n.nivel, n, despues); } },
      { txt: 'Luego', fn: cerrarDialogo }
    ]);
  }
  function despues() { hud(); revisarAvisos(); Motor.chispas(Motor.heroe.x, Motor.heroe.y, '#ffd43b', 30); Audio2.musica(mapa(regionActual).bioma); }
  /* diálogos de jefe: cada uno se burla a su manera cuando aún no estás listo y te desafía cuando sí */
  var BURLAS = {
    1: { no: ['¡Jijiji! ¿Tú? ¿Contra MÍ? Si ni has ayudado a {n} aldeano{s}…', 'Mis errores de sintaxis se comen a los novatos como tú. Vuelve cuando sepas escribir un punto y coma.'], si: ['¡Vaya, el aprendiz ha vuelto! ¡Jijiji! ¿Seguro que quieres compilarme?', 'Te advierto: un solo punto y coma olvidado y TODO se rompe.'] },
    2: { no: ['Qué patético… aún tienes {n} aldeano{s} sin ayudar. Aquí dentro el tiempo no pasa.', 'Vuelve tras aprender los bucles… o quédate dando vueltas conmigo para siempre.'], si: ['Has llegado hasta aquí… ¡y de aquí no sales! ¡Por siempre!', 'Dame tu mejor bucle, aprendiz. Te prometo que no terminará.'] },
    3: { no: ['¿Sin molde pretendes enfrentarte a mí? Te faltan {n} aldeano{s} por ayudar. ¡Fuera de mi vista!', 'Un objeto sin clase… como tú. Vuelve cuando sepas lo que eres.'], si: ['Así que sabes crear objetos. ¡Veamos si sabes DESTRUIRLOS!', 'Mi ciudad no tiene sitio para novatos. Demuéstrame lo contrario.'] },
    4: { no: ['No puedes tocar lo que ni entiendes. Te quedan {n} aldeano{s} por ayudar… abstractamente hablando.', 'Soy un fantasma: ni me ves ni me vences. Vuelve cuando sepas heredar.'], si: ['Por fin alguien con algo de abstracción. Qué aburrido iba a ser esto…', '¡Intenta instanciarme si te atreves!'] },
    5: { no: ['¡Índice fuera de límites! Y tú, fuera de MI sala. Faltan {n} aldeano{s} por ayudar. ¡Ja, ja, ja!', 'Un array de conocimientos vacío no sirve de nada. Llénalo y vuelve.'], si: ['Cuatro ojos, cuatro razones para verte caer. ¡Pasa, si te atreves!', 'Ni un paso más allá de la posición length - 1, ¿entendido?'] },
    6: { no: ['¡Glup! Hueles a novato sin ficheros. Te quedan {n} aldeano{s}. Ven a por mí cuando seas un bocado digno.', 'Si entras ahora, me comeré todos tus datos y no devolveré ni un byte.'], si: ['¡Glup! Un plato fuerte por fin… ¡Voy a devorar tu código!', 'Cierra bien tus ficheros, que no dejaré ni las migas.'] },
    7: { no: ['Heredaste las ganas, pero no el conocimiento. Aún tienes {n} aldeano{s} por ayudar. Largo.', 'Mis ancestros destrozaron a mil como tú. Vuelve cuando seas digno de un linaje.'], si: ['Heredarás… mis errores, aprendiz. Todos ellos.', 'Super no te salvará aquí. Acércate.'] },
    8: { no: ['¿EL REY DE LOS BUGS contra ti? Te faltan {n} aldeano{s}. ¡Qué insolencia! Lárgate antes de que lance una excepción.', 'NullPointerException es lo único que te espera. Vuelve cuando hayas aprendido de verdad.'], si: ['Has superado a mis generales… pero yo soy el final. NullPointerException es tu destino.', '¡Que empiece el último examen!'] }
  };
  function hablarJefe(j) {
    var jf = j.region.jefe, b = BURLAS[j.region.id] || { no: [jf.frase], si: [jf.frase] };
    var falta = mapa(regionActual).npcs.filter(function (q) { return q.tipo === 'quest' && !hecha(q.nivel); }).length;
    if (falta) {
      var lin = b.no.map(function (t) { return t.replace('{n}', falta).replace('{s}', falta === 1 ? '' : 's'); });
      Audio2.sfx('rugido');
      return hablar({}, [jf.frase].concat(lin), [{ txt: 'Volveré…', fn: cerrarDialogo }], jf);
    }
    hablar({}, [jf.frase].concat(b.si), [
      { txt: '⚔ ¡Luchar!', cls: 'oro', fn: function () {
        cerrarDialogo();
        Audio2.sfx('rugido');
        Retos.jefe(j.region, nivelesDe(regionActual), function (v) {
          if (v) { j.vencido = true; Motor.chispas(j.x + 0.5, j.y, '#ffd43b', 60); Audio2.sfx('victoria'); toast('🏆 ¡Jefe derrotado!', jf.nombre); }
          despues();
        });
      } },
      { txt: 'Prepararme más', fn: cerrarDialogo }
    ], jf);
  }
  function hablarGuia(n) {
    var S = Estado.get(), reg = Mundos.REGIONES[0];
    if (!S.tutorial) {
      S.tutorial = true; Estado.guardar();
      return hablar(n, [S.nombre + ', bienvenido a Villa Main. Soy la Maestra Main.'].concat(reg.historia, ['Los portales se abren uno a uno: derrota al jefe de cada región para llegar al siguiente. Empieza por el Valle del Hola Mundo, el primer portal de la izquierda.', 'En cada región, los aldeanos con un ❗ te piden ayuda: aprenderás con una lección, practicarás con ejercicios rápidos y después escribirás Java de verdad.']), [{ txt: '¡Vamos allá!', cls: 'oro', fn: cerrarDialogo }]);
    }
    hablar(n, ['¿Necesitas algo, ' + S.nombre + '? Puedes repasar las lecciones en la biblioteca, cambiar de aspecto con el sastre o ver tus logros en el tablón.', 'Has superado ' + Estado.contarHechos() + ' de ' + NIVELES.length + ' misiones y derrotado a ' + Estado.contarJefes() + ' de 8 jefes.'], [{ txt: 'Gracias', fn: cerrarDialogo }]);
  }

  /* ---------- Grimorio (repaso de lecciones) ---------- */
  function abrirGrimorio() {
    cerrarDialogo(); abrirApuntes(); return;
    Retos.panel.abrir();
    function lista() {
      var est = Retos.panel.estructura('📖 Grimorio: repaso de lecciones', null);
      var S = Estado.get();
      for (var u = 1; u <= 8; u++) {
        var reg = Mundos.REGIONES[u];
        est.cuerpo.appendChild(el('h4', '', u + '. ' + esc(reg.nombre) + ' <small style="color:#b9b0e6">— ' + esc(reg.tema) + '</small>'));
        var g = el('div', 'rejilla');
        nivelesDe(u).forEach(function (n) {
          var ok = !!S.hechos[n.id], it = el('div', 'item ' + (ok ? 'hecho' : 'bloq'), '<b>' + (ok ? '📜 ' : '🔒 ') + esc(n.titulo) + '</b><small>' + esc(n.apartado) + '</small>');
          if (ok) { it.style.cursor = 'pointer'; it.onclick = function () { ver(n); }; }
          g.appendChild(it);
        });
        est.cuerpo.appendChild(g);
      }
      est.pie.appendChild(boton('Cerrar', 'oro', cerrar));
    }
    function ver(n) {
      var est = Retos.panel.estructura('📜 ' + n.titulo, null);
      est.cuerpo.appendChild(el('div', 'tarjeta', '<h4>' + esc(n.desbloquea || n.titulo) + '</h4>' + n.teoria));
      est.cuerpo.firstChild.style.cssText = 'background:#241c47;border:2px solid #4a3d99;border-radius:12px;padding:14px 18px;font-size:17px;line-height:1.5';
      est.pie.appendChild(boton('◀ Volver', '', lista));
    }
    function cerrar() { Retos.cerrar(); Motor.bloquear(false); }
    lista();
  }

  /* ---------- Logros y estadísticas ---------- */
  function abrirLogros() {
    cerrarDialogo(); Retos.panel.abrir();
    var est = Retos.panel.estructura('🏆 Tablón de logros', null), S = Estado.get(), nx = Estado.nivelXP(S.xp);
    est.cuerpo.appendChild(el('div', 'mision', '<b class="t">' + esc(S.nombre) + ' · Nivel ' + nx.nivel + '</b>' + Estado.contarHechos() + ' / ' + NIVELES.length + ' misiones · ' + Estado.contarJefes() + ' / 8 jefes · ' + S.monedas + ' 🪙'));
    var g = el('div', 'rejilla'); g.style.marginTop = '14px';
    Estado.LOGROS.forEach(function (l) { var ok = !!S.logros[l.id]; var oculto = l.secreto && !ok; g.appendChild(el('div', 'item ' + (ok ? 'hecho' : 'bloq'), '<b>' + (ok ? '🏆 ' : '🔒 ') + (oculto ? '???' : esc(l.nombre)) + '</b><small>' + (oculto ? 'Logro secreto: descúbrelo jugando.' : esc(l.desc)) + '</small>')); });
    est.cuerpo.appendChild(g);
    est.pie.appendChild(boton('Cerrar', 'oro', function () { Retos.cerrar(); Motor.bloquear(false); }));
  }

  /* ---------- Sastre (aspecto del héroe) ---------- */
  var ROPAS = ['#4263eb', '#e8590c', '#2b8a3e', '#c2255c', '#7048e8', '#0c8599', '#f08c00', '#343a40'];
  var PIELES = ['#ffd7ad', '#f1c27d', '#d9a066', '#c68642', '#8d5524', '#ffe0bd'];
  var PELOS = ['#4a3320', '#1e1e1e', '#b5651d', '#e0b04a', '#c0392b', '#aaaaaa', '#2b6cb0'];
  var SOMBREROS = [['mago', 'Mago'], ['gorra', 'Gorra'], ['casco', 'Casco'], ['corona', 'Corona'], ['paja', 'Paja'], ['capucha', 'Capucha'], ['cocinero', 'Cocinero'], ['fiesta', 'Fiesta'], ['gorro', 'Papá Noel'], ['reno', 'Reno'], ['elfo', 'Elfo'], ['acebo', 'Acebo'], ['bruja', 'Bruja'], ['calabaza', 'Calabaza'], ['sol', 'Gafas de sol'], ['flores', 'Flores'], ['ninguno', 'Sin sombrero']];
  var PEINADOS = [['corto', 'Corto'], ['largo', 'Largo'], ['melena', 'Melena'], ['calvo', 'Calvo']];
  function abrirSastre() {
    cerrarDialogo(); Retos.panel.abrir();
    var S = Estado.get(), a = Object.assign({}, S.aspecto), nombre = S.nombre; a.mascota = S.mascota || ''; a.colorNombre = S.colorNombre || '';
    var est = Retos.panel.estructura('🧵 Sastre Rizos: tu aspecto', null);
    var w = el('div', 'sastre'), cv = el('canvas'); cv.width = 16; cv.height = 24; var cx = cv.getContext('2d');
    var ctl = el('div');
    function pintar() { cx.clearRect(0, 0, 16, 24); cx.imageSmoothingEnabled = false; cx.drawImage(Sprites.personaje(a), 0, 4, 16, 24, 0, 0, 16, 24); cv.style.imageRendering = 'pixelated'; }
    function fila(titulo, vals, clave, color) {
      ctl.appendChild(el('h5', '', titulo));
      var d = el('div', 'colores');
      vals.forEach(function (v) {
        var b = el('button'); var val = color ? v : v[0]; b.title = color ? '' : v[1];
        if (color) b.style.background = v; else { b.textContent = v[1]; b.style.cssText = 'width:auto;padding:0 12px;background:#3d3080;color:#fff;font:inherit'; }
        if (a[clave] === val) b.classList.add('sel');
        b.onclick = function () { a[clave] = val; if (clave === 'sombrero') a.baston = val === 'mago'; Array.prototype.forEach.call(d.children, function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); pintar(); Audio2.sfx('clic'); };
        d.appendChild(b);
      });
      ctl.appendChild(d);
    }
    var ni = el('input'); ni.type = 'text'; ni.maxLength = 14; ni.value = nombre; ni.oninput = function () { nombre = ni.value; };
    ni.addEventListener('keydown', function (e) { e.stopPropagation(); });
    ctl.appendChild(el('h5', '', 'Nombre')); ctl.appendChild(ni);
    fila('Ropa', ROPAS, 'ropa', true); fila('Piel', PIELES, 'piel', true); fila('Pelo', PELOS, 'pelo', true); fila('Peinado', PEINADOS, 'peinado'); fila('Sombrero', SOMBREROS.filter(function (h) { return Extras.tengoSombrero(h[0]); }), 'sombrero');
    function poseidos(tipo, f) { return Extras.TIENDA.filter(function (t) { return t.tipo === tipo && S.comprado[t.id]; }).map(f); }
    var capas = poseidos('capa', function (t) { return t.id.split(':')[1]; });
    if (capas.length) { ctl.appendChild(el('h5', '', 'Capa')); var dc = el('div', 'colores'); [''].concat(capas).forEach(function (v) { var b = el('button'); if (v) b.style.background = v; else { b.textContent = '✕'; b.style.cssText = 'background:#3d3080;color:#fff'; } if ((a.capa || '') === v) b.classList.add('sel'); b.onclick = function () { a.capa = v; Array.prototype.forEach.call(dc.children, function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); pintar(); Audio2.sfx('clic'); }; dc.appendChild(b); }); ctl.appendChild(dc); }
    var masc = poseidos('mascota', function (t) { return [t.id.split(':')[1], t.ico]; });
    if (masc.length) fila('Mascota', [['', 'Ninguna']].concat(masc), 'mascota');
    var cols = poseidos('color', function (t) { return t.id.split(':')[1]; });
    if (cols.length) { ctl.appendChild(el('h5', '', 'Color del nombre')); var dn = el('div', 'colores'); [''].concat(cols).forEach(function (v) { var b = el('button'); if (v) b.style.background = v; else { b.textContent = '✕'; b.style.cssText = 'background:#3d3080;color:#fff'; } if ((a.colorNombre || '') === v) b.classList.add('sel'); b.onclick = function () { a.colorNombre = v; Array.prototype.forEach.call(dn.children, function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); Audio2.sfx('clic'); }; dn.appendChild(b); }); ctl.appendChild(dn); }
    w.appendChild(cv); w.appendChild(ctl); est.cuerpo.appendChild(w); pintar();
    est.pie.appendChild(boton('Cancelar', '', function () { Retos.cerrar(); Motor.bloquear(false); }));
    est.pie.appendChild(boton('Guardar', 'oro', function () {
      var masc2 = a.mascota, col2 = a.colorNombre; delete a.mascota; delete a.colorNombre; if (JSON.stringify(S.aspecto) !== JSON.stringify(a)) Estado.cuenta('aspectos'); S.mascota = masc2; S.colorNombre = col2; Motor.ponerMascota(masc2); S.aspecto = a; var nn = (nombre || '').replace(/\s+/g, ' ').trim(); if (nn === S.nombre) {} else if (Nombres.valido(nn)) S.nombre = nn; else toast('Nombre no válido', 'Se queda «' + S.nombre + '». Usa 2-14 letras o números y sin palabras feas.'); Estado.guardar(); Motor.ponerAspecto(a); hud(); Retos.cerrar(); Motor.bloquear(false); Audio2.sfx('ok');
    }));
  }


  /* ---------- Apuntes (visor tipo web) ---------- */
  function abrirApuntes(unidad) {
    Estado.cuenta('apuntes');
    Motor.bloquear(true);
    Apuntes.alCerrar(function () { Motor.bloquear(!enJuego || dialogoAbierto); });
    Apuntes.alPracticar(function (id) {
      var n = NIVELES.filter(function (x) { return x.id === id; })[0];
      Retos.mision(n, { nombre: 'Maestra Main' }, function () { Motor.bloquear(true); hud(); Apuntes.refrescar(); });
    });
    Apuntes.abrir(unidad || 1);
  }

  /* ---------- Prácticas guiadas (todo abierto, sin combates) ---------- */
  function abrirPracticas(unidad) {
    Retos.panel.abrir(); var S = Estado.get();
    if (!unidad) { var sig = NIVELES.filter(function (n) { return !S.hechos[n.id]; })[0]; unidad = sig ? sig.unidad : 1; }
    var est = Retos.panel.estructura('🧭 Prácticas guiadas', null);
    est.cuerpo.appendChild(el('div', 'sub-q', 'Elige un tema: te guío paso a paso (lección → ejercicios → código con pistas). Aquí está todo abierto, repite lo que quieras.'));
    var p = el('div', 'pestanas');
    for (var u = 1; u <= 8; u++) (function (u) {
      var b = el('button', u === unidad ? 'sel' : ''); b.textContent = u + '. ' + Mundos.REGIONES[u].tema; b.onclick = function () { abrirPracticas(u); }; p.appendChild(b);
    })(u);
    est.cuerpo.appendChild(p);
    var g = el('div', 'rejilla'), marcado = false;
    nivelesDe(unidad).forEach(function (n) {
      var e = S.hechos[n.id] || 0, es = e ? '⭐'.repeat(e) : 'Sin hacer', sig = !e && !marcado; if (sig) marcado = true;
      var it = el('div', 'item practica' + (e ? ' hecho' : '') + (sig ? ' sig' : ''), '<b>' + esc(n.titulo) + '</b><small>' + esc(n.apartado) + ' · ' + es + (sig ? ' · ➜ siguiente' : '') + '</small>');
      it.onclick = function () { Audio2.sfx('clic'); Retos.mision(n, { nombre: 'Maestra Main' }, function () { hud(); abrirPracticas(unidad); }); };
      g.appendChild(it);
    });
    est.cuerpo.appendChild(g);
    est.pie.appendChild(boton('Volver', 'oro', function () { Retos.cerrar(); Motor.bloquear(!enJuego); }));
  }

  /* ---------- Ajustes ---------- */
  function abrirAjustes(volver, pestana) {
    Retos.panel.abrir(); var S = Estado.get(), A = S.ajustes;
    var est = Retos.panel.estructura('⚙ Ajustes', null);
    var pest = el('div', 'pestanas'), cont = el('div'), TABS = [['sonido', '🔊 Sonido y música'], ['juego', '🎮 Juego'], ['partida', '💾 Partida'], ['info', 'ℹ Información']], actual = pestana || 'sonido';
    function deslizador(txt, clave, extra) {
      var d = el('div', 'ajuste', '<label>' + txt + '</label>'), i = el('input'), v = el('span'); v.style.cssText = 'min-width:44px;text-align:right;font-weight:700';
      i.type = 'range'; i.min = 0; i.max = 1; i.step = 0.05; i.value = A[clave]; v.textContent = Math.round(A[clave] * 100) + '%';
      i.oninput = function () { A[clave] = +i.value; v.textContent = Math.round(A[clave] * 100) + '%'; Audio2.ajustar(); Estado.guardar(); };
      i.onchange = function () { Audio2.sfx(extra || 'clic'); };
      d.appendChild(i); d.appendChild(v); cont.appendChild(d);
    }
    function interruptor(txt, clave, alCambiar) {
      var b = boton('', '', function () { A[clave] = !A[clave]; pintaB(); Estado.guardar(); alCambiar && alCambiar(); });
      function pintaB() { b.textContent = txt + ': ' + (A[clave] ? 'SÍ ✔' : 'NO'); b.className = 'btn' + (A[clave] ? ' ok' : ''); }
      pintaB(); b.style.margin = '4px 8px 4px 0'; cont.appendChild(b);
    }
    function opciones(titulo, clave, lista, alCambiar) {
      cont.appendChild(el('h5', '', titulo)); var f = el('div', 'pestanas');
      lista.forEach(function (o) {
        var b = el('button', '', o[1]); if (A[clave] === o[0]) b.classList.add('sel');
        b.onclick = function () { A[clave] = o[0]; Estado.guardar(); Array.prototype.forEach.call(f.children, function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); Audio2.sfx('clic'); alCambiar && alCambiar(o[0]); };
        f.appendChild(b);
      }); cont.appendChild(f);
    }
    function seccion(t) { var h = el('h5', '', t); h.style.cssText = 'margin-top:16px;font-size:17px;color:#ffd43b'; cont.appendChild(h); }
    function pinta() {
      cont.innerHTML = '';
      Array.prototype.forEach.call(pest.children, function (b, k) { b.classList.toggle('sel', TABS[k][0] === actual); });
      if (actual === 'sonido') {
        deslizador('Volumen general', 'general'); deslizador('Música', 'musica'); deslizador('Efectos', 'sonido', 'ok');
        interruptor('🔇 Silenciar todo', 'silencio', function () { Audio2.ajustar(); });
        interruptor('🌿 Sonido ambiente y pasos', 'ambiente');
        seccion('Pista de música');
        cont.appendChild(el('div', 'sub-q', 'Elige qué música suena siempre, o déjala en automática para que cambie con cada región. El combate contra jefes siempre tiene su propia música.'));
        var f = el('div', 'pestanas');
        Audio2.PISTAS.forEach(function (o) {
          var b = el('button', '', o[1]); if ((A.pista || 'auto') === o[0]) b.classList.add('sel');
          b.onclick = function () { A.pista = o[0]; Estado.guardar(); Array.prototype.forEach.call(f.children, function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); if (o[0] === 'ninguna') Audio2.refrescar(); else { Audio2.refrescar(); Audio2.musica(o[0] === 'auto' ? (JQ.regionActual ? JQ.regionActual() : 'villa') : o[0]); } };
          f.appendChild(b);
        }); cont.appendChild(f);
      } else if (actual === 'juego') {
        opciones('Velocidad del texto de los diálogos', 'texto', [['lento', 'Lenta'], ['normal', 'Normal'], ['rapido', 'Rápida']]);
        interruptor('🟢 Contar como jugador conectado (anónimo)', 'online');
        interruptor('😌 Modo relajado (la dificultad no sube con el nivel)', 'facil');
        opciones('Ciclo día / noche', 'diaNoche', [['auto', '🕒 Según tu hora'], ['dia', '☀ Siempre día'], ['noche', '🌙 Siempre noche']]);
        seccion('Pantalla');
        var fs = boton('🖥 Pantalla completa (F11)', '', function () { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) {} });
        cont.appendChild(fs);
        if (window.actualizador && window.actualizador.presencia) {
          seccion('Discord');
          interruptor('🎮 Mostrar «Jugando a Reino del Código» en Discord', 'discord', function () { presenciaDiscord(); });
        }
        seccion('Controles');
        cont.appendChild(el('div', 'tarjeta', '<b>Moverse:</b> flechas o WASD · <b>Correr:</b> Shift · <b>Hablar / entrar:</b> E, Espacio o Enter · <b>Menú:</b> Esc<br><b>Mando:</b> palanca o cruceta para moverse, A para hablar, X para correr, Start para el menú.<br><b>Editor de código:</b> escribe <code>sout</code>, <code>for</code>, <code>if</code>, <code>while</code>, <code>main</code> o <code>sc</code> y pulsa Tab.'));
      } else if (actual === 'partida') {
        cont.appendChild(el('div', 'sub-q', 'Tu partida se guarda sola en este ordenador. Exporta una copia para tener una copia de seguridad o pasarla a otro PC.'));
        var f2 = el('div'); f2.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin:10px 0';
        f2.appendChild(boton('💾 Exportar partida', '', function () { Extras.exportar(); }));
        f2.appendChild(boton('📂 Importar partida', '', function () { Extras.importar(); }));
        f2.appendChild(boton('☁ Nube con código', '', function () { Retos.cerrar(); Extras.nube(); }));
        f2.appendChild(boton('📤 Compartir mi progreso', '', function () { Extras.compartir(); }));
        cont.appendChild(f2);
        seccion('Copias automáticas');
        var cps = Estado.copias();
        if (!cps.length) cont.appendChild(el('div', 'sub-q', 'Aún no hay copias automáticas. Se crean solas mientras juegas (una cada 15 minutos, las 3 últimas).'));
        cps.forEach(function (c, ci) {
          var o = {}; try { o = JSON.parse(c.d); } catch (e) {}
          var row = el('div', 'ajuste', '<label>' + new Date(c.t).toLocaleString() + ' · nivel ' + Estado.nivelXP(o.xp || 0).nivel + ' · ' + Object.keys(o.hechos || {}).length + ' misiones</label>');
          row.appendChild(boton('↩ Restaurar', '', function (b) { if (b.dataset.seguro) { Estado.restaurar(ci); mapas = {}; Retos.cerrar(); mostrarTitulo(); } else { b.dataset.seguro = 1; b.textContent = '¿Seguro? Pulsa otra vez'; } }));
          cont.appendChild(row);
        });
        seccion('Zona peligrosa');
        var br = boton('🗑 Borrar partida', '', function (b) { if (b.dataset.seguro) { Estado.reiniciar(); mapas = {}; Retos.cerrar(); mostrarTitulo(); } else { b.dataset.seguro = 1; b.textContent = '¿Seguro? Pulsa otra vez'; } });
        cont.appendChild(br);
      } else {
        cont.appendChild(el('div', 'tarjeta', '<h4>Reino del Código</h4>Versión del juego: <b>' + Extras.version() + '</b><br>Las actualizaciones se descargan solas: la Maestra Main te avisará cuando haya una nueva.'));
        var f3 = el('div'); f3.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin:10px 0';
        f3.appendChild(boton('✨ Novedades', '', function () { Retos.cerrar(); Extras.novedades(true); }));
        f3.appendChild(boton('🐞 Reportar un fallo', '', function () { Retos.cerrar(); Extras.reportar(); }));
        f3.appendChild(boton('👥 Clasificación', '', function () { Retos.cerrar(); Extras.clasificacion(function () { abrirAjustes(volver, 'info'); }); }));
        cont.appendChild(f3);
      }
    }
    TABS.forEach(function (t) { var b = el('button', '', t[1]); b.onclick = function () { actual = t[0]; Audio2.sfx('clic'); pinta(); }; pest.appendChild(b); });
    est.cuerpo.appendChild(pest); est.cuerpo.appendChild(cont); pinta();
    est.pie.appendChild(boton('Cerrar', 'oro', function () { Retos.cerrar(); if (volver) volver(); else Motor.bloquear(!enJuego); }));
  }

  /* ---------- Pausa ---------- */
  function pintaPerfilPausa() {
    var S = Estado.get(), n = Estado.nivelXP(S.xp), pc = Math.min(100, Math.round(n.actual / n.siguiente * 100));
    var nom = String(S.nombre).replace(/[<>&]/g, '');
    $('#pausa-perfil').innerHTML = '<div class="pp-fila"><b>' + nom + '</b><span>Nivel ' + n.nivel + '</span></div>' + (window.Portal && Portal.tituloActual() ? '<div class="pp-xp">« ' + Portal.tituloActual() + ' »</div>' : '') +
      '<div class="pp-barra"><i style="width:' + pc + '%"></i></div><div class="pp-xp">' + n.actual + ' / ' + n.siguiente + ' XP</div>' +
      '<div class="pp-datos"><span>Monedas ' + (S.monedas || 0) + '</span><span>Misiones ' + Estado.contarHechos() + '/63</span><span>Jefes ' + Estado.contarJefes() + '/8</span><span>Racha ' + Estado.racha() + '</span></div>';
  }
  function pausa(abrir) {
    pausaAbierta = abrir; $('#pausa').classList.toggle('oculto', !abrir);
    if (abrir) pintaPerfilPausa();
    Motor.bloquear(abrir || dialogoAbierto);
  }
  $('#btn-menu').onclick = function () { if (enJuego && !dialogoAbierto && $('#panel').classList.contains('oculto')) pausa(!pausaAbierta); };
  Motor.on('escape', function () {
    if (!enJuego) return;
    if (!$('#panel').classList.contains('oculto')) return Retos.salirAtajo();
    if (dialogoAbierto) return cerrarDialogo();
    pausa(!pausaAbierta);
  });
  document.querySelectorAll('#pausa [data-a]').forEach(function (b) {
    b.onclick = function () {
      Audio2.sfx('clic'); var a = b.dataset.a;
      if (a === 'seguir') pausa(false);
      else if (a === 'entreno') { pausa(false); Entreno.hub(); }
      else if (a === 'portal') { pausa(false); Portal.abrir(); }
      else if (a === 'grimorio') { pausa(false); abrirGrimorio(); }
      else if (a === 'logros') { pausa(false); abrirLogros(); }
      else if (a === 'clasif') { pausa(false); Extras.clasificacion(function () { pausa(true); }); }
      else if (a === 'ajustes') { pausa(false); abrirAjustes(function () { pausa(true); }); }
      else if (a === 'titulo') { pausa(false); mostrarTitulo(); }
    };
  });

  /* ---------- Título ---------- */
  function pintaPerfilTitulo() {
    var S = Estado.get(), p = $('#tit-perfil');
    if (S.nuevo) { p.innerHTML = ''; return; }
    var n = Estado.nivelXP(S.xp), pc = Math.min(100, Math.round(n.actual / n.siguiente * 100));
    p.innerHTML = '<div class="pp-fila"><b>' + String(S.nombre).replace(/[<>&]/g, '') + '</b><span>Nivel ' + n.nivel + '</span></div><div class="pp-barra"><i style="width:' + pc + '%"></i></div>' +
      '<small>' + Estado.contarHechos() + '/63 misiones · ' + Estado.contarJefes() + '/8 jefes · ' + (S.monedas || 0) + ' monedas</small>';
  }
  function mostrarTitulo() {
    enJuego = false; Motor.bloquear(true);
    $('#titulo').classList.remove('oculto'); $('#hud').classList.add('oculto'); $('#aviso-cerca').classList.add('oculto');
    var rc = Estado.racha(), dh = Estado.get().diaria === Estado.hoy();
    $('#titulo-racha').textContent = rc || !dh ? 'Racha: ' + rc + (rc === 1 ? ' día' : ' días') + (dh ? ' · misión diaria hecha ✓' : ' · ¡tienes la misión diaria pendiente!') : '';
    $('#t-continuar').style.display = Estado.get().nuevo ? 'none' : '';
    $('#t-nueva').classList.toggle('oro', !!Estado.get().nuevo);
    pintaPerfilTitulo();
    var m = mapa(0); Motor.cargar(m); marcarCofres(); Audio2.musica('menu');
  }
  /* aviso anónimo cada minuto para el contador de jugadores conectados (se puede desactivar en Ajustes) */
  var latidoOn = false;
  function latido() {
    if (latidoOn) return; latidoOn = true;
    function ping() {
      var A = Estado.get().ajustes; if (A.online === false || document.hidden || !enJuego) return;
      try { fetch('https://reinodelcodigo.vercel.app/api/online', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: Extras.uid(), via: window.actualizador ? 'app' : 'web' }), keepalive: true }).catch(function () {}); } catch (e) {}
    }
    ping(); setInterval(ping, 60000);
  }
  /* El nombre sale en el ranking público: nadie puede quedarse con «Aprendiz». Se pide al empezar (y a quien aún lo tenga así). */
  function nombreValido(n) { return Nombres.valido(n); }
  function pedirNombre(listo) {
    var S = Estado.get();
    if (S.nombre && S.nombre !== 'Aprendiz') { listo(); return; }
    cerrarDialogo(); Motor.bloquear(true);
    var vel = el('div'); vel.style.cssText = 'position:fixed;inset:0;z-index:900;background:#0c0818cc;display:flex;align-items:center;justify-content:center;padding:16px';
    var tarj = el('div'); tarj.style.cssText = 'width:100%;max-width:400px;background:linear-gradient(180deg,#2a2152,#1c1540);border:3px solid #6a58c9;border-radius:20px;padding:22px 24px 20px;box-shadow:0 18px 50px #000a;text-align:center';
    tarj.appendChild(el('div', '', '<b style="font-size:24px">¿Cómo te llamas?</b>'));
    tarj.appendChild(el('div', '', 'Tu nombre aparece en el <b>ranking público</b>.<br>De 2 a 14 letras o números.')).style.cssText = 'margin:8px 0 14px;font-size:15px;color:#b9b0e6;line-height:1.4';
    var ni = el('input'); ni.type = 'text'; ni.maxLength = 14; ni.placeholder = 'Tu nombre'; ni.style.cssText = 'font:inherit;font-size:20px;text-align:center;background:#120c28;border:2px solid #4a3d99;color:#fff;border-radius:12px;padding:10px 14px;width:100%;user-select:text;outline:none';
    ni.onfocus = function () { ni.style.borderColor = '#ffd43b'; }; ni.onblur = function () { ni.style.borderColor = '#4a3d99'; };
    var er = el('div', '', ''); er.style.cssText = 'color:#ff8787;min-height:20px;margin:8px 0 6px;font-size:14px';
    var ok = Retos.panel.boton('Empezar', 'oro', function () {
      var n = ni.value.replace(/\s+/g, ' ').trim();
      if (!nombreValido(n)) { er.textContent = !Nombres.forma(n) ? 'Usa de 2 a 14 letras o números.' : 'Ese nombre no está permitido: elige otro.'; Audio2.sfx('mal'); return; }
      S.nombre = n; Estado.guardar(); hud(); vel.remove(); Motor.bloquear(false); Audio2.sfx('ok'); listo();
    });
    ok.style.cssText += ';width:100%;padding:10px 0;font-size:18px';
    ni.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') ok.click(); });
    ni.addEventListener('keyup', function (e) { e.stopPropagation(); });
    tarj.appendChild(ni); tarj.appendChild(er); tarj.appendChild(ok); vel.appendChild(tarj); document.body.appendChild(vel);
    setTimeout(function () { ni.focus(); }, 50);
  }
  function empezar(nueva) {
    Audio2.init();
    if (nueva) { Estado.reiniciar(); mapas = {}; }
    var S = Estado.get(); S.nuevo = false; Estado.guardar();
    Motor.ponerAspecto(S.aspecto); Motor.ponerMascota(S.mascota);
    $('#titulo').classList.add('oculto'); $('#hud').classList.remove('oculto');
    enJuego = true; hud(); latido();
    irA(0, null, true);
    pedirNombre(function () {
      if (nueva) setTimeout(function () { var g = mapa(0).npcs.filter(function (q) { return q.tipo === 'guia'; })[0]; hablarGuia(g); }, 300);
      else setTimeout(function () { Extras.novedades(); }, 400);
    });
    if (window.Navidad && Navidad.activa() && S.navVisto !== Navidad.anio()) { S.navVisto = Navidad.anio(); Estado.guardar(); setTimeout(function () { toast('¡Feliz Navidad!', 'Villa Main se ha llenado de nieve. Papá Noel te espera en la plaza con regalos.'); }, 4200); }
  }
  $('#t-nueva').onclick = function () {
    Audio2.init(); Audio2.sfx('clic');
    if (!Estado.get().nuevo && !confirm('Ya tienes una partida guardada. ¿Empezar una nueva y borrarla?')) return;
    empezar(true);
  };
  $('#t-continuar').onclick = function () { Audio2.init(); Audio2.sfx('clic'); empezar(false); };
  $('#t-apuntes').onclick = function () { Audio2.init(); Audio2.sfx('clic'); abrirApuntes(); };
  $('#t-practicas').onclick = function () { Audio2.init(); Audio2.sfx('clic'); abrirPracticas(); };
  $('#t-entreno').onclick = function () { Audio2.init(); Audio2.sfx('clic'); Entreno.hub(); };
  
  $('#t-ajustes').onclick = function () { Audio2.init(); abrirAjustes(function () { Motor.bloquear(true); }); };

  function mostrarTituloRacha() {
    var rc = Estado.racha(), dh = Estado.get().diaria === Estado.hoy();
    $('#titulo-racha').textContent = rc || !dh ? 'Racha: ' + rc + (rc === 1 ? ' día' : ' días') + (dh ? ' · misión diaria hecha ✓' : ' · ¡tienes la misión diaria pendiente!') : '';
  }

  /* ---------- Arranque ---------- */
  function arranque() {
    var hay = Estado.cargar();
    Motor.init($('#mundo'));
    var ic = $('#ico-moneda').getContext('2d'); ic.imageSmoothingEnabled = false; ic.drawImage(Sprites.icono('moneda'), 0, 0);
    Motor.ponerAspecto(Estado.get().aspecto); Motor.ponerMascota(Estado.get().mascota);
    Extras.init({ hud: hud });
    Entreno.init({ salir: function () { Motor.bloquear(!enJuego || dialogoAbierto); mostrarTituloRacha(); }, hud: hud });
    var vt = document.createElement('div'); vt.id = 'titulo-version'; vt.textContent = (/^\d/.test(String(Extras.version())) ? 'v' : '') + Extras.version(); $('#titulo').appendChild(vt);
    mostrarTitulo();
    document.addEventListener('click', function () { Audio2.init(); }, { once: true });
  }
  window.JQ = { regionActual: function () { return mapa(regionActual).bioma; }, irA: irA, mapa: mapa, Estado: Estado, empezar: empezar, hablarGuia: hablarGuia, nivelesDe: nivelesDe }; /* ayudas para pruebas */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranque); else arranque();
})();
