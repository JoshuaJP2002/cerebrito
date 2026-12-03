// Pruebas del apartado de Países. No usan internet: Wikipedia, el Banco Mundial y la IA son falsos.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { listaPaises, paisPorCodigo, letraInicial, rectanguloMapa } from '../server/paises/datos.js';
import { interpretarPoblacion } from '../server/paises/poblacion.js';
import { extraerSecciones, recortar, candidatosDeTitulo, descargarArticulo, textoFuente, confirmarPais } from '../server/paises/wikipedia.js';
import { validarContenidoPais, numerosDe, ErrorContenido } from '../server/paises/verificacion.js';
import { generarContenidoPais } from '../server/paises/generador.js';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';

const CARPETA_TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-paises-'));
process.on('exit', () => {
  try { fs.rmSync(CARPETA_TMP, { recursive: true, force: true }); } catch { /* archivos aún abiertos (Windows) */ }
});

// ---------- Datos de ejemplo ----------
const FUENTE = `## INTRODUCCIÓN
La República Dominicana es un país del Caribe que ocupa la parte oriental de la isla La Española. Su capital es Santo Domingo.
## HISTORIA
Cristóbal Colón llegó en 1492. Santo Domingo se fundó en 1496. La independencia se proclamó en 1844 y la Restauración ocurrió en 1865.
## GEOGRAFÍA
El pico Duarte, con 3098 metros, es la mayor elevación de las Antillas. El lago Enriquillo está bajo el nivel del mar.
## CULTURA
El merengue y la bachata son géneros musicales. El mangú es un plato típico.`;

const contenidoValido = () => ({
  capital: 'Santo Domingo',
  resumen: { simple: 'Es un país del Caribe.', adulto: 'Ocupa la parte oriental de La Española.' },
  geografia: {
    simple: 'Tiene montañas altas.', adulto: 'El pico Duarte es la mayor elevación de las Antillas.',
    destacados: [{ nombre: 'Pico Duarte', tipo: 'montaña', dato: 'Mide 3098 metros.' }, { nombre: 'Lago Enriquillo', tipo: 'lago', dato: 'Está bajo el nivel del mar.' }]
  },
  historia: {
    simple: 'Llegaron los españoles y luego fue independiente.', adulto: 'Colón llegó en 1492 y la independencia fue en 1844.',
    lineaTiempo: [{ fecha: '1492', evento: 'Llega Colón.' }, { fecha: '1496', evento: 'Se funda Santo Domingo.' }, { fecha: '1844', evento: 'Independencia.' }, { fecha: '1865', evento: 'Restauración.' }]
  },
  cultura: { simple: 'Se baila merengue.', adulto: 'El merengue y la bachata son géneros musicales.', comidas: ['Mangú'], tradiciones: ['Merengue', 'Bachata'] },
  curiosidades: ['Tiene la montaña más alta del Caribe.', 'El mangú es un plato típico.', 'Colón llegó en 1492.']
});

describe('datos básicos de países', () => {
  test('hay 195 países (ONU + observadores), en orden alfabético', () => {
    const lista = listaPaises();
    assert.equal(lista.length, 195);
    const nombres = lista.map(p => p.nombre);
    assert.deepEqual(nombres, [...nombres].sort((a, b) => a.localeCompare(b, 'es')));
  });

  test('República Dominicana tiene datos en español', () => {
    const p = paisPorCodigo('dom');
    assert.equal(p.nombre, 'República Dominicana');
    assert.equal(p.continente, 'América');
    assert.equal(p.subregion, 'Caribe');
    assert.deepEqual(p.idiomas, ['español']);
    assert.equal(p.monedas[0].nombre, 'peso dominicano');
    assert.deepEqual(p.vecinos, ['HTI']);
  });

  test('letra inicial sin tildes y rectángulo del mapa dentro de los límites', () => {
    assert.equal(letraInicial('Ámsterdam'), 'A');
    const [o, s, e, n] = rectanguloMapa(paisPorCodigo('RUS'));
    assert.ok(o < e && s < n && n <= 85 && s >= -85);
  });
});

describe('población del Banco Mundial', () => {
  test('interpreta la respuesta y descarta datos vacíos', () => {
    const m = interpretarPoblacion([{}, [
      { countryiso3code: 'DOM', date: '2025', value: 11520487 },
      { countryiso3code: 'XXX', date: '2025', value: null },
      { countryiso3code: '', date: '2025', value: 5 }
    ]]);
    assert.deepEqual(m.get('DOM'), { poblacion: 11520487, anio: '2025' });
    assert.equal(m.size, 1);
  });
});

describe('Wikipedia', () => {
  const ARTICULO = `Intro del país.\n\n== Etimología ==\nNo se usa.\n\n== Historia ==\nTexto de historia.\n=== Época colonial ===\nMás historia.\n\n== Geografía ==\nMontañas.\n\n== Clima ==\nTropical.\n\n== Gastronomía ==\nMangú.\n\n== Economía ==\nNo se usa.`;

  test('extrae solo las secciones útiles y une las relacionadas', () => {
    const s = extraerSecciones(ARTICULO);
    assert.equal(s.intro, 'Intro del país.');
    assert.match(s.historia, /Texto de historia[\s\S]*Época colonial:[\s\S]*Más historia/);
    assert.match(s.geografia, /Montañas[\s\S]*Tropical/);
    assert.match(s.cultura, /Mangú/);
    assert.doesNotMatch(textoFuente(s), /No se usa/);
  });

  test('recorta textos largos', () => {
    const largo = 'a'.repeat(50) + '\n' + 'b'.repeat(100);
    assert.ok(recortar(largo, 80).length < 90);
  });

  test('salta páginas de desambiguación y usa el siguiente título', async () => {
    const pedidos = [];
    const fetchFalso = async url => {
      const titulo = new URL(url).searchParams.get('titles');
      pedidos.push(titulo);
      const pagina = titulo === 'Georgia (país)'
        ? { title: 'Georgia (país)', fullurl: 'https://es.wikipedia.org/wiki/Georgia_(pa%C3%ADs)', extract: 'Georgia es un país transcontinental.\n' + 'x'.repeat(5000), revisions: [{ revid: 7, timestamp: '2026-01-01T00:00:00Z' }] }
        : { title: titulo, extract: 'Georgia puede referirse a...' + 'y'.repeat(5000), pageprops: { disambiguation: '' } };
      return new Response(JSON.stringify({ query: { pages: [pagina] } }));
    };
    const r = await descargarArticulo(paisPorCodigo('GEO'), fetchFalso);
    assert.equal(r.titulo, 'Georgia (país)');
    assert.equal(r.revision, '7');
    assert.ok(candidatosDeTitulo(paisPorCodigo('GEO')).includes('Georgia (país)'));
  });
});

describe('confirmación con Wikidata', () => {
  // Wikidata falso: Q790 = República Dominicana (DOM), Q8810 = ciudad de Granada (sin código ISO), Q769 = Granada (GRD)
  const ISO = { Q790: ['DOM'], Q8810: [], Q769: ['GRD'] };
  const wikidataFalso = async url => {
    const qid = new URL(url).searchParams.get('ids');
    const claims = ISO[qid].length ? { P298: ISO[qid].map(v => ({ mainsnak: { datavalue: { value: v } } })) } : {};
    return new Response(JSON.stringify({ entities: { [qid]: { claims } } }));
  };

  test('confirma el país correcto y rechaza otra cosa con el mismo nombre', async () => {
    assert.equal(await confirmarPais({ pageprops: { wikibase_item: 'Q790' } }, paisPorCodigo('DOM'), wikidataFalso), true);
    assert.equal(await confirmarPais({ pageprops: { wikibase_item: 'Q8810' } }, paisPorCodigo('GRD'), wikidataFalso), false);
    assert.equal(await confirmarPais({ pageprops: {} }, paisPorCodigo('GRD'), wikidataFalso), null);
  });

  test('si Wikidata no responde, no se bloquea (devuelve null)', async () => {
    const caido = async () => { throw new Error('sin red'); };
    assert.equal(await confirmarPais({ pageprops: { wikibase_item: 'Q790' } }, paisPorCodigo('DOM'), caido), null);
  });

  test('descargarArticulo salta un artículo homónimo que no es el país', async () => {
    const pedidos = [];
    const fetchFalso = async url => {
      if (url.includes('wikidata')) return wikidataFalso(url);
      const titulo = new URL(url).searchParams.get('titles');
      pedidos.push(titulo);
      // El primer candidato devuelve el artículo de la CIUDAD de Granada (otra ficha de Wikidata)
      const esPrimero = pedidos.length === 1;
      const pagina = {
        title: titulo,
        extract: (esPrimero ? 'Granada es una ciudad de España, país europeo.' : 'Granada es un país insular del Caribe.') + '\n' + 'z'.repeat(5000),
        pageprops: { wikibase_item: esPrimero ? 'Q8810' : 'Q769' },
        revisions: [{ revid: 1, timestamp: '2026-01-01T00:00:00Z' }]
      };
      return new Response(JSON.stringify({ query: { pages: [pagina] } }));
    };
    const r = await descargarArticulo(paisPorCodigo('GRD'), fetchFalso);
    assert.equal(pedidos.length, 2);
    assert.equal(r.titulo, pedidos[1]);
    assert.match(r.secciones.intro, /país insular del Caribe/);
  });
});

describe('verificación del contenido', () => {
  test('acepta contenido cuyas cifras están en la fuente', () => {
    const { contenido, avisos } = validarContenidoPais(contenidoValido(), FUENTE);
    assert.equal(contenido.historia.lineaTiempo.length, 4);
    assert.equal(contenido.capital, 'Santo Domingo');
    assert.deepEqual(avisos, []);
  });

  test('rechaza un párrafo con una fecha inventada', () => {
    const c = contenidoValido();
    c.historia.adulto = 'La independencia fue en 1821.';
    assert.throws(() => validarContenidoPais(c, FUENTE), err => err instanceof ErrorContenido && /1821/.test(err.message));
  });

  test('quita de la línea de tiempo los eventos con fechas no verificadas', () => {
    const c = contenidoValido();
    c.historia.lineaTiempo.push({ fecha: '1930', evento: 'Evento inventado.' });
    const { contenido, avisos } = validarContenidoPais(c, FUENTE);
    assert.equal(contenido.historia.lineaTiempo.length, 4);
    assert.equal(avisos.length, 1);
  });

  test('borra la capital si no aparece en el artículo', () => {
    const c = contenidoValido();
    c.capital = 'Ciudad Inventada';
    assert.equal(validarContenidoPais(c, FUENTE).contenido.capital, '');
  });

  test('reconoce cifras con separadores de miles', () => {
    assert.deepEqual(numerosDe('Tiene 11 520 487 habitantes y 3.098 m'), ['11520487', '3098']);
  });
});

describe('generador de contenido', () => {
  test('si la primera respuesta inventa una cifra, lo corrige en el segundo intento', async () => {
    let llamadas = 0;
    const fetchFalso = async (url, opciones) => {
      llamadas++;
      const c = contenidoValido();
      if (llamadas === 1) c.resumen.adulto = 'Fundada en 1501.';
      else assert.match(JSON.parse(opciones.body).messages.at(-1).content, /no pasó la verificación/);
      return new Response(JSON.stringify({ content: [{ type: 'text', text: JSON.stringify(c) }], usage: { input_tokens: 100, output_tokens: 50 } }));
    };
    const r = await generarContenidoPais({ pais: paisPorCodigo('DOM'), fuente: FUENTE, apiKey: 'x', fetchFn: fetchFalso });
    assert.equal(r.intentos, 2);
    assert.deepEqual(r.uso, { entrada: 200, salida: 100 });
  });

  test('si nunca pasa la verificación, lanza error con el uso acumulado', async () => {
    const fetchFalso = async () => {
      const c = contenidoValido();
      c.resumen.simple = 'Tiene 999 ríos.';
      return new Response(JSON.stringify({ content: [{ type: 'text', text: JSON.stringify(c) }], usage: { input_tokens: 10, output_tokens: 5 } }));
    };
    await assert.rejects(
      generarContenidoPais({ pais: paisPorCodigo('DOM'), fuente: FUENTE, apiKey: 'x', fetchFn: fetchFalso }),
      err => err instanceof ErrorContenido && err.uso.entrada === 20
    );
  });
});

describe('API de países', () => {
  let db, server, base;
  before(async () => {
    db = await abrirBaseDeDatos({ url: `file:${path.join(CARPETA_TMP, 'api.db')}` });
    await db.guardarPoblaciones(new Map([['DOM', { poblacion: 11520487, anio: '2025' }]]));
    await db.guardarContenidoPais('DOM', {
      contenido: validarContenidoPais(contenidoValido(), FUENTE).contenido,
      wiki: { titulo: 'República Dominicana', url: 'https://es.wikipedia.org/wiki/Rep%C3%BAblica_Dominicana', revision: '1', fecha: '2026-11-20T00:00:00Z' },
      modelo: 'prueba'
    });
    const app = crearApp({ db, diccionario: crearDiccionario({ db }), limites: { general: 1000, busquedas: 1000 } });
    server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
    base = `http://127.0.0.1:${server.address().port}`;
  });
  after(() => { server.close(); db.cerrar(); });

  test('GET /api/paises devuelve los 195 con capital en español cuando existe', async () => {
    const r = await (await fetch(`${base}/api/paises`)).json();
    assert.equal(r.total, 195);
    assert.equal(r.listos, 1);
    assert.equal(r.paises.find(p => p.codigo === 'DOM').capital, 'Santo Domingo');
  });

  test('GET /api/paises/DOM trae datos, población, contenido y fuente', async () => {
    const r = await (await fetch(`${base}/api/paises/dom`)).json();
    assert.equal(r.pais.poblacion, 11520487);
    assert.equal(r.pais.vecinos[0].nombre, 'Haití');
    assert.equal(r.contenido.historia.lineaTiempo.length, 4);
    assert.match(r.fuente.url, /wikipedia/);
  });

  test('un país sin textos todavía devuelve sus datos oficiales', async () => {
    const r = await (await fetch(`${base}/api/paises/JPN`)).json();
    assert.equal(r.pais.nombre, 'Japón');
    assert.equal(r.contenido, null);
  });

  test('códigos inválidos dan 404 y las banderas se sirven', async () => {
    assert.equal((await fetch(`${base}/api/paises/XXX`)).status, 404);
    assert.equal((await fetch(`${base}/api/paises/12345`)).status, 404);
    const bandera = await fetch(`${base}/banderas/do.svg`);
    assert.equal(bandera.status, 200);
    assert.match(bandera.headers.get('content-type'), /svg/);
  });
});
