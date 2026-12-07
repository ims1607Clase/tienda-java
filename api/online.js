/* Jugadores conectados ahora mismo (web y app). Cada partida avisa cada minuto con un identificador aleatorio;
   se cuenta a quien avisó en los últimos 2 minutos. No se guarda nada personal. */
const URL_ = process.env.UPSTASH_REDIS_REST_URL, TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
async function redis(cmds) {
  const r = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).map((x) => x.result);
}
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'no configurado' });
  const ahora = Date.now(), corte = ahora - 120000;
  try {
    const limpia = [['ZREMRANGEBYSCORE', 'on:web', '-inf', corte], ['ZREMRANGEBYSCORE', 'on:app', '-inf', corte]];
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const id = String(b.id || ''); if (!/^[a-f0-9]{16,40}$/.test(id)) return res.status(400).json({ error: 'id' });
      const via = b.via === 'app' ? 'app' : 'web';
      await redis(limpia.concat([['ZADD', 'on:' + via, ahora, id]]));
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'GET') {
      const r = await redis(limpia.concat([['ZCARD', 'on:web'], ['ZCARD', 'on:app']]));
      return res.status(200).json({ web: r[2] || 0, app: r[3] || 0 });
    }
    res.status(405).json({ error: 'método' });
  } catch (e) { res.status(500).json({ error: 'servidor' }); }
};
