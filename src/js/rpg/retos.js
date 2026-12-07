/* ============================================================
   RETOS: las pantallas de práctica
   · Misión de un aldeano: Lección → Práctica rápida → Reto de código → Recompensa.
   · Combate contra un jefe: preguntas rápidas (cada fallo cuesta un corazón) + reto final de código.
   Tipos de ejercicio: predecir lo que imprime, rellenar huecos, ordenar líneas, arreglar errores y escribir código.
   ============================================================ */
(function (root) {
  'use strict';
  var panel, caja;
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function mezclar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function icono(n, px) { var c = el('canvas'); c.width = 12; c.height = 12; c.getContext('2d').drawImage(Sprites.icono(n), 0, 0); if (px) { c.style.width = c.style.height = px + 'px'; } return c; }

  function abrir() {
    panel = $('#panel'); caja = $('#panel-caja');
    caja.innerHTML = ''; panel.classList.remove('oculto');
    Motor.bloquear(true);
  }
  var salirFn = null; /* si hay una misión o un combate en curso, permite salir a mitad */
  function cerrar() { salirFn = null; panel.classList.add('oculto'); caja.innerHTML = ''; }
  function estructura(titulo, pasos, act) {
    caja.innerHTML = '';
    var cab = el('div', 'p-cab'), h = el('h3'); h.textContent = titulo; cab.appendChild(h);
    if (pasos) {
      var p = el('div', 'paso');
      pasos.forEach(function (n, i) { p.appendChild(el('span', i === act ? 'act' : i < act ? 'ya' : '', (i < act ? '✓ ' : '') + n)); });
      cab.appendChild(p);
    }
    if (salirFn && !/^(¡Misión cumplida|¡Jefe derrotado|Has caído)/.test(titulo)) {
      var x = el('button', 'btn p-salir', '✕ Salir'), armado = false, fnSalir = salirFn;
      x.onclick = function () {
        if (armado) { Audio2.sfx('clic'); return fnSalir(); }
        armado = true; x.textContent = '¿Seguro? Pulsa otra vez'; x.classList.add('peligro');
        setTimeout(function () { armado = false; x.textContent = '✕ Salir'; x.classList.remove('peligro'); }, 3500);
      };
      cab.appendChild(x);
    }
    var cuerpo = el('div', 'p-cuerpo'), pie = el('div', 'p-pie');
    caja.appendChild(cab); caja.appendChild(cuerpo); caja.appendChild(pie);
    return { cab: cab, cuerpo: cuerpo, pie: pie };
  }
  function boton(txt, cls, fn) { var b = el('button', 'btn ' + (cls || '')); b.textContent = txt; b.onclick = function () { Audio2.sfx('clic'); fn(b); }; return b; }
  function mensaje(pie, txt, tipo) {
    var m = $('.msg', pie);
    if (!m) { m = el('div', 'msg'); pie.insertBefore(m, pie.firstChild); }
    m.className = 'msg ' + (tipo || ''); m.textContent = txt;
  }

  /* ---------- Código con números de línea ---------- */
  function verCodigo(codigo, errLinea) {
    var d = el('div', 'codigo');
    codigo.replace(/\n$/, '').split('\n').forEach(function (l, i) {
      var f = el('div', 'l' + (errLinea === i + 1 ? ' err' : ''));
      f.innerHTML = '<i>' + (i + 1) + '</i><span>' + esc(l) + '</span>';
      d.appendChild(f);
    });
    return d;
  }
  function entradaTxt(e) { return e ? '<div class="sub-q">Entrada del teclado: <code>' + esc(e.replace(/\n/g, ' ↵ ')) + '</code></div>' : ''; }

  /* ---------- Mini retos ---------- */
  function miniPredecir(c, d, nivel, res) {
    c.appendChild(el('div', 'titulo-q', '🔮 ¿Qué imprime este programa?'));
    c.appendChild(el('div', 'sub-q', 'Piensa como el ordenador, línea por línea.'));
    c.appendChild(verCodigo(d.codigo));
    if (d.entrada) c.appendChild(el('div', '', entradaTxt(d.entrada)));
    var o = el('div', 'opciones'), hecho = false;
    d.opciones.forEach(function (t, i) {
      var b = el('button', 'opcion'); b.textContent = t;
      b.onclick = function () {
        if (hecho) return;
        if (i === d.correcta) { hecho = true; b.classList.add('ok'); res(true); }
        else { b.classList.add('mal'); b.disabled = true; res(false, function () { hecho = true; o.children[d.correcta].classList.add('ok'); }); }
      };
      o.appendChild(b);
    });
    c.appendChild(o);
  }
  function miniHuecos(c, d, nivel, res) {
    c.appendChild(el('div', 'titulo-q', '🧩 Rellena los huecos'));
    c.appendChild(el('div', 'sub-q', 'Elige en cada hueco la palabra que completa el programa.'));
    var cod = el('div', 'codigo'), linea = null, n = 1, sels = [];
    var txt = d.partes;
    function nuevaLinea() { linea = el('div', 'l'); var i = el('i'); i.textContent = n++; linea.appendChild(i); linea.appendChild(el('span')); cod.appendChild(linea); }
    nuevaLinea();
    txt.forEach(function (parte, k) {
      parte.split('\n').forEach(function (frag, j, arr) {
        if (j > 0) nuevaLinea();
        linea.lastChild.appendChild(document.createTextNode(frag));
      });
      if (k < d.huecos.length) {
        var h = d.huecos[k], s = el('select');
        s.appendChild(new Option('▾ elige', ''));
        mezclar(h.opciones.map(function (x, i) { return [x, i]; })).forEach(function (p) { s.appendChild(new Option(p[0], p[1])); });
        linea.lastChild.appendChild(s); sels.push(s);
      }
    });
    c.appendChild(cod);
    var b = boton('Comprobar', 'oro', function () {
      var bien = true;
      sels.forEach(function (s, k) { var ok = s.value !== '' && +s.value === d.huecos[k].correcta; s.className = ok ? 'ok' : 'mal'; if (!ok) bien = false; });
      res(bien, function () { sels.forEach(function (s, k) { s.value = d.huecos[k].correcta; s.className = 'ok'; }); });
    });
    b.style.marginTop = '14px'; c.appendChild(b);
    return { boton: b };
  }
  function miniOrdenar(c, d, nivel, res) {
    c.appendChild(el('div', 'titulo-q', '🧱 Ordena las líneas'));
    c.appendChild(el('div', 'sub-q', 'Pulsa las líneas en el orden en que deben ejecutarse. Pulsa una colocada para quitarla.'));
    var g = el('div', 'ordenar'), izq = el('div', 'col'), der = el('div', 'col');
    izq.appendChild(el('h5', '', 'Líneas sueltas')); der.appendChild(el('h5', '', 'Tu programa (main)'));
    var orden = [], fichas = d.unidades.map(function (u) { var b = el('button', 'ficha'); b.textContent = u.trim(); return b; });
    function pintar() {
      [izq, der].forEach(function (x) { while (x.children.length > 1) x.removeChild(x.lastChild); });
      fichas.forEach(function (b, i) { if (orden.indexOf(i) < 0) izq.appendChild(b); });
      orden.forEach(function (i) { der.appendChild(fichas[i]); });
    }
    fichas.forEach(function (b, i) { b.onclick = function () { var p = orden.indexOf(i); if (p < 0) orden.push(i); else orden.splice(p, 1); Audio2.sfx('clic'); pintar(); }; });
    pintar(); g.appendChild(izq); g.appendChild(der); c.appendChild(g);
    var bt = boton('Comprobar', 'oro', function () {
      if (orden.length !== d.unidades.length) { res(false, null, 'Faltan líneas por colocar.'); return; }
      var prog = d.prefijo + '\n' + orden.map(function (i) { return d.unidades[i]; }).join('\n') + '\n' + d.sufijo;
      var sol = d.prefijo + '\n' + d.correcto.join('\n') + '\n' + d.sufijo;
      var ent = (nivel.casos[0] && nivel.casos[0].entrada) || '';
      var a = Evaluador.correr(prog, ent), b = Evaluador.correr(sol, ent);
      var bien = a.ok && b.ok && a.salida === b.salida;
      res(bien, function () { orden = d.correcto.map(function (u) { var idx = -1; d.unidades.forEach(function (x, i) { if (x === u && orden.indexOf(i) < 0 && idx < 0) idx = i; }); return idx; }); pintar(); },
        bien ? '' : (a.ok ? 'Se ejecuta, pero no hace lo que debe: revisa el orden.' : 'Así no compila: ' + a.error));
    });
    bt.style.marginTop = '14px'; c.appendChild(bt);
  }
  function miniArreglar(c, d, nivel, res) {
    var logico = !!d.logico, a = logico ? d.logico : d.sintaxis;
    c.appendChild(el('div', 'titulo-q', '🔧 Arregla el programa'));
    var ent = logico ? ((nivel.casos[a.caso] || nivel.casos[0]).entrada || '') : (nivel.casos[0].entrada || '');
    c.appendChild(el('div', 'sub-q', logico ? 'Compila, pero no hace lo que debe. Busca el fallo y corrígelo.' : 'No compila. Lee el mensaje del compilador, busca el fallo y corrígelo.'));
    var info = el('div', 'mision');
    info.innerHTML = logico ? '<b class="t">Debería mostrar</b><code>' + esc(a.esperada) + '</code><br><b class="t" style="margin-top:6px">Pero muestra</b><code>' + esc(a.obtenida) + '</code>' + entradaTxt(ent) : '<b class="t">El compilador dice</b>' + esc(a.error);
    c.appendChild(info);
    var ta = el('textarea'); ta.spellcheck = false; ta.value = a.codigo;
    var ew = editor(ta, 260); ew.style.marginTop = '12px'; c.appendChild(ew);
    var bt = boton('Comprobar', 'oro', function () {
      var r = Evaluador.correr(ta.value, ent), bien;
      if (logico) bien = r.ok && r.salida.trim() === a.esperada;
      else {
        /* un error en una rama que no se ejecuta con una entrada sí aparece con otra: se prueban todos los casos del nivel */
        bien = true;
        (nivel.casos.length ? nivel.casos : [{ entrada: '' }]).forEach(function (cs) {
          var rc = Evaluador.correr(ta.value, cs.entrada || '');
          if (rc.compile && bien) { bien = false; r = rc; }
        });
      }
      res(bien, function () { ta.value = a.codigo; ta.dispatchEvent(new Event('input')); }, bien ? '' : r.error || (logico ? 'Muestra «' + r.salida.trim() + '» y debería mostrar «' + a.esperada + '».' : ''));
    });
    bt.style.marginTop = '12px'; c.appendChild(bt);
  }
  /* Editor con números de línea, colores, sangría automática, cierre de paréntesis/llaves/comillas y atajos con Tab
     (sout, main, fori, for, if, while, sc → se expanden al pulsar Tab). */
  var SNIPS = {
    sout: ['System.out.println($);', 0], main: ['public static void main(String[] args) {\n    $\n}', 0],
    fori: ['for (int i = 0; i < $; i++) {\n    \n}', 0], 'for': ['for (int i = 0; i < $; i++) {\n    \n}', 0],
    'if': ['if ($) {\n    \n}', 0], 'while': ['while ($) {\n    \n}', 0], sc: ['Scanner teclado = new Scanner(System.in);$', 0]
  };
  function editor(ta, alto) {
    var w = el('div', 'ed-j'), gut = el('div', 'ed-gut'), cap = el('div', 'ed-cap'), hl = el('pre', 'ed-hl');
    ta.className = 'ed-ta'; if (alto) w.style.height = alto + 'px';
    function pinta() {
      var n = ta.value.split('\n').length, g = '';
      for (var i = 1; i <= n; i++) g += i + '\n';
      gut.textContent = g;
      hl.innerHTML = Apuntes.colorear(ta.value, 'java') + '\n';
    }
    function sync() { hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; gut.scrollTop = ta.scrollTop; }
    function meter(txt, selDentro) {
      var a = ta.selectionStart, b = ta.selectionEnd;
      ta.value = ta.value.slice(0, a) + txt + ta.value.slice(b);
      ta.selectionStart = ta.selectionEnd = a + (selDentro === undefined ? txt.length : selDentro); pinta();
    }
    ta.addEventListener('input', pinta); ta.addEventListener('scroll', sync);
    ta.addEventListener('keydown', function (e) {
      var v = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
      if (e.key === 'Tab') {
        e.preventDefault();
        var m = v.slice(0, a).match(/(?:^|[^\w])(\w+)$/), pal = m && m[1];
        if (a === b && pal && SNIPS[pal]) {
          var ini = a - pal.length, linea = v.slice(0, ini).split('\n').pop(), sang = linea.match(/^\s*/)[0];
          var txt = SNIPS[pal][0].replace(/\n/g, '\n' + sang), pos = txt.indexOf('$');
          ta.value = v.slice(0, ini) + txt.replace('$', '') + v.slice(b);
          ta.selectionStart = ta.selectionEnd = ini + (pos < 0 ? txt.length : pos); pinta();
        } else meter('    ');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        var l = v.slice(0, a).split('\n').pop(), s2 = l.match(/^\s*/)[0], abre = /\{\s*$/.test(l), cierra = /^\s*\}/.test(v.slice(b));
        if (abre && cierra) meter('\n' + s2 + '    \n' + s2, s2.length + 5); else meter('\n' + s2 + (abre ? '    ' : ''));
      } else if (e.key === '}' && /^\s+$/.test(v.slice(v.lastIndexOf('\n', a - 1) + 1, a)) && a === b) {
        e.preventDefault(); var ls = v.lastIndexOf('\n', a - 1) + 1, sp = v.slice(ls, a); ta.value = v.slice(0, ls) + sp.slice(4) + '}' + v.slice(b); ta.selectionStart = ta.selectionEnd = ls + Math.max(0, sp.length - 4) + 1; pinta();
      } else if ('({["\''.indexOf(e.key) >= 0 && a === b && e.key.length === 1) {
        var par = { '(': ')', '{': '}', '[': ']', '"': '"', "'": "'" }[e.key], sig = v.charAt(a);
        if ((e.key === '"' || e.key === "'") && sig === e.key) { e.preventDefault(); ta.selectionStart = ta.selectionEnd = a + 1; return; }
        if (e.key === '"' || e.key === "'" ? /\w/.test(v.charAt(a - 1)) : false) return;
        e.preventDefault(); meter(e.key + par, 1);
      } else if (')}]'.indexOf(e.key) >= 0 && a === b && v.charAt(a) === e.key) { e.preventDefault(); ta.selectionStart = ta.selectionEnd = a + 1; }
      else if (e.key === 'Backspace' && a === b && a > 0 && { '(': ')', '{': '}', '[': ']', '"': '"' }[v.charAt(a - 1)] === v.charAt(a)) { e.preventDefault(); ta.value = v.slice(0, a - 1) + v.slice(a + 1); ta.selectionStart = ta.selectionEnd = a - 1; pinta(); }
      e.stopPropagation();
    });
    ta.addEventListener('keyup', function (e) { e.stopPropagation(); });
    cap.appendChild(hl); cap.appendChild(ta); w.appendChild(gut); w.appendChild(cap); pinta();
    /* móvil: barra con los símbolos que cuesta escribir en el teclado del teléfono */
    if (document.body.classList.contains('tactil')) setTimeout(function () {
      if (!w.parentNode) return;
      var bar = el('div', 'ed-simb');
      [['⇥', '    '], ['{ }', '{}', 1], ['( )', '()', 1], ['[ ]', '[]', 1], [';', ';'], ['"', '""', 1], ['=', '='], ['<', '<'], ['>', '>'], ['+', '+'], ['-', '-'], ['*', '*'], ['/', '/'], ['!', '!'], ['&&', '&&'], ['||', '||'], ['.', '.'], [',', ',']].forEach(function (k) {
        var b = el('button', 'ed-simb-b', k[0]); b.type = 'button';
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); ta.focus(); meter(k[1], k[2] ? 1 : undefined); });
        bar.appendChild(b);
      });
      w.parentNode.insertBefore(bar, w.nextSibling);
    }, 0);
    return w;
  }
  function tabs(ta) {
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') { e.preventDefault(); var s = ta.selectionStart; ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s + 4; }
      e.stopPropagation();
    });
    ta.addEventListener('keyup', function (e) { e.stopPropagation(); });
  }
  var RENDER = { predecir: miniPredecir, huecos: miniHuecos, ordenar: miniOrdenar, arreglar: miniArreglar };

  /* Elige una variante que el jugador aún no haya visto (si ya las vio todas, empieza otra vuelta) */
  function elegir(nivel, tipo, lista) {
    var S = Estado.get(); S.vistos = S.vistos || {};
    var base = nivel.id + '|' + tipo + '|';
    var libres = lista.map(function (d, i) { return i; }).filter(function (i) { return !S.vistos[base + i]; });
    if (!libres.length) { lista.forEach(function (d, i) { delete S.vistos[base + i]; }); libres = lista.map(function (d, i) { return i; }); }
    var i = libres[Math.floor(Math.random() * libres.length)];
    return { datos: lista[i], clave: base + i };
  }
  function opcionesMini(nivel) {
    var g = RETOS_GEN[nivel.id] || {}, o = [];
    ['predecir', 'huecos', 'ordenar'].forEach(function (t) {
      if (g[t] && g[t].length) { var e = elegir(nivel, t, g[t]); o.push({ tipo: t, datos: e.datos, clave: e.clave, nivel: nivel }); }
    });
    if (g.arreglar && g.arreglar.length) { var e = elegir(nivel, 'arreglar', g.arreglar); o.push({ tipo: 'arreglar', datos: e.datos, clave: e.clave, nivel: nivel }); }
    return o;
  }

  /* Explicación que se enseña después de responder */
  function explicarMini(mini) {
    var d = mini.datos, h = '';
    if (mini.tipo === 'predecir' && d.explica && d.explica.length) {
      h = '<b>Así lo ejecuta el ordenador, paso a paso:</b><ol>' + d.explica.map(function (p) {
        return '<li>' + (p.l ? '<code>' + esc(p.c) + '</code>' : '…') + (p.v ? ' → <b>' + esc(p.v) + '</b>' : '') + (p.o ? ' · muestra <code>' + esc(p.o) + '</code>' : '') + '</li>';
      }).join('') + '</ol>Solución: <code>' + esc(d.opciones[d.correcta].replace(/\n/g, ' ↵ ')) + '</code>';
    } else if (mini.tipo === 'huecos' && d.tokens) {
      h = '<b>Cómo queda completo:</b> ' + d.tokens.map(function (t) { return '<code>' + esc(t) + '</code>'; }).join(', ') + '.<br>Cada hueco es una pieza que Java necesita en ese sitio: léelo línea a línea y piensa qué falta para que tenga sentido y compile.';
    } else if (mini.tipo === 'ordenar') {
      h = '<b>Orden correcto:</b><div class="codigo" style="margin-top:6px">' + d.correcto.map(function (u, k) { return '<div class="l"><i>' + (k + 1) + '</i><span>' + esc(u.trim()) + '</span></div>'; }).join('') + '</div>Las instrucciones se ejecutan de arriba abajo: una variable tiene que declararse antes de usarse y la salida depende del orden.';
    } else if (mini.tipo === 'arreglar') {
      if (d.logico) h = '<b>El fallo estaba en la línea ' + d.logico.linea + ':</b> se había cambiado <code>' + esc(d.logico.original) + '</code> por <code>' + esc(d.logico.cambiado) + '</code>. Con la entrada dada, el programa daba <code>' + esc(d.logico.obtenida) + '</code> en vez de <code>' + esc(d.logico.esperada) + '</code>.<br>Truco: compara lo que sale con lo que debería salir y repasa la línea que calcula ese valor.';
      else {
        var T = { punto: 'Faltaba el <code>;</code> al final de la instrucción: cada instrucción en Java acaba en punto y coma.', nombre: 'El método estaba mal escrito (<code>printn</code> en vez de <code>println</code>): Java distingue cada letra.', parentesis: 'Faltaba cerrar un paréntesis <code>)</code>: cada <code>(</code> necesita su pareja.' };
        h = '<b>El fallo estaba en la línea ' + (d.sintaxis.lineaOrigen || d.sintaxis.linea) + ':</b> ' + (T[d.sintaxis.tipo] || '') + '<br>El compilador te da la línea y una pista; si no ves el fallo, mira también la línea anterior.';
      }
    }
    return h;
  }

  /* Pone un mini reto en el cuerpo del panel. cb(ok) cuando acierta; 'unico' = un solo intento (jefes). */
  function montarMini(est, mini, opts, cb) {
    est.cuerpo.innerHTML = ''; est.pie.innerHTML = '';
    var cont = el('div'); est.cuerpo.appendChild(cont);
    var cerrado = false, expl = explicarMini(mini);
    if (mini.clave) { var SS = Estado.get(); SS.vistos = SS.vistos || {}; SS.vistos[mini.clave] = 1; Estado.guardar(); }
    function verExpl(forzar) {
      if (!expl || $('.explicacion', est.cuerpo)) return;
      var e = el('div', 'explicacion mision', '<b class="t">📖 Explicación</b>' + expl); est.cuerpo.appendChild(e); e.scrollIntoView && e.scrollIntoView({ block: 'nearest' });
    }
    function res(ok, mostrar, txt) {
      if (cerrado) return;
      if (ok) {
        cerrado = true; Audio2.sfx('ok'); mensaje(est.pie, '¡Correcto!', 'ok'); verExpl();
        if (!opts.sinRegistro) Estado.registrar(mini.nivel.id, (opts.fallos || 0) === 0); if (!opts.sinMeta) Estado.metaSuma(1);
        $('.btn.oro', cont) && ($('.btn.oro', cont).disabled = true);
        est.pie.appendChild(boton('Siguiente ▶', 'ok', function () { cb(true, opts.fallos); }));
      } else {
        Audio2.sfx('mal'); opts.fallos = (opts.fallos || 0) + 1;
        if (opts.fallos === 1 && !opts.sinRegistro) Estado.registrar(mini.nivel.id, false);
        if (opts.unico) {
          cerrado = true; if (mostrar) mostrar(); verExpl();
          mensaje(est.pie, (txt || 'Fallaste.') + ' Esa era la respuesta correcta.', 'mal');
          est.pie.appendChild(boton('Siguiente ▶', '', function () { cb(false, opts.fallos); }));
        } else { mensaje(est.pie, (txt || 'Casi. Inténtalo otra vez.') + (opts.fallos >= 2 ? ' (Te enseño la explicación.)' : ''), 'mal'); if (opts.fallos >= 2) verExpl(); }
      }
    }
    RENDER[mini.tipo](cont, mini.datos, mini.nivel, res);
  }

  /* ---------- Reto de código ---------- */
  function montarCodigo(est, nivel, opts, cb) {
    est.cuerpo.innerHTML = ''; est.pie.innerHTML = '';
    var ed = el('div', 'editor'), izq = el('div'), lado = el('div', 'lado');
    var ta = el('textarea'); ta.spellcheck = false; ta.value = opts.codigo || nivel.inicio;
    izq.style.minHeight = '0'; var ew2 = editor(ta); ew2.style.height = '100%'; ew2.style.minHeight = '360px'; izq.appendChild(ew2);
    var obj = el('div', 'mision', '<b class="t">⚔ Misión</b>' + nivel.objetivo);
    lado.appendChild(obj);
    var c0 = nivel.casos[0], esp = el('div', 'tarjeta');
    esp.style.cssText = 'padding:8px 12px;font-size:14px';
    esp.innerHTML = '<b>Resultado esperado</b>' + nivel.casos.map(function (c, i) {
      return '<div style="margin-top:4px">' + (nivel.casos.length > 1 ? 'Caso ' + (i + 1) + ': ' : '') + (c.entrada ? 'con entrada <code>' + esc(c.entrada.replace(/\n/g, ' ↵ ')) + '</code> → ' : '') + '<code>' + esc(c.salida.replace(/\n/g, ' ↵ ')) + '</code></div>';
    }).join('');
    lado.appendChild(esp);
    var entrada = el('textarea'); entrada.placeholder = 'Entrada del teclado para "Ejecutar" (una por línea)'; entrada.value = (c0.entrada || '');
    entrada.style.cssText = 'min-height:48px;height:52px;resize:none;background:#120c28;color:#fff;border:2px solid #4a3d99;border-radius:8px;padding:6px 10px;font-size:13px;display:' + (/Scanner|nextInt|nextLine|next\(/.test(nivel.inicio + nivel.solucion) ? 'block' : 'none');
    tabs(entrada); lado.appendChild(entrada);
    var sal = el('div', 'salida mono'); sal.textContent = 'Aquí verás lo que imprime tu programa…'; lado.appendChild(sal);
    var pistas = el('div'); lado.appendChild(pistas);
    ed.appendChild(izq); ed.appendChild(lado); est.cuerpo.appendChild(ed);
    /* Pistas escalonadas: 1.ª gratis (solo una idea) · las siguientes restan estrellas (el pergamino cubre la primera de pago) · al final, ver la solución */
    var usadas = 0, pagadas = 0, N = nivel.pistas.length, SOL = '🔓 Ver la solución';
    var ETAPA = function (k) { return N === 1 ? 'Pista' : k === 1 ? 'Idea' : k === N ? 'Casi la solución' : 'Pista'; };
    var bp = boton('', '', function (b) {
      if (usadas < N) {
        var SP = Estado.get(), gratisEste = usadas === 0;
        if (!gratisEste && !opts.gratis && SP.inv && SP.inv.pergamino > 0) { SP.inv.pergamino--; opts.gratis = 1; gratisEste = true; Estado.guardar(); }
        pistas.appendChild(el('div', 'pista', (gratisEste && usadas > 0 ? '📜 ' : '💡 ') + '<b>' + ETAPA(usadas + 1) + ' (' + (usadas + 1) + '/' + N + '):</b> ' + nivel.pistas[usadas]));
        usadas++; if (!gratisEste) pagadas++; opts.pistas = pagadas;
        sigue();
      } else if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = '¿Seguro? Cuenta como 1 estrella y la mitad de XP'; }
      else { opts.solucion = 1; opts.pistas = Math.max(pagadas, 3); ta.value = nivel.solucion; ta.dispatchEvent(new Event('input')); pistas.appendChild(el('div', 'pista', '🔓 He puesto la solución en el editor. Léela, entiéndela y pulsa «Comprobar».')); b.disabled = true; b.textContent = '🔓 Solución mostrada'; }
    });
    function sigue() {
      if (usadas < N) bp.textContent = '💡 ' + ETAPA(usadas + 1) + ' (' + (usadas + 1) + '/' + N + ')' + (usadas === 0 ? ' · gratis' : '');
      else if (!opts.solucion) bp.textContent = SOL;
    }
    sigue(); est.pie.appendChild(bp);
    est.pie.appendChild(boton('↺ Reiniciar', '', function () { ta.value = nivel.inicio; ta.dispatchEvent(new Event('input')); }));
    est.pie.appendChild(boton('▶ Ejecutar', '', function () {
      var r = Evaluador.correr(ta.value, entrada.value);
      sal.className = 'salida mono' + (r.ok ? '' : ' mal'); sal.textContent = r.ok ? (r.salida || '(el programa no ha mostrado nada)') : (r.salida ? r.salida + '\n' : '') + r.error;
    }));
    var bc = boton('✔ Comprobar', 'oro', function () {
      var r = Evaluador.evaluar(nivel, ta.value);
      if (r.ok) { Audio2.sfx('ok'); sal.className = 'salida mono'; sal.textContent = r.salida; cb(true); }
      else { Audio2.sfx('mal'); opts.fallos = (opts.fallos || 0) + 1; sal.className = 'salida mono mal'; sal.textContent = r.mensaje; mensaje(est.pie, 'Aún no. Mira el mensaje de la consola.', 'mal'); }
    });
    est.pie.appendChild(bc);
    setTimeout(function () { ta.focus(); }, 50);
  }

  /* ---------- Recompensa ---------- */
  function recompensa(est, titulo, estrellas, xp, monedas, subio, extra, cerrarFn, textoBoton) {
    est.cuerpo.innerHTML = ''; est.pie.innerHTML = '';
    var r = el('div', 'recompensa'); r.appendChild(el('div', 'titulo-q', titulo));
    var es = el('div', 'estrellas');
    for (var i = 0; i < 3; i++) { var c = el('canvas'); c.width = 12; c.height = 12; c.getContext('2d').drawImage(Sprites.icono(i < estrellas ? 'estrella' : 'estrellaVacia'), 0, 0); es.appendChild(c); }
    if (estrellas) r.appendChild(es);
    var bo = el('div', 'botin'); bo.innerHTML = '<span>+' + xp + ' XP</span><span>+' + monedas + ' 🪙</span>'; r.appendChild(bo);
    if (subio) r.appendChild(el('div', 'titulo-q', '⭐ ¡Subes al nivel ' + subio + '!'));
    if (extra) r.appendChild(el('div', 'sub-q', extra));
    est.cuerpo.appendChild(r);
    est.pie.appendChild(boton(textoBoton || 'Continuar', 'oro', cerrarFn));
    Audio2.sfx(subio ? 'nivel' : 'victoria');
  }

  /* ---------- Dificultad progresiva ----------
     Sube con el nivel del jugador (sin meter conceptos nuevos: solo exige más con lo mismo).
     tier 0 = niveles 1-2 · 1 = 3-4 · 2 = 5-6 · 3 = 7-8 · 4 = 9 o más. «Modo relajado» (ajustes.facil) la desactiva. */
  var NOMBRES_DIF = ['Normal', 'Exigente', 'Difícil', 'Muy difícil', 'Maestro'];
  function dificultad() {
    var S = Estado.get(), t = 0;
    if (!(S.ajustes && S.ajustes.facil)) t = Math.min(4, Math.floor((Estado.nivelXP(S.xp).nivel - 1) / 2));
    return {
      tier: t, nombre: NOMBRES_DIF[t],
      minis: 2 + (t >= 2 ? 1 : 0) + (t >= 4 ? 1 : 0),      /* preguntas de práctica por misión */
      golpes: 4 + t,                                         /* vida de los jefes */
      fallosEstrella: Math.max(2, 4 - Math.floor((t + 1) / 2)), /* fallos a partir de los que se pierde una estrella */
      premio: 1 + t * 0.1                                    /* sube la recompensa para compensar */
    };
  }
  var RANGO_TIPO = { predecir: 0, huecos: 1, ordenar: 2, arreglar: 3 };
  /* con más dificultad salen antes los ejercicios más exigentes (arreglar y ordenar frente a predecir) */
  function elegirMinis(lista, d) {
    var pesos = lista.map(function (o) { return { o: o, k: Math.random() + d.tier * 0.3 * (RANGO_TIPO[o.tipo] || 0) }; });
    pesos.sort(function (a, b) { return b.k - a.k; });
    return pesos.slice(0, d.minis).map(function (x) { return x.o; });
  }
  function chipDif(d) { return '<span class="dif-chip dif' + d.tier + '">Dificultad: ' + d.nombre + '</span>'; }

  function dar(xp, monedas) {
    var s = Estado.get(); var sub = Estado.dar(xp, monedas); return sub;
  }

  /* ---------- MISIÓN ---------- */
  function mision(nivel, npc, onCerrar) {
    abrir();
    var PASOS = ['Lección', 'Práctica', 'Reto de código'];
    var DIF = dificultad(), opts = { fallos: 0, pistas: 0 }, minis = elegirMinis(mezclar(opcionesMini(nivel)), DIF), k = 0;
    var yaHecho = !!Estado.get().hechos[nivel.id];
    function cierre(hecho) { cerrar(); Motor.bloquear(false); onCerrar && onCerrar(hecho); }
    salirFn = function () { cierre(false); };
    function leccion() {
      var est = estructura(nivel.apartado + ' · ' + nivel.titulo, PASOS, 0);
      var l = el('div', 'leccion');
      var t = el('div', 'tarjeta'); t.innerHTML = '<h4>📜 ' + esc(nivel.desbloquea || nivel.titulo) + '</h4>' + nivel.teoria; l.appendChild(t);
      var o = el('div'); o.appendChild(el('div', 'tarjeta', '<h4>🗣 ' + esc(npc ? npc.nombre : 'Aldeano') + ' dice:</h4>«' + dicho(nivel) + '»'));
      o.appendChild(el('div', 'mision', '<b class="t">⚔ Tu misión</b>' + nivel.objetivo));
      o.appendChild(el('div', 'dif-linea', chipDif(DIF) + ' <small>' + DIF.minis + ' preguntas de práctica · ' + (DIF.fallosEstrella <= 3 ? 'las estrellas se pierden antes con los fallos' : 'estrellas con margen de fallos') + '</small>'));
      l.appendChild(o);
      est.cuerpo.appendChild(l);
      est.pie.appendChild(boton('Ahora no', '', function () { cierre(false); }));
      est.pie.appendChild(boton('¡A practicar! ▶', 'oro', practica));
    }
    function practica() {
      if (k >= minis.length) return codigo();
      var est = estructura(nivel.apartado + ' · ' + nivel.titulo, PASOS, 1);
      montarMini(est, minis[k], opts, function () { k++; practica(); });
    }
    function codigo() {
      var est = estructura(nivel.apartado + ' · ' + nivel.titulo, PASOS, 2);
      montarCodigo(est, nivel, opts, function () {
        var est3 = opts.solucion ? 1 : Math.max(1, 3 - (opts.pistas > 0 ? 1 : 0) - (opts.fallos >= DIF.fallosEstrella ? 1 : 0) - (opts.pistas >= 3 ? 1 : 0));
        var S = Estado.get(), prev = S.hechos[nivel.id] || 0;
        S.hechos[nivel.id] = Math.max(prev, est3); S.fechas = S.fechas || {}; if (!prev) S.fechas[nivel.id] = Estado.hoy();
        var xp = prev ? 4 : Math.round((20 + nivel.unidad * 4 + est3 * 4) * DIF.premio * (opts.solucion ? 0.5 : 1)), mon = prev ? 1 : Math.round((4 + est3 * 3) * DIF.premio);
        var sub = dar(xp, mon); Estado.metaSuma(1);
        Estado.guardar(); hud();
        recompensa(estructura('¡Misión cumplida!', PASOS, 3), '¡Misión cumplida!', est3, xp, mon, sub, prev ? 'Ya la habías superado: ganas menos recompensa.' : '', function () { cierre(true); }, 'Volver al reino');
      });
    }
    leccion();
  }
  function dicho(n) { var d = n.objetivo.replace(/<[^>]+>/g, ''); return d; }
  var hud = function () {};

  /* ---------- JEFE ---------- */
  function jefe(region, niveles, onCerrar) {
    abrir();
    var jf = region.jefe, finalN = niveles[niveles.length - 1], pool = [];
    niveles.slice(0, -1).forEach(function (n) { pool = pool.concat(opcionesMini(n)); });
    pool = mezclar(pool);
    var SI = Estado.get(), conPocion = SI.inv && SI.inv.pocion > 0; if (conPocion) { SI.inv.pocion--; Estado.guardar(); }
    var DIF = dificultad(), GOLPES = DIF.golpes, vida = GOLPES, MAXC = conPocion ? 4 : 3, corazones = MAXC, idx = 0, opts = { fallos: 0, pistas: 0 };
    function cierre(v) { cerrar(); Motor.bloquear(false); onCerrar && onCerrar(v); }
    salirFn = function () { cierre(false); };
    function arena(est, texto) {
      var a = el('div', 'jefe-arena');
      var izq = el('div', 'lado'); var cj = el('canvas'); cj.width = 48; cj.height = 48; cj.getContext('2d').drawImage(Sprites.jefe({ color: jf.color, ojos: jf.ojos, ojoColor: jf.ojoColor, cuernos: jf.cuernos, alas: jf.alas, circuitos: jf.circuitos }), 0, 0);
      var info = el('div', 'lado'); info.innerHTML = '<b style="font-size:20px">' + esc(jf.nombre) + '</b><div class="vida"><div style="width:' + (vida / GOLPES * 100) + '%"></div></div><div class="sub-q" style="margin-top:6px">«' + esc(texto || jf.frase) + '»</div>';
      var de = el('div', 'lado'); de.style.textAlign = 'right'; de.innerHTML = '<b>Tus corazones</b>'; var cor = el('div', 'corazones'); cor.style.justifyContent = 'flex-end';
      for (var i = 0; i < MAXC; i++) cor.appendChild(icono(i < corazones ? 'corazon' : 'corazonVacio', 28));
      de.appendChild(cor);
      a.appendChild(cj); a.appendChild(info); a.appendChild(de);
      est.cuerpo.insertBefore(a, est.cuerpo.firstChild);
    }
    function ronda(msg) {
      if (vida <= 0) return final();
      if (corazones <= 0) return derrota();
      var mini = pool[idx % pool.length]; idx++;
      var est = estructura('⚔ Combate: ' + jf.nombre, null);
      var cuerpo0 = est.cuerpo;
      montarMini(est, mini, { unico: true, fallos: 0 }, function (ok) {
        if (ok) { vida--; Audio2.sfx('golpe'); } else { corazones--; Audio2.sfx('golpe'); }
        ronda(ok ? '¡Ay! ¡Eso dolió!' : '¡Jajaja! ¡Fallaste!');
      });
      arena(est, msg);
    }
    function derrota() {
      var est = estructura('Has caído…', null);
      est.cuerpo.appendChild(el('div', 'recompensa', '<div class="titulo-q">💀 ' + esc(jf.nombre) + ' te ha vencido</div><div class="sub-q">No pasa nada: repasa con los aldeanos de la región (puedes repetir sus misiones) y vuelve a intentarlo.</div>'));
      est.pie.appendChild(boton('Volver', 'oro', function () { cierre(false); }));
    }
    function final() {
      var est = estructura('⚔ Golpe final: ' + jf.nombre, null);
      Audio2.sfx('golpe');
      montarCodigo(est, finalN, opts, function () {
        var S = Estado.get(), prev = S.jefes[region.id];
        var xp = prev ? 10 : Math.round((80 + region.id * 12) * DIF.premio), mon = prev ? 5 : Math.round((40 + region.id * 8) * DIF.premio);
        S.hechos[finalN.id] = Math.max(S.hechos[finalN.id] || 0, corazones >= 3 ? 3 : corazones >= 2 ? 2 : 1);
        S.jefes[region.id] = true;
        var sub = dar(xp, mon); Estado.guardar(); hud();
        recompensa(estructura('¡Jefe derrotado!', null), '🏆 ¡' + jf.nombre + ' ha sido derrotado!', S.hechos[finalN.id], xp, mon, sub, region.id === 8 ? 'El reino del código está a salvo. ¡Eres un programador de verdad!' : 'El portal a la siguiente región se ha abierto.', function () { cierre(true); }, 'Volver al reino');
        Audio2.sfx('victoria');
      });
      arena(est, '¡No… no puede ser!');
      var ar = $('.jefe-arena', est.cuerpo);
      var nota = el('div', 'sub-q', 'Último golpe: supera este reto de código para derrotarlo.'); est.cuerpo.insertBefore(nota, ar.nextSibling);
    }
    var est0 = estructura('⚔ ' + jf.nombre, null);
    est0.cuerpo.appendChild(el('div', 'recompensa', '<div class="titulo-q">¡Un jefe te corta el paso!</div><div class="sub-q">' + esc(jf.nombre) + ' te desafía. Responde preguntas rápidas: cada acierto le quita vida; cada fallo te cuesta un corazón. Si le dejas sin vida, tendrás que superar un último reto de código.</div>' + '<div class="dif-linea">' + chipDif(DIF) + ' <small>Vida del jefe: ' + GOLPES + ' golpes</small></div>'));
    est0.pie.appendChild(boton('Huir', '', function () { cierre(false); }));
    est0.pie.appendChild(boton('¡A luchar! ⚔', 'oro', function () { Audio2.sfx('rugido'); Audio2.musica('jefe'); ronda(); }));
    arena(est0, jf.frase);
  }

  root.Retos = { montarCodigo: montarCodigo, dificultad: dificultad, montarMini: montarMini, opcionesMini: opcionesMini, mezclar: mezclar, estructura: estructura, boton: boton, mensaje: mensaje, mision: mision, jefe: jefe, cerrar: cerrar, salirAtajo: function () { var b = caja && caja.querySelector('.p-salir'); if (b) b.click(); }, panel: { abrir: abrir, cerrar: cerrar, estructura: estructura, boton: boton, el: el, esc: esc, icono: icono }, ponerHud: function (f) { hud = f; } };
})(window);
