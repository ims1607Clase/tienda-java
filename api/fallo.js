/* Reportes de fallos desde el juego. Se leen con /api/fallo?k=CLAVE (variable ADMIN_KEY en Vercel) o en el Data Browser de Upstash. */
const URL_ = process.env.UPSTASH_REDIS_REST_URL, TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN, ADMIN = process.env.ADMIN_KEY;
async function redis(cmds) {
  const r = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).map((x) => x.result);
}
function igual(a, b) { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && require('crypto').timingSafeEqual(x, y); }
function ip(req) { return String((req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip'])) || '').split(',')[0].trim().replace(/[^0-9a-fA-F:.]/g, '').slice(0, 45) || 'x'; }
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'No configurado.' });
  try {
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const texto = String(b.texto || '').trim().slice(0, 1000); if (texto.length < 5) return res.status(400).json({ error: 'Cuéntanos un poco más.' });
      const id = String(b.id || '').replace(/[^a-f0-9]/g, '').slice(0, 40) || 'anon';
      /* el límite va por conexión (y no solo por el id que manda el juego, que se puede cambiar) */
      const [n, n2] = await redis([['INCR', 'fallo:lim:' + id], ['INCR', 'fallo:lim:ip:' + ip(req)]]);
      if (n === 1) await redis([['EXPIRE', 'fallo:lim:' + id, 3600]]);
      if (n2 === 1) await redis([['EXPIRE', 'fallo:lim:ip:' + ip(req), 3600]]);
      if (n > 5 || n2 > 8) return res.status(429).json({ error: 'Ya has enviado varios reportes, espera un rato.' });
      const rep = { t: new Date().toISOString(), texto, version: String(b.version || '').slice(0, 20), via: b.via === 'app' ? 'app' : 'web', contacto: String(b.contacto || '').slice(0, 80), region: String(b.region || '').slice(0, 40) };
      await redis([['LPUSH', 'fallos', JSON.stringify(rep)], ['LTRIM', 'fallos', 0, 199]]);
      /* aviso en Discord (opcional): variable DISCORD_WEBHOOK_FALLOS */
      if (process.env.DISCORD_WEBHOOK_FALLOS) {
        try {
          await fetch(process.env.DISCORD_WEBHOOK_FALLOS, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'Reino del Código', avatar_url: 'https://reinodelcodigo.vercel.app/img/icono.png', embeds: [{ author: { name: 'Reino del Código', icon_url: 'https://reinodelcodigo.vercel.app/img/icono.png' }, title: '🐞  Fallo reportado desde el juego', description: texto, color: 15761152, fields: [{ name: '📌 Versión', value: rep.version || '?', inline: true }, { name: '💻 Plataforma', value: rep.via === 'app' ? '🖥 App de escritorio' : '🌐 Web / móvil', inline: true }, { name: '✉ Contacto', value: rep.contacto || 'No indicado', inline: true }], footer: { text: 'Reino del Código · Reportes del juego' }, timestamp: rep.t }], allowed_mentions: { parse: [] } }) });
        } catch (e) { /* si Discord falla, el reporte ya está guardado */ }
      }
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'GET') {
      if (!ADMIN || !igual(String((req.query && req.query.k) || ''), ADMIN)) return res.status(401).json({ error: 'No autorizado.' });
      const [l] = await redis([['LRANGE', 'fallos', 0, 99]]);
      return res.status(200).json({ fallos: (l || []).map((x) => JSON.parse(x)) });
    }
    res.status(405).json({ error: 'Método no permitido' });
  } catch (e) { res.status(500).json({ error: 'Error del servidor.' }); }
};
