/* ============================================================
   UNIDAD 03 · POO. Los objetos
   Aquí empiezan los objetos y los escribes TÚ: clases con atributos y métodos.
   Niveles basados en los apartados 1 (Entendiendo la POO), 3 (Ejemplos de la API: Math y String),
   4 (Declaración de clases e instanciación) y 8 (Atributos que son objetos) de los apuntes.
   ============================================================ */


consola({
  id: 'u3-01',
  unidad: 3,
  apartado: '1 Entendiendo la POO',
  titulo: 'Tu primera clase: Heroe',
  desbloquea: 'Clases, objetos y métodos',
  teoria:
    '<p>En la programación orientada a objetos (<b>POO</b>) un objeto guarda su estado en <b>atributos</b> y realiza acciones con sus <b>métodos</b>. La <b>clase</b> es el molde: dice qué atributos y qué métodos tendrán sus objetos.</p>' +
    '<p>Se crea un objeto con <code>new</code> y se llama a sus métodos con un punto: <code>Heroe h = new Heroe(); h.presentarse();</code></p>',
  objetivo: 'Completa el método <code>presentarse()</code> de la clase <code>Heroe</code> para que escriba <code>Soy un héroe</code>. El main ya crea el objeto y lo llama.',
  pistas: ['El método es <code>void presentarse() { ... }</code> y dentro va un println.', '<code>System.out.println("Soy un héroe");</code>'],
  inicio: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Heroe h = new Heroe();',
    '        h.presentarse();',
    '    }',
    '}',
    '',
    'class Heroe {',
    '    void presentarse() {',
    '        // Escribe aquí',
    '    }',
    '}'
  ]),
  casos: [{ salida: 'Soy un héroe' }],
  reglas: [{ re: /void\s+presentarse\s*\(\s*\)\s*\{[\s\S]*println/, msg: 'El método presentarse() debe escribir con println.' }],
  solucion: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Heroe h = new Heroe();',
    '        h.presentarse();',
    '    }',
    '}',
    '',
    'class Heroe {',
    '    void presentarse() {',
    '        System.out.println("Soy un héroe");',
    '    }',
    '}'
  ])
});

consola({
  id: 'u3-02',
  unidad: 3,
  apartado: '1 Entendiendo la POO',
  titulo: 'Atributos: el estado del héroe',
  desbloquea: 'Atributos, métodos con parámetros y getters',
  teoria:
    '<p>El estado de un objeto se guarda en sus <b>atributos</b> y cambia cuando ejecuta sus métodos. Para conocerlo se escribe un método que lo devuelva (un <b>getter</b>): <code>int getVida() { return vida; }</code></p>' +
    '<p>Los métodos pueden recibir <b>parámetros</b>: <code>void recibirDanio(int danio)</code>. Cada objeto tiene sus propios valores de los atributos.</p>',
  objetivo: 'Añade a <code>Heroe</code> un atributo <code>int vida = 10</code>, un método <code>recibirDanio(int danio)</code> que reste ese daño y un getter <code>getVida()</code>. El main hace 3 y 2 de daño y escribe <code>Vida: 5</code>.',
  pistas: ['Dentro de la clase y fuera de los métodos: <code>int vida = 10;</code>', '<code>void recibirDanio(int danio) { vida = vida - danio; }</code>', '<code>int getVida() { return vida; }</code>'],
  inicio: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Heroe h = new Heroe();',
    '        h.recibirDanio(3);',
    '        h.recibirDanio(2);',
    '        System.out.println("Vida: " + h.getVida());',
    '    }',
    '}',
    '',
    'class Heroe {',
    '    // Escribe aquí el atributo y los métodos',
    '}'
  ]),
  casos: [{ salida: 'Vida: 5' }],
  reglas: [{ re: /int\s+vida/, msg: 'Crea el atributo int vida.' }, { re: /int\s+getVida\s*\(\s*\)/, msg: 'Crea el getter int getVida().' }],
  solucion: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Heroe h = new Heroe();',
    '        h.recibirDanio(3);',
    '        h.recibirDanio(2);',
    '        System.out.println("Vida: " + h.getVida());',
    '    }',
    '}',
    '',
    'class Heroe {',
    '    int vida = 10;',
    '',
    '    void recibirDanio(int danio) {',
    '        vida = vida - danio;',
    '    }',
    '',
    '    int getVida() {',
    '        return vida;',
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


consola({
  id: 'u3-08',
  unidad: 3,
  apartado: '1 Entendiendo la POO',
  titulo: 'Reto de la Unidad 3: la clase Heroe completa',
  desbloquea: 'Unidad 3 completa',
  teoria: '<p>Junta todo: una clase con <b>atributos</b>, <b>métodos con parámetros</b> y <b>getters</b>, usada desde <code>main</code> con un bucle.</p>',
  objetivo:
    'Programa la clase <code>Heroe</code> con un atributo <code>vida = 20</code>, un método <code>recibirDanio(int d)</code>, un método <code>curar(int c)</code> y el getter <code>getVida()</code>. El main ya ataca 3 veces con daños 5, 4 y 3 (usa el bucle) y cura 6. Escribe <code>Vida: 14</code>.',
  pistas: ['Atributo: <code>int vida = 20;</code>', 'recibirDanio resta y curar suma.', 'El main llama a esos métodos; tú solo escribes la clase.'],
  inicio: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Heroe h = new Heroe();',
    '        int[] danios = {5, 4, 3};',
    '        for (int i = 0; i < danios.length; i++) {',
    '            h.recibirDanio(danios[i]);',
    '        }',
    '        h.curar(6);',
    '        System.out.println("Vida: " + h.getVida());',
    '    }',
    '}',
    '',
    'class Heroe {',
    '    // Escribe aquí la clase',
    '}'
  ]),
  casos: [{ salida: 'Vida: 14' }],
  reglas: [{ re: /void\s+curar\s*\(\s*int\s+\w+\s*\)/, msg: 'Crea el método void curar(int c).' }, { re: /void\s+recibirDanio\s*\(\s*int\s+\w+\s*\)/, msg: 'Crea el método void recibirDanio(int d).' }],
  solucion: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Heroe h = new Heroe();',
    '        int[] danios = {5, 4, 3};',
    '        for (int i = 0; i < danios.length; i++) {',
    '            h.recibirDanio(danios[i]);',
    '        }',
    '        h.curar(6);',
    '        System.out.println("Vida: " + h.getVida());',
    '    }',
    '}',
    '',
    'class Heroe {',
    '    int vida = 20;',
    '',
    '    void recibirDanio(int d) {',
    '        vida -= d;',
    '    }',
    '',
    '    void curar(int c) {',
    '        vida += c;',
    '    }',
    '',
    '    int getVida() {',
    '        return vida;',
    '    }',
    '}'
  ])
});
