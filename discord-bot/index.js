/* ============================================================
   Bot de Discord de Reino del Código
   - /construir (solo el dueño): crea categorías, canales, roles, permisos y mensajes de la comunidad
   - Tickets con botón, reportes de bugs con estados, sugerencias, anuncios
   - /ranking y /online con los datos del juego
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
  EmbedBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, SlashCommandBuilder, AttachmentBuilder, MessageFlags
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
const OWNER_ID = process.env.OWNER_ID || '774666690003730464'; /* ims1607 */
const GUILD_ID = process.env.GUILD_ID || ''; /* opcional: limitar el bot a un único servidor */
const API = process.env.API_URL || 'https://reinodelcodigo.vercel.app/api/';
const WEB = 'https://reinodelcodigo.vercel.app';
const RELEASES = 'https://github.com/ims1607Clase/tienda-java/releases/latest';
if (!TOKEN) { console.error('Falta DISCORD_TOKEN (créalo en el Developer Portal y ponlo en .env)'); process.exit(1); }

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
const EFIMERO = MessageFlags.Ephemeral;

/* ---------- datos guardados (ids de roles y canales por servidor) ---------- */
const FICHERO = path.join(__dirname, 'datos.json');
let DATOS = {};
try { DATOS = JSON.parse(fs.readFileSync(FICHERO, 'utf8')); } catch (e) { DATOS = {}; }
function guardar() { try { fs.writeFileSync(FICHERO, JSON.stringify(DATOS, null, 2)); } catch (e) { console.error('No se pudo guardar datos.json', e.message); } }
function cfg(gid) { DATOS[gid] = DATOS[gid] || { roles: {}, canales: {} }; return DATOS[gid]; }

/* ---------- roles ---------- */
const ROLES = [
  { k: 'fundador', n: '👑 Fundador', c: 0xf5b301, hoist: true, perms: [P.Administrator] },
  { k: 'mod', n: '🛡 Moderador', c: 0xe03131, hoist: true, perms: [P.KickMembers, P.BanMembers, P.ModerateMembers, P.ManageMessages, P.ManageThreads, P.MuteMembers, P.DeafenMembers, P.MoveMembers, P.ViewAuditLog, P.ManageNicknames] },
  { k: 'soporte', n: '🛠 Soporte', c: 0x1c7ed6, hoist: true, perms: [P.ManageMessages, P.ManageThreads] },
  { k: 'tester', n: '🧪 Tester', c: 0x9c36b5, hoist: false, perms: [] },
  { k: 'novedades', n: '📢 Novedades', c: 0x2f9e44, hoist: false, mention: true, perms: [] },
  { k: 'miembro', n: '🧙 Aprendiz', c: 0x4263eb, hoist: false, perms: [] }
];

/* ---------- permisos por tipo de canal ---------- */
const VER = [P.ViewChannel, P.ReadMessageHistory];
const ESC = [P.SendMessages, P.AddReactions, P.AttachFiles, P.EmbedLinks, P.SendMessagesInThreads, P.CreatePublicThreads];
const ow = (id, allow, deny) => ({ id, allow: allow || [], deny: deny || [] });
function permisos(g, R, tipo) {
  const E = g.roles.everyone.id;
  const staff = [R.fundador, R.mod, R.soporte].filter(Boolean).map((id) => ow(id, VER.concat(ESC, [P.ManageMessages, P.Connect, P.Speak])));
  switch (tipo) {
    case 'bienvenida': return [ow(E, VER, ESC)].concat(staff); /* lo ve todo el mundo, nadie escribe */
    case 'lectura': return [ow(E, [], [P.ViewChannel]), ow(R.miembro, VER, ESC)].concat(staff);
    case 'chat': return [ow(E, [], [P.ViewChannel]), ow(R.miembro, VER.concat(ESC))].concat(staff);
    case 'voz': return [ow(E, [], [P.ViewChannel]), ow(R.miembro, [P.ViewChannel, P.Connect, P.Speak, P.Stream, P.UseVAD])].concat(staff);
    case 'beta': return [ow(E, [], [P.ViewChannel]), ow(R.tester, VER.concat(ESC))].concat(staff);
    case 'staff': return [ow(E, [], [P.ViewChannel])].concat(staff);
    default: return [];
  }
}

/* ---------- estructura de la comunidad ---------- */
const ESTRUCTURA = [
  { n: '📌┃BIENVENIDA', tipo: 'bienvenida', canales: [{ n: '👋┃bienvenida', k: 'bienvenida' }, { n: '✅┃verificación', k: 'verificacion' }, { n: '📜┃normas', k: 'normas' }] },
  { n: '📢┃INFORMACIÓN', tipo: 'lectura', canales: [{ n: '📢┃anuncios', k: 'anuncios' }, { n: '🆕┃novedades-del-juego', k: 'novedades' }, { n: '⬇┃descargas', k: 'descargas' }, { n: '🎭┃roles', k: 'roles' }] },
  { n: '💬┃COMUNIDAD', tipo: 'chat', canales: [{ n: '💬┃general', k: 'general' }, { n: '📸┃capturas', k: 'capturas' }, { n: '🏆┃ranking-y-logros', k: 'ranking' }, { n: '🤖┃comandos-bot', k: 'comandos' }, { n: '💡┃sugerencias', k: 'sugerencias', tipo: 'lectura' }] },
  { n: '📚┃PROGRAMACIÓN', tipo: 'chat', canales: [{ n: '❓┃dudas-de-java', k: 'dudas' }, { n: '📘┃apuntes-y-recursos', k: 'apuntes' }, { n: '🧩┃retos', k: 'retos' }, { n: '💻┃código', k: 'codigo' }] },
  { n: '🐞┃SOPORTE', tipo: 'lectura', canales: [{ n: '🎫┃abrir-ticket', k: 'tickets' }, { n: '🐞┃bugs-reportados', k: 'bugs' }, { n: '❔┃faq', k: 'faq' }] },
  { n: '🎫┃TICKETS', tipo: 'staff', k: 'catTickets', canales: [] },
  { n: '🔊┃VOZ', tipo: 'voz', canales: [{ n: '🔊 Sala general', k: 'voz1', voz: true }, { n: '🎮 Jugando', k: 'voz2', voz: true }, { n: '📚 Estudio', k: 'voz3', voz: true }] },
  { n: '🧪┃BETA', tipo: 'beta', canales: [{ n: '📣┃anuncios-beta', k: 'betaAnuncios' }, { n: '🗒┃feedback-beta', k: 'betaFeedback' }] },
  { n: '🔒┃STAFF', tipo: 'staff', canales: [{ n: '🗨┃staff-chat', k: 'staffChat' }, { n: '📋┃logs', k: 'logs' }, { n: '📨┃reportes-del-juego', k: 'reportesJuego' }] }
];

/* ---------- utilidades ---------- */
const norm = (s) => s.toLowerCase().replace(/ /g, '-');
const esOwner = (u) => u.id === OWNER_ID;
function esStaff(member) {
  if (!member) return false;
  if (esOwner(member.user)) return true;
  const R = cfg(member.guild.id).roles;
  return [R.fundador, R.mod, R.soporte].some((id) => id && member.roles.cache.has(id)) || member.permissions.has(P.Administrator);
}
const recorta = (s, n) => String(s || '').slice(0, n);
const fila = (...b) => new ActionRowBuilder().addComponents(...b);
const boton = (id, txt, estilo) => new ButtonBuilder().setCustomId(id).setLabel(txt).setStyle(estilo || ButtonStyle.Primary);
const canalDe = (g, k) => { const id = cfg(g.id).canales[k]; return id ? g.channels.cache.get(id) : null; };
async function log(g, texto) { try { const c = canalDe(g, 'logs'); if (c) await c.send({ content: recorta(texto, 1900) }); } catch (e) { /* sin canal de logs */ } }

/* ---------- comandos ---------- */
const COMANDOS = [
  new SlashCommandBuilder().setName('construir').setDescription('(Solo el dueño) Crea toda la comunidad: roles, categorías, canales, permisos y mensajes').setDefaultMemberPermissions(P.Administrator).setDMPermission(false),
  new SlashCommandBuilder().setName('panel-tickets').setDescription('(Staff) Vuelve a publicar el panel de tickets en este canal').setDMPermission(false),
  new SlashCommandBuilder().setName('bug').setDescription('Reporta un fallo del juego').setDMPermission(false),
  new SlashCommandBuilder().setName('sugerencia').setDescription('Propón una mejora para el juego')
    .addStringOption((o) => o.setName('texto').setDescription('Tu idea').setRequired(true).setMaxLength(800)).setDMPermission(false),
  new SlashCommandBuilder().setName('anunciar').setDescription('(Staff) Publica una novedad del juego')
    .addStringOption((o) => o.setName('titulo').setDescription('Título').setRequired(true).setMaxLength(100))
    .addStringOption((o) => o.setName('texto').setDescription('Contenido (usa \\n para saltos de línea)').setRequired(true).setMaxLength(1800))
    .addBooleanOption((o) => o.setName('avisar').setDescription('Avisar al rol Novedades')).setDMPermission(false),
  new SlashCommandBuilder().setName('ranking').setDescription('Mira el top 10 del ranking online del juego'),
  new SlashCommandBuilder().setName('online').setDescription('Cuántos jugadores hay conectados ahora mismo')
].map((c) => c.toJSON());

async function registrar(g) {
  if (GUILD_ID && g.id !== GUILD_ID) return;
  try { await g.commands.set(COMANDOS); } catch (e) { console.error('No se pudieron registrar los comandos en', g.name, e.message); }
}
client.once('ready', async () => {
  console.log('Bot listo como ' + client.user.tag);
  for (const g of client.guilds.cache.values()) await registrar(g);
});
client.on('guildCreate', registrar);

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

    /* 1) roles */
    for (const r of ROLES) {
      let rol = (c.roles[r.k] && g.roles.cache.get(c.roles[r.k])) || g.roles.cache.find((x) => x.name === r.n);
      const datos = { name: r.n, color: r.c, hoist: r.hoist, mentionable: !!r.mention, permissions: r.perms, reason: 'Reino del Código: montar comunidad' };
      rol = rol ? await rol.edit(datos) : await g.roles.create(datos);
      c.roles[r.k] = rol.id;
    }
    guardar(); await paso('✅ Roles creados (' + ROLES.length + ')');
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
        if (canal) canal = await canal.edit(base);
        else canal = await g.channels.create(Object.assign({ name: nombre, type: ch.voz ? ChannelType.GuildVoice : ChannelType.GuildText }, base));
        c.canales[ch.k] = canal.id;
      }
      guardar(); await paso('📁 ' + cat.n);
    }
    await g.channels.fetch();

    /* 3) mensajes iniciales de cada canal (solo si está vacío) */
    await paso('✍ Publicando los mensajes de cada canal…');
    await publicarMensajes(g);

    /* 4) webhook para los reportes del juego */
    let urlHook = '';
    try {
      const cb = canalDe(g, 'reportesJuego');
      const hooks = await cb.fetchWebhooks();
      let h = hooks.find((x) => x.name === 'Reino del Código · juego');
      if (!h) h = await cb.createWebhook({ name: 'Reino del Código · juego' });
      urlHook = h.url;
    } catch (e) { await paso('⚠ No pude crear el webhook: ' + e.message); }
    await log(g, '🏗 Comunidad montada por <@' + OWNER_ID + '>.');
    await i.editReply('✅ **¡Comunidad lista!**\n\n' +
      '• Roles, categorías, canales y permisos creados.\n' +
      '• Para que los reportes del juego lleguen a **#reportes-del-juego**, añade esta variable en Vercel (Settings → Environment Variables) y haz Redeploy:\n' +
      '`DISCORD_WEBHOOK_FALLOS` = ||' + (urlHook || '(no se pudo crear)') + '||\n' +
      '⚠ Esa dirección es secreta: no la compartas ni la subas a GitHub.\n\n' +
      'Después de unirte tú, prueba el botón de **#verificación**. Puedes ejecutar /construir otra vez cuando quieras: no duplica nada.');
  } catch (e) {
    console.error(e);
    await i.editReply('❌ Algo falló: ' + recorta(e.message, 300) + '\nRevisa que el bot tenga el permiso **Administrador** y que su rol esté **por encima** de los demás.');
  }
}

async function vacio(canal) { try { const m = await canal.messages.fetch({ limit: 5 }); return !m.some((x) => x.author.id === client.user.id); } catch (e) { return false; } }
async function publicarMensajes(g) {
  const C = (k) => canalDe(g, k), R = cfg(g.id).roles;
  const emb = (t, d, color) => new EmbedBuilder().setTitle(t).setDescription(d).setColor(color || 0x6c55d6);
  const poner = async (k, payload) => { const ch = C(k); if (ch && await vacio(ch)) await ch.send(payload); };

  await poner('bienvenida', { embeds: [emb('🏰 ¡Bienvenido a Reino del Código!', 'Aquí aprendemos **Java jugando**: un RPG en pixel art con 8 regiones, jefes y más de 60 misiones.\n\n1️⃣ Ve a **#✅┃verificación** y pulsa el botón.\n2️⃣ Lee las **#📜┃normas**.\n3️⃣ Descarga el juego en **#⬇┃descargas** o juega en ' + WEB + '\n\n¿Dudas? Abre un ticket en **#🎫┃abrir-ticket**.')] });
  await poner('verificacion', { embeds: [emb('✅ Verificación', 'Pulsa el botón para entrar al reino. Al hacerlo aceptas las normas del servidor.', 0x2f9e44)], components: [fila(boton('ver:entrar', '🧙 Entrar al reino', ButtonStyle.Success))] });
  await poner('normas', { embeds: [emb('📜 Normas del reino', '1. **Respeto** siempre. Nada de insultos, acoso ni discriminación.\n2. **Sin spam** ni publicidad sin permiso del staff.\n3. **Nada de trampas** o ayudar a hacerlas en el ranking del juego.\n4. Pon cada tema en su canal.\n5. No compartas datos personales (tuyos ni de otros).\n6. Las dudas de Java se preguntan en **#❓┃dudas-de-java**; compartir y explicar código es bienvenido.\n7. Las decisiones del staff se respetan; si no estás de acuerdo, abre un ticket.\n\nEl incumplimiento puede acarrear aviso, silencio o expulsión.', 0xe03131)] });
  await poner('roles', { embeds: [emb('🎭 Roles', 'Pulsa para **activar o quitar** el aviso de novedades. Te mencionaremos cuando salga una versión nueva del juego.')], components: [fila(boton('rol:novedades', '📢 Avisos de novedades', ButtonStyle.Secondary))] });
  await poner('descargas', { embeds: [emb('⬇ Descargas', '🖥 **Windows (app de escritorio):** ' + RELEASES + '\n🌐 **Navegador y móvil:** ' + WEB + '/jugar/\n\nLa app se actualiza sola. En la web puedes «Añadir a pantalla de inicio» para usarla como una app.', 0x1c7ed6)] });
  await poner('tickets', { embeds: [emb('🎫 Soporte', 'Si necesitas ayuda, quieres reportar a alguien o tienes un problema con tu cuenta o partida, abre un ticket. Solo el staff y tú veréis el canal.\n\n🐞 ¿Un fallo del juego? Usa mejor **/bug**.')], components: [fila(boton('ticket:abrir', '🎫 Abrir ticket', ButtonStyle.Primary))] });
  await poner('bugs', { embeds: [emb('🐞 Bugs reportados', 'Aquí aparecen los fallos reportados con **/bug** y los enviados desde dentro del juego (Ajustes → Información → Reportar un fallo). El staff marca el estado de cada uno.', 0xf59f00)] });
  await poner('faq', { embeds: [emb('❔ Preguntas frecuentes', '**¿Windows dice que no se fía del ejecutable?** Pulsa «Más información» → «Ejecutar de todas formas». Es normal con apps nuevas sin firma de pago.\n\n**¿Pierdo mi partida?** Se guarda sola. Usa Ajustes → Partida → «Nube con código» para llevarla a otro dispositivo.\n\n**¿Cómo aparezco en el ranking?** Desde la app o la web: Clasificación → Ranking online → Publicar.\n\n**¿Hay móvil?** Sí, abre la web en el móvil y añádela a la pantalla de inicio.')] });
  await poner('comandos', { embeds: [emb('🤖 Comandos', '`/ranking` · top 10 del juego\n`/online` · jugadores conectados\n`/sugerencia` · propón una mejora\n`/bug` · reporta un fallo')] });
  await poner('novedades', { embeds: [emb('🆕 Novedades del juego', 'Aquí publicaremos cada versión nueva.')] });
  await poner('staffChat', { embeds: [emb('🔒 Staff', 'Canal privado del equipo. Los tickets cerrados guardan su transcripción en **#📋┃logs**.')] });
  void R;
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
  if (!cat || !R.soporte) return i.reply({ content: 'El servidor aún no está montado. El dueño debe ejecutar /construir.', flags: EFIMERO });
  await i.deferReply({ flags: EFIMERO });
  await g.channels.fetch();
  const abierto = g.channels.cache.find((x) => x.parentId === cat && x.topic === 'ticket:' + i.user.id);
  if (abierto) return i.editReply('Ya tienes un ticket abierto: ' + abierto.toString());
  const staff = [R.fundador, R.mod, R.soporte].map((id) => ow(id, VER.concat(ESC, [P.ManageMessages])));
  const slug = norm(i.user.username).replace(/[^a-z0-9-_]/g, '').slice(0, 20) || 'usuario';
  const canal = await g.channels.create({
    name: 'ticket-' + slug, type: ChannelType.GuildText, parent: cat, topic: 'ticket:' + i.user.id,
    permissionOverwrites: [ow(g.roles.everyone.id, [], [P.ViewChannel]), ow(i.user.id, VER.concat(ESC)), ow(client.user.id, VER.concat(ESC, [P.ManageChannels]))].concat(staff)
  });
  const e = new EmbedBuilder().setTitle('🎫 ' + recorta(i.fields.getTextInputValue('asunto'), 80)).setDescription(recorta(i.fields.getTextInputValue('detalle'), 1500)).setColor(0x6c55d6)
    .setFooter({ text: 'Abierto por ' + i.user.tag }).setTimestamp();
  await canal.send({ content: '<@' + i.user.id + '> <@&' + R.soporte + '>', embeds: [e], components: [fila(boton('ticket:cerrar', '🔒 Cerrar ticket', ButtonStyle.Danger))] });
  await log(g, '🎫 Ticket abierto por <@' + i.user.id + '>: ' + canal.toString());
  await i.editReply('✅ Ticket creado: ' + canal.toString());
}
async function cerrarTicket(i) {
  const canal = i.channel, g = i.guild, due = (canal.topic || '').replace('ticket:', '');
  if (!(canal.topic || '').startsWith('ticket:')) return i.reply({ content: 'Esto no es un ticket.', flags: EFIMERO });
  if (!(esStaff(i.member) || i.user.id === due)) return i.reply({ content: 'Solo el staff o quien abrió el ticket puede cerrarlo.', flags: EFIMERO });
  await i.reply('🔒 Cerrando el ticket y guardando la transcripción…');
  let texto = 'Transcripción de ' + canal.name + '\n\n';
  try {
    let todos = [], ultimo;
    for (let n = 0; n < 5; n++) { const lote = await canal.messages.fetch({ limit: 100, before: ultimo }); if (!lote.size) break; todos = todos.concat([...lote.values()]); ultimo = lote.last().id; }
    todos.reverse().forEach((m) => { texto += '[' + m.createdAt.toISOString() + '] ' + m.author.tag + ': ' + (m.content || (m.embeds.length ? '(embed: ' + (m.embeds[0].title || '') + ')' : '')) + (m.attachments.size ? ' ' + [...m.attachments.values()].map((a) => a.url).join(' ') : '') + '\n'; });
  } catch (e) { texto += '(no se pudo leer el historial)\n'; }
  try {
    const lg = canalDe(g, 'logs');
    if (lg) await lg.send({ content: '🔒 Ticket **' + canal.name + '** cerrado por <@' + i.user.id + '> (abierto por <@' + due + '>)', files: [new AttachmentBuilder(Buffer.from(texto, 'utf8'), { name: canal.name + '.txt' })] });
  } catch (e) { /* sin logs */ }
  setTimeout(() => canal.delete('Ticket cerrado').catch(() => {}), 4000);
}

/* ============================================================
   Bugs
   ============================================================ */
const ESTADOS = { abierto: ['🔴 Abierto', 0xe03131], curso: ['🟡 En curso', 0xf59f00], resuelto: ['✅ Resuelto', 0x2f9e44], descartado: ['⚪ Descartado', 0x868e96] };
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
  const e = new EmbedBuilder().setTitle('🐞 ' + recorta(i.fields.getTextInputValue('resumen'), 100)).setColor(ESTADOS.abierto[1])
    .addFields({ name: 'Pasos', value: recorta(i.fields.getTextInputValue('pasos'), 1000) },
      { name: 'Versión / plataforma', value: recorta(i.fields.getTextInputValue('version') || 'No indicada', 60), inline: true },
      { name: 'Estado', value: ESTADOS.abierto[0], inline: true },
      { name: 'Reportado por', value: '<@' + i.user.id + '>', inline: true }).setTimestamp();
  const m = await canal.send({ embeds: [e], components: [botonesBug()] });
  try { await m.startThread({ name: 'Bug: ' + recorta(i.fields.getTextInputValue('resumen'), 60) }); } catch (err) { /* sin permiso de hilos */ }
  await i.reply({ content: '✅ ¡Gracias! Tu reporte está en ' + m.url, flags: EFIMERO });
}
async function estadoBug(i, est) {
  if (!esStaff(i.member)) return i.reply({ content: 'Solo el staff puede cambiar el estado.', flags: EFIMERO });
  const e = EmbedBuilder.from(i.message.embeds[0]).setColor(ESTADOS[est][1]);
  const campos = e.data.fields.map((f) => (f.name === 'Estado' ? { name: 'Estado', value: ESTADOS[est][0] + ' · por ' + i.user.username, inline: true } : f));
  e.setFields(campos);
  await i.update({ embeds: [e], components: est === 'resuelto' || est === 'descartado' ? [] : [botonesBug()] });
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
          await i.channel.send({ embeds: [new EmbedBuilder().setTitle('🎫 Soporte').setDescription('Pulsa el botón para abrir un ticket privado con el staff.').setColor(0x6c55d6)], components: [fila(boton('ticket:abrir', '🎫 Abrir ticket'))] });
          return i.reply({ content: 'Panel publicado.', flags: EFIMERO });
        }
        case 'bug': return i.showModal(modalBug());
        case 'sugerencia': {
          const canal = canalDe(i.guild, 'sugerencias') || i.channel;
          const m = await canal.send({ embeds: [new EmbedBuilder().setTitle('💡 Sugerencia').setDescription(recorta(i.options.getString('texto'), 800)).setColor(0xf5b301).setFooter({ text: 'De ' + i.user.username }).setTimestamp()] });
          await m.react('👍'); await m.react('👎');
          return i.reply({ content: '✅ Sugerencia publicada: ' + m.url, flags: EFIMERO });
        }
        case 'anunciar': {
          if (!esStaff(i.member)) return i.reply({ content: 'Solo el staff.', flags: EFIMERO });
          const canal = canalDe(i.guild, 'novedades') || i.channel, R = cfg(i.guild.id).roles;
          const aviso = i.options.getBoolean('avisar') && R.novedades ? '<@&' + R.novedades + '>' : undefined;
          await canal.send({ content: aviso, allowedMentions: { roles: R.novedades ? [R.novedades] : [] }, embeds: [new EmbedBuilder().setTitle('🆕 ' + i.options.getString('titulo')).setDescription(i.options.getString('texto').replace(/\\n/g, '\n')).setColor(0x6c55d6).setTimestamp()] });
          return i.reply({ content: '✅ Publicado en ' + canal.toString(), flags: EFIMERO });
        }
        case 'ranking': {
          await i.deferReply();
          try {
            const r = await fetch(API + 'ranking'); const j = await r.json();
            if (!r.ok) return i.editReply(j.error || 'No se pudo cargar el ranking.');
            if (!j.top.length) return i.editReply('Aún no hay nadie en el ranking. ¡Sé el primero!');
            const med = ['🥇', '🥈', '🥉'];
            const txt = j.top.slice(0, 10).map((p, n) => (med[n] || '**' + (n + 1) + '.**') + ' **' + p.n + '** · Nv ' + p.nv + ' · ' + p.xp + ' XP · ' + p.m + '/63 misiones · ' + p.j + '/8 jefes').join('\n');
            return i.editReply({ embeds: [new EmbedBuilder().setTitle('🏆 Ranking de Reino del Código').setDescription(txt).setColor(0xf5b301)] });
          } catch (e) { return i.editReply('No pude conectar con el juego.'); }
        }
        case 'online': {
          await i.deferReply();
          try {
            const j = await (await fetch(API + 'online')).json();
            return i.editReply('🟢 Ahora mismo hay **' + (j.web + j.app) + '** jugando (' + j.web + ' en la web · ' + j.app + ' en la app).');
          } catch (e) { return i.editReply('No pude conectar con el juego.'); }
        }
        default: return;
      }
    }
    if (i.isButton()) {
      const id = i.customId;
      if (id === 'ver:entrar') {
        const rid = cfg(i.guild.id).roles.miembro; if (!rid) return i.reply({ content: 'El servidor aún no está montado.', flags: EFIMERO });
        await i.member.roles.add(rid); return i.reply({ content: '🧙 ¡Bienvenido al reino! Ya puedes ver todos los canales.', flags: EFIMERO });
      }
      if (id === 'rol:novedades') {
        const rid = cfg(i.guild.id).roles.novedades; if (!rid) return i.reply({ content: 'El servidor aún no está montado.', flags: EFIMERO });
        if (i.member.roles.cache.has(rid)) { await i.member.roles.remove(rid); return i.reply({ content: '🔕 Avisos de novedades desactivados.', flags: EFIMERO }); }
        await i.member.roles.add(rid); return i.reply({ content: '🔔 Avisos de novedades activados.', flags: EFIMERO });
      }
      if (id === 'ticket:abrir') return i.showModal(modalTicket());
      if (id === 'ticket:cerrar') return cerrarTicket(i);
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
