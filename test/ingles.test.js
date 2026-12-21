// Diccionario de inglés: tablas aparte, IA en inglés, temas en inglés. Ejecuta: npm test
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';
import { crearCategorias, leerCategorias } from '../server/categorias.js';
import { crearIndice } from '../server/indice.js';
import { validarEntrada, OPCIONES_EN, ErrorValidacion } from '../server/validacion.js';
import { crearGeneradorIA, PROMPT_SISTEMA, PROMPT_SISTEMA_EN } from '../server/ia.js';

const CARPETA_TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-en-'));
process.on('exit', () => { try { fs.rmSync(CARPETA_TMP, { recursive: true, force: true }); } catch { /* nada */ } });

const perro = {
  existe: true, palabra: 'perro', emoji: '🐶', tipo: 'sustantivo masculino', silabas: 'pe·rro', apta_ninos: true,
  simple: 'Animal que ladra.', ejemploSimple: 'Mi perro juega.', adulto: 'Mamífero doméstico.', ejemploAdulto: 'El perro guarda la casa.',
  sinonimos: ['can'], traducciones: { en: 'dog', fr: 'chien', pt: 'cão', it: 'cane', de: 'Hund' }
};
const dog = {
  existe: true, palabra: 'dog', emoji: '🐶', tipo: 'noun', silabas: 'dog', apta_ninos: true,
  simple: 'A pet animal that barks.', ejemploSimple: 'My dog likes to play.', adulto: 'A domesticated carnivorous mammal.',
  ejemploAdulto: 'The dog guarded the house.', sinonimos: ['puppy'], traducciones: { es: 'el perro', fr: 'chien', pt: 'cão', it: 'cane', de: 'Hund' }
};

describe('validación en inglés', () => {
  test('pide traducciones al español (no al inglés)', () => {
    const e = validarEntrada(dog, OPCIONES_EN);
    assert.deepEqual(Object.keys(e.traducciones), ['es']);
    assert.equal(e.traducciones.es, 'el perro');
    assert.throws(() => validarEntrada(perro, OPCIONES_EN), ErrorValidacion);  // le falta "es"
  });

  test('solo se guarda la traducción que usa la página (ahorra créditos)', () => {
    assert.deepEqual(Object.keys(validarEntrada(perro).traducciones), ['en']);
    assert.ok(PROMPT_SISTEMA.includes('"traducciones": { "en": "" }'));
    assert.ok(PROMPT_SISTEMA_EN.includes('"traducciones": { "es": "" }'));
  });

  test('una palabra solo para adultos avisa en inglés', () => {
    const e = validarEntrada({ ...dog, apta_ninos: false, simple: '', ejemploSimple: '' }, OPCIONES_EN);
    assert.match(e.simple, /adults/);
  });

  test('el generador en inglés usa su propio prompt', async () => {
    let enviado;
    const fetchFn = async (url, op) => {
      enviado = JSON.parse(op.body);
      return { ok: true, json: async () => ({ content: [{ type: 'text', text: JSON.stringify(dog) }] }) };
    };
    const generar = crearGeneradorIA({ apiKey: 'x', fetchFn, sistema: PROMPT_SISTEMA_EN, idioma: 'en' });
    await generar('dogs');
    assert.equal(enviado.system, PROMPT_SISTEMA_EN);
    assert.equal(enviado.messages[0].content, 'Word: "dogs"');
  });
});

describe('temas en inglés', () => {
  test('los títulos en inglés se vuelven temas y "Adverbs" no cae en "Verbs"', () => {
    const m = leerCategorias('# ---------- Animals ----------\ndog\ncat\n# ---------- Verbs ----------\nrun\n# ---------- Adverbs and useful words ----------\nalways\n', 'en');
    assert.deepEqual(m.get('animales'), ['cat', 'dog']);
    assert.deepEqual(m.get('verbos'), ['run']);
    assert.deepEqual(m.get('adverbios'), ['always']);
  });

  test('la lista real tiene palabras en cada tema', () => {
    const c = crearCategorias({ ruta: new URL('../data/palabras-ingles.txt', import.meta.url), idioma: 'en' });
    for (const t of c.lista()) assert.ok(c.palabrasDe(t.id).length > 10, `${t.id} tiene pocas palabras`);
    assert.equal(c.info('animales').nombre, 'Animals');
  });
});

const CLAVE_ADMIN = 'clave-de-prueba-larga-123';

describe('API con ?lang=en', () => {
  let server, base, llamadas;
  before(async () => {
    const db = await abrirBaseDeDatos({ url: `file:${path.join(CARPETA_TMP, 'bd.db')}` });
    llamadas = { es: [], en: [] };
    const generarEs = async t => { llamadas.es.push(t); return t === 'perro' ? perro : { existe: false, quizas: [] }; };
    const generarEn = async t => { llamadas.en.push(t); return t === 'dogs' || t === 'dog' ? dog : { existe: false, quizas: ['dog'] }; };
    const dbEn = await db.idioma('en');
    const indiceEn = crearIndice(dbEn, { refrescarMs: 0 });
    await indiceEn.recargar();
    const app = crearApp({
      db,
      diccionario: crearDiccionario({ db, generar: generarEs }),
      categorias: crearCategorias({ texto: '# ---------- Animales ----------\nperro\n' }),
      idiomas: {
        en: {
          db: dbEn, indice: indiceEn,
          diccionario: crearDiccionario({ db: dbEn, generar: generarEn, indice: indiceEn, validar: e => validarEntrada(e, OPCIONES_EN) }),
          categorias: crearCategorias({ texto: '# ---------- Animals ----------\ndog\n', idioma: 'en' })
        }
      },
      admin: { clave: CLAVE_ADMIN, generar: generarEs, generarEn },
      limites: { general: 1000, busquedas: 1000 }
    });
    server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
    base = `http://127.0.0.1:${server.address().port}/api`;
  });
  after(() => server.close());
  const get = async ruta => { const r = await fetch(base + ruta); return { status: r.status, body: await r.json() }; };
  const admin = async (metodo, ruta, cuerpo) => {
    const r = await fetch(`${base}/admin${ruta}`, {
      method: metodo,
      headers: { Authorization: `Bearer ${CLAVE_ADMIN}`, ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    return { status: r.status, body: await r.json() };
  };


  test('buscar en inglés usa la IA en inglés y guarda aparte', async () => {
    const r = await get('/palabras/dogs?lang=en');
    assert.equal(r.status, 200);
    assert.equal(r.body.palabra.palabra, 'dog');
    assert.equal(r.body.palabra.traducciones.es, 'el perro');
    assert.deepEqual(llamadas.en, ['dogs']);
    assert.deepEqual(llamadas.es, []);
    // En español "dog" no existe: los diccionarios no se mezclan
    assert.equal((await get('/sugerencias?q=dog')).body.length, 0);
    assert.equal((await get('/sugerencias?q=dog&lang=en')).body[0].palabra, 'dog');
  });

  test('la segunda búsqueda (plural) ya no gasta IA', async () => {
    const r = await get('/palabras/dogs?lang=en');
    assert.equal(r.body.nueva, false);
    assert.equal(llamadas.en.length, 1);
  });

  test('salud, letras, lista y palabra del día por idioma', async () => {
    const salud = await get('/salud?lang=en');
    assert.equal(salud.body.palabras, 1);
    assert.deepEqual(salud.body.idiomas, ['es', 'en']);
    assert.equal((await get('/salud')).body.palabras, 0);
    assert.deepEqual((await get('/letras?lang=en')).body, ['D']);
    assert.equal((await get('/palabras?lang=en')).body.total, 1);
    assert.equal((await get('/palabra-del-dia?lang=en')).body.palabra.palabra, 'dog');
    assert.equal((await get('/palabra-del-dia')).status, 404);
  });

  test('temas en inglés con nombre en inglés', async () => {
    const r = await get('/categorias?lang=en');
    assert.equal(r.body[0].nombre, 'Animals');
    assert.equal(r.body[0].total, 1);
    const t = await get('/categorias/animales?lang=en');
    assert.equal(t.body.palabras[0].palabra, 'dog');
    assert.deepEqual((await get('/categorias')).body, []);   // en español "perro" aún no está guardada
  });

  test('los mensajes de error salen en inglés', async () => {
    const r = await get('/palabras/zzzqqq?lang=en&forzar=1');
    assert.equal(r.status, 404);
    assert.equal(r.body.error, 'no-existe');
    assert.match(r.body.mensaje, /English word/);
    assert.equal((await get('/categorias/nada?lang=en')).body.mensaje, 'That topic does not exist.');
  });

  test('un idioma desconocido usa español', async () => {
    const r = await get('/palabras/perro?lang=xx');
    assert.equal(r.body.palabra.palabra, 'perro');
  });

  test('plural inglés terminado en -ies (sin gastar IA)', async () => {
    const dbEn = await (await abrirBaseDeDatos({ url: `file:${path.join(CARPETA_TMP, 'bd.db')}` })).idioma('en');
    await dbEn.guardarVarias([validarEntrada({ ...dog, palabra: 'puppy' }, OPCIONES_EN)]);
    const antes = llamadas.en.length;
    const r = await get('/palabras/puppies?lang=en');
    assert.equal(r.body.palabra.palabra, 'puppy');
    assert.equal(llamadas.en.length, antes);
  });

  test('el panel de administrador también maneja el diccionario de inglés', async () => {
    await get('/palabras/dogs?lang=en');                       // por si esta prueba corre sola
    const en = await admin('GET', '/palabras?q=dog&lang=en');
    assert.equal(en.status, 200);
    assert.equal(en.body.palabras[0].palabra, 'dog');
    assert.equal((await admin('GET', '/palabras?q=dog')).body.palabras.length, 0, 'en español no está');
    assert.ok((await admin('GET', '/resumen?lang=en')).body.total >= 1);
    // Editar en inglés valida con las reglas del inglés (traducción al español)
    const id = en.body.palabras[0].id;
    const actual = (await admin('GET', `/palabras/${id}?lang=en`)).body.palabra;
    const ok = await admin('PUT', `/palabras/${id}?lang=en`, { ...actual, apta_ninos: actual.aptaNinos, traducciones: { es: 'el perrito' } });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.palabra.traducciones.es, 'el perrito');
    const mal = await admin('PUT', `/palabras/${id}?lang=en`, { ...actual, apta_ninos: actual.aptaNinos, traducciones: { en: 'dog' } });
    assert.equal(mal.status, 400, 'sin traducción al español no se guarda');
    // Regenerar en inglés usa la IA en inglés
    const antes = llamadas.en.length;
    assert.equal((await admin('POST', `/palabras/${id}/regenerar?lang=en`)).status, 200);
    assert.equal(llamadas.en.length, antes + 1);
  });
});

describe('mensajes de las cuentas en inglés', () => {
  test('con X-Idioma: en, los errores salen en inglés; sin él, en español', async () => {
    const { mensajeEnIngles } = await import('../server/textos-en.js');
    assert.equal(mensajeEnIngles('El correo o la contraseña no son correctos.'), 'The email or password is not correct.');
    assert.equal(mensajeEnIngles('Tu cuenta Premium puede tener hasta 3 perfiles.'), 'Your Premium account can have up to 3 profiles.');
    assert.equal(mensajeEnIngles('Un mensaje sin traducir'), 'Un mensaje sin traducir');

    const db = await abrirBaseDeDatos({ url: `file:${path.join(CARPETA_TMP, 'cuentas.db')}` });
    const app = crearApp({ db, diccionario: crearDiccionario({ db }), limites: { general: 1000, busquedas: 1000 } });
    const server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
    const url = `http://127.0.0.1:${server.address().port}/api/cuentas/entrar`;
    const entrar = idioma => fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Cerebrito': '1', ...(idioma ? { 'X-Idioma': idioma } : {}) },
      body: JSON.stringify({ email: 'nadie@correo.com', contrasena: 'una frase cualquiera' })
    }).then(r => r.json());
    try {
      assert.equal((await entrar('en')).mensaje, 'The email or password is not correct.');
      assert.equal((await entrar()).mensaje, 'El correo o la contraseña no son correctos.');
    } finally { server.close(); }
  });
});

describe('países en inglés', async () => {
  const { listaPaises, paisPorCodigo } = await import('../server/paises/datos.js');
  const { extraerSecciones, candidatosDeTitulo } = await import('../server/paises/wikipedia.js');

  test('datos básicos en inglés, sin tocar los de español', () => {
    const en = paisPorCodigo('DOM', 'en');
    assert.equal(en.nombre, 'Dominican Republic');
    assert.equal(en.continente, 'Americas');
    assert.deepEqual(en.idiomas, ['Spanish']);
    assert.ok(en.alternativos.includes('República Dominicana'));     // también se encuentra escribiendo en español
    assert.equal(paisPorCodigo('DOM').nombre, 'República Dominicana');
    assert.equal(paisPorCodigo('COD', 'en').nombre, 'Democratic Republic of the Congo');
    assert.equal(listaPaises('en').length, 195);
    assert.equal(listaPaises('en')[0].nombre, 'Afghanistan');
  });

  test('Wikipedia en inglés: secciones y títulos en inglés', () => {
    const s = extraerSecciones('Intro text.\n== History ==\nOld times.\n== Geography ==\nMountains.\n== Cuisine ==\nRice.\n== Economy ==\nMoney.', 'en');
    assert.match(s.historia, /Old times/);
    assert.match(s.geografia, /Mountains/);
    assert.match(s.cultura, /Rice/);
    assert.ok(!s.cultura.includes('Money'));
    assert.ok(candidatosDeTitulo(paisPorCodigo('GEO', 'en'), 'en').includes('Georgia (country)'));
  });

  test('la API usa textos en inglés si existen y, si no, los de español con aviso', async () => {
    const db = await abrirBaseDeDatos({ url: `file:${path.join(CARPETA_TMP, 'paises.db')}` });
    const contenido = idioma => ({ capital: idioma === 'en' ? 'Tokyo' : 'Tokio', resumen: { simple: idioma, adulto: idioma }, geografia: { simple: 'g', adulto: 'g', destacados: [] },
      historia: { simple: 'h', adulto: 'h', lineaTiempo: [] }, cultura: { simple: 'c', adulto: 'c', comidas: [], tradiciones: [] }, curiosidades: [] });
    const wiki = { titulo: 'Japón', url: 'https://es.wikipedia.org/wiki/Jap%C3%B3n', revision: '1', fecha: '' };
    await db.guardarContenidoPais('JPN', { contenido: contenido('es'), wiki, modelo: 'm' });
    await db.guardarContenidoPais('JPN', { contenido: contenido('en'), wiki: { ...wiki, titulo: 'Japan' }, modelo: 'm' }, 'en');
    await db.guardarContenidoPais('MEX', { contenido: contenido('es'), wiki, modelo: 'm' });
    const app = crearApp({ db, diccionario: crearDiccionario({ db }), limites: { general: 1000, busquedas: 1000 } });
    const server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
    const get = ruta => fetch(`http://127.0.0.1:${server.address().port}/api${ruta}`).then(r => r.json());
    try {
      const jpn = await get('/paises/JPN?lang=en');
      assert.equal(jpn.pais.nombre, 'Japan');
      assert.equal(jpn.pais.capital, 'Tokyo');
      assert.equal(jpn.contenido.resumen.simple, 'en');
      assert.equal(jpn.idiomaContenido, 'en');
      assert.ok(jpn.pais.vecinos.every(v => !/[áéíóú]/.test(v.nombre)));
      const mex = await get('/paises/MEX?lang=en');
      assert.equal(mex.pais.nombre, 'Mexico');
      assert.equal(mex.contenido.resumen.simple, 'es');            // aún sin inglés: textos en español
      assert.equal(mex.idiomaContenido, 'es');
      assert.equal(mex.pais.capital, 'Mexico City');                // la capital sí sale en inglés
      const es = await get('/paises/JPN');
      assert.equal(es.pais.nombre, 'Japón');
      assert.equal(es.contenido.resumen.simple, 'es');
      const lista = await get('/paises?lang=en');
      const japon = lista.paises.find(p => p.codigo === 'JPN');
      assert.equal(japon.capital, 'Tokyo');
      assert.equal(japon.enIngles, true);
      assert.equal(lista.paises.find(p => p.codigo === 'MEX').enIngles, false);
      assert.equal(lista.paises.find(p => p.codigo === 'MEX').listo, true);
    } finally { server.close(); }
  });
});
