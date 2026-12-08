/* ============================================================
   NOMBRES: qué nombres se pueden usar en el ranking público.
   Se usa en el juego y también en el servidor (api/ranking.js).
   ============================================================ */
(function (root) {
  'use strict';
  /* palabras que no se admiten (como palabra suelta o dentro del nombre si son largas) */
  var CORTAS = ['puta', 'puto', 'putas', 'putos', 'polla', 'pollas', 'pene', 'verga', 'coño', 'cono', 'culo', 'ojete', 'mierda', 'cabron', 'zorra', 'nazi', 'sida', 'tonto', 'idiota', 'perra', 'chocho', 'sexo', 'porno', 'follar', 'joder', 'cagar'];
  var LARGAS = ['gilipollas', 'hijoputa', 'hijaputa', 'cabrona', 'maricon', 'subnormal', 'retrasado', 'mongolo', 'imbecil', 'estupido', 'hitler', 'nazismo', 'violador', 'pederasta', 'pedofilo', 'terrorista', 'mamahuevo', 'capullo', 'pajero', 'follador', 'cojones', 'coñazo', 'pendejo', 'chingar', 'chinga', 'negrata', 'sudaca', 'moromierda'];
  var RESERVADOS = ['aprendiz', 'admin', 'administrador', 'moderador', 'moderadora', 'staff', 'oficial', 'soporte', 'reinodelcodigo', 'javaquest', 'profesor', 'maestramain', 'nullus'];
  var LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i', '€': 'e' };
  function sinTildes(s) { return String(s || '').toLowerCase().replace(/ñ/g, 'n').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function leet(s) { return s.replace(/[01345 7@$!€]/g, function (c) { return LEET[c] || c; }); }
  /* clave única de un nombre: sin mayúsculas, tildes, símbolos ni números parecidos a letras */
  function clave(n) { return leet(sinTildes(n)).replace(/[^a-z0-9]/g, ''); }
  function permitido(n) {
    var base = sinTildes(n), c = clave(n);
    if (RESERVADOS.indexOf(c) >= 0) return false;
    for (var i = 0; i < LARGAS.length; i++) if (c.indexOf(sinTildes(LARGAS[i])) >= 0) return false;
    var palabras = leet(base).split(/[^a-z0-9]+/).filter(Boolean).concat(base.split(/[^a-z0-9]+/).filter(Boolean));
    for (var j = 0; j < palabras.length; j++) if (CORTAS.indexOf(palabras[j]) >= 0) return false;
    /* letras repetidas para saltarse el filtro: «puuuuta» */
    var comp = c.replace(/(.)\1+/g, '$1');
    for (var k = 0; k < CORTAS.length; k++) if (CORTAS[k].length >= 4 && comp === CORTAS[k].replace(/(.)\1+/g, '$1')) return false;
    return true;
  }
  /* forma: 2-14 letras, números, espacios, punto, guion o guion bajo, empezando por letra o número */
  function forma(n) { return /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,13}$/u.test(n); }
  function valido(n) { n = String(n || '').replace(/\s+/g, ' ').trim(); return forma(n) && permitido(n); }
  root.Nombres = { valido: valido, forma: forma, permitido: permitido, clave: clave };
})(typeof window !== 'undefined' ? window : globalThis);
