/* ============================================================
   PORTAL DE MINIJUEGOS
   · Contrarreloj con bonus · minijuegos por tipo (predecir, huecos, ordenar, arreglar)
   · Historias con consecuencias (decides leyendo código; tus errores y aciertos cambian el final)
   · Meta diaria (barra en el HUD) · Colección de cosméticos y títulos que se ganan jugando
   Solo usa lo que ya se ha visto en las unidades: variables, operadores, condicionales y bucles.
   ============================================================ */
(function (root) {
  'use strict';
  var P = Retos.panel, el = P.el, esc = P.esc, boton = Retos.boton, estructura = Retos.estructura, mezclar = Retos.mezclar;
  function S() { return Estado.get(); }
  function por() { var s = S(); s.portal = s.portal || {}; return s.portal; }
  function hist(id) { var s = S(); s.hist = s.hist || {}; return (s.hist[id] = s.hist[id] || { veces: 0, perfecto: 0, fin: {}, marcas: {} }); }

  /* ---------- aviso flotante ---------- */
  function toast(txt) {
    var t = document.getElementById('toast-portal');
    if (!t) { t = el('div'); t.id = 'toast-portal'; document.body.appendChild(t); }
    t.innerHTML = txt; t.classList.add('visible'); clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('visible'); }, 4200);
  }

  /* ---------- estado del portal del mapa: se despierta con las lecciones ---------- */
  var REG_NOM = ['', 'Valle del Hola Mundo', 'Bosque de las Decisiones', 'Ciudad de los Objetos', 'Torre de las Clases', 'Almacén de las Cuevas', 'Río de los Ficheros', 'Montañas de la Herencia', 'Fortaleza de los Datos'];
  var ESTADOS = ['Dormido', 'Despertando', 'Brillando', 'Estable', 'Cálido', 'Ardiente', 'Radiante', 'Casi completo', 'Pleno'];
  function fase() {
    var h = S().hechos || {}, n = 0, sig = 0, hechosSig = 0, totSig = 0, alguno = false;
    NIVELES.forEach(function (l) { if (h[l.id]) alguno = true; });
    for (var u = 1; u <= 8; u++) {
      var ls = NIVELES.filter(function (l) { return l.unidad === u; }), ok = ls.filter(function (l) { return h[l.id]; }).length;
      if (ok === ls.length && ls.length) n = u; else { sig = u; hechosSig = ok; totSig = ls.length; break; }
    }
    return { n: n, abierto: alguno, sig: sig, hechos: hechosSig, total: totSig, estado: ESTADOS[n], pleno: n >= 8 };
  }
  function revisaFase() {
    var f = fase(), s = S();
    if (s.faseP === undefined) { s.faseP = f.n; return; }
    if (f.n > s.faseP) { s.faseP = f.n; Estado.guardar(); toast('🌀 <b>¡El portal de práctica se ilumina!</b><br>Runa ' + f.n + ' encendida: ' + REG_NOM[f.n] + '. Estado: ' + f.estado + '.<br><small>Ya tienes más ejercicios y minijuegos disponibles.</small>'); Audio2.sfx('nivel'); }
  }

  /* ---------- meta diaria ---------- */
  function pintaMeta() {
    var b = document.querySelector('#hud-meta'); if (!b) return;
    var m = Estado.metaDe(); b.querySelector('b').textContent = Math.min(m.n, Estado.META_OBJ) + '/' + Estado.META_OBJ;
    b.classList.toggle('hecha', !!m.ok);
    revisaFase();
  }
  Estado.alMeta(function (m, nueva, prem) {
    pintaMeta();
    if (nueva) { toast('🎯 <b>¡Meta diaria cumplida!</b> +' + prem.xp + ' XP · +' + prem.mon + ' 🪙' + (prem.extra ? '<br>' + prem.extra : '')); Audio2.sfx('victoria'); }
    revisarColeccion();
  });

  /* ============================================================
     COLECCIÓN
     ============================================================ */
  var TITULOS = { duende: 'Duende de Navidad', amigo: 'Amigo del troll', minero: 'Minero de oro', mercader: 'Mercader astuto', relampago: 'Relámpago', constante: 'Constante', archivista: 'Archivista', cazabugs: 'Cazador de bugs', cerebrito: 'Cerebrito', imparable: 'Imparable', maestro: 'Maestro del reino' };
  function perf(id) { return !!hist(id).perfecto; }
  function terminadas() { return ['puente', 'mina', 'mercado'].every(function (id) { return hist(id).veces > 0 && (hist(id).fin.heroe || hist(id).fin.paso); }); }
  function noel() { return (S().noel && S().noel.n) || 0; }
  function mejor() { return por().mejor || 0; }
  function repasos() { return (S().cont && S().cont.repasos) || 0; }
  function metaTot() { return (S().meta && S().meta.tot) || 0; }
  function metaMax() { return (S().meta && S().meta.max) || 0; }
  /* id tipo «tipo:valor» (igual que la tienda: así el sastre los reconoce); titulo: «titulo:clave» */
  var COSM = [
    { id: 'sombrero:gorro', tipo: 'Sombrero', ico: '🎅', nombre: 'Gorro de Papá Noel', cond: 'Habla con Papá Noel en la plaza (Navidad)', ok: function () { return noel() >= 1; } },
    { id: 'titulo:duende', tipo: 'Título', ico: '🧝', nombre: TITULOS.duende, cond: '5 regalos de Papá Noel (Navidad)', ok: function () { return noel() >= 5; }, prog: function () { return Math.min(5, noel()) + '/5'; } },
    { id: 'capa:#e9f2fb', tipo: 'Capa', ico: '☃️', nombre: 'Capa de nieve', cond: '10 regalos de Papá Noel (Navidad)', ok: function () { return noel() >= 10; }, prog: function () { return Math.min(10, noel()) + '/10'; } },
    { id: 'sombrero:fiesta', tipo: 'Sombrero', ico: '🎉', nombre: 'Sombrero de fiesta', cond: 'Cumple 5 metas diarias', ok: function () { return metaTot() >= 5; }, prog: function () { return Math.min(5, metaTot()) + '/5'; } },
    { id: 'sombrero:cocinero', tipo: 'Sombrero', ico: '👨‍🍳', nombre: 'Gorro de cocinero', cond: 'Final perfecto en «El mercado del reino»', ok: function () { return perf('mercado'); } },
    { id: 'capa:#1a1b41', tipo: 'Capa', ico: '🌌', nombre: 'Capa de la noche', cond: 'Racha de 7 días con la misión diaria', ok: function () { return S().racha >= 7; }, prog: function () { return Math.min(7, Estado.racha()) + '/7'; } },
    { id: 'capa:#e8590c', tipo: 'Capa', ico: '🔥', nombre: 'Capa de brasas', cond: '10 aciertos en una Contrarreloj', ok: function () { return mejor() >= 10; }, prog: function () { return Math.min(10, mejor()) + '/10'; } },
    { id: 'capa:#74c0fc', tipo: 'Capa', ico: '❄️', nombre: 'Capa de hielo', cond: '30 repasos acertados', ok: function () { return repasos() >= 30; }, prog: function () { return Math.min(30, repasos()) + '/30'; } },
    { id: 'mascota:robot', tipo: 'Mascota', ico: '🤖', nombre: 'Mascota: robot', cond: '15 aciertos en una Contrarreloj', ok: function () { return mejor() >= 15; }, prog: function () { return Math.min(15, mejor()) + '/15'; } },
    { id: 'mascota:zorro', tipo: 'Mascota', ico: '🦊', nombre: 'Mascota: zorro', cond: 'Termina las 3 historias', ok: terminadas },
    { id: 'color:#e599f7', tipo: 'Color de nombre', ico: '💜', nombre: 'Nombre violeta', cond: '3 metas diarias seguidas', ok: function () { return metaMax() >= 3; }, prog: function () { return Math.min(3, metaMax()) + '/3'; } },
    { id: 'titulo:amigo', tipo: 'Título', ico: '🧌', nombre: TITULOS.amigo, cond: 'Final perfecto en «El puente del troll»', ok: function () { return perf('puente'); } },
    { id: 'titulo:minero', tipo: 'Título', ico: '⛏', nombre: TITULOS.minero, cond: 'Final perfecto en «La mina de los números»', ok: function () { return perf('mina'); } },
    { id: 'titulo:mercader', tipo: 'Título', ico: '🛍', nombre: TITULOS.mercader, cond: 'Final perfecto en «El mercado del reino»', ok: function () { return perf('mercado'); } },
    { id: 'titulo:relampago', tipo: 'Título', ico: '⚡', nombre: TITULOS.relampago, cond: '12 aciertos en una Contrarreloj', ok: function () { return mejor() >= 12; }, prog: function () { return Math.min(12, mejor()) + '/12'; } },
    { id: 'titulo:constante', tipo: 'Título', ico: '📆', nombre: TITULOS.constante, cond: '5 metas diarias seguidas', ok: function () { return metaMax() >= 5; }, prog: function () { return Math.min(5, metaMax()) + '/5'; } },
    { id: 'titulo:archivista', tipo: 'Título', ico: '📚', nombre: TITULOS.archivista, cond: '50 repasos acertados', ok: function () { return repasos() >= 50; }, prog: function () { return Math.min(50, repasos()) + '/50'; } },
    { id: 'titulo:cazabugs', tipo: 'Título', ico: '🐞', nombre: TITULOS.cazabugs, cond: '20 errores arreglados en Caza-errores', ok: function () { return (por().bugs || 0) >= 20; }, prog: function () { return Math.min(20, por().bugs || 0) + '/20'; } },
    { id: 'titulo:cerebrito', tipo: 'Título', ico: '🧠', nombre: TITULOS.cerebrito, cond: 'Acierta 100 ejercicios', ok: function () { return ((S().cont || {}).aciertos || 0) >= 100; }, prog: function () { return Math.min(100, (S().cont || {}).aciertos || 0) + '/100'; } },
    { id: 'titulo:imparable', tipo: 'Título', ico: '🔥', nombre: TITULOS.imparable, cond: 'Racha de 14 días', ok: function () { return S().racha >= 14; }, prog: function () { return Math.min(14, Estado.racha()) + '/14'; } },
    { id: 'titulo:maestro', tipo: 'Título', ico: '🎓', nombre: TITULOS.maestro, cond: 'Llega al nivel 10', ok: function () { return Estado.nivelXP(S().xp).nivel >= 10; } }
  ];
  function revisarColeccion() {
    var s = S(); s.cosm = s.cosm || {}; s.comprado = s.comprado || {}; var nuevos = [];
    COSM.forEach(function (c) {
      if (s.cosm[c.id] || !c.ok()) return;
      s.cosm[c.id] = 1; if (c.tipo !== 'Título') s.comprado[c.id] = 1; nuevos.push(c);
    });
    if (nuevos.length) { Estado.guardar(); toast('🎒 <b>¡Nuevo en tu colección!</b><br>' + nuevos.map(function (c) { return c.ico + ' ' + esc(c.nombre); }).join(' · ')); Audio2.sfx('nivel'); }
    return nuevos.length;
  }
  function tituloActual() { var s = S(); return s.titulo && TITULOS[s.titulo] ? TITULOS[s.titulo] : ''; }

  function coleccion() {
    revisarColeccion();
    var est = estructura('🎒 Colección', null), s = S(), tienda = Extras.TIENDA.filter(function (t) { return t.tipo !== 'inv' && !t.ganado && (!t.nav || Navidad.activa() || S().comprado[t.id]); });
    var tot = COSM.length + tienda.length, tengo = COSM.filter(function (c) { return s.cosm[c.id]; }).length + tienda.filter(function (t) { return s.comprado[t.id]; }).length;
    est.cuerpo.appendChild(el('div', 'sub-q', 'Tienes <b>' + tengo + ' de ' + tot + '</b>. Los cosméticos se ponen con el <b>sastre Rizos</b>; los <b>títulos</b> se eligen aquí y aparecen bajo tu nombre en el menú.'));
    var bar = el('div', 'pp-barra'); bar.innerHTML = '<i style="width:' + Math.round(tengo / tot * 100) + '%"></i>'; bar.style.margin = '6px 0 12px'; est.cuerpo.appendChild(bar);
    est.cuerpo.appendChild(el('h4', '', '🏅 Se ganan jugando'));
    var g = el('div', 'rejilla');
    COSM.forEach(function (c) {
      var ya = !!s.cosm[c.id], esT = c.tipo === 'Título', puesto = esT && s.titulo === c.id.split(':')[1];
      var d = el('div', 'item' + (ya ? ' hecho' : ' bloq') + (esT && ya ? ' practica' : ''), '<b>' + (ya ? c.ico : '🔒') + ' ' + esc(c.nombre) + (puesto ? ' ✔ puesto' : '') + '</b><small>' + c.tipo + '<br>' + (ya ? (esT ? (puesto ? 'Pulsa para quitarlo' : 'Pulsa para ponértelo') : '✔ Conseguido') : esc(c.cond) + (c.prog ? ' · <b>' + c.prog() + '</b>' : '')) + '</small>');
      if (esT && ya) d.onclick = function () { s.titulo = puesto ? '' : c.id.split(':')[1]; Estado.guardar(); Audio2.sfx('clic'); coleccion(); };
      g.appendChild(d);
    });
    est.cuerpo.appendChild(g);
    est.cuerpo.appendChild(el('h4', '', '🛒 Se compran en la tienda'));
    var g2 = el('div', 'rejilla');
    tienda.forEach(function (t) { var ya = !!s.comprado[t.id]; g2.appendChild(el('div', 'item' + (ya ? ' hecho' : ' bloq'), '<b>' + (ya ? t.ico : '🔒') + ' ' + esc(t.nombre) + '</b><small>' + (ya ? '✔ Comprado' : t.precio + ' 🪙 en el Mercader') + '</small>')); });
    est.cuerpo.appendChild(g2);
    est.pie.appendChild(boton('Volver al portal', 'oro', abrir));
  }

  /* ============================================================
     MINIJUEGOS
     ============================================================ */
  function nivelesPosibles() { var tope = Entreno.unidadMax(); return NIVELES.filter(function (n) { return n.unidad <= tope; }); }
  function itemsDeTipo(tipo, cuantos) {
    var out = [];
    mezclar(nivelesPosibles()).forEach(function (n) { if (out.length >= cuantos) return; var o = mezclar(Entreno.itemsDeNivel(n).filter(function (i) { return i.tipo === tipo; }))[0]; if (o) out.push(o); });
    return out;
  }
  var ARCADES = {
    predecir: { ico: '🔮', nombre: 'Predice la salida', desc: '¿Qué imprime este código? 5 rondas.' },
    huecos: { ico: '🧩', nombre: 'Rellena los huecos', desc: 'Completa el código que falta. 5 rondas.' },
    ordenar: { ico: '📑', nombre: 'Ordena el código', desc: 'Pon las líneas en el orden correcto. 5 rondas.' },
    arreglar: { ico: '🐞', nombre: 'Caza-errores', desc: 'Encuentra y arregla el fallo. 5 rondas.' }
  };
  function arcade(tipo) {
    var A = ARCADES[tipo], items = itemsDeTipo(tipo, 5);
    if (!items.length) { toast('Aún no hay ejercicios de este tipo para tu nivel.'); return abrir(); }
    Entreno.sesion({ titulo: A.ico + ' ' + A.nombre, items: items, volver: abrir, fin: function (r) {
      var p = por(); p.arcade = p.arcade || {}; var a = (p.arcade[tipo] = p.arcade[tipo] || { n: 0, mejor: 0 }); a.n++; a.mejor = Math.max(a.mejor, r.bien);
      if (tipo === 'arreglar') p.bugs = (p.bugs || 0) + r.bien;
      var perfecto = r.bien === r.total, xp = r.bien * 5 + 5, mon = r.bien + (perfecto ? 8 : 0);
      Estado.cuenta('minijuegos');
      var nuevos = revisarColeccion();
      Entreno.finPantalla(A.ico + ' ' + A.nombre, r.bien + ' de ' + r.total + ' a la primera' + (perfecto ? ' · ¡perfecto!' : ''), xp, mon, perfecto ? '🎁 Bonus por ronda perfecta: +8 🪙' : 'Acierta todas a la primera para llevarte el bonus.', abrir, 'Volver al portal', { txt: '🔁 Jugar otra vez', fn: function () { arcade(tipo); } });
      void nuevos;
    } });
  }

  /* Contrarreloj: 60 segundos, un intento por pregunta, premios por tramos y doble la primera vez del día */
  var TRAMOS = [[6, 10, '⭐ 6 aciertos: +10 🪙'], [10, 20, '⭐⭐ 10 aciertos: +20 🪙'], [15, 40, '⭐⭐⭐ 15 aciertos: +40 🪙']];
  function contrarreloj() {
    var items = [];
    mezclar(nivelesPosibles()).forEach(function (n) { var o = mezclar(Entreno.itemsDeNivel(n))[0]; if (o) items.push(o); });
    for (var k = 0; k < 14; k++) items.push(Entreno.itemLogica());
    items = mezclar(items).slice(0, 45);
    Entreno.sesion({ titulo: '⏱ Contrarreloj', items: items, unico: true, segundos: 60, volver: abrir, fin: function (r) {
      var p = por(), s = S(), doble = p.rel !== Estado.hoy(); p.rel = Estado.hoy();
      var record = r.bien > (p.mejor || 0); p.mejor = Math.max(p.mejor || 0, r.bien); p.partidas = (p.partidas || 0) + 1;
      var xp = r.bien * 3, mon = r.bien, lineas = [];
      TRAMOS.forEach(function (t) { if (r.bien >= t[0]) { mon += t[1]; lineas.push(t[2]); } });
      if (doble && r.bien > 0) { xp *= 2; mon *= 2; lineas.push('⚡ Primera Contrarreloj de hoy: <b>premio doble</b>'); }
      if (record && r.bien > 0) lineas.push('🏆 ¡Nuevo récord personal!');
      Estado.cuenta('minijuegos'); void s;
      revisarColeccion();
      Entreno.finPantalla('⏱ Contrarreloj', r.bien + ' aciertos' + (r.motivo === 'tiempo' ? ' · ¡se acabó el tiempo!' : ''), xp, mon, (lineas.join('<br>') || 'Responde rápido: cada fallo te quita un hueco y no hay segunda oportunidad.') + '<br><small>Récord: ' + p.mejor + ' aciertos</small>', abrir, 'Volver al portal', { txt: '🔁 Otra vez', fn: contrarreloj });
    } });
  }

  /* ============================================================
     HISTORIAS CON CONSECUENCIAS
     Cada escena es un código y una pregunta. Acertar sigue el buen camino; fallar cuesta un corazón y cambia lo que ocurre después.
     ============================================================ */
  var HISTORIAS = [
    { id: 'puente', unidad: 2, ico: '🌉', titulo: 'El puente del troll', tema: 'Condicionales (if / else)',
      intro: 'Un troll guarda el único puente hacia la aldea de Villa Main. No pide dinero: pide que entiendas las reglas que lleva escritas en su libro… en código. Si fallas, se enfada.',
      memoria: 'El troll te recuerda: «¡Ah, el listillo de la otra vez! Hoy te dejo un corazón extra».', bonus: 'amigo',
      escenas: [
        { txt: 'El troll te enseña su primera regla y gruñe: «¿Qué te diré si vienes con 5 monedas?»', cod: 'int monedas = 5;\nif (monedas >= 10) {\n    System.out.println("Pasas");\n} else {\n    System.out.println("Vuelve");\n}', q: '¿Qué dice el troll?', o: ['Pasas', 'Vuelve', 'No dice nada', 'Da error'], c: 1, e: '5 no es mayor o igual que 10: la condición es falsa y se ejecuta el else.', ok: 'El troll alza una ceja: «Vaya, sabes leer». Te deja acercarte al puente.', mal: 'Te lanzas a pagar sin mirar la regla y el troll se ríe de ti. Pierdes un corazón.' },
        { txt: 'Segunda regla, y esta vez con tres caminos. «¿Cómo me dirijo a alguien de 12 años?»', cod: 'int edad = 12;\nif (edad < 12) {\n    System.out.println("pequeño");\n} else if (edad < 18) {\n    System.out.println("joven");\n} else {\n    System.out.println("adulto");\n}', q: '¿Qué imprime?', o: ['pequeño', 'joven', 'adulto', 'No imprime nada'], c: 1, e: '12 < 12 es falso; 12 < 18 es verdadero, así que se queda en el primer else if: «joven».', ok: 'El troll asiente, medio sonriendo. «Este sí que atiende».', mal: 'Te equivocas y el troll te hace repetir la reverencia. Pierdes un corazón.', malSig: 'El troll, ya molesto, te mira con desconfianza.' },
        { txt: 'Llegáis al centro del puente. El troll saca dos llaves: una de oro y un permiso real.', cod: 'boolean llave = true;\nboolean permiso = false;\nif (llave && permiso) {\n    System.out.println("abre");\n} else {\n    System.out.println("cierra");\n}', q: '¿Qué ocurre con la puerta?', o: ['abre', 'cierra', 'abre y cierra', 'Error'], c: 1, e: 'Con && tienen que cumplirse las dos condiciones. Falta el permiso, así que se ejecuta el else.', ok: '«Sin permiso no se pasa», dices. El troll abre su guardia: ya le caes bien.', mal: 'Fuerzas la puerta pensando que se abre y te llevas un golpe. Pierdes un corazón.' },
        { txt: 'El troll propone un juego de dados: «Gano si sale 1 o 3. Ha salido el 3.»', cod: 'int dado = 3;\nif (dado == 1 || dado == 3) {\n    System.out.println("gana el troll");\n} else {\n    System.out.println("pierde el troll");\n}', q: '¿Qué imprime?', o: ['gana el troll', 'pierde el troll', 'No imprime nada', 'Da error'], c: 0, e: 'Con || basta con que se cumpla una de las dos. dado == 3 es verdadero, así que gana el troll.', ok: '«¡Bien visto! Gano yo», ríe el troll, y aun así te guiña un ojo.', mal: 'Aseguras que el troll pierde y él se ofende. Pierdes un corazón.' },
        { txt: 'Último enigma. Si lo resuelves, el troll te abre el puente para siempre.', cod: 'int x = 15;\nif (x > 10 && x < 20) {\n    System.out.println("dentro");\n} else {\n    System.out.println("fuera");\n}', q: '¿Qué imprime?', o: ['fuera', 'dentro', 'dentro fuera', 'No imprime nada'], c: 1, e: '15 es mayor que 10 y menor que 20: las dos condiciones son verdaderas.', ok: '¡Correcto! El enigma se deshace como niebla.', mal: 'Fallas el último enigma, a un paso de cruzar. Pierdes un corazón.' }
      ],
      finales: {
        heroe: { t: '🏆 Amigo del troll', txt: 'Sin un solo error. El troll te nombra su amigo, te abre el puente para siempre y te regala una historia que contar. Desde ahora, cuando vuelvas, te recibirá con un corazón extra.', xp: 50, mon: 30 },
        paso: { t: '🌉 Cruzas por los pelos', txt: 'Has cruzado el puente, aunque con algún golpe. El troll refunfuña pero te deja pasar. Vuelve y hazlo mejor: un final perfecto tiene premio.', xp: 25, mon: 15 },
        derrota: { t: '💥 Te echan del puente', txt: 'Te quedas sin corazones y el troll te devuelve a la orilla de un empujón. «¡Vuelve cuando sepas leer!», grita. Puedes intentarlo otra vez.', xp: 8, mon: 3 }
      } },
    { id: 'mina', unidad: 2, ico: '⛏', titulo: 'La mina de los números', tema: 'Bucles (for / while)',
      intro: 'El minero Pico necesita ayuda: su mina está llena de máquinas controladas por bucles y el mapa del tesoro está protegido por ellas. Si calculas bien lo que hacen, llegarás al filón.',
      memoria: 'Pico te saluda: «¡La mejor minera del reino! Llevas casco de repuesto: un corazón extra».', bonus: 'minero',
      escenas: [
        { txt: 'La primera vagoneta suma lo que lleva en cada vuelta. Pico te pregunta cuánto carbón llevará.', cod: 'int suma = 0;\nfor (int i = 1; i <= 3; i++) {\n    suma += i;\n}\nSystem.out.println(suma);', q: '¿Qué imprime?', o: ['3', '6', '123', '9'], c: 1, e: 'suma va 0 + 1 + 2 + 3 = 6. El for repite con i = 1, 2 y 3.', ok: 'La vagoneta llega justo con 6 cargas. «¡Cuentas bien!»', mal: 'Calculas mal y la vagoneta se atasca. Pierdes un corazón.' },
        { txt: 'Un montacargas baja mientras quede peso. Pico quiere saber en qué piso se queda.', cod: 'int piso = 10;\nwhile (piso > 7) {\n    piso--;\n}\nSystem.out.println(piso);', q: '¿Qué imprime?', o: ['10', '8', '7', '6'], c: 2, e: 'Baja de 10 a 9, 8 y 7. Cuando vale 7 la condición piso > 7 deja de cumplirse y sale del bucle.', ok: '¡Se detiene justo en el piso 7! Pico celebra.', mal: 'Pides parar en el piso equivocado y el montacargas se bloquea. Pierdes un corazón.' },
        { txt: 'Una cinta numera piedras, pero un sensor la detiene cuando ve la tercera piedra falsa.', cod: 'for (int i = 1; i <= 5; i++) {\n    if (i == 3) {\n        break;\n    }\n    System.out.print(i + " ");\n}', q: '¿Qué imprime?', o: ['1 2 ', '1 2 3 ', '1 2 4 5 ', '3 '], c: 0, e: 'break sale del bucle en cuanto i vale 3, antes de imprimirlo. Solo salen 1 y 2.', ok: '«¡Se para en la tercera!», gritas. Las piedras falsas quedan fuera.', mal: 'Te confundes con el break y dejas pasar una piedra falsa. Pierdes un corazón.' },
        { txt: 'Un taladro avanza de dos en dos metros. Pico duda de cuántas veces golpeará.', cod: 'int golpes = 0;\nfor (int i = 0; i < 10; i += 2) {\n    golpes++;\n}\nSystem.out.println(golpes);', q: '¿Qué imprime?', o: ['10', '4', '5', '6'], c: 2, e: 'i vale 0, 2, 4, 6 y 8: son 5 vueltas, así que golpes = 5.', ok: 'Cinco golpes exactos y la pared cede. ¡Brilla algo detrás!', mal: 'Calculas mal los golpes y el taladro se pasa de largo. Pierdes un corazón.' },
        { txt: 'El filón final duplica el oro en cada tanda. Si aciertas la cantidad, la cueva se abre.', cod: 'int oro = 1;\nfor (int i = 0; i < 3; i++) {\n    oro = oro * 2;\n}\nSystem.out.println(oro);', q: '¿Qué imprime?', o: ['6', '8', '4', '9'], c: 1, e: 'oro: 1 → 2 → 4 → 8. Se duplica tres veces.', ok: '¡8 pepitas! La cueva se ilumina de oro.', mal: 'Fallas el cálculo y la cueva se derrumba un poco. Pierdes un corazón.' }
      ],
      finales: {
        heroe: { t: '🏆 Minero de oro', txt: 'Sin ningún error. Pico te regala su mapa secreto y te nombra Minero de oro del reino. La próxima vez bajarás con un casco de repuesto: un corazón extra.', xp: 50, mon: 30 },
        paso: { t: '⛏ Sales con algo de oro', txt: 'Has llegado al filón, aunque con algún derrumbe. Sales con unas pepitas y con ganas de repetirlo sin errores.', xp: 25, mon: 15 },
        derrota: { t: '🪨 Derrumbe', txt: 'Te quedas sin corazones y la mina se derrumba. Pico te saca a rastras. «Otra vez será», dice. Puedes intentarlo de nuevo.', xp: 8, mon: 3 }
      } },
    { id: 'mercado', unidad: 1, ico: '🛍', titulo: 'El mercado del reino', tema: 'Variables y operadores',
      intro: 'Es día de mercado en Villa Main y la cocinera Brasa necesita a alguien que haga las cuentas sin equivocarse. Los precios y las cantidades están en el libro de cuentas, en Java.',
      memoria: 'Brasa te recibe: «¡Mi contable favorito! Hoy te invito a un corazón extra de suerte».', bonus: 'mercader',
      escenas: [
        { txt: 'Brasa compra 3 cestas de manzanas a 4 monedas cada una. ¿Cuánto paga en total?', cod: 'int cestas = 3;\nint precio = 4;\nSystem.out.println(cestas * precio);', q: '¿Qué imprime?', o: ['7', '12', '34', '1'], c: 1, e: '3 * 4 = 12. El operador * multiplica.', ok: '«¡12 monedas!», dices. Brasa cuenta y le salen los mismos números.', mal: 'Te lías con las cuentas y Brasa paga de más. Pierdes un corazón.' },
        { txt: 'Brasa tenía 20 monedas y se gasta 7 en especias. ¿Cuánto le queda?', cod: 'int dinero = 20;\ndinero -= 7;\nSystem.out.println(dinero);', q: '¿Qué imprime?', o: ['27', '13', '7', '20'], c: 1, e: 'dinero -= 7 es lo mismo que dinero = dinero - 7: 20 - 7 = 13.', ok: '«Quedan 13», confirmas. Brasa guarda las monedas con una sonrisa.', mal: 'Apuntas mal el cambio y Brasa se queda corta de monedas. Pierdes un corazón.' },
        { txt: 'Hay que repartir 17 manzanas entre 5 cestas. ¿Cuántas van en cada una y cuántas sobran?', cod: 'int reparto = 17 / 5;\nint sobra = 17 % 5;\nSystem.out.println(reparto + " " + sobra);', q: '¿Qué imprime?', o: ['3 2', '3.4 0', '4 2', '2 3'], c: 0, e: 'Con enteros, 17 / 5 da 3 (sin decimales) y 17 % 5 es el resto: 2.', ok: '«¡3 por cesta y sobran 2!». Brasa se come las dos que sobran.', mal: 'Reparto mal las manzanas y se caen al suelo. Pierdes un corazón.' },
        { txt: 'Hay que rotular un cartel: «2 peras». Brasa te da el código del cartel.', cod: 'String fruta = "pera";\nint n = 2;\nSystem.out.println(n + " " + fruta);', q: '¿Qué muestra el cartel?', o: ['n fruta', '2 pera', 'pera 2', '2pera'], c: 1, e: 'Se muestra el valor de n (2), un espacio y el valor de fruta (pera): «2 pera».', ok: 'El cartel queda perfecto: «2 pera».', mal: 'El cartel sale mal escrito y nadie entiende qué se vende. Pierdes un corazón.' },
        { txt: 'Último encargo: dos puestos se han intercambiado los precios y hay que dejarlos bien.', cod: 'int a = 3;\nint b = 5;\nint t = a;\na = b;\nb = t;\nSystem.out.println(a + " " + b);', q: '¿Qué imprime?', o: ['3 5', '5 3', '5 5', '3 3'], c: 1, e: 'Es el intercambio con una variable auxiliar: t guarda el valor de a, a recibe b y b recibe t.', ok: '¡Cada precio en su sitio! El mercado entero aplaude.', mal: 'Cambias mal los precios y los puestos se enfadan. Pierdes un corazón.' }
      ],
      finales: {
        heroe: { t: '🏆 Mercader astuto', txt: 'Ni un fallo en las cuentas. Brasa te regala su gorro de cocinero y te nombra Mercader astuto. La próxima vez tendrás un corazón extra.', xp: 50, mon: 30 },
        paso: { t: '🛍 Mercado salvado', txt: 'Has hecho las cuentas con algún tropiezo, pero el mercado sigue adelante. Intenta un final sin errores para llevarte el premio gordo.', xp: 25, mon: 15 },
        derrota: { t: '🧾 Cuentas imposibles', txt: 'Te quedas sin corazones y el mercado cierra sin cuadrar. Brasa te da una palmadita y te pide que lo repitas.', xp: 8, mon: 3 }
      } }
  ];

  function historias() {
    Entreno.limpiar(); P.abrir();
    var est = estructura('📖 Historias', null);
    est.cuerpo.appendChild(el('div', 'sub-q', 'Lee el código, decide y mira qué pasa. <b>Cada fallo te cuesta un corazón y cambia la historia</b>; con un final perfecto te llevas premios y la historia te recordará la próxima vez.'));
    var g = el('div', 'rejilla'); g.style.gridTemplateColumns = 'repeat(auto-fill, minmax(300px, 1fr))';
    HISTORIAS.forEach(function (h) {
      var d = hist(h.id), fin = Object.keys(d.fin).length;
      var it = el('div', 'item practica' + (d.perfecto ? ' hecho' : ' sig'), '<b style="font-size:19px">' + h.ico + ' ' + esc(h.titulo) + (d.perfecto ? ' 🏆' : '') + '</b><small style="font-size:14px">' + esc(h.tema) + '<br>' + (d.veces ? 'Finales vistos: ' + fin + '/3 · Jugada ' + d.veces + (d.veces === 1 ? ' vez' : ' veces') : 'Sin jugar todavía') + '</small>');
      if (Entreno.unidadMax() < h.unidad) { it.className = 'item bloq'; it.innerHTML = '<b style="font-size:19px">🔒 ' + esc(h.titulo) + '</b><small style="font-size:14px">Se abre al empezar la región «' + REG_NOM[h.unidad] + '»</small>'; it.style.padding = '16px 18px'; g.appendChild(it); return; }
      it.style.padding = '16px 18px'; it.onclick = function () { Audio2.sfx('clic'); empezar(h); }; g.appendChild(it);
    });
    est.cuerpo.appendChild(g);
    est.pie.appendChild(boton('Volver al portal', 'oro', abrir));
  }
  function corazones(n, max) { var s = ''; for (var i = 0; i < max; i++) s += i < n ? '❤️' : '🖤'; return s; }
  function empezar(h) {
    var d = hist(h.id), extra = d.marcas[h.bonus] ? 1 : 0, vidas = 3 + extra;
    var est = estructura(h.ico + ' ' + h.titulo, null);
    est.cuerpo.appendChild(el('div', 'tarjeta', '<h4>📜 Historia</h4>' + esc(h.intro)));
    if (extra) est.cuerpo.appendChild(el('div', 'mision', '<b class="t">🤝 Te recuerdan</b>' + esc(h.memoria)));
    est.cuerpo.appendChild(el('div', 'sub-q', 'Corazones: ' + corazones(vidas, vidas) + ' · ' + h.escenas.length + ' escenas · ' + esc(h.tema)));
    est.pie.appendChild(boton('Atrás', '', historias));
    est.pie.appendChild(boton('¡Empezar! ▶', 'oro', function () { escena(h, 0, vidas, vidas, 0, false); }));
  }
  function escena(h, i, vidas, max, aciertos, previoMal) {
    if (i >= h.escenas.length) return terminar(h, vidas, max, aciertos);
    var sc = h.escenas[i], est = estructura(h.ico + ' ' + h.titulo + ' · ' + (i + 1) + '/' + h.escenas.length, null);
    var x = boton('✕ Salir', '', historias); x.style.padding = '4px 12px'; est.cab.appendChild(x);
    var c = el('div'); c.appendChild(el('div', 'sub-q', 'Corazones: ' + corazones(vidas, max)));
    c.appendChild(el('div', 'tarjeta', (previoMal && sc.malSig ? '<i>' + esc(sc.malSig) + '</i><br>' : '') + esc(sc.txt)));
    var cod = el('div', 'codigo'); sc.cod.split('\n').forEach(function (l, k) { var f = el('div', 'l'); f.innerHTML = '<i>' + (k + 1) + '</i><span>' + esc(l) + '</span>'; cod.appendChild(f); }); c.appendChild(cod);
    c.appendChild(el('div', 'sub-q', '<b>' + esc(sc.q) + '</b>'));
    var o = el('div', 'opciones'), hecho = false, orden = mezclar(sc.o.map(function (t, k) { return k; }));
    orden.forEach(function (k) {
      var b = el('button', 'opcion'); b.textContent = sc.o[k];
      b.onclick = function () {
        if (hecho) return; hecho = true;
        var ok = k === sc.c; b.classList.add(ok ? 'ok' : 'mal');
        Array.prototype.forEach.call(o.children, function (bb, n) { if (orden[n] === sc.c) bb.classList.add('ok'); });
        Audio2.sfx(ok ? 'ok' : 'mal');
        var v2 = ok ? vidas : vidas - 1;
        est.cuerpo.appendChild(el('div', 'explicacion mision', '<b class="t">' + (ok ? '✔ Bien' : '✘ Fallo') + '</b>' + esc(ok ? sc.ok : sc.mal) + '<br><small>' + esc(sc.e) + '</small>' + (ok ? '' : '<br>Corazones: ' + corazones(Math.max(0, v2), max))));
        est.pie.appendChild(boton(v2 <= 0 ? 'Ver qué pasa… ▶' : i + 1 >= h.escenas.length ? 'Ver el final ▶' : 'Continuar ▶', ok ? 'ok' : '', function () { if (v2 <= 0) terminar(h, 0, max, aciertos); else escena(h, i + 1, v2, max, aciertos + (ok ? 1 : 0), !ok); }));
      };
      o.appendChild(b);
    });
    c.appendChild(o); est.cuerpo.appendChild(c);
  }
  function terminar(h, vidas, max, aciertos) {
    var d = hist(h.id), clave = vidas <= 0 ? 'derrota' : (vidas >= max ? 'heroe' : 'paso'), F = h.finales[clave];
    var repetido = !!d.fin[clave]; d.veces++; d.fin[clave] = (d.fin[clave] || 0) + 1;
    var xp = repetido ? Math.max(2, Math.round(F.xp / 4)) : F.xp, mon = repetido ? Math.max(1, Math.round(F.mon / 4)) : F.mon;
    var extra = F.txt + (repetido ? '<br><small>Ya habías visto este final: premio reducido.</small>' : '');
    if (clave === 'heroe') { d.perfecto = 1; d.marcas[h.bonus] = 1; extra += '<br>🤝 <b>La historia te recordará:</b> la próxima vez empezarás con un corazón extra.'; }
    Estado.cuenta('historias'); Estado.guardar();
    var nuevos = revisarColeccion();
    Entreno.finPantalla(h.ico + ' ' + h.titulo, F.t, xp, mon, extra + (nuevos ? '<br>🎒 ¡Has desbloqueado algo para tu colección!' : ''), historias, 'Más historias', { txt: '🔁 Jugar otra vez', fn: function () { empezar(h); } });
    void aciertos;
  }

  /* ============================================================
     PORTAL (menú)
     ============================================================ */
  function abrir() {
    Entreno.limpiar(); P.abrir(); revisarColeccion();
    var est = estructura('🎮 Portal de minijuegos', null), s = S(), p = por(), m = Estado.metaDe(), obj = Estado.META_OBJ;
    var met = el('div', 'meta-caja' + (m.ok ? ' hecha' : ''), '<b>🎯 Meta diaria: ' + Math.min(m.n, obj) + ' / ' + obj + ' ejercicios</b>' + (m.ok ? ' <span>✔ ¡cumplida!</span>' : '') +
      '<div class="pp-barra"><i style="width:' + Math.min(100, Math.round(m.n / obj * 100)) + '%"></i></div>' +
      '<small>Cada ejercicio que completes (misiones, entrenamiento o minijuegos) cuenta. Racha de metas: <b>' + (m.u === Estado.hoy() || m.u === Estado.ayer() ? m.rc : 0) + '</b> día(s) · Metas cumplidas: <b>' + (m.tot || 0) + '</b></small>');
    var f = fase(), runas = ''; for (var r = 1; r <= 8; r++) runas += r <= f.n ? '🔷' : '▫️';
    est.cuerpo.appendChild(el('div', 'meta-caja', '<b>🌀 Estado del portal: ' + f.estado + '</b> · ' + f.n + '/8 runas<br><span style="letter-spacing:3px;font-size:18px">' + runas + '</span><br><small>' + (f.pleno ? 'El portal está al máximo: todas las regiones completadas.' : 'Siguiente runa: termina todas las misiones de <b>' + REG_NOM[f.sig] + '</b> (' + f.hechos + '/' + f.total + '). Cada runa mejora el portal en el mapa y desbloquea más ejercicios.') + '</small>'));
    est.cuerpo.appendChild(met);
    var g = el('div', 'rejilla'); g.style.gridTemplateColumns = 'repeat(auto-fill, minmax(290px, 1fr))';
    var rel = p.rel !== Estado.hoy();
    var cartas = [
      ['⏱ Contrarreloj', '60 segundos, un intento por pregunta · Récord: ' + (p.mejor || 0) + (rel ? ' · ⚡ premio doble hoy' : ''), contrarreloj, true]
    ];
    Object.keys(ARCADES).forEach(function (t) { var a = ARCADES[t], st = (p.arcade || {})[t]; cartas.push([a.ico + ' ' + a.nombre, a.desc + (st ? ' · Mejor: ' + st.mejor + '/5' : ''), function () { arcade(t); }]); });
    var hs = HISTORIAS.filter(function (h) { return hist(h.id).perfecto; }).length;
    cartas.push(['📖 Historias con consecuencias', hs + '/3 con final perfecto · tus errores cambian lo que pasa', historias, !hs]);
    var pen = Estado.pendientesRepaso().length;
    cartas.push(['🔁 Repaso inteligente', pen ? 'Hoy te tocan ' + pen + ' temas' : 'Nada pendiente hoy', Entreno.repaso, pen > 0]);
    var cs = COSM.filter(function (c) { return s.cosm && s.cosm[c.id]; }).length;
    cartas.push(['🎒 Colección', cs + '/' + COSM.length + ' conseguidos jugando · ' + (tituloActual() ? 'Título: ' + tituloActual() : 'elige un título'), coleccion]);
    cartas.forEach(function (c) {
      var it = el('div', 'item practica' + (c[3] ? ' sig' : ''), '<b style="font-size:19px">' + c[0] + '</b><small style="font-size:14px">' + c[1] + '</small>');
      it.style.padding = '16px 18px'; it.onclick = function () { Audio2.sfx('clic'); c[2](); }; g.appendChild(it);
    });
    est.cuerpo.appendChild(g);
    est.pie.appendChild(boton('🧠 Entrenamiento', '', Entreno.hub));
    est.pie.appendChild(boton('Cerrar', 'oro', Entreno.salirTodo));
  }

  root.Portal = { fase: fase, abrir: abrir, pintaMeta: pintaMeta, revisarColeccion: revisarColeccion, tituloActual: tituloActual, toast: toast, HISTORIAS: HISTORIAS, COSM: COSM };
})(window);
