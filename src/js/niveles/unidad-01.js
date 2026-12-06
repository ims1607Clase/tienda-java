/* ============================================================
   UNIDAD 01 · Introducción a la programación con Java
   Aquí NO hay objetos ni robot: son programas sencillos que escriben en la consola.
   Niveles basados en los apartados 8 (Primeros pasos), 9 (Tipos de datos, Operadores y Variables)
   y 10 (Entrada y salida por consola) de los apuntes.
   «soloConsola: true» = el nivel no usa las órdenes del robot (mover(), coger()…), que llegan en la Unidad 2.
   Campos: id, unidad, apartado, titulo, desbloquea, teoria (HTML), objetivo, pistas[], inicio (código inicial),
           casos[] (mapa + clientes + entrada del teclado + salida esperada), meta, reglas[], solucion.
   ============================================================ */
var P1 = envolver('        // Escribe aquí tu programa\n\n');
var P1_SCANNER = envolver('        // Escribe aquí tu programa\n\n', true);
var CASO_TIENDA = { mapa: ['#t#', '.RX'], clientes: [[1, 2]] };
function caso1(extra) {
  var c = { mapa: CASO_TIENDA.mapa, clientes: CASO_TIENDA.clientes };
  for (var k in extra) c[k] = extra[k];
  return c;
}

NIVELES.push({
  id: 'u1-01',
  unidad: 1,
  soloConsola: true,
  apartado: '8 Primeros pasos',
  titulo: 'Hola, mundo',
  desbloquea: 'Método main y System.out.println',
  teoria:
    '<p>Un programa en Java empieza siempre en el método <code>main</code>. Las instrucciones se ejecutan <b>una detrás de otra, de arriba abajo</b>, y cada una acaba en <code>;</code></p>' +
    '<p>Para escribir un texto en la consola se usa <code>System.out.println("Hola");</code> El texto va entre comillas.</p>',
  objetivo: 'Escribe en la consola exactamente: <code>Bienvenido a Tienda Java</code>',
  pistas: ['Dentro de main escribe una instrucción con System.out.println.', '<code>System.out.println("Bienvenido a Tienda Java");</code>'],
  inicio: P1,
  casos: [caso1({ salida: 'Bienvenido a Tienda Java' })],
  meta: metaSalida,
  reglas: [{ re: /System\.out\.println\s*\(/, msg: 'Escribe en la consola con System.out.println(...);' }],
  solucion: programa('        System.out.println("Bienvenido a Tienda Java");\n')
});

NIVELES.push({
  id: 'u1-02',
  unidad: 1,
  soloConsola: true,
  apartado: '8 Primeros pasos',
  titulo: 'El orden importa',
  desbloquea: 'Ejecución secuencial',
  teoria:
    '<p>Java ejecuta las instrucciones <b>en el orden en que están escritas</b>. Si cambias el orden, cambia lo que sale por la consola.</p>',
  objetivo:
    'Este programa escribe el ticket, pero las líneas están desordenadas. Ordénalas para que salga:<br><code>TICKET</code><br><code>Tomate: 2 €</code><br><code>Pan: 1 €</code>',
  pistas: ['Primero tiene que salir TICKET.', 'Después el tomate y por último el pan.'],
  inicio: envolver(
    '        System.out.println("Pan: 1 €");\n        System.out.println("TICKET");\n        System.out.println("Tomate: 2 €");\n'
  ),
  casos: [caso1({ salida: 'TICKET\nTomate: 2 €\nPan: 1 €' })],
  meta: metaSalida,
  reglas: [],
  solucion: programa(
    '        System.out.println("TICKET");\n        System.out.println("Tomate: 2 €");\n        System.out.println("Pan: 1 €");\n'
  )
});

NIVELES.push({
  id: 'u1-03',
  unidad: 1,
  soloConsola: true,
  apartado: '9 Variables',
  titulo: 'Guardar un dato: variables',
  desbloquea: 'Variables y tipo int',
  teoria:
    '<p>Una <b>variable</b> guarda un dato con un nombre. Se declara con su tipo: <code>int tomates = 3;</code> (<code>int</code> guarda números enteros).</p>' +
    '<p>El nombre de una variable va en <b>lowerCamelCase</b> (<code>totalPanes</code>). Después la puedes usar donde quieras y unir con <code>+</code> a un texto: <code>"Hay " + tomates</code></p>',
  objetivo:
    'Guarda 3 tomates y 2 panes en dos variables <code>int</code> y escribe: <code>Llevas 3 tomates y 2 panes</code> usando las variables (no escribas los números dentro del texto).',
  pistas: [
    'Declara <code>int tomates = 3;</code> y <code>int panes = 2;</code>',
    'Une el texto y las variables con +: <code>"Llevas " + tomates + " tomates y " + panes + " panes"</code>',
    'Pon eso dentro de <code>System.out.println(...)</code>'
  ],
  inicio: P1,
  casos: [caso1({ salida: 'Llevas 3 tomates y 2 panes' })],
  meta: metaSalida,
  reglas: [
    { re: /\bint\s+[a-z]\w*\s*=\s*3\s*;/, msg: 'Declara una variable int con el valor 3, por ejemplo int tomates = 3;' },
    { re: /\bint\s+[a-z]\w*\s*=\s*2\s*;/, msg: 'Declara otra variable int con el valor 2.' },
    { re: /println\s*\([^;]*\+\s*[a-z]\w*/, msg: 'Usa las variables dentro del println, unidas con +.' }
  ],
  solucion: programa(
    '        int tomates = 3;\n        int panes = 2;\n        System.out.println("Llevas " + tomates + " tomates y " + panes + " panes");\n'
  )
});

NIVELES.push({
  id: 'u1-04',
  unidad: 1,
  soloConsola: true,
  apartado: '9 Variables y Operadores',
  titulo: 'Constantes y operadores',
  desbloquea: 'Constantes y operadores aritméticos',
  teoria:
    '<p>Un valor que no debe cambiar se declara con <code>final</code> y su nombre va en MAYÚSCULAS: <code>final int PRECIO = 2;</code></p>' +
    '<p>Los <b>operadores aritméticos</b> son <code>+ - * / %</code>. Con dos <code>int</code>, la división <code>/</code> es <b>entera</b> (17 / 5 = 3) y <code>%</code> da el resto (17 % 5 = 2).</p>',
  objetivo:
    'Declara la constante <code>PRECIO_TOMATE</code> = 2. Calcula lo que cuestan 5 tomates y escribe <code>Total: 10 €</code>. Después hay 17 panes para meter en bolsas de 5: escribe <code>Bolsas llenas: 3</code> y <code>Sobran: 2</code> usando <code>/</code> y <code>%</code>.',
  pistas: [
    '<code>final int PRECIO_TOMATE = 2;</code> y <code>int tomates = 5;</code>',
    'Total: <code>PRECIO_TOMATE * tomates</code>',
    'Con 17 panes y bolsas de 5: <code>17 / 5</code> son las bolsas llenas y <code>17 % 5</code> los que sobran.'
  ],
  inicio: P1,
  casos: [caso1({ salida: 'Total: 10 €\nBolsas llenas: 3\nSobran: 2' })],
  meta: metaSalida,
  reglas: [
    { re: /final\s+int\s+[A-Z][A-Z_0-9]*\s*=/, msg: 'Declara la constante: final int PRECIO_TOMATE = 2;' },
    { re: /\//, msg: 'Usa el operador / para las bolsas llenas.' },
    { re: /%/, msg: 'Usa el operador % para los que sobran.' }
  ],
  solucion: programa(
    '        final int PRECIO_TOMATE = 2;\n        int tomates = 5;\n        int panes = 17;\n        System.out.println("Total: " + PRECIO_TOMATE * tomates + " €");\n        System.out.println("Bolsas llenas: " + panes / 5);\n        System.out.println("Sobran: " + panes % 5);\n'
  )
});

NIVELES.push({
  id: 'u1-05',
  unidad: 1,
  soloConsola: true,
  apartado: '9 Tipos de datos',
  titulo: 'De double a int: casting',
  desbloquea: 'Tipo double y casting',
  teoria:
    '<p>Un <code>double</code> guarda decimales y un <code>int</code> no. No puedes meter un <code>double</code> en un <code>int</code> sin más: hay que hacer un <b>casting</b>.</p>' +
    '<p><code>(int) 5.7</code> da <code>5</code>: se quitan los decimales, <b>no se redondea</b>.</p>',
  objetivo:
    'El kilo de queso cuesta 2.5 € y el cliente se lleva 3 kilos. El programa de abajo da un error. Arréglalo con un casting para que salga:<br><code>Total: 7.5</code><br><code>Sin céntimos: 7</code>',
  pistas: ['El error está en la línea que guarda un double dentro de un int.', 'Convierte el valor: <code>(int) total</code>', '<code>int entero = (int) total;</code>'],
  inicio: envolver(
    '        double precioKilo = 2.5;\n        int kilos = 3;\n        double total = precioKilo * kilos;\n        int entero = total;\n        System.out.println("Total: " + total);\n        System.out.println("Sin céntimos: " + entero);\n'
  ),
  casos: [caso1({ salida: 'Total: 7.5\nSin céntimos: 7' })],
  meta: metaSalida,
  reglas: [{ re: /\(\s*int\s*\)/, msg: 'Usa un casting (int).' }],
  solucion: programa(
    '        double precioKilo = 2.5;\n        int kilos = 3;\n        double total = precioKilo * kilos;\n        int entero = (int) total;\n        System.out.println("Total: " + total);\n        System.out.println("Sin céntimos: " + entero);\n'
  )
});

NIVELES.push({
  id: 'u1-06',
  unidad: 1,
  soloConsola: true,
  apartado: '9 Operadores',
  titulo: 'La clase Math',
  desbloquea: 'Clase Math',
  teoria:
    '<p>La clase <code>Math</code> trae operaciones matemáticas: <code>Math.sqrt(x)</code> (raíz cuadrada), <code>Math.pow(a, b)</code> (potencia), <code>Math.abs(x)</code>, <code>Math.max(a, b)</code>, <code>Math.min(a, b)</code>…</p>' +
    '<p>Cuidado: <code>Math.sqrt</code> y <code>Math.pow</code> devuelven <code>double</code> (por eso salen con «.0»).</p>',
  objetivo:
    'Usa Math para escribir:<br><code>Lado: 7.0</code> (el lado de un suelo cuadrado de 49 baldosas)<br><code>Bolsas: 32.0</code> (2 elevado a 5)<br><code>Más caro: 4</code> (el mayor entre 2 y 4)',
  pistas: ['Raíz cuadrada: <code>Math.sqrt(49)</code>', 'Potencia: <code>Math.pow(2, 5)</code>', 'El mayor de dos números: <code>Math.max(2, 4)</code>'],
  inicio: P1,
  casos: [caso1({ salida: 'Lado: 7.0\nBolsas: 32.0\nMás caro: 4' })],
  meta: metaSalida,
  reglas: [
    { re: /Math\.sqrt/, msg: 'Usa Math.sqrt.' },
    { re: /Math\.pow/, msg: 'Usa Math.pow.' },
    { re: /Math\.max/, msg: 'Usa Math.max.' }
  ],
  solucion: programa(
    '        System.out.println("Lado: " + Math.sqrt(49));\n        System.out.println("Bolsas: " + Math.pow(2, 5));\n        System.out.println("Más caro: " + Math.max(2, 4));\n'
  )
});

NIVELES.push({
  id: 'u1-07',
  unidad: 1,
  soloConsola: true,
  apartado: '10 Entrada y salida por consola',
  titulo: 'print y println',
  desbloquea: 'System.out.print y concatenación',
  teoria:
    '<p><code>System.out.println(...)</code> escribe y <b>salta de línea</b>. <code>System.out.print(...)</code> escribe y se queda en la misma línea.</p>' +
    '<p>Con <code>+</code> se unen textos y variables (<b>concatenar</b>): <code>"Total: " + total + " €"</code></p>',
  objetivo:
    'Ya están los precios guardados en variables. Escribe todo en <b>una sola línea</b>: <code>Tomate: 2 € | Pan: 1 €</code> usando <code>print</code> para la primera parte y <code>println</code> para la segunda.',
  pistas: ['Primero <code>System.out.print("Tomate: " + precioTomate + " € | ");</code>', 'Después <code>System.out.println("Pan: " + precioPan + " €");</code>'],
  inicio: envolver('        int precioTomate = 2;\n        int precioPan = 1;\n\n        // Escribe aquí tu programa\n\n'),
  casos: [caso1({ salida: 'Tomate: 2 € | Pan: 1 €' })],
  meta: metaSalida,
  reglas: [
    { re: /System\.out\.print\s*\(/, msg: 'Usa System.out.print(...) para la primera parte.' },
    { re: /System\.out\.println\s*\(/, msg: 'Usa System.out.println(...) para acabar la línea.' }
  ],
  solucion: programa(
    '        int precioTomate = 2;\n        int precioPan = 1;\n\n        System.out.print("Tomate: " + precioTomate + " € | ");\n        System.out.println("Pan: " + precioPan + " €");\n'
  )
});

NIVELES.push({
  id: 'u1-08',
  unidad: 1,
  soloConsola: true,
  apartado: '10 Entrada y salida por consola',
  titulo: 'Leer del teclado: Scanner',
  desbloquea: 'Scanner',
  teoria:
    '<p>Con <code>Scanner</code> el programa lee lo que escribe el usuario: <code>int n = teclado.nextInt();</code> lee un entero y <code>teclado.nextDouble()</code> un decimal.</p>' +
    '<p>El programa tiene que funcionar para <b>cualquier</b> dato, no solo para uno: por eso se prueba con varios casos.</p>',
  objetivo:
    'Lee con el teclado cuántos tomates quiere el cliente (cada uno cuesta 2 €) y escribe el total: por ejemplo, con 3 tomates <code>Total: 6 €</code>. Se prueba con dos clientes.',
  pistas: ['<code>int tomates = teclado.nextInt();</code>', 'El total es <code>tomates * 2</code>', '<code>System.out.println("Total: " + tomates * 2 + " €");</code>'],
  inicio: P1_SCANNER,
  casos: [caso1({ entrada: '3', salida: 'Total: 6 €' }), caso1({ entrada: '5', salida: 'Total: 10 €' })],
  meta: metaSalida,
  reglas: [{ re: /nextInt\s*\(\s*\)/, msg: 'Lee el número con nextInt().' }],
  solucion: programa(
    '        int tomates = teclado.nextInt();\n        System.out.println("Total: " + tomates * 2 + " €");\n',
    '',
    true
  )
});

NIVELES.push({
  id: 'u1-09',
  unidad: 1,
  soloConsola: true,
  apartado: '10 Entrada y salida por consola',
  titulo: 'Reto de la Unidad 1',
  desbloquea: 'Unidad 1 completa',
  teoria: '<p>Junta lo aprendido: variables, tipos, casting, operadores y lectura por teclado.</p>',
  objetivo:
    'El cliente te dice por teclado los kilos de queso (decimal) y el precio por kilo (entero). Escribe <code>Total: X €</code> (kilos por precio, con decimales) y <code>Pagas: Y €</code> (lo mismo sin céntimos). Con 2.5 kilos a 4 €: <code>Total: 10.0 €</code> y <code>Pagas: 10 €</code>. Se prueba con dos clientes.',
  pistas: [
    'Un decimal se lee con <code>teclado.nextDouble()</code> y un entero con <code>teclado.nextInt()</code>.',
    '<code>double total = kilos * precio;</code>',
    'Sin céntimos: <code>(int) total</code>'
  ],
  inicio: P1_SCANNER,
  casos: [caso1({ entrada: '2.5\n4', salida: 'Total: 10.0 €\nPagas: 10 €' }), caso1({ entrada: '3.9\n2', salida: 'Total: 7.8 €\nPagas: 7 €' })],
  meta: metaSalida,
  reglas: [
    { re: /nextDouble\s*\(\s*\)/, msg: 'Lee los kilos con nextDouble().' },
    { re: /nextInt\s*\(\s*\)/, msg: 'Lee el precio con nextInt().' },
    { re: /\(\s*int\s*\)/, msg: 'Usa un casting (int).' }
  ],
  solucion: programa(
    '        double kilos = teclado.nextDouble();\n        int precio = teclado.nextInt();\n        double total = kilos * precio;\n        System.out.println("Total: " + total + " €");\n        System.out.println("Pagas: " + (int) total + " €");\n',
    '',
    true
  )
});
