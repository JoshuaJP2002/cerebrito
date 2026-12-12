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

export const COOKIE = 'cb_sesion';
const DIAS_SESION = 30;
const MAX_SESIONES = 10;
const MAX_PERFILES = 6;
export const AVATARES = ['🦊', '🐼', '🐯', '🦁', '🐸', '🐵', '🦄', '🐙', '🐢', '🦉', '🐬', '🐝', '🦖', '🐧', '🐱', '🐶', '🚀', '⚽', '🎨', '🌈'];
// Lo único que se puede guardar como avance de un perfil (lo mismo que la app guarda en el dispositivo)
export const CLAVES_PROGRESO = [
  'favoritos', 'recientes', 'nivel', 'idiomas',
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

    // Borrar TODO lo de una persona
    async borrarUsuario(id) {
      await lote([
        { sql: 'DELETE FROM progreso WHERE perfil_id IN (SELECT id FROM perfiles WHERE usuario_id = ?)', args: [id] },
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
function ponerCookie(req, res, token) {
  res.cookie(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: esHttps(req), path: '/', maxAge: DIAS_SESION * 24 * 3600 * 1000
  });
}
const quitarCookie = (req, res) => res.clearCookie(COOKIE, { httpOnly: true, sameSite: 'lax', secure: esHttps(req), path: '/' });

/**
 * @param {object} o
 * @param {object} o.sql  { uno, todos, ejecutar, lote } de la base de datos
 * @param {string} [o.googleClienteId]
 * @param {Function} [o.verificarGoogle]  para las pruebas
 * @param {{ entrar?: number, ventanaMs?: number }} [o.limites]
 */
export function crearRutasCuentas({ sql, googleClienteId = '', verificarGoogle = verificarTokenGoogle, limites = {} }) {
  const datos = crearDatos(sql);
  const r = express.Router();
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
    if (fallosPorEmail.size > 50_000) fallosPorEmail.clear();       // nunca crece sin control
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
    if (new Date(`${String(s.expira).replace(' ', 'T')}Z`) - Date.now() < 15 * 24 * 3600 * 1000) await datos.renovarSesion(h);
    return { usuario, tokenHash: h };
  }
  const requiereSesion = async (req, res, next) => {
    try {
      const s = await sesionActual(req);
      if (!s) return res.status(401).json({ error: 'sin-sesion', mensaje: 'Inicia sesión para continuar.' });
      req.sesion = s;
      next();
    } catch (err) { next(err); }
  };

  async function abrirSesion(req, res, usuarioId) {
    const token = nuevoToken();
    await datos.crearSesion(usuarioId, huella(token));
    ponerCookie(req, res, token);
  }

  const publico = (u, perfiles) => ({
    usuario: { email: u.email, nombre: u.nombre, premium: u.premium, conContrasena: Boolean(u.hash), conGoogle: Boolean(u.googleSub) },
    perfiles
  });

  // ---------- Rutas ----------
  r.get('/config', (req, res) => res.json({ google: googleClienteId || null, avatares: AVATARES, maxPerfiles: MAX_PERFILES }));

  r.get('/yo', async (req, res) => {
    const s = await sesionActual(req);
    if (!s) return res.json({ usuario: null, perfiles: [] });
    res.json(publico(s.usuario, await datos.perfiles(s.usuario.id)));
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
    const u = await datos.usuarioPorId(id);
    res.status(201).json(publico(u, []));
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
    res.json(publico(u, await datos.perfiles(u.id)));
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
    res.json(publico(u, await datos.perfiles(u.id)));
  });

  r.post('/salir', async (req, res) => {
    const token = leerCookie(req, COOKIE);
    if (token) await datos.borrarSesion(huella(token));
    quitarCookie(req, res);
    res.json({ ok: true });
  });

  r.post('/salir-todos', requiereSesion, async (req, res) => {
    await datos.borrarSesiones(req.sesion.usuario.id);
    quitarCookie(req, res);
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
    await datos.borrarUsuario(u.id);
    quitarCookie(req, res);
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
    if (actuales.length >= MAX_PERFILES) return res.status(400).json({ error: 'max-perfiles', mensaje: `Puedes tener hasta ${MAX_PERFILES} perfiles.` });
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
      if (valor !== null) { try { JSON.parse(valor); } catch { return res.status(400).json({ error: 'valor-invalido' }); } }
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
    console.error('[CUENTAS]', err.message);
    res.status(500).json({ error: 'error-interno', mensaje: 'Algo salió mal. Intenta de nuevo.' });
  });

  return { rutas: r, datos };
}
