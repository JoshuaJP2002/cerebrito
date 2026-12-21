// Contenido Premium protegido: los archivos públicos no llevan los textos Premium,
// están al día con server/contenido/, y la API solo entrega lo Premium a cuentas Premium.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';
import { cargarContenido, archivosPublicos, UNIDADES_GRATIS } from '../server/contenido.js';

const c = cargarContenido();
const publicos = archivosPublicos(c);
const leerPublico = f => fs.readFileSync(new URL(`../public/js/${f}`, import.meta.url), 'utf8');

describe('archivos públicos', () => {
  test('están al día con server/contenido (si falla: npm run contenido)', () => {
    for (const [f, texto] of Object.entries(publicos)) assert.equal(leerPublico(f), texto, `public/js/${f} está desactualizado`);
  });

  test('no llevan ningún texto Premium de los cuentos', () => {
    const premium = c.historias.filter(h => h.premium);
    assert.ok(premium.length >= 5);
    for (const h of premium) {
      for (const p of h.paginas) assert.ok(!publicos['historias.js'].includes(p.texto), `${h.id}: se filtró una página`);
      assert.ok(!publicos['historias.js'].includes(h.moraleja), `${h.id}: se filtró la moraleja`);
      const e = c.historiasEn[h.id];
      for (const t of e.paginas) assert.ok(!publicos['historias-en.js'].includes(t), `${h.id}: se filtró una página en inglés`);
    }
    // Los gratis sí van completos
    const gratis = c.historias.find(h => !h.premium);
    assert.ok(publicos['historias.js'].includes(JSON.stringify(gratis.paginas[0].texto)));
  });

  test('no llevan los textos de las unidades Premium de Estudio', () => {
    for (const [libros, f] of [[c.estudio, 'estudio-datos.js'], [c.estudioEn, 'estudio-en.js']]) {
      for (const m of libros) {
        m.unidades.forEach((u, i) => {
          const parrafo = JSON.stringify(u.paginas[0].p[0]);
          if (i >= UNIDADES_GRATIS) assert.ok(!publicos[f].includes(parrafo), `${m.id}/${u.id} se filtró`);
          else assert.ok(publicos[f].includes(parrafo), `${m.id}/${u.id} gratis debe ir completa`);
        });
      }
    }
  });
});

describe('API /api/contenido', () => {
  let server; let base; let db;
  const CLAVE = 'una frase larga y segura';
  before(async () => {
    const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-contenido-'));
    db = await abrirBaseDeDatos({ url: `file:${path.join(carpeta, 'bd.db')}` });
    const app = crearApp({ db, diccionario: crearDiccionario({ db, generar: null }), limites: { general: 1000, busquedas: 1000, cuentas: 1000 }, cuentas: { limites: { entrar: 1000 } } });
    server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
    base = `http://127.0.0.1:${server.address().port}/api`;
  });
  after(() => server?.close());

  async function cuenta(email, { premium = false } = {}) {
    const res = await fetch(`${base}/cuentas/registro`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Cerebrito': '1' },
      body: JSON.stringify({ email, contrasena: CLAVE, adulto: true })
    });
    const cookie = /cb_sesion=[^;]+/.exec(res.headers.get('set-cookie') || '')[0];
    if (premium) await db.sql.ejecutar("UPDATE usuarios SET premium_hasta = datetime('now', '+30 days') WHERE email = ?", [email]);
    return ruta => fetch(base + ruta, { headers: { Cookie: cookie } });
  }
  const cuentoPremium = c.historias.find(h => h.premium);
  const libro = c.estudio[0];
  const unidadPremium = libro.unidades[UNIDADES_GRATIS];

  test('sin sesión: 401; cuenta gratis: 403', async () => {
    assert.equal((await fetch(`${base}/contenido/cuento/${cuentoPremium.id}`)).status, 401);
    const gratis = await cuenta('gratis@correo.com');
    assert.equal((await gratis(`/contenido/cuento/${cuentoPremium.id}`)).status, 403);
    assert.equal((await gratis(`/contenido/estudio/${libro.id}/${unidadPremium.id}`)).status, 403);
  });

  test('con Premium: entrega el cuento y la unidad completos, en los dos idiomas', async () => {
    const premium = await cuenta('premium@correo.com', { premium: true });
    const r = await premium(`/contenido/cuento/${cuentoPremium.id}`);
    assert.equal(r.status, 200);
    assert.match(r.headers.get('cache-control'), /no-store/);
    const cu = await r.json();
    assert.deepEqual(cu.paginas, cuentoPremium.paginas);
    assert.equal(cu.preguntas.length, cuentoPremium.preguntas.length);
    const en = await (await premium(`/contenido/cuento/${cuentoPremium.id}?lang=en`)).json();
    assert.equal(en.paginas[0].texto, c.historiasEn[cuentoPremium.id].paginas[0]);
    assert.equal(en.paginas[0].dibujo, cuentoPremium.paginas[0].dibujo);
    const u = await (await premium(`/contenido/estudio/${libro.id}/${unidadPremium.id}`)).json();
    assert.deepEqual(u.quiz, unidadPremium.quiz);
    const uEn = await premium(`/contenido/estudio/${libro.id}/${unidadPremium.id}?lang=en`);
    assert.equal(uEn.status, 200);
  });

  test('lo gratis o lo que no existe no se pide por aquí', async () => {
    const premium = await cuenta('premium2@correo.com', { premium: true });
    const gratis = c.historias.find(h => !h.premium);
    assert.equal((await premium(`/contenido/cuento/${gratis.id}`)).status, 404);
    assert.equal((await premium(`/contenido/estudio/${libro.id}/${libro.unidades[0].id}`)).status, 404);
    assert.equal((await premium('/contenido/cuento/no-existe')).status, 404);
    assert.equal((await premium('/contenido/cuento/..%2F..%2Fetc')).status, 400);
  });
});
