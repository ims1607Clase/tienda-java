/* ============================================================
   Bot de Discord de Reino del Código
   - /construir (solo el dueño): roles, categorías, canales, permisos, descripciones y paneles de la comunidad
   - Tickets con transcripción, bugs con estados, sugerencias, anuncios, ranking y jugadores conectados
   ============================================================ */
const fs = require('fs'), path = require('path');
/* lector mínimo de .env (sin dependencias extra) */
try {
  fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach((l) => {
    const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  });
} catch (e) { /* sin .env: se usan las variables del sistema */ }

const {
  Client, GatewayIntentBits, PermissionFlagsBits: P, ChannelType, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  EmbedBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, SlashCommandBuilder, AttachmentBuilder, MessageFlags,
  StringSelectMenuBuilder
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const OWNER_ID = process.env.OWNER_ID || '774666690003730464'; /* ims1607 */
const GUILD_ID = process.env.GUILD_ID || ''; /* opcional: limitar el bot a un único servidor */
const WEB = 'https://reinodelcodigo.vercel.app';
const API = process.env.API_URL || WEB + '/api/';
const RELEASES = 'https://github.com/ims1607Clase/tienda-java/releases/latest';
if (!TOKEN) { console.error('Falta DISCORD_TOKEN (créalo en el Developer Portal y ponlo en .env)'); process.exit(1); }

const INTENTS = [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMembers];
/* ¿Está activado «Server Members Intent» en el portal de Discord? Se comprueba antes de conectar para no fallar al iniciar */
let CON_MIEMBROS = false;
try {
  const out = require('child_process').execFileSync(process.execPath, ['-e', "fetch('https://discord.com/api/v10/applications/@me',{headers:{Authorization:'Bot '+process.env.DISCORD_TOKEN}}).then(r=>r.json()).then(j=>console.log(((j.flags||0)&(16384|32768))?'si':'no')).catch(()=>console.log('no'))"], { env: process.env, timeout: 15000 }).toString().trim();
  CON_MIEMBROS = out === 'si';
} catch (e) { CON_MIEMBROS = false; }
if (!CON_MIEMBROS) console.warn('⚠ «Server Members Intent» está desactivado en el portal de Discord: no podré dar el rol Aprendiz al entrar (se dará con el botón de bienvenida). Actívalo en Bot → Privileged Gateway Intents.');
let client = new Client({ intents: CON_MIEMBROS ? INTENTS : INTENTS.slice(0, 3) });
const EFIMERO = MessageFlags.Ephemeral;

/* ---------- datos guardados (ids de roles, canales y paneles por servidor) ---------- */
const FICHERO = path.join(__dirname, 'datos.json');
let DATOS = {};
try { DATOS = JSON.parse(fs.readFileSync(FICHERO, 'utf8')); } catch (e) { DATOS = {}; }
function guardar() { try { fs.writeFileSync(FICHERO, JSON.stringify(DATOS, null, 2)); } catch (e) { console.error('No se pudo guardar datos.json', e.message); } }
function cfg(gid) { const c = (DATOS[gid] = DATOS[gid] || {}); c.roles = c.roles || {}; c.canales = c.canales || {}; c.paneles = c.paneles || {}; c.bugs = c.bugs || 0; return c; }

/* ============================================================
   Aspecto: colores, imágenes y constructor de embeds
   ============================================================ */
const COL = { morado: 0x7048e8, oro: 0xf5b301, verde: 0x2f9e44, rojo: 0xe03131, azul: 0x1c7ed6, naranja: 0xf59f00, gris: 0x868e96, rosa: 0xd6336c };
const IMG = (n) => WEB + '/img/' + n;
const ICONO = IMG('icono.png');
const LINEA = '▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬';
function bonito(o) {
  const e = new EmbedBuilder().setColor(o.color || COL.morado).setAuthor({ name: o.autor || 'Reino del Código', iconURL: o.autorIcono || ICONO });
  if (o.titulo) e.setTitle(o.titulo);
  if (o.desc) e.setDescription(o.desc);
  if (o.mini) e.setThumbnail(o.mini);
  if (o.img) e.setImage(o.img);
  if (o.campos && o.campos.length) e.addFields(o.campos);
  e.setFooter({ text: o.pie || 'Reino del Código · Aprende Java jugando', iconURL: ICONO });
  if (o.hora) e.setTimestamp();
  return e;
}
const campo = (name, value, inline) => ({ name, value: String(value).slice(0, 1024), inline: !!inline });
const fila = (...b) => new ActionRowBuilder().addComponents(...b);
const boton = (id, txt, estilo) => new ButtonBuilder().setCustomId(id).setLabel(txt).setStyle(estilo || ButtonStyle.Primary);
const enlace = (txt, url) => new ButtonBuilder().setLabel(txt).setStyle(ButtonStyle.Link).setURL(url);
const recorta = (s, n) => String(s || '').slice(0, n);

/* ============================================================
   Roles
   ============================================================ */
/* equipo y comunidad (de arriba abajo en la jerarquía) */
const ROLES = [
  { k: 'fundador', n: '👑 Fundador', c: 0xf5b301, hoist: true, perms: [P.Administrator] },
  { k: 'mod', n: '🛡 Moderador', c: 0xe03131, hoist: true, perms: [P.KickMembers, P.BanMembers, P.ModerateMembers, P.ManageMessages, P.ManageThreads, P.MuteMembers, P.ViewAuditLog] },
  { k: 'tester', n: '🧪 Tester', c: 0x9c36b5, hoist: true, perms: [] },
  { k: 'miembro', n: '🧙 Aprendiz', c: 0x4263eb, hoist: false, perms: [] }
];
/* roles que cada persona se pone sola con los menús del canal #roles */
const AUTO = {
  notis: { ph: '🔔 Elige qué avisos quieres recibir', max: 2, ops: [
    ['novedades', '📢', 'Novedades', 'Cada versión nueva del juego', 0x2f9e44, true],
    ['retos', '🧩', 'Retos de lógica', 'Un reto nuevo cada semana', 0x7048e8, true]] },
  curso: { ph: '🎓 ¿Qué estás estudiando?', max: 1, ops: [
    ['dam1', '📗', '1º DAM', 'Desarrollo de Aplicaciones Multiplataforma', 0x37b24d],
    ['dam2', '📘', '2º DAM', 'Segundo curso de DAM', 0x1971c2],
    ['autodidacta', '🌱', 'Autodidacta', 'Aprendo por mi cuenta', 0x74b816]] }
};
const ROLES_AUTO = [];
Object.keys(AUTO).forEach((g) => AUTO[g].ops.forEach((o) => ROLES_AUTO.push({ k: o[0], n: o[1] + ' ' + o[2], c: o[4], hoist: false, mention: !!o[5], perms: [] })));

/* ============================================================
   Permisos por tipo de canal
   ============================================================ */
const VER = [P.ViewChannel, P.ReadMessageHistory];
const ESC = [P.SendMessages, P.AddReactions, P.AttachFiles, P.EmbedLinks, P.SendMessagesInThreads, P.CreatePublicThreads];
const ow = (id, allow, deny) => ({ id, allow: allow || [], deny: deny || [] });
function permisos(g, R, tipo) {
  const E = g.roles.everyone.id;
  const staff = [R.fundador, R.mod].filter(Boolean).map((id) => ow(id, VER.concat(ESC, [P.ManageMessages, P.Connect, P.Speak])));
  switch (tipo) {
    case 'bienvenida': return [ow(E, VER, ESC)].concat(staff); /* lo ve todo el mundo, nadie escribe */
    case 'lectura': return [ow(E, [], [P.ViewChannel]), ow(R.miembro, VER, ESC)].concat(staff);
    case 'chat': return [ow(E, [], [P.ViewChannel]), ow(R.miembro, VER.concat(ESC))].concat(staff);
    case 'voz': return [ow(E, [], [P.ViewChannel]), ow(R.miembro, [P.ViewChannel, P.Connect, P.Speak, P.Stream, P.UseVAD])].concat(staff);
    case 'beta': return [ow(E, [], [P.ViewChannel]), ow(R.tester, VER.concat(ESC))].concat(staff);
    case 'dev': return [ow(E, [], [P.ViewChannel]), ow(R.dev, VER.concat(ESC))].concat(staff);
    case 'staff': return [ow(E, [], [P.ViewChannel])].concat(staff);
    default: return [];
  }
}

/* ============================================================
   Estructura de la comunidad (t = descripción del canal, lento = modo lento en segundos)
   ============================================================ */
const ESTRUCTURA = [
  { n: '📌┃BIENVENIDA', tipo: 'bienvenida', canales: [
    { n: '👋┃bienvenida', k: 'bienvenida', t: 'Todo lo que necesitas saber para empezar en Reino del Código.' },
    { n: '✅┃verificación', k: 'verificacion', t: 'Pulsa el botón para entrar al reino y ver todos los canales.' },
    { n: '📜┃normas', k: 'normas', t: 'Las reglas de la comunidad. Léelas antes de participar.' }] },
  { n: '📢┃INFORMACIÓN', tipo: 'lectura', canales: [
    { n: '📢┃anuncios', k: 'anuncios', t: 'Anuncios importantes del servidor y del equipo.' },
    { n: '🆕┃novedades-del-juego', k: 'novedades', t: 'Cada versión nueva del juego, con todo lo que cambia.' },
    { n: '⬇┃descargas', k: 'descargas', t: 'Descarga la app de Windows o juega desde el navegador y el móvil.' },
    { n: '🎭┃roles', k: 'roles', t: 'Elige tus avisos y tu curso.' }] },
  { n: '💬┃COMUNIDAD', tipo: 'chat', canales: [
    { n: '💬┃general', k: 'general', t: 'Charla libre entre jugadores del reino.', lento: 3 },
    { n: '🙋┃presentaciones', k: 'presentaciones', t: 'Cuéntanos quién eres y qué estás aprendiendo.' },
    { n: '📸┃capturas', k: 'capturas', t: 'Enseña tus mejores momentos jugando.' },
    { n: '💡┃sugerencias', k: 'sugerencias', tipo: 'lectura', t: 'Propón mejoras con /sugerencia y vota con 👍 y 👎.' }] },
  { n: '🎮┃EL JUEGO', tipo: 'chat', canales: [
    { n: '🗺┃guías-y-trucos', k: 'guias', t: 'Consejos para cada región, jefe y misión.' },
    { n: '🏆┃ranking-y-logros', k: 'ranking', t: 'Presume de nivel, logros y ranking. Prueba /ranking.' }] },
  { n: '📚┃PROGRAMACIÓN', tipo: 'chat', canales: [
    { n: '❓┃dudas-de-java', k: 'dudas', t: 'Pregunta tus dudas de Java y lógica. Pon el código entre ``` y explica qué esperabas.' },
    { n: '🧩┃retos', k: 'retos', t: 'Cada día, un reto nuevo de Java y lógica. Resuélvelo en NetBeans y marca el botón.' },
    { n: '📘┃apuntes-y-recursos', k: 'apuntes', t: 'Apuntes y enlaces útiles para aprender.' }] },
  { n: '🐞┃SOPORTE', tipo: 'lectura', canales: [
    { n: '🎫┃abrir-ticket', k: 'tickets', t: 'Abre un ticket privado con el staff.' },
    { n: '🐞┃bugs-reportados', k: 'bugs', t: 'Fallos reportados con /bug y desde el juego, con su estado.' },
    { n: '❔┃faq', k: 'faq', t: 'Respuestas rápidas a las preguntas más comunes.' }] },
  { n: '🎫┃TICKETS', tipo: 'staff', k: 'catTickets', canales: [] },
  { n: '🔊┃VOZ', tipo: 'voz', canales: [
    { n: '🔊 Sala general', k: 'voz1', voz: true }, { n: '📚 Estudio en grupo', k: 'voz3', voz: true }] },
  { n: '🧪┃BETA', tipo: 'beta', canales: [
    { n: '📣┃anuncios-beta', k: 'betaAnuncios', t: 'Versiones de prueba antes de que lleguen a todos.' },
    { n: '🗒┃feedback-beta', k: 'betaFeedback', t: 'Cuéntanos qué falla o qué mejorarías en la beta.' }] },
  { n: '🔒┃STAFF', tipo: 'staff', canales: [
    { n: '🗨┃staff-chat', k: 'staffChat', t: 'Canal privado del equipo.' },
    { n: '📋┃logs', k: 'logs', t: 'Registro del bot: tickets y acciones.' },
    { n: '📨┃reportes-del-juego', k: 'reportesJuego', t: 'Fallos enviados desde dentro del juego (webhook).' }] }
];

/* ---------- utilidades ---------- */
const norm = (s) => s.toLowerCase().replace(/ /g, '-');
const esOwner = (u) => u.id === OWNER_ID;
function esStaff(member) {
  if (!member) return false;
  if (esOwner(member.user)) return true;
  const R = cfg(member.guild.id).roles;
  return [R.fundador, R.mod].some((id) => id && member.roles.cache.has(id)) || member.permissions.has(P.Administrator);
}
const canalDe = (g, k) => { const id = cfg(g.id).canales[k]; return id ? g.channels.cache.get(id) : null; };
async function log(g, titulo, desc, color) { try { const c = canalDe(g, 'logs'); if (c) await c.send({ embeds: [bonito({ titulo, desc, color: color || COL.gris, hora: true })] }); } catch (e) { /* sin canal de logs */ } }

/* ============================================================
   Comandos
   ============================================================ */
const COMANDOS = [
  new SlashCommandBuilder().setName('construir').setDescription('(Solo el dueño) Monta o actualiza toda la comunidad: roles, canales, permisos y paneles').setDefaultMemberPermissions(P.Administrator).setDMPermission(false),
  new SlashCommandBuilder().setName('panel-tickets').setDescription('(Staff) Publica el panel de tickets en este canal').setDMPermission(false),
  new SlashCommandBuilder().setName('bug').setDescription('Reporta un fallo del juego').setDMPermission(false),
  new SlashCommandBuilder().setName('sugerencia').setDescription('Propón una mejora para el juego')
    .addStringOption((o) => o.setName('texto').setDescription('Tu idea').setRequired(true).setMaxLength(800)).setDMPermission(false),
  new SlashCommandBuilder().setName('anunciar').setDescription('(Staff) Publica una novedad, evento o aviso')
    .addStringOption((o) => o.setName('titulo').setDescription('Título').setRequired(true).setMaxLength(100))
    .addStringOption((o) => o.setName('texto').setDescription('Contenido (usa \\n para saltos de línea)').setRequired(true).setMaxLength(1800))
    .addStringOption((o) => o.setName('tipo').setDescription('Tipo de anuncio').addChoices({ name: '🆕 Novedad', value: 'novedad' }, { name: '🎉 Evento', value: 'evento' }, { name: '🔧 Mantenimiento', value: 'mantenimiento' }, { name: '⚠ Importante', value: 'importante' }))
    .addStringOption((o) => o.setName('imagen').setDescription('Enlace de una imagen (opcional)'))
    .addBooleanOption((o) => o.setName('avisar').setDescription('Avisar al rol correspondiente')).setDMPermission(false),
  new SlashCommandBuilder().setName('reto').setDescription('(Staff) Publica ahora el siguiente reto de Java').setDMPermission(false),
  new SlashCommandBuilder().setName('novedades').setDescription('(Staff) Publica ahora las novedades de la última versión del juego').setDMPermission(false),
  new SlashCommandBuilder().setName('ranking').setDescription('Mira el top 10 del ranking online del juego')
    .addStringOption((o) => o.setName('categoria').setDescription('Por qué se ordena').addChoices({ name: '⭐ Nivel y XP', value: 'xp' }, { name: '🪙 Monedas', value: 'c' }, { name: '📘 Misiones', value: 'm' }, { name: '👾 Jefes', value: 'j' }, { name: '🔥 Racha', value: 'r' }, { name: '🏆 Logros', value: 'l' })),
  new SlashCommandBuilder().setName('online').setDescription('Cuántos jugadores hay conectados ahora mismo'),
  new SlashCommandBuilder().setName('ayuda').setDescription('Qué puede hacer este bot'),
  new SlashCommandBuilder().setName('juego').setDescription('Enlaces para jugar a Reino del Código')
].map((c) => c.toJSON());

async function registrar(g) {
  if (GUILD_ID && g.id !== GUILD_ID) return;
  try { await g.commands.set(COMANDOS); } catch (e) { console.error('No se pudieron registrar los comandos en', g.name, e.message); }
}
client.once('clientReady', async () => {
  console.log('Bot listo como ' + client.user.tag);
  try { client.user.setPresence({ activities: [{ name: 'Reino del Código · /ayuda' }], status: 'online' }); } catch (e) { /* ignorar */ }
  for (const g of client.guilds.cache.values()) await registrar(g);
  for (const g of client.guilds.cache.values()) {
    try {
      const yo = g.members.me, c = cfg(g.id), ids = Object.values(c.roles || {});
      const alto = ids.map((id) => g.roles.cache.get(id)).filter((r) => r && yo && r.position >= yo.roles.highest.position);
      if (alto.length) console.warn('⚠ El rol del bot está por DEBAJO de: ' + alto.map((r) => r.name).join(', ') + '. Súbelo en Ajustes → Roles o no podré darlos.');
    } catch (e) { /* ignorar */ }
  }
  vigilarRetos();
  vigilarAuto();
});
client.on('guildCreate', registrar);
/* Rol de Aprendiz automático al entrar (si el bot tiene el permiso «Miembros del servidor» activado; si no, queda el botón de bienvenida) */
client.on('guildMemberAdd', async (m) => {
  try {
    if (GUILD_ID && m.guild.id !== GUILD_ID) return;
    const rid = cfg(m.guild.id).roles.miembro; if (!rid || m.user.bot) return;
    await m.roles.add(rid);
  } catch (e) { console.error('No pude dar el rol Aprendiz a', m.user && m.user.tag + ':', e.message); }
});

/* ============================================================
   /construir
   ============================================================ */
async function construir(i) {
  const g = i.guild, c = cfg(g.id);
  await i.deferReply({ flags: EFIMERO });
  const prog = [];
  const paso = async (t) => { prog.push(t); try { await i.editReply('🏗 Construyendo la comunidad…\n' + prog.slice(-8).join('\n')); } catch (e) { /* ignorar */ } };
  try {
    await g.roles.fetch(); await g.channels.fetch();

    /* 0) aspecto del servidor */
    try { if (!g.icon) await g.setIcon(ICONO); } catch (e) { /* sin permiso o sin red */ }
    try { await g.setDefaultMessageNotifications(1); } catch (e) { /* solo menciones */ }
    try { await g.setVerificationLevel(1); } catch (e) { /* ignorar */ }

    /* 1) roles */
    for (const r of ROLES.concat(ROLES_AUTO)) {
      let rol = (c.roles[r.k] && g.roles.cache.get(c.roles[r.k])) || g.roles.cache.find((x) => x.name === r.n);
      const datos = { name: r.n, colors: { primaryColor: r.c }, hoist: !!r.hoist, mentionable: !!r.mention, permissions: r.perms, reason: 'Reino del Código: montar comunidad' };
      rol = rol ? await rol.edit(datos) : await g.roles.create(datos);
      c.roles[r.k] = rol.id;
    }
    guardar(); await paso('✅ Roles listos (' + (ROLES.length + ROLES_AUTO.length) + ')');
    const R = c.roles;

    /* el dueño recibe el rol Fundador */
    try { const m = await g.members.fetch(OWNER_ID); await m.roles.add(R.fundador); await paso('👑 Rol Fundador asignado a ims1607'); } catch (e) { await paso('⚠ No pude darte el rol Fundador (¿estás en el servidor y el rol del bot está por encima?)'); }

    /* 2) categorías y canales */
    for (const cat of ESTRUCTURA) {
      const over = permisos(g, R, cat.tipo);
      let categoria = g.channels.cache.find((x) => x.type === ChannelType.GuildCategory && x.name === cat.n);
      categoria = categoria ? await categoria.edit({ permissionOverwrites: over }) : await g.channels.create({ name: cat.n, type: ChannelType.GuildCategory, permissionOverwrites: over });
      if (cat.k) c.canales[cat.k] = categoria.id;
      for (const ch of cat.canales) {
        const o = permisos(g, R, ch.tipo || cat.tipo);
        const nombre = ch.voz ? ch.n : norm(ch.n);
        let canal = g.channels.cache.find((x) => x.parentId === categoria.id && (x.name === nombre || x.name === ch.n));
        const base = { permissionOverwrites: o, parent: categoria.id };
        if (!ch.voz) { base.topic = ch.t || ''; base.rateLimitPerUser = ch.lento || 0; }
        if (canal) canal = await canal.edit(base);
        else canal = await g.channels.create(Object.assign({ name: nombre, type: ch.voz ? ChannelType.GuildVoice : ChannelType.GuildText }, base));
        c.canales[ch.k] = canal.id;
      }
      guardar(); await paso('📁 ' + cat.n);
    }
    await g.channels.fetch();

    /* 2b) borrar lo que el bot creó antes y ya no forma parte de la comunidad */
    const vigentes = new Set(); ESTRUCTURA.forEach((ct) => { if (ct.k) vigentes.add(ct.k); ct.canales.forEach((x) => vigentes.add(x.k)); });
    let borrados = 0;
    for (const k of Object.keys(c.canales)) {
      if (vigentes.has(k)) continue;
      const ch = g.channels.cache.get(c.canales[k]);
      if (ch) { await ch.delete('Reino del Código: simplificar comunidad').catch(() => {}); borrados++; }
      delete c.canales[k]; delete c.paneles[k];
    }
    const rolesVig = new Set(ROLES.concat(ROLES_AUTO).map((r) => r.k));
    for (const k of Object.keys(c.roles)) { if (rolesVig.has(k)) continue; const ro = g.roles.cache.get(c.roles[k]); if (ro) { await ro.delete('Reino del Código: simplificar').catch(() => {}); borrados++; } delete c.roles[k]; }
    /* categorías antiguas que se quedaron vacías */
    const nombresCat = new Set(ESTRUCTURA.map((ct) => ct.n));
    for (const ch of g.channels.cache.values()) { if (ch.type === ChannelType.GuildCategory && !nombresCat.has(ch.name) && ['DESARROLLO'].some((w) => ch.name.includes(w)) && !g.channels.cache.some((x) => x.parentId === ch.id)) { await ch.delete().catch(() => {}); borrados++; } }
    guardar(); if (borrados) await paso('🧹 Eliminados ' + borrados + ' canales o roles sobrantes');

    /* 3) paneles de cada canal (se renuevan; los reportes de bugs no se tocan) */
    await paso('✍ Publicando los paneles…');
    await publicarMensajes(g);
    guardar();

    /* 4) webhook para los reportes del juego */
    let urlHook = '';
    try {
      const cb = canalDe(g, 'reportesJuego');
      const hooks = await cb.fetchWebhooks();
      let h = hooks.find((x) => x.name === 'Reino del Código · juego');
      if (!h) h = await cb.createWebhook({ name: 'Reino del Código · juego', avatar: ICONO });
      urlHook = h.url;
    } catch (e) { await paso('⚠ No pude crear el webhook: ' + e.message); }
    await log(g, '🏗 Comunidad montada', 'Actualizada por <@' + OWNER_ID + '>.', COL.verde);
    await i.editReply('✅ **¡Comunidad lista!**\n\n' +
      '• Roles, categorías, canales, permisos y paneles creados o actualizados.\n' +
      '• Para que los reportes del juego lleguen a **#reportes-del-juego**, añade esta variable en Vercel (Settings → Environment Variables) y haz Redeploy:\n' +
      '`DISCORD_WEBHOOK_FALLOS` = ||' + (urlHook || '(no se pudo crear)') + '||\n' +
      '⚠ Esa dirección es secreta: no la compartas ni la subas a GitHub.\n\n' +
      'Puedes ejecutar /construir otra vez cuando quieras: no duplica nada y renueva los paneles.');
  } catch (e) {
    console.error(e);
    await i.editReply('❌ Algo falló: ' + recorta(e.message, 300) + '\nRevisa que el bot tenga el permiso **Administrador** y que su rol esté **por encima** de los demás.');
  }
}

/* ---------- paneles ---------- */
const TITULOS_VIEJOS = ['🤖  Comandos del bot', '🤖 Comandos', '🏰 ¡Bienvenido a Reino del Código!', '✅ Verificación', '📜 Normas del reino', '🎭 Roles', '⬇ Descargas', '🎫 Soporte', '🐞 Bugs reportados', '❔ Preguntas frecuentes', '🤖 Comandos', '🆕 Novedades del juego', '🔒 Staff'];
async function limpiarPanel(canal, id) {
  try {
    const ms = await canal.messages.fetch({ limit: 50 });
    for (const m of ms.values()) {
      if (m.author.id !== client.user.id) continue;
      const t = m.embeds[0] && m.embeds[0].title;
      if (m.id === id || (t && TITULOS_VIEJOS.indexOf(t) >= 0)) await m.delete().catch(() => {});
    }
  } catch (e) { /* sin permisos de lectura */ }
}
async function publicarMensajes(g) {
  const c = cfg(g.id), R = c.roles;
  const poner = async (k, payload) => {
    const ch = canalDe(g, k); if (!ch) return;
    await limpiarPanel(ch, c.paneles[k]);
    const m = await ch.send(payload); c.paneles[k] = m.id;
  };

  await poner('bienvenida', {
    embeds: [
      bonito({ color: COL.morado, titulo: '🏰  Bienvenido a Reino del Código', img: IMG('titulo.png'),
        desc: '### Aprende **Java** jugando\nUn RPG en **pixel art** con **8 regiones**, jefes finales y más de **60 misiones** que te enseñan programación paso a paso.\n' + LINEA }),
      bonito({ color: COL.azul, titulo: '🧭  Empieza en 3 pasos',
        desc: '**1️⃣  Verifícate** en <#' + c.canales.verificacion + '>\n**2️⃣  Lee las normas** en <#' + c.canales.normas + '>\n**3️⃣  Elige tus roles** en <#' + c.canales.roles + '> y preséntate en <#' + c.canales.presentaciones + '>',
        campos: [campo('🎮 Juega', 'En <#' + c.canales.descargas + '>', true), campo('🆘 Ayuda', 'En <#' + c.canales.tickets + '>', true), campo('🏆 Ranking', 'Prueba `/ranking`', true)] })
    ],
    components: [fila(enlace('🌐 Jugar en el navegador', WEB + '/jugar/'), enlace('⬇ Descargar la app', RELEASES), enlace('🏠 Web oficial', WEB))]
  });

  await poner('verificacion', {
    embeds: [bonito({ color: COL.verde, titulo: '✅  Verificación', mini: ICONO,
      desc: 'Para proteger la comunidad, entra al reino con un solo clic.\n\n> Al pulsar el botón aceptas las <#' + c.canales.normas + '> y obtienes el rol **' + ROLES[ROLES.length - 1].n + '**, que desbloquea todos los canales.' })],
    components: [fila(boton('ver:entrar', '🧙  Entrar al reino', ButtonStyle.Success))]
  });

  await poner('normas', {
    embeds: [bonito({ color: COL.rojo, titulo: '📜  Normas del reino', mini: ICONO,
      desc: LINEA + '\n**1 · Respeto ante todo.** Nada de insultos, acoso ni discriminación.\n**2 · Sin spam** ni publicidad sin permiso del staff.\n**3 · Juego limpio.** Prohibido hacer trampas o ayudar a hacerlas en el ranking.\n**4 · Cada tema, en su canal.**\n**5 · Privacidad.** No compartas datos personales (tuyos ni de otros).\n**6 · Aprender juntos.** Las dudas de Java van en <#' + c.canales.dudas + '>; explicar y ayudar es siempre bienvenido.\n**7 · El staff tiene la última palabra.** Si no estás de acuerdo, abre un ticket.\n' + LINEA,
      campos: [campo('⚖ Sanciones', 'Aviso → silencio → expulsión. Las faltas graves van directas a expulsión.')] })]
  });

  const menu = (id, g2) => new StringSelectMenuBuilder().setCustomId('sel:' + id).setPlaceholder(AUTO[g2].ph).setMinValues(0).setMaxValues(AUTO[g2].max)
    .addOptions(AUTO[g2].ops.map((o) => ({ label: o[2], value: o[0], description: o[3].slice(0, 100), emoji: o[1] })));
  await poner('roles', {
    embeds: [bonito({ color: COL.morado, titulo: '🎭  Elige tus roles', mini: ICONO,
      desc: 'Personaliza tu perfil con los menús de abajo. Puedes cambiarlos cuando quieras: **lo que no marques, se quita**.',
      campos: [campo('🔔 Avisos', 'Novedades del juego y retos de lógica', true), campo('🎓 Curso', 'Para encontrar compañeros', true),
        campo('🧪 Tester', 'Lo da el staff. ¿Quieres probar versiones antes que nadie? Abre un ticket.')] })],
    components: [fila(menu('notis', 'notis')), fila(menu('curso', 'curso'))]
  });

  await poner('descargas', {
    embeds: [bonito({ color: COL.azul, titulo: '⬇  Descargas', img: IMG('g-villa.jpg'),
      desc: 'Elige cómo quieres jugar. Tu partida se guarda sola y puedes llevarla a otro dispositivo con la **Nube con código** (Ajustes → Partida).',
      campos: [campo('🖥  Windows', 'App de escritorio con actualizaciones automáticas.\n_Si Windows avisa, pulsa «Más información» → «Ejecutar de todas formas»._', true),
        campo('🌐  Navegador y móvil', 'Sin instalar nada. En el móvil, «Añadir a pantalla de inicio» para usarlo como app.', true)] })],
    components: [fila(enlace('⬇ Descargar para Windows', RELEASES), enlace('🌐 Jugar ahora', WEB + '/jugar/'))]
  });

  await poner('tickets', {
    embeds: [bonito({ color: COL.morado, titulo: '🎫  Centro de soporte', mini: ICONO,
      desc: 'Abre un **ticket privado** con el staff. Solo tú y el equipo veréis el canal.\n' + LINEA,
      campos: [campo('Úsalo para', '• Problemas con tu cuenta o partida\n• Reportar a alguien\n• Dudas con el servidor\n• Solicitar el rol Tester', true),
        campo('No lo uses para', '• Fallos del juego → mejor `/bug`\n• Dudas de Java → <#' + c.canales.dudas + '>\n• Ideas → `/sugerencia`', true)] })],
    components: [fila(boton('ticket:abrir', '🎫  Abrir ticket', ButtonStyle.Primary))]
  });

  await poner('bugs', {
    embeds: [bonito({ color: COL.naranja, titulo: '🐞  Bugs reportados', mini: ICONO,
      desc: 'Aquí aparecen los fallos enviados con `/bug` y los que se reportan desde dentro del juego (Ajustes → Información → Reportar un fallo).\n\nEl staff marca el estado de cada uno:\n🔴 Abierto  ·  🟡 En curso  ·  ✅ Resuelto  ·  ⚪ Descartado' })]
  });

  await poner('faq', {
    embeds: [bonito({ color: COL.azul, titulo: '❔  Preguntas frecuentes', mini: ICONO,
      campos: [
        campo('🛡 Windows dice que no se fía del ejecutable', 'Es normal con apps nuevas sin firma de pago. Pulsa **Más información → Ejecutar de todas formas**.'),
        campo('💾 ¿Pierdo mi partida?', 'Se guarda sola. Usa **Ajustes → Partida → Nube con código** para pasarla a otro dispositivo.'),
        campo('🏆 ¿Cómo salgo en el ranking?', '**Clasificación → Ranking online → Publicar mi puntuación**.'),
        campo('📱 ¿Hay versión móvil?', 'Sí: abre la web en el móvil y añádela a la pantalla de inicio.'),
        campo('🐞 He encontrado un fallo', 'Usa `/bug` aquí o **Ajustes → Reportar un fallo** en el juego.')] })]
  });

  await poner('novedades', {
    embeds: [bonito({ color: COL.verde, titulo: '🆕  Novedades del juego', mini: ICONO,
      desc: 'Aquí se publica cada versión nueva.\n\n> Activa el aviso **📢 Novedades** en <#' + c.canales.roles + '> para que te mencionemos.' })]
  });

  await poner('staffChat', {
    embeds: [bonito({ color: COL.gris, titulo: '🔒  Zona de staff', mini: ICONO,
      desc: 'Canal privado del equipo.\n\n• Las transcripciones de los tickets cerrados van a <#' + c.canales.logs + '>.\n• Los fallos enviados desde el juego llegan a <#' + c.canales.reportesJuego + '>.\n• Anuncia con `/anunciar`.' })]
  });
  void R;
}

/* ============================================================
   Roles automáticos (menús del canal #roles)
   ============================================================ */
async function menuRoles(i) {
  const grupo = i.customId.split(':')[1], def = AUTO[grupo]; if (!def) return;
  const R = cfg(i.guild.id).roles, quitar = [], poner = [], eleg = [];
  def.ops.forEach((o) => {
    const rid = R[o[0]]; if (!rid) return;
    const quiere = i.values.indexOf(o[0]) >= 0, tiene = i.member.roles.cache.has(rid);
    if (quiere) eleg.push(o[1] + ' ' + o[2]);
    if (quiere && !tiene) poner.push(rid);
    if (!quiere && tiene) quitar.push(rid);
  });
  if (!Object.keys(R).length) return i.reply({ content: 'El servidor aún no está montado.', flags: EFIMERO });
  try { if (poner.length) await i.member.roles.add(poner); if (quitar.length) await i.member.roles.remove(quitar); } catch (e) { console.error('Roles automáticos:', e.message); return i.reply({ content: '⚠ No puedo darte ese rol: en Ajustes del servidor → Roles, arrastra el rol del bot por encima de los roles del reino.', flags: EFIMERO }); }
  return i.reply({ flags: EFIMERO, embeds: [bonito({ color: COL.verde, titulo: '✅  Roles actualizados', desc: eleg.length ? eleg.join('\n') : 'No tienes ningún rol de este grupo.' })] });
}

/* ============================================================
   Tickets
   ============================================================ */
function modalTicket() {
  return new ModalBuilder().setCustomId('ticket:nuevo').setTitle('Abrir ticket').addComponents(
    fila(new TextInputBuilder().setCustomId('asunto').setLabel('Asunto').setStyle(TextInputStyle.Short).setMaxLength(80).setRequired(true)),
    fila(new TextInputBuilder().setCustomId('detalle').setLabel('Cuéntanos qué necesitas').setStyle(TextInputStyle.Paragraph).setMaxLength(1500).setRequired(true))
  );
}
async function crearTicket(i) {
  const g = i.guild, c = cfg(g.id), R = c.roles, cat = c.canales.catTickets;
  if (!cat || !R.mod) return i.reply({ content: 'El servidor aún no está montado. El dueño debe ejecutar /construir.', flags: EFIMERO });
  await i.deferReply({ flags: EFIMERO });
  await g.channels.fetch();
  const abierto = g.channels.cache.find((x) => x.parentId === cat && x.topic === 'ticket:' + i.user.id);
  if (abierto) return i.editReply('Ya tienes un ticket abierto: ' + abierto.toString());
  const staff = [R.fundador, R.mod].map((id) => ow(id, VER.concat(ESC, [P.ManageMessages])));
  const slug = norm(i.user.username).replace(/[^a-z0-9-_]/g, '').slice(0, 20) || 'usuario';
  const canal = await g.channels.create({
    name: '🎫┃' + slug, type: ChannelType.GuildText, parent: cat, topic: 'ticket:' + i.user.id,
    permissionOverwrites: [ow(g.roles.everyone.id, [], [P.ViewChannel]), ow(i.user.id, VER.concat(ESC)), ow(client.user.id, VER.concat(ESC, [P.ManageChannels]))].concat(staff)
  });
  const e = bonito({ color: COL.morado, autor: i.user.username, autorIcono: i.user.displayAvatarURL(), titulo: '🎫  ' + recorta(i.fields.getTextInputValue('asunto'), 80),
    desc: recorta(i.fields.getTextInputValue('detalle'), 1500), mini: i.user.displayAvatarURL(), hora: true,
    campos: [campo('👤 Abierto por', '<@' + i.user.id + '>', true), campo('📌 Estado', '🟢 Abierto', true), campo('⏱ Respuesta', 'El staff te atenderá en cuanto pueda.', true)] });
  await canal.send({ content: '<@' + i.user.id + '> <@&' + R.mod + '>', embeds: [e], components: [fila(boton('ticket:cerrar', '🔒  Cerrar ticket', ButtonStyle.Danger))] });
  await log(g, '🎫 Ticket abierto', '<@' + i.user.id + '> abrió ' + canal.toString(), COL.azul);
  await i.editReply('✅ Ticket creado: ' + canal.toString());
}
async function cerrarTicket(i) {
  const canal = i.channel, g = i.guild, due = (canal.topic || '').replace('ticket:', '');
  if (!(canal.topic || '').startsWith('ticket:')) return i.reply({ content: 'Esto no es un ticket.', flags: EFIMERO });
  if (!(esStaff(i.member) || i.user.id === due)) return i.reply({ content: 'Solo el staff o quien abrió el ticket puede cerrarlo.', flags: EFIMERO });
  await i.reply({ embeds: [bonito({ color: COL.rojo, titulo: '🔒  Cerrando el ticket', desc: 'Guardando la transcripción… este canal se borrará en unos segundos.' })] });
  let texto = 'Transcripción de ' + canal.name + '\n\n';
  try {
    let todos = [], ultimo;
    for (let n = 0; n < 5; n++) { const lote = await canal.messages.fetch({ limit: 100, before: ultimo }); if (!lote.size) break; todos = todos.concat([...lote.values()]); ultimo = lote.last().id; }
    todos.reverse().forEach((m) => { texto += '[' + m.createdAt.toISOString() + '] ' + m.author.tag + ': ' + (m.content || (m.embeds.length ? '(embed: ' + (m.embeds[0].title || '') + ')' : '')) + (m.attachments.size ? ' ' + [...m.attachments.values()].map((a) => a.url).join(' ') : '') + '\n'; });
  } catch (e) { texto += '(no se pudo leer el historial)\n'; }
  try {
    const lg = canalDe(g, 'logs');
    if (lg) await lg.send({ embeds: [bonito({ color: COL.rojo, titulo: '🔒 Ticket cerrado', hora: true, campos: [campo('Canal', canal.name, true), campo('Abierto por', '<@' + due + '>', true), campo('Cerrado por', '<@' + i.user.id + '>', true)] })], files: [new AttachmentBuilder(Buffer.from(texto, 'utf8'), { name: canal.name.replace(/[^a-z0-9-_]/gi, '') + '.txt' })] });
  } catch (e) { /* sin logs */ }
  setTimeout(() => canal.delete('Ticket cerrado').catch(() => {}), 4000);
}

/* ============================================================
   Bugs
   ============================================================ */
const ESTADOS = { abierto: ['🔴 Abierto', COL.rojo], curso: ['🟡 En curso', COL.naranja], resuelto: ['✅ Resuelto', COL.verde], descartado: ['⚪ Descartado', COL.gris] };
function botonesBug() {
  return fila(boton('bug:curso', '🟡 En curso', ButtonStyle.Secondary), boton('bug:resuelto', '✅ Resuelto', ButtonStyle.Success), boton('bug:descartado', '⚪ Descartar', ButtonStyle.Secondary));
}
function modalBug() {
  return new ModalBuilder().setCustomId('bug:nuevo').setTitle('Reportar un fallo').addComponents(
    fila(new TextInputBuilder().setCustomId('resumen').setLabel('¿Qué ha pasado? (resumen)').setStyle(TextInputStyle.Short).setMaxLength(100).setRequired(true)),
    fila(new TextInputBuilder().setCustomId('pasos').setLabel('Pasos para que ocurra').setStyle(TextInputStyle.Paragraph).setMaxLength(1000).setRequired(true)),
    fila(new TextInputBuilder().setCustomId('version').setLabel('Versión y dónde juegas (app / web / móvil)').setStyle(TextInputStyle.Short).setMaxLength(60).setRequired(false))
  );
}
async function nuevoBug(i) {
  const canal = canalDe(i.guild, 'bugs');
  if (!canal) return i.reply({ content: 'El servidor aún no está montado. El dueño debe ejecutar /construir.', flags: EFIMERO });
  const c = cfg(i.guild.id); c.bugs++; guardar();
  const resumen = recorta(i.fields.getTextInputValue('resumen'), 90);
  const e = bonito({ color: ESTADOS.abierto[1], autor: i.user.username, autorIcono: i.user.displayAvatarURL(), titulo: '🐞  #' + c.bugs + ' · ' + resumen, hora: true, mini: i.user.displayAvatarURL(),
    desc: '**Pasos para reproducirlo**\n' + recorta(i.fields.getTextInputValue('pasos'), 1000),
    campos: [campo('📌 Estado', ESTADOS.abierto[0], true), campo('💻 Plataforma / versión', recorta(i.fields.getTextInputValue('version') || 'No indicada', 60), true), campo('👤 Reportado por', '<@' + i.user.id + '>', true)] });
  const m = await canal.send({ embeds: [e], components: [botonesBug()] });
  try { await m.startThread({ name: 'Bug #' + c.bugs + ': ' + recorta(resumen, 60) }); } catch (err) { /* sin permiso de hilos */ }
  await i.reply({ flags: EFIMERO, embeds: [bonito({ color: COL.verde, titulo: '✅  ¡Gracias por avisar!', desc: 'Tu reporte **#' + c.bugs + '** ya está en ' + m.url + '. Te avisaremos cuando cambie de estado.' })] });
}
async function estadoBug(i, est) {
  if (!esStaff(i.member)) return i.reply({ content: 'Solo el staff puede cambiar el estado.', flags: EFIMERO });
  const e = EmbedBuilder.from(i.message.embeds[0]).setColor(ESTADOS[est][1]);
  e.setFields(e.data.fields.map((f) => (f.name === '📌 Estado' ? { name: '📌 Estado', value: ESTADOS[est][0] + ' · ' + i.user.username, inline: true } : f)));
  await i.update({ embeds: [e], components: est === 'resuelto' || est === 'descartado' ? [] : [botonesBug()] });
}

/* ============================================================
   Anuncios
   ============================================================ */
const TIPOS = {
  novedad: { ico: '🆕', color: COL.morado, rol: 'novedades' }, evento: { ico: '🎉', color: COL.oro, rol: 'novedades' },
  mantenimiento: { ico: '🔧', color: COL.naranja, rol: 'novedades' }, importante: { ico: '⚠', color: COL.rojo, rol: 'novedades' }
};


/* ============================================================
   Retos diarios de Java (solo lo básico: variables, condicionales y bucles; sin objetos)
   ============================================================ */
const NIVELES = { 1: ['🟢 Nivel 1 · Lógica básica', COL.verde], 2: ['🟡 Nivel 2 · Condicionales', COL.oro], 3: ['🔴 Nivel 3 · Bucles', COL.rojo] };
const RETOS = [
  { n: 1, t: 'El doble', e: 'Guarda el número 7 en una variable y muestra su doble por pantalla.', ej: 'Salida: 14', p: 'Multiplica la variable por 2 dentro del println.', s: 'int numero = 7;\nSystem.out.println(numero * 2);' },
  { n: 1, t: 'Área del rectángulo', e: 'Un rectángulo mide 8 de base y 5 de altura. Calcula y muestra su área.', ej: 'Salida: 40', p: 'Área = base * altura.', s: 'int base = 8;\nint altura = 5;\nSystem.out.println(base * altura);' },
  { n: 1, t: 'Cambio de variables', e: 'Tienes a = 3 y b = 9. Intercambia sus valores y muestra a y b.', ej: 'Salida: 9 3', p: 'Necesitas una tercera variable auxiliar.', s: 'int a = 3;\nint b = 9;\nint aux = a;\na = b;\nb = aux;\nSystem.out.println(a + " " + b);' },
  { n: 1, t: 'Resto y cociente', e: 'Divide 17 entre 5 y muestra el cociente entero y el resto.', ej: 'Salida: 3 2', p: 'Con enteros, / da el cociente y % da el resto.', s: 'int x = 17;\nint y = 5;\nSystem.out.println((x / y) + " " + (x % y));' },
  { n: 1, t: 'De Celsius a Fahrenheit', e: 'Convierte 20 grados Celsius a Fahrenheit. Fórmula: F = C * 9 / 5 + 32.', ej: 'Salida: 68', p: 'Respeta el orden de las operaciones.', s: 'int c = 20;\nint f = c * 9 / 5 + 32;\nSystem.out.println(f);' },
  { n: 1, t: 'Media de tres notas', e: 'Tienes las notas 6, 8 y 10. Muestra la media (con decimales si hace falta).', ej: 'Salida: 8.0', p: 'Usa double para que no se pierdan los decimales.', s: 'double media = (6 + 8 + 10) / 3.0;\nSystem.out.println(media);' },
  { n: 1, t: 'Unir texto', e: 'Con las variables nombre = "Ana" y edad = 15, muestra: Ana tiene 15 años.', ej: 'Salida: Ana tiene 15 años', p: 'Concatena con +.', s: 'String nombre = "Ana";\nint edad = 15;\nSystem.out.println(nombre + " tiene " + edad + " años");' },
  { n: 2, t: '¿Par o impar?', e: 'Dado un número, muestra "par" si es par y "impar" si no lo es. Prueba con 13.', ej: 'Salida: impar', p: 'Un número es par si el resto de dividirlo entre 2 es 0.', s: 'int n = 13;\nif (n % 2 == 0) {\n    System.out.println("par");\n} else {\n    System.out.println("impar");\n}' },
  { n: 2, t: 'Mayor de dos', e: 'Dados a = 14 y b = 9, muestra cuál es el mayor.', ej: 'Salida: 14', p: 'Compara con if y else.', s: 'int a = 14;\nint b = 9;\nif (a > b) {\n    System.out.println(a);\n} else {\n    System.out.println(b);\n}' },
  { n: 2, t: 'Aprobado o suspenso', e: 'Con una nota de 4.7 muestra "aprobado" si es 5 o más y "suspenso" si no.', ej: 'Salida: suspenso', p: 'Compara la nota con 5.', s: 'double nota = 4.7;\nif (nota >= 5) {\n    System.out.println("aprobado");\n} else {\n    System.out.println("suspenso");\n}' },
  { n: 2, t: 'Mayor de tres', e: 'Dados 4, 11 y 7, muestra el mayor de los tres.', ej: 'Salida: 11', p: 'Guarda el mayor en una variable y ve comparando.', s: 'int a = 4, b = 11, c = 7;\nint mayor = a;\nif (b > mayor) {\n    mayor = b;\n}\nif (c > mayor) {\n    mayor = c;\n}\nSystem.out.println(mayor);' },
  { n: 2, t: 'Calificación', e: 'Con una nota de 0 a 10 muestra: "suspenso" (menos de 5), "aprobado" (5 a 6.9), "notable" (7 a 8.9) o "sobresaliente" (9 o más). Prueba con 7.5.', ej: 'Salida: notable', p: 'Encadena if / else if / else, de mayor a menor.', s: 'double nota = 7.5;\nif (nota >= 9) {\n    System.out.println("sobresaliente");\n} else if (nota >= 7) {\n    System.out.println("notable");\n} else if (nota >= 5) {\n    System.out.println("aprobado");\n} else {\n    System.out.println("suspenso");\n}' },
  { n: 2, t: 'Año bisiesto', e: 'Un año es bisiesto si es múltiplo de 4, salvo que sea múltiplo de 100 y no de 400. Comprueba 1900.', ej: 'Salida: no bisiesto', p: 'Combina condiciones con && y ||.', s: 'int anio = 1900;\nif ((anio % 4 == 0 && anio % 100 != 0) || anio % 400 == 0) {\n    System.out.println("bisiesto");\n} else {\n    System.out.println("no bisiesto");\n}' },
  { n: 3, t: 'Del 1 al 10', e: 'Muestra los números del 1 al 10, uno por línea.', ej: 'Salida: 1, 2, 3 … 10', p: 'Un for desde 1 hasta 10.', s: 'for (int i = 1; i <= 10; i++) {\n    System.out.println(i);\n}' },
  { n: 3, t: 'Suma hasta N', e: 'Suma todos los números del 1 al 100 y muestra el resultado.', ej: 'Salida: 5050', p: 'Acumula en una variable que empieza en 0.', s: 'int suma = 0;\nfor (int i = 1; i <= 100; i++) {\n    suma = suma + i;\n}\nSystem.out.println(suma);' },
  { n: 3, t: 'Tabla del 7', e: 'Muestra la tabla de multiplicar del 7 (de 7 x 1 a 7 x 10).', ej: 'Salida: 7 x 1 = 7 … 7 x 10 = 70', p: 'Usa i como multiplicador dentro de un for.', s: 'for (int i = 1; i <= 10; i++) {\n    System.out.println("7 x " + i + " = " + (7 * i));\n}' },
  { n: 3, t: 'Solo los pares', e: 'Muestra los números pares entre 1 y 20.', ej: 'Salida: 2 4 6 … 20', p: 'Comprueba i % 2 == 0 o salta de dos en dos.', s: 'for (int i = 1; i <= 20; i++) {\n    if (i % 2 == 0) {\n        System.out.println(i);\n    }\n}' },
  { n: 3, t: 'Cuenta atrás', e: 'Muestra una cuenta atrás desde 10 hasta 1 y al final escribe "¡Despegue!".', ej: 'Salida: 10, 9 … 1, ¡Despegue!', p: 'El for puede decrementar con i--.', s: 'for (int i = 10; i >= 1; i--) {\n    System.out.println(i);\n}\nSystem.out.println("¡Despegue!");' },
  { n: 3, t: 'Factorial', e: 'Calcula el factorial de 5 (5 x 4 x 3 x 2 x 1) y muéstralo.', ej: 'Salida: 120', p: 'Multiplica en un acumulador que empieza en 1.', s: 'int resultado = 1;\nfor (int i = 1; i <= 5; i++) {\n    resultado = resultado * i;\n}\nSystem.out.println(resultado);' },
  { n: 3, t: 'Dígitos de un número', e: 'Cuenta cuántas cifras tiene el número 48215 usando un while.', ej: 'Salida: 5', p: 'Divide entre 10 hasta que llegue a 0 y cuenta las veces.', s: 'int n = 48215;\nint cifras = 0;\nwhile (n > 0) {\n    n = n / 10;\n    cifras++;\n}\nSystem.out.println(cifras);' },
  { n: 3, t: 'Múltiplos de 3 o 5', e: 'Suma todos los números del 1 al 50 que sean múltiplos de 3 o de 5.', ej: 'Salida: 593', p: 'Dentro del for, un if con || y un acumulador.', s: 'int suma = 0;\nfor (int i = 1; i <= 50; i++) {\n    if (i % 3 == 0 || i % 5 == 0) {\n        suma = suma + i;\n    }\n}\nSystem.out.println(suma);' },
  { n: 3, t: '¿Es primo?', e: 'Comprueba si el 29 es primo y muestra "primo" o "no primo".', ej: 'Salida: primo', p: 'Prueba a dividirlo entre todos los números de 2 a n-1.', s: 'int n = 29;\nboolean primo = true;\nfor (int i = 2; i < n; i++) {\n    if (n % i == 0) {\n        primo = false;\n    }\n}\nif (primo) {\n    System.out.println("primo");\n} else {\n    System.out.println("no primo");\n}' }
];
const HORA_RETO = parseInt(process.env.RETO_HORA || '18', 10); /* hora de Madrid a la que sale el reto diario */
function ahoraMadrid() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false }).formatToParts(new Date());
  const g = (t) => p.find((x) => x.type === t).value;
  return { fecha: g('year') + '-' + g('month') + '-' + g('day'), hora: parseInt(g('hour'), 10) % 24 };
}
function embedReto(i, hechos) {
  const r = RETOS[i], nv = NIVELES[r.n];
  return bonito({ color: nv[1], titulo: '🧩  Reto #' + (i + 1) + ' · ' + r.t, mini: ICONO,
    desc: '**' + nv[0] + '**\n\n' + r.e + '\n\n```\n' + r.ej + '\n```\nEscríbelo en NetBeans y pruébalo. Cuando lo tengas, pulsa **«Lo he resuelto»**.',
    campos: [campo('✅ Resuelto por', hechos + ' ' + (hechos === 1 ? 'persona' : 'personas'), true), campo('💬 Comenta', 'En el hilo de este mensaje', true)], hora: true, pie: 'Reino del Código · Reto diario' });
}
const botonesReto = (i) => fila(boton('reto:pista:' + i, '💡 Pista', ButtonStyle.Secondary), boton('reto:hecho:' + i, '✅ Lo he resuelto', ButtonStyle.Success), boton('reto:sol:' + i, '🔓 Ver solución', ButtonStyle.Danger));
async function publicarReto(g, forzar) {
  const c = cfg(g.id), canal = canalDe(g, 'retos'); if (!canal) return false;
  const hoy = ahoraMadrid().fecha;
  if (!forzar && c.retoFecha === hoy) return false;
  c.reto = typeof c.reto === 'number' ? (c.reto + 1) % RETOS.length : 0;
  c.retoFecha = hoy; c.hechos = c.hechos || {}; c.hechos[c.reto] = [];
  const rid = c.roles.retos;
  const m = await canal.send({ content: rid ? '<@&' + rid + '>' : undefined, allowedMentions: { roles: rid ? [rid] : [] }, embeds: [embedReto(c.reto, 0)], components: [botonesReto(c.reto)] });
  try { await m.startThread({ name: 'Reto #' + (c.reto + 1) + ': ' + RETOS[c.reto].t }); } catch (e) { /* sin permiso de hilos */ }
  guardar(); return true;
}
function vigilarRetos() {
  const tic = async () => {
    const a = ahoraMadrid(); if (a.hora < HORA_RETO) return;
    for (const g of client.guilds.cache.values()) { if (GUILD_ID && g.id !== GUILD_ID) continue; try { await publicarReto(g, false); } catch (e) { console.error('Reto diario:', e.message); } }
  };
  setInterval(tic, 5 * 60 * 1000); setTimeout(tic, 20000);
}
async function botonReto(i) {
  const [, acc, n] = i.customId.split(':'), idx = parseInt(n, 10), r = RETOS[idx];
  if (!r) return i.reply({ content: 'Este reto ya no existe.', flags: EFIMERO });
  if (acc === 'pista') return i.reply({ flags: EFIMERO, embeds: [bonito({ color: COL.oro, titulo: '💡  Pista', desc: r.p })] });
  if (acc === 'sol') return i.reply({ flags: EFIMERO, embeds: [bonito({ color: COL.azul, titulo: '🔓  Solución · ' + r.t, desc: '```java\n' + r.s + '\n```\nHay más de una forma de hacerlo: si la tuya funciona, también vale.' })] });
  if (acc === 'hecho') {
    const c = cfg(i.guild.id); c.hechos = c.hechos || {}; const lista = (c.hechos[idx] = c.hechos[idx] || []);
    if (lista.indexOf(i.user.id) >= 0) return i.reply({ content: 'Ya lo habías marcado. ¡Bien hecho! 🎉', flags: EFIMERO });
    lista.push(i.user.id); guardar();
    return i.update({ embeds: [embedReto(idx, lista.length)] });
  }
}


/* ============================================================
   Automatismos: novedades de cada versión y ranking semanal (sin que tengas que hacer nada)
   ============================================================ */
const vm = require('vm');
/* lee del propio juego (web desplegada) la lista de novedades por versión */
async function leerUna(url) {
  const r = await fetch(url + '?t=' + Date.now(), { headers: { 'Cache-Control': 'no-cache' } }); if (!r.ok) throw new Error(url + ' ' + r.status);
  const t = await r.text(), m = t.match(/var VERSIONES = (\[[\s\S]*?\n  \]);\s*\n\s*var VERSION_NOVEDADES/);
  if (!m) throw new Error('no se encontró VERSIONES en ' + url);
  const v = vm.runInNewContext('(' + m[1] + ')', {}, { timeout: 500 });
  if (!Array.isArray(v) || !v.length) throw new Error('VERSIONES vacío');
  return v;
}
/* Lee del juego desplegado y también de GitHub (sale antes que Vercel): se queda con la versión más alta */
async function leerVersiones() {
  const fuentes = [WEB + '/jugar/js/rpg/extras.js', 'https://raw.githubusercontent.com/ims1607Clase/tienda-java/main/src/js/rpg/extras.js'];
  const ok = [];
  for (const u of fuentes) { try { ok.push(await leerUna(u)); } catch (e) { console.error('Versiones:', e.message); } }
  if (!ok.length) throw new Error('no pude leer las novedades de ninguna fuente');
  ok.sort((x, y) => (parseInt(y[0].v, 10) || 0) - (parseInt(x[0].v, 10) || 0));
  return ok[0];
}
async function publicarNovedades(g, forzar) {
  const c = cfg(g.id), canal = canalDe(g, 'novedades'); if (!canal) return false;
  const vers = await leerVersiones(), nueva = vers[0];
  if (!forzar && c.novedadesV === nueva.v) return false;
  const rid = c.roles.novedades;
  await canal.send({
    content: rid ? '<@&' + rid + '>' : undefined, allowedMentions: { roles: rid ? [rid] : [] },
    embeds: [bonito({ color: COL.verde, titulo: '🆕  Versión ' + nueva.v + ' · ' + nueva.titulo, img: IMG('g-villa.jpg'), hora: true,
      desc: nueva.items.map((x) => '> ' + x).join('\n\n').slice(0, 4000),
      campos: [campo('🌐 Web y móvil', 'Ya disponible: recarga la página.', true), campo('🖥 App de Windows', 'Se actualiza sola: acepta el aviso dentro del juego.', true)] })],
    components: [fila(enlace('🎮 Jugar ahora', WEB + '/jugar/'), enlace('⬇ Descargar la app', RELEASES))]
  });
  c.novedadesV = nueva.v; guardar(); return true;
}
async function publicarRankingSemanal(g) {
  const c = cfg(g.id), canal = canalDe(g, 'ranking'); if (!canal) return false;
  const a = ahoraMadrid(), dow = new Date(a.fecha + 'T12:00:00Z').getUTCDay();
  if (dow !== 1 || a.hora < 10 || c.rankSemana === a.fecha) return false; /* los lunes a partir de las 10:00 */
  c.rankSemana = a.fecha; guardar();
  const pide = async (cat) => { const r = await fetch(API + 'ranking?cat=' + cat); if (!r.ok) throw new Error('ranking ' + r.status); return r.json(); };
  const [xp, rk, mo] = await Promise.all([pide('xp'), pide('r'), pide('c')]);
  if (!xp.top.length) return false;
  const med = ['🥇', '🥈', '🥉'];
  const lista = (top, f) => top.slice(0, 3).map((p, n) => med[n] + ' **' + p.n + '** · ' + f(p)).join('\n') || '—';
  await canal.send({ embeds: [bonito({ color: COL.oro, titulo: '🏆  Ranking de la semana', img: IMG('g-clas.jpg'), hora: true,
    desc: 'Así empieza la semana en el reino. ¿Quién subirá al podio?',
    campos: [campo('⭐ Nivel y XP', lista(xp.top, (p) => 'Nv ' + p.nv + ' · ' + p.xp + ' XP')), campo('🔥 Mejor racha', lista(rk.top, (p) => p.r + ' días')), campo('🪙 Más monedas', lista(mo.top, (p) => (p.c || 0) + ' monedas'))],
    pie: xp.total + ' jugadores · Publica tu puntuación en el juego para entrar' })], components: [fila(enlace('🎮 Jugar y subir', WEB + '/jugar/'))] });
  return true;
}
function vigilarAuto() {
  const tic = async () => {
    for (const g of client.guilds.cache.values()) {
      if (GUILD_ID && g.id !== GUILD_ID) continue;
      try { await publicarNovedades(g, false); } catch (e) { console.error('Novedades automáticas:', e.message); }
      try { await publicarRankingSemanal(g); } catch (e) { console.error('Ranking semanal:', e.message); }
    }
  };
  setInterval(tic, 5 * 60 * 1000); setTimeout(tic, 20000);
}

/* ============================================================
   Interacciones
   ============================================================ */
client.on('interactionCreate', async (i) => {
  try {
    if (GUILD_ID && i.guildId && i.guildId !== GUILD_ID) return;
    if (i.isChatInputCommand()) {
      switch (i.commandName) {
        case 'construir':
          if (!esOwner(i.user)) return i.reply({ content: '⛔ Este comando es solo para el dueño del bot.', flags: EFIMERO });
          return construir(i);
        case 'panel-tickets': {
          if (!esStaff(i.member)) return i.reply({ content: 'Solo el staff.', flags: EFIMERO });
          await i.channel.send({ embeds: [bonito({ color: COL.morado, titulo: '🎫  Centro de soporte', desc: 'Pulsa el botón para abrir un **ticket privado** con el staff.' })], components: [fila(boton('ticket:abrir', '🎫  Abrir ticket'))] });
          return i.reply({ content: 'Panel publicado.', flags: EFIMERO });
        }
        case 'novedades': {
          if (!esStaff(i.member)) return i.reply({ content: 'Solo el staff.', flags: EFIMERO });
          await i.deferReply({ flags: EFIMERO });
          try { const ok = await publicarNovedades(i.guild, true); return i.editReply(ok ? '✅ Novedades publicadas.' : 'No encuentro el canal de novedades. Ejecuta /construir.'); }
          catch (e) { return i.editReply('No pude leer las novedades del juego: ' + e.message); }
        }
        case 'reto': {
          if (!esStaff(i.member)) return i.reply({ content: 'Solo el staff.', flags: EFIMERO });
          const ok = await publicarReto(i.guild, true);
          return i.reply({ content: ok ? '✅ Reto publicado en ' + canalDe(i.guild, 'retos') : 'No encuentro el canal de retos. Ejecuta /construir.', flags: EFIMERO });
        }
        case 'bug': return i.showModal(modalBug());
        case 'sugerencia': {
          const canal = canalDe(i.guild, 'sugerencias') || i.channel;
          const m = await canal.send({ embeds: [bonito({ color: COL.oro, autor: i.user.username, autorIcono: i.user.displayAvatarURL(), titulo: '💡  Sugerencia', desc: recorta(i.options.getString('texto'), 800), mini: i.user.displayAvatarURL(), hora: true, pie: 'Vota con 👍 o 👎' })] });
          await m.react('👍'); await m.react('👎');
          return i.reply({ content: '✅ Sugerencia publicada: ' + m.url, flags: EFIMERO });
        }
        case 'anunciar': {
          if (!esStaff(i.member)) return i.reply({ content: 'Solo el staff.', flags: EFIMERO });
          const t = TIPOS[i.options.getString('tipo') || 'novedad'], c = cfg(i.guild.id), R = c.roles;
          const canal = canalDe(i.guild, i.options.getString('tipo') === 'evento' || i.options.getString('tipo') === 'importante' ? 'anuncios' : 'novedades') || i.channel, rid = R[t.rol];
          const img0 = i.options.getString('imagen'), img = img0 && /^https:\/\/\S{4,500}$/.test(img0) ? img0 : null;
          const aviso = i.options.getBoolean('avisar') && rid ? '<@&' + rid + '>' : undefined;
          await canal.send({ content: aviso, allowedMentions: { roles: rid ? [rid] : [] }, embeds: [bonito({ color: t.color, titulo: t.ico + '  ' + i.options.getString('titulo'), desc: i.options.getString('texto').replace(/\\n/g, '\n'), img: img && /^https?:\/\//.test(img) ? img : undefined, hora: true })] });
          return i.reply({ content: '✅ Publicado en ' + canal.toString(), flags: EFIMERO });
        }
        case 'ranking': {
          await i.deferReply();
          try {
            const cat = i.options.getString('categoria') || 'xp';
            const NOM = { xp: '⭐ Nivel y XP', c: '🪙 Monedas', m: '📘 Misiones', j: '👾 Jefes', r: '🔥 Racha', l: '🏆 Logros' };
            const r = await fetch(API + 'ranking?cat=' + cat); const j = await r.json();
            if (!r.ok) return i.editReply(j.error || 'No se pudo cargar el ranking.');
            if (!j.top.length) return i.editReply({ embeds: [bonito({ color: COL.oro, titulo: '🏆  Ranking', desc: 'Aún no hay nadie. **¡Sé el primero!**\nDesde el juego: Clasificación → Ranking online → Publicar.' })] });
            const med = ['🥇', '🥈', '🥉'];
            const txt = j.top.slice(0, 10).map((p, n) => (med[n] || '`' + String(n + 1).padStart(2, ' ') + '`') + '  **' + p.n + '**  ·  Nv ' + p.nv + '  ·  ' + p.xp + ' XP\n┗ 🪙 ' + (p.c || 0) + '  📘 ' + p.m + '/63  👾 ' + p.j + '/8  🔥 ' + p.r + '  🏆 ' + (p.l || 0)).join('\n');
            return i.editReply({ embeds: [bonito({ color: COL.oro, titulo: '🏆  Ranking · ' + NOM[cat], desc: txt, img: IMG('g-clas.jpg'), pie: j.total + ' jugadores en el ranking · Reino del Código', hora: true })], components: [fila(enlace('🎮 Jugar y subir en el ranking', WEB + '/jugar/'))] });
          } catch (e) { return i.editReply('No pude conectar con el juego.'); }
        }
        case 'online': {
          await i.deferReply();
          try {
            const j = await (await fetch(API + 'online')).json();
            return i.editReply({ embeds: [bonito({ color: COL.verde, titulo: '🟢  ' + (j.web + j.app) + ' jugando ahora', campos: [campo('🌐 Web y móvil', j.web, true), campo('🖥 App de escritorio', j.app, true)], hora: true })] });
          } catch (e) { return i.editReply('No pude conectar con el juego.'); }
        }
        case 'juego':
          return i.reply({ embeds: [bonito({ color: COL.morado, titulo: '🎮  Jugar a Reino del Código', img: IMG('g-noche.jpg'), desc: 'Un RPG en pixel art para **aprender Java jugando**. Gratis, en tu navegador, en el móvil o en Windows.' })], components: [fila(enlace('🌐 Jugar ahora', WEB + '/jugar/'), enlace('⬇ App de Windows', RELEASES), enlace('🏠 Web', WEB))] });
        case 'ayuda':
          return i.reply({ flags: EFIMERO, embeds: [bonito({ color: COL.morado, titulo: '🤖  Qué puedo hacer', mini: ICONO,
            campos: [campo('Para todos', '`/ranking` · top del juego\n`/online` · jugadores conectados\n`/juego` · enlaces para jugar\n`/sugerencia` · propón una mejora\n`/bug` · reporta un fallo'),
              campo('Para el staff', '`/anunciar` · publicar una novedad o aviso\n`/panel-tickets` · panel de tickets\n`/reto` · publicar un reto ahora'),
              campo('Soporte', 'Abre un ticket en el canal de soporte.')] })] });
        default: return;
      }
    }
    if (i.isStringSelectMenu() && i.customId.startsWith('sel:')) return menuRoles(i);
    if (i.isButton()) {
      const id = i.customId;
      if (id === 'ver:entrar') {
        const rid = cfg(i.guild.id).roles.miembro; if (!rid) return i.reply({ content: 'El servidor aún no está montado.', flags: EFIMERO });
        try { await i.member.roles.add(rid); } catch (e) { console.error('Rol Aprendiz:', e.message); return i.reply({ content: '⚠ No puedo darte el rol: en Ajustes del servidor → Roles, arrastra el rol del bot (Maestra Main) por encima de los demás roles. El staff ya está avisado.', flags: EFIMERO }); }
        return i.reply({ flags: EFIMERO, embeds: [bonito({ color: COL.verde, titulo: '🧙  ¡Bienvenido al reino!', desc: 'Ya puedes ver todos los canales.\n\n**Siguiente paso:** elige tus roles en <#' + cfg(i.guild.id).canales.roles + '> y preséntate en <#' + cfg(i.guild.id).canales.presentaciones + '>.' })] });
      }
      if (id === 'ticket:abrir') return i.showModal(modalTicket());
      if (id === 'ticket:cerrar') return cerrarTicket(i);
      if (id.startsWith('reto:')) return botonReto(i);
      if (id.startsWith('bug:')) return estadoBug(i, id.split(':')[1]);
    }
    if (i.isModalSubmit()) {
      if (i.customId === 'ticket:nuevo') return crearTicket(i);
      if (i.customId === 'bug:nuevo') return nuevoBug(i);
    }
  } catch (e) {
    console.error('Error en interacción', e);
    try { const msg = { content: '❌ Ha ocurrido un error. Inténtalo de nuevo.', flags: EFIMERO }; if (i.deferred || i.replied) await i.followUp(msg); else await i.reply(msg); } catch (x) { /* nada */ }
  }
});

process.on('unhandledRejection', (e) => console.error('Rechazo no controlado:', e));
client.login(TOKEN);
