# Unidad 4 · POO: clases

## Datos de la unidad

**Contenidos básicos:** miembros de clase y de instancia, paso por valor o por referencia, constructores, clases abstractas y finales, interfaces, herencia, polimorfismo.

## 4.1 Las clases en OOP

Una clase dice qué **atributos** tienen sus objetos (su estado) y qué **métodos** pueden ejecutar (su comportamiento). Cada objeto tiene sus propios valores.

```java
Producto p = new Producto();
p.nombre = "Pan";
```

@practica u4-01

## 4.2 Miembros de clase o de instancia

Los atributos normales son de **instancia**: cada objeto tiene el suyo. Si un atributo se declara `static` es **de clase**: es uno solo, **compartido** por todos los objetos, y se usa con el nombre de la clase.

```java
class Producto {
    static int total = 0;      // de clase: uno para todos
    String nombre;             // de instancia: uno por objeto
}
// Producto.total
```

@practica u4-02

## 4.3 Paso por valor o por referencia

| Tipo | Cómo se pasa | Qué pasa |
|---|---|---|
| Primitivos (`int`, `double`…) | **por valor** | el método recibe una copia: el original no cambia |
| Objetos | **por referencia** | el método recibe la dirección: si cambia los atributos, cambia el objeto original |

@practica u4-03

## 4.4 Constructores

Un **constructor** se llama igual que la clase, no devuelve nada y se ejecuta al hacer `new`.

- Puede haber varios con distintos parámetros (**sobrecarga**).
- `this(...)` hace que un constructor llame a otro.
- `this.nombre` distingue el atributo del parámetro.

@practica u4-04

## 4.5 Elementos abstractos y finales · Interfaces

- Un método **abstracto** solo tiene la cabecera: lo escriben las clases hijas. Una clase con métodos abstractos es `abstract` y **no se puede instanciar**.
- Una **interfaz** es un contrato: dice qué métodos hay que tener y las clases lo cumplen con `implements`.
- `final` impide cambiar una constante o heredar de una clase.

@practica u4-05

## 4.6 Herencia

Con `extends` una clase **hereda** los atributos y métodos de su **superclase**.

- La hija puede **sobreescribir** un método (`@Override`).
- Con `super.metodo()` llama a la versión de la superclase.
- En el constructor se usa `super(...)` para construir la parte heredada.

```java
class Fruta extends Producto {
    @Override
    String describir() {
        return super.describir() + " (fruta)";
    }
}
```

@practica u4-06

## 4.7 Polimorfismo

Una variable de la superclase puede guardar un objeto de cualquier hija (**declaración genérica**): `Producto p = new Fruta(...);`. Al llamar a un método se ejecuta la versión del **objeto real**: eso es el **polimorfismo**.

@practica u4-07

## Resumen de la unidad

- `static` = de clase (compartido); sin `static` = de instancia.
- Primitivos por valor; objetos por referencia.
- `abstract` no se instancia; `interface` + `implements` es un contrato; `extends` + `super` para heredar.
- Polimorfismo: manda el objeto real, no el tipo de la variable.
