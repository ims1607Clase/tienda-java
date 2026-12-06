# Unidad 2 · Estructuras de control y calidad del software

## Datos de la unidad

**Contenidos básicos:** programación estructurada (secuencial, selectiva y repetitiva), instrucciones de salto, métodos, excepciones, pruebas y depuración.

**Al terminar la unidad sabrás:**
- Tomar decisiones con `if`, `else if` y `switch`.
- Repetir instrucciones con `while`, `for` y `do-while`.
- Alterar un bucle con `break` y `continue`.
- Agrupar código en métodos y controlar errores con `try / catch`.
- Probar y depurar un programa.

## 2.1 Programación estructurada

Todo programa se puede construir combinando solo tres estructuras:

1. **Secuencial:** las instrucciones se ejecutan una detrás de otra.
2. **Selectiva:** se elige un camino según una condición (`if`, `switch`).
3. **Repetitiva:** se repite un bloque (`while`, `for`, `do-while`).

Una **condición** es una expresión de tipo `boolean`: vale `true` o `false`. Se construye con operadores de comparación y lógicos.

| Operador | Significado |
|---|---|
| `==` `!=` | igual, distinto |
| `<` `<=` `>` `>=` | menor, menor o igual, mayor, mayor o igual |
| `&&` | **Y** lógico: deben cumplirse las dos |
| `\|\|` | **O** lógico: basta con que se cumpla una |
| `!` | **NO** lógico: invierte el valor |

> [!CUIDADO] `=` no es `==`
> `=` **asigna** un valor; `==` **compara**. Dentro de un `if` casi siempre quieres `==`.

## 2.2 Estructura selectiva

### if

Ejecuta un bloque solo si la condición es verdadera. Si es falsa, se salta y el programa sigue por debajo.

```java
if (edad >= 18) {
    System.out.println("Mayor de edad");
}
```

### if / else

`else` es el camino contrario: se ejecuta cuando la condición es falsa. **Siempre se ejecuta uno de los dos bloques, nunca los dos.**

```java
if (oro >= 10) {
    System.out.println("Comprado");
} else {
    System.out.println("Te falta oro");
}
```

### else if

Para elegir entre más de dos caminos se encadenan condiciones. Se ejecuta **solo el primer bloque** cuya condición sea verdadera; el `else` final recoge todo lo demás.

```java
if (nota >= 9) {
    System.out.println("Sobresaliente");
} else if (nota >= 7) {
    System.out.println("Notable");
} else if (nota >= 5) {
    System.out.println("Aprobado");
} else {
    System.out.println("Suspenso");
}
```

> [!CONSEJO] Cuidado con el orden
> Las condiciones se miran de arriba abajo. Si pones primero `nota >= 5`, un 9 se quedaría ahí. Ordena de la más restrictiva a la más general.

@practica u2-01
@practica u2-02
@practica u2-03

### switch

`switch` compara una variable con varios valores. Cada `case` acaba en `break`; `default` recoge cualquier otro valor.

```java
switch (opcion) {
    case 1:
        System.out.println("Uno");
        break;
    case 2:
        System.out.println("Dos");
        break;
    default:
        System.out.println("Otra opción");
}
```

> [!CUIDADO] Sin break, el switch «cae»
> Si falta el `break`, se siguen ejecutando los `case` de debajo hasta encontrar uno. Con `opcion = 1` y sin `break`, saldría «Uno» y también «Dos».

@practica u2-04

## 2.3 Estructura repetitiva

### while

`while (condición) { ... }` repite el bloque **mientras** la condición sea verdadera. Si es falsa desde el principio, no se ejecuta ni una vez.

```java
int i = 1;
while (i <= 3) {
    System.out.println(i);
    i++;
}
```

> [!CUIDADO] Bucle infinito
> Dentro del bucle algo tiene que cambiar para que la condición acabe siendo falsa. Si olvidas `i++`, el programa no termina.

### for

Se usa cuando sabes **cuántas veces** repetir. Tiene tres partes: inicio, condición y paso.

```java
for (int i = 0; i < 3; i++) {
    System.out.println("Vuelta " + i);
}
```

Este bucle se repite 3 veces: `i` vale 0, 1 y 2. Cuando vale 3, la condición `i < 3` es falsa.

### do-while

Ejecuta el bloque **primero** y comprueba la condición **después**: se ejecuta siempre al menos una vez. Es perfecto para pedir un dato hasta que sea correcto.

```java
int n;
do {
    System.out.println("Escribe un número positivo:");
    n = teclado.nextInt();
} while (n <= 0);
```

### Bucles anidados

Un bucle puede ir dentro de otro. El de dentro se repite **entero** por cada vuelta del de fuera.

```java
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 2; j++) {
        System.out.println(i + "," + j);   // se ejecuta 3 x 2 = 6 veces
    }
}
```

> [!EJEMPLO] Patrones habituales
> **Contador:** `cont++` cada vez que ocurre algo. **Acumulador:** `suma += valor` para ir sumando. **Búsqueda:** recorrer y parar con `break` al encontrar lo buscado.

@practica u2-05
@practica u2-06
@practica u2-07
@practica u2-08

## 2.4 Instrucciones de salto

- **`break`** sale de golpe del bucle (o del `switch`) en el que está. Sirve para dejar de buscar en cuanto encuentras lo que querías.
- **`continue`** se salta el resto de la vuelta actual y pasa a la siguiente. A diferencia de `break`, el bucle no termina.

```java
for (int i = 1; i <= 5; i++) {
    if (i == 3) {
        continue;       // no escribe el 3
    }
    System.out.println(i);
}
// Salida: 1 2 4 5
```

@practica u2-09
@practica u2-10

## 2.5 Métodos

Un **método** agrupa instrucciones con un nombre para reutilizarlas. Se escribe dentro de la clase, fuera de `main`.

```java
public static void saludar() {
    System.out.println("¡Hola!");
}

public static void main(String[] args) {
    saludar();      // llamada al método
    saludar();
}
```

Un método puede recibir datos (**parámetros**) y **devolver** un valor con `return`. En vez de `void`, lleva el tipo que devuelve:

```java
public static int sumar(int a, int b) {
    return a + b;
}
// int r = sumar(2, 3);   → r vale 5
```

> [!NOTA] Estilo
> Los métodos van en lowerCamelCase y su nombre es un verbo: `sumar`, `calcularTotal`.

@practica u2-11
@practica u2-12

## 2.6 Excepciones

Una **excepción** es un error que se produce al ejecutar el programa. Si no se trata, el programa se para. Con `try / catch` se captura y el programa sigue.

```java
try {
    int r = 10 / 0;                 // lanza ArithmeticException
    System.out.println(r);
} catch (ArithmeticException e) {
    System.out.println("No se puede dividir entre 0");
}
```

| Excepción | Cuándo ocurre |
|---|---|
| `ArithmeticException` | dividir un entero entre 0 |
| `ArrayIndexOutOfBoundsException` | usar un índice fuera del array |
| `InputMismatchException` | `Scanner` esperaba un número y leyó otra cosa |
| `NumberFormatException` | convertir a número un texto que no lo es |

@practica u2-13

## 2.7 Pruebas y depuración

- **Pruebas:** ejecutar el programa con distintos datos para comprobar que da el resultado esperado. Prueba siempre los **casos normales** y los **casos límite** (el menor, el mayor, el cero…).
- **Depuración:** buscar y corregir errores paso a paso. Un **depurador** ejecuta el programa instrucción a instrucción y deja ver cómo cambian las variables.

> [!CONSEJO] Usa el Depurador del juego
> En el menú **🧠 Entrenamiento → 🐞 Depurador** puedes ver un programa ejecutarse línea a línea, igual que en NetBeans.

### Tipos de errores

| Tipo | Cuándo se detecta | Ejemplo |
|---|---|---|
| De **sintaxis** | al compilar | falta un `;` |
| De **ejecución** | al ejecutar | dividir entre 0 |
| De **lógica** | el programa funciona pero da un resultado incorrecto | usar `>` en vez de `>=` |

## 2.8 Reglas de estilo y buenas prácticas

- Un nombre significativo para cada variable, método y clase.
- Indenta (sangra) el código dentro de cada bloque `{ }`.
- Una instrucción por línea y llaves siempre, aunque el bloque tenga una sola instrucción.
- Evita repetir código: si lo repites, hazlo un método.

@practica u2-14

## Resumen de la unidad

- Estructuras: secuencial, selectiva (`if`, `switch`) y repetitiva (`while`, `for`, `do-while`).
- `if` elige un camino; `else if` solo ejecuta el primer bloque verdadero.
- `while` comprueba antes, `do-while` después, `for` cuando sabes cuántas veces.
- `break` sale del bucle; `continue` salta una vuelta.
- Un método agrupa código y puede devolver un valor con `return`.
- `try / catch` captura excepciones y evita que el programa se pare.
