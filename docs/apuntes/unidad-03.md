# Unidad 3 · POO: los objetos

## Datos de la unidad

**Contenidos básicos:** introducción a la programación orientada a objetos (POO), clases y objetos, atributos y métodos, ejemplos de la API (`String`, `Math`) y atributos que son objetos.

**Al terminar la unidad sabrás:**
- Explicar qué es una clase y qué es un objeto.
- Declarar una clase con atributos, constructor y métodos, y crear objetos con `new`.
- Usar las clases `String` y `Math` de la API de Java.
- Construir una clase a partir de otras.

## 3.1 Entendiendo la POO

En la **programación orientada a objetos (POO)** un programa es un conjunto de **objetos** que colaboran. Cada objeto tiene:

- **Estado:** sus datos, guardados en **atributos**.
- **Comportamiento:** lo que sabe hacer, escrito en **métodos**.

La **clase** es el **molde** de los objetos: dice qué atributos y qué métodos tendrán. Un **objeto** es un ejemplar concreto de esa clase (se dice *instancia*).

| Clase (molde) | Objetos (ejemplares) |
|---|---|
| `Heroe` | un héroe con 20 de vida, otro con 5… |
| `Coche` | un Seat de 90 caballos, un BMW de 190… |

```java
Heroe h = new Heroe();     // new crea el objeto
h.presentarse();           // se llama a un método con un punto
```

> [!NOTA] Cada objeto tiene sus propios valores
> Dos objetos de la misma clase comparten los métodos, pero cada uno guarda **sus** valores de los atributos.

### Atributos y métodos con parámetros

El estado cambia cuando el objeto ejecuta sus métodos. Para conocer un atributo se escribe un método que lo devuelva (**getter**).

```java
class Heroe {
    int vida = 20;

    void recibirDanio(int danio) {      // método con parámetro
        vida = vida - danio;
    }

    int getVida() {                     // getter
        return vida;
    }
}
```

@practica u3-01
@practica u3-02

## 3.2 Ejemplos de la API: String y Math

La **API** de Java es el conjunto de clases ya hechas que puedes usar.

### La clase String

Cada texto es un **objeto** `String` y tiene métodos:

| Método | Qué hace | Ejemplo |
|---|---|---|
| `length()` | número de caracteres | `"Hola".length()` → `4` |
| `toUpperCase()` | en mayúsculas | `"hola".toUpperCase()` → `"HOLA"` |
| `equals(otro)` | compara el contenido | `nombre.equals("Lucía")` |

> [!CUIDADO] Los textos no se comparan con ==
> Para saber si dos `String` son iguales se usa `equals`. Con `==` se comparan las referencias, no el contenido.

### La clase Math

`Math.round(x)` redondea un decimal al entero más cercano. Los métodos de `Math` son de la clase: se llaman con `Math.`, sin crear ningún objeto.

@practica u3-03
@practica u3-04
@practica u3-05

## 3.3 Declaración de clases e instanciación

```java
class Coche {
    String marca;
    int caballos;

    Coche(String marca, int caballos) {    // constructor
        this.marca = marca;
        this.caballos = caballos;
    }

    int getCaballos() {
        return caballos;
    }
}
```

- El **constructor** se llama como la clase, no devuelve nada y da valor a los atributos al crear el objeto.
- `this.marca` es el atributo del objeto; `marca` a secas es el parámetro.
- Se crea un objeto con `new`: `Coche c = new Coche("Seat", 90);`

> [!NOTA] Estilo
> Las clases se escriben en **UpperCamelCase** (`Coche`, `ProductoCongelado`); los atributos y métodos en lowerCamelCase.

@practica u3-06

## 3.4 Atributos que son objetos

Un atributo puede ser un objeto de otra clase. Así una clase se construye a partir de otras: un `Coche` puede tener un atributo `Motor motor;` y usar sus métodos: `motor.getPotencia()`.

@practica u3-07
@practica u3-08

## Resumen de la unidad

- Clase = molde; objeto = ejemplar creado con `new`.
- Estado en atributos, comportamiento en métodos; el getter devuelve un atributo.
- El constructor da los valores iniciales; `this` distingue atributo y parámetro.
- Los `String` se comparan con `equals`.
