# Unidad 6 · Entrada y salida de información

## Datos de la unidad

**Contenidos básicos:** entrada y salida estándar, ficheros (`File`), acceso secuencial, flujos, excepciones de E/S y NIO2.

## 6.1 Entrada y salida estándar

Un programa recibe datos por la **entrada estándar** (`System.in`) y los escribe en la **salida estándar** (`System.out`); los errores van por `System.err`.

Con `Scanner`, `hasNextInt()` y `hasNextLine()` dicen si todavía queda algo por leer.

@practica u6-01

## 6.2 Conceptos básicos sobre ficheros

Un **fichero** guarda información en un dispositivo y tiene un **nombre** y una **ruta**. La clase `File` representa esa ruta (aunque el fichero no exista):

| Método | Devuelve |
|---|---|
| `exists()` | si existe |
| `getName()` | el nombre |
| `length()` | tamaño en bytes |
| `isFile()` / `isDirectory()` | si es fichero / carpeta |
| `delete()` | lo borra |

@practica u6-02

## 6.3 Procesamiento de ficheros secuenciales

Un fichero **secuencial** se escribe y se lee de principio a fin.

- Se escribe con `BufferedWriter` (`write` y `newLine`).
- Se lee con `BufferedReader` (`readLine()` devuelve `null` al llegar al final).
- Los flujos hay que **cerrarlos**: `try (BufferedWriter w = ...) { ... }` los cierra solos (*try-with-resources*).

```java
try (BufferedWriter w = new BufferedWriter(new FileWriter("ticket.txt"))) {
    w.write("Total: 12");
    w.newLine();
} catch (IOException e) {
    System.out.println("Error: " + e.getMessage());
}
```

> [!NOTA] Añadir al final
> `new FileWriter("f.txt")` **borra** lo que hubiese. Con `new FileWriter("f.txt", true)` se **añade** al final. Un `Scanner` también lee ficheros: `new Scanner(new File("f.txt"))`.

@practica u6-03
@practica u6-04

## 6.4 Excepciones de entrada/salida

Abrir un fichero que no existe lanza `FileNotFoundException` (una `IOException`). Son excepciones **comprobadas**: hay que capturarlas con `try / catch` o declararlas con `throws`. `getMessage()` dice qué ha pasado.

@practica u6-05

## 6.5 NIO2

El paquete `java.nio.file` lo hace más corto: `Path ruta = Paths.get("datos.txt");` y la clase `Files`: `Files.write(ruta, lista)`, `Files.readAllLines(ruta)`, `Files.exists(ruta)`, `Files.delete(ruta)`.

@practica u6-06

## Resumen de la unidad

- Entrada `System.in`, salida `System.out`, errores `System.err`.
- `File` representa una ruta; `BufferedReader`/`BufferedWriter` leen y escriben texto.
- Cierra los flujos con *try-with-resources* y captura `IOException`.
- NIO2: `Paths.get` y `Files`.
