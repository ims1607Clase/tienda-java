/* ============================================================
   APUNTES: visor de apuntes con el aspecto de una web de documentación
   (barra lateral con las unidades, índice «En esta página», buscador, avisos, tablas y código coloreado).
   ============================================================ */
(function (root) {
  'use strict';
  var KW = 'abstract|boolean|break|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|for|if|implements|import|instanceof|int|interface|long|new|null|package|private|protected|public|return|static|super|switch|this|throw|throws|try|void|while|true|false|var';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function slug(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  function colorear(src, lang) {
    if (lang !== 'java') return esc(src);
    var re = new RegExp('(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)|("(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)\')|(@\\w+)|\\b(' + KW + ')\\b|\\b(\\d+(?:\\.\\d+)?)\\b|\\b([A-Z]\\w*)\\b|\\b([a-z_]\\w*)(?=\\()', 'g');
    var res = '', pos = 0, m;
    while ((m = re.exec(src))) {
      res += esc(src.slice(pos, m.index));
      var c = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'a' : m[4] ? 'k' : m[5] ? 'n' : m[6] ? 't' : 'm';
      res += '<span class="h-' + c + '">' + esc(m[0]) + '</span>';
      pos = m.index + m[0].length;
    }
    return res + esc(src.slice(pos));
  }
  function inline(t) {
    var codes = [];
    t = t.replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    t = esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<i>$2</i>');
    return t.replace(/\u0000(\d+)\u0000/g, function (_, i) { return '<code>' + esc(codes[+i]).replace(/\\\|/g, '|') + '</code>'; });
  }
  var CALLOUT = { NOTA: ['ℹ️', 'nota'], CONSEJO: ['💡', 'consejo'], IMPORTANTE: ['⭐', 'importante'], CUIDADO: ['⚠️', 'cuidado'], EJEMPLO: ['🧪', 'ejemplo'] };

  /* markdown → { html, toc:[{nivel, id, txt}] } */
  function render(md, practica) {
    var lines = md.split('\n'), html = '', toc = [], i = 0, ids = {};
    function cel(l) { return l.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split(/(?<!\\)\|/).map(function (c) { return c.trim(); }); }
    while (i < lines.length) {
      var l = lines[i], m;
      if ((m = l.match(/^```(\w*)\s*(?:title="([^"]*)")?/))) {
        var code = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
        i++;
        html += '<div class="a-code"><div class="a-code-cab"><span>' + esc(m[2] || (m[1] ? m[1].toUpperCase() : 'Salida')) + '</span><button class="a-copiar">Copiar</button></div><pre><code>' + colorear(code.join('\n'), m[1]) + '</code></pre></div>';
        continue;
      }
      if ((m = l.match(/^(#{1,3}) (.*)/))) {
        var n = m[1].length, id = slug(m[2]); ids[id] = (ids[id] || 0) + 1; if (ids[id] > 1) id += '-' + ids[id];
        if (n > 1) toc.push({ nivel: n, id: id, txt: m[2] });
        html += '<h' + n + ' id="' + id + '">' + inline(m[2]) + '</h' + n + '>';
        i++; continue;
      }
      if (/^>\s?\[!/.test(l)) {
        var tm = l.match(/^>\s?\[!(\w+)\]\s*(.*)/), tipo = CALLOUT[tm[1]] || CALLOUT.NOTA, cuerpo = []; i++;
        while (i < lines.length && /^>/.test(lines[i])) cuerpo.push(lines[i++].replace(/^>\s?/, ''));
        html += '<aside class="a-aviso a-' + tipo[1] + '"><div class="a-aviso-t">' + tipo[0] + ' ' + (tm[2] ? inline(tm[2]) : tm[1].charAt(0) + tm[1].slice(1).toLowerCase()) + '</div><div>' + inline(cuerpo.join(' ')) + '</div></aside>';
        continue;
      }
      if (/^\|/.test(l) && /^\|[\s:|-]+\|?\s*$/.test(lines[i + 1] || '')) {
        var cab = cel(l), filas = []; i += 2;
        while (i < lines.length && /^\|/.test(lines[i])) filas.push(cel(lines[i++]));
        html += '<div class="a-tabla"><table><thead><tr>' + cab.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + filas.map(function (f) { return '<tr>' + f.map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
        continue;
      }
      if (/^\s*[-*] /.test(l)) { var it = []; while (i < lines.length && /^\s*[-*] /.test(lines[i])) it.push(lines[i++].replace(/^\s*[-*] /, '')); html += '<ul>' + it.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</ul>'; continue; }
      if (/^\d+\. /.test(l)) { var o = []; while (i < lines.length && /^\d+\. /.test(lines[i])) o.push(lines[i++].replace(/^\d+\. /, '')); html += '<ol>' + o.map(function (x) { return '<li>' + inline(x) + '</li>'; }).join('') + '</ol>'; continue; }
      if ((m = l.match(/^@practica (\S+)/))) { html += practica(m[1]); i++; continue; }
      if (!l.trim()) { i++; continue; }
      var p = []; while (i < lines.length && lines[i].trim() && !/^(#{1,3} |```|>|\||\s*[-*] |\d+\. |@practica)/.test(lines[i])) p.push(lines[i++]);
      html += '<p>' + inline(p.join(' ')) + '</p>';
    }
    return { html: html, toc: toc };
  }

  var estado = { unidad: 1, claro: true };
  var cb = { practicar: function () {}, cerrar: function () {} };
  function nivelPorId(id) { return NIVELES.filter(function (n) { return n.id === id; })[0]; }

  function abrir(unidad, ancla) {
    var cont = document.getElementById('apuntes');
    cont.classList.remove('oculto'); cont.classList.toggle('claro', estado.claro);
    if (unidad) estado.unidad = unidad;
    var datos = APUNTES_MD.filter(function (a) { return a.unidad === estado.unidad; })[0] || APUNTES_MD[0];
    var S = Estado.get();
    var r = render(datos.md, function (id) {
      var n = nivelPorId(id); if (!n) return '';
      var e = S.hechos[id] || 0;
      return '<button class="a-practica" data-id="' + id + '"><span class="a-p-ico">🧭</span><span><b>Practicar: ' + esc(n.titulo) + '</b><small>' + esc(n.apartado) + ' · ' + (e ? '⭐'.repeat(e) + ' superada' : 'sin hacer') + '</small></span><span class="a-p-go">Empezar ▶</span></button>';
    });
    var arbol = APUNTES_MD.map(function (a) {
      var t = (a.md.match(/^# (.*)/) || [])[1] || 'Unidad ' + a.unidad, act = a.unidad === estado.unidad;
      var subs = act ? r.toc.filter(function (x) { return x.nivel === 2; }).map(function (x) { return '<a href="#" data-ir="' + a.unidad + '#' + x.id + '" class="sub">' + esc(x.txt) + '</a>'; }).join('') : '';
      return '<div class="a-un' + (act ? ' act' : '') + '"><a href="#" data-ir="' + a.unidad + '">' + esc(t.replace(/^Unidad (\d+) · /, '$1. ')) + '</a>' + subs + '</div>';
    }).join('');
    var toc = r.toc.map(function (x) { return '<a href="#" data-ir="' + estado.unidad + '#' + x.id + '" class="n' + x.nivel + '">' + esc(x.txt) + '</a>'; }).join('');
    cont.innerHTML = '<div class="a-barra"><div class="a-logo">📚 Apuntes · <b>Programación</b> <small>1º DAM</small></div><input id="a-buscar" type="search" placeholder="Buscar en los apuntes…  (Ctrl + K)"><span style="flex:1"></span><button class="a-btn" id="a-tema" title="Cambiar tema claro/oscuro">' + (estado.claro ? '🌙 Oscuro' : '☀️ Claro') + '</button><button class="a-btn" id="a-cerrar">✕ Cerrar</button></div>' +
      '<div class="a-cuerpo"><nav class="a-lat">' + arbol + '</nav><main class="a-main" id="a-main"><article>' + r.html + '<footer class="a-pie">Apuntes de Programación · basados en el temario de 1º DAM · <a href="#" data-ir="' + Math.max(1, estado.unidad - 1) + '">◀ anterior</a> · <a href="#" data-ir="' + Math.min(8, estado.unidad + 1) + '">siguiente ▶</a></footer></article></main><aside class="a-toc"><b>En esta página</b>' + toc + '</aside></div><div id="a-res" class="oculto"></div>';
    var main = document.getElementById('a-main');
    if (ancla) { var el = document.getElementById(ancla); if (el) el.scrollIntoView(); }
    cont.onclick = function (e) {
      var t = e.target.closest('[data-ir]'), p = e.target.closest('.a-practica'), cp = e.target.closest('.a-copiar');
      if (t) { e.preventDefault(); var s = t.dataset.ir.split('#'); document.getElementById('a-res').classList.add('oculto'); if (+s[0] !== estado.unidad) abrir(+s[0], s[1]); else if (s[1]) document.getElementById(s[1]).scrollIntoView({ behavior: 'smooth' }); else main.scrollTo(0, 0); }
      else if (p) cb.practicar(p.dataset.id);
      else if (cp) { var txt = cp.closest('.a-code').querySelector('pre').innerText; try { navigator.clipboard.writeText(txt); cp.textContent = '¡Copiado!'; setTimeout(function () { cp.textContent = 'Copiar'; }, 1200); } catch (x) {} }
      else if (e.target.id === 'a-cerrar') cerrar();
      else if (e.target.id === 'a-tema') { estado.claro = !estado.claro; abrir(); }
    };
    var inp = document.getElementById('a-buscar');
    inp.onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Escape') { inp.value = ''; buscar(''); } };
    inp.onkeyup = function (e) { e.stopPropagation(); };
    inp.oninput = function () { buscar(inp.value); };
  }
  function buscar(q) {
    var res = document.getElementById('a-res'); q = q.trim().toLowerCase();
    if (q.length < 2) { res.classList.add('oculto'); return; }
    var hits = [];
    APUNTES_MD.forEach(function (a) {
      var sec = '', secId = '';
      a.md.split('\n').forEach(function (l) {
        var h = l.match(/^#{2,3} (.*)/); if (h) { sec = h[1]; secId = slug(h[1]); return; }
        var plano = l.replace(/[`*|>#]/g, '').replace(/\[!\w+\]/, '');
        if (plano.toLowerCase().indexOf(q) >= 0 && hits.length < 40 && plano.trim().length > 3) {
          var k = plano.toLowerCase().indexOf(q), frag = plano.slice(Math.max(0, k - 40), k + 80);
          hits.push({ u: a.unidad, sec: sec || 'Introducción', id: secId, frag: frag });
        }
      });
    });
    res.classList.remove('oculto');
    res.innerHTML = '<b>' + hits.length + ' resultado(s) para «' + esc(q) + '»</b>' + hits.map(function (h) {
      return '<a href="#" data-ir="' + h.u + (h.id ? '#' + h.id : '') + '"><small>Unidad ' + h.u + ' › ' + esc(h.sec) + '</small><span>…' + esc(h.frag).replace(new RegExp(esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), function (x) { return '<mark>' + x + '</mark>'; }) + '…</span></a>';
    }).join('');
  }
  function cerrar() { document.getElementById('apuntes').classList.add('oculto'); cb.cerrar(); }
  document.addEventListener('keydown', function (e) {
    var cont = document.getElementById('apuntes');
    if (!cont || cont.classList.contains('oculto')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); var i = document.getElementById('a-buscar'); i && i.focus(); }
    else if (e.key === 'Escape' && document.getElementById('panel').classList.contains('oculto')) { e.stopPropagation(); cerrar(); }
  }, true);
  root.Apuntes = { colorear: colorear, abrir: abrir, cerrar: cerrar, alPracticar: function (f) { cb.practicar = f; }, alCerrar: function (f) { cb.cerrar = f; }, refrescar: function () { if (!document.getElementById('apuntes').classList.contains('oculto')) { var m = document.getElementById('a-main'), y = m ? m.scrollTop : 0; abrir(); document.getElementById('a-main').scrollTop = y; } } };
})(window);
