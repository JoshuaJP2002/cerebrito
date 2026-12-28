// Cuentas de Cerebrito: /api/cuentas/*
// - La cuenta la crea un ADULTO (correo + contraseña o Google).
// - Los niños usan PERFILES dentro de esa cuenta: solo un nombre y un avatar (sin correo ni datos personales).
// - El avance (juegos, cuentos, estudio, favoritos…) se guarda por perfil.
//
// Seguridad:
// - Contraseñas con scrypt (seguridad.js). Nunca se guardan ni se devuelven.
// - Sesión en una cookie HttpOnly (JavaScript no la puede leer), SameSite=Lax y Secure en https.
//   En la base de datos solo se guarda la huella SHA-256 del token.
// - Contra CSRF: las peticiones que cambian algo deben traer la cabecera X-Cerebrito y venir del mismo origen.
// - Límite de intentos por IP y por correo. Mensajes de error que no revelan si un correo existe al entrar.
import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  hashearContrasena, verificarContrasena, hashDeRelleno, nuevoToken, huella,
  problemaContrasena, limpiarEmail, limpiarTexto
} from './seguridad.js';
import { verificarTokenGoogle } from './google.js';
import { crearCorreo } from './correo.js';
import { traducirMensajes, pideIngles } from './textos-en.js';

export const COOKIE = 'cb_sesion';
const DIAS_SESION = 30;
const MAX_SESIONES = 10;
// Perfiles por cuenta: la gratis tiene 1; Premium suma 2 más
export const MAX_PERFILES_GRATIS = 1;
export const MAX_PERFILES_PREMIUM = 3;
export const AVATARES = ['🦊', '🐼', '🐯', '🦁', '🐸', '🐵', '🦄', '🐙', '🐢', '🦉', '🐬', '🐝', '🦖', '🐧', '🐱', '🐶', '🚀', '⚽', '🎨', '🌈'];
// Lo único que se puede guardar como avance de un perfil (lo mismo que la app guarda en el dispositivo)
export const CLAVES_PROGRESO = [
  'favoritos', 'recientes', 'nivel', 'idiomas',
  'favoritos-en', 'recientes-en', 'idiomas-en',          // diccionario de inglés
  'cerebrito:progreso', 'cerebrito:cuentos', 'cerebrito:cuentos-letra', 'cerebrito:estudio', 'cerebrito:estudio-notas'
];
const MAX_VALOR = 100_000;          // caracteres por clave
const MAX_TOTAL = 400_000;          // caracteres por perfil

const MSJ_ENTRAR = 'El correo o la contraseña no son correctos.';

// ---------- Base de datos ----------
export const ESQUEMA_CUENTAS = `
  CREATE TABLE IF NOT EXISTS usuarios (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    email            TEXT    NOT NULL UNIQUE,
    nombre           TEXT    NOT NULL DEFAULT '',
    hash_contrasena  TEXT,                         -- NULL si solo entra con Google
    google_sub       TEXT    UNIQUE,               -- id de la cuenta de Google
    email_verificado INTEGER NOT NULL DEFAULT 0,   -- 1 si Google confirmó el correo
    premium_hasta    TEXT,                         -- fecha hasta la que tiene Premium
    creado           TEXT    NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS sesiones (
    token_hash TEXT PRIMARY KEY,                   -- SHA-256 del token (el token real solo lo tiene el navegador)
    usuario_id INTEGER NOT NULL,
    creada     TEXT NOT NULL DEFAULT (datetime('now')),
    expira     TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_sesiones_usuario ON sesiones(usuario_id);
  CREATE TABLE IF NOT EXISTS perfiles (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    nombre     TEXT NOT NULL,
    avatar     TEXT NOT NULL,
    creado     TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_perfiles_usuario ON perfiles(usuario_id);
  -- Enlaces de un solo uso que se mandan por correo (recuperar contraseña / confirmar correo)
  CREATE TABLE IF NOT EXISTS tokens_correo (
    token_hash TEXT PRIMARY KEY,                   -- SHA-256 del token (el token real solo va en el correo)
    usuario_id INTEGER NOT NULL,
    tipo       TEXT    NOT NULL,                   -- 'restablecer' o 'verificar'
    expira     TEXT    NOT NULL,
    usado      INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS progreso (
    perfil_id   INTEGER NOT NULL,
    clave       TEXT    NOT NULL,
    datos       TEXT    NOT NULL,
    actualizado TEXT    NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (perfil_id, clave)
  );
`;

function crearDatos(sql) {
  const { uno, todos, ejecutar, lote } = sql;
  const aUsuario = f => f && {
    id: Number(f.id),
    email: f.email,
    nombre: f.nombre,
    hash: f.hash_contrasena,
    googleSub: f.google_sub,
    verificado: Number(f.email_verificado) === 1,
    premium: Boolean(f.premium_hasta && new Date(`${f.premium_hasta.replace(' ', 'T')}Z`) > new Date()),
    premiumHasta: f.premium_hasta
  };
  const aPerfil = f => ({ id: Number(f.id), nombre: f.nombre, avatar: f.avatar });

  return {
    async usuarioPorEmail(email) { return aUsuario(await uno('SELECT * FROM usuarios WHERE email = ?', [email])); },
    async usuarioPorGoogle(sub) { return aUsuario(await uno('SELECT * FROM usuarios WHERE google_sub = ?', [sub])); },
    async usuarioPorId(id) { return aUsuario(await uno('SELECT * FROM usuarios WHERE id = ?', [id])); },
    async crearUsuario({ email, nombre = '', hash = null, googleSub = null, verificado = false }) {
      const r = await ejecutar('INSERT INTO usuarios (email, nombre, hash_contrasena, google_sub, email_verificado) VALUES (?, ?, ?, ?, ?)',
        [email, nombre, hash, googleSub, verificado ? 1 : 0]);
      return Number(r.lastInsertRowid);
    },
    async vincularGoogle(id, sub, { quitarContrasena }) {
      await ejecutar(`UPDATE usuarios SET google_sub = ?, email_verificado = 1${quitarContrasena ? ', hash_contrasena = NULL' : ''} WHERE id = ?`, [sub, id]);
    },
    async cambiarContrasena(id, hash) { await ejecutar('UPDATE usuarios SET hash_contrasena = ? WHERE id = ?', [hash, id]); },
    async darPremium(id, hasta) { await ejecutar('UPDATE usuarios SET premium_hasta = ? WHERE id = ?', [hasta, id]); },

    // Sesiones
    async crearSesion(usuarioId, tokenHash) {
      await lote([
        { sql: `INSERT INTO sesiones (token_hash, usuario_id, expira) VALUES (?, ?, datetime('now', '+${DIAS_SESION} days'))`, args: [tokenHash, usuarioId] },
        // Solo las sesiones más recientes quedan abiertas
        { sql: `DELETE FROM sesiones WHERE usuario_id = ? AND token_hash NOT IN
                (SELECT token_hash FROM sesiones WHERE usuario_id = ? ORDER BY creada DESC LIMIT ${MAX_SESIONES})`, args: [usuarioId, usuarioId] },
        { sql: "DELETE FROM sesiones WHERE expira < datetime('now')", args: [] }
      ]);
    },
    async sesion(tokenHash) {
      return uno("SELECT usuario_id, expira FROM sesiones WHERE token_hash = ? AND expira > datetime('now')", [tokenHash]);
    },
    async renovarSesion(tokenHash) {
      await ejecutar(`UPDATE sesiones SET expira = datetime('now', '+${DIAS_SESION} days') WHERE token_hash = ?`, [tokenHash]);
    },
    async borrarSesion(tokenHash) { await ejecutar('DELETE FROM sesiones WHERE token_hash = ?', [tokenHash]); },
    async borrarSesiones(usuarioId, { menos = null } = {}) {
      await ejecutar('DELETE FROM sesiones WHERE usuario_id = ? AND token_hash != ?', [usuarioId, menos ?? '']);
    },

    // Perfiles
    async perfiles(usuarioId) { return (await todos('SELECT id, nombre, avatar FROM perfiles WHERE usuario_id = ? ORDER BY id', [usuarioId])).map(aPerfil); },
    async perfil(usuarioId, id) {
      const f = await uno('SELECT id, nombre, avatar FROM perfiles WHERE id = ? AND usuario_id = ?', [id, usuarioId]);
      return f ? aPerfil(f) : null;
    },
    async crearPerfil(usuarioId, nombre, avatar) {
      const r = await ejecutar('INSERT INTO perfiles (usuario_id, nombre, avatar) VALUES (?, ?, ?)', [usuarioId, nombre, avatar]);
      return { id: Number(r.lastInsertRowid), nombre, avatar };
    },
    async editarPerfil(usuarioId, id, nombre, avatar) {
      await ejecutar('UPDATE perfiles SET nombre = ?, avatar = ? WHERE id = ? AND usuario_id = ?', [nombre, avatar, id, usuarioId]);
    },
    async borrarPerfil(usuarioId, id) {
      await lote([
        { sql: 'DELETE FROM progreso WHERE perfil_id = (SELECT id FROM perfiles WHERE id = ? AND usuario_id = ?)', args: [id, usuarioId] },
        { sql: 'DELETE FROM chat_mensajes WHERE perfil_id = (SELECT id FROM perfiles WHERE id = ? AND usuario_id = ?)', args: [id, usuarioId] },
        { sql: 'DELETE FROM chat_conversaciones WHERE perfil_id = (SELECT id FROM perfiles WHERE id = ? AND usuario_id = ?)', args: [id, usuarioId] },
        { sql: 'DELETE FROM perfiles WHERE id = ? AND usuario_id = ?', args: [id, usuarioId] }
      ]);
    },

    // Avance
    async progreso(perfilId) {
      const filas = await todos('SELECT clave, datos, actualizado FROM progreso WHERE perfil_id = ?', [perfilId]);
      return Object.fromEntries(filas.map(f => [f.clave, f.datos]));
    },
    async guardarProgreso(perfilId, datos) {
      const sentencias = Object.entries(datos).map(([clave, valor]) => valor === null
        ? { sql: 'DELETE FROM progreso WHERE perfil_id = ? AND clave = ?', args: [perfilId, clave] }
        : { sql: `INSERT INTO progreso (perfil_id, clave, datos) VALUES (?, ?, ?)
                  ON CONFLICT(perfil_id, clave) DO UPDATE SET datos = excluded.datos, actualizado = datetime('now')`, args: [perfilId, clave, valor] });
      if (sentencias.length) await lote(sentencias);
    },
    async tamanoProgreso(perfilId) {
      return Number((await uno('SELECT COALESCE(SUM(length(datos)), 0) AS n FROM progreso WHERE perfil_id = ?', [perfilId])).n);
    },

    // Enlaces por correo
    async crearTokenCorreo(usuarioId, tipo, tokenHash, minutos) {
      await lote([
        // Solo vale el enlace más reciente de cada tipo
        { sql: 'DELETE FROM tokens_correo WHERE usuario_id = ? AND tipo = ?', args: [usuarioId, tipo] },
        { sql: "DELETE FROM tokens_correo WHERE expira < datetime('now')", args: [] },
        { sql: `INSERT INTO tokens_correo (token_hash, usuario_id, tipo, expira) VALUES (?, ?, ?, datetime('now', '+${Number(minutos)} minutes'))`, args: [tokenHash, usuarioId, tipo] }
      ]);
    },
    /** Usa un enlace (una sola vez). Devuelve el id del usuario o null si no sirve. */
    async usarTokenCorreo(tokenHash, tipo) {
      const r = await ejecutar("UPDATE tokens_correo SET usado = 1 WHERE token_hash = ? AND tipo = ? AND usado = 0 AND expira > datetime('now') RETURNING usuario_id", [tokenHash, tipo]);
      return r.rows[0] ? Number(r.rows[0].usuario_id) : null;
    },
    async marcarVerificado(id) { await ejecutar('UPDATE usuarios SET email_verificado = 1 WHERE id = ?', [id]); },

    // Borrar TODO lo de una persona
    async borrarUsuario(id) {
      await lote([
        { sql: 'DELETE FROM tokens_correo WHERE usuario_id = ?', args: [id] },
        { sql: 'DELETE FROM progreso WHERE perfil_id IN (SELECT id FROM perfiles WHERE usuario_id = ?)', args: [id] },
        { sql: 'DELETE FROM chat_mensajes WHERE perfil_id IN (SELECT id FROM perfiles WHERE usuario_id = ?)', args: [id] },
        { sql: 'DELETE FROM chat_conversaciones WHERE perfil_id IN (SELECT id FROM perfiles WHERE usuario_id = ?)', args: [id] },
        { sql: 'DELETE FROM perfiles WHERE usuario_id = ?', args: [id] },
        { sql: 'DELETE FROM sesiones WHERE usuario_id = ?', args: [id] },
        { sql: 'DELETE FROM usuarios WHERE id = ?', args: [id] }
      ]);
    }
  };
}

// ---------- Cookies ----------
function leerCookie(req, nombre) {
  for (const parte of String(req.headers.cookie || '').split(';')) {
    const i = parte.indexOf('=');
    if (i > 0 && parte.slice(0, i).trim() === nombre) return decodeURIComponent(parte.slice(i + 1).trim());
  }
  return null;
}
const esHttps = req => req.secure || req.get('x-forwarded-proto') === 'https';
// segura = true en producción: la cookie solo viaja por HTTPS siempre, sin depender de cabeceras
function ponerCookie(req, res, segura, token) {
  res.cookie(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: segura || esHttps(req), path: '/', maxAge: DIAS_SESION * 24 * 3600 * 1000
  });
}
const quitarCookie = (req, res, segura) => res.clearCookie(COOKIE, { httpOnly: true, sameSite: 'lax', secure: segura || esHttps(req), path: '/' });

/**
 * Para los contadores en memoria (intentos fallidos, correos pedidos): nunca crecen sin control,
 * pero tampoco se borran todos de golpe (alguien podría forzar eso para "olvidar" sus bloqueos).
 * Primero se quitan los vencidos y, si aún sobran, solo los más viejos.
 */
export function recortarMapa(mapa, { max = 50_000, vencido = () => false } = {}) {
  if (mapa.size <= max) return;
  for (const [k, v] of mapa) if (vencido(v)) mapa.delete(k);
  let sobran = mapa.size - Math.floor(max * 0.9);
  for (const k of mapa.keys()) {
    if (sobran-- <= 0) break;
    mapa.delete(k);                                     // un Map recorre en orden de llegada: los más viejos primero
  }
}

/**
 * @param {object} o
 * @param {object} o.sql  { uno, todos, ejecutar, lote } de la base de datos
 * @param {string} [o.googleClienteId]
 * @param {Function} [o.verificarGoogle]  para las pruebas
 * @param {{ entrar?: number, ventanaMs?: number }} [o.limites]
 */
// premiumLocal: en tu computadora (localhost) todo es Premium para poder probarlo, igual que en el navegador.
// Solo con MODO_LOCAL=true en tu .env (nunca en Render). cookieSegura: true en producción.
// Nunca se activa en Render.
// pagos: { suscripcionDe, cancelarAntesDeBorrar } de pagos.js (opcional)
export function crearRutasCuentas({ sql, googleClienteId = '', verificarGoogle = verificarTokenGoogle, correo = crearCorreo(), limites = {}, premiumLocal = false, cookieSegura = false, pagos = null }) {
  const datos = crearDatos(sql);
  const r = express.Router();
  r.use(traducirMensajes);              // va primero: también traduce los mensajes de los límites de intentos
  r.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  r.use(express.json({ limit: '500kb' }));

  // CSRF: lo que cambia datos debe venir de nuestra propia página
  r.use((req, res, next) => {
    if (req.method === 'GET' || req.method === 'HEAD') return next();
    const origen = req.get('origin');
    const propio = `${req.protocol}://${req.get('host')}`;
    const propioHttps = `https://${req.get('host')}`;
    if (req.get('x-cerebrito') !== '1' || (origen && origen !== propio && origen !== propioHttps)) {
      return res.status(403).json({ error: 'origen-no-permitido', mensaje: 'Petición no permitida.' });
    }
    next();
  });

  // Límites de intentos
  const ventanaMs = limites.ventanaMs ?? 15 * 60_000;
  const limiteAcceso = rateLimit({
    windowMs: ventanaMs, limit: limites.entrar ?? 20, standardHeaders: 'draft-7', legacyHeaders: false,
    message: { error: 'demasiados-intentos', mensaje: 'Demasiados intentos. Espera unos minutos y vuelve a probar.' }
  });
  const fallosPorEmail = new Map();     // email → { n, desde }
  const bloqueado = email => {
    const f = fallosPorEmail.get(email);
    if (!f) return false;
    if (Date.now() - f.desde > ventanaMs) { fallosPorEmail.delete(email); return false; }
    return f.n >= 8;
  };
  const anotarFallo = email => {
    const f = fallosPorEmail.get(email);
    if (!f || Date.now() - f.desde > ventanaMs) fallosPorEmail.set(email, { n: 1, desde: Date.now() });
    else f.n++;
    recortarMapa(fallosPorEmail, { vencido: v => Date.now() - v.desde > ventanaMs });
  };

  // Lee la sesión de la cookie (si existe y es válida)
  async function sesionActual(req) {
    const token = leerCookie(req, COOKIE);
    if (!token || token.length > 100) return null;
    const h = huella(token);
    const s = await datos.sesion(h);
    if (!s) return null;
    const usuario = await datos.usuarioPorId(Number(s.usuario_id));
    if (!usuario) return null;
    // Si le quedan menos de 15 días, se renueva (así no se cierra mientras se usa)
    const renovar = new Date(`${String(s.expira).replace(' ', 'T')}Z`) - Date.now() < 15 * 24 * 3600 * 1000;
    if (renovar) await datos.renovarSesion(h);
    return { usuario, tokenHash: h, token, renovar };
  }
  const requiereSesion = async (req, res, next) => {
    try {
      const s = await sesionActual(req);
      if (!s) return res.status(401).json({ error: 'sin-sesion', mensaje: 'Inicia sesión para continuar.' });
      if (s.renovar) ponerCookie(req, res, cookieSegura, s.token);       // la cookie también dura 30 días más
      req.sesion = s;
      next();
    } catch (err) { next(err); }
  };

  async function abrirSesion(req, res, usuarioId) {
    // Si este navegador ya tenía otra sesión, se cierra: nunca queda un token viejo vivo
    const anterior = leerCookie(req, COOKIE);
    if (anterior && anterior.length <= 100) await datos.borrarSesion(huella(anterior));
    const token = nuevoToken();
    await datos.crearSesion(usuarioId, huella(token));
    ponerCookie(req, res, cookieSegura, token);
  }

  const esLocal = req => ['localhost', '127.0.0.1', '[::1]', '::1'].includes(req.hostname);
  const esPremium = (u, req) => u.premium || (premiumLocal && esLocal(req));
  const maxPerfiles = (u, req) => (esPremium(u, req) ? MAX_PERFILES_PREMIUM : MAX_PERFILES_GRATIS);

  const publico = async (u, perfiles, req) => ({
    usuario: {
      id: u.id, email: u.email, nombre: u.nombre, premium: esPremium(u, req), conContrasena: Boolean(u.hash), conGoogle: Boolean(u.googleSub),
      verificado: u.verificado, maxPerfiles: maxPerfiles(u, req),
      premiumHasta: u.premium ? u.premiumHasta : null,
      suscripcion: pagos ? await pagos.suscripcionDe(u.id) : null
    },
    perfiles
  });

  // ---------- Rutas ----------
  r.get('/config', (req, res) => res.json({ google: googleClienteId || null, correo: correo.disponible, avatares: AVATARES,
    perfiles: { gratis: MAX_PERFILES_GRATIS, premium: MAX_PERFILES_PREMIUM } }));

  r.get('/yo', async (req, res) => {
    const s = await sesionActual(req);
    if (!s) return res.json({ usuario: null, perfiles: [] });
    res.json(await publico(s.usuario, await datos.perfiles(s.usuario.id), req));
  });

  r.post('/registro', limiteAcceso, async (req, res) => {
    const email = limpiarEmail(req.body?.email);
    const nombre = limpiarTexto(req.body?.nombre, 40);
    const contrasena = req.body?.contrasena;
    if (!email) return res.status(400).json({ error: 'email-invalido', mensaje: 'Escribe un correo válido.' });
    const problema = problemaContrasena(contrasena, { email, nombre });
    if (problema) return res.status(400).json({ error: 'contrasena-debil', mensaje: problema });
    if (req.body?.adulto !== true) return res.status(400).json({ error: 'requiere-adulto', mensaje: 'La cuenta debe crearla una persona adulta.' });
    if (await datos.usuarioPorEmail(email)) {
      return res.status(409).json({ error: 'email-en-uso', mensaje: 'Ese correo ya tiene una cuenta. Inicia sesión o entra con Google.' });
    }
    const id = await datos.crearUsuario({ email, nombre, hash: await hashearContrasena(contrasena) });
    await abrirSesion(req, res, id);
    await enviarVerificacion(id, email, pideIngles(req) ? 'en' : 'es');
    const u = await datos.usuarioPorId(id);
    res.status(201).json(await publico(u, [], req));
  });

  r.post('/entrar', limiteAcceso, async (req, res) => {
    const email = limpiarEmail(req.body?.email);
    const contrasena = String(req.body?.contrasena ?? '');
    if (email && bloqueado(email)) {
      return res.status(429).json({ error: 'demasiados-intentos', mensaje: 'Demasiados intentos con este correo. Espera unos minutos.' });
    }
    const u = email ? await datos.usuarioPorEmail(email) : null;
    // Siempre se hace el cálculo lento, exista o no el correo (así no se puede adivinar quién tiene cuenta)
    const ok = await verificarContrasena(contrasena.slice(0, 200), u?.hash || await hashDeRelleno());
    if (!u || !u.hash || !ok) {
      if (email) anotarFallo(email);
      return res.status(401).json({ error: 'credenciales', mensaje: MSJ_ENTRAR });
    }
    fallosPorEmail.delete(email);
    await abrirSesion(req, res, u.id);
    res.json(await publico(u, await datos.perfiles(u.id), req));
  });

  r.post('/google', limiteAcceso, async (req, res) => {
    if (!googleClienteId) return res.status(503).json({ error: 'google-apagado', mensaje: 'Entrar con Google no está disponible.' });
    let g;
    try {
      g = await verificarGoogle(req.body?.credencial, { clienteId: googleClienteId });
    } catch {
      return res.status(401).json({ error: 'google-invalido', mensaje: 'No pudimos confirmar tu cuenta de Google. Intenta de nuevo.' });
    }
    let u = await datos.usuarioPorGoogle(g.sub);
    if (!u) {
      const mismoCorreo = await datos.usuarioPorEmail(g.email);
      if (mismoCorreo) {
        // El correo ya tenía una cuenta con contraseña. Como Google confirma que el correo es suyo,
        // se unen. Si ese correo nunca se había confirmado, se borra la contraseña y se cierran
        // sus sesiones: así nadie que haya registrado el correo de otra persona conserva el acceso.
        await datos.vincularGoogle(mismoCorreo.id, g.sub, { quitarContrasena: !mismoCorreo.verificado });
        if (!mismoCorreo.verificado) await datos.borrarSesiones(mismoCorreo.id);
        u = await datos.usuarioPorId(mismoCorreo.id);
      } else {
        const id = await datos.crearUsuario({ email: g.email, nombre: limpiarTexto(g.nombre, 40), googleSub: g.sub, verificado: true });
        u = await datos.usuarioPorId(id);
      }
    }
    await abrirSesion(req, res, u.id);
    res.json(await publico(u, await datos.perfiles(u.id), req));
  });

  // ---------- Recuperar contraseña y confirmar el correo ----------
  async function enviarVerificacion(usuarioId, email, idioma = 'es') {
    if (!correo.disponible) return;
    const token = nuevoToken();
    await datos.crearTokenCorreo(usuarioId, 'verificar', huella(token), 7 * 24 * 60);
    await correo.verificar(email, token, idioma);
  }

  const pedidosPorEmail = new Map();     // máximo 3 correos de recuperación por hora a la misma dirección
  const MSJ_OLVIDE = 'Si ese correo tiene una cuenta, te enviamos un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.';

  r.post('/olvide', limiteAcceso, async (req, res) => {
    const email = limpiarEmail(req.body?.email);
    if (!email) return res.status(400).json({ error: 'email-invalido', mensaje: 'Escribe un correo válido.' });
    if (!correo.disponible) return res.status(503).json({ error: 'correo-apagado', mensaje: 'La recuperación por correo todavía no está disponible.' });
    // La respuesta es SIEMPRE la misma: así no se puede averiguar quién tiene cuenta
    res.json({ ok: true, mensaje: MSJ_OLVIDE });
    const ahora = Date.now();
    const lista = (pedidosPorEmail.get(email) || []).filter(t => ahora - t < 3600_000);
    if (lista.length >= 3) return;
    pedidosPorEmail.set(email, [...lista, ahora]);
    recortarMapa(pedidosPorEmail, { vencido: lista => lista.every(t => Date.now() - t > 3600_000) });
    try {
      const u = await datos.usuarioPorEmail(email);
      if (!u) return;
      const token = nuevoToken();
      await datos.crearTokenCorreo(u.id, 'restablecer', huella(token), 30);
      await correo.recuperar(email, token, pideIngles(req) ? 'en' : 'es');
    } catch (err) { console.warn('[CUENTAS] olvide:', err.message); }
  });

  const tokenValido = t => typeof t === 'string' && /^[A-Za-z0-9_-]{30,60}$/.test(t);

  r.post('/restablecer', limiteAcceso, async (req, res) => {
    const { token, contrasena } = req.body || {};
    if (!tokenValido(token)) return res.status(400).json({ error: 'enlace-invalido', mensaje: 'El enlace no es válido o ya venció. Pide uno nuevo.' });
    const id = await datos.usarTokenCorreo(huella(token), 'restablecer');
    if (!id) return res.status(400).json({ error: 'enlace-invalido', mensaje: 'El enlace no es válido o ya venció. Pide uno nuevo.' });
    const u = await datos.usuarioPorId(id);
    const problema = problemaContrasena(contrasena, { email: u.email, nombre: u.nombre });
    if (problema) {
      // El enlace se gastó: se crea otro igual para que pueda corregir la contraseña sin pedir otro correo
      await datos.crearTokenCorreo(id, 'restablecer', huella(token), 15);
      return res.status(400).json({ error: 'contrasena-debil', mensaje: problema });
    }
    await datos.cambiarContrasena(id, await hashearContrasena(contrasena));
    await datos.marcarVerificado(id);              // quien abre el enlace demuestra que el correo es suyo
    await datos.borrarSesiones(id);                // se cierra la sesión en todos los dispositivos
    await abrirSesion(req, res, id);
    res.json(await publico(await datos.usuarioPorId(id), await datos.perfiles(id), req));
  });

  r.post('/verificar', limiteAcceso, async (req, res) => {
    const { token } = req.body || {};
    const id = tokenValido(token) ? await datos.usarTokenCorreo(huella(token), 'verificar') : null;
    if (!id) return res.status(400).json({ error: 'enlace-invalido', mensaje: 'El enlace no es válido o ya venció.' });
    await datos.marcarVerificado(id);
    res.json({ ok: true });
  });

  r.post('/reenviar-verificacion', requiereSesion, limiteAcceso, async (req, res) => {
    const u = req.sesion.usuario;
    if (!u.verificado) await enviarVerificacion(u.id, u.email, pideIngles(req) ? 'en' : 'es');
    res.json({ ok: true });
  });

  r.post('/salir', async (req, res) => {
    const token = leerCookie(req, COOKIE);
    if (token) await datos.borrarSesion(huella(token));
    quitarCookie(req, res, cookieSegura);
    res.json({ ok: true });
  });

  r.post('/salir-todos', requiereSesion, async (req, res) => {
    await datos.borrarSesiones(req.sesion.usuario.id);
    quitarCookie(req, res, cookieSegura);
    res.json({ ok: true });
  });

  r.post('/contrasena', requiereSesion, limiteAcceso, async (req, res) => {
    const u = req.sesion.usuario;
    if (u.hash && !(await verificarContrasena(String(req.body?.actual ?? '').slice(0, 200), u.hash))) {
      return res.status(401).json({ error: 'credenciales', mensaje: 'La contraseña actual no es correcta.' });
    }
    const problema = problemaContrasena(req.body?.nueva, { email: u.email, nombre: u.nombre });
    if (problema) return res.status(400).json({ error: 'contrasena-debil', mensaje: problema });
    await datos.cambiarContrasena(u.id, await hashearContrasena(req.body.nueva));
    await datos.borrarSesiones(u.id, { menos: req.sesion.tokenHash });     // se cierran los otros dispositivos
    res.json({ ok: true });
  });

  // Borrar la cuenta y todo su contenido (obligatorio para Google Play y una buena práctica de privacidad)
  r.delete('/yo', requiereSesion, limiteAcceso, async (req, res) => {
    const u = req.sesion.usuario;
    const confirmado = u.hash
      ? await verificarContrasena(String(req.body?.contrasena ?? '').slice(0, 200), u.hash)
      : limpiarEmail(req.body?.email) === u.email;
    if (!confirmado) {
      return res.status(401).json({ error: 'confirmacion', mensaje: u.hash ? 'La contraseña no es correcta.' : 'Escribe tu correo exactamente para confirmar.' });
    }
    // Si paga Premium, primero se cancela la suscripción (así no le siguen cobrando)
    if (pagos && !(await pagos.cancelarAntesDeBorrar(u.id))) {
      return res.status(409).json({ error: 'suscripcion-activa', mensaje: 'No pudimos cancelar tu suscripción Premium. Cancélala en «Gestionar mi suscripción» y vuelve a intentarlo.' });
    }
    await datos.borrarUsuario(u.id);
    quitarCookie(req, res, cookieSegura);
    res.json({ ok: true });
  });

  // ---------- Perfiles ----------
  function validarPerfil(body) {
    // Se valida tal como llegó (sin "arreglarlo" en silencio): solo letras, números y espacios
    const nombre = String(body?.nombre ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
    if (!/^[\p{L}\p{N} ]{1,20}$/u.test(nombre)) return { error: 'Escribe un nombre de 1 a 20 letras o números.' };
    const avatar = String(body?.avatar ?? '');
    if (!AVATARES.includes(avatar)) return { error: 'Elige uno de los avatares.' };
    return { nombre, avatar };
  }

  r.post('/perfiles', requiereSesion, async (req, res) => {
    const v = validarPerfil(req.body);
    if (v.error) return res.status(400).json({ error: 'perfil-invalido', mensaje: v.error });
    const actuales = await datos.perfiles(req.sesion.usuario.id);
    const max = maxPerfiles(req.sesion.usuario, req);
    if (actuales.length >= max) {
      return res.status(403).json(esPremium(req.sesion.usuario, req)
        ? { error: 'max-perfiles', mensaje: `Tu cuenta Premium puede tener hasta ${MAX_PERFILES_PREMIUM} perfiles.` }
        : { error: 'requiere-premium', mensaje: `La cuenta gratis tiene ${MAX_PERFILES_GRATIS} perfil. Con Premium puedes tener hasta ${MAX_PERFILES_PREMIUM}.` });
    }
    res.status(201).json({ perfil: await datos.crearPerfil(req.sesion.usuario.id, v.nombre, v.avatar) });
  });

  const idPerfil = req => Number.parseInt(req.params.id, 10);

  r.patch('/perfiles/:id', requiereSesion, async (req, res) => {
    const p = await datos.perfil(req.sesion.usuario.id, idPerfil(req));
    if (!p) return res.status(404).json({ error: 'perfil-no-existe' });
    const v = validarPerfil(req.body);
    if (v.error) return res.status(400).json({ error: 'perfil-invalido', mensaje: v.error });
    await datos.editarPerfil(req.sesion.usuario.id, p.id, v.nombre, v.avatar);
    res.json({ perfil: { id: p.id, nombre: v.nombre, avatar: v.avatar } });
  });

  r.delete('/perfiles/:id', requiereSesion, async (req, res) => {
    const p = await datos.perfil(req.sesion.usuario.id, idPerfil(req));
    if (!p) return res.status(404).json({ error: 'perfil-no-existe' });
    await datos.borrarPerfil(req.sesion.usuario.id, p.id);
    res.json({ ok: true });
  });

  // ---------- Avance de un perfil ----------
  r.get('/perfiles/:id/progreso', requiereSesion, async (req, res) => {
    const p = await datos.perfil(req.sesion.usuario.id, idPerfil(req));
    if (!p) return res.status(404).json({ error: 'perfil-no-existe' });
    res.json({ datos: await datos.progreso(p.id) });
  });

  r.put('/perfiles/:id/progreso', requiereSesion, async (req, res) => {
    const p = await datos.perfil(req.sesion.usuario.id, idPerfil(req));
    if (!p) return res.status(404).json({ error: 'perfil-no-existe' });
    const entrada = req.body?.datos;
    if (!entrada || typeof entrada !== 'object' || Array.isArray(entrada)) return res.status(400).json({ error: 'datos-invalidos' });
    const limpio = {};
    for (const [clave, valor] of Object.entries(entrada)) {
      if (!CLAVES_PROGRESO.includes(clave)) return res.status(400).json({ error: 'clave-no-permitida', mensaje: `No se puede guardar «${clave}».` });
      if (valor !== null && (typeof valor !== 'string' || valor.length > MAX_VALOR)) return res.status(400).json({ error: 'valor-invalido' });
      limpio[clave] = valor;
    }
    const actual = await datos.progreso(p.id);
    const total = Object.entries({ ...actual, ...limpio }).reduce((n, [, v]) => n + (v ? v.length : 0), 0);
    if (total > MAX_TOTAL) return res.status(413).json({ error: 'demasiados-datos', mensaje: 'Hay demasiado avance guardado en este perfil.' });
    await datos.guardarProgreso(p.id, limpio);
    res.json({ ok: true });
  });

  r.use((req, res) => res.status(404).json({ error: 'ruta-no-encontrada' }));
  // eslint-disable-next-line no-unused-vars
  r.use((err, req, res, next) => {
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'demasiado-grande' });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'json-invalido' });
    if (err.code === 'SERVIDOR_OCUPADO') {            // la fila de contraseñas está llena (seguridad.js)
      res.set('Retry-After', '5');
      return res.status(503).json({ error: 'ocupado', mensaje: err.message });
    }
    console.error('[CUENTAS]', err.message);
    res.status(500).json({ error: 'error-interno', mensaje: 'Algo salió mal. Intenta de nuevo.' });
  });

  // Sesión + Premium (para el contenido Premium: /api/contenido)
  const soloPremium = (req, res, next) => (esPremium(req.sesion.usuario, req)
    ? next()
    : res.status(403).json({ error: 'requiere-premium', mensaje: 'Esto es parte de Cerebrito Premium.' }));
  const requierePremium = [requiereSesion, soloPremium];

  return { rutas: r, datos, requiereSesion, requierePremium };
}
