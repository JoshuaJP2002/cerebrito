// Pruebas del llenador automático (npm run poblar). Usan una IA falsa: no gastan dinero.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { cargarSemilla } from '../server/semilla.js';
import { leerListaDePalabras, poblar } from '../server/poblador.js';
import { normalizar } from '../server/utils.js';

const CARPETA_TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-poblar-'));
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

async function preparar(generar) {
  const db = await abrirBaseDeDatos({ url: urlTemporal() });
  await cargarSemilla(db);
  const llamadas = [];
  const diccionario = crearDiccionario({
    db,
    maxDiarias: 1000,
    generar: async t => { llamadas.push(t); return generar(t); }
  });
  return { db, diccionario, llamadas };
}

const silencio = () => {};

describe('leerListaDePalabras', () => {
  test('ignora comentarios, líneas vacías, repetidas e inválidas', () => {
    const ruta = path.join(CARPETA_TMP, 'lista.txt');
    fs.writeFileSync(ruta, '# comentario\nárbol\n\narbol\nÁRBOL\nvolcán\n<script>\n123\nmedio ambiente\n');
    assert.deepEqual(leerListaDePalabras(ruta), ['árbol', 'volcán', 'medio ambiente']);
  });

  test('la lista real del proyecto es válida y grande', () => {
    const palabras = leerListaDePalabras(new URL('../data/palabras-comunes.txt', import.meta.url));
    assert.ok(palabras.length >= 1000, `solo hay ${palabras.length} palabras`);
    assert.equal(new Set(palabras.map(normalizar)).size, palabras.length);
  });
});

describe('poblar', () => {
  test('solo genera las que faltan y respeta el límite', async () => {
    const { db, diccionario, llamadas } = await preparar(entrada);
    const r = await poblar({ db, diccionario, palabras: ['perro', 'volcán', 'jirafa', 'nube'], limite: 2, pausaMs: 0, log: silencio });
    assert.deepEqual(llamadas, ['volcán', 'jirafa']); // "perro" ya estaba en la semilla
    assert.equal(r.nuevas, 2);
    assert.equal(await db.contar(), 32);
    db.cerrar();
  });

  test('una segunda vuelta continúa donde quedó', async () => {
    const { db, diccionario, llamadas } = await preparar(entrada);
    const lista = ['volcán', 'jirafa', 'nube'];
    await poblar({ db, diccionario, palabras: lista, limite: 2, pausaMs: 0, log: silencio });
    await poblar({ db, diccionario, palabras: lista, limite: 2, pausaMs: 0, log: silencio });
    assert.deepEqual(llamadas, ['volcán', 'jirafa', 'nube']);
    db.cerrar();
  });

  test('recuerda las que no existen y no las vuelve a pedir', async () => {
    const { db, diccionario, llamadas } = await preparar(t => (t === 'xqzw' ? { existe: false } : entrada(t)));
    const r1 = await poblar({ db, diccionario, palabras: ['xqzw'], limite: 5, pausaMs: 0, log: silencio });
    assert.equal(r1.noExisten, 1);
    await poblar({ db, diccionario, palabras: ['xqzw'], limite: 5, pausaMs: 0, log: silencio });
    assert.equal(llamadas.length, 1);
    db.cerrar();
  });

  test('se detiene tras varios errores seguidos (ej. sin saldo)', async () => {
    const { db, diccionario, llamadas } = await preparar(() => { throw new Error('La API respondió 400: sin saldo'); });
    const r = await poblar({ db, diccionario, palabras: ['a1', 'volcán', 'jirafa', 'nube', 'lago'], limite: 10, pausaMs: 0, maxErroresSeguidos: 3, log: silencio });
    assert.equal(r.detenido, true);
    assert.equal(llamadas.length, 3);
    db.cerrar();
  });
});
