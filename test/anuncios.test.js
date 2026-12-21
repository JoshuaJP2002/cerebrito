// Anuncios (AdSense): apagados por defecto; encendidos cambian la CSP a la estricta con nonce.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';

async function iniciar(anuncios) {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-anuncios-'));
  const db = await abrirBaseDeDatos({ url: `file:${path.join(carpeta, 'bd.db')}` });
  const app = crearApp({ db, diccionario: crearDiccionario({ db, generar: null }), anuncios });
  const server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
  return { server, base: `http://127.0.0.1:${server.address().port}` };
}
const nonceDeCsp = csp => /'nonce-([^']+)'/.exec(csp)?.[1];

describe('sin AdSense configurado', () => {
  test('no hay anuncios, ni ads.txt, y la CSP sigue siendo la lista cerrada', async () => {
    const { server, base } = await iniciar({});
    try {
      assert.deepEqual(await (await fetch(`${base}/api/anuncios`)).json(), { activo: false });
      assert.equal((await fetch(`${base}/ads.txt`)).status, 404);
      const r = await fetch(`${base}/`);
      const csp = r.headers.get('content-security-policy');
      assert.ok(!csp.includes('strict-dynamic'));
      assert.ok(!csp.includes('googlesyndication'));
      const html = await r.text();
      assert.ok(!html.includes('google-adsense-account'));
      // Los <script> igual llevan nonce (no estorba), y app.js carga desde 'self'
      assert.match(html, /<script nonce="[^"]+" src="js\/app\.js">/);
      assert.match(csp, /script-src 'self'/);
    } finally { server.close(); }
  });
});

describe('con AdSense configurado', () => {
  test('configuración, ads.txt, marca de la cuenta y CSP estricta con nonce', async () => {
    const { server, base } = await iniciar({ cliente: 'ca-pub-1234567890123456', slot: '9876543210' });
    try {
      assert.deepEqual(await (await fetch(`${base}/api/anuncios`)).json(), { activo: true, cliente: 'ca-pub-1234567890123456', slot: '9876543210' });
      assert.equal(await (await fetch(`${base}/ads.txt`)).text(), 'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n');
      const r1 = await fetch(`${base}/`);
      const r2 = await fetch(`${base}/`);
      const csp = r1.headers.get('content-security-policy');
      assert.match(csp, /script-src 'nonce-[^']+' 'strict-dynamic'/);
      assert.match(csp, /object-src 'none'/);
      assert.notEqual(nonceDeCsp(csp), nonceDeCsp(r2.headers.get('content-security-policy')), 'un nonce nuevo en cada respuesta');
      const html = await r1.text();
      assert.ok(html.includes('<meta name="google-adsense-account" content="ca-pub-1234567890123456">'));
      assert.ok(!/<script(?![^>]*nonce=)[\s>]/.test(html), 'ningún <script> sin nonce');
      // El panel también lleva nonce (si no, con esta CSP no funcionaría)
      const admin = await (await fetch(`${base}/admin.html`)).text();
      assert.ok(!/<script(?![^>]*nonce=)[\s>]/.test(admin));
    } finally { server.close(); }
  });

  test('un código de AdSense mal escrito no activa nada', async () => {
    const { server, base } = await iniciar({ cliente: 'ca-pub-<script>', slot: '1' });
    try {
      assert.deepEqual(await (await fetch(`${base}/api/anuncios`)).json(), { activo: false });
      assert.ok(!(await (await fetch(`${base}/`)).text()).includes('google-adsense-account'));
    } finally { server.close(); }
  });
});
