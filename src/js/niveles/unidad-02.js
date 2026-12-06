/* ============================================================
   UNIDAD 02 · Estructuras de control y métodos
   Todo se hace con programas de consola. Apartados: 2.3 Selectiva, 2.4 Bucles, 2.5 Saltos, 2.7 Excepciones,
   2.10 Integrador y 2.11 Métodos.
   ============================================================ */
var S2 = 'import java.util.Scanner;\n\n';
function main2(cuerpo, metodos, scanner) {
  return (
    (scanner ? S2 : '') +
    'public class Main {\n' +
    (metodos ? metodos + '\n' : '') +
    '    public static void main(String[] args) {\n' +
    (scanner ? '        Scanner teclado = new Scanner(System.in);\n' : '') +
    cuerpo +
    '    }\n}\n'
  );
}
var AQUI = '        // Escribe aquí tu código\n\n';

consola({
  id: 'u2-01',
  unidad: 2,
  apartado: '2.3 Selectiva',
  titulo: 'if: decidir',
  desbloquea: 'if',
  teoria:
    '<p>La estructura <code>if</code> ejecuta unas instrucciones <b>solo si se cumple una condición</b> (una expresión <code>boolean</code>):</p>' +
    '<pre>if (edad >= 18) {\n    System.out.println("Mayor de edad");\n}</pre>' +
    '<p>Si la condición es falsa, el bloque se salta y el programa sigue por debajo.</p>',
  objetivo: 'El guardián del portón solo deja pasar a los mayores de edad. Lee la <code>edad</code> y, si es 18 o más, escribe <code>Puedes pasar</code>. Si no, no escribas nada.',
  pistas: ['La condición es <code>edad >= 18</code>.', '<code>if (edad >= 18) { System.out.println("Puedes pasar"); }</code>'],
  inicio: main2('        int edad = teclado.nextInt();\n\n' + AQUI, '', true),
  casos: [{ entrada: '20', salida: 'Puedes pasar' }, { entrada: '15', salida: '' }, { entrada: '18', salida: 'Puedes pasar' }],
  reglas: [{ re: /\bif\s*\(/, msg: 'Usa un if.' }],
  solucion: main2('        int edad = teclado.nextInt();\n        if (edad >= 18) {\n            System.out.println("Puedes pasar");\n        }\n', '', true)
});

consola({
  id: 'u2-02',
  unidad: 2,
  apartado: '2.3 Selectiva',
  titulo: 'if / else: dos caminos',
  desbloquea: 'else',
  teoria:
    '<p><code>else</code> es el camino contrario: se ejecuta cuando la condición del <code>if</code> es falsa.</p>' +
    '<pre>if (oro >= 10) {\n    System.out.println("Comprado");\n} else {\n    System.out.println("Te falta oro");\n}</pre>' +
    '<p>Siempre se ejecuta <b>uno</b> de los dos bloques, nunca los dos.</p>',
  objetivo: 'Lee el <code>oro</code> del héroe. La espada cuesta 10: si tiene 10 o más escribe <code>Espada comprada</code>; si no, <code>Te falta oro</code>.',
  pistas: ['Condición: <code>oro >= 10</code>.', 'Usa <code>else</code> para el mensaje contrario.'],
  inicio: main2('        int oro = teclado.nextInt();\n\n' + AQUI, '', true),
  casos: [{ entrada: '25', salida: 'Espada comprada' }, { entrada: '4', salida: 'Te falta oro' }, { entrada: '10', salida: 'Espada comprada' }],
  reglas: [{ re: /\belse\b/, msg: 'Usa else para el otro camino.' }],
  solucion: main2('        int oro = teclado.nextInt();\n        if (oro >= 10) {\n            System.out.println("Espada comprada");\n        } else {\n            System.out.println("Te falta oro");\n        }\n', '', true)
});

consola({
  id: 'u2-03',
  unidad: 2,
  apartado: '2.3 Selectiva',
  titulo: 'else if: varios caminos',
  desbloquea: 'else if',
  teoria:
    '<p>Para elegir entre más de dos opciones se encadena <code>else if</code>:</p>' +
    '<pre>if (a) { ... } else if (b) { ... } else { ... }</pre>' +
    '<p>Solo se ejecuta un bloque: <b>el primero cuya condición sea verdadera</b>. El <code>else</code> final recoge todo lo demás.</p>',
  objetivo: 'El maestro califica un examen. Lee la <code>nota</code> (entero): menos de 5 escribe <code>Suspenso</code>; de 5 a 6, <code>Aprobado</code>; de 7 a 8, <code>Notable</code>; 9 o 10, <code>Sobresaliente</code>.',
  pistas: ['Primero <code>if (nota < 5)</code>, después <code>else if (nota < 7)</code>…', 'Como se evalúa en orden, no hace falta mirar el límite inferior.'],
  inicio: main2('        int nota = teclado.nextInt();\n\n' + AQUI, '', true),
  casos: [{ entrada: '3', salida: 'Suspenso' }, { entrada: '6', salida: 'Aprobado' }, { entrada: '8', salida: 'Notable' }, { entrada: '10', salida: 'Sobresaliente' }],
  reglas: [{ re: /else\s+if/, msg: 'Usa else if.' }],
  solucion: main2(
    '        int nota = teclado.nextInt();\n        if (nota < 5) {\n            System.out.println("Suspenso");\n        } else if (nota < 7) {\n            System.out.println("Aprobado");\n        } else if (nota < 9) {\n            System.out.println("Notable");\n        } else {\n            System.out.println("Sobresaliente");\n        }\n',
    '',
    true
  )
});

consola({
  id: 'u2-04',
  unidad: 2,
  apartado: '2.3 Selectiva',
  titulo: 'switch: elegir una opción',
  desbloquea: 'switch',
  teoria:
    '<p><code>switch</code> compara una variable con varios valores (<code>case</code>). Cada <code>case</code> acaba en <code>break</code> y el <code>default</code> recoge cualquier otro valor.</p>' +
    '<pre>switch (opcion) {\n    case 1:\n        ...\n        break;\n    default:\n        ...\n}</pre>',
  objetivo: 'La posada ofrece un menú. Lee el número del plato: 1 escribe <code>Sopa</code>, 2 <code>Pescado</code>, 3 <code>Tarta</code>. Con cualquier otro número, <code>No hay ese plato</code>.',
  pistas: ['<code>switch (plato) { case 1: ... break; }</code>', 'No olvides el <code>break</code> en cada case y el <code>default</code> al final.'],
  inicio: main2('        int plato = teclado.nextInt();\n\n' + AQUI, '', true),
  casos: [{ entrada: '1', salida: 'Sopa' }, { entrada: '2', salida: 'Pescado' }, { entrada: '3', salida: 'Tarta' }, { entrada: '9', salida: 'No hay ese plato' }],
  reglas: [{ re: /\bswitch\s*\(/, msg: 'Usa un switch.' }, { re: /\bbreak\s*;/, msg: 'Cada case acaba en break.' }],
  solucion: main2(
    '        int plato = teclado.nextInt();\n        switch (plato) {\n            case 1:\n                System.out.println("Sopa");\n                break;\n            case 2:\n                System.out.println("Pescado");\n                break;\n            case 3:\n                System.out.println("Tarta");\n                break;\n            default:\n                System.out.println("No hay ese plato");\n        }\n',
    '',
    true
  )
});

consola({
  id: 'u2-05',
  unidad: 2,
  apartado: '2.4 Bucles',
  titulo: 'while: repetir mientras',
  desbloquea: 'while',
  teoria:
    '<p><code>while (condición) { ... }</code> repite el bloque <b>mientras la condición sea verdadera</b>. Si es falsa desde el principio, no se ejecuta ni una vez.</p>' +
    '<p>Cuidado con el <b>bucle infinito</b>: dentro del bucle algo tiene que cambiar para que la condición acabe siendo falsa.</p>',
  objetivo: 'Lanza el cohete: lee <code>n</code> y cuenta hacia atrás con un <code>while</code>, un número por línea. Al acabar escribe <code>¡Despegue!</code>. Con 3: <code>3</code>, <code>2</code>, <code>1</code>, <code>¡Despegue!</code>.',
  pistas: ['<code>while (n > 0) { ... }</code>', 'Dentro: escribe <code>n</code> y réstale 1 con <code>n--;</code>'],
  inicio: main2('        int n = teclado.nextInt();\n\n' + AQUI, '', true),
  casos: [{ entrada: '3', salida: '3\n2\n1\n¡Despegue!' }, { entrada: '1', salida: '1\n¡Despegue!' }, { entrada: '0', salida: '¡Despegue!' }],
  reglas: [{ re: /\bwhile\s*\(/, msg: 'Usa un while.' }],
  solucion: main2('        int n = teclado.nextInt();\n        while (n > 0) {\n            System.out.println(n);\n            n--;\n        }\n        System.out.println("¡Despegue!");\n', '', true)
});

consola({
  id: 'u2-06',
  unidad: 2,
  apartado: '2.4 Bucles',
  titulo: 'for: repetir n veces',
  desbloquea: 'for',
  teoria:
    '<p>El <code>for</code> se usa cuando <b>sabes cuántas veces</b> repetir: <code>for (int i = 0; i &lt; 3; i++) { ... }</code></p>' +
    '<p>Tiene tres partes: <b>inicio</b> (<code>int i = 0</code>), <b>condición</b> (<code>i &lt; 3</code>) y <b>paso</b> (<code>i++</code>). Ese bucle se repite 3 veces.</p>',
  objetivo: 'El aprendiz de mago practica la tabla del 3. Escribe con un <code>for</code> las cinco primeras líneas: <code>3 x 1 = 3</code>, <code>3 x 2 = 6</code> … <code>3 x 5 = 15</code>.',
  pistas: ['<code>for (int i = 1; i <= 5; i++) { ... }</code>', '<code>System.out.println("3 x " + i + " = " + 3 * i);</code>'],
  inicio: main2(AQUI),
  casos: [{ salida: '3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12\n3 x 5 = 15' }],
  reglas: [{ re: /\bfor\s*\(/, msg: 'Usa un for.' }],
  solucion: main2('        for (int i = 1; i <= 5; i++) {\n            System.out.println("3 x " + i + " = " + 3 * i);\n        }\n')
});

consola({
  id: 'u2-07',
  unidad: 2,
  apartado: '2.4 Bucles',
  titulo: 'do-while: al menos una vez',
  desbloquea: 'do-while',
  teoria:
    '<p><code>do { ... } while (condición);</code> ejecuta el bloque primero y comprueba la condición después. Por eso se ejecuta <b>siempre al menos una vez</b>.</p>' +
    '<p>Es perfecto para pedir un dato hasta que sea correcto.</p>',
  objetivo: 'La puerta del castillo tiene un código secreto: <code>1234</code>. Pide números con un <code>do-while</code>. Cada fallo escribe <code>Código incorrecto</code>; cuando aciertes escribe <code>Puerta abierta</code>.',
  pistas: ['<code>do { codigo = teclado.nextInt(); ... } while (codigo != 1234);</code>', 'Dentro, si el código no es 1234 escribe el mensaje de error. Al salir, abre la puerta.'],
  inicio: main2('        int codigo;\n\n' + AQUI, '', true),
  casos: [{ entrada: '1111\n1234', salida: 'Código incorrecto\nPuerta abierta' }, { entrada: '1234', salida: 'Puerta abierta' }, { entrada: '1\n2\n1234', salida: 'Código incorrecto\nCódigo incorrecto\nPuerta abierta' }],
  reglas: [{ re: /\bdo\s*\{/, msg: 'Usa un do-while.' }],
  solucion: main2(
    '        int codigo;\n        do {\n            codigo = teclado.nextInt();\n            if (codigo != 1234) {\n                System.out.println("Código incorrecto");\n            }\n        } while (codigo != 1234);\n        System.out.println("Puerta abierta");\n',
    '',
    true
  )
});

consola({
  id: 'u2-08',
  unidad: 2,
  apartado: '2.4 Bucles',
  titulo: 'Bucles dentro de bucles',
  desbloquea: 'Bucles anidados',
  teoria:
    '<p>Un bucle puede ir <b>dentro de otro</b> (bucles anidados). El de dentro se repite entero por cada vuelta del de fuera.</p>' +
    '<pre>for (int i = 0; i &lt; 3; i++) {\n    for (int j = 0; j &lt; 2; j++) {\n        ...   // se ejecuta 3 x 2 = 6 veces\n    }\n}</pre>',
  objetivo: 'El albañil construye una pirámide de piedras. Escribe un triángulo de 4 filas: la fila 1 tiene 1 asterisco, la 2 tiene 2… Con <code>System.out.print("*")</code> y un <code>println()</code> al final de cada fila.',
  pistas: ['Bucle de fuera: las filas (<code>i</code> de 1 a 4).', 'Bucle de dentro: escribe <code>i</code> asteriscos con <code>print</code>. Después un <code>System.out.println();</code>'],
  inicio: main2(AQUI),
  casos: [{ salida: '*\n**\n***\n****' }],
  reglas: [{ re: /for[\s\S]*for/, msg: 'Anida dos bucles.' }],
  solucion: main2('        for (int i = 1; i <= 4; i++) {\n            for (int j = 1; j <= i; j++) {\n                System.out.print("*");\n            }\n            System.out.println();\n        }\n')
});

consola({
  id: 'u2-09',
  unidad: 2,
  apartado: '2.5 Saltos',
  titulo: 'break: salir del bucle',
  desbloquea: 'break',
  teoria:
    '<p><code>break</code> sale de golpe del bucle (o del <code>switch</code>) en el que está. Sirve para <b>dejar de buscar</b> en cuanto encuentras lo que querías.</p>',
  objetivo: 'El buscador de tesoros recorre las cuevas numeradas del 1 al 50. Escribe <code>Primera cueva: N</code> con la primera que sea múltiplo de 4 <b>y</b> de 6 (usa <code>%</code>) y sal del bucle con <code>break</code>.',
  pistas: ['<code>if (i % 4 == 0 && i % 6 == 0)</code>', 'Dentro del if: escribe el mensaje y <code>break;</code>'],
  inicio: main2(AQUI),
  casos: [{ salida: 'Primera cueva: 12' }],
  reglas: [{ re: /\bbreak\s*;/, msg: 'Usa break para salir del bucle.' }],
  solucion: main2('        for (int i = 1; i <= 50; i++) {\n            if (i % 4 == 0 && i % 6 == 0) {\n                System.out.println("Primera cueva: " + i);\n                break;\n            }\n        }\n')
});

consola({
  id: 'u2-10',
  unidad: 2,
  apartado: '2.5 Saltos',
  titulo: 'continue: saltar una vuelta',
  desbloquea: 'continue',
  teoria:
    '<p><code>continue</code> se salta el resto de la vuelta actual y pasa a la siguiente. A diferencia de <code>break</code>, <b>el bucle no termina</b>.</p>',
  objetivo: 'Cuenta las antorchas del 1 al 8, pero las que son múltiplo de 3 están apagadas: sáltalas con <code>continue</code>. Escribe un número por línea: 1, 2, 4, 5, 7, 8.',
  pistas: ['<code>if (i % 3 == 0) { continue; }</code>', 'Después del if, escribe <code>i</code>.'],
  inicio: main2(AQUI),
  casos: [{ salida: '1\n2\n4\n5\n7\n8' }],
  reglas: [{ re: /\bcontinue\s*;/, msg: 'Usa continue para saltar la vuelta.' }],
  solucion: main2('        for (int i = 1; i <= 8; i++) {\n            if (i % 3 == 0) {\n                continue;\n            }\n            System.out.println(i);\n        }\n')
});

consola({
  id: 'u2-11',
  unidad: 2,
  apartado: '2.11 Métodos',
  titulo: 'Tu primer método',
  desbloquea: 'Métodos (void)',
  teoria:
    '<p>Un <b>método</b> agrupa instrucciones con un nombre para reutilizarlas. Se escribe dentro de la clase, fuera de <code>main</code>:</p>' +
    '<pre>public static void nombreMetodo() {\n    ...\n}</pre>' +
    '<p>Se llama escribiendo su nombre: <code>nombreMetodo();</code>. Los métodos van en <b>lowerCamelCase</b>.</p>',
  objetivo: 'Crea el método <code>saludar()</code>, que escribe <code>Bienvenido, viajero</code>. En <code>main</code> ya hay un for que lo llama 3 veces.',
  pistas: ['Fuera de main: <code>public static void saludar() { ... }</code>', 'Dentro del método va el <code>println</code>.'],
  inicio: main2('        for (int i = 0; i < 3; i++) {\n            saludar();\n        }\n'),
  casos: [{ salida: 'Bienvenido, viajero\nBienvenido, viajero\nBienvenido, viajero' }],
  reglas: [{ re: /static\s+void\s+saludar\s*\(\s*\)/, msg: 'Crea public static void saludar().' }],
  solucion: main2('        for (int i = 0; i < 3; i++) {\n            saludar();\n        }\n', '    public static void saludar() {\n        System.out.println("Bienvenido, viajero");\n    }\n')
});

consola({
  id: 'u2-12',
  unidad: 2,
  apartado: '2.11 Métodos',
  titulo: 'Métodos que devuelven un valor',
  desbloquea: 'Métodos con parámetros y return',
  teoria:
    '<p>Un método puede <b>devolver un valor</b> con <code>return</code>. Entonces, en vez de <code>void</code>, lleva el tipo que devuelve, y recibe datos por sus <b>parámetros</b>:</p>' +
    '<pre>public static int sumar(int a, int b) {\n    return a + b;\n}</pre>' +
    '<p>Al llamarlo, el valor devuelto se puede guardar o escribir: <code>int r = sumar(2, 3);</code></p>',
  objetivo: 'El constructor necesita calcular áreas. Crea el método <code>int area(int ancho, int alto)</code> que devuelva el área. En main lee ancho y alto y escribe <code>Área: X</code>.',
  pistas: ['<code>public static int area(int ancho, int alto) { return ancho * alto; }</code>', 'En main: <code>System.out.println("Área: " + area(ancho, alto));</code>'],
  inicio: main2('        int ancho = teclado.nextInt();\n        int alto = teclado.nextInt();\n\n' + AQUI, '', true),
  casos: [{ entrada: '3\n4', salida: 'Área: 12' }, { entrada: '5\n2', salida: 'Área: 10' }],
  reglas: [{ re: /static\s+int\s+area\s*\(/, msg: 'Crea public static int area(int ancho, int alto).' }, { re: /\breturn\b/, msg: 'El método devuelve el resultado con return.' }],
  solucion: main2(
    '        int ancho = teclado.nextInt();\n        int alto = teclado.nextInt();\n        System.out.println("Área: " + area(ancho, alto));\n',
    '    public static int area(int ancho, int alto) {\n        return ancho * alto;\n    }\n',
    true
  )
});

consola({
  id: 'u2-13',
  unidad: 2,
  apartado: '2.7 Excepciones',
  titulo: 'try / catch: controlar errores',
  desbloquea: 'Excepciones (try / catch)',
  teoria:
    '<p>Una <b>excepción</b> es un error que se produce al ejecutar. Si no se trata, el programa se para. Con <code>try { ... } catch (TipoExcepcion e) { ... }</code> se captura y el programa sigue.</p>' +
    '<p>Por ejemplo, dividir un entero entre 0 lanza una <code>ArithmeticException</code>.</p>',
  objetivo: 'Reparte el botín entre los amigos: lee <code>amigos</code> y escribe <code>Cada uno recibe X</code> (100 monedas divididas entre ellos). Si alguien escribe 0, captura la <code>ArithmeticException</code> y escribe <code>No se puede repartir entre cero</code>.',
  pistas: ['Mete la división dentro de un <code>try { ... }</code>.', '<code>catch (ArithmeticException e) { ... }</code> con el println del error.'],
  inicio: main2('        int amigos = teclado.nextInt();\n\n' + AQUI, '', true),
  casos: [{ entrada: '4', salida: 'Cada uno recibe 25' }, { entrada: '0', salida: 'No se puede repartir entre cero' }, { entrada: '3', salida: 'Cada uno recibe 33' }],
  reglas: [{ re: /\btry\b/, msg: 'Usa try.' }, { re: /catch\s*\(\s*ArithmeticException/, msg: 'Captura ArithmeticException.' }],
  solucion: main2(
    '        int amigos = teclado.nextInt();\n        try {\n            System.out.println("Cada uno recibe " + 100 / amigos);\n        } catch (ArithmeticException e) {\n            System.out.println("No se puede repartir entre cero");\n        }\n',
    '',
    true
  )
});

consola({
  id: 'u2-14',
  unidad: 2,
  apartado: '2.10 Integrador',
  titulo: 'Reto de la Unidad 2: la caja del mercader',
  desbloquea: 'Unidad 2 completa',
  teoria: '<p>Junta todo: <b>bucles</b>, <b>variables</b>, <b>condiciones</b> y un <b>método</b> con <code>return</code>.</p>',
  objetivo:
    'Lee cuántos artículos compra el cliente y el precio de cada uno. Suma el total con un bucle y escribe <code>Total: X</code>. Después, usa un método <code>boolean hayDescuento(int total)</code> (true si el total es 100 o más): escribe <code>Tienes descuento</code> o <code>Sin descuento</code>.',
  pistas: ['Lee primero <code>n</code>. Después un <code>for</code> que lea el precio de cada artículo y lo sume.', '<code>public static boolean hayDescuento(int total) { return total >= 100; }</code>', 'En main: <code>if (hayDescuento(total)) { ... } else { ... }</code>'],
  inicio: main2('        int n = teclado.nextInt();\n\n' + AQUI, '', true),
  casos: [{ entrada: '3\n40\n30\n50', salida: 'Total: 120\nTienes descuento' }, { entrada: '2\n10\n20', salida: 'Total: 30\nSin descuento' }, { entrada: '1\n100', salida: 'Total: 100\nTienes descuento' }],
  reglas: [{ re: /static\s+boolean\s+hayDescuento\s*\(/, msg: 'Crea public static boolean hayDescuento(int total).' }, { re: /\bfor\s*\(|\bwhile\s*\(/, msg: 'Usa un bucle para leer los precios.' }],
  solucion: main2(
    '        int n = teclado.nextInt();\n        int total = 0;\n        for (int i = 0; i < n; i++) {\n            total += teclado.nextInt();\n        }\n        System.out.println("Total: " + total);\n        if (hayDescuento(total)) {\n            System.out.println("Tienes descuento");\n        } else {\n            System.out.println("Sin descuento");\n        }\n',
    '    public static boolean hayDescuento(int total) {\n        return total >= 100;\n    }\n',
    true
  )
});
