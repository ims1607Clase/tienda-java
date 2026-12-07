/* Comprueba que en los 9 mapas se llega desde el inicio a todos los personajes, al jefe y a los portales. node test/mapas.js */
global.window = global; global.document = { createElement: function () { return { getContext: function () { return new Proxy({}, { get: function () { return function () {}; }, set: function () { return true; } }); }, width: 0, height: 0 }; } };
var fs = require('fs'), path = require('path'), vm = require('vm');
var base = path.join(__dirname, '..', 'src', 'js');
['rpg/sprites.js'].forEach(function (f) { vm.runInThisContext(fs.readFileSync(path.join(base, f), 'utf8'), { filename: f }); });
var niveles = []; global.NIVELES = niveles;
fs.readdirSync(path.join(base, 'niveles')).sort().forEach(function (f) { vm.runInThisContext(fs.readFileSync(path.join(base, 'niveles', f), 'utf8'), { filename: f }); });
vm.runInThisContext(fs.readFileSync(path.join(base, 'rpg/mundos.js'), 'utf8'));
var mal = 0;
function revisar(M, nombre) {
  var seen = new Uint8Array(M.w * M.h), q = [[Math.floor(M.inicio.x), Math.floor(M.inicio.y)]];
  seen[q[0][1] * M.w + q[0][0]] = 1;
  for (var k = 0; k < q.length; k++) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
    var x = q[k][0] + d[0], y = q[k][1] + d[1];
    if (x < 0 || y < 0 || x >= M.w || y >= M.h || seen[y * M.w + x] || M.bloq[y * M.w + x]) return;
    seen[y * M.w + x] = 1; q.push([x, y]);
  });
  function llega(x, y) { for (var j = -2; j <= 2; j++) for (var i = -2; i <= 2; i++) { var a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < M.w && b < M.h && seen[b * M.w + a]) return true; } return false; }
  M.npcs.forEach(function (n) { if (!llega((n.acceso || n).x, (n.acceso || n).y)) { mal++; console.log(nombre, 'NPC inaccesible', n.id, n.x, n.y); } });
  if (M.jefe && !llega(M.jefe.x, M.jefe.y)) { mal++; console.log(nombre, 'jefe inaccesible'); }
  M.portales.forEach(function (p) { if (!llega(p.x + 1, p.y + 1)) { mal++; console.log(nombre, 'portal inaccesible', p.region || p.destino, p.x, p.y); } });
  var libres = 0; for (var i = 0; i < seen.length; i++) libres += seen[i]; console.log(nombre, 'casillas alcanzables:', libres);
}
revisar(Mundos.construirVilla(), 'Villa');
Mundos.REGIONES.slice(1).forEach(function (reg) { revisar(Mundos.construir(reg, NIVELES.filter(function (n) { return n.unidad === reg.unidad; })), 'Región ' + reg.id); });
console.log(mal ? mal + ' PROBLEMAS' : 'Todos los mapas son transitables');
process.exit(mal ? 1 : 0);
