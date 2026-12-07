/* Guardado en la nube con código de recuperación. El código es la llave: quien lo tenga puede recuperar esa partida.
   La partida viaja sellada (datos + firma) y se vuelve a comprobar al recuperarla. */
require('../src/js/rpg/firma.js');
const Firma = globalThis.Firma;
const URL_ = process.env.UPSTASH_REDIS_REST_URL, TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
async function redis(cmds) {
  const r = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).map((x) => x.result);
}
const ALFA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function nuevoCodigo() { const c = require('crypto').randomBytes(12); let s = ''; for (let i = 0; i < 12; i++) { s += ALFA[c[i] % ALFA.length]; if (i % 4 === 3 && i < 11) s += '-'; } return s; }
function ip(req) { return String((req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip'])) || '').split(',')[0].trim().replace(/[^0-9a-fA-F:.]/g, '').slice(0, 45) || 'x'; }
const OK = /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/;
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'La nube aún no está configurada.' });
  try {
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      if (typeof b.datos !== 'string' || b.datos.length > 120000 || !Firma.valida(b.datos, b.firma)) return res.status(400).json({ error: 'Partida no válida o modificada.' });
      const d = JSON.parse(b.datos); if (!d || d.v !== 1 || typeof d.xp !== 'number') return res.status(400).json({ error: 'Partida no válida.' });
      let codigo = String(b.codigo || '').toUpperCase();
      if (codigo) {
        if (!OK.test(codigo)) return res.status(400).json({ error: 'Código no válido.' });
        const [ex] = await redis([['EXISTS', 'nube:' + codigo]]);
        if (!ex) return res.status(404).json({ error: 'Ese código no existe.' });
      } else {
        /* crear partidas nuevas: como mucho 10 por hora y conexión (evita llenar la base de datos) */
        const [c] = await redis([['INCR', 'nube:lim:' + ip(req)]]);
        if (c === 1) await redis([['EXPIRE', 'nube:lim:' + ip(req), 3600]]);
        if (c > 10) return res.status(429).json({ error: 'Demasiadas partidas nuevas desde tu conexión, espera un rato.' });
        codigo = nuevoCodigo();
      }
      await redis([['SET', 'nube:' + codigo, JSON.stringify({ datos: b.datos, firma: b.firma, t: Date.now() }), 'EX', 60 * 60 * 24 * 365]]); /* caduca al año sin usarse */
      return res.status(200).json({ codigo });
    }
    if (req.method === 'GET') {
      const codigo = String((req.query && req.query.c) || '').toUpperCase();
      if (!OK.test(codigo)) return res.status(400).json({ error: 'Código no válido.' });
      const [v] = await redis([['GET', 'nube:' + codigo]]);
      if (!v) return res.status(404).json({ error: 'Ese código no existe.' });
      return res.status(200).json(JSON.parse(v));
    }
    res.status(405).json({ error: 'Método no permitido' });
  } catch (e) { res.status(500).json({ error: 'Error del servidor.' }); }
};
