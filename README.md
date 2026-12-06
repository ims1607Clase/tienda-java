# 🛒 Tienda Java

Juego de escritorio para aprender a programar en Java con la asignatura de **Programación (1º DAM)**.
Diriges una tienda... pero **no con el ratón: programando un robot en Java**. Los clientes hacen cola en la caja y
piden productos (tomate, pan, refresco, calabaza); tú escribes el código que hace que el robot los coja y se los entregue.
Cada nivel practica un apartado de los apuntes del profe
(<https://apuntesdamdaw.vercel.app/libros/programacion-1-dam-1-daw/>) y solo usa lo que se da en clase.
Cada nivel superado «desbloquea una tecnología» del lenguaje (variables, if, while, métodos…), como un árbol de tecnologías.

## Niveles

| Unidad | Estado | Contenido |
|---|---|---|
| 01 · Introducción a Java | ✅ 9 niveles | primeros pasos, variables, constantes, operadores, casting, Math, consola, Scanner |
| 02 · Estructuras de control | ✅ 14 niveles | if, else if, switch, while, for, do-while, bucles anidados, break, continue, métodos, try/catch |
| 03 · POO. Los objetos | ✅ 8 niveles | escribes tú la clase Robot, atributos y métodos, API (Math y String), clases propias, atributos que son objetos |
| 04 · POO. Clases | ✅ 7 niveles | clases, static, valor/referencia, constructores, interfaces, herencia, polimorfismo |
| 05 · Estructuras de almacenamiento | ✅ 8 niveles | arrays, matrices, Strings, regex, arrays de objetos, ArrayList/HashMap, Comparable, genéricos, enum |
| 06 · Entrada y salida | ✅ 6 niveles | consola, File, BufferedReader/Writer, Scanner(File), excepciones de ficheros, NIO2 |
| 07 · POO. Aspectos avanzados | ✅ 6 niveles | wrappers, excepciones (y propias), API estándar, lambdas y streams, Comparator |
| 08 · Bases de datos | ✅ 5 niveles | JDBC, executeUpdate/executeQuery, PreparedStatement, SQLException, patrón DAO (simulador SQL en memoria) |
| 09 · BD OO y NoSQL | 🔒 pendiente | el enlace de los apuntes todavía no tiene contenido |

Los mundos se van **desbloqueando** al terminar el anterior; hay estrellas por nivel, medallas por mundo y rangos
(de «Becario» a «Maestro de Java»). Las Unidades 4 a 8 son programas de varias clases que escriben por consola.
Las soluciones de las Unidades 1 a 7 se comprueban contra Java de verdad con `node test/java-real.js` (hace falta un JDK).

## Cómo instalarlo (para los alumnos)

**Opción A — la normal:** descarga `Tienda-Java-Instalador.exe` (de la sección *Releases* del repositorio), haz doble clic y ya está:
se instala con su acceso directo. **No hace falta instalar Java, Node ni nada más**: todo va dentro.

**Opción B — sin instalar:** descarga el zip `Tienda-Java-Windows.zip`, descomprímelo y abre `Tienda Java.exe`.

**Opción C — en el navegador:** abre `src/index.html` con doble clic.

Tu progreso y tu código se guardan automáticamente en tu ordenador.

## Para quien mantiene el proyecto

- Crear el instalador: sube la carpeta a GitHub y ejecuta *Actions → Crear instalador de Windows → Run workflow*
  (o sube una etiqueta `v1.0` y se publica sola en *Releases*).
- Probarlo en local: instala [Node.js](https://nodejs.org) y haz doble clic en `INICIAR-JUEGO.bat` (o `npm install` y `npm start`).

## Cómo está organizado

```
main.js                   ventana de escritorio (Electron)
src/index.html            la pantalla del juego
src/css/juego.css         estilos (los colores están al principio)
src/js/interprete-java.js intérprete de Java (ejecuta el código del alumno)
src/js/mundo.js           la tienda, el robot, los clientes y sus órdenes (mover, coger, entregar...)
src/js/evaluador.js       comprueba si un nivel está superado
src/js/juego.js           dibuja la tienda, el editor y la animación
src/js/niveles/           UN ARCHIVO POR UNIDAD con sus niveles  ← aquí se edita el contenido
test/verificar.js         comprueba que todos los niveles se pueden superar
```

Para cambiar o añadir niveles lee **`docs/GUIA-NIVELES.md`**. Después de tocar algo ejecuta `node test/verificar.js`.

## Hecho con IA

Este juego lo ha desarrollado Claude (IA de Anthropic) a petición de un alumno. Es un juego original, inspirado en la idea de
«programar un robot para llevar un negocio», con el contenido de los apuntes. Los niveles deben revisarse contra los apuntes;
si algo no coincide con lo que se explica en clase, se corrige en `src/js/niveles/`.

## Menús, logros y taller

- Menú principal (Jugar ahora/Continuar, Elegir nivel, Logros, Taller, Ajustes, Estadísticas, Créditos) y menú de pausa (Esc o botón ⏸ en el juego).
- Música de fondo y efectos sintetizados (volúmenes en Ajustes), tamaño del código y velocidad por defecto.
- Monedas por nivel (10 + 10 por estrella, solo la primera vez o al mejorar estrellas), 27 logros con aviso en pantalla y el Taller del robot (colores, sombreros y luces).
- Todo en `src/js/extras.js`; el robot 3D está en `src/js/escena.js`.
