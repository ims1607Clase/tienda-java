# Bot de Discord de Reino del Código

Qué hace:

- **`/construir`** (solo el dueño, ID `774666690003730464`): crea 22 roles, 11 categorías, más de 35 canales con descripción, permisos y paneles con banner e imágenes. Se puede repetir sin duplicar nada: renueva los paneles y respeta los reportes de bugs.
- **Verificación** con botón, **menús de roles** (avisos, curso e intereses), **tickets** privados con transcripción en `#logs`.
- **`/bug`** con estados (abierto / en curso / resuelto) y los fallos enviados desde el juego.
- **`/sugerencia`**, **`/anunciar`**, **`/ranking`**, **`/online`**.

## Puesta en marcha

1. Crea un servidor de Discord vacío (el tuyo).
2. En <https://discord.com/developers/applications> → **New Application** → ponle nombre.
3. Pestaña **Bot** → **Reset Token** → copia el token. En la misma pestaña activa **Message Content Intent** (hace falta para guardar la transcripción de los tickets).
4. **OAuth2 → URL Generator**: marca los scopes `bot` y `applications.commands`, y el permiso **Administrator**. Abre la URL que te da y añade el bot a tu servidor.
5. En Discord, **Ajustes del servidor → Roles** y arrastra el rol del bot al principio de la lista.
6. En este directorio:
   ```
   cp .env.example .env      # y pega el token dentro
   npm install
   node index.js
   ```
   Para dejarlo siempre encendido en tu servidor: `npm i -g pm2 && pm2 start index.js --name reino-bot && pm2 save`.
7. En Discord escribe **`/construir`**. Tarda un minuto. Al final te da una dirección secreta (webhook).
8. En Vercel añade `DISCORD_WEBHOOK_FALLOS` con esa dirección y haz Redeploy: los fallos reportados dentro del juego aparecerán en `#reportes-del-juego`.

El token y el webhook son secretos: no los subas a GitHub ni los compartas.


## Retos diarios
Cada día a las 18:00 (hora de Madrid, cámbialo con `RETO_HORA` en `.env`) el bot publica un reto de Java en `#retos` con botones de pista, solución y «Lo he resuelto». Hay 22 retos de 3 niveles (variables, condicionales y bucles) y se repiten en ciclo. El staff puede publicar uno al momento con `/reto`.

## Automatismos (sin hacer nada)
- **Novedades:** cada 10 minutos el bot lee las novedades del juego desplegado y, cuando hay una versión nueva, la publica en `#novedades-del-juego` con botones para jugar y descargar. Al subir una versión nueva basta con añadir su entrada en `VERSIONES` (`src/js/rpg/extras.js`).
- **Ranking semanal:** los lunes a partir de las 10:00 (Madrid) publica el podio de XP, racha y monedas en `#ranking-y-logros`.
- **Retos diarios** a las 18:00.
- `/novedades` (staff) fuerza la publicación de la última versión.
