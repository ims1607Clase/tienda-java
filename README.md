# ⚔ Java Quest: El Reino del Código

Aventura RPG de escritorio (Windows) para **aprender Java y mejorar la lógica de programación**, siguiendo los apuntes de
Programación de 1º DAM (<https://apuntesdamdaw.vercel.app/libros/programacion-1-dam-1-daw/>) y usando solo lo que se da en clase.

Exploras Villa Main y 8 regiones (una por unidad del curso). En cada región los aldeanos te piden ayuda; cada misión tiene tres pasos:

1. **Lección** con la teoría (con los términos del profe).
2. **Práctica rápida**: predecir qué imprime un programa, rellenar huecos, ordenar líneas o arreglar un error.
3. **Reto de código**: escribes Java de verdad y un intérprete propio lo ejecuta y lo comprueba.

Al final de cada región hay un **jefe (un Bug)**: preguntas rápidas (cada fallo cuesta un corazón) y un último reto de código.
Ganas XP, monedas, estrellas y logros; el **Grimorio** de la biblioteca guarda las lecciones para repasar; el sastre cambia tu aspecto.

## Menú de inicio

- **📚 Apuntes para repasar:** toda la teoría por unidad, abierta desde el principio.
- **🧭 Prácticas guiadas:** lección → ejercicios → código con pistas, de cualquier tema.
- **🧠 Entrenamiento:** misión diaria con racha, repaso espaciado (vuelve lo que fallas), modo examen (10 preguntas, 15 min, nota), retos de lógica sin código, depurador paso a paso y panel de progreso.
- Los errores de compilación y las excepciones llevan una explicación en lenguaje sencillo.

## Regiones

| # | Región | Unidad | Misiones |
|---|---|---|---|
| 1 | Valle del Hola Mundo | Introducción a Java | 9 |
| 2 | Bosque de las Decisiones | Estructuras de control | 14 |
| 3 | Ciudad de los Objetos | POO: clases y objetos | 8 |
| 4 | Torre de las Clases | Clases, constructores, herencia, interfaces | 7 |
| 5 | Almacén de las Cuevas | Arrays, Strings, listas, mapas | 8 |
| 6 | Río de los Ficheros | Ficheros | 6 |
| 7 | Montañas de la Herencia | POO avanzada, excepciones, API | 6 |
| 8 | Fortaleza de los Datos | JDBC | 5 |

## Controles

WASD o flechas para moverte (Shift corre) · **E** o Espacio para hablar · Esc para el menú.

## Instalador de Windows

En GitHub: pestaña **Actions → Crear instalador de Windows → Run workflow**. Al terminar (3-5 min), descarga
`Java-Quest-Instalador.exe` desde *Artifacts*. También se puede probar con `INICIAR-JUEGO.bat` (necesita Node.js).

## Para desarrolladores

- `npm run verificar`: comprueba que la solución de cada nivel lo supera y que el código inicial no.
- `node test/java-real.js [prefijo]`: compara el intérprete con `javac`/`java` reales (necesita JDK).
- `node tools/generar-retos.js`: regenera `src/js/rpg/retos-generados.js` (ejercicios de predecir, huecos, ordenar y arreglar generados a partir de las soluciones y comprobados con el intérprete).
- Estructura: `src/js/interprete-java.js` (intérprete), `src/js/niveles/` (niveles), `src/js/rpg/` (sprites, mapas, motor, retos, interfaz). Guía para escribir niveles en `docs/GUIA-NIVELES.md`.

## Actualizaciones automáticas

Cada vez que se sube un cambio a `main`, GitHub Actions crea el instalador y lo publica como una versión nueva en **Releases** (1.0.N).
El juego instalado busca versiones nuevas al abrirse y luego cada hora; si hay versión nueva, la Maestra Main te avisa dentro del juego, abajo a la derecha, las descarga solo y pregunta si reiniciar; si dices «Más tarde», se instala al cerrar.
Para los compañeros: el instalador está en la pestaña **Releases** (la última versión). Solo hay que instalarlo una vez.

## Apuntes

Los apuntes están en `docs/apuntes/unidad-XX.md`. Tras editarlos: `node tools/generar-apuntes.js` (los mete en el juego).

## Extras

Mercader (tienda), clasificación por tarjetas, exportar/importar partida (Ajustes), mando, F11 pantalla completa, novedades al actualizar y examen final.
Editor de código: escribe `sout`, `fori`, `for`, `if`, `while`, `main` o `sc` y pulsa **Tab** para expandir.
