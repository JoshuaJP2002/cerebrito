// Mejoras pequeñas de la auditoría: cookie segura, contadores firmes y modo local explícito
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { recortarMapa } from '../server/cuentas.js';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';

const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-mejoras-'));
process.on('exit', () => { try { fs.rmSync(carpeta, { recursive: true, force: true }); } catch { /* abierto */ } });
let n = 0;

async function registrar(cuentas) {
  const db = await abrirBaseDeDatos({ url: `file:${path.join(carpeta, `bd-${++n}.db`)}` });
  const app = crearApp({ db, diccionario: crearDiccionario({ db, generar: null }), limites: { general: 1000, busquedas: 1000, cuentas: 1000 }, cuentas: { correo: { disponible: false }, ...cuentas } });
  const s = await new Promise(r => { const x = app.listen(0, () => r(x)); });
  try {
    const base = `http://localhost:${s.address().port}/api/cuentas`;
    const r = await fetch(`${base}/registro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Cerebrito': '1' },
      body: JSON.stringify({ email: `ana${n}@correo.com`, nombre: 'Ana', contrasena: 'una frase larga y bonita', adulto: true })
    });
    return { status: r.status, cookie: r.headers.get('set-cookie') || '', body: await r.json() };
  } finally { s.close(); }
}

describe('mejoras pequeñas', () => {
  test('en producción la cookie de sesión siempre es Secure', async () => {
    const r = await registrar({ cookieSegura: true });
    assert.equal(r.status, 201);
    assert.match(r.cookie, /;\s*Secure/i);
    assert.match(r.cookie, /HttpOnly/i);
  });

  test('en tu computadora (http) la cookie funciona sin Secure', async () => {
    const r = await registrar({});
    assert.equal(r.status, 201);
    assert.doesNotMatch(r.cookie, /;\s*Secure/i);
  });

  test('"todo Premium" en localhost solo si se pide (MODO_LOCAL)', async () => {
    assert.equal((await registrar({})).body.usuario.premium, false);
    assert.equal((await registrar({ premiumLocal: true })).body.usuario.premium, true);
  });

  test('los contadores en memoria no se borran todos de golpe', () => {
    const mapa = new Map();
    for (let i = 0; i < 100; i++) mapa.set(`c${i}`, { vencido: i < 5 });
    recortarMapa(mapa, { max: 50, vencido: v => v.vencido });
    assert.equal(mapa.size, 45);                    // queda el 90 % del máximo, no 0
    assert.ok(!mapa.has('c0') && !mapa.has('c4'));  // primero se fueron los vencidos…
    assert.ok(mapa.has('c99'));                     // …y los más nuevos se conservan
    const pequeno = new Map([['a', {}]]);
    recortarMapa(pequeno, { max: 50 });
    assert.equal(pequeno.size, 1);                  // si no pasa del máximo, no se toca
  });
});
