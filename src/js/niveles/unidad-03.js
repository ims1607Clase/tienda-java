/* ============================================================
   UNIDAD 03 · POO. Los objetos
   Aquí empiezan los objetos: en las Unidades 1 y 2 el robot se maneja con órdenes sueltas (mover();)
   y a partir de esta unidad es un OBJETO de la clase Robot (robot.mover();).
   Niveles basados en los apartados 1 (Entendiendo la POO), 3 (Ejemplos de la API: Math y String),
   4 (Declaración de clases e instanciación) y 8 (Atributos que son objetos) de los apuntes.
   Los niveles con «objetos: true» usan el objeto Robot; el resto solo escriben por consola.
   ============================================================ */

var PLANTILLA_OBJ = envolver('        // Escribe aquí tus órdenes\n\n');

NIVELES.push({
  id: 'u3-01',
  unidad: 3,
  objetos: true,
  apartado: '1 Entendiendo la POO',
  titulo: 'Tu primer objeto: el robot',
  desbloquea: 'Objetos, new y llamadas a métodos',
  teoria:
    '<p>En la programación orientada a objetos (POO) un <b>objeto</b> guarda su <b>estado</b> en <b>atributos</b> y realiza <b>acciones</b> con sus <b>métodos</b>.</p>' +
    '<p>Desde esta unidad el robot es un objeto de la clase <code>Robot</code>. Se crea (se <b>instancia</b>) con <code>new</code> y se guarda en una variable: <code>Robot robot = new Robot();</code></p>' +
    '<p>Para que haga algo se llama a un método con un punto: <code>robot.mover();</code> Ya no sirve escribir solo <code>mover();</code>.</p>',
  objetivo: 'Igual que el primer nivel de la tienda: sirve un tomate, pero ahora creando el objeto Robot y llamando a sus métodos.',
  pistas: [
    'Primero crea el objeto: <code>Robot robot = new Robot();</code>',
    'Después usa el punto en todas las órdenes: <code>robot.mover();</code>, <code>robot.coger();</code>…',
    'La caja queda a 4 casillas tras coger: <code>robot.mover(4);</code> y <code>robot.entregar();</code>'
  ],
  inicio: PLANTILLA_OBJ,
  casos: [{ mapa: ['#tprc##', 'R.....X'], clientes: [[1]] }],
  meta: metaServirTodos,
  reglas: [
    { re: /Robot\s+\w+\s*=\s*new\s+Robot\s*\(\s*\)/, msg: 'Crea el objeto: Robot robot = new Robot();' },
    { re: /\w+\.entregar\s*\(\s*\)/, msg: 'Llama a los métodos con el punto: robot.entregar();' }
  ],
  solucion: programa(
    '        Robot robot = new Robot();\n        robot.mover();\n        robot.girarIzquierda();\n        robot.coger();\n        robot.girarDerecha();\n        robot.mover(4);\n        robot.entregar();\n'
  )
});

NIVELES.push({
  id: 'u3-02',
  unidad: 3,
  objetos: true,
  apartado: '1 Entendiendo la POO',
  titulo: 'El estado del objeto',
  desbloquea: 'Atributos consultados con métodos',
  teoria:
    '<p>El estado de un objeto cambia cuando ejecuta sus métodos. Para conocerlo se le pregunta con otros métodos: <code>robot.getX()</code> y <code>robot.getY()</code> devuelven su posición.</p>',
  objetivo:
    'Avanza 3 casillas y escribe en la consola la posición del robot con el formato <code>Posición: X, Y</code>. Se prueba con dos tiendas en las que el robot empieza en sitios distintos.',
  pistas: [
    '<code>Robot robot = new Robot();</code> y <code>robot.mover(3);</code>',
    'Para escribir: <code>System.out.println("Posición: " + robot.getX() + ", " + robot.getY());</code>'
  ],
  inicio: PLANTILLA_OBJ,
  casos: [
    { mapa: ['######', 'R.....'], clientes: [], salida: 'Posición: 3, 1' },
    { mapa: ['#######', '..R....'], clientes: [], salida: 'Posición: 5, 1' }
  ],
  meta: metaSalida,
  reglas: [
    { re: /\.getX\s*\(\s*\)/, msg: 'Usa robot.getX().' },
    { re: /\.getY\s*\(\s*\)/, msg: 'Usa robot.getY().' }
  ],
  solucion: programa(
    '        Robot robot = new Robot();\n        robot.mover(3);\n        System.out.println("Posición: " + robot.getX() + ", " + robot.getY());\n'
  )
});

NIVELES.push({
  id: 'u3-03',
  unidad: 3,
  objetos: true,
  apartado: '3 Ejemplos de la API: Math y String',
  titulo: 'La clase String',
  desbloquea: 'Métodos de String',
  teoria:
    '<p><code>String</code> es una clase de la API de Java: cada texto es un <b>objeto</b> y tiene métodos. Por ejemplo, <code>texto.length()</code> devuelve cuántos caracteres tiene y <code>texto.toUpperCase()</code> lo devuelve en mayúsculas.</p>' +
    '<p>El robot sabe cómo se llama el cliente de la caja: <code>robot.nombreCliente()</code> devuelve un <code>String</code>.</p>',
  objetivo:
    'Guarda el nombre del cliente en un String y escribe <code>Hola, LUCÍA (5 letras)</code>: su nombre en mayúsculas y su longitud. Se prueba con dos clientes distintos.',
  pistas: [
    '<code>String nombre = robot.nombreCliente();</code>',
    'Mayúsculas: <code>nombre.toUpperCase()</code>. Longitud: <code>nombre.length()</code>',
    '<code>System.out.println("Hola, " + nombre.toUpperCase() + " (" + nombre.length() + " letras)");</code>'
  ],
  inicio: PLANTILLA_OBJ,
  casos: [
    { mapa: ['#t#', '.RX'], clientes: [[1]], salida: 'Hola, LUCÍA (5 letras)' },
    { mapa: ['#t#', '.RX'], clientes: [[1]], nombreInicial: 5, salida: 'Hola, IVÁN (4 letras)' }
  ],
  meta: metaSalida,
  reglas: [
    { re: /\.toUpperCase\s*\(\s*\)/, msg: 'Usa toUpperCase().' },
    { re: /\.length\s*\(\s*\)/, msg: 'Usa length().' }
  ],
  solucion: programa(
    '        Robot robot = new Robot();\n        String nombre = robot.nombreCliente();\n        System.out.println("Hola, " + nombre.toUpperCase() + " (" + nombre.length() + " letras)");\n'
  )
});

NIVELES.push({
  id: 'u3-04',
  unidad: 3,
  objetos: true,
  apartado: '3 Ejemplos de la API: Math y String',
  titulo: 'Comparar textos: equals',
  desbloquea: 'String.equals',
  teoria:
    '<p>Los textos (objetos String) se comparan con el método <code>equals</code>: <code>nombre.equals("Lucía")</code> es <code>true</code> si los dos textos son iguales. No se comparan con <code>==</code>.</p>',
  objetivo:
    'Si el cliente se llama Lucía es un cliente VIP: escribe <code>VIP</code>. Si no, escribe <code>Cliente normal</code>. Se prueba con varios clientes.',
  pistas: [
    '<code>String nombre = robot.nombreCliente();</code>',
    'Condición: <code>nombre.equals("Lucía")</code>',
    'if con <code>System.out.println("VIP");</code> y else con <code>System.out.println("Cliente normal");</code>'
  ],
  inicio: PLANTILLA_OBJ,
  casos: [
    { mapa: ['#t#', '.RX'], clientes: [[1]], salida: 'VIP' },
    { mapa: ['#t#', '.RX'], clientes: [[1]], nombreInicial: 1, salida: 'Cliente normal' },
    { mapa: ['#t#', '.RX'], clientes: [[1]], nombreInicial: 5, salida: 'Cliente normal' }
  ],
  meta: metaSalida,
  reglas: [{ re: /\.equals\s*\(/, msg: 'Compara el texto con equals(...).' }],
  solucion: programa(
    '        Robot robot = new Robot();\n        String nombre = robot.nombreCliente();\n        if (nombre.equals("Lucía")) {\n            System.out.println("VIP");\n        } else {\n            System.out.println("Cliente normal");\n        }\n'
  )
});

NIVELES.push({
  id: 'u3-05',
  unidad: 3,
  objetos: true,
  apartado: '3 Ejemplos de la API: Math y String',
  titulo: 'La clase Math: redondear',
  desbloquea: 'Math.round',
  teoria:
    '<p><code>Math.round(x)</code> redondea un decimal al entero más cercano. Es un método <b>de la clase</b> (se llama con <code>Math.</code>, no con un objeto).</p>' +
    '<p><code>robot.precio(producto)</code> devuelve lo que cuesta un producto.</p>',
  objetivo:
    'Calcula lo que cuesta el pedido del cliente (suma <code>robot.precio(robot.pedido(i))</code> con un for) y escribe <code>Pagar: X</code> aplicando un 10 % de descuento: <code>Math.round(total * 0.9)</code>. Se prueba con tres pedidos.',
  pistas: [
    '<code>int total = 0;</code> y un for sobre <code>robot.cuantosPide()</code>',
    'Dentro: <code>total = total + robot.precio(robot.pedido(i));</code>',
    'Al final: <code>System.out.println("Pagar: " + Math.round(total * 0.9));</code>'
  ],
  inicio: PLANTILLA_OBJ,
  casos: [
    { mapa: ['#t#', '.RX'], clientes: [[1, 2, 3]], salida: 'Pagar: 5' },
    { mapa: ['#t#', '.RX'], clientes: [[4, 4]], salida: 'Pagar: 7' },
    { mapa: ['#t#', '.RX'], clientes: [[2]], salida: 'Pagar: 1' }
  ],
  meta: metaSalida,
  reglas: [
    { re: /Math\.round\s*\(/, msg: 'Redondea con Math.round(...).' },
    { re: /\.precio\s*\(/, msg: 'Pregunta el precio con robot.precio(...).' }
  ],
  solucion: programa(
    '        Robot robot = new Robot();\n        int total = 0;\n        for (int i = 0; i < robot.cuantosPide(); i++) {\n            total = total + robot.precio(robot.pedido(i));\n        }\n        System.out.println("Pagar: " + Math.round(total * 0.9));\n'
  )
});

NIVELES.push({
  id: 'u3-06',
  unidad: 3,
  apartado: '4 Declaración de clases e instanciación',
  titulo: 'Escribe tu propia clase',
  desbloquea: 'Declarar clases e instanciar objetos',
  teoria:
    '<p>Una <b>clase</b> es el molde de los objetos: declara sus <b>atributos</b> y sus <b>métodos</b>. Con <code>new</code> se crean objetos de esa clase.</p>' +
    '<pre>class Coche {\n    String marca;\n    int caballos;\n\n    Coche(String marca, int caballos) {\n        this.marca = marca;\n        this.caballos = caballos;\n    }\n\n    int getCaballos() {\n        return caballos;\n    }\n}</pre>' +
    '<p>El <b>constructor</b> se llama como la clase y da valor a los atributos al crear el objeto.</p>',
  objetivo:
    'Escribe la clase <code>Producto</code> con los atributos <code>String nombre</code> e <code>int precio</code>, un constructor y el método <code>getPrecio()</code>. En main crea un tomate (2 €) y un pan (1 €) y escribe <code>Total: 3</code> sumando sus precios.',
  pistas: [
    'Fuera de Main: <code>class Producto { ... }</code> con los dos atributos.',
    'Constructor: <code>Producto(String nombre, int precio) { this.nombre = nombre; this.precio = precio; }</code>',
    'En main: <code>Producto tomate = new Producto("tomate", 2);</code> y lo mismo con el pan. Después <code>System.out.println("Total: " + (tomate.getPrecio() + pan.getPrecio()));</code>'
  ],
  inicio:
    'public class Main {\n    public static void main(String[] args) {\n        // Crea aquí los objetos y escribe el total\n\n    }\n}\n\n// Escribe aquí la clase Producto\n',
  casos: [{ mapa: ['#t#', '.RX'], clientes: [], salida: 'Total: 3' }],
  meta: metaSalida,
  reglas: [
    { re: /class\s+Producto\b/, msg: 'Declara la clase Producto.' },
    { re: /Producto\s*\(\s*String\s+\w+\s*,\s*int\s+\w+\s*\)/, msg: 'Escribe el constructor Producto(String nombre, int precio).' },
    { re: /new\s+Producto\s*\(/, msg: 'Crea los objetos con new Producto(...).' },
    { re: /getPrecio\s*\(\s*\)/, msg: 'Escribe y usa el método getPrecio().' }
  ],
  solucion:
    'public class Main {\n    public static void main(String[] args) {\n        Producto tomate = new Producto("tomate", 2);\n        Producto pan = new Producto("pan", 1);\n        System.out.println("Total: " + (tomate.getPrecio() + pan.getPrecio()));\n    }\n}\n\nclass Producto {\n    String nombre;\n    int precio;\n\n    Producto(String nombre, int precio) {\n        this.nombre = nombre;\n        this.precio = precio;\n    }\n\n    int getPrecio() {\n        return precio;\n    }\n}\n'
});

NIVELES.push({
  id: 'u3-07',
  unidad: 3,
  apartado: '8 Atributos que son objetos',
  titulo: 'Atributos que son objetos',
  desbloquea: 'Composición de objetos',
  teoria:
    '<p>Un atributo también puede ser un <b>objeto</b> de otra clase. Así una clase se construye a partir de otras: un <code>Coche</code> puede tener un atributo <code>Motor motor;</code> y usar sus métodos con <code>motor.getPotencia()</code>.</p>',
  objetivo:
    'La clase <code>Producto</code> ya está escrita. Escribe la clase <code>Pedido</code>, con un atributo <code>Producto producto</code> y otro <code>int cantidad</code>, un constructor y el método <code>total()</code> (precio por cantidad). En main crea un pedido de 3 tomates (2 € cada uno) y escribe <code>Total: 6</code>.',
  pistas: [
    'Atributos de Pedido: <code>Producto producto;</code> e <code>int cantidad;</code>',
    'Método: <code>int total() { return producto.getPrecio() * cantidad; }</code>',
    'En main: <code>Pedido pedido = new Pedido(new Producto("tomate", 2), 3);</code>'
  ],
  inicio:
    'public class Main {\n    public static void main(String[] args) {\n        // Crea aquí el pedido y escribe el total\n\n    }\n}\n\nclass Producto {\n    String nombre;\n    int precio;\n\n    Producto(String nombre, int precio) {\n        this.nombre = nombre;\n        this.precio = precio;\n    }\n\n    int getPrecio() {\n        return precio;\n    }\n}\n\n// Escribe aquí la clase Pedido\n',
  casos: [{ mapa: ['#t#', '.RX'], clientes: [], salida: 'Total: 6' }],
  meta: metaSalida,
  reglas: [
    { re: /class\s+Pedido\b/, msg: 'Declara la clase Pedido.' },
    { re: /Producto\s+\w+\s*;/, msg: 'Pedido necesita un atributo de tipo Producto.' },
    { re: /\btotal\s*\(\s*\)/, msg: 'Escribe y usa el método total().' }
  ],
  solucion:
    'public class Main {\n    public static void main(String[] args) {\n        Pedido pedido = new Pedido(new Producto("tomate", 2), 3);\n        System.out.println("Total: " + pedido.total());\n    }\n}\n\nclass Producto {\n    String nombre;\n    int precio;\n\n    Producto(String nombre, int precio) {\n        this.nombre = nombre;\n        this.precio = precio;\n    }\n\n    int getPrecio() {\n        return precio;\n    }\n}\n\nclass Pedido {\n    Producto producto;\n    int cantidad;\n\n    Pedido(Producto producto, int cantidad) {\n        this.producto = producto;\n        this.cantidad = cantidad;\n    }\n\n    int total() {\n        return producto.getPrecio() * cantidad;\n    }\n}\n'
});

NIVELES.push({
  id: 'u3-08',
  unidad: 3,
  objetos: true,
  apartado: '1 Entendiendo la POO',
  titulo: 'Reto de la Unidad 3',
  desbloquea: 'Unidad 3 completa',
  teoria: '<p>Junta todo: un objeto Robot, bucles, Strings y consola.</p>',
  objetivo:
    'Atiende a toda la cola con el objeto Robot (todos piden tomates). Antes de entregar cada pedido escribe <code>Atendido: NOMBRE</code> y, al final de todo, <code>Dinero: X €</code> con lo que has ganado. Se prueba con dos colas.',
  pistas: [
    '<code>while (robot.hayCliente())</code>',
    'Dentro: escribe el nombre con <code>robot.nombreCliente()</code>, gira, un for con <code>robot.cuantosPide()</code> para coger, gira y entrega.',
    'Al acabar el while: <code>System.out.println("Dinero: " + robot.getDinero() + " €");</code>'
  ],
  inicio: PLANTILLA_OBJ,
  casos: [
    { mapa: ['#t#', '.RX'], clientes: [[1], [1, 1]], salida: 'Atendido: Lucía\nAtendido: Marcos\nDinero: 6 €' },
    { mapa: ['#t#', '.RX'], clientes: [[1, 1, 1]], nombreInicial: 2, salida: 'Atendido: Elena\nDinero: 6 €' }
  ],
  meta: metaServirTodos,
  reglas: [
    { re: /\bwhile\s*\(/, msg: 'Usa un while.' },
    { re: /nombreCliente\s*\(/, msg: 'Escribe el nombre del cliente con robot.nombreCliente().' },
    { re: /getDinero\s*\(/, msg: 'Usa robot.getDinero().' }
  ],
  solucion: programa(
    '        Robot robot = new Robot();\n        while (robot.hayCliente()) {\n            System.out.println("Atendido: " + robot.nombreCliente());\n            robot.girarIzquierda();\n            for (int i = 0; i < robot.cuantosPide(); i++) {\n                robot.coger();\n            }\n            robot.girarDerecha();\n            robot.entregar();\n        }\n        System.out.println("Dinero: " + robot.getDinero() + " €");\n'
  )
});
