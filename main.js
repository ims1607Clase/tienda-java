/* ============================================================
   Ventana de escritorio (Electron) + actualización automática
   Abre src/index.html. Solo al abrir el juego (una vez, para no cargar GitHub) busca una versión nueva en GitHub (Releases), la descarga en
   segundo plano y la instala sola al cerrar el juego (o ahora, si el jugador quiere).
   ============================================================ */
const { app, BrowserWindow, Menu, dialog } = require('electron');
const path = require('path');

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
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  Menu.setApplicationMenu(null); /* sin barra de menús */
  ventana.webContents.on('before-input-event', (ev, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') { ventana.setFullScreen(!ventana.isFullScreen()); ev.preventDefault(); }
  });
  ventana.loadFile(path.join(__dirname, 'src', 'index.html'));
}

function buscarActualizaciones() {
  if (!app.isPackaged) return; /* solo en el juego instalado */
  let autoUpdater;
  try { autoUpdater = require('electron-updater').autoUpdater; } catch (e) { return; }
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true; /* si no reinicia ahora, se instala al cerrar */
  autoUpdater.on('error', () => {}); /* sin internet o sin versión nueva: no molestar */
  autoUpdater.on('update-downloaded', (info) => {
    dialog.showMessageBox(ventana, {
      type: 'info',
      title: 'Reino del Código',
      message: 'Hay una versión nueva (' + info.version + ')',
      detail: 'Ya está descargada. Se instalará sola al cerrar el juego, o puedes reiniciar ahora para jugarla ya.',
      buttons: ['Reiniciar y actualizar', 'Más tarde'],
      defaultId: 0,
      cancelId: 1
    }).then((r) => { if (r.response === 0) autoUpdater.quitAndInstall(); });
  });
  autoUpdater.checkForUpdates().catch(() => {});
}

app.whenReady().then(() => { crearVentana(); setTimeout(buscarActualizaciones, 4000); });
app.on('window-all-closed', () => app.quit());
