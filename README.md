<div align="center">

# ⚔️ Reino del Código

### Aprende Java jugando: una aventura RPG para Windows

[![Descargar para Windows](https://img.shields.io/badge/⬇_Descargar_para_Windows-ffd43b?style=for-the-badge&labelColor=5a3ec8)](https://github.com/ims1607Clase/tienda-java/releases/latest/download/Java-Quest-Instalador.exe)
[![Última versión](https://img.shields.io/github/v/release/ims1607Clase/tienda-java?style=for-the-badge&label=versión&color=51cf66)](https://github.com/ims1607Clase/tienda-java/releases/latest)
[![Descargas](https://img.shields.io/github/downloads/ims1607Clase/tienda-java/total?style=for-the-badge&color=4263eb)](https://github.com/ims1607Clase/tienda-java/releases)

<img src="docs/img/titulo.png" alt="Pantalla de inicio de Reino del Código" width="720">

</div>

---

## 🎮 ¿Qué es?

Un juego pensado para **practicar Programación (Java) de 1º DAM/DAW**, siguiendo los apuntes del curso
y usando solo lo que se da en clase. Exploras **Villa Main** y **8 regiones** (una por unidad). Los aldeanos te piden ayuda y cada misión tiene tres pasos:

| 1️⃣ Lección | 2️⃣ Práctica rápida | 3️⃣ Reto de código |
|---|---|---|
| La teoría, con los términos del profe. | Predecir qué imprime, rellenar huecos, ordenar líneas o arreglar errores. | Escribes Java de verdad y un intérprete propio lo ejecuta y lo comprueba. |

Al final de cada región te espera un **jefe (un Bug)**. Ganas XP, monedas, estrellas y logros, compras en el mercader y personalizas tu personaje.

<div align="center">
<img src="docs/img/valle.png" alt="Valle del Hola Mundo" width="49%">
<img src="docs/img/bosque.png" alt="Bosque de las Decisiones" width="49%">
</div>

## ⬇️ Instalación (1 minuto)

1. Pulsa el botón amarillo de arriba, o ve a **[Releases](https://github.com/ims1607Clase/tienda-java/releases/latest)** y baja `Java-Quest-Instalador.exe` de *Assets*.
2. Ábrelo e instálalo. Se crea un acceso directo en el escritorio.
3. **Se actualiza solo**: cuando haya versión nueva, la Maestra Main te avisará dentro del juego.

> **¿Windows dice "Windows protegió su PC"?** Es normal: el instalador no está firmado con un certificado de pago.
> Pulsa **Más información → Ejecutar de todas formas**. Solo hace falta la primera vez.
> El código es abierto y se compila automáticamente en GitHub Actions: puedes revisarlo aquí mismo.

## ✨ Qué incluye

- 📚 **Apuntes** de las 8 unidades, con buscador y código coloreado.
- 🧠 **Entrenamiento:** misión diaria con racha, repaso de lo que fallas, modo examen, retos de lógica y depurador paso a paso.
- 🧩 **Ejercicios que cambian:** muchas variantes que no se repiten hasta verlas todas, con explicación tras cada respuesta.
- ⌨️ **Editor de código** con colores, números de línea y atajos (escribe `sout`, `fori`, `if`… y pulsa Tab).
- 🏅 **Clasificación** entre compañeros con tarjetas selladas (no se pueden editar) y copia de seguridad de la partida.
- 🎵 **Ajustes** de volumen, música a elegir, velocidad del texto y pantalla completa.
- 🎮 Teclado o mando · 💾 guardado automático · 🔔 avisos de actualización.

<div align="center">
<img src="docs/img/pausa.png" alt="Menú de pausa" width="60%">
</div>

## 🗺️ Regiones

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

## 🕹️ Controles

**WASD** o flechas para moverte (Shift corre) · **E** o Espacio para hablar · **Esc** para el menú · **F11** pantalla completa.

---

## 🛠️ Para desarrolladores

- `npm run verificar`: comprueba que la solución de cada nivel lo supera y que el código inicial no.
- `node test/java-real.js [prefijo]`: compara el intérprete con `javac`/`java` reales (necesita JDK).
- `node tools/generar-retos.js`: regenera `src/js/rpg/retos-generados.js` (ejercicios de predecir, huecos, ordenar y arreglar generados a partir de las soluciones y comprobados con el intérprete).
- Estructura: `src/js/interprete-java.js` (intérprete), `src/js/niveles/` (niveles), `src/js/rpg/` (sprites, mapas, motor, retos, interfaz). Guía para escribir niveles en `docs/GUIA-NIVELES.md`.

### Actualizaciones automáticas

Cada cambio en `main` hace que GitHub Actions cree el instalador y lo publique en **Releases** (1.0.N). El juego instalado busca versiones nuevas al abrirse y cada hora, y avisa dentro del juego.

### Apuntes

Están en `docs/apuntes/unidad-XX.md`. Tras editarlos: `node tools/generar-apuntes.js`.

### Página web de descarga

La carpeta `web/` es una página sencilla con el botón de descarga y la versión jugable en el navegador (`/jugar`). Se publica en Vercel importando este repositorio: `vercel.json` ya indica cómo construirla.

## Ranking online (opcional)

La función `api/ranking.js` guarda el ranking en Upstash Redis. Para activarlo, crea una base de datos en Upstash y añade en Vercel (Settings → Environment Variables) `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`. Sin ellas, el juego funciona igual y el botón avisa de que el ranking no está configurado.

Otras funciones del servidor (usan la misma base de Upstash, sin configurar nada más):

- `api/online.js`: jugadores conectados, que se muestran en la portada.
- `api/nube.js`: guardado en la nube con código de recuperación.
- `api/fallo.js`: reportes de fallos desde el juego. Para leerlos, crea en Vercel la variable `ADMIN_KEY` (una clave larga inventada) y abre `/api/fallo?k=TU_CLAVE`.


## Novedades por versión
En `src/js/rpg/extras.js`, la lista `VERSIONES` tiene una entrada por versión (la más nueva, arriba). Al publicar una actualización añade ARRIBA una entrada nueva con el número siguiente y solo lo que cambia: cada jugador verá únicamente lo que no había visto.

## Dificultad progresiva
`Retos.dificultad()` (en `src/js/rpg/retos.js`) sube con el nivel del jugador: más preguntas de práctica, jefes con más vida y estrellas más exigentes, con más recompensa. El «Modo relajado» de Ajustes → Juego la desactiva.
