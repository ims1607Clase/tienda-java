# Unidad 7 · POO: aspectos avanzados

## Datos de la unidad

**Contenidos básicos:** wrappers, excepciones, API estándar, lambdas, `Comparable` frente a `Comparator`.

## 7.1 Wrappers

Cada tipo primitivo tiene una clase **wrapper**:

| Primitivo | Wrapper |
|---|---|
| `int` | `Integer` |
| `double` | `Double` |
| `char` | `Character` |
| `boolean` | `Boolean` |

Java convierte solo entre uno y otro (*autoboxing* y *unboxing*) y las colecciones solo admiten objetos: `ArrayList<Integer>`. Útiles: `Integer.parseInt("12")`, `Integer.MAX_VALUE`, `Integer.compare(a, b)`. Dos wrappers se comparan con `equals`, no con `==`.

@practica u7-01

## 7.2 Excepciones

Se captura con `try { ... } catch (TipoExcepcion e) { ... } finally { ... }`; el bloque `finally` se ejecuta **siempre**. Puede haber varios `catch` (de lo más concreto a lo más general) o uno con varias: `catch (A | B e)`.

Con `throw new ...` se lanza una excepción y con `throws` en la cabecera se avisa de que un método puede lanzarla. Se pueden crear **excepciones propias** heredando de `Exception` y llamando a `super(mensaje)`.

@practica u7-02
@practica u7-03

## 7.3 La API estándar de Java

- `StringBuilder` construye textos que cambian sin crear un `String` nuevo cada vez: `append`, `insert`, `reverse`, `toString()`.
- `Random` genera números aleatorios; con una semilla (`new Random(7)`) siempre salen los mismos.
- `Objects.equals(a, b)` compara sin fallar con `null`.

@practica u7-04

## 7.4 Expresiones lambda

Una **lambda** es una función sin nombre: `(a, b) -> a + b`. Sirve donde se espera una **interfaz funcional** (con un solo método abstracto).

```java
lista.forEach(x -> System.out.println(x));
lista.removeIf(x -> x < 5);
```

Los **streams** encadenan operaciones sobre una colección: `lista.stream().filter(...).map(...).collect(...)`. Una **referencia a método** es una lambda más corta: `System.out::println`.

@practica u7-05

## 7.5 Comparable vs Comparator

- `Comparable` define el **orden natural** de la clase (un solo `compareTo` dentro de ella).
- `Comparator` es un criterio **externo** y puedes tener muchos: `Comparator.comparing(Producto::getNombre)` o una lambda `(a, b) -> b.precio - a.precio`.

Se usa con `lista.sort(comparador)` y se encadena con `.thenComparing(...)` y `.reversed()`.

@practica u7-06

## Resumen de la unidad

- Wrappers: `Integer`, `Double`…; `equals` para compararlos.
- `finally` se ejecuta siempre; `throw` lanza y `throws` avisa.
- Lambda `(a, b) -> ...`; stream = filtrar, transformar, recoger.
- `Comparable` = orden natural; `Comparator` = criterios externos.
