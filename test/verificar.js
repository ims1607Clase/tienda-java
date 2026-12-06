/* ============================================================
   VERIFICACIÓN DE NIVELES (sin ventana)
   Comprueba que:
     1. la solución de cada nivel lo supera;
     2. el código inicial NO lo supera (si lo superase, el nivel no tendría gracia);
     3. los ids no se repiten.
   Uso:  node test/verificar.js
   ============================================================ */
var fs = require('fs'),
  path = require('path'),
  vm = require('vm');
var base = path.join(__dirname, '..', 'src', 'js');
require(path.join(base, 'interprete-java.js'));
require(path.join(base, 'mundo.js'));
var Evaluador = require(path.join(base, 'evaluador.js'));

var ctx = vm.createContext({ console: console });
var ficheros = fs
  .readdirSync(path.join(base, 'niveles'))
  .filter(function (f) {
    return /^(comun|unidad-\d+)\.js$/.test(f);
  })
  .sort();
ficheros.forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(base, 'niveles', f), 'utf8'), ctx, { filename: f });
});
var NIVELES = vm.runInContext('NIVELES', ctx);

var fallos = 0,
  ids = {};
NIVELES.forEach(function (n) {
  if (ids[n.id]) {
    console.log('✗ id repetido: ' + n.id);
    fallos++;
  }
  ids[n.id] = 1;
  var s = Evaluador.evaluar(n, n.solucion);
  var i = Evaluador.evaluar(n, n.inicio);
  var estado = s.ok ? '✓' : '✗';
  var aviso = i.ok ? '  ⚠ el código inicial ya lo supera' : '';
  if (!s.ok || i.ok) fallos++;
  console.log(estado + ' ' + n.id + ' ' + n.titulo + (s.ok ? '' : '  → ' + s.mensaje) + aviso);
});
console.log('\n' + NIVELES.length + ' niveles, ' + fallos + ' problema(s)');
process.exit(fallos ? 1 : 0);
