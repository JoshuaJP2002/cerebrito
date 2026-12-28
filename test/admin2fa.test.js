// Verificación en dos pasos del panel de administrador (totp.js + admin.js)
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  base32Codificar, base32Decodificar, codigoTotp, contadorDe, verificarTotp, nuevoSecreto, secretoValido, uriTotp
} from '../server/totp.js';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';

// Vector de prueba del estándar (RFC 6238): secreto ASCII "12345678901234567890"
const SECRETO_RFC = base32Codificar(Buffer.from('12345678901234567890'));

describe('códigos TOTP', () => {
  test('base32 de ida y vuelta', () => {
    assert.equal(SECRETO_RFC, 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
    assert.equal(base32Decodificar('gezd gnbv-gy3t qojq gezd gnbv gy3t qojq').toString(), '12345678901234567890');
    assert.equal(base32Decodificar('no válido!'), null);
  });

  test('coincide con los vectores del RFC 6238', () => {
    // Los valores del RFC son de 8 dígitos; las apps usan los 6 últimos
    assert.equal(codigoTotp(SECRETO_RFC, contadorDe(59_000)), '287082');
    assert.equal(codigoTotp(SECRETO_RFC, contadorDe(1_111_111_109_000)), '081804');
    assert.equal(codigoTotp(SECRETO_RFC, contadorDe(1_234_567_890_000)), '005924');
    assert.equal(codigoTotp(SECRETO_RFC, contadorDe(2_000_000_000_000)), '279037');
  });

  test('acepta el código de ahora y 30 s antes o después, nada más', () => {
    const ahora = 1_800_000_000_000;
    const n = contadorDe(ahora);
    assert.equal(verificarTotp(SECRETO_RFC, codigoTotp(SECRETO_RFC, n), { ahora }), n);
    assert.equal(verificarTotp(SECRETO_RFC, codigoTotp(SECRETO_RFC, n - 1), { ahora }), n - 1);
    assert.equal(verificarTotp(SECRETO_RFC, codigoTotp(SECRETO_RFC, n + 1), { ahora }), n + 1);
    assert.equal(verificarTotp(SECRETO_RFC, codigoTotp(SECRETO_RFC, n - 3), { ahora }), null);
    assert.equal(verificarTotp(SECRETO_RFC, '12345', { ahora }), null);
    assert.equal(verificarTotp(SECRETO_RFC, 'abcdef', { ahora }), null);
  });

  test('un código ya usado no sirve otra vez', () => {
    const ahora = 1_800_000_000_000;
    const codigo = codigoTotp(SECRETO_RFC, contadorDe(ahora));
    const usado = verificarTotp(SECRETO_RFC, codigo, { ahora });
    assert.equal(verificarTotp(SECRETO_RFC, codigo, { ahora, ultimo: usado }), null);
  });

  test('secretos nuevos y enlace para la app', () => {
    const s = nuevoSecreto();
    assert.equal(secretoValido(s), true);
    assert.equal(base32Decodificar(s).length, 20);
    assert.notEqual(nuevoSecreto(), s);
    assert.equal(secretoValido('ABC'), false);
    assert.match(uriTotp(s), /^otpauth:\/\/totp\/Cerebrito:admin\?secret=[A-Z2-7]+&issuer=Cerebrito/);
  });
});

// Manda el código del contador `n` cuando ya es válido (como mucho espera hasta el siguiente periodo de 30 s)
async function fetchConReloj(srv, pase, codigo, n) {
  const espera = n * 30_000 - Date.now() - 30_000;        // la ventana acepta el código siguiente
  if (espera > 0) await new Promise(r => setTimeout(r, espera));
  return srv.pedir('POST', '/entrar/codigo', { cuerpo: { pase, codigo } });
}

// ---------- El panel con dos pasos ----------
const CLAVE = 'una-clave-de-admin-larga';
const SECRETO = nuevoSecreto();
const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-admin2fa-'));
let n = 0;

async function servidor(totp) {
  const db = await abrirBaseDeDatos({ url: `file:${path.join(carpeta, `bd-${++n}.db`)}` });
  const app = crearApp({ db, diccionario: crearDiccionario({ db, generar: null }), admin: { clave: CLAVE, totp } });
  const s = await new Promise(r => { const x = app.listen(0, () => r(x)); });
  const base = `http://127.0.0.1:${s.address().port}/api/admin`;
  const pedir = async (metodo, ruta, { cuerpo, token } = {}) => {
    const r = await fetch(base + ruta, {
      method: metodo,
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    return { status: r.status, body: await r.json().catch(() => ({})) };
  };
  return { s, pedir };
}

describe('panel de administrador con dos pasos', () => {
  let con;
  let sin;
  let con2;           // servidores aparte: así los intentos fallidos de una prueba no llenan
  let con3;           // el límite de 10 fallos de otra
  before(async () => {
    con = await servidor(SECRETO); sin = await servidor('');
    con2 = await servidor(SECRETO); con3 = await servidor(SECRETO);
  });
  after(() => {
    con.s.close(); sin.s.close(); con2.s.close(); con3.s.close();
    try { fs.rmSync(carpeta, { recursive: true, force: true }); } catch { /* abierto */ }
  });

  test('la página sabe si hace falta el código', async () => {
    assert.deepEqual((await con.pedir('GET', '/config')).body, { activo: true, dosPasos: true });
    assert.deepEqual((await sin.pedir('GET', '/config')).body, { activo: true, dosPasos: false });
  });

  test('con dos pasos, la contraseña sola ya no abre el panel', async () => {
    assert.equal((await con.pedir('GET', '/resumen', { token: CLAVE })).status, 401);
    const r = await con.pedir('POST', '/entrar', { cuerpo: { clave: CLAVE } });
    assert.equal(r.status, 401);
    assert.equal(r.body.token, undefined);
  });

  test('contraseña mala o código malo: no entra', async () => {
    const codigo = codigoTotp(SECRETO, contadorDe());
    assert.equal((await con.pedir('POST', '/entrar', { cuerpo: { clave: 'otra-clave-cualquiera', codigo } })).status, 401);
    assert.equal((await con.pedir('POST', '/entrar', { cuerpo: { clave: CLAVE, codigo: '000000' === codigo ? '111111' : '000000' } })).status, 401);
  });

  test('contraseña + código correctos: entra con una sesión que sirve para el panel', async () => {
    const codigo = codigoTotp(SECRETO, contadorDe());
    const r = await con.pedir('POST', '/entrar', { cuerpo: { clave: CLAVE, codigo } });
    assert.equal(r.status, 200);
    assert.match(r.body.token, /^[A-Za-z0-9_-]{40,}$/);
    assert.notEqual(r.body.token, CLAVE);
    assert.equal((await con.pedir('GET', '/resumen', { token: r.body.token })).status, 200);

    // El mismo código no se puede volver a usar (aunque alguien lo haya visto)
    const otra = await con.pedir('POST', '/entrar', { cuerpo: { clave: CLAVE, codigo } });
    assert.equal(otra.status, 401);

    // Salir cierra esa sesión
    assert.equal((await con.pedir('POST', '/salir', { token: r.body.token })).status, 200);
    assert.equal((await con.pedir('GET', '/resumen', { token: r.body.token })).status, 401);
  });

  test('en dos pasos: primero la contraseña, después el código', async () => {
    // Paso 1 con contraseña mala: nada
    const mala = await con2.pedir('POST', '/entrar/clave', { cuerpo: { clave: 'otra-clave-cualquiera' } });
    assert.equal(mala.status, 401);
    assert.equal(mala.body.pase, undefined);
    // Paso 1 bien: un pase, pero todavía NO una sesión
    const p1 = await con2.pedir('POST', '/entrar/clave', { cuerpo: { clave: CLAVE } });
    assert.equal(p1.status, 200);
    assert.equal(p1.body.necesitaCodigo, true);
    assert.equal(p1.body.token, undefined);
    assert.equal((await con2.pedir('GET', '/resumen', { token: p1.body.pase })).status, 401);   // el pase no abre el panel
    // Paso 2 con código malo: no entra, pero el pase sigue sirviendo
    const malo = await con2.pedir('POST', '/entrar/codigo', { cuerpo: { pase: p1.body.pase, codigo: '999999' } });
    assert.equal(malo.status, 401);
    assert.equal(malo.body.error, 'codigo-incorrecto');
    // Paso 2 bien (se espera al siguiente código para no repetir uno ya usado en otra prueba)
    const n = contadorDe() + 1;
    const r = await fetchConReloj(con2, p1.body.pase, codigoTotp(SECRETO, n), n);
    assert.equal(r.status, 200);
    assert.equal((await con2.pedir('GET', '/resumen', { token: r.body.token })).status, 200);
    // El pase ya se gastó
    assert.equal((await con2.pedir('POST', '/entrar/codigo', { cuerpo: { pase: p1.body.pase, codigo: codigoTotp(SECRETO, n) } })).body.error, 'pase-vencido');
  });

  test('un pase aguanta pocos intentos y uno inventado no sirve', async () => {
    const { body } = await con3.pedir('POST', '/entrar/clave', { cuerpo: { clave: CLAVE } });
    for (let i = 0; i < 5; i++) await con3.pedir('POST', '/entrar/codigo', { cuerpo: { pase: body.pase, codigo: '999999' } });
    assert.equal((await con3.pedir('POST', '/entrar/codigo', { cuerpo: { pase: body.pase, codigo: '999999' } })).body.error, 'pase-vencido');
    assert.equal((await con3.pedir('POST', '/entrar/codigo', { cuerpo: { pase: 'inventado', codigo: '123456' } })).body.error, 'pase-vencido');
  });

  test('sin dos pasos, la contraseña sola da la sesión en el paso 1', async () => {
    const r = await sin.pedir('POST', '/entrar/clave', { cuerpo: { clave: CLAVE } });
    assert.equal(r.status, 200);
    assert.equal((await sin.pedir('GET', '/resumen', { token: r.body.token })).status, 200);
  });

  test('una sesión inventada no sirve', async () => {
    assert.equal((await con.pedir('GET', '/resumen', { token: 'x'.repeat(43) })).status, 401);
  });

  test('sin ADMIN_TOTP_SECRETO funciona como antes (y también con /entrar)', async () => {
    assert.equal((await sin.pedir('GET', '/resumen', { token: CLAVE })).status, 200);
    const r = await sin.pedir('POST', '/entrar', { cuerpo: { clave: CLAVE } });
    assert.equal(r.status, 200);
    assert.equal((await sin.pedir('GET', '/resumen', { token: r.body.token })).status, 200);
  });
});
