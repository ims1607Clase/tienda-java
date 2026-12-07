/* Genera la lista de archivos del juego en web/jugar/sw.js para que funcione sin conexión. Se ejecuta al construir la web. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const raiz = path.join(__dirname, '..', 'web', 'jugar');
const lista = [];
(function rec(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) rec(p); else if (f !== 'sw.js') lista.push(path.relative(raiz, p).split(path.sep).join('/')); } })(raiz);
const h = crypto.createHash('sha1'); lista.sort().forEach((f) => h.update(f).update(fs.readFileSync(path.join(raiz, f))));
const sw = path.join(raiz, 'sw.js');
let s = fs.readFileSync(sw, 'utf8');
s = s.replace("var CACHE = 'reino-v1';", "var CACHE = 'reino-" + h.digest('hex').slice(0, 10) + "';").replace('var PRECACHE = [];', 'var PRECACHE = ' + JSON.stringify(lista) + ';');
fs.writeFileSync(sw, s);
console.log('sw.js: ' + lista.length + ' archivos para uso sin conexión');
