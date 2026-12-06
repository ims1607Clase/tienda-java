# Unidad 8 · Bases de datos

## Datos de la unidad

**Contenidos básicos:** JDBC, uso de una base de datos desde Java, excepciones SQL, sentencias preparadas y patrón DAO.

## 8.1 JDBC

**JDBC** (*Java Database Connectivity*) es la API para hablar con una base de datos relacional desde Java. La conexión se pide con `DriverManager.getConnection(url)` y devuelve un objeto `Connection`, que hay que cerrar (*try-with-resources*). Todo puede lanzar `SQLException`.

La **URL** dice qué base de datos es: aquí `"jdbc:h2:mem:tienda"`, una base de datos en memoria.

@practica u8-01

## 8.2 Utilizando una BD desde Java

Con la conexión se crea un `Statement` y se lanzan sentencias SQL.

- Las que **modifican** (`CREATE`, `INSERT`, `UPDATE`, `DELETE`) se ejecutan con `executeUpdate("...")`, que devuelve cuántas filas ha cambiado.
- Las consultas `SELECT` se lanzan con `executeQuery("...")` y devuelven un `ResultSet`: una tabla de resultados con un cursor. `rs.next()` avanza a la siguiente fila (y dice si la hay).

```java
try (Connection con = DriverManager.getConnection("jdbc:h2:mem:tienda");
     Statement st = con.createStatement()) {
    st.executeUpdate("CREATE TABLE producto (id INT PRIMARY KEY, nombre VARCHAR(30), precio INT)");
    st.executeUpdate("INSERT INTO producto VALUES (1, 'Pan', 2)");
    ResultSet rs = st.executeQuery("SELECT * FROM producto");
    while (rs.next()) {
        System.out.println(rs.getString("nombre") + ": " + rs.getInt("precio"));
    }
}
```

Las columnas se leen por nombre o por posición (**empieza en 1**).

@practica u8-02
@practica u8-03

## 8.3 Manejando excepciones · Otras operaciones

Si el SQL lleva datos que vienen de fuera, **no se concatenan**: se usa un `PreparedStatement` con parámetros `?` que se rellenan con `setInt(1, ...)`, `setString(2, ...)`. Es más seguro (evita la **inyección SQL**) y más rápido.

Los errores de la base de datos lanzan `SQLException` (por ejemplo, repetir una clave primaria). Se capturan con `try / catch` y `e.getMessage()` cuenta qué pasó.

@practica u8-04

## 8.4 El patrón DAO

El patrón **DAO** (*Data Access Object*) separa el código que habla con la base de datos del resto del programa: una clase `ProductoDAO` tiene métodos como `insertar(Producto)` y `listar()`, y el programa principal solo trabaja con objetos (`Producto`), sin ver nada de SQL.

@practica u8-05

## Resumen de la unidad

- `Connection` → `Statement` → `executeUpdate` / `executeQuery` → `ResultSet`.
- `PreparedStatement` con `?` para datos externos.
- `SQLException` se captura con `try / catch`.
- DAO: una clase por tabla que esconde el SQL.
