/* Convierte docs/apuntes/unidad-XX.md en src/js/rpg/apuntes-data.js (los apuntes que se leen dentro del juego).
   Uso: node tools/generar-apuntes.js */
var fs = require('fs'), path = require('path');
var dir = path.join(__dirname, '..', 'docs', 'apuntes');
var out = fs.readdirSync(dir).filter(function (f) { return /^unidad-\d+\.md$/.test(f); }).sort().map(function (f) {
  return { unidad: parseInt(f.match(/\d+/)[0], 10), md: fs.readFileSync(path.join(dir, f), 'utf8') };
});
fs.writeFileSync(path.join(__dirname, '..', 'src', 'js', 'rpg', 'apuntes-data.js'), '/* Generado por tools/generar-apuntes.js (no editar a mano; edita docs/apuntes/*.md) */\nvar APUNTES_MD = ' + JSON.stringify(out) + ';\n');
console.log(out.length + ' unidades de apuntes');
