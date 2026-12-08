/* Ranking online de Reino del Código (función de Vercel).
   Guarda en Upstash Redis (REST). Variables de entorno necesarias en Vercel:
   UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN.
   Comprobaciones: tarjeta con sello válido, datos coherentes, límite de frecuencia y de subida de XP.
   OJO: el sello vive en el cliente, así que frena la edición casual pero no a alguien que lea el código. */
require('../src/js/rpg/firma.js');
require('../src/js/rpg/nombres.js');
const Firma = globalThis.Firma, Nombres = globalThis.Nombres;
const URL_ = process.env.UPSTASH_REDIS_REST_URL, TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
/* una clasificación por categoría: clave de Redis y campo de la tarjeta (el empate se resuelve por XP) */
const CATS = { xp: ['rk', 'xp'], c: ['rk:c', 'c'], m: ['rk:m', 'm'], j: ['rk:j', 'j'], r: ['rk:r', 'r'], l: ['rk:l', 'l'] };
const puntos = (cat, p) => (cat === 'xp' ? p.xp : p[CATS[cat][1]] * 1e6 + p.xp);
/* semana ISO (lunes a domingo, en UTC): el ranking semanal se reinicia cada lunes */
function semana(d) { const t = new Date(Date.UTC((d || new Date()).getUTCFullYear(), (d || new Date()).getUTCMonth(), (d || new Date()).getUTCDate())); const dia = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dia); const ini = Date.UTC(t.getUTCFullYear(), 0, 1); return t.getUTCFullYear() + '-' + String(Math.ceil(((t - ini) / 86400000 + 1) / 7)).padStart(2, '0'); }
const MAX_XP_POR_MINUTO = 400; /* margen generoso sobre lo que se puede ganar jugando */

async function redis(cmds) {
  const r = await fetch(URL_ + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).map((x) => x.result);
}
function ip(req) { return String((req.headers && (req.headers['x-forwarded-for'] || req.headers['x-real-ip'])) || '').split(',')[0].trim().replace(/[^0-9a-fA-F:.]/g, '').slice(0, 45) || 'x'; }
function nivelDe(xp) { let n = 1, req = 60; while (xp >= req) { xp -= req; n++; req = Math.round(req * 1.35); } return n; }
function limpia(n) { return String(n || '').replace(/[<>&"'`]/g, '').trim().slice(0, 14) || 'Aprendiz'; }
function leer(t) {
  const m = String(t).trim().match(/^JQ2:([A-Za-z0-9+/=]+)\.([0-9a-f]{32})$/);
  if (!m || !Firma.valida(m[1], m[2])) return null;
  const o = JSON.parse(Buffer.from(m[1], 'base64').toString('utf8'));
  if (typeof o.n !== 'string' || !(o.xp >= 0 && o.xp < 1e6) || !(o.m >= 0 && o.m <= 63) || !(o.j >= 0 && o.j <= 8) || !(o.r >= 0 && o.r <= 400)) return null;
  if (nivelDe(o.xp) !== o.nv) return null;
  if (o.c !== undefined && !(o.c >= 0 && o.c <= 500000)) return null; /* monedas (las tarjetas antiguas no lo traen) */
  if (o.l !== undefined && !(o.l >= 0 && o.l <= 60)) return null;    /* logros */
  if (!(Math.abs(Date.now() - o.t) < 10 * 60000)) return null; /* la tarjeta tiene que ser reciente */
  return { n: limpia(o.n), nv: o.nv | 0, xp: o.xp | 0, m: o.m | 0, j: o.j | 0, r: o.r | 0, c: o.c | 0, l: o.l | 0 };
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!URL_ || !TOKEN) return res.status(503).json({ error: 'El ranking online aún no está configurado.' });
  try {
    if (req.method === 'GET' && req.query && req.query.perfil) {
      const nombre = String(req.query.perfil).slice(0, 20);
      if (!Nombres.forma(nombre)) return res.status(404).json({ error: 'Jugador no encontrado.' });
      const [dueno] = await redis([['GET', 'rk:nom:' + Nombres.clave(nombre)]]);
      if (!dueno) return res.status(404).json({ error: 'Ese jugador aún no ha publicado su puntuación.' });
      const [h, pos, total] = await redis([['HGETALL', 'rk:' + dueno], ['ZREVRANK', CATS.xp[0], dueno], ['ZCARD', CATS.xp[0]]]);
      const o = {}; for (let i = 0; i < (h || []).length; i += 2) o[h[i]] = h[i + 1];
      if (!o.n) return res.status(404).json({ error: 'Jugador no encontrado.' });
      return res.status(200).json({ n: o.n, nv: +o.nv, xp: +o.xp, m: +o.m, j: +o.j, r: +o.r, c: +o.c || 0, l: +o.l || 0, pos: pos === null || pos === undefined ? null : pos + 1, total: total || 0 });
    }
    if (req.method === 'GET') {
      const q = (req.query && req.query.cat) || 'xp', semanal = q === 'w';
      const cat = semanal ? 'w' : (CATS[q] ? q : 'xp'), clave = semanal ? 'rk:w:' + semana() : CATS[cat][0];
      const uid = String((req.query && req.query.uid) || '');
      const cmds = [semanal ? ['ZREVRANGE', clave, 0, 29, 'WITHSCORES'] : ['ZREVRANGE', clave, 0, 29], ['ZCARD', clave]];
      if (/^[a-f0-9]{16,40}$/.test(uid)) cmds.push(['ZREVRANK', clave, uid]);
      const [lista, total, pos] = await redis(cmds);
      const ids = semanal ? (lista || []).filter((_, i) => i % 2 === 0) : lista, ganado = {};
      if (semanal) for (let i = 0; i < (lista || []).length; i += 2) ganado[lista[i]] = Math.round(+lista[i + 1]) || 0;
      if (!(ids || []).length) return res.status(200).json({ top: [], total: 0, cat, yo: null });
      const filas = await redis(ids.map((id) => ['HGETALL', 'rk:' + id]));
      const top = filas.map((h, k) => { const o = {}; for (let i = 0; i < (h || []).length; i += 2) o[h[i]] = h[i + 1]; return { n: o.n, nv: +o.nv, xp: +o.xp, m: +o.m, j: +o.j, r: +o.r, c: +o.c || 0, l: +o.l || 0, g: ganado[ids[k]] || 0 }; }).filter((x) => x.n);
      return res.status(200).json({ top, total: total || 0, cat, yo: pos === null || pos === undefined ? null : { pos: pos + 1 } });
    }
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const uid = String(b.uid || ''); if (!/^[a-f0-9]{16,40}$/.test(uid)) return res.status(400).json({ error: 'Identificador no válido.' });
      /* límite por conexión: evita crear cientos de jugadores falsos cambiando el identificador */
      const [nip] = await redis([['INCR', 'rk:lim:' + ip(req)]]);
      if (nip === 1) await redis([['EXPIRE', 'rk:lim:' + ip(req), 3600]]);
      if (nip > 40) return res.status(429).json({ error: 'Demasiadas publicaciones desde tu conexión, espera un rato.' });
      const p = leer(b.tarjeta); if (!p) return res.status(400).json({ error: 'Tarjeta no válida o caducada.' });
      if (!Nombres.valido(p.n)) return res.status(400).json({ error: 'Ese nombre no está permitido en el ranking: cámbialo con el sastre.' });
      const [prev] = await redis([['HMGET', 'rk:' + uid, 'xp', 't', 'n']]);
      const xpPrev = +(prev && prev[0]) || 0, tPrev = +(prev && prev[1]) || 0, ahora = Date.now();
      if (tPrev && ahora - tPrev < 30000) return res.status(429).json({ error: 'Espera un poco antes de volver a publicar.' });
      if (p.xp < xpPrev) return res.status(400).json({ error: 'Tu puntuación no puede bajar.' });
      if (tPrev && p.xp - xpPrev > Math.max(600, ((ahora - tPrev) / 60000) * MAX_XP_POR_MINUTO)) return res.status(400).json({ error: 'Esa subida de XP no es posible tan rápido.' });
      if (!tPrev && p.xp > 5000) return res.status(400).json({ error: 'Primera publicación con demasiada XP: juega y vuelve a probar.' });
      /* un nombre solo puede tenerlo una persona (se libera al cambiarlo) */
      const nk = 'rk:nom:' + Nombres.clave(p.n);
      const [tomado] = await redis([['SET', nk, uid, 'NX']]);
      if (!tomado) { const [dueno] = await redis([['GET', nk]]); if (dueno !== uid) return res.status(409).json({ error: 'Ese nombre ya lo usa otra persona: elige otro con el sastre.' }); }
      const nPrev = prev && prev[2];
      if (nPrev && Nombres.clave(nPrev) !== Nombres.clave(p.n)) { const ok = 'rk:nom:' + Nombres.clave(nPrev); const [d2] = await redis([['GET', ok]]); if (d2 === uid) await redis([['DEL', ok]]); }
      /* ranking semanal: XP ganada desde tu primera publicación de la semana */
      const sem = semana(), wb = 'rk:wb:' + sem, wz = 'rk:w:' + sem;
      await redis([['HSETNX', wb, uid, tPrev && ahora - tPrev < 7 * 86400000 ? xpPrev : p.xp]]);
      const [base] = await redis([['HGET', wb, uid]]);
      await redis([['ZADD', wz, Math.max(0, p.xp - (+base || 0)), uid], ['EXPIRE', wb, 1296000], ['EXPIRE', wz, 1296000]]);
      await redis([['HSET', 'rk:' + uid, 'n', p.n, 'nv', p.nv, 'xp', p.xp, 'm', p.m, 'j', p.j, 'r', p.r, 'c', p.c, 'l', p.l, 't', ahora]].concat(Object.keys(CATS).map((k) => ['ZADD', CATS[k][0], puntos(k, p), uid])));
      return res.status(200).json({ ok: true });
    }
    res.status(405).json({ error: 'Método no permitido' });
  } catch (e) { res.status(500).json({ error: 'Error del servidor.' }); }
};
