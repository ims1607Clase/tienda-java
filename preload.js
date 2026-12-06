/* Puente seguro entre la ventana del juego y Electron (solo para avisos de actualización). */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('actualizador', {
  alRecibir: (f) => ipcRenderer.on('actualizacion', (_e, datos) => f(datos)),
  instalar: () => ipcRenderer.send('actualizacion-instalar'),
  buscar: () => ipcRenderer.send('actualizacion-buscar'),
  version: () => ipcRenderer.sendSync('version'),
  presencia: (p) => ipcRenderer.send('presencia', p)
});
