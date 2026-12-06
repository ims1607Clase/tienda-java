/* ============================================================
   UNIDAD 06 · Entrada y salida de información
   Niveles basados en «Flujos y ficheros»: 0 (Repaso de consola), 1 (Conceptos básicos), 2-3 (API clásica java.io y
   ficheros secuenciales) y 5 (Ficheros en Java moderno, NIO2). Los ficheros son de práctica: se crean dentro del propio programa.
   No se tratan los ficheros de acceso directo ni las interfaces gráficas (JavaFX y Swing son anexos).
   ============================================================ */

consola({
  id: 'u6-01',
  unidad: 6,
  apartado: '0 Repaso: entrada y salida por consola',
  titulo: 'Leer hasta que no haya más',
  desbloquea: 'Scanner: hasNextLine, hasNextInt',
  teoria:
    '<p>Un programa recibe datos por la <b>entrada estándar</b> (<code>System.in</code>) y los escribe en la <b>salida estándar</b> (<code>System.out</code>); los errores van por <code>System.err</code>. Con <code>Scanner</code>, <code>hasNextInt()</code> y <code>hasNextLine()</code> dicen si todavía queda algo por leer.</p>',
  objetivo: 'Lee con <code>nextInt()</code> todos los números que haya (no se sabe cuántos) y escribe cuántos son y su suma: <code>Cantidad: 4</code> y <code>Suma: 20</code> para <code>3 5 2 10</code>.',
  pistas: ['<code>while (teclado.hasNextInt()) { ... }</code>', 'Un contador y una suma que se actualizan dentro del bucle.'],
  inicio: L([
    'import java.util.Scanner;',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Scanner teclado = new Scanner(System.in);',
    '        // Lee mientras haya números',
    '',
    '    }',
    '}'
  ]),
  casos: [{ entrada: '3 5 2 10', salida: 'Cantidad: 4\nSuma: 20' }, { entrada: '7\n1\n1', salida: 'Cantidad: 3\nSuma: 9' }],
  reglas: [{ re: /hasNextInt\s*\(\s*\)/, msg: 'Repite mientras teclado.hasNextInt().' }],
  solucion: L([
    'import java.util.Scanner;',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        Scanner teclado = new Scanner(System.in);',
    '        int cantidad = 0;',
    '        int suma = 0;',
    '        while (teclado.hasNextInt()) {',
    '            suma += teclado.nextInt();',
    '            cantidad++;',
    '        }',
    '        System.out.println("Cantidad: " + cantidad);',
    '        System.out.println("Suma: " + suma);',
    '    }',
    '}'
  ])
});

consola({
  id: 'u6-02',
  unidad: 6,
  apartado: '1 Conceptos básicos sobre ficheros',
  titulo: 'Ficheros: la clase File',
  desbloquea: 'File: exists, getName, length, delete',
  teoria:
    '<p>Un <b>fichero</b> guarda información en un dispositivo y tiene un nombre y una ruta. La clase <code>File</code> representa esa ruta (aunque el fichero no exista): <code>exists()</code>, <code>getName()</code>, <code>length()</code> (bytes), <code>isFile()</code>, <code>isDirectory()</code> y <code>delete()</code>.</p>' +
    '<p>El programa ya crea <code>ticket.txt</code> con el texto <code>Total: 12</code> (9 caracteres y un salto de línea).</p>',
  objetivo: 'Con un objeto <code>File</code> del fichero <code>ticket.txt</code> escribe: <code>Existe: true</code>, <code>Nombre: ticket.txt</code> y <code>Bytes: 10</code>. Después bórralo y escribe <code>Existe: false</code>.',
  pistas: ['<code>File f = new File("ticket.txt");</code>', '<code>f.exists()</code>, <code>f.getName()</code>, <code>f.length()</code>', '<code>f.delete();</code> y vuelve a preguntar <code>f.exists()</code>'],
  inicio: L([
    'import java.io.File;',
    'import java.io.FileWriter;',
    'import java.io.IOException;',
    '',
    'public class Main {',
    '    public static void main(String[] args) throws IOException {',
    '        FileWriter w = new FileWriter("ticket.txt");',
    '        w.write("Total: 12\\n");',
    '        w.close();',
    '        // Usa un objeto File para preguntar por el fichero',
    '',
    '    }',
    '}'
  ]),
  casos: [{ salida: 'Existe: true\nNombre: ticket.txt\nBytes: 10\nExiste: false' }],
  reglas: [{ re: /new\s+File\s*\(/, msg: 'Crea un objeto File con new File("ticket.txt").' }, { re: /\.delete\s*\(\s*\)/, msg: 'Borra el fichero con delete().' }],
  solucion: L([
    'import java.io.File;',
    'import java.io.FileWriter;',
    'import java.io.IOException;',
    '',
    'public class Main {',
    '    public static void main(String[] args) throws IOException {',
    '        FileWriter w = new FileWriter("ticket.txt");',
    '        w.write("Total: 12\\n");',
    '        w.close();',
    '        File f = new File("ticket.txt");',
    '        System.out.println("Existe: " + f.exists());',
    '        System.out.println("Nombre: " + f.getName());',
    '        System.out.println("Bytes: " + f.length());',
    '        f.delete();',
    '        System.out.println("Existe: " + f.exists());',
    '    }',
    '}'
  ])
});

consola({
  id: 'u6-03',
  unidad: 6,
  apartado: '3 Procesamiento de ficheros secuenciales',
  titulo: 'Escribir y leer un fichero de texto',
  desbloquea: 'BufferedWriter, BufferedReader y try-with-resources',
  teoria:
    '<p>Un fichero secuencial se escribe y se lee <b>de principio a fin</b>. Se escribe con <code>BufferedWriter</code> (<code>write</code> y <code>newLine</code>) y se lee con <code>BufferedReader</code> (<code>readLine()</code> devuelve <code>null</code> al llegar al final).</p>' +
    '<p>Los flujos hay que cerrarlos: <code>try (BufferedWriter w = ...) { ... }</code> los cierra solos (<b>try-with-resources</b>). Pueden lanzar <code>IOException</code>.</p>',
  objetivo: 'Guarda en <code>lista.txt</code> las tres líneas <code>pan</code>, <code>leche</code>, <code>queso</code> y luego léelo línea a línea escribiendo <code>1: pan</code>, <code>2: leche</code>, <code>3: queso</code>.',
  pistas: ['<code>try (BufferedWriter w = new BufferedWriter(new FileWriter("lista.txt"))) { ... }</code>', 'Lee con <code>while ((linea = r.readLine()) != null)</code> y lleva un contador.'],
  inicio: L([
    'import java.io.*;',
    '',
    'public class Main {',
    '    public static void main(String[] args) throws IOException {',
    '        String[] productos = {"pan", "leche", "queso"};',
    '        // 1) Escribe cada producto en lista.txt',
    '',
    '        // 2) Lee el fichero y escribe «número: línea»',
    '',
    '    }',
    '}'
  ]),
  casos: [{ salida: '1: pan\n2: leche\n3: queso' }],
  reglas: [{ re: /BufferedWriter/, msg: 'Escribe con BufferedWriter.' }, { re: /readLine\s*\(\s*\)/, msg: 'Lee con readLine().' }],
  solucion: L([
    'import java.io.*;',
    '',
    'public class Main {',
    '    public static void main(String[] args) throws IOException {',
    '        String[] productos = {"pan", "leche", "queso"};',
    '        try (BufferedWriter w = new BufferedWriter(new FileWriter("lista.txt"))) {',
    '            for (String p : productos) {',
    '                w.write(p);',
    '                w.newLine();',
    '            }',
    '        }',
    '        try (BufferedReader r = new BufferedReader(new FileReader("lista.txt"))) {',
    '            String linea;',
    '            int n = 1;',
    '            while ((linea = r.readLine()) != null) {',
    '                System.out.println(n + ": " + linea);',
    '                n++;',
    '            }',
    '        }',
    '    }',
    '}'
  ])
});

consola({
  id: 'u6-04',
  unidad: 6,
  apartado: '3 Procesamiento de ficheros secuenciales',
  titulo: 'Añadir al final y leer con Scanner',
  desbloquea: 'FileWriter en modo append, Scanner(File)',
  teoria:
    '<p><code>new FileWriter("f.txt")</code> <b>borra</b> lo que hubiese. Con <code>new FileWriter("f.txt", true)</code> se <b>añade al final</b>. Un <code>Scanner</code> también puede leer de un fichero: <code>new Scanner(new File("f.txt"))</code>, con los mismos métodos de siempre.</p>',
  objetivo: 'El fichero <code>ventas.txt</code> ya tiene los números 4, 6 y 10 (uno por línea). Añade al final el 20 y después léelo con un <code>Scanner</code> escribiendo la suma: <code>Suma: 40</code>.',
  pistas: ['<code>new FileWriter("ventas.txt", true)</code> para añadir.', '<code>Scanner sc = new Scanner(new File("ventas.txt"));</code> y <code>while (sc.hasNextInt())</code>'],
  inicio: L([
    'import java.io.*;',
    'import java.util.Scanner;',
    '',
    'public class Main {',
    '    public static void main(String[] args) throws IOException {',
    '        try (FileWriter w = new FileWriter("ventas.txt")) {',
    '            w.write("4\\n6\\n10\\n");',
    '        }',
    '        // 1) Añade el número 20 al final',
    '',
    '        // 2) Lee todos los números y escribe la suma',
    '',
    '    }',
    '}'
  ]),
  casos: [{ salida: 'Suma: 40' }],
  reglas: [{ re: /new\s+FileWriter\s*\(\s*"ventas\.txt"\s*,\s*true\s*\)/, msg: 'Añade al final con new FileWriter("ventas.txt", true).' }, { re: /new\s+Scanner\s*\(\s*new\s+File/, msg: 'Lee con new Scanner(new File(...)).' }],
  solucion: L([
    'import java.io.*;',
    'import java.util.Scanner;',
    '',
    'public class Main {',
    '    public static void main(String[] args) throws IOException {',
    '        try (FileWriter w = new FileWriter("ventas.txt")) {',
    '            w.write("4\\n6\\n10\\n");',
    '        }',
    '        try (FileWriter w = new FileWriter("ventas.txt", true)) {',
    '            w.write("20\\n");',
    '        }',
    '        int suma = 0;',
    '        try (Scanner sc = new Scanner(new File("ventas.txt"))) {',
    '            while (sc.hasNextInt()) {',
    '                suma += sc.nextInt();',
    '            }',
    '        }',
    '        System.out.println("Suma: " + suma);',
    '    }',
    '}'
  ])
});

consola({
  id: 'u6-05',
  unidad: 6,
  apartado: '3 Procesamiento de ficheros secuenciales',
  titulo: 'Cuando el fichero no existe',
  desbloquea: 'FileNotFoundException e IOException',
  teoria:
    '<p>Abrir un fichero que no existe lanza <code>FileNotFoundException</code> (que es una <code>IOException</code>). Estas excepciones son <b>comprobadas</b>: hay que capturarlas con <code>try/catch</code> o declararlas con <code>throws</code>. <code>getMessage()</code> dice qué ha pasado.</p>',
  objetivo: 'Intenta abrir <code>fantasma.txt</code> con un <code>FileReader</code>. Captura la excepción y escribe <code>Error: fantasma.txt (No such file or directory)</code> (el mensaje de la excepción); después, siempre, <code>Fin</code>.',
  pistas: ['<code>try { new FileReader("fantasma.txt"); } catch (FileNotFoundException e) { ... }</code>', '<code>System.out.println("Error: " + e.getMessage());</code>', 'El «Fin» va en un <code>finally</code>.'],
  inicio: L([
    'import java.io.*;',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        // Intenta abrir fantasma.txt',
    '',
    '    }',
    '}'
  ]),
  casos: [{ salida: 'Error: fantasma.txt (No such file or directory)\nFin' }],
  reglas: [{ re: /catch\s*\(\s*(FileNotFoundException|IOException)/, msg: 'Captura FileNotFoundException con catch.' }, { re: /finally/, msg: 'Escribe «Fin» dentro de un finally.' }],
  solucion: L([
    'import java.io.*;',
    '',
    'public class Main {',
    '    public static void main(String[] args) {',
    '        try {',
    '            new FileReader("fantasma.txt");',
    '        } catch (FileNotFoundException e) {',
    '            System.out.println("Error: " + e.getMessage());',
    '        } finally {',
    '            System.out.println("Fin");',
    '        }',
    '    }',
    '}'
  ])
});

consola({
  id: 'u6-06',
  unidad: 6,
  apartado: '5 Los ficheros en Java moderno: NIO2',
  titulo: 'Reto de la Unidad 6: NIO2',
  desbloquea: 'Unidad 6 completa',
  teoria:
    '<p>El paquete <code>java.nio.file</code> (<b>NIO2</b>) lo hace más corto: <code>Path ruta = Paths.get("datos.txt");</code> y la clase <code>Files</code> con métodos <code>static</code>: <code>Files.write(ruta, lista)</code>, <code>Files.readAllLines(ruta)</code>, <code>Files.exists(ruta)</code>, <code>Files.delete(ruta)</code>.</p>',
  objetivo: 'Guarda con <code>Files.write</code> las líneas de la lista <code>pedido</code> en <code>pedido.txt</code>, léelas con <code>Files.readAllLines</code> y escribe cuántas hay y la última: <code>Líneas: 3</code> y <code>Última: queso</code>. Borra el fichero y escribe <code>Existe: false</code>.',
  pistas: ['<code>Path ruta = Paths.get("pedido.txt");</code>', '<code>List&lt;String&gt; leidas = Files.readAllLines(ruta);</code>', 'La última es <code>leidas.get(leidas.size() - 1)</code>.'],
  inicio: L([
    'import java.io.IOException;',
    'import java.nio.file.*;',
    'import java.util.List;',
    '',
    'public class Main {',
    '    public static void main(String[] args) throws IOException {',
    '        List<String> pedido = List.of("pan", "leche", "queso");',
    '        Path ruta = Paths.get("pedido.txt");',
    '        // Escribe, lee, cuenta y borra',
    '',
    '    }',
    '}'
  ]),
  casos: [{ salida: 'Líneas: 3\nÚltima: queso\nExiste: false' }],
  reglas: [{ re: /Files\.readAllLines\s*\(/, msg: 'Lee el fichero con Files.readAllLines(...).' }, { re: /Files\.write\s*\(/, msg: 'Escribe con Files.write(...).' }],
  solucion: L([
    'import java.io.IOException;',
    'import java.nio.file.*;',
    'import java.util.List;',
    '',
    'public class Main {',
    '    public static void main(String[] args) throws IOException {',
    '        List<String> pedido = List.of("pan", "leche", "queso");',
    '        Path ruta = Paths.get("pedido.txt");',
    '        Files.write(ruta, pedido);',
    '        List<String> leidas = Files.readAllLines(ruta);',
    '        System.out.println("Líneas: " + leidas.size());',
    '        System.out.println("Última: " + leidas.get(leidas.size() - 1));',
    '        Files.delete(ruta);',
    '        System.out.println("Existe: " + Files.exists(ruta));',
    '    }',
    '}'
  ])
});
