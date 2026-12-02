// Pruebas de la búsqueda inteligente: autocompletado tolerante a errores y "¿Quizás quisiste buscar?"
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearIndice } from '../server/indice.js';
import { crearApp } from '../server/app.js';
import { cargarSemilla } from '../server/semilla.js';
import { sugerenciasDeIA } from '../server/validacion.js';

const CARPETA_TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-busqueda-'));
let n = 0;
const urlTemporal = () => `file:${path.join(CARPETA_TMP, `bd-${++n}.db`)}`;
process.on('exit', () => {
  try { fs.rmSync(CARPETA_TMP, { recursive: true, force: true }); } catch { /* archivos aún abiertos (Windows) */ }
});

const entrada = palabra => ({
  existe: true, palabra, emoji: '📘', tipo: 'sustantivo masculino', silabas: palabra, apta_ninos: true,
  simple: `Definición simple de ${palabra}.`, ejemploSimple: 'Ejemplo.',
  adulto: `Definición adulta de ${palabra}.`, ejemploAdulto: 'Ejemplo.',
  sinonimos: [], traducciones: { en: 'x', fr: 'x', pt: 'x', it: 'x', de: 'x' }
});

async function preparar() {
  const db = await abrirBaseDeDatos({ url: urlTemporal() });
  await cargarSemilla(db);
  const indice = crearIndice(db, { refrescarMs: 0 });
  await indice.recargar();
  const llamadas = [];
  const generar = async t => {
    llamadas.push(t);
    if (t === 'zzqx') return { existe: false, quizas: [] };
    if (t === 'elefnte') return { existe: false, quizas: ['elefante', '<malo>', 'elefante'] };
    return entrada(t);
  };
  const diccionario = crearDiccionario({ db, generar, indice });
  return { db, indice, diccionario, llamadas };
}

describe('índice de búsqueda', () => {
  let ctx;
  before(async () => { ctx = await preparar(); });
  after(() => ctx.db.cerrar());

  test('sugiere primero las palabras que empiezan igual', () => {
    const r = ctx.indice.sugerir('ma');
    assert.equal(r[0].palabra, 'mariposa');
    assert.equal(r[0].coincidencia, 'prefijo');
  });

  test('sugiere palabras parecidas aunque estén mal escritas', () => {
    assert.ok(ctx.indice.sugerir('mariposs').some(s => s.palabra === 'mariposa' && s.coincidencia === 'parecida'));
    assert.ok(ctx.indice.sugerir('estreya').some(s => s.palabra === 'estrella'));
    assert.ok(ctx.indice.sugerir('comptadora').some(s => s.palabra === 'computadora'));
  });

  test('también funciona con una palabra a medio escribir y con un error', () => {
    assert.ok(ctx.indice.sugerir('marip').some(s => s.palabra === 'mariposa'));
    assert.ok(ctx.indice.sugerir('mairpo').some(s => s.palabra === 'mariposa'));
  });

  test('no sugiere cosas sin relación', () => {
    assert.deepEqual(ctx.indice.sugerir('xyzw'), []);
  });

  test('las palabras nuevas entran al índice sin recargar', async () => {
    await ctx.diccionario.obtener('volcán', { forzar: true });
    assert.ok(ctx.indice.sugerir('volc').some(s => s.palabra === 'volcán'));
  });
});

describe('¿Quizás quisiste buscar?', () => {
  test('una palabra mal escrita muestra opciones y NO gasta en IA', async () => {
    const { db, diccionario, llamadas } = await preparar();
    const r = await diccionario.obtener('mariposs');
    assert.equal(r.estado, 'quizas');
    assert.equal(r.sugerencias[0].palabra, 'mariposa');
    assert.equal(llamadas.length, 0);
    db.cerrar();
  });

  test('"buscar de todos modos" sí llama a la IA', async () => {
    const { db, diccionario, llamadas } = await preparar();
    const r = await diccionario.obtener('gata', { forzar: true });
    assert.equal(r.estado, 'ok');
    assert.deepEqual(llamadas, ['gata']);
    db.cerrar();
  });

  test('un plural va directo a la palabra guardada', async () => {
    const { db, diccionario, llamadas } = await preparar();
    assert.equal((await diccionario.obtener('perros')).palabra.palabra, 'perro');
    assert.equal((await diccionario.obtener('flores')).palabra.palabra, 'flor');
    assert.equal(llamadas.length, 0);
    db.cerrar();
  });

  test('si la IA dice que no existe, usa sus sugerencias y las recuerda', async () => {
    const { db, diccionario, llamadas } = await preparar();
    const r1 = await diccionario.obtener('elefnte', { forzar: true });
    assert.equal(r1.estado, 'no-existe');
    assert.deepEqual(r1.sugerencias.map(s => s.palabra), ['elefante']);
    const r2 = await diccionario.obtener('elefnte');
    assert.deepEqual(r2.sugerencias.map(s => s.palabra), ['elefante']);
    assert.equal(llamadas.length, 1);
    db.cerrar();
  });

  test('sugerenciasDeIA filtra valores inválidos y repetidos', () => {
    assert.deepEqual(sugerenciasDeIA({ existe: false, quizas: ['Casa', 'casa', '<x>', 5, 'perro', 'gato', 'sol'] }), ['casa', 'perro', 'gato']);
    assert.deepEqual(sugerenciasDeIA({ existe: true }), []);
  });
});

describe('API de búsqueda', () => {
  let ctx, server, base;
  before(async () => {
    ctx = await preparar();
    const app = crearApp({ db: ctx.db, diccionario: ctx.diccionario, indice: ctx.indice, limites: { general: 1000, busquedas: 1000 } });
    server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
    base = `http://127.0.0.1:${server.address().port}/api`;
  });
  after(() => { server.close(); ctx.db.cerrar(); });

  test('GET /sugerencias marca las coincidencias parecidas', async () => {
    const r = await (await fetch(`${base}/sugerencias?q=estreya`)).json();
    assert.ok(r.some(s => s.palabra === 'estrella' && s.coincidencia === 'parecida'));
  });

  test('GET /palabras/:termino responde "quizas" y con ?forzar=1 genera', async () => {
    const r1 = await fetch(`${base}/palabras/gata`);
    assert.equal(r1.status, 404);
    assert.equal((await r1.json()).error, 'quizas');
    const r2 = await fetch(`${base}/palabras/gata?forzar=1`);
    assert.equal(r2.status, 200);
    assert.equal((await r2.json()).palabra.palabra, 'gata');
  });
});
