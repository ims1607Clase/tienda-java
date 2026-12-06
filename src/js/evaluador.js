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

  /* Explica en lenguaje sencillo los errores más típicos (compilación y excepciones) */
  var EXPLICACIONES = [
    [/se esperaba ';'/, 'Cada instrucción termina en punto y coma (;). Mira el final de esa línea o de la anterior.'],
    [/no se encuentra el símbolo/, 'Java no conoce esa palabra. ¿La has declarado antes? ¿Está escrita igual, con las mismas mayúsculas y minúsculas?'],
    [/tipos incompatibles/, 'Intentas guardar un dato de un tipo en una variable de otro tipo (por ejemplo un double en un int). Cambia el tipo de la variable o usa un casting.'],
    [/la condición debe ser boolean/, 'Dentro del if o del while va una condición que valga true o false, por ejemplo x > 5 o x == 3 (con == se compara, con = se asigna).'],
    [/no se encuentra el método/, 'Revisa el nombre del método y los argumentos que le pasas (cuántos son y de qué tipo).'],
    [/debe devolver un valor/, 'Falta un return: el método debe devolver un valor del tipo indicado antes de su nombre.'],
    [/constante \(final\)/, 'Una variable final no puede cambiar de valor después de darle el primero.'],
    [/no hay ningún método main/, 'El programa necesita public static void main(String[] args).'],
    [/se esperaba '\}'|se esperaba '\)'|se esperaba '\{'/, 'Revisa los paréntesis y las llaves: cada ( y cada { tiene que cerrarse con su ) o }.'],
    [/ArrayIndexOutOfBounds|fuera de (los )?límites|fuera del rango/i, 'Te sales del array: el primer índice es 0 y el último es length - 1.'],
    [/ArithmeticException|by zero/, 'Estás dividiendo entre cero. Comprueba el divisor antes de dividir.'],
    [/NumberFormatException/, 'Ese texto no se puede convertir a número. Comprueba que solo tiene dígitos.'],
    [/NullPointerException/, 'Usas una variable que vale null (no apunta a ningún objeto). Asegúrate de crear el objeto con new antes de usarlo.'],
    [/InputMismatchException/, 'Scanner esperaba otro tipo de dato (por ejemplo un número) y ha leído otra cosa.'],
    [/NoSuchElementException/, 'El programa pide más datos de los que hay. Escribe todas las entradas, una por línea.'],
    [/bucle infinito|tardó demasiado/, 'La condición del bucle nunca se vuelve falsa: comprueba que la variable cambia dentro del bucle.']
  ];
  function explicar(msg) {
    for (var i = 0; i < EXPLICACIONES.length; i++) if (EXPLICACIONES[i][0].test(msg)) return EXPLICACIONES[i][1];
    return '';
  }

  /* Ejecuta un programa con una entrada de teclado y devuelve { ok, salida, error } */
  function correr(codigo, entrada) {
    var r = JavaI.run(codigo, { input: entrada || '', ea: true, maxSteps: 400000 });
    var error = '';
    if (r.compile) error = 'Error de compilación en la línea ' + r.compile.line + ': ' + r.compile.msg;
    else if (r.exception) error = 'Excepción sin tratar: ' + r.exception;
    else if (r.halted) error = r.halted;
    var ex = error ? explicar(error) : '';
    if (ex) error += '\n💡 ' + ex;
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

  /* Ejecuta anotando, antes de cada instrucción, la línea, las variables y la salida hasta ese momento */
  function trazar(codigo, entrada) {
    var pasos = [], MAX = 600;
    var r = JavaI.run(codigo, {
      input: entrada || '', ea: true, maxSteps: 400000,
      onStmt: function (line, fr, it) {
        if (pasos.length >= MAX) return;
        var vars = [];
        fr.scopes.forEach(function (sc) {
          sc.forEach(function (en, nombre) {
            var t;
            try { t = en.val === undefined ? '—' : it.toStr(en.val); } catch (x) { t = '?'; }
            if (nombre === 'args') return;
            vars.push({ n: nombre, t: typeof en.type === 'string' ? en.type : 'objeto', v: t });
          });
        });
        var o = it.out.join(''), u = pasos[pasos.length - 1], clave = JSON.stringify(vars);
        if (u && u.line === line && u.clave === clave && u.out === o) return;
        pasos.push({ line: line, vars: vars, out: o, clave: clave });
      }
    });
    var error = r.compile ? 'Error de compilación en la línea ' + r.compile.line + ': ' + r.compile.msg : r.exception ? 'Excepción: ' + r.exception : r.halted || '';
    return { pasos: pasos, salida: r.out || '', error: error, truncado: pasos.length >= MAX };
  }

  root.Evaluador = { evaluar: evaluar, correr: correr, trazar: trazar, explicar: explicar, sinComentarios: sinComentarios };
  if (typeof module !== 'undefined') module.exports = root.Evaluador;
})(typeof window !== 'undefined' ? window : globalThis);
