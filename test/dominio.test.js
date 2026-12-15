// La dirección de onrender.com (y www.) redirige al dominio principal. Ejecuta: npm test
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';

const CARPETA_TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-dominio-'));
process.on('exit', () => { try { fs.rmSync(CARPETA_TMP, { recursive: true, force: true }); } catch { /* nada */ } });

// fetch no deja cambiar el Host: se usa http directamente
function pedir(puerto, { host, ruta = '/', metodo = 'GET' }) {
  return new Promise((ok, mal) => {
    const req = http.request({ host: '127.0.0.1', port: puerto, path: ruta, method: metodo, headers: { Host: host } }, res => {
      res.resume(); res.on('end', () => ok({ status: res.statusCode, location: res.headers.location }));
    });
    req.on('error', mal); req.end();
  });
}

describe('dominio principal', () => {
  let server, puerto;
  before(async () => {
    const db = await abrirBaseDeDatos({ url: `file:${path.join(CARPETA_TMP, 'bd.db')}` });
    const diccionario = crearDiccionario({ db, generar: null });
    const app = crearApp({ db, diccionario, dominioPrincipal: 'holacerebrito.com', limites: { general: 1000, busquedas: 1000 } });
    server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
    puerto = server.address().port;
  });
  after(() => server.close());

  test('onrender.com redirige (301) a la misma página en el dominio', async () => {
    const r = await pedir(puerto, { host: 'cerebrito-6py1.onrender.com', ruta: '/admin.html?x=1' });
    assert.equal(r.status, 301);
    assert.equal(r.location, 'https://holacerebrito.com/admin.html?x=1');
  });

  test('www. también redirige', async () => {
    const r = await pedir(puerto, { host: 'www.holacerebrito.com' });
    assert.equal(r.status, 301);
    assert.equal(r.location, 'https://holacerebrito.com/');
  });

  test('el dominio principal no redirige', async () => {
    const r = await pedir(puerto, { host: 'holacerebrito.com' });
    assert.equal(r.status, 200);
  });

  test('las comprobaciones de Render (/api/salud) no se redirigen', async () => {
    const r = await pedir(puerto, { host: 'cerebrito-6py1.onrender.com', ruta: '/api/salud' });
    assert.notEqual(r.status, 301);
  });

  test('un POST a onrender.com no se redirige: se rechaza', async () => {
    const r = await pedir(puerto, { host: 'cerebrito-6py1.onrender.com', ruta: '/api/cuentas/entrar', metodo: 'POST' });
    assert.equal(r.status, 421);
  });
});
