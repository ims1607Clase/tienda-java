/* ============================================================
   Ventana de escritorio (Electron)
   Solo abre src/index.html en una ventana. El juego en sí está en src/.
   ============================================================ */
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

function crearVentana() {
  const ventana = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 1000,
    minHeight: 640,
    title: 'Java Quest: El Reino del Código',
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: '#0c0818',
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  Menu.setApplicationMenu(null); /* sin barra de menús */
  ventana.loadFile(path.join(__dirname, 'src', 'index.html'));
}

app.whenReady().then(crearVentana);
app.on('window-all-closed', () => app.quit());
