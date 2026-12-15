// Pruebas de las cuentas: registro, entrar, sesiones, Google, perfiles, avance y seguridad
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';
import { verificarTokenGoogle } from '../server/google.js';
import { hashearContrasena, verificarContrasena, problemaContrasena, limpiarEmail } from '../server/seguridad.js';

const CARPETA_TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-cuentas-'));
let n = 0;
const urlTemporal = () => `file:${path.join(CARPETA_TMP, `bd-${++n}.db`)}`;
process.on('exit', () => { try { fs.rmSync(CARPETA_TMP, { recursive: true, force: true }); } catch { /* abiertos */ } });

// ---------- Un "Google" de mentira: firmamos tokens con nuestra propia llave ----------
const CLIENTE = 'prueba.apps.googleusercontent.com';
const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const JWK = { ...publicKey.export({ format: 'jwk' }), kid: 'llave-1', alg: 'RS256', use: 'sig' };
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
function tokenGoogle(datos = {}, { kid = 'llave-1', llave = privateKey } = {}) {
  const ahora = Math.floor(Date.now() / 1000);
  const cuerpo = { iss: 'https://accounts.google.com', aud: CLIENTE, sub: '1001', email: 'ana@gmail.com', email_verified: true, given_name: 'Ana', iat: ahora, exp: ahora + 3600, ...datos };
  const firmado = `${b64({ alg: 'RS256', kid, typ: 'JWT' })}.${b64(cuerpo)}`;
  return `${firmado}.${crypto.sign('RSA-SHA256', Buffer.from(firmado), llave).toString('base64url')}`;
}
const obtenerLlaves = async () => [JWK];

// Correo de mentira: guarda los enlaces en vez de enviarlos
const enviados = [];
const correoFalso = {
  disponible: true,
  recuperar: async (para, token) => { enviados.push({ tipo: 'restablecer', para, token }); return true; },
  verificar: async (para, token) => { enviados.push({ tipo: 'verificar', para, token }); return true; }
};
const ultimo = (tipo, para) => [...enviados].reverse().find(e => e.tipo === tipo && e.para === para);

async function iniciar() {
  const db = await abrirBaseDeDatos({ url: urlTemporal() });
  const diccionario = crearDiccionario({ db, generar: null });
  const app = crearApp({
    db, diccionario, limites: { general: 1000, busquedas: 1000, cuentas: 1000 },
    cuentas: {
      googleClienteId: CLIENTE,
      verificarGoogle: (cred, o) => verificarTokenGoogle(cred, { ...o, obtenerLlaves }),
      correo: correoFalso,
      limites: { entrar: 1000 }
    }
  });
  const server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}/api/cuentas`;
  // Un "navegador" sencillo que recuerda su cookie
  const navegador = () => {
    let cookie = '';
    return async (metodo, ruta, cuerpo, { sinCabecera = false, origen = null } = {}) => {
      const res = await fetch(base + ruta, {
        method: metodo,
        headers: {
          ...(cookie ? { Cookie: cookie } : {}),
          ...(cuerpo ? { 'Content-Type': 'application/json' } : {}),
          ...(sinCabecera ? {} : { 'X-Cerebrito': '1' }),
          ...(origen ? { Origin: origen } : {})
        },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined
      });
      const nueva = res.headers.get('set-cookie');
      if (nueva) cookie = /cb_sesion=([^;]*)/.exec(nueva)?.[1] ? `cb_sesion=${/cb_sesion=([^;]*)/.exec(nueva)[1]}` : '';
      return { status: res.status, body: await res.json(), setCookie: nueva };
    };
  };
  return { db, server, navegador };
}
const CLAVE = 'una frase larga y segura';

describe('seguridad', () => {
  test('las contraseñas se guardan con scrypt y se verifican', async () => {
    const h = await hashearContrasena(CLAVE);
    assert.match(h, /^scrypt\$32768\$8\$1\$/);
    assert.ok(!h.includes(CLAVE));
    assert.equal(await verificarContrasena(CLAVE, h), true);
    assert.equal(await verificarContrasena('otra cosa distinta', h), false);
    assert.notEqual(await hashearContrasena(CLAVE), h, 'cada hash lleva su propia sal');
  });

  test('reglas de contraseñas y correos', () => {
    assert.ok(problemaContrasena('corta'));
    assert.ok(problemaContrasena('1234567890'));
    assert.ok(problemaContrasena('joshua12345678', { email: 'joshua@x.com' }));
    assert.equal(problemaContrasena(CLAVE), null);
    assert.equal(limpiarEmail(' Ana@Gmail.COM '), 'ana@gmail.com');
    assert.equal(limpiarEmail('no-es-correo'), null);
  });

  test('tokens de Google: solo se aceptan los válidos', async () => {
    const o = { clienteId: CLIENTE, obtenerLlaves };
    assert.equal((await verificarTokenGoogle(tokenGoogle(), o)).email, 'ana@gmail.com');
    const otra = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey;
    await assert.rejects(verificarTokenGoogle(tokenGoogle({}, { llave: otra }), o), /Firma/);
    await assert.rejects(verificarTokenGoogle(tokenGoogle({ aud: 'otra-app' }), o), /otra app/);
    await assert.rejects(verificarTokenGoogle(tokenGoogle({ exp: 1000 }), o), /vencido/);
    await assert.rejects(verificarTokenGoogle(tokenGoogle({ iss: 'https://malo.com' }), o), /Emisor/);
    await assert.rejects(verificarTokenGoogle(tokenGoogle({ email_verified: false }), o), /verificar/);
    await assert.rejects(verificarTokenGoogle('basura', o), /formato/);
  });
});

describe('cuentas', () => {
  let ctx;
  before(async () => { ctx = await iniciar(); });
  after(() => { ctx.server.close(); ctx.db.cerrar(); });

  test('registro → sesión con cookie segura → /yo', async () => {
    const nav = ctx.navegador();
    assert.equal((await nav('GET', '/yo')).body.usuario, null);
    const r = await nav('POST', '/registro', { email: 'Mama@Correo.com', contrasena: CLAVE, nombre: 'Rosa', adulto: true });
    assert.equal(r.status, 201, JSON.stringify(r.body));
    assert.match(r.setCookie, /HttpOnly/i);
    assert.match(r.setCookie, /SameSite=Lax/i);
    const yo = await nav('GET', '/yo');
    assert.equal(yo.body.usuario.email, 'mama@correo.com');
    assert.equal(yo.body.usuario.conContrasena, true);
    assert.ok(!JSON.stringify(yo.body).includes('scrypt'), 'nunca se devuelve el hash');
    // La sesión se guarda como huella, no como el token
    const fila = await ctx.db.sql.uno('SELECT token_hash FROM sesiones LIMIT 1');
    assert.match(fila.token_hash, /^[0-9a-f]{64}$/);
  });

  test('el registro exige adulto, correo válido y contraseña fuerte', async () => {
    const nav = ctx.navegador();
    assert.equal((await nav('POST', '/registro', { email: 'x@y.com', contrasena: CLAVE })).body.error, 'requiere-adulto');
    assert.equal((await nav('POST', '/registro', { email: 'malo', contrasena: CLAVE, adulto: true })).body.error, 'email-invalido');
    assert.equal((await nav('POST', '/registro', { email: 'x@y.com', contrasena: '123', adulto: true })).body.error, 'contrasena-debil');
    assert.equal((await nav('POST', '/registro', { email: 'mama@correo.com', contrasena: CLAVE, adulto: true })).status, 409);
  });

  test('entrar: mismo mensaje si el correo no existe o la contraseña está mal', async () => {
    const nav = ctx.navegador();
    const mala = await nav('POST', '/entrar', { email: 'mama@correo.com', contrasena: 'equivocada123' });
    const noExiste = await nav('POST', '/entrar', { email: 'nadie@correo.com', contrasena: 'equivocada123' });
    assert.equal(mala.status, 401);
    assert.deepEqual(mala.body, noExiste.body);
    const ok = await nav('POST', '/entrar', { email: 'MAMA@correo.com', contrasena: CLAVE });
    assert.equal(ok.status, 200);
    assert.equal((await nav('GET', '/yo')).body.usuario.email, 'mama@correo.com');
    await nav('POST', '/salir');
    assert.equal((await nav('GET', '/yo')).body.usuario, null, 'después de salir ya no hay sesión');
  });

  test('bloquea un correo después de muchos intentos fallidos', async () => {
    const nav = ctx.navegador();
    await nav('POST', '/registro', { email: 'tio@correo.com', contrasena: CLAVE, adulto: true });
    let ultimo;
    for (let i = 0; i < 9; i++) ultimo = await nav('POST', '/entrar', { email: 'tio@correo.com', contrasena: `mala-${i}-contraseña` });
    assert.equal(ultimo.status, 429);
    assert.equal((await nav('POST', '/entrar', { email: 'tio@correo.com', contrasena: CLAVE })).status, 429, 'ni con la correcta mientras dure el bloqueo');
  });

  test('CSRF: sin la cabecera o desde otro sitio se rechaza', async () => {
    const nav = ctx.navegador();
    assert.equal((await nav('POST', '/entrar', { email: 'a@b.com', contrasena: CLAVE }, { sinCabecera: true })).status, 403);
    assert.equal((await nav('POST', '/entrar', { email: 'a@b.com', contrasena: CLAVE }, { origen: 'https://sitio-malo.com' })).status, 403);
  });

  test('Google: crea la cuenta y la segunda vez entra a la misma', async () => {
    const nav = ctx.navegador();
    const r = await nav('POST', '/google', { credencial: tokenGoogle() });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal(r.body.usuario.conGoogle, true);
    assert.equal(r.body.usuario.conContrasena, false);
    const otra = await ctx.navegador()('POST', '/google', { credencial: tokenGoogle() });
    assert.equal(otra.body.usuario.email, 'ana@gmail.com');
    const cuantos = await ctx.db.sql.uno("SELECT COUNT(*) AS n FROM usuarios WHERE email = 'ana@gmail.com'");
    assert.equal(Number(cuantos.n), 1);
    assert.equal((await nav('POST', '/google', { credencial: 'falso.token.malo' })).status, 401);
  });

  test('Google une la cuenta del mismo correo y le quita la contraseña no confirmada', async () => {
    // Alguien registró este correo con contraseña antes que su dueña
    const intruso = ctx.navegador();
    await intruso('POST', '/registro', { email: 'lucia@gmail.com', contrasena: CLAVE, adulto: true });
    // La dueña entra con Google: se une a esa cuenta…
    const r = await ctx.navegador()('POST', '/google', { credencial: tokenGoogle({ sub: '2002', email: 'lucia@gmail.com' }) });
    assert.equal(r.body.usuario.conGoogle, true);
    assert.equal(r.body.usuario.conContrasena, false, 'la contraseña del intruso se borró');
    // …y el intruso perdió su sesión y su contraseña
    assert.equal((await intruso('GET', '/yo')).body.usuario, null);
    assert.equal((await ctx.navegador()('POST', '/entrar', { email: 'lucia@gmail.com', contrasena: CLAVE })).status, 401);
  });

  test('perfiles de niños: solo nombre y avatar, y cada cuenta ve solo los suyos', async () => {
    const mama = ctx.navegador();
    await mama('POST', '/entrar', { email: 'mama@correo.com', contrasena: CLAVE });
    const p = await mama('POST', '/perfiles', { nombre: 'Sofía', avatar: '🦊' });
    assert.equal(p.status, 201, JSON.stringify(p.body));
    assert.equal((await mama('POST', '/perfiles', { nombre: '<script>', avatar: '🦊' })).status, 400);
    assert.equal((await mama('POST', '/perfiles', { nombre: 'Luis', avatar: '💀' })).status, 400, 'solo avatares de la lista');
    // Otra cuenta no puede ver ni tocar ese perfil
    const otro = ctx.navegador();
    await otro('POST', '/registro', { email: 'otro@correo.com', contrasena: CLAVE, adulto: true });
    assert.equal((await otro('GET', `/perfiles/${p.body.perfil.id}/progreso`)).status, 404);
    assert.equal((await otro('DELETE', `/perfiles/${p.body.perfil.id}`)).status, 404);
    assert.equal((await mama('GET', '/yo')).body.perfiles.length, 1);
    // Sin sesión, nada
    assert.equal((await ctx.navegador()('GET', `/perfiles/${p.body.perfil.id}/progreso`)).status, 401);
  });

  test('avance por perfil: guarda, lee y rechaza claves o datos raros', async () => {
    const mama = ctx.navegador();
    await mama('POST', '/entrar', { email: 'mama@correo.com', contrasena: CLAVE });
    const id = (await mama('GET', '/yo')).body.perfiles[0].id;
    const datos = { favoritos: JSON.stringify(['jirafa']), 'cerebrito:progreso': JSON.stringify({ xp: 120 }) };
    assert.equal((await mama('PUT', `/perfiles/${id}/progreso`, { datos })).status, 200);
    assert.deepEqual((await mama('GET', `/perfiles/${id}/progreso`)).body.datos, datos);
    assert.equal((await mama('PUT', `/perfiles/${id}/progreso`, { datos: { 'cerebrito:tema': '"noche"' } })).status, 400, 'clave no permitida');
    assert.equal((await mama('PUT', `/perfiles/${id}/progreso`, { datos: { favoritos: 123 } })).status, 400, 'solo texto');
    // Algunos ajustes se guardan como texto simple (ej. el tamaño de letra de los cuentos)
    assert.equal((await mama('PUT', `/perfiles/${id}/progreso`, { datos: { 'cerebrito:cuentos-letra': 'grande' } })).status, 200);
    assert.equal((await mama('PUT', `/perfiles/${id}/progreso`, { datos: { favoritos: JSON.stringify('x'.repeat(100_001)) } })).status, 400);
    assert.equal((await mama('PUT', `/perfiles/${id}/progreso`, { datos: { favoritos: null } })).status, 200);
    assert.equal((await mama('GET', `/perfiles/${id}/progreso`)).body.datos.favoritos, undefined);
  });

  test('cambiar la contraseña cierra los otros dispositivos', async () => {
    const celular = ctx.navegador();
    const compu = ctx.navegador();
    await celular('POST', '/registro', { email: 'papa@correo.com', contrasena: CLAVE, adulto: true });
    await compu('POST', '/entrar', { email: 'papa@correo.com', contrasena: CLAVE });
    const nueva = 'otra frase todavía más larga';
    assert.equal((await compu('POST', '/contrasena', { actual: 'mala contraseña 1', nueva })).status, 401);
    assert.equal((await compu('POST', '/contrasena', { actual: CLAVE, nueva })).status, 200);
    assert.ok((await compu('GET', '/yo')).body.usuario, 'este dispositivo sigue dentro');
    assert.equal((await celular('GET', '/yo')).body.usuario, null, 'el otro se cerró');
  });

  test('borrar la cuenta elimina todo', async () => {
    const nav = ctx.navegador();
    await nav('POST', '/registro', { email: 'borrar@correo.com', contrasena: CLAVE, adulto: true });
    const p = (await nav('POST', '/perfiles', { nombre: 'Leo', avatar: '🐼' })).body.perfil;
    await nav('PUT', `/perfiles/${p.id}/progreso`, { datos: { favoritos: '["sol"]' } });
    assert.equal((await nav('DELETE', '/yo', { contrasena: 'equivocada 123' })).status, 401);
    assert.equal((await nav('DELETE', '/yo', { contrasena: CLAVE })).status, 200);
    assert.equal((await nav('GET', '/yo')).body.usuario, null);
    assert.equal(await ctx.db.sql.uno("SELECT * FROM usuarios WHERE email = 'borrar@correo.com'"), null);
    assert.equal(await ctx.db.sql.uno('SELECT * FROM progreso WHERE perfil_id = ?', [p.id]), null);
    assert.equal(await ctx.db.sql.uno('SELECT * FROM perfiles WHERE id = ?', [p.id]), null);
  });

  test('una cookie inventada no abre ninguna sesión', async () => {
    const res = await fetch(`http://127.0.0.1:${ctx.server.address().port}/api/cuentas/yo`, { headers: { Cookie: 'cb_sesion=inventada' } });
    assert.equal((await res.json()).usuario, null);
  });
});

describe('recuperar contraseña y confirmar correo', () => {
  let ctx;
  before(async () => { ctx = await iniciar(); });
  after(() => { ctx.server.close(); ctx.db.cerrar(); });

  test('al registrarse llega el enlace para confirmar el correo, y sirve una sola vez', async () => {
    const nav = ctx.navegador();
    const r = await nav('POST', '/registro', { email: 'nuevo@correo.com', contrasena: CLAVE, adulto: true });
    assert.equal(r.body.usuario.verificado, false);
    const { token } = ultimo('verificar', 'nuevo@correo.com');
    assert.equal((await nav('POST', '/verificar', { token })).status, 200);
    assert.equal((await nav('GET', '/yo')).body.usuario.verificado, true);
    assert.equal((await nav('POST', '/verificar', { token })).status, 400, 'el mismo enlace no sirve dos veces');
  });

  test('«olvidé mi contraseña» responde igual exista o no el correo', async () => {
    const nav = ctx.navegador();
    const antes = enviados.length;
    const existe = await nav('POST', '/olvide', { email: 'nuevo@correo.com' });
    const noExiste = await nav('POST', '/olvide', { email: 'fantasma@correo.com' });
    assert.equal(existe.status, 200);
    assert.deepEqual(existe.body, noExiste.body);
    await new Promise(r => setTimeout(r, 400));          // el correo se envía después de responder
    assert.equal(enviados.length, antes + 1, 'solo se envió al correo que sí existe');
  });

  test('restablecer: cambia la contraseña, cierra las otras sesiones y el enlace no se reutiliza', async () => {
    const viejo = ctx.navegador();
    await viejo('POST', '/entrar', { email: 'nuevo@correo.com', contrasena: CLAVE });
    await ctx.navegador()('POST', '/olvide', { email: 'nuevo@correo.com' });
    await new Promise(r => setTimeout(r, 400));
    const { token } = ultimo('restablecer', 'nuevo@correo.com');
    const nav = ctx.navegador();
    // Contraseña débil: error, pero el enlace sigue sirviendo para corregirla
    assert.equal((await nav('POST', '/restablecer', { token, contrasena: '123' })).status, 400);
    const nueva = 'mi nueva frase secreta larga';
    const r = await nav('POST', '/restablecer', { token, contrasena: nueva });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal((await nav('GET', '/yo')).body.usuario.email, 'nuevo@correo.com', 'queda dentro con la nueva');
    assert.equal((await viejo('GET', '/yo')).body.usuario, null, 'la sesión vieja se cerró');
    assert.equal((await ctx.navegador()('POST', '/entrar', { email: 'nuevo@correo.com', contrasena: CLAVE })).status, 401);
    assert.equal((await ctx.navegador()('POST', '/entrar', { email: 'nuevo@correo.com', contrasena: nueva })).status, 200);
    assert.equal((await ctx.navegador()('POST', '/restablecer', { token, contrasena: 'otra frase distinta larga' })).status, 400, 'enlace gastado');
    assert.equal((await ctx.navegador()('POST', '/restablecer', { token: 'x'.repeat(43), contrasena: nueva })).status, 400, 'enlace inventado');
  });

  test('solo 3 correos de recuperación por hora a la misma dirección', async () => {
    const antes = enviados.filter(e => e.para === 'mama2@correo.com').length;
    await ctx.navegador()('POST', '/registro', { email: 'mama2@correo.com', contrasena: CLAVE, adulto: true });
    for (let i = 0; i < 5; i++) await ctx.navegador()('POST', '/olvide', { email: 'mama2@correo.com' });
    await new Promise(r => setTimeout(r, 500));
    const recuperar = enviados.filter(e => e.para === 'mama2@correo.com' && e.tipo === 'restablecer').length;
    assert.equal(recuperar, 3);
    assert.ok(antes >= 0);
  });

  test('al entrar se cierra la sesión anterior de ese navegador', async () => {
    const nav = ctx.navegador();
    await nav('POST', '/entrar', { email: 'mama2@correo.com', contrasena: CLAVE });
    const antes = Number((await ctx.db.sql.uno('SELECT COUNT(*) AS n FROM sesiones')).n);
    await nav('POST', '/entrar', { email: 'mama2@correo.com', contrasena: CLAVE });
    const despues = Number((await ctx.db.sql.uno('SELECT COUNT(*) AS n FROM sesiones')).n);
    assert.equal(despues, antes, 'no se acumulan sesiones viejas');
  });

  test('cabeceras de seguridad', async () => {
    const res = await fetch(`http://127.0.0.1:${ctx.server.address().port}/`);
    assert.match(res.headers.get('permissions-policy'), /camera=\(\)/);
    assert.match(res.headers.get('content-security-policy'), /script-src 'self' https:\/\/accounts\.google\.com\/gsi\/client/);
    assert.ok(!/script-src[^;]*unsafe-inline/.test(res.headers.get('content-security-policy')), 'nunca scripts en línea');
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.match(res.headers.get('strict-transport-security') || '', /max-age=/);
  });
});

describe('perfiles: gratis 1, Premium 3', () => {
  let ctx;
  before(async () => { ctx = await iniciar(); });
  after(() => { ctx.server.close(); ctx.db.cerrar(); });

  test('la cuenta gratis solo puede tener 1 perfil', async () => {
    const nav = ctx.navegador();
    const r = await nav('POST', '/registro', { email: 'gratis@correo.com', contrasena: CLAVE, adulto: true });
    assert.equal(r.body.usuario.maxPerfiles, 1);
    assert.equal((await nav('POST', '/perfiles', { nombre: 'Uno', avatar: '🦊' })).status, 201);
    const segundo = await nav('POST', '/perfiles', { nombre: 'Dos', avatar: '🐼' });
    assert.equal(segundo.status, 403);
    assert.equal(segundo.body.error, 'requiere-premium');
  });

  test('la cuenta Premium puede tener 3 perfiles (y no 4)', async () => {
    const nav = ctx.navegador();
    await nav('POST', '/registro', { email: 'premium@correo.com', contrasena: CLAVE, adulto: true });
    await ctx.db.sql.ejecutar("UPDATE usuarios SET premium_hasta = datetime('now', '+30 days') WHERE email = 'premium@correo.com'");
    assert.equal((await nav('GET', '/yo')).body.usuario.maxPerfiles, 3);
    for (const [nombre, avatar] of [['Uno', '🦊'], ['Dos', '🐼'], ['Tres', '🐯']]) {
      assert.equal((await nav('POST', '/perfiles', { nombre, avatar })).status, 201, nombre);
    }
    const cuarto = await nav('POST', '/perfiles', { nombre: 'Cuatro', avatar: '🦁' });
    assert.equal(cuarto.status, 403);
    assert.equal(cuarto.body.error, 'max-perfiles');
  });

  test('si el Premium vence, conserva sus perfiles pero no puede crear más', async () => {
    const nav = ctx.navegador();
    await nav('POST', '/entrar', { email: 'premium@correo.com', contrasena: CLAVE });
    await ctx.db.sql.ejecutar("UPDATE usuarios SET premium_hasta = datetime('now', '-1 day') WHERE email = 'premium@correo.com'");
    const yo = (await nav('GET', '/yo')).body;
    assert.equal(yo.perfiles.length, 3, 'no se borra nada');
    assert.equal(yo.usuario.premium, false);
    assert.equal((await nav('POST', '/perfiles', { nombre: 'Otro', avatar: '🦁' })).status, 403);
  });
});
