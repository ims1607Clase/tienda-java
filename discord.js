/* ============================================================
   Discord Rich Presence: muestra "Jugando a Reino del Código" en el perfil.
   Necesita el ID de aplicación de Discord en discord.json ("clientId").
   Si no hay ID, Discord no está abierto o el jugador lo desactiva, no hace nada.
   ============================================================ */
const fs = require('fs');
const path = require('path');

let cfg = { clientId: '', webUrl: '' };
try { cfg = Object.assign(cfg, JSON.parse(fs.readFileSync(path.join(__dirname, 'discord.json'), 'utf8'))); } catch (e) {}

let rpc = null, listo = false, conectando = false, pendiente = null, inicio = Date.now(), ultimo = '', reintento = null;

function conectar() {
  if (!cfg.clientId || conectando || listo) return;
  let RPC;
  try { RPC = require('discord-rpc'); } catch (e) { return; }
  conectando = true;
  rpc = new RPC.Client({ transport: 'ipc' });
  rpc.on('ready', () => { listo = true; conectando = false; if (pendiente) enviar(pendiente); });
  rpc.on('disconnected', () => { listo = false; conectando = false; rpc = null; programarReintento(); });
  rpc.login({ clientId: cfg.clientId }).catch(() => { listo = false; conectando = false; rpc = null; programarReintento(); });
}
function programarReintento() { if (reintento || !pendiente) return; reintento = setTimeout(() => { reintento = null; conectar(); }, 30000); }

function enviar(p) {
  if (!listo || !rpc) return;
  const clave = JSON.stringify(p);
  if (clave === ultimo) return;
  ultimo = clave;
  const act = {
    details: p.detalle || 'Jugando a Reino del Código',
    state: p.estado || undefined,
    startTimestamp: inicio,
    largeImageKey: 'icono',
    largeImageText: 'Reino del Código · Aprende Java jugando',
    instance: false
  };
  if (cfg.webUrl) act.buttons = [{ label: 'Jugar / Descargar', url: cfg.webUrl }];
  rpc.setActivity(act).catch(() => {});
}

/* p = { detalle, estado } o null para quitar la presencia */
function presencia(p) {
  if (!cfg.clientId) return;
  if (!p) { pendiente = null; ultimo = ''; if (listo && rpc) rpc.clearActivity().catch(() => {}); return; }
  pendiente = p;
  if (!listo) return conectar();
  enviar(p);
}
function cerrar() { try { if (rpc) rpc.destroy(); } catch (e) {} }

module.exports = { presencia, cerrar, activo: () => !!cfg.clientId };
