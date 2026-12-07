/* ============================================================
   Ventana de escritorio (Electron) + actualización automática
   Abre src/index.html. Solo al abrir el juego (una vez, para no cargar GitHub) busca una versión nueva en GitHub (Releases), la descarga en
   segundo plano y la instala sola al cerrar el juego (o ahora, si el jugador quiere).
   ============================================================ */
const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');
const discord = require('./discord');

let ventana = null;

function crearVentana() {
  ventana = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 1000,
    minHeight: 640,
    title: 'Reino del Código',
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: '#0c0818',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true, allowRunningInsecureContent: false, preload: path.join(__dirname, 'preload.js') }
  });
  Menu.setApplicationMenu(null); /* sin barra de menús */
  ventana.webContents.on('before-input-event', (ev, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') { ventana.setFullScreen(!ventana.isFullScreen()); ev.preventDefault(); }
  });
  /* el juego nunca abre ventanas nuevas ni navega fuera de su propio archivo, y no pide permisos (cámara, micrófono, etc.) */
  ventana.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  ventana.webContents.on('will-navigate', (ev, url) => { if (!url.startsWith('file://')) ev.preventDefault(); });
  ventana.webContents.session.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
  ventana.loadFile(path.join(__dirname, 'src', 'index.html'));
}

ipcMain.on('presencia', (_e, p) => { try { discord.presencia(p && typeof p === 'object' ? { detalle: String(p.detalle || '').slice(0, 100), estado: String(p.estado || '').slice(0, 100) } : null); } catch (e) {} });
ipcMain.on('version', (e) => { e.returnValue = app.getVersion(); });
function avisar(datos) { if (ventana && !ventana.isDestroyed()) ventana.webContents.send('actualizacion', datos); }

/* Busca al abrir el juego y luego cada hora (una petición ligera a GitHub). Los avisos salen dentro del juego. */
function buscarActualizaciones() {
  if (!app.isPackaged) return; /* solo en el juego instalado */
  let autoUpdater;
  try { autoUpdater = require('electron-updater').autoUpdater; } catch (e) { return; }
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true; /* si no actualiza ahora, se instala al cerrar */
  autoUpdater.on('error', () => {}); /* sin internet: no molestar */
  /* un solo aviso por versión (y solo cuando ya está lista), aunque se vuelva a comprobar cada hora */
  let avisada = '';
  autoUpdater.on('update-downloaded', (info) => { if (info.version === avisada) return; avisada = info.version; avisar({ estado: 'lista', version: info.version }); });
  ipcMain.on('actualizacion-instalar', () => autoUpdater.quitAndInstall());
  const buscar = () => autoUpdater.checkForUpdates().catch(() => {});
  ipcMain.on('actualizacion-buscar', buscar);
  buscar();
  setInterval(buscar, 60 * 60 * 1000);
}

app.whenReady().then(() => { crearVentana(); setTimeout(buscarActualizaciones, 4000); });
app.on('before-quit', () => discord.cerrar());
app.on('window-all-closed', () => app.quit());
