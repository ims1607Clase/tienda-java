/* ============================================================
   UNIDAD 03 · POO. Los objetos
   Aquí empiezan los objetos y los escribes TÚ: el robot es un objeto de la clase Robot que programa el alumno.
   Las órdenes básicas (mover, girarIzquierda, girarDerecha, coger, entregar…) son el «motor» del robot: ya existen,
   y tu clase Robot las usa dentro de sus métodos.
   Niveles basados en los apartados 1 (Entendiendo la POO), 3 (Ejemplos de la API: Math y String),
   4 (Declaración de clases e instanciación) y 8 (Atributos que son objetos) de los apuntes.
   ============================================================ */

NIVELES.push({
  id: 'u3-01',
  unidad: 3,
  apartado: '1 Entendiendo la POO',
  titulo: 'Tu primera clase: Robot',
  desbloquea: 'Clases, objetos y métodos',
  teoria:
    '<p>En la programación orientada a objetos (POO) un <b>objeto</b> guarda su <b>estado</b> en <b>atributos</b> y realiza <b>acciones</b> con sus <b>métodos</b>. La <b>clase</b> es el molde: dice qué atributos y qué métodos tendrán sus objetos.</p>' +
    '<p>Hasta ahora el robot obedecía órdenes sueltas. Ahora <b>el robot lo programas tú</b>: escribes la clase <code>Robot</code> con un método <code>servirTomate()</code> que usa las órdenes del motor (<code>mover();</code>, <code>coger();</code>…). Después, en <code>main</code>, se crea un objeto con <code>new</code> y se llama al método con un punto.</p>',
  objetivo: 'Completa el método <code>servirTomate()</code> de tu clase <code>Robot</code> para servir un tomate al cliente: avanza 1, gira a la izquierda, coge, gira a la derecha, avanza 4 y entrega. El <code>main</code> ya crea el robot y lo llama.',
  pistas: [
    'Dentro de la clase, el método es <code>void servirTomate() { ... }</code> y ahí van las órdenes del motor.',
    'Orden: <code>mover();</code> <code>girarIzquierda();</code> <code>coger();</code> <code>girarDerecha();</code> <code>mover(4);</code> <code>entregar();</code>',
    'En main ya está <code>Robot robot = new Robot();</code> y <code>robot.servirTomate();</code>'
  ],
  inicio: L([
    'class Robot {',
    '    void servirTomate() {',
    '        // Escribe aquí las órdenes del motor',
    '',
    '    }',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Robot robot = new Robot();',
    '        robot.servirTomate();',
    '    }',
    '}'
  ]),
  casos: [{ mapa: ['#tprc##', 'R.....X'], clientes: [[1]] }],
  meta: metaServirTodos,
  reglas: [
    { re: /class\s+Robot\b/, msg: 'Tu clase se llama Robot.' },
    { re: /\bentregar\s*\(\s*\)/, msg: 'El método debe terminar entregando el pedido con entregar();' }
  ],
  solucion: L([
    'class Robot {',
    '    void servirTomate() {',
    '        mover();',
    '        girarIzquierda();',
    '        coger();',
    '        girarDerecha();',
    '        mover(4);',
    '        entregar();',
    '    }',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Robot robot = new Robot();',
    '        robot.servirTomate();',
    '    }',
    '}'
  ])
});

NIVELES.push({
  id: 'u3-02',
  unidad: 3,
  apartado: '1 Entendiendo la POO',
  titulo: 'Atributos: el estado del robot',
  desbloquea: 'Atributos, métodos con parámetros y getters',
  teoria:
    '<p>El <b>estado</b> de un objeto se guarda en sus <b>atributos</b> y cambia cuando ejecuta sus métodos. Para conocerlo se escribe un método que lo devuelva (un <b>getter</b>): <code>int getPasos() { return pasos; }</code></p>' +
    '<p>Los métodos pueden recibir <b>parámetros</b>: <code>void avanzar(int casillas)</code>. Cada objeto tiene sus propios valores de los atributos.</p>',
  objetivo: 'Añade a <code>Robot</code> un atributo <code>int pasos</code> que cuente las casillas recorridas. El método <code>avanzar(int casillas)</code> mueve al robot esas casillas con <code>mover();</code> y suma los pasos. El main avanza 3 y 2 casillas y escribe <code>Pasos: 5</code>.',
  pistas: [
    '<code>int pasos = 0;</code> dentro de la clase, fuera de los métodos.',
    'En <code>avanzar</code>: un for que repita <code>casillas</code> veces <code>mover();</code> y <code>pasos++;</code>',
    '<code>int getPasos() { return pasos; }</code>'
  ],
  inicio: L([
    'class Robot {',
    '    // Atributo pasos',
    '',
    '    void avanzar(int casillas) {',
    '        // Mueve al robot y cuenta los pasos',
    '',
    '    }',
    '',
    '    // Método getPasos()',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Robot robot = new Robot();',
    '        robot.avanzar(3);',
    '        robot.avanzar(2);',
    '        System.out.println("Pasos: " + robot.getPasos());',
    '    }',
    '}'
  ]),
  casos: [{ mapa: ['#######', 'R......'], clientes: [], salida: 'Pasos: 5' }],
  meta: metaSalida,
  reglas: [
    { re: /int\s+pasos\b/, msg: 'Declara el atributo int pasos.' },
    { re: /int\s+getPasos\s*\(\s*\)/, msg: 'Escribe el método int getPasos().' }
  ],
  solucion: L([
    'class Robot {',
    '    int pasos = 0;',
    '',
    '    void avanzar(int casillas) {',
    '        for (int i = 0; i < casillas; i++) {',
    '            mover();',
    '            pasos++;',
    '        }',
    '    }',
    '',
    '    int getPasos() {',
    '        return pasos;',
    '    }',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Robot robot = new Robot();',
    '        robot.avanzar(3);',
    '        robot.avanzar(2);',
    '        System.out.println("Pasos: " + robot.getPasos());',
    '    }',
    '}'
  ])
});

consola({
  id: 'u3-03',
  unidad: 3,
  apartado: '3 Ejemplos de la API: Math y String',
  titulo: 'La clase String',
  desbloquea: 'Métodos de String',
  teoria:
    '<p><code>String</code> es una clase de la API de Java: cada texto es un <b>objeto</b> y tiene métodos. Por ejemplo, <code>texto.length()</code> devuelve cuántos caracteres tiene y <code>texto.toUpperCase()</code> lo devuelve en mayúsculas.</p>',
  objetivo: 'Lee el nombre del cliente con <code>nextLine()</code> y escribe <code>Hola, LUCÍA (5 letras)</code>: su nombre en mayúsculas y su longitud. Se prueba con dos clientes distintos.',
  pistas: ['<code>String nombre = teclado.nextLine();</code>', 'Mayúsculas: <code>nombre.toUpperCase()</code>. Longitud: <code>nombre.length()</code>', '<code>System.out.println("Hola, " + nombre.toUpperCase() + " (" + nombre.length() + " letras)");</code>'],
  inicio: envolver('        // Escribe aquí tu programa\n\n', true),
  casos: [{ entrada: 'Lucía', salida: 'Hola, LUCÍA (5 letras)' }, { entrada: 'Iván', salida: 'Hola, IVÁN (4 letras)' }],
  reglas: [{ re: /\.toUpperCase\s*\(\s*\)/, msg: 'Usa toUpperCase().' }, { re: /\.length\s*\(\s*\)/, msg: 'Usa length().' }],
  solucion: programa('        String nombre = teclado.nextLine();\n        System.out.println("Hola, " + nombre.toUpperCase() + " (" + nombre.length() + " letras)");\n', '', true)
});

consola({
  id: 'u3-04',
  unidad: 3,
  apartado: '3 Ejemplos de la API: Math y String',
  titulo: 'Comparar textos: equals',
  desbloquea: 'String.equals',
  teoria: '<p>Los textos (objetos String) se comparan con el método <code>equals</code>: <code>nombre.equals("Lucía")</code> es <code>true</code> si los dos textos son iguales. No se comparan con <code>==</code>.</p>',
  objetivo: 'Lee el nombre del cliente. Si se llama Lucía es un cliente VIP: escribe <code>VIP</code>. Si no, escribe <code>Cliente normal</code>. Se prueba con varios clientes.',
  pistas: ['<code>String nombre = teclado.nextLine();</code>', 'Condición: <code>nombre.equals("Lucía")</code>', 'if con <code>System.out.println("VIP");</code> y else con <code>System.out.println("Cliente normal");</code>'],
  inicio: envolver('        // Escribe aquí tu programa\n\n', true),
  casos: [{ entrada: 'Lucía', salida: 'VIP' }, { entrada: 'Marcos', salida: 'Cliente normal' }, { entrada: 'lucía', salida: 'Cliente normal' }],
  reglas: [{ re: /\.equals\s*\(/, msg: 'Compara el texto con equals(...).' }],
  solucion: programa('        String nombre = teclado.nextLine();\n        if (nombre.equals("Lucía")) {\n            System.out.println("VIP");\n        } else {\n            System.out.println("Cliente normal");\n        }\n', '', true)
});

consola({
  id: 'u3-05',
  unidad: 3,
  apartado: '3 Ejemplos de la API: Math y String',
  titulo: 'La clase Math: redondear',
  desbloquea: 'Math.round',
  teoria: '<p><code>Math.round(x)</code> redondea un decimal al entero más cercano. Es un método <b>de la clase</b> (se llama con <code>Math.</code>, no con un objeto).</p>',
  objetivo: 'Lee el total de la compra (un entero) y escribe <code>Pagar: X</code> aplicando un 10 % de descuento y redondeando: <code>Math.round(total * 0.9)</code>. Con 6 € se paga 5 (5,4 redondeado).',
  pistas: ['<code>int total = teclado.nextInt();</code>', '<code>System.out.println("Pagar: " + Math.round(total * 0.9));</code>'],
  inicio: envolver('        // Escribe aquí tu programa\n\n', true),
  casos: [{ entrada: '6', salida: 'Pagar: 5' }, { entrada: '8', salida: 'Pagar: 7' }, { entrada: '1', salida: 'Pagar: 1' }],
  reglas: [{ re: /Math\.round\s*\(/, msg: 'Redondea con Math.round(...).' }],
  solucion: programa('        int total = teclado.nextInt();\n        System.out.println("Pagar: " + Math.round(total * 0.9));\n', '', true)
});

consola({
  id: 'u3-06',
  unidad: 3,
  apartado: '4 Declaración de clases e instanciación',
  titulo: 'Escribe tu propia clase',
  desbloquea: 'Declarar clases e instanciar objetos',
  teoria:
    '<p>Una <b>clase</b> es el molde de los objetos: declara sus <b>atributos</b> y sus <b>métodos</b>. Con <code>new</code> se crean objetos de esa clase.</p>' +
    '<pre>class Coche {\n    String marca;\n    int caballos;\n\n    Coche(String marca, int caballos) {\n        this.marca = marca;\n        this.caballos = caballos;\n    }\n\n    int getCaballos() {\n        return caballos;\n    }\n}</pre>' +
    '<p>El <b>constructor</b> se llama como la clase y da valor a los atributos al crear el objeto.</p>',
  objetivo: 'Escribe la clase <code>Producto</code> con los atributos <code>String nombre</code> e <code>int precio</code>, un constructor y el método <code>getPrecio()</code>. En main crea un tomate (2 €) y un pan (1 €) y escribe <code>Total: 3</code> sumando sus precios.',
  pistas: ['Fuera de Main: <code>class Producto { ... }</code> con los dos atributos.', 'Constructor: <code>Producto(String nombre, int precio) { this.nombre = nombre; this.precio = precio; }</code>', 'En main: <code>Producto tomate = new Producto("tomate", 2);</code> y lo mismo con el pan.'],
  inicio: 'public class Main {\n    public static void main(String[] args) {\n        // Crea aquí los objetos y escribe el total\n\n    }\n}\n\n// Escribe aquí la clase Producto\n',
  casos: [{ salida: 'Total: 3' }],
  reglas: [
    { re: /class\s+Producto\b/, msg: 'Declara la clase Producto.' },
    { re: /Producto\s*\(\s*String\s+\w+\s*,\s*int\s+\w+\s*\)/, msg: 'Escribe el constructor Producto(String nombre, int precio).' },
    { re: /new\s+Producto\s*\(/, msg: 'Crea los objetos con new Producto(...).' },
    { re: /getPrecio\s*\(\s*\)/, msg: 'Escribe y usa el método getPrecio().' }
  ],
  solucion: 'public class Main {\n    public static void main(String[] args) {\n        Producto tomate = new Producto("tomate", 2);\n        Producto pan = new Producto("pan", 1);\n        System.out.println("Total: " + (tomate.getPrecio() + pan.getPrecio()));\n    }\n}\n\nclass Producto {\n    String nombre;\n    int precio;\n\n    Producto(String nombre, int precio) {\n        this.nombre = nombre;\n        this.precio = precio;\n    }\n\n    int getPrecio() {\n        return precio;\n    }\n}\n'
});

consola({
  id: 'u3-07',
  unidad: 3,
  apartado: '8 Atributos que son objetos',
  titulo: 'Atributos que son objetos',
  desbloquea: 'Composición de objetos',
  teoria: '<p>Un atributo también puede ser un <b>objeto</b> de otra clase. Así una clase se construye a partir de otras: un <code>Coche</code> puede tener un atributo <code>Motor motor;</code> y usar sus métodos con <code>motor.getPotencia()</code>.</p>',
  objetivo: 'La clase <code>Producto</code> ya está escrita. Escribe la clase <code>Pedido</code>, con un atributo <code>Producto producto</code> y otro <code>int cantidad</code>, un constructor y el método <code>total()</code> (precio por cantidad). En main crea un pedido de 3 tomates (2 € cada uno) y escribe <code>Total: 6</code>.',
  pistas: ['Atributos de Pedido: <code>Producto producto;</code> e <code>int cantidad;</code>', 'Método: <code>int total() { return producto.getPrecio() * cantidad; }</code>', 'En main: <code>Pedido pedido = new Pedido(new Producto("tomate", 2), 3);</code>'],
  inicio: 'public class Main {\n    public static void main(String[] args) {\n        // Crea aquí el pedido y escribe el total\n\n    }\n}\n\nclass Producto {\n    String nombre;\n    int precio;\n\n    Producto(String nombre, int precio) {\n        this.nombre = nombre;\n        this.precio = precio;\n    }\n\n    int getPrecio() {\n        return precio;\n    }\n}\n\n// Escribe aquí la clase Pedido\n',
  casos: [{ salida: 'Total: 6' }],
  reglas: [{ re: /class\s+Pedido\b/, msg: 'Declara la clase Pedido.' }, { re: /Producto\s+\w+\s*;/, msg: 'Pedido necesita un atributo de tipo Producto.' }, { re: /\btotal\s*\(\s*\)/, msg: 'Escribe y usa el método total().' }],
  solucion: 'public class Main {\n    public static void main(String[] args) {\n        Pedido pedido = new Pedido(new Producto("tomate", 2), 3);\n        System.out.println("Total: " + pedido.total());\n    }\n}\n\nclass Producto {\n    String nombre;\n    int precio;\n\n    Producto(String nombre, int precio) {\n        this.nombre = nombre;\n        this.precio = precio;\n    }\n\n    int getPrecio() {\n        return precio;\n    }\n}\n\nclass Pedido {\n    Producto producto;\n    int cantidad;\n\n    Pedido(Producto producto, int cantidad) {\n        this.producto = producto;\n        this.cantidad = cantidad;\n    }\n\n    int total() {\n        return producto.getPrecio() * cantidad;\n    }\n}\n'
});

NIVELES.push({
  id: 'u3-08',
  unidad: 3,
  apartado: '1 Entendiendo la POO',
  titulo: 'Reto de la Unidad 3',
  desbloquea: 'Unidad 3 completa',
  teoria: '<p>Junta todo: una clase con atributos, constructor, métodos con parámetros y las órdenes del motor, usada desde main con bucles y consola.</p>',
  objetivo: 'Programa la clase <code>Robot</code> con un atributo <code>servidos</code> (clientes atendidos), un método <code>atender(int tomates)</code> (gira a la izquierda, coge esos tomates, gira a la derecha, entrega y suma 1 a <code>servidos</code>) y el getter <code>getServidos()</code>. El main atiende a dos clientes (uno pide 1 tomate y otro 2) y escribe <code>Servidos: 2</code>.',
  pistas: ['<code>int servidos = 0;</code>', 'En <code>atender</code>: <code>girarIzquierda();</code> un for con <code>coger();</code> <code>girarDerecha();</code> <code>entregar();</code> y <code>servidos++;</code>', 'No hace falta <code>mover</code>: el robot ya está delante de la estantería.'],
  inicio: L([
    'class Robot {',
    '    // Atributo servidos',
    '',
    '    void atender(int tomates) {',
    '        // Gira, coge, gira y entrega',
    '',
    '    }',
    '',
    '    // Método getServidos()',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Robot robot = new Robot();',
    '        robot.atender(1);',
    '        robot.atender(2);',
    '        System.out.println("Servidos: " + robot.getServidos());',
    '    }',
    '}'
  ]),
  casos: [{ mapa: ['#t#', '.RX'], clientes: [[1], [1, 1]], salida: 'Servidos: 2' }],
  meta: metaServirTodos,
  reglas: [
    { re: /int\s+servidos\b/, msg: 'Declara el atributo int servidos.' },
    { re: /void\s+atender\s*\(\s*int\s+\w+\s*\)/, msg: 'Escribe el método void atender(int tomates).' },
    { re: /getServidos\s*\(\s*\)/, msg: 'Escribe y usa getServidos().' }
  ],
  solucion: L([
    'class Robot {',
    '    int servidos = 0;',
    '',
    '    void atender(int tomates) {',
    '        girarIzquierda();',
    '        for (int i = 0; i < tomates; i++) {',
    '            coger();',
    '        }',
    '        girarDerecha();',
    '        entregar();',
    '        servidos++;',
    '    }',
    '',
    '    int getServidos() {',
    '        return servidos;',
    '    }',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Robot robot = new Robot();',
    '        robot.atender(1);',
    '        robot.atender(2);',
    '        System.out.println("Servidos: " + robot.getServidos());',
    '    }',
    '}'
  ])
});
