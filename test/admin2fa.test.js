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
  before(async () => { con = await servidor(SECRETO); sin = await servidor(''); });
  after(() => {
    con.s.close(); sin.s.close();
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
