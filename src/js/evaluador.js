/* ============================================================
   EVALUADOR
   Comprueba el código del alumno contra un nivel: primero las reglas del enunciado
   (por ejemplo "usa un while") y después ejecuta cada caso de prueba en el mundo del robot.
   No toca la pantalla, así se puede usar también desde test/verificar.js.
   ============================================================ */
(function (root) {
  'use strict';
  var Mundo = root.Mundo || (typeof require !== 'undefined' ? require('./mundo.js') : null);

  function sinComentarios(s) {
    return s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  }

  /* Devuelve { ok, mensaje, caso (índice del primer caso que falla o -1), corridas[] } */
  function evaluar(nivel, codigo) {
    var limpio = sinComentarios(codigo);
    var corridas = [];
    for (var i = 0; i < nivel.casos.length; i++) {
      var caso = nivel.casos[i];
      var r = Mundo.ejecutar(codigo, caso, { objetos: nivel.objetos, soloConsola: nivel.soloConsola });
      var fallo = Mundo.motivoFallo(r);
      var meta = fallo ? fallo : nivel.meta(r.est, r.salida, caso);
      corridas.push({ caso: caso, r: r, ok: meta === true, mensaje: meta === true ? '' : meta });
      if (r.compile) break; /* si no compila, no hace falta probar el resto */
    }
    var mal = corridas.filter(function (c) {
      return !c.ok;
    })[0];
    var out = { corridas: corridas, ok: false, mensaje: '', caso: -1 };
    if (mal) {
      out.caso = corridas.indexOf(mal);
      out.mensaje =
        (nivel.casos.length > 1 && !mal.r.compile ? 'Caso ' + (out.caso + 1) + ' de ' + nivel.casos.length + ': ' : '') +
        mal.mensaje;
      return out;
    }
    for (var k = 0; k < (nivel.reglas || []).length; k++) {
      if (!nivel.reglas[k].re.test(limpio)) {
        out.mensaje = 'El robot lo consigue, pero el enunciado pide algo más: ' + nivel.reglas[k].msg;
        out.reglaFalla = true;
        return out;
      }
    }
    out.ok = true;
    out.mensaje = '¡Nivel superado!';
    return out;
  }

  root.Evaluador = { evaluar: evaluar, sinComentarios: sinComentarios };
  if (typeof module !== 'undefined') module.exports = root.Evaluador;
})(typeof window !== 'undefined' ? window : globalThis);
