# Unidad 5 · Estructuras de almacenamiento

## Datos de la unidad

**Contenidos básicos:** arrays unidimensionales y bidimensionales, cadenas, expresiones regulares, arrays de objetos, colecciones, comparación de objetos, genéricos y enumerados.

## 5.1 Arrays unidimensionales (vectores)

Un **array** guarda varios valores **del mismo tipo**. Se accede por posición (**índice**) empezando en **0**. El tamaño es `length` (sin paréntesis).

```java
int[] precios = {2, 5, 3};
System.out.println(precios[0]);          // 2
for (int i = 0; i < precios.length; i++) {
    System.out.println(precios[i]);
}
```

> [!CUIDADO] Salirse del array
> El último índice es `length - 1`. Usar otro lanza `ArrayIndexOutOfBoundsException`.

@practica u5-01

## 5.2 Arrays bidimensionales (matrices)

Una **matriz** es un array de arrays: `int[][] ventas = new int[3][2];` tiene 3 filas y 2 columnas. Se accede con dos índices, `ventas[fila][columna]`, y se recorre con dos bucles anidados.

@practica u5-02

## 5.3 Cadenas o strings

Un `String` es **inmutable** y tiene métodos útiles:

| Método | Qué hace |
|---|---|
| `length()` | número de caracteres |
| `charAt(i)` | el carácter de la posición `i` |
| `substring(a, b)` | trozo desde `a` hasta `b - 1` |
| `toUpperCase()` | en mayúsculas |
| `indexOf(...)` | posición donde aparece |
| `replace(a, b)` | sustituye |
| `split(",")` | corta el texto y devuelve un array de `String` |

@practica u5-03

## 5.4 Expresiones regulares

Una **expresión regular** describe un patrón de texto. `texto.matches("...")` dice si **todo** el texto lo cumple.

| Pieza | Significa |
|---|---|
| `[A-Z]` | una letra mayúscula |
| `\\d` | un dígito (en Java se escribe con doble barra) |
| `{2}` | repetir 2 veces |
| `+` | una o más veces |

@practica u5-04

## 5.5 Arrays de objetos

`Producto[] almacen = new Producto[3];` crea 3 huecos **vacíos** (`null`). Hay que crear cada objeto: `almacen[0] = new Producto("Pan", 2);`.

> [!CUIDADO] NullPointerException
> Usar un hueco sin crear lanza `NullPointerException`.

@practica u5-05

## 5.6 Colecciones

Un array tiene tamaño fijo. Una **lista** (`ArrayList<String>`) crece y encoge: `add`, `get(i)`, `remove`, `size()`, `contains`. Un **mapa** (`HashMap<String, Integer>`) guarda parejas clave-valor: `put`, `get`, `containsKey`.

El tipo entre `< >` es un **tipo genérico**. Para tipos primitivos se usa su clase: `Integer`, `Double`…

@practica u5-06

## 5.7 Comparar objetos

- `==` compara **referencias** (si es el mismo objeto).
- Para comparar el contenido se sobreescribe `equals`.
- Para ordenar se implementa `Comparable<T>` con `compareTo`, que devuelve un número negativo, 0 o positivo. Después sirve `Collections.sort(lista)`.

@practica u5-07

## 5.8 Genéricos y enumerados

- Una clase **genérica** usa un tipo como parámetro: `class Caja<T>`; `T` vale lo que se ponga al crearla: `Caja<String>`.
- Un **enumerado** es un conjunto fijo de constantes: `enum Seccion { FRUTA, LACTEOS }`. Tiene `values()`, `ordinal()` y se usa en un `switch`.

@practica u5-08

## Resumen de la unidad

- Array: tamaño fijo, índices desde 0, `length`.
- Lista y mapa: tamaño variable (`ArrayList`, `HashMap`).
- `String` con `equals`, no con `==`.
- Ordenar objetos: `Comparable` + `compareTo`.
