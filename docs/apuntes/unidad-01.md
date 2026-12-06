# Unidad 1 · Introducción a Java

## Datos de la unidad

**Contenidos básicos:** primeros pasos con Java, tipos de datos simples, operadores y entrada/salida por consola.

**Al terminar la unidad sabrás:**
- Escribir y ejecutar un programa sencillo en Java.
- Guardar datos en variables y constantes del tipo adecuado.
- Hacer cálculos con operadores y con la clase `Math`.
- Escribir en la consola y leer datos del teclado con `Scanner`.

## 1.1 Primeros pasos

Un **programa** es una secuencia de instrucciones que el ordenador ejecuta una detrás de otra. En Java todo programa empieza en el método `main`.

```java title="Main.java"
public class Main {
    public static void main(String[] args) {
        System.out.println("Hola, mundo");
    }
}
```

- `public class Main` declara la clase del programa. El fichero se llama igual que la clase: `Main.java`.
- `public static void main(String[] args)` es el punto de entrada: la ejecución empieza aquí.
- Cada **instrucción** acaba en `;` (punto y coma).
- Los bloques se delimitan con llaves `{ }`.

> [!IMPORTANTE] Java distingue mayúsculas de minúsculas
> `System` y `system` son cosas distintas. Un error típico: escribir `system.out.println`.

### El orden importa

Las instrucciones se ejecutan **de arriba abajo**, en el orden en que están escritas (programación secuencial). Si cambias el orden, cambia el resultado.

```java
System.out.println("Uno");
System.out.println("Dos");   // siempre sale después de «Uno»
```

@practica u1-01
@practica u1-02

## 1.2 Variables

Una **variable** es un espacio de memoria con un nombre donde se guarda un dato. Para usarla hay que **declararla** indicando su tipo y, normalmente, darle un valor inicial.

```java
int tomates = 3;          // declaración + inicialización
tomates = 5;              // asignación: cambia el valor
System.out.println("Hay " + tomates);
```

> [!NOTA] Reglas de estilo para los nombres
> Las variables y los métodos se escriben en **lowerCamelCase**: `totalPanes`, `precioFinal`. Los nombres deben explicar para qué sirve la variable.

@practica u1-03

## 1.3 Tipos de datos simples

| Tipo | Qué guarda | Ejemplo |
|---|---|---|
| `int` | números enteros | `int edad = 17;` |
| `double` | números con decimales | `double precio = 2.5;` |
| `boolean` | verdadero o falso | `boolean activo = true;` |
| `char` | un solo carácter | `char letra = 'A';` |
| `String` | un texto (es una clase) | `String nombre = "Ana";` |

- Los textos van entre **comillas dobles** `"..."` y los caracteres entre **comillas simples** `'a'`.
- Los decimales se escriben con **punto**: `2.5`, no `2,5`.

### Constantes

Un valor que no debe cambiar se declara con `final` y su nombre va en **MAYÚSCULAS**:

```java
final int PRECIO = 2;
// PRECIO = 3;   ← error: una constante no puede cambiar
```

### Casting

Un `double` no cabe en un `int` sin más: hay que hacer un **casting** (conversión explícita) y se pierden los decimales.

```java
double d = 5.7;
int n = (int) d;      // n vale 5: se quitan los decimales, NO se redondea
```

> [!CUIDADO] Casting y división
> `double d = 9 / 2;` guarda `4.0`, porque `9 / 2` son dos `int` y ya da `4`. Para obtener `4.5` hay que convertir antes: `(double) 9 / 2`.

@practica u1-04
@practica u1-05

## 1.4 Operadores

| Operador | Significado | Ejemplo | Resultado |
|---|---|---|---|
| `+` `-` `*` | suma, resta, producto | `3 * 4` | `12` |
| `/` | división | `17 / 5` | `3` (entera con `int`) |
| `%` | resto de la división | `17 % 5` | `2` |
| `++` `--` | sumar / restar 1 | `n++` | `n` vale uno más |
| `+=` `-=` | operar y asignar | `x += 3` | igual que `x = x + 3` |

- Con **dos `int`**, la división `/` es **entera**: se pierde la parte decimal.
- Si alguno de los dos operandos es `double`, la división es con decimales: `17 / 5.0` da `3.4`.
- Con `+` entre un texto y una variable se **concatena**: `"Total: " + total + " €"`.

### La clase Math

La clase `Math` trae operaciones matemáticas ya hechas:

| Método | Qué hace |
|---|---|
| `Math.sqrt(x)` | raíz cuadrada |
| `Math.pow(a, b)` | `a` elevado a `b` |
| `Math.abs(x)` | valor absoluto |
| `Math.max(a, b)` / `Math.min(a, b)` | el mayor / el menor |
| `Math.round(x)` | redondea al entero más cercano |

> [!NOTA] Math devuelve double
> `Math.sqrt` y `Math.pow` devuelven `double`; por eso el resultado sale con `.0` (por ejemplo `4.0`).

@practica u1-06

## 1.5 Entrada y salida por consola

### Salida: print y println

```java
System.out.println("Uno");   // escribe y salta de línea
System.out.print("Dos ");    // escribe y se queda en la misma línea
System.out.print("Tres");
```

Salida:
```
Uno
Dos Tres
```

@practica u1-07

### Entrada: Scanner

`Scanner` lee los datos que escribe el usuario por teclado. Hay que importarlo al principio del fichero.

```java title="Main.java"
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner teclado = new Scanner(System.in);
        int n = teclado.nextInt();         // lee un entero
        double d = teclado.nextDouble();   // lee un decimal
        System.out.println(n + d);
    }
}
```

| Método | Lee |
|---|---|
| `nextInt()` | un número entero |
| `nextDouble()` | un número decimal |
| `nextLine()` | una línea completa de texto |

> [!CONSEJO] Probar con varios datos
> Un programa tiene que funcionar para **cualquier** dato, no solo para el que pruebas. Pruébalo siempre con varios casos (también los extremos).

@practica u1-08
@practica u1-09

## Resumen de la unidad

- Todo empieza en `main`; cada instrucción acaba en `;` y se ejecutan en orden.
- Las variables guardan datos con un tipo; las constantes usan `final` y MAYÚSCULAS.
- Con dos `int`, `/` es división entera y `%` es el resto.
- El casting `(int)` quita decimales, no redondea.
- `println` salta de línea, `print` no; `Scanner` lee del teclado.
