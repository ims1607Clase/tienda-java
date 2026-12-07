/* Lanzador para alojar DOS bots en el mismo servidor.
   Se sube a la RAÍZ del servidor (junto al package.json del bot que ya tienes) y se pone como archivo de arranque.
   Arranca el bot antiguo y el de Reino del Código (carpeta reino-bot/) como procesos separados y los reinicia si se caen. */
/* Sin require ni import: así funciona tanto si el package.json del servidor es «module» como si no. */
const { spawn, spawnSync } = process.getBuiltinModule('child_process'), fs = process.getBuiltinModule('fs'), path = process.getBuiltinModule('path');
const BASE = process.cwd(); /* el panel arranca siempre desde la carpeta del servidor */

/* Si tu bot antiguo se inicia con otro archivo, escríbelo aquí. Ejemplo: 'src/index.js'. Vacío = detectarlo. */
const BOT_ANTIGUO = '';
/* Carpeta donde está tu bot antiguo. Vacío = la raíz (donde está este archivo). Si lo mueves a una carpeta, escribe su nombre: 'redblok'. */
const CARPETA_ANTIGUO = '';

function archivoAntiguo() {
  if (BOT_ANTIGUO) return BOT_ANTIGUO;
  try {
    const p = JSON.parse(fs.readFileSync(path.join(BASE, CARPETA_ANTIGUO, 'package.json'), 'utf8'));
    const m = ((p.scripts && p.scripts.start) || '').match(/node\s+(\S+)/);
    if (m) return m[1];
    if (p.main) return p.main;
  } catch (e) { /* sin package.json legible */ }
  return 'index.js';
}

function lanzar(nombre, archivo, carpeta, limpiarEnv) {
  const env = Object.assign({}, process.env);
  if (limpiarEnv) { delete env.DISCORD_TOKEN; delete env.OWNER_ID; delete env.GUILD_ID; } /* que el bot nuevo use solo su propio .env */
  const dest = path.join(carpeta, archivo);
  if (!fs.existsSync(dest)) { console.error('[lanzador] No existe ' + dest + ' (' + nombre + '). Revisa el nombre del archivo.'); return; }
  console.log('[lanzador] Arrancando ' + nombre + ': node ' + archivo);
  const h = spawn(process.execPath, [archivo], { cwd: carpeta, stdio: 'inherit', env });
  h.on('exit', (c) => { console.log('[lanzador] ' + nombre + ' se detuvo (código ' + c + '). Reiniciando en 5 s…'); setTimeout(() => lanzar(nombre, archivo, carpeta, limpiarEnv), 5000); });
}

/* el bot nuevo lleva sus propias dependencias: si faltan, las instala solo la primera vez (no toca las del bot antiguo) */
const carpetaNuevo = path.join(BASE, 'reino-bot');
if (fs.existsSync(path.join(carpetaNuevo, 'package.json')) && !fs.existsSync(path.join(carpetaNuevo, 'node_modules', 'discord.js'))) {
  console.log('[lanzador] Instalando dependencias de Reino del Código (solo la primera vez)…');
  const r = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install', '--omit=dev', '--no-audit', '--no-fund'], { cwd: carpetaNuevo, stdio: 'inherit' });
  if (r.status !== 0) console.error('[lanzador] npm install falló: instala a mano discord.js dentro de reino-bot/');
}
lanzar('bot antiguo', archivoAntiguo(), path.join(BASE, CARPETA_ANTIGUO), false);
lanzar('Reino del Código', 'index.js', path.join(BASE, 'reino-bot'), true);
