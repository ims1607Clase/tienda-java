/* ============================================================
   UNIDAD 05 · Estructuras de almacenamiento
   Niveles basados en los apartados 2 (Arrays), 3 (Matrices), 4 (Strings), 5 (Expresiones regulares),
   6 (Arrays de objetos), 7 (Colecciones y listas), 8 (Comparar objetos), 9 (Genéricos) y 10 (Enumerados).
   ============================================================ */

consola({
  id: 'u5-01',
  unidad: 5,
  apartado: '2 Arrays unidimensionales (vectores)',
  titulo: 'Un array de precios',
  desbloquea: 'Arrays: declarar, recorrer y length',
  teoria:
    '<p>Un <b>array</b> guarda varios valores del mismo tipo. Se accede por <b>posición</b> empezando en <code>0</code>: <code>precios[0]</code>. El tamaño es <code>precios.length</code> (sin paréntesis).</p>' +
    '<p>Se recorre con <code>for</code> (o con for-each). Salirse del array lanza <code>ArrayIndexOutOfBoundsException</code>.</p>',
  objetivo: 'Recorre el array <code>precios</code> y escribe la suma y el precio mayor: <code>Total: 18</code> y <code>Mayor: 8</code>.',
  pistas: ['<code>for (int i = 0; i < precios.length; i++) { ... }</code>', 'Guarda el mayor en una variable y cámbiala si <code>precios[i]</code> es más grande.'],
  inicio: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        int[] precios = {3, 5, 2, 8};',
    '        // Calcula total y mayor',
    '',
    '    }',
    '}'
  ]),
  casos: [{ salida: 'Total: 18\nMayor: 8' }],
  reglas: [{ re: /precios\.length/, msg: 'Recorre el array con precios.length.' }],
  solucion: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        int[] precios = {3, 5, 2, 8};',
    '        int total = 0;',
    '        int mayor = precios[0];',
    '        for (int i = 0; i < precios.length; i++) {',
    '            total += precios[i];',
    '            if (precios[i] > mayor) {',
    '                mayor = precios[i];',
    '            }',
    '        }',
    '        System.out.println("Total: " + total);',
    '        System.out.println("Mayor: " + mayor);',
    '    }',
    '}'
  ])
});

consola({
  id: 'u5-02',
  unidad: 5,
  apartado: '3 Arrays bidimensionales (matrices)',
  titulo: 'La tabla de ventas',
  desbloquea: 'Matrices',
  teoria:
    '<p>Una <b>matriz</b> es un array de arrays: <code>int[][] ventas = new int[3][2];</code> tiene 3 filas y 2 columnas. Se accede con dos índices, <code>ventas[fila][columna]</code>, y se recorre con dos bucles anidados.</p>',
  objetivo: 'La matriz tiene las ventas de 3 días (filas) en 2 turnos (columnas). Escribe el total de cada día: <code>Día 0: 5</code>, <code>Día 1: 9</code>, <code>Día 2: 13</code>.',
  pistas: ['<code>ventas.length</code> son las filas y <code>ventas[i].length</code> las columnas.', 'Pon una variable <code>suma = 0</code> dentro del bucle de las filas.'],
  inicio: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        int[][] ventas = {{2, 3}, {4, 5}, {6, 7}};',
    '        // Escribe el total de cada día',
    '',
    '    }',
    '}'
  ]),
  casos: [{ salida: 'Día 0: 5\nDía 1: 9\nDía 2: 13' }],
  reglas: [{ re: /ventas\s*\[\s*\w+\s*\]\s*\[\s*\w+\s*\]/, msg: 'Accede a cada celda con dos índices: ventas[i][j].' }],
  solucion: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        int[][] ventas = {{2, 3}, {4, 5}, {6, 7}};',
    '        for (int i = 0; i < ventas.length; i++) {',
    '            int suma = 0;',
    '            for (int j = 0; j < ventas[i].length; j++) {',
    '                suma += ventas[i][j];',
    '            }',
    '            System.out.println("Día " + i + ": " + suma);',
    '        }',
    '    }',
    '}'
  ])
});

consola({
  id: 'u5-03',
  unidad: 5,
  apartado: '4 Cadenas o strings',
  titulo: 'Troceando la lista de la compra',
  desbloquea: 'Métodos de String: split, length, charAt, toUpperCase',
  teoria:
    '<p>Un <code>String</code> es inmutable y tiene métodos útiles: <code>length()</code>, <code>charAt(i)</code>, <code>substring(a, b)</code>, <code>toUpperCase()</code>, <code>indexOf(...)</code>, <code>replace(...)</code> y <code>split(",")</code>, que corta el texto y devuelve un <b>array de String</b>.</p>',
  objetivo: 'La compra llega como <code>"tomate,pan,queso"</code>. Córtala con <code>split</code> y escribe cada producto en mayúsculas con su número de letras: <code>TOMATE (6)</code>, <code>PAN (3)</code>, <code>QUESO (5)</code>.',
  pistas: ['<code>String[] productos = compra.split(",");</code>', '<code>productos[i].toUpperCase()</code> y <code>productos[i].length()</code>'],
  inicio: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        String compra = "tomate,pan,queso";',
    '        // Trocea y escribe',
    '',
    '    }',
    '}'
  ]),
  casos: [{ salida: 'TOMATE (6)\nPAN (3)\nQUESO (5)' }],
  reglas: [{ re: /\.split\s*\(/, msg: 'Usa split(",") para trocear la cadena.' }],
  solucion: L([
    'public class Main {',
    '    public static void main(String[] args) {',
    '        String compra = "tomate,pan,queso";',
    '        String[] productos = compra.split(",");',
    '        for (int i = 0; i < productos.length; i++) {',
    '            System.out.println(productos[i].toUpperCase() + " (" + productos[i].length() + ")");',
    '        }',
    '    }',
    '}'
  ])
});

consola({
  id: 'u5-04',
  unidad: 5,
  apartado: '5 Expresiones regulares',
  titulo: 'Códigos de producto válidos',
  desbloquea: 'Expresiones regulares: matches',
  teoria:
    '<p>Una <b>expresión regular</b> describe un patrón de texto. <code>texto.matches("...")</code> dice si <b>todo</b> el texto lo cumple. Piezas útiles: <code>[A-Z]</code> una letra mayúscula, <code>\\d</code> un dígito (se escribe <code>"\\\\d"</code> en Java), <code>{2}</code> repetir 2 veces, <code>+</code> una o más veces.</p>',
  objetivo: 'Un código válido son <b>dos letras mayúsculas, un guion y tres dígitos</b> (por ejemplo <code>AB-123</code>). El programa lee 3 códigos con <code>nextLine()</code> y escribe <code>VALIDO</code> o <code>NO VALIDO</code> para cada uno.',
  pistas: ['<code>String regex = "[A-Z]{2}-\\\\d{3}";</code>', '<code>if (codigo.matches(regex)) { ... } else { ... }</code>'],
  inicio: L([
    'import java.util.Scanner;',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Scanner teclado = new Scanner(System.in);',
    '        for (int i = 0; i < 3; i++) {',
    '            String codigo = teclado.nextLine();',
    '            // Comprueba el código',
    '        }',
    '    }',
    '}'
  ]),
  casos: [
    { entrada: 'AB-123\nab-123\nXY-12', salida: 'VALIDO\nNO VALIDO\nNO VALIDO' },
    { entrada: 'ZZ-000\nA-1234\nQW-999', salida: 'VALIDO\nNO VALIDO\nVALIDO' }
  ],
  reglas: [{ re: /\.matches\s*\(/, msg: 'Comprueba el código con matches(...).' }],
  solucion: L([
    'import java.util.Scanner;',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Scanner teclado = new Scanner(System.in);',
    '        for (int i = 0; i < 3; i++) {',
    '            String codigo = teclado.nextLine();',
    '            if (codigo.matches("[A-Z]{2}-\\\\d{3}")) {',
    '                System.out.println("VALIDO");',
    '            } else {',
    '                System.out.println("NO VALIDO");',
    '            }',
    '        }',
    '    }',
    '}'
  ])
});

consola({
  id: 'u5-05',
  unidad: 5,
  apartado: '6 Arrays de objetos',
  titulo: 'El almacén: array de objetos',
  desbloquea: 'Arrays de objetos',
  teoria:
    '<p>Un array puede guardar <b>objetos</b>: <code>Producto[] almacen = new Producto[3];</code> crea 3 huecos <b>vacíos (null)</b>. Hay que crear cada objeto: <code>almacen[0] = new Producto("Pan", 2);</code>. Si usas un hueco sin crear sale <code>NullPointerException</code>.</p>',
  objetivo: 'Rellena el array con tres productos (Pan 2, Queso 7, Leche 3) y recórrelo para escribir <code>Pan: 2</code>, <code>Queso: 7</code>, <code>Leche: 3</code> y al final <code>Total: 12</code>.',
  pistas: ['<code>almacen[0] = new Producto("Pan", 2);</code>', 'Recorre con <code>for (Producto p : almacen)</code> o con un for normal.'],
  inicio: L([
    'class Producto {',
    '    String nombre;',
    '    int precio;',
    '    Producto(String nombre, int precio) { this.nombre = nombre; this.precio = precio; }',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Producto[] almacen = new Producto[3];',
    '        // Crea los productos y recorre el array',
    '',
    '    }',
    '}'
  ]),
  casos: [{ salida: 'Pan: 2\nQueso: 7\nLeche: 3\nTotal: 12' }],
  reglas: [{ re: /new\s+Producto\s*\(/, msg: 'Crea cada producto con new Producto(...).' }],
  solucion: L([
    'class Producto {',
    '    String nombre;',
    '    int precio;',
    '    Producto(String nombre, int precio) { this.nombre = nombre; this.precio = precio; }',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Producto[] almacen = new Producto[3];',
    '        almacen[0] = new Producto("Pan", 2);',
    '        almacen[1] = new Producto("Queso", 7);',
    '        almacen[2] = new Producto("Leche", 3);',
    '        int total = 0;',
    '        for (Producto p : almacen) {',
    '            System.out.println(p.nombre + ": " + p.precio);',
    '            total += p.precio;',
    '        }',
    '        System.out.println("Total: " + total);',
    '    }',
    '}'
  ])
});

consola({
  id: 'u5-06',
  unidad: 5,
  apartado: '7 Colecciones y listas',
  titulo: 'Listas y mapas',
  desbloquea: 'ArrayList y HashMap',
  teoria:
    '<p>Un array tiene tamaño fijo. Una <b>lista</b> (<code>ArrayList&lt;String&gt;</code>) crece y encoge: <code>add</code>, <code>get(i)</code>, <code>remove</code>, <code>size()</code>, <code>contains</code>. Un <b>mapa</b> (<code>HashMap&lt;String, Integer&gt;</code>) guarda parejas clave-valor: <code>put</code>, <code>get</code>, <code>containsKey</code>.</p>' +
    '<p>El tipo entre <code>&lt; &gt;</code> es un tipo <b>genérico</b>. Para tipos primitivos se usa su clase: <code>Integer</code>, <code>Double</code>…</p>',
  objetivo: 'La compra tiene 5 palabras: <code>pan leche pan queso pan</code>. Cuenta cuántas veces sale cada una con un <code>HashMap</code> y escribe el mapa completo (un <code>HashMap</code> no ordena: así lo escribe Java) y el tamaño de la lista: <code>{queso=1, leche=1, pan=3}</code> y <code>Lista: 5</code>.',
  pistas: ['Para cada palabra: si el mapa ya la tiene súmale 1; si no, <code>put(palabra, 1)</code>.', '<code>mapa.put(p, mapa.getOrDefault(p, 0) + 1);</code>', 'El mapa se escribe directamente con <code>System.out.println(mapa)</code>.'],
  inicio: L([
    'import java.util.ArrayList;',
    'import java.util.HashMap;',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        ArrayList<String> compra = new ArrayList<>();',
    '        compra.add("pan");',
    '        compra.add("leche");',
    '        compra.add("pan");',
    '        compra.add("queso");',
    '        compra.add("pan");',
    '        HashMap<String, Integer> veces = new HashMap<>();',
    '        // Cuenta las veces de cada palabra',
    '',
    '        System.out.println(veces);',
    '        System.out.println("Lista: " + compra.size());',
    '    }',
    '}'
  ]),
  casos: [{ salida: '{queso=1, leche=1, pan=3}\nLista: 5' }],
  reglas: [{ re: /veces\.put\s*\(/, msg: 'Guarda los contadores con veces.put(...).' }],
  solucion: L([
    'import java.util.ArrayList;',
    'import java.util.HashMap;',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        ArrayList<String> compra = new ArrayList<>();',
    '        compra.add("pan");',
    '        compra.add("leche");',
    '        compra.add("pan");',
    '        compra.add("queso");',
    '        compra.add("pan");',
    '        HashMap<String, Integer> veces = new HashMap<>();',
    '        for (String p : compra) {',
    '            veces.put(p, veces.getOrDefault(p, 0) + 1);',
    '        }',
    '        System.out.println(veces);',
    '        System.out.println("Lista: " + compra.size());',
    '    }',
    '}'
  ])
});

consola({
  id: 'u5-07',
  unidad: 5,
  apartado: '8 Comparar objetos',
  titulo: 'Comparar y ordenar productos',
  desbloquea: 'equals y Comparable',
  teoria:
    '<p><code>==</code> compara <b>referencias</b> (si es el mismo objeto). Para comparar el <b>contenido</b> se sobreescribe <code>equals</code>. Para poder <b>ordenar</b> objetos se implementa <code>Comparable&lt;T&gt;</code> con <code>compareTo</code>, que devuelve un número negativo, 0 o positivo. Después sirve <code>Collections.sort(lista)</code>.</p>',
  objetivo: 'Haz que <code>Producto</code> implemente <code>Comparable&lt;Producto&gt;</code> ordenando por <b>precio</b> de menor a mayor. Al ordenar la lista debe salir <code>Pan 2</code>, <code>Leche 3</code>, <code>Queso 7</code>.',
  pistas: ['<code>class Producto implements Comparable&lt;Producto&gt;</code>', '<code>public int compareTo(Producto otro) { return Integer.compare(precio, otro.precio); }</code>'],
  inicio: L([
    'import java.util.ArrayList;',
    'import java.util.Collections;',
    '',
    'class Producto {',
    '    String nombre;',
    '    int precio;',
    '    Producto(String nombre, int precio) { this.nombre = nombre; this.precio = precio; }',
    '    // Haz que se pueda ordenar por precio',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        ArrayList<Producto> lista = new ArrayList<>();',
    '        lista.add(new Producto("Queso", 7));',
    '        lista.add(new Producto("Pan", 2));',
    '        lista.add(new Producto("Leche", 3));',
    '        Collections.sort(lista);',
    '        for (Producto p : lista) {',
    '            System.out.println(p.nombre + " " + p.precio);',
    '        }',
    '    }',
    '}'
  ]),
  casos: [{ salida: 'Pan 2\nLeche 3\nQueso 7' }],
  reglas: [{ re: /implements\s+Comparable\s*<\s*Producto\s*>/, msg: 'Implementa Comparable<Producto>.' }],
  solucion: L([
    'import java.util.ArrayList;',
    'import java.util.Collections;',
    '',
    'class Producto implements Comparable<Producto> {',
    '    String nombre;',
    '    int precio;',
    '    Producto(String nombre, int precio) { this.nombre = nombre; this.precio = precio; }',
    '    public int compareTo(Producto otro) {',
    '        return Integer.compare(precio, otro.precio);',
    '    }',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        ArrayList<Producto> lista = new ArrayList<>();',
    '        lista.add(new Producto("Queso", 7));',
    '        lista.add(new Producto("Pan", 2));',
    '        lista.add(new Producto("Leche", 3));',
    '        Collections.sort(lista);',
    '        for (Producto p : lista) {',
    '            System.out.println(p.nombre + " " + p.precio);',
    '        }',
    '    }',
    '}'
  ])
});

consola({
  id: 'u5-08',
  unidad: 5,
  apartado: '9 Tipos genéricos · 10 Enumerados',
  titulo: 'Reto de la Unidad 5',
  desbloquea: 'Unidad 5 completa',
  teoria:
    '<p>Una clase <b>genérica</b> usa un tipo como parámetro: <code>class Caja&lt;T&gt;</code> y <code>T</code> vale lo que se ponga al crearla: <code>Caja&lt;String&gt;</code>. Un <b>enumerado</b> es un conjunto fijo de constantes: <code>enum Seccion { FRUTA, LACTEOS }</code>; tiene <code>values()</code>, <code>ordinal()</code> y se usa en un <code>switch</code>.</p>',
  objetivo: 'Termina la clase genérica <code>Caja&lt;T&gt;</code> (atributo <code>contenido</code> de tipo T, constructor y <code>getContenido()</code>). El main guarda <code>"Pan"</code> en una caja de String y la sección <code>LACTEOS</code> en una caja de Seccion. Debe salir <code>Pan</code>, <code>LACTEOS</code> y <code>pasillo 2</code>.',
  pistas: ['<code>private T contenido;</code>', '<code>Caja(T contenido) { this.contenido = contenido; }</code> y <code>T getContenido() { return contenido; }</code>', 'El main ya usa el switch con el enumerado.'],
  inicio: L([
    'enum Seccion { FRUTA, LACTEOS, PANADERIA }',
    '',
    'class Caja<T> {',
    '    // Atributo, constructor y getContenido()',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Caja<String> a = new Caja<>("Pan");',
    '        Caja<Seccion> b = new Caja<>(Seccion.LACTEOS);',
    '        System.out.println(a.getContenido());',
    '        System.out.println(b.getContenido());',
    '        switch (b.getContenido()) {',
    '            case FRUTA: System.out.println("pasillo 1"); break;',
    '            case LACTEOS: System.out.println("pasillo 2"); break;',
    '            default: System.out.println("pasillo 3");',
    '        }',
    '    }',
    '}'
  ]),
  casos: [{ salida: 'Pan\nLACTEOS\npasillo 2' }],
  reglas: [{ re: /T\s+getContenido\s*\(\s*\)/, msg: 'getContenido() debe devolver el tipo genérico T.' }],
  solucion: L([
    'enum Seccion { FRUTA, LACTEOS, PANADERIA }',
    '',
    'class Caja<T> {',
    '    private T contenido;',
    '',
    '    Caja(T contenido) {',
    '        this.contenido = contenido;',
    '    }',
    '',
    '    T getContenido() {',
    '        return contenido;',
    '    }',
    '}',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Caja<String> a = new Caja<>("Pan");',
    '        Caja<Seccion> b = new Caja<>(Seccion.LACTEOS);',
    '        System.out.println(a.getContenido());',
    '        System.out.println(b.getContenido());',
    '        switch (b.getContenido()) {',
    '            case FRUTA: System.out.println("pasillo 1"); break;',
    '            case LACTEOS: System.out.println("pasillo 2"); break;',
    '            default: System.out.println("pasillo 3");',
    '        }',
    '    }',
    '}'
  ])
});
