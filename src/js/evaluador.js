/* ============================================================
   EVALUADOR
   Ejecuta el código del jugador con el intérprete de Java y lo compara con cada caso del reto
   (entrada del teclado + salida esperada). Después comprueba las reglas del enunciado (por ejemplo «usa un while»).
   No toca la pantalla: se usa también desde test/verificar.js y tools/generar-retos.js.
   ============================================================ */
(function (root) {
  'use strict';
  var JavaI = root.JavaI || (typeof require !== 'undefined' ? require('./interprete-java.js') : null);

  function sinComentarios(s) {
    return s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  }

  /* Ejecuta un programa con una entrada de teclado y devuelve { ok, salida, error } */
  function correr(codigo, entrada) {
    var r = JavaI.run(codigo, { input: entrada || '', ea: true, maxSteps: 400000 });
    var error = '';
    if (r.compile) error = 'Error de compilación en la línea ' + r.compile.line + ': ' + r.compile.msg;
    else if (r.exception) error = 'Excepción sin tratar: ' + r.exception;
    else if (r.halted) error = r.halted;
    return { ok: !error, salida: r.out || '', error: error, compile: r.compile || null };
  }

  /* Devuelve { ok, mensaje, caso (índice del primer caso que falla o -1), salida (de la última ejecución) } */
  function evaluar(nivel, codigo) {
    var limpio = sinComentarios(codigo);
    var out = { ok: false, mensaje: '', caso: -1, salida: '', compile: null };
    for (var i = 0; i < nivel.casos.length; i++) {
      var caso = nivel.casos[i];
      var r = correr(codigo, caso.entrada);
      out.salida = r.salida;
      if (r.error) {
        out.caso = i;
        out.compile = r.compile;
        out.mensaje = (nivel.casos.length > 1 && !r.compile ? 'Caso ' + (i + 1) + ' de ' + nivel.casos.length + ': ' : '') + r.error;
        return out;
      }
      if (r.salida.trim() !== caso.salida) {
        out.caso = i;
        out.esperada = caso.salida;
        out.obtenida = r.salida.trim();
        out.mensaje =
          (nivel.casos.length > 1 ? 'Caso ' + (i + 1) + ' de ' + nivel.casos.length + (caso.entrada ? ' (entrada: ' + caso.entrada.replace(/\n/g, ' ') + ')' : '') + ': ' : '') +
          'la consola debería mostrar «' + caso.salida + '» y muestra «' + r.salida.trim() + '».';
        return out;
      }
    }
    for (var k = 0; k < (nivel.reglas || []).length; k++) {
      if (!nivel.reglas[k].re.test(limpio)) {
        out.mensaje = 'La salida es correcta, pero el reto pide algo más: ' + nivel.reglas[k].msg;
        out.reglaFalla = true;
        return out;
      }
    }
    out.ok = true;
    out.mensaje = '¡Reto superado!';
    return out;
  }

  root.Evaluador = { evaluar: evaluar, correr: correr, sinComentarios: sinComentarios };
  if (typeof module !== 'undefined') module.exports = root.Evaluador;
})(typeof window !== 'undefined' ? window : globalThis);
