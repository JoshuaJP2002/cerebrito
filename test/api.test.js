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
import { normalizar, exacta } from '../server/utils.js';
import { createClient } from '@libsql/client';
import { validarEntrada, MENSAJE_SOLO_ADULTOS } from '../server/validacion.js';
import { crearGeneradorIA } from '../server/ia.js';
import { crearCategorias, leerCategorias, categoriaDeTitulo } from '../server/categorias.js';
import { crearIndice } from '../server/indice.js';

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

const papaTuberculo = {
  ...jirafa, palabra: 'papa', emoji: '🥔', silabas: 'pa·pa',
  simple: 'Tubérculo que se come cocido o frito.', ejemploSimple: 'Me gustan las papas fritas.',
  adulto: 'Tubérculo comestible de la planta Solanum tuberosum.', ejemploAdulto: 'Sembraron papa en la finca.',
  traducciones: { en: 'potato', fr: 'pomme de terre', pt: 'batata', it: 'patata', de: 'Kartoffel' }
};
const papaPadre = {
  ...jirafa, palabra: 'papá', emoji: '👨', tipo: 'sustantivo masculino', silabas: 'pa·pá',
  simple: 'Forma cariñosa de llamar al padre.', ejemploSimple: 'Mi papá me lleva a la escuela.',
  adulto: 'Padre, en el trato familiar.', ejemploAdulto: 'Su papá trabaja de noche.',
  traducciones: { en: 'dad', fr: 'papa', pt: 'papai', it: 'papà', de: 'Papa' }
};

// IA falsa: responde según el término y cuenta cuántas veces la llamaron
function crearIAFalsa() {
  const llamadas = [];
  async function generar(termino) {
    llamadas.push(termino);
    const t = normalizar(termino);
    if (t === 'jirafa' || t === 'jirafas') return jirafa;
    if (exacta(termino) === 'papá') return papaPadre;
    if (t === 'papa') return papaTuberculo;
    if (t === 'groseria') return { ...jirafa, palabra: 'grosería', apta_ninos: false, simple: '', ejemploSimple: '' };
    if (t === 'rota') return { existe: true, palabra: 'rota' }; // respuesta incompleta
    return { existe: false };
  }
  return { generar, llamadas };
}

async function iniciar({ conIA = true, maxDiarias = 300, claveAdmin = '', categorias = null, conIndice = false } = {}) {
  const db = await abrirBaseDeDatos({ url: urlTemporal() });
  await cargarSemilla(db);
  const ia = crearIAFalsa();
  const diccionario = crearDiccionario({ db, generar: conIA ? ia.generar : null, maxDiarias });
  let indice = null;
  if (conIndice) { indice = crearIndice(db, { refrescarMs: 0 }); await indice.recargar(); }
  const app = crearApp({ db, diccionario, indice, categorias, limites: { general: 1000, busquedas: 1000 }, admin: { clave: claveAdmin, generar: ia.generar } });
  const server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const get = async ruta => {
    const res = await fetch(base + ruta);
    return { status: res.status, body: await res.json() };
  };
  // Peticiones al panel de administrador (con o sin contraseña)
  const admin = async (metodo, ruta, { clave = claveAdmin, cuerpo } = {}) => {
    const res = await fetch(base + '/admin' + ruta, {
      method: metodo,
      headers: { ...(clave ? { Authorization: `Bearer ${clave}` } : {}), ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    return { status: res.status, body: await res.json() };
  };
  return { db, ia, server, get, admin };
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
    assert.deepEqual(r.body, { ok: true, ia: true, palabras: 30, idiomas: ['es'] });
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

describe('palabras que solo cambian por la tilde (papa / papá)', () => {
  test('papa y papá conviven y cada una avisa de la otra', async () => {
    const ctx = await iniciar();
    try {
      const papa = await ctx.get('/palabras/papa?forzar=1');
      assert.equal(papa.status, 200);
      assert.equal(papa.body.palabra.palabra, 'papa');

      const papá = await ctx.get(`/palabras/${encodeURIComponent('papá')}`);
      assert.equal(papá.status, 200, JSON.stringify(papá.body));
      assert.equal(papá.body.palabra.palabra, 'papá');
      assert.equal(papá.body.palabra.emoji, '👨');
      assert.deepEqual(papá.body.variantes.map(v => v.palabra), ['papa']);

      const otraVez = await ctx.get('/palabras/papa');
      assert.equal(otraVez.body.palabra.emoji, '🥔');
      assert.deepEqual(otraVez.body.variantes.map(v => v.palabra), ['papá']);
      assert.equal(ctx.ia.llamadas.length, 2);   // una vez cada una, nunca repetida
    } finally { ctx.server.close(); ctx.db.cerrar(); }
  });

  test('sin tilde sigue encontrando la palabra con tilde, sin gastar IA', async () => {
    const ctx = await iniciar();
    try {
      const r = await ctx.get('/palabras/arbol');
      assert.equal(r.status, 200);
      assert.equal(r.body.palabra.palabra, 'árbol');
      assert.equal(ctx.ia.llamadas.length, 0);
    } finally { ctx.server.close(); ctx.db.cerrar(); }
  });

  test('si solo existe papá, buscar "papa" avisa y ofrece buscarla tal cual', async () => {
    const ctx = await iniciar();
    try {
      await ctx.get(`/palabras/${encodeURIComponent('papá')}`);           // la IA crea papá
      const r = await ctx.get('/palabras/papa');
      assert.equal(r.body.palabra.palabra, 'papá');
      assert.deepEqual(r.body.aviso, { tipo: 'sin-tilde', escrita: 'papa' });
      assert.equal(ctx.ia.llamadas.length, 1, 'mostrar el aviso no gasta IA');

      const tal = await ctx.get('/palabras/papa?forzar=1');              // botón "Buscar «papa» tal cual"
      assert.equal(tal.body.palabra.palabra, 'papa');
      assert.equal(tal.body.palabra.emoji, '🥔');
      assert.deepEqual(tal.body.variantes.map(v => v.palabra), ['papá']);
      assert.equal((await ctx.get('/palabras/papa')).body.aviso, undefined, 'ya existe: sin aviso');
    } finally { ctx.server.close(); ctx.db.cerrar(); }
  });

  test('"arbol" tal cual no existe: se corrige a árbol y no vuelve a preguntar', async () => {
    const ctx = await iniciar();
    try {
      assert.equal((await ctx.get('/palabras/arbol')).body.aviso.tipo, 'sin-tilde');
      const tal = await ctx.get('/palabras/arbol?forzar=1');
      assert.equal(tal.status, 200);
      assert.equal(tal.body.palabra.palabra, 'árbol');
      assert.deepEqual(tal.body.aviso, { tipo: 'no-existe-sin-tilde', escrita: 'arbol' });
      const otraVez = await ctx.get('/palabras/arbol?forzar=1');
      assert.equal(otraVez.body.aviso.tipo, 'no-existe-sin-tilde');
      assert.equal(ctx.ia.llamadas.length, 1, 'la IA se consulta una sola vez');
    } finally { ctx.server.close(); ctx.db.cerrar(); }
  });

  test('migra una base vieja (clave sin tildes) y repetirla no cambia nada', async () => {
    const url = urlTemporal();
    const vieja = createClient({ url });
    await vieja.executeMultiple(`
      CREATE TABLE palabras (
        id INTEGER PRIMARY KEY AUTOINCREMENT, clave TEXT NOT NULL UNIQUE, palabra TEXT NOT NULL, emoji TEXT NOT NULL,
        tipo TEXT NOT NULL, silabas TEXT NOT NULL, apta_ninos INTEGER NOT NULL DEFAULT 1, simple TEXT NOT NULL,
        ejemplo_simple TEXT NOT NULL, adulto TEXT NOT NULL, ejemplo_adulto TEXT NOT NULL, sinonimos TEXT NOT NULL,
        traducciones TEXT NOT NULL, origen TEXT NOT NULL, consultas INTEGER NOT NULL DEFAULT 0,
        creada TEXT NOT NULL DEFAULT (datetime('now')));
      INSERT INTO palabras (clave, palabra, emoji, tipo, silabas, simple, ejemplo_simple, adulto, ejemplo_adulto, sinonimos, traducciones, origen)
      VALUES ('arbol', 'árbol', '🌳', 'sustantivo', 'ár·bol', 'Planta grande.', '', 'Planta leñosa.', '', '[]', '{}', 'manual');`);
    vieja.close();

    const db = await abrirBaseDeDatos({ url });
    const fila = (await db.variantes('arbol'))[0];
    assert.equal(fila.palabra, 'árbol');
    assert.equal((await db.buscar('árbol')).palabra, 'árbol');
    await db.guardar(validarEntrada(papaTuberculo), 'ia');
    await db.guardar(validarEntrada(papaPadre), 'ia');
    assert.equal((await db.variantes('papa')).length, 2);
    db.cerrar();

    const otra = await abrirBaseDeDatos({ url });   // segunda vez: nada que migrar
    assert.equal(await otra.contar(), 3);
    assert.equal((await otra.buscar('papá')).emoji, '👨');
    assert.equal((await otra.buscar('papa')).emoji, '🥔');
    otra.cerrar();
  });
});

describe('panel de administrador', () => {
  const CLAVE = 'clave-de-prueba-larga-123';

  test('apagado sin ADMIN_CLAVE y cerrado con una contraseña equivocada', async () => {
    const sinClave = await iniciar();
    try {
      assert.equal((await sinClave.admin('GET', '/resumen', { clave: 'loquesea-123456' })).status, 503);
    } finally { sinClave.server.close(); sinClave.db.cerrar(); }

    const ctx = await iniciar({ claveAdmin: CLAVE });
    try {
      assert.equal((await ctx.admin('GET', '/resumen', { clave: '' })).status, 401);
      assert.equal((await ctx.admin('GET', '/resumen', { clave: 'otra-clave-incorrecta' })).status, 401);
      assert.equal((await ctx.admin('DELETE', '/palabras/1', { clave: 'otra-clave-incorrecta' })).status, 401);
      assert.ok(await ctx.db.porId(1), 'no se debe borrar nada sin la contraseña');
    } finally { ctx.server.close(); ctx.db.cerrar(); }
  });

  test('resumen, lista, editar, revisar, regenerar y borrar', async () => {
    const ctx = await iniciar({ claveAdmin: CLAVE });
    try {
      const resumen = await ctx.admin('GET', '/resumen');
      assert.equal(resumen.status, 200);
      assert.ok(resumen.body.total > 5);
      assert.equal(resumen.body.sinRevisar, resumen.body.total);

      const lista = await ctx.admin('GET', '/palabras?q=arbol');
      assert.equal(lista.body.palabras[0].palabra, 'árbol');
      const id = lista.body.palabras[0].id;

      // Editar: cambia la definición y queda revisada
      const actual = (await ctx.admin('GET', `/palabras/${id}`)).body.palabra;
      const editada = await ctx.admin('PUT', `/palabras/${id}`, {
        cuerpo: { ...actual, apta_ninos: actual.aptaNinos, simple: 'Planta grande con tronco, ramas y hojas.' }
      });
      assert.equal(editada.status, 200, JSON.stringify(editada.body));
      assert.equal(editada.body.palabra.simple, 'Planta grande con tronco, ramas y hojas.');
      assert.equal(editada.body.palabra.revisada, true);
      assert.equal((await ctx.get('/palabras/árbol'.replace('á', '%C3%A1'))).body.palabra.simple, 'Planta grande con tronco, ramas y hojas.');

      // Datos inválidos o una palabra que ya existe: no se guarda
      assert.equal((await ctx.admin('PUT', `/palabras/${id}`, { cuerpo: { ...actual, apta_ninos: true, simple: '' } })).status, 400);
      const otra = (await ctx.admin('GET', '/palabras?q=casa')).body.palabras[0];
      assert.equal((await ctx.admin('PUT', `/palabras/${id}`, { cuerpo: { ...actual, apta_ninos: true, palabra: otra.palabra } })).status, 409);

      // Marcar y desmarcar como revisada
      assert.equal((await ctx.admin('POST', `/palabras/${otra.id}/revisada`, { cuerpo: { revisada: true } })).body.palabra.revisada, true);
      assert.equal((await ctx.admin('GET', '/palabras?filtro=revisadas')).body.total, 2);

      // Regenerar: devuelve una propuesta pero NO la guarda
      const jira = await ctx.get('/palabras/jirafa');
      const idJirafa = (await ctx.admin('GET', '/palabras?q=jirafa')).body.palabras[0].id;
      const prop = await ctx.admin('POST', `/palabras/${idJirafa}/regenerar`);
      assert.equal(prop.status, 200);
      assert.equal(prop.body.propuesta.palabra, 'jirafa');
      assert.equal((await ctx.db.porId(idJirafa)).simple, jira.body.palabra.simple);

      // Borrar
      assert.equal((await ctx.admin('DELETE', `/palabras/${idJirafa}`)).status, 200);
      assert.equal((await ctx.admin('GET', `/palabras/${idJirafa}`)).status, 404);
    } finally { ctx.server.close(); ctx.db.cerrar(); }
  });

  test('ver y reintentar las búsquedas no encontradas', async () => {
    const ctx = await iniciar({ claveAdmin: CLAVE });
    try {
      await ctx.get('/palabras/xyzabc?forzar=1');
      const ne = await ctx.admin('GET', '/no-encontradas');
      assert.ok(ne.body.terminos.some(t => t.termino === 'xyzabc'));
      await ctx.admin('DELETE', '/no-encontradas/xyzabc');
      assert.ok(!(await ctx.admin('GET', '/no-encontradas')).body.terminos.some(t => t.termino === 'xyzabc'));
    } finally { ctx.server.close(); ctx.db.cerrar(); }
  });
});


describe('explorar por temas', () => {
  const LISTA = [
    '# ---------- Animales ----------', 'perro', 'gato', 'jirafa', 'dragón azul',
    '# ---------- Comida y bebida ----------', 'agua',
    '# ---------- Más animales ----------', 'mariposa', 'perro',
    '# --- Palabras largas (niveles difíciles) (3) ---', 'electrodoméstico',
    '# --- Casa y objetos (2) ---', 'casa',
    '# Lote 3 (diciembre 2026)', '# --- Bloque 1 ---', 'computadora'
  ].join('\n');

  test('los títulos de sección se convierten en temas', () => {
    assert.equal(categoriaDeTitulo('Más animales'), 'animales');
    assert.equal(categoriaDeTitulo('Planeta, espacio y fenómenos'), 'naturaleza');
    assert.equal(categoriaDeTitulo('Espacio'), 'espacio');
    assert.equal(categoriaDeTitulo('Ciencia y salud (avanzado)'), 'ciencia');
    assert.equal(categoriaDeTitulo('Palabras largas (niveles difíciles)'), null);
    const c = leerCategorias(LISTA);
    assert.deepEqual(c.get('animales'), ['dragón azul', 'gato', 'jirafa', 'mariposa', 'perro']);
    assert.deepEqual(c.get('casa'), ['casa']);
    assert.ok(![...c.values()].flat().includes('computadora'), 'el Lote 3 no tiene tema');
    assert.ok(![...c.values()].flat().includes('electrodoméstico'));
  });

  for (const conIndice of [false, true]) {
    test(`la API solo muestra palabras que existen (${conIndice ? 'con' : 'sin'} índice)`, async () => {
      const ctx = await iniciar({ categorias: crearCategorias({ texto: LISTA }), conIndice });
      try {
        const lista = await ctx.get('/categorias');
        assert.equal(lista.status, 200);
        const animales = lista.body.find(c => c.id === 'animales');
        assert.ok(animales && animales.nombre && animales.emoji);
        const r = await ctx.get('/categorias/animales?limite=2');
        assert.equal(r.body.total, animales.total);
        assert.ok(!r.body.palabras.some(p => p.palabra === 'dragón azul'), 'no inventa palabras que no están');
        assert.ok(r.body.palabras.length <= 2 && r.body.palabras[0].simple);
        assert.equal(r.body.paginas, Math.ceil(r.body.total / 2));
        assert.ok(lista.body.every(c => c.total > 0), 'los temas vacíos no salen');
        assert.equal((await ctx.get('/categorias/no-existe')).status, 404);
      } finally { ctx.server.close(); ctx.db.cerrar(); }
    });
  }
});
