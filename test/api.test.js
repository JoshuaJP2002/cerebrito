// Pruebas automáticas de la API. Ejecuta: npm test
// Usan una base de datos en memoria y una IA FALSA (no gastan dinero ni internet).
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';
import { cargarSemilla } from '../server/semilla.js';
import { normalizar } from '../server/utils.js';
import { validarEntrada, MENSAJE_SOLO_ADULTOS } from '../server/validacion.js';
import { crearGeneradorIA } from '../server/ia.js';

// Cada prueba usa su propia base de datos temporal (se borra al terminar)
const CARPETA_TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-test-'));
let contadorBD = 0;
const urlTemporal = () => `file:${path.join(CARPETA_TMP, `bd-${++contadorBD}.db`)}`;
// En Windows un archivo abierto no se puede borrar: si falla, se deja para que el sistema lo limpie
process.on('exit', () => {
  try { fs.rmSync(CARPETA_TMP, { recursive: true, force: true }); } catch { /* archivos aún abiertos */ }
});

const jirafa = {
  existe: true, palabra: 'jirafa', emoji: '🦒', tipo: 'sustantivo femenino', silabas: 'ji·ra·fa',
  apta_ninos: true,
  simple: 'Animal con el cuello muy largo y manchas.', ejemploSimple: 'La jirafa come hojas altas.',
  adulto: 'Mamífero rumiante africano de cuello muy largo.', ejemploAdulto: 'La jirafa habita la sabana.',
  sinonimos: [],
  traducciones: { en: 'giraffe', fr: 'girafe', pt: 'girafa', it: 'giraffa', de: 'Giraffe' }
};

// IA falsa: responde según el término y cuenta cuántas veces la llamaron
function crearIAFalsa() {
  const llamadas = [];
  async function generar(termino) {
    llamadas.push(termino);
    const t = normalizar(termino);
    if (t === 'jirafa' || t === 'jirafas') return jirafa;
    if (t === 'groseria') return { ...jirafa, palabra: 'grosería', apta_ninos: false, simple: '', ejemploSimple: '' };
    if (t === 'rota') return { existe: true, palabra: 'rota' }; // respuesta incompleta
    return { existe: false };
  }
  return { generar, llamadas };
}

async function iniciar({ conIA = true, maxDiarias = 300 } = {}) {
  const db = await abrirBaseDeDatos({ url: urlTemporal() });
  await cargarSemilla(db);
  const ia = crearIAFalsa();
  const diccionario = crearDiccionario({ db, generar: conIA ? ia.generar : null, maxDiarias });
  const app = crearApp({ db, diccionario, limites: { general: 1000, busquedas: 1000 } });
  const server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const get = async ruta => {
    const res = await fetch(base + ruta);
    return { status: res.status, body: await res.json() };
  };
  return { db, ia, server, get };
}

describe('utilidades', () => {
  test('normalizar quita tildes pero conserva la ñ', () => {
    assert.equal(normalizar('  Árbol '), 'arbol');
    assert.equal(normalizar('AÑO'), 'año');
    assert.notEqual(normalizar('año'), normalizar('ano'));
  });

  test('validarEntrada reemplaza la definición infantil si no es apta', () => {
    const e = validarEntrada({ ...jirafa, apta_ninos: false, simple: '', ejemploSimple: '' });
    assert.equal(e.simple, MENSAJE_SOLO_ADULTOS);
    assert.equal(e.ejemploSimple, '');
  });

  test('validarEntrada devuelve null si la palabra no existe', () => {
    assert.equal(validarEntrada({ existe: false }), null);
  });
});

describe('generador IA', () => {
  test('sin API key devuelve null', () => {
    assert.equal(crearGeneradorIA({ apiKey: '' }), null);
  });

  test('envía la petición correcta y lee el JSON de la respuesta', async () => {
    let peticion;
    const fetchFalso = async (url, opciones) => {
      peticion = { url, opciones };
      return new Response(JSON.stringify({ content: [{ type: 'text', text: JSON.stringify(jirafa) }] }), { status: 200 });
    };
    const generar = crearGeneradorIA({ apiKey: 'clave-de-prueba', fetchFn: fetchFalso });
    const r = await generar('jirafa');
    assert.equal(r.palabra, 'jirafa');
    assert.equal(peticion.url, 'https://api.anthropic.com/v1/messages');
    assert.equal(peticion.opciones.headers['x-api-key'], 'clave-de-prueba');
    assert.equal(JSON.parse(peticion.opciones.body).model, 'claude-haiku-5-5');
  });

  test('si la primera respuesta no es JSON, lo vuelve a pedir', async () => {
    const cuerpos = [];
    const respuestas = ['Claro, aquí tienes la definición de jirafa...', JSON.stringify(jirafa)];
    const fetchFalso = async (url, opciones) => {
      cuerpos.push(JSON.parse(opciones.body));
      return new Response(JSON.stringify({ content: [{ type: 'text', text: respuestas.shift() }], stop_reason: 'end_turn' }), { status: 200 });
    };
    const generar = crearGeneradorIA({ apiKey: 'x', fetchFn: fetchFalso });
    assert.equal((await generar('jirafa')).palabra, 'jirafa');
    assert.equal(cuerpos.length, 2);
    assert.match(cuerpos[1].messages.at(-1).content, /ÚNICAMENTE con el objeto JSON/);
  });

  test('si nunca responde JSON, el error explica el motivo', async () => {
    const fetchFalso = async () => new Response(JSON.stringify({ content: [], stop_reason: 'refusal' }), { status: 200 });
    const generar = crearGeneradorIA({ apiKey: 'x', fetchFn: fetchFalso });
    await assert.rejects(generar('jirafa'), /motivo: refusal/);
  });

  test('lanza error si la API responde con error', async () => {
    const generar = crearGeneradorIA({ apiKey: 'x', fetchFn: async () => new Response('sin saldo', { status: 400 }) });
    await assert.rejects(generar('jirafa'), /400/);
  });
});

describe('API con IA', () => {
  let ctx;
  before(async () => { ctx = await iniciar(); });
  after(() => { ctx.server.close(); ctx.db.cerrar(); });

  test('GET /salud', async () => {
    const r = await ctx.get('/salud');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { ok: true, ia: true, palabras: 30 });
  });

  test('encuentra palabras de la semilla sin llamar a la IA (y sin importar tildes)', async () => {
    const r = await ctx.get('/palabras/arbol');
    assert.equal(r.status, 200);
    assert.equal(r.body.palabra.palabra, 'árbol');
    assert.equal(r.body.palabra.id, undefined);
    assert.equal(ctx.ia.llamadas.length, 0);
  });

  test('genera una palabra nueva, la guarda y la segunda vez sale de la base', async () => {
    const r1 = await ctx.get('/palabras/jirafa');
    assert.equal(r1.status, 200);
    assert.equal(r1.body.nueva, true);
    const r2 = await ctx.get('/palabras/Jirafa');
    assert.equal(r2.body.nueva, false);
    assert.equal(ctx.ia.llamadas.filter(t => normalizar(t) === 'jirafa').length, 1);
  });

  test('un plural lleva a su forma de diccionario y se recuerda como alias', async () => {
    const r1 = await ctx.get('/palabras/jirafas');
    assert.equal(r1.body.palabra.palabra, 'jirafa');
    const antes = ctx.ia.llamadas.length;
    const r2 = await ctx.get('/palabras/jirafas');
    assert.equal(r2.body.palabra.palabra, 'jirafa');
    assert.equal(ctx.ia.llamadas.length, antes);
  });

  test('una palabra inexistente da 404 y no se vuelve a consultar a la IA', async () => {
    const r1 = await ctx.get('/palabras/xqzw');
    assert.equal(r1.status, 404);
    assert.equal(r1.body.error, 'no-existe');
    const antes = ctx.ia.llamadas.length;
    await ctx.get('/palabras/xqzw');
    assert.equal(ctx.ia.llamadas.length, antes);
  });

  test('palabras no aptas para niños guardan el mensaje para adultos', async () => {
    const r = await ctx.get('/palabras/groseria');
    assert.equal(r.body.palabra.aptaNinos, false);
    assert.equal(r.body.palabra.simple, MENSAJE_SOLO_ADULTOS);
  });

  test('si la IA responde algo incompleto, da 502 y no guarda nada', async () => {
    const r = await ctx.get('/palabras/rota');
    assert.equal(r.status, 502);
    assert.equal(await ctx.db.buscar('rota'), null);
  });

  test('rechaza términos con símbolos', async () => {
    const r = await ctx.get('/palabras/' + encodeURIComponent('<script>'));
    assert.equal(r.status, 400);
  });

  test('sugerencias por prefijo', async () => {
    const r = await ctx.get('/sugerencias?q=ma');
    assert.ok(r.body.some(s => s.palabra === 'mariposa'));
  });

  test('lista paginada y filtrada por letra', async () => {
    const r = await ctx.get('/palabras?letra=c&limite=2&pagina=1');
    assert.equal(r.body.palabras.length, 2);
    assert.ok(r.body.total >= 6);
    assert.ok(r.body.palabras.every(p => normalizar(p.palabra).startsWith('c')));
  });

  test('palabra del día', async () => {
    const r = await ctx.get('/palabra-del-dia');
    assert.equal(r.status, 200);
    assert.ok(r.body.palabra.palabra);
  });
});

describe('API sin IA y con límite', () => {
  test('sin API key responde sin-ia para palabras nuevas', async () => {
    const ctx = await iniciar({ conIA: false });
    const r = await ctx.get('/palabras/jirafa');
    assert.equal(r.status, 404);
    assert.equal(r.body.error, 'sin-ia');
    ctx.server.close(); ctx.db.cerrar();
  });

  test('respeta el límite diario de palabras nuevas', async () => {
    const ctx = await iniciar({ maxDiarias: 1 });
    await ctx.get('/palabras/jirafa');
    const r = await ctx.get('/palabras/groseria');
    assert.equal(r.status, 429);
    ctx.server.close(); ctx.db.cerrar();
  });
});

describe('migración a otra base de datos', () => {
  test('exporta palabras y alias y los copia sin duplicar', async () => {
    const origen = await abrirBaseDeDatos({ url: urlTemporal() });
    await cargarSemilla(origen);
    await origen.guardar(validarEntrada(jirafa), 'ia', 'jirafas');

    const destino = await abrirBaseDeDatos({ url: urlTemporal() });
    const { palabras, alias } = await origen.exportar();
    await destino.guardarVarias(palabras);
    await destino.guardarAlias(alias);
    await destino.guardarVarias(palabras); // repetir no debe duplicar

    assert.equal(await destino.contar(), 31);
    const j = await destino.buscar('jirafas');
    assert.equal(j.palabra, 'jirafa');
    assert.equal(j.origen, 'ia');
    origen.cerrar(); destino.cerrar();
  });

  test('los datos siguen ahí al reabrir la base (persistencia)', async () => {
    const url = urlTemporal();
    const a = await abrirBaseDeDatos({ url });
    await a.guardar(validarEntrada(jirafa), 'ia');
    a.cerrar();
    const b = await abrirBaseDeDatos({ url });
    assert.equal((await b.buscar('jirafa')).palabra, 'jirafa');
    b.cerrar();
  });
});

describe('juegos', () => {
  test('da palabras aptas para niños, de una sola palabra y sin repetir', async () => {
    const ctx = await iniciar({ conIA: false });
    try {
      await ctx.db.guardar(validarEntrada({ ...jirafa, palabra: 'grosería', apta_ninos: false, simple: '', ejemploSimple: '' }), 'ia');
      const r = await ctx.get('/juegos/palabras?n=30&min=4&max=8');
      assert.equal(r.status, 200);
      const lista = r.body.palabras;
      assert.ok(lista.length >= 5);
      for (const p of lista) {
        assert.ok(!/[\s-]/.test(p.palabra), p.palabra);
        assert.ok([...p.palabra].length >= 4 && [...p.palabra].length <= 8, p.palabra);
        assert.ok(p.simple.length > 0);
        assert.equal(typeof p.traducciones, 'object');
        assert.notEqual(p.palabra, 'grosería');
      }
      assert.equal(new Set(lista.map(p => p.palabra)).size, lista.length);
    } finally { ctx.server.close(); ctx.db.cerrar(); }
  });

  test('limita la cantidad y aguanta parámetros raros', async () => {
    const ctx = await iniciar({ conIA: false });
    try {
      const r = await ctx.get('/juegos/palabras?n=9999&min=abc&max=-5');
      assert.equal(r.status, 200);
      assert.ok(r.body.palabras.length <= 30);
    } finally { ctx.server.close(); ctx.db.cerrar(); }
  });
});
