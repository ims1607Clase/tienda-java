/* ============================================================
   GENERADOR DE RETOS EXTRA
   A partir de cada nivel (código inicial + solución + casos) crea, con el propio intérprete de Java,
   cuatro tipos más de reto:
     · predecir  → «¿qué escribe este programa?» (las opciones falsas salen de programas con un fallo)
     · huecos    → el código con 2-3 huecos que se rellenan eligiendo la pieza correcta
     · ordenar   → las instrucciones de main desordenadas
     · arreglar  → el código con un error (de lógica o de sintaxis) que hay que corregir
   Todo se comprueba ejecutando el código. El resultado se guarda en src/js/rpg/retos-generados.js.
   Uso:  node tools/generar-retos.js
   ============================================================ */
var fs = require('fs'),
  path = require('path'),
  vm = require('vm');
var base = path.join(__dirname, '..', 'src', 'js');
var Evaluador = require(path.join(base, 'evaluador.js'));
var JavaI = require(path.join(base, 'interprete-java.js'));

var ctx = vm.createContext({ console: console });
fs.readdirSync(path.join(base, 'niveles'))
  .filter(function (f) {
    return /^(comun|unidad-\d+)\.js$/.test(f);
  })
  .sort()
  .forEach(function (f) {
    vm.runInContext(fs.readFileSync(path.join(base, 'niveles', f), 'utf8'), ctx, { filename: f });
  });
var NIVELES = vm.runInContext('NIVELES', ctx);

/* azar con semilla: el resultado es siempre el mismo */
function rng(sem) {
  var s = sem % 2147483647;
  if (s <= 0) s += 2147483646;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
function barajar(a, r) {
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(r() * (i + 1)),
      t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}
function hash(s) {
  var h = 7;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003;
  return h + 1;
}

/* trozos de código fuera de comentarios y textos: [{ini, fin}] */
function zonasCodigo(src) {
  var re = /\/\/.*$|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)'/gm,
    res = [],
    pos = 0,
    m;
  while ((m = re.exec(src))) {
    if (m.index > pos) res.push([pos, m.index]);
    pos = m.index + m[0].length;
  }
  if (pos < src.length) res.push([pos, src.length]);
  return res;
}
function lineaDe(src, i) {
  return src.slice(0, i).split('\n').length;
}
function lineaTexto(src, n) {
  return src.split('\n')[n - 1];
}
function esLineaTecnica(t) {
  return /^\s*(import |public class |class |interface |abstract class |\}|\{)/.test(t) || /^\s*(public static void main|\/\/)/.test(t.trim() === '' ? 'x' : t);
}

/* ---- mutaciones ---- */
var MUT = [
  ['<=', '<'], ['>=', '>'], ['==', '!='], ['!=', '=='], ['&&', '||'], ['||', '&&'], ['<', '<='], ['>', '>='], ['+', '-'], ['-', '+'], ['*', '+'], ['/', '*'], ['%', '/'], ['true', 'false'], ['false', 'true']
];
function candidatosMutacion(src) {
  var res = [];
  zonasCodigo(src).forEach(function (z) {
    var tr = src.slice(z[0], z[1]);
    var re = /<=|>=|==|!=|&&|\|\||\+\+|--|\b\d+\b|\btrue\b|\bfalse\b|[<>+\-*\/%]/g,
      m;
    while ((m = re.exec(tr))) {
      var ini = z[0] + m.index,
        t = m[0];
      var l = lineaDe(src, ini);
      if (esLineaTecnica(lineaTexto(src, l))) continue;
      if (t === '++' || t === '--') {
        res.push({ ini: ini, fin: ini + 2, a: t, b: t === '++' ? '--' : '++' });
        continue;
      }
      if (/^\d+$/.test(t)) {
        var n = parseInt(t, 10);
        res.push({ ini: ini, fin: ini + t.length, a: t, b: String(n + 1) });
        if (n > 0) res.push({ ini: ini, fin: ini + t.length, a: t, b: String(n - 1) });
        continue;
      }
      MUT.forEach(function (p) {
        if (p[0] === t) {
          /* evitar confundir < con <= etc. ya recogidos como símbolos completos */
          res.push({ ini: ini, fin: ini + t.length, a: t, b: p[1] });
        }
      });
    }
  });
  return res;
}
function aplicar(src, c) {
  return src.slice(0, c.ini) + c.b + src.slice(c.fin);
}
/* Java real rechaza dos «case» iguales en un mismo switch; el intérprete no. Esas variantes se descartan. */
function caseRepetido(src) {
  return src.split(/\bswitch\s*\(/).slice(1).some(function (seg) {
    var vistos = {}, re = /\bcase\s+([^:>\-]+?)\s*(?::|->)/g, m;
    while ((m = re.exec(seg))) { if (vistos[m[1]]) return true; vistos[m[1]] = 1; }
    return false;
  });
}
function correr(src, entrada) {
  if (caseRepetido(src)) return null;
  var r;
  try { r = JavaI.run(src, { input: entrada || '', ea: true, maxSteps: 60000 }); } catch (e) { return null; }
  if (r.compile || r.exception || r.halted) return null;
  return r.out.trim();
}


/* Cómo lo ejecuta el ordenador, paso a paso (para explicar después de responder) */
function traza(sol, entrada) {
  var t = Evaluador.trazar(sol, entrada), lineas = sol.split('\n'), res = [];
  for (var k = 0; k < t.pasos.length && res.length < 16; k++) {
    var p = t.pasos[k], q = t.pasos[k + 1];
    var cambios = [];
    if (q) q.vars.forEach(function (v) {
      var a = p.vars.filter(function (x) { return x.n === v.n; })[0];
      if (!a || a.v !== v.v) cambios.push(v.n + ' = ' + v.v);
    });
    var sale = (q ? q.out : t.salida).slice(p.out.length);
    var cod = (lineas[p.line - 1] || '').trim();
    if (!cambios.length && !sale && /^(for|while|if|else|switch|do)\b|^\}/.test(cod)) continue;
    res.push({ l: p.line, c: cod, v: cambios.join(', '), o: sale.replace(/\n$/, '') });
  }
  if (t.pasos.length > 16) res.push({ l: 0, c: '…', v: '', o: '' });
  return res;
}
/* Una versión ligeramente distinta de la solución (cambia un número u operador) que siga funcionando */
function mutantes(n, sol, entrada, cuantos, r) {
  var res = [], vistos = {}, cands = barajar(candidatosMutacion(sol).filter(function (c) { return /^\d+$/.test(c.a) || /^(<=|>=|<|>|\+|-|\*|%|&&|\|\|)$/.test(c.a); }), r);
  for (var i = 0; i < cands.length && res.length < cuantos; i++) {
    var codigo = aplicar(sol, cands[i]), o = correr(codigo, entrada);
    if (o === null || !o || o.split('\n').length > 8 || o === correr(sol, entrada) || vistos[o]) continue;
    vistos[o] = 1; res.push(codigo);
  }
  return res;
}

/* ---- tipo: predecir ---- */
function crearPredecir(n, sol, caso, extra) {
  if (sol.split('\n').length > 42) return null;
  var buena = correr(sol, caso.entrada);
  if (buena === null || !buena || buena.split('\n').length > 8) return null;
  var r = rng(hash(n.id) + 1 + extra * 101);
  var malas = {};
  var cands = barajar(candidatosMutacion(sol), r);
  for (var i = 0; i < cands.length && Object.keys(malas).length < 3; i++) {
    var o = correr(aplicar(sol, cands[i]), caso.entrada);
    if (o !== null && o !== buena && o !== '' && !malas[o]) malas[o] = 1;
  }
  var lista = Object.keys(malas);
  /* si faltan, se inventan cambiando números o el orden de las líneas */
  var intentos = 0;
  while (lista.length < 3 && intentos++ < 12) {
    var alt = buena.replace(/\d+/, function (d) {
      return String(parseInt(d, 10) + 1 + Math.floor(r() * 4));
    });
    if (alt === buena) {
      var ls = buena.split('\n');
      if (ls.length > 1) alt = ls.reverse().join('\n');
      else alt = buena + '!';
    }
    if (alt !== buena && lista.indexOf(alt) < 0) lista.push(alt);
  }
  if (lista.length < 3) return null;
  var opciones = barajar([buena].concat(lista.slice(0, 3)), r);
  return { codigo: sol, entrada: caso.entrada || '', opciones: opciones, correcta: opciones.indexOf(buena), explica: traza(sol, caso.entrada || '') };
}

/* ---- tipo: huecos ---- */
var POOLS = {
  op: ['<', '<=', '>', '>=', '==', '!=', '&&', '||', '+', '-', '*', '/', '%'],
  kw: ['for', 'while', 'if', 'else', 'return', 'break', 'continue', 'static', 'void', 'new', 'int', 'double', 'boolean', 'String', 'class'],
  met: ['println', 'print', 'equals', 'length', 'add', 'get', 'size', 'nextInt', 'nextLine', 'charAt', 'substring', 'toUpperCase', 'contains', 'put']
};
/* una pieza falsa que hace lo mismo que la buena en todos los casos del nivel no vale como opción */
function equivalente(n, sol, c, x) {
  var alt = sol.slice(0, c.ini) + x + sol.slice(c.fin);
  return n.casos.every(function (cs) {
    var a = correr(sol, cs.entrada), b = correr(alt, cs.entrada);
    return a !== null && b !== null && a === b;
  });
}
function crearHuecos(n, sol, extra, usados) {
  if (sol.split('\n').length > 38) return null;
  var r = rng(hash(n.id) + 2 + extra * 211);
  var cands = [];
  zonasCodigo(sol).forEach(function (z) {
    var tr = sol.slice(z[0], z[1]);
    var re = /<=|>=|==|!=|&&|\|\||\b\d+\b|\b(?:for|while|if|else|return|break|continue|static|void|new|boolean|double|class)\b|\.\s*(println|print|equals|length|add|get|size|nextInt|nextLine|charAt|substring|toUpperCase|contains|put)\b|(?<![<>=!+\-*\/%&|])[<>+\-*\/%](?![<>=+\-*\/%&|])/g,
      m;
    while ((m = re.exec(tr))) {
      var ini = z[0] + m.index,
        t = m[0],
        cat;
      if (m[1]) {
        ini += t.indexOf(m[1]);
        t = m[1];
        cat = 'met';
      } else if (/^\d+$/.test(t)) cat = 'num';
      else if (POOLS.kw.indexOf(t) >= 0) cat = 'kw';
      else cat = 'op';
      var l = lineaDe(sol, ini);
      if (esLineaTecnica(lineaTexto(sol, l))) continue;
      /* un signo menos/más delante de un número o dentro de ++ no vale como hueco */
      cands.push({ ini: ini, fin: ini + t.length, t: t, cat: cat, linea: l });
    }
  });
  cands = barajar(cands, r);
  var elegidos = [],
    lineasUsadas = {},
    porCat = {};
  cands.forEach(function (c) {
    if (elegidos.length >= 3 || lineasUsadas[c.linea]) return;
    if ((porCat[c.cat] || 0) >= 2) return;
    elegidos.push(c);
    lineasUsadas[c.linea] = 1;
    porCat[c.cat] = (porCat[c.cat] || 0) + 1;
  });
  if (elegidos.length < 2) return null;
  elegidos.sort(function (a, b) {
    return a.ini - b.ini;
  });
  var firma = elegidos.map(function (c) { return c.ini; }).join(',');
  if (usados && usados[firma]) return null;
  if (usados) usados[firma] = 1;
  var partes = [],
    huecos = [],
    pos = 0,
    sinOpciones = false;
  elegidos.forEach(function (c) {
    partes.push(sol.slice(pos, c.ini));
    pos = c.fin;
    var pool;
    if (c.cat === 'num') {
      var v = parseInt(c.t, 10);
      pool = [v + 1, v - 1 < 0 ? v + 2 : v - 1, v + 2, v * 2 + 1].map(String);
    } else pool = POOLS[c.cat];
    var dis = barajar(
      pool.filter(function (x) {
        return x !== c.t && !equivalente(n, sol, c, x);
      }),
      r
    ).slice(0, 3);
    if (dis.length < 2) { sinOpciones = true; return; }
    var ops = barajar([c.t].concat(dis), r);
    huecos.push({ opciones: ops, correcta: ops.indexOf(c.t), linea: c.linea });
  });
  partes.push(sol.slice(pos));
  if (sinOpciones) return null;
  return { partes: partes, huecos: huecos, tokens: elegidos.map(function (c) { return c.t; }) };
}

/* ---- tipo: ordenar ---- */
function crearOrdenar(n, sol, extra) {
  var lines = sol.split('\n');
  var iMain = -1;
  for (var i = 0; i < lines.length; i++) if (/public static void main\s*\(/.test(lines[i])) iMain = i;
  if (iMain < 0) return null;
  var prof = 0,
    fin = -1;
  for (var j = iMain; j < lines.length; j++) {
    var l = lines[j].replace(/"(?:[^"\\]|\\.)*"/g, '""').replace(/'(?:[^'\\]|\\.)'/g, "''");
    prof += (l.match(/\{/g) || []).length - (l.match(/\}/g) || []).length;
    if (j > iMain && prof === 0) {
      fin = j;
      break;
    }
  }
  if (fin < 0) return null;
  var cuerpo = lines.slice(iMain + 1, fin);
  /* unidades: instrucciones sueltas o bloques completos */
  var unidades = [],
    actual = [],
    pr = 0;
  cuerpo.forEach(function (ln) {
    if (!ln.trim() && !actual.length) return;
    actual.push(ln);
    var s = ln.replace(/"(?:[^"\\]|\\.)*"/g, '""').replace(/'(?:[^'\\]|\\.)'/g, "''");
    pr += (s.match(/\{/g) || []).length - (s.match(/\}/g) || []).length;
    if (pr === 0 && !/^\s*(\/\/|$)/.test(ln)) {
      unidades.push(actual.join('\n'));
      actual = [];
    } else if (pr === 0) actual = [];
  });
  if (unidades.length < 4 || unidades.length > 9) return null;
  /* el scanner y la lectura de datos no se desordenan: se quedan en el prefijo */
  var fijas = 0;
  while (fijas < unidades.length && /new Scanner|nextInt|nextLine|nextDouble/.test(unidades[fijas]) && /Scanner teclado/.test(unidades[fijas])) fijas++;
  var movibles = unidades.slice(fijas);
  if (movibles.length < 3) return null;
  var r = rng(hash(n.id) + 3 + extra * 307);
  var mezcla = movibles.slice(),
    t = 0;
  do {
    mezcla = barajar(movibles, r);
    t++;
  } while (mezcla.join('\n') === movibles.join('\n') && t < 10);
  if (mezcla.join('\n') === movibles.join('\n')) return null;
  var prefijo = lines.slice(0, iMain + 1).concat(unidades.slice(0, fijas).join('\n') ? [unidades.slice(0, fijas).join('\n')] : []);
  var sufijo = lines.slice(fin);
  return { prefijo: prefijo.join('\n'), sufijo: sufijo.join('\n'), unidades: mezcla, correcto: movibles };
}

/* ---- tipo: arreglar ---- */
/* devuelve una lista de variantes: { logico:{...} } o { sintaxis:{...} } */
function crearArreglar(n) {
  var sol = n.solucion, r = rng(hash(n.id) + 4), res = [];
  /* errores de lógica (hasta 2, en sitios distintos) */
  var cands = barajar(candidatosMutacion(sol), r), usados = {}, nl = 0;
  for (var i = 0; i < cands.length && nl < 3; i++) {
    var c = cands[i], malo = aplicar(sol, c), lin = lineaDe(sol, c.ini);
    if (usados[lin] || caseRepetido(malo)) continue;
    var ev = Evaluador.evaluar(n, malo);
    if (!ev.ok && !ev.compile && ev.esperada !== undefined) {
      usados[lin] = 1; nl++;
      res.push({ logico: { codigo: malo, linea: lin, original: c.a, cambiado: c.b, esperada: ev.esperada, obtenida: ev.obtenida, caso: ev.caso } });
    }
  }
  /* errores de sintaxis: falta ;  /  nombre de método mal escrito  /  falta un paréntesis  /  falta una llave */
  var ls0 = sol.split('\n'), sint = [];
  var puntos = [];
  ls0.forEach(function (ln, idx) { if (/;\s*$/.test(ln) && !/^\s*for\s*\(/.test(ln) && !esLineaTecnica(ln)) puntos.push(idx); });
  barajar(puntos, r).slice(0, 4).forEach(function (idx) {
    var ls = ls0.slice(); ls[idx] = ls[idx].replace(/;\s*$/, ''); sint.push({ codigo: ls.join('\n'), linea: idx + 1, tipo: 'punto' });
  });
  var pr = []; ls0.forEach(function (ln, idx) { if (/System\.out\.println\(/.test(ln)) pr.push(idx); });
  barajar(pr, r).slice(0, 1).forEach(function (idx) {
    var ls = ls0.slice(); ls[idx] = ls[idx].replace('println', 'printn'); sint.push({ codigo: ls.join('\n'), linea: idx + 1, tipo: 'nombre' });
  });
  var par = []; ls0.forEach(function (ln, idx) { if (/\)\s*;\s*$/.test(ln) && !esLineaTecnica(ln) && !/^\s*for/.test(ln)) par.push(idx); });
  barajar(par, r).slice(0, 1).forEach(function (idx) {
    var ls = ls0.slice(); ls[idx] = ls[idx].replace(/\)\s*;\s*$/, ';'); sint.push({ codigo: ls.join('\n'), linea: idx + 1, tipo: 'parentesis' });
  });
  var tipos = {}, ns = 0;
  barajar(sint, r).forEach(function (v) {
    if (ns >= 3 || tipos[v.tipo]) return;
    var ev2 = Evaluador.evaluar(n, v.codigo);
    if (!ev2.ok && ev2.compile) { tipos[v.tipo] = 1; ns++; res.push({ sintaxis: { codigo: v.codigo, linea: ev2.compile.line || v.linea, error: ev2.mensaje, tipo: v.tipo, lineaOrigen: v.linea } }); }
  });
  /* intercalar lógica y sintaxis para que no salgan siempre en el mismo orden */
  return res.length ? res : null;
}

var salida = {},
  cuenta = { predecir: 0, huecos: 0, ordenar: 0, arreglar: 0 };
NIVELES.forEach(function (n) {
  var o = {}, r = rng(hash(n.id) + 99);
  /* predecir: la solución con cada caso + versiones ligeramente distintas del programa */
  var pre = [], casos = n.casos.slice(0, 3);
  casos.forEach(function (c, k) {
    var p = crearPredecir(n, n.solucion, c, k);
    if (p && !pre.some(function (q) { return q.opciones[q.correcta] === p.opciones[p.correcta] && q.codigo === p.codigo; })) pre.push(p);
  });
  mutantes(n, n.solucion, n.casos[0].entrada, 5, r).forEach(function (cod, k) {
    var p = crearPredecir(n, cod, n.casos[0], 10 + k);
    if (p) pre.push(p);
  });
  if (pre.length) { o.predecir = pre.slice(0, 7); cuenta.predecir += o.predecir.length; }
  /* huecos: distintos huecos cada vez */
  var hue = [], usados = {};
  for (var k = 0; k < 14 && hue.length < 5; k++) {
    var h = crearHuecos(n, n.solucion, k, usados);
    if (h) hue.push(h);
  }
  if (hue.length) { o.huecos = hue; cuenta.huecos += hue.length; }
  /* ordenar: la solución y versiones modificadas del programa */
  var ord = [], d = crearOrdenar(n, n.solucion, 0);
  if (d) ord.push(d);
  mutantes(n, n.solucion, n.casos[0].entrada, 3, r).forEach(function (cod, k) {
    var d2 = crearOrdenar(n, cod, 5 + k);
    if (d2) ord.push(d2);
  });
  if (ord.length) { o.ordenar = ord.slice(0, 4); cuenta.ordenar += o.ordenar.length; }
  var a = crearArreglar(n);
  if (a) { o.arreglar = a; cuenta.arreglar += a.length; }
  salida[n.id] = o;
  console.log(n.id + '  P' + (o.predecir || []).length + ' H' + (o.huecos || []).length + ' O' + (o.ordenar || []).length + ' A' + (o.arreglar || []).length);
});
fs.writeFileSync(
  path.join(base, 'rpg', 'retos-generados.js'),
  '/* Generado por tools/generar-retos.js (no editar a mano) */\nvar RETOS_GEN = ' + JSON.stringify(salida) + ';\n'
);
console.log('\n' + NIVELES.length + ' niveles →', JSON.stringify(cuenta));
