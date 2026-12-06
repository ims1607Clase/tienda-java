/* ============================================================
   Ayudas comunes para escribir niveles
   Aquí están las plantillas de código y las comprobaciones que se repiten en varios niveles.
   ============================================================ */
var NIVELES = [];

/* Los productos de la tienda son números (así se usan en el código): TOMATE = 1, PAN = 2, REFRESCO = 3, CALABAZA = 4. */
var CONSTANTES_PRODUCTOS =
  '        final int TOMATE = 1;\n' +
  '        final int PAN = 2;\n' +
  '        final int REFRESCO = 3;\n' +
  '        final int CALABAZA = 4;\n';

function envolver(cuerpo, conScanner) {
  return (
    (conScanner ? 'import java.util.Scanner;\n\n' : '') +
    'public class Main {\n' +
    '    public static void main(String[] args) {\n' +
    (conScanner ? '        Scanner teclado = new Scanner(System.in);\n' : '') +
    cuerpo +
    '    }\n}\n'
  );
}

/* Programa vacío (lo que ve el alumno al abrir un nivel sencillo). */
var PLANTILLA = envolver('        // Escribe aquí tus órdenes\n\n');
var PLANTILLA_SCANNER = envolver('        // Escribe aquí tus órdenes\n\n', true);
/* Igual, pero con las constantes de los productos ya declaradas. */
var PLANTILLA_PRODUCTOS = envolver(CONSTANTES_PRODUCTOS + '\n        // Escribe aquí tus órdenes\n\n');
var PLANTILLA_SCANNER_PRODUCTOS = envolver(CONSTANTES_PRODUCTOS + '\n        // Escribe aquí tus órdenes\n\n', true);

/* Programa completo con el cuerpo de main y, si se quiere, métodos propios antes de main. */
function programa(cuerpo, metodos, conScanner) {
  return (
    (conScanner ? 'import java.util.Scanner;\n\n' : '') +
    'public class Main {\n' +
    (metodos ? metodos + '\n' : '') +
    '    public static void main(String[] args) {\n' +
    (conScanner ? '        Scanner teclado = new Scanner(System.in);\n' : '') +
    cuerpo +
    '    }\n}\n'
  );
}

/* ---- comprobaciones (meta) ---- */

/* Atender a todos los clientes de la cola. */
function metaServirTodos(est, salida, caso) {
  if (est.servidos !== est.totalClientes)
    return 'Quedan ' + (est.totalClientes - est.servidos) + ' cliente(s) sin atender.';
  if (caso.salida !== undefined && salida.trim() !== caso.salida)
    return 'La consola debería mostrar «' + caso.salida + '» y muestra «' + salida.trim() + '».';
  return true;
}

/* La bolsa del robot debe quedar con unos productos concretos (caso.bolsa) y, si se pide, un texto en consola. */
function metaBolsa(est, salida, caso) {
  var a = est.bolsa.slice().sort().join(','),
    b = (caso.bolsa || []).slice().sort().join(',');
  if (a !== b) return 'La bolsa debería llevar ' + (caso.bolsa.length || 'ningún') + ' producto(s) y lleva ' + (est.bolsa.length || 'ninguno') + '.';
  if (caso.salida !== undefined && salida.trim() !== caso.salida)
    return 'La consola debería mostrar «' + caso.salida + '» y muestra «' + salida.trim() + '».';
  return true;
}

/* Solo se comprueba lo que escribe el programa en la consola. */
function metaSalida(est, salida, caso) {
  if (salida.trim() !== caso.salida)
    return 'La consola debería mostrar «' + caso.salida + '» y muestra «' + salida.trim() + '».';
  return true;
}

/* ---- niveles de consola con varias clases (Unidades 4 a 8) ----
   «L([...])» une las líneas de un programa. «consola({...})» añade el nivel con los campos que se repiten. */
function L(lineas) {
  return lineas.join('\n') + '\n';
}
function consola(o) {
  o.soloConsola = true;
  o.meta = o.meta || metaSalida;
  o.casos = o.casos.map(function (c) {
    var r = { mapa: ['#t#', '.RX'], clientes: [[1, 2]] };
    for (var k in c) r[k] = c[k];
    return r;
  });
  NIVELES.push(o);
}
