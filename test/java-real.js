/* Cruza las soluciones de los niveles con Java de verdad (si hay JDK): node test/java-real.js [prefijo]
   Para cada caso ejecuta «java Main.java» con la entrada y compara con la salida esperada del nivel. */
var fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process'), os = require('os');
var base = path.join(__dirname, '..', 'src', 'js');
var ctx = vm.createContext({ console: console });
fs.readdirSync(path.join(base, 'niveles')).filter(function (f) { return /^(comun|unidad-\d+)\.js$/.test(f); }).sort()
  .forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(base, 'niveles', f), 'utf8'), ctx); });
var NIVELES = vm.runInContext('NIVELES', ctx), pref = process.argv[2] || '', mal = 0, n = 0;
var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jr-'));
NIVELES.forEach(function (nv) {
  if (nv.id.indexOf(pref) !== 0 || !nv.soloConsola || nv.sinJavaReal) return;
  nv.casos.forEach(function (c, i) {
    if (c.salida === undefined) return;
    var d = path.join(dir, nv.id + '-' + i); fs.mkdirSync(d); fs.writeFileSync(path.join(d, 'Main.java'), nv.solucion);
    var cmp = cp.spawnSync('javac', ['-encoding', 'UTF-8', 'Main.java'], { cwd: d, encoding: 'utf8' });
    var r = cmp.status ? cmp : cp.spawnSync('java', ['-Duser.language=' + (/\d\.\d/.test(c.entrada || '') ? 'en' : 'es'), '-Duser.country=' + (/\d\.\d/.test(c.entrada || '') ? 'US' : 'ES'), '-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', 'Main'], { cwd: d, input: (c.entrada || '') + '\n', encoding: 'utf8' });
    var out = (r.stdout || '').trim().replace(/\r/g, ''); n++;
    if (out !== c.salida) { mal++; console.log('✗ ' + nv.id + ' caso ' + i + '\n  esperado: ' + JSON.stringify(c.salida) + '\n  Java real: ' + JSON.stringify(out) + (r.stderr && !/Picked up/.test(r.stderr.split('\n')[0] + '') ? '\n  ' + r.stderr.split('\n').filter(function (l) { return !/Picked up/.test(l); }).slice(0, 3).join('\n  ') : '')); }
  });
});
console.log(n + ' casos comparados con Java real, ' + mal + ' diferencia(s)');
process.exit(mal ? 1 : 0);
