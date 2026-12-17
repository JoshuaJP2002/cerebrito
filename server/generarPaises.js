// Genera los textos de los 195 países a partir de Wikipedia y los guarda en la base de datos.
//
// Uso:
//   npm run paises -- --ver                 → muestra cuántos faltan (no gasta nada)
//   npm run paises                          → genera todos los que faltan
//   npm run paises -- --limite 5            → solo 5 (para probar)
//   npm run paises -- --solo DOM,JPN        → solo esos países
//   npm run paises -- --regenerar --solo DOM → vuelve a generar uno que ya existe
//   npm run paises -- --idioma en --limite 5 → textos en INGLÉS (de Wikipedia en inglés)
//
// Es seguro interrumpirlo: al volver a ejecutarlo continúa con los que faltan.
import { abrirBaseDeDatos } from './db.js';
import { listaPaises as listaPaisesIdioma } from './paises/datos.js';
import { descargarPoblacion } from './paises/poblacion.js';
import { descargarArticulo, textoFuente } from './paises/wikipedia.js';
import { generarContenidoPais, MODELO_PAISES, ErrorAPI } from './paises/generador.js';

try { process.loadEnvFile(); } catch { /* sin .env (GitHub Actions usa secretos) */ }

// Precios de Sonnet 5.5 por millón de tokens (para estimar el costo)
const PRECIO = { entrada: 2, salida: 10 };

const args = process.argv.slice(2);
const valor = nombre => { const i = args.indexOf(nombre); return i >= 0 ? args[i + 1] : undefined; };
const numero = (txt, defecto, min, max) => Math.min(max, Math.max(min, parseInt(txt ?? defecto, 10) || defecto));

const soloVer = args.includes('--ver');
const revisar = args.includes('--revisar');
const regenerar = args.includes('--regenerar');
const limite = numero(valor('--limite'), 1000, 1, 1000);
const concurrencia = numero(valor('--concurrencia') ?? process.env.PAISES_CONCURRENCIA, 3, 1, 6);
const solo = (valor('--solo') || '').split(',').map(c => c.trim().toUpperCase()).filter(c => /^[A-Z]{3}$/.test(c));
const modelo = process.env.MODELO_PAISES || MODELO_PAISES;
const idioma = valor('--idioma') === 'en' ? 'en' : 'es';
const ingles = idioma === 'en';
const listaPaises = () => listaPaisesIdioma(idioma);
if (ingles) console.log('🇺🇸 Textos en INGLÉS (Wikipedia en inglés)');

const esperar = ms => new Promise(r => setTimeout(r, ms));

const db = await abrirBaseDeDatos({
  url: process.env.TURSO_DATABASE_URL || 'file:cerebrito.db',
  authToken: process.env.TURSO_AUTH_TOKEN
});
console.log(`🗄️  Base de datos: ${process.env.TURSO_DATABASE_URL ? 'Turso' : 'archivo local'}`);

// Revisión: comprueba con Wikidata que cada artículo usado sea realmente de ese país
if (revisar) {
  const { pedirPagina, confirmarPais } = await import('./paises/wikipedia.js');
  const titulos = await db.titulosWikipedia(idioma);
  const conArticulo = listaPaises().filter(p => titulos.has(p.codigo));
  const equivocados = [], sinConfirmar = [];
  const cola = [...conArticulo];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (cola.length) {
      const p = cola.shift();
      try {
        const pagina = await pedirPagina(titulos.get(p.codigo), globalThis.fetch, idioma);
        const ok = await confirmarPais(pagina, p);
        if (ok === false) equivocados.push(p); else if (ok === null) sinConfirmar.push(p);
      } catch { sinConfirmar.push(p); }
    }
  }));
  console.log(`🔎 Revisados ${conArticulo.length} países con Wikidata`);
  console.log(equivocados.length ? `❌ ${equivocados.length} con artículo equivocado:` : '✅ Todos los artículos corresponden a su país');
  for (const p of equivocados) console.log(`   - ${p.nombre} (${p.codigo}) usó «${titulos.get(p.codigo)}»`);
  if (sinConfirmar.length) console.log(`⚠️  No se pudieron comprobar: ${sinConfirmar.map(p => p.nombre).join(', ')}`);
  if (equivocados.length) console.log(`\n👉 Para corregirlos: npm run paises -- ${ingles ? '--idioma en ' : ''}--regenerar --solo ${equivocados.map(p => p.codigo).join(',')}`);
  db.cerrar();
  process.exit(0);
}

// 1. Población oficial (siempre se actualiza: es una sola petición y no cuesta nada)
if (!soloVer) {
  try {
    const poblaciones = await descargarPoblacion();
    const codigos = new Set(listaPaises().map(p => p.codigo));
    const nuestras = new Map([...poblaciones].filter(([c]) => codigos.has(c)));
    await db.guardarPoblaciones(nuestras);
    console.log(`👥 Población del Banco Mundial actualizada para ${nuestras.size} países`);
  } catch (err) {
    console.warn(`⚠️  No se pudo actualizar la población: ${err.message}`);
  }
}

// 2. Qué países faltan
const resumen = () => (ingles ? db.resumenPaisesEn() : db.resumenPaises());
const guardados = await resumen();
let pendientes = listaPaises().filter(p => (solo.length ? solo.includes(p.codigo) : true));
if (!regenerar) pendientes = pendientes.filter(p => !guardados.get(p.codigo)?.tieneContenido);
pendientes = pendientes.slice(0, limite);

const listos = listaPaises().filter(p => guardados.get(p.codigo)?.tieneContenido).length;
console.log(`🌎 ${listaPaises().length} países · ${listos} listos · se generarán ${pendientes.length}`);

if (soloVer) {
  const estimado = pendientes.length * (12000 * PRECIO.entrada + 2800 * PRECIO.salida) / 1e6;
  console.log(`💰 Costo estimado: ~$${estimado.toFixed(2)} USD con ${modelo}`);
  if (pendientes.length) console.log(`   Próximos: ${pendientes.slice(0, 12).map(p => p.nombre).join(', ')}${pendientes.length > 12 ? '…' : ''}`);
  db.cerrar();
  process.exit(0);
}

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('❌ Falta ANTHROPIC_API_KEY.');
  process.exit(1);
}

// 3. Generar con varios países a la vez
const total = { entrada: 0, salida: 0 };
const fallidos = [];
let hechos = 0;
let detener = false;

async function procesar(pais) {
  for (let intento = 1; intento <= 5; intento++) {
    try {
      const wiki = await descargarArticulo(pais, globalThis.fetch, idioma);
      const fuente = textoFuente(wiki.secciones);
      const r = await generarContenidoPais({ pais, fuente, apiKey: process.env.ANTHROPIC_API_KEY, modelo, idioma });
      total.entrada += r.uso.entrada;
      total.salida += r.uso.salida;
      await db.guardarContenidoPais(pais.codigo, {
        contenido: r.contenido,
        wiki: { titulo: wiki.titulo, url: wiki.url, revision: wiki.revision, fecha: wiki.fecha },
        modelo,
        avisos: r.avisos
      }, idioma);
      hechos++;
      const extra = [r.intentos > 1 ? `${r.intentos} intentos` : '', r.avisos.length ? `${r.avisos.length} ajustes` : ''].filter(Boolean).join(', ');
      console.log(`  ✅ ${pais.nombre}${extra ? ` (${extra})` : ''}  [${hechos}/${pendientes.length}]`);
      return;
    } catch (err) {
      if (err.uso) { total.entrada += err.uso.entrada; total.salida += err.uso.salida; }
      if (err instanceof ErrorAPI && err.reintentable && intento < 5) {
        const espera = err.esperaMs || 2000 * 2 ** intento;
        console.log(`  ⏳ ${pais.nombre}: la API está ocupada, reintento en ${Math.round(espera / 1000)} s`);
        await esperar(espera);
        continue;
      }
      if (err instanceof ErrorAPI && /\b(401|403)\b|credit|saldo|billing/i.test(err.message)) {
        detener = true;
        console.error(`🛑 Problema con la clave o el saldo de la API: ${err.message}`);
      }
      fallidos.push({ pais: pais.nombre, codigo: pais.codigo, error: err.message });
      console.log(`  ❌ ${pais.nombre}: ${err.message}`);
      return;
    }
  }
}

const cola = [...pendientes];
await Promise.all(Array.from({ length: concurrencia }, async () => {
  while (cola.length && !detener) {
    await procesar(cola.shift());
    await esperar(500); // amable con Wikipedia
  }
}));

// 4. Resumen
const costo = (total.entrada * PRECIO.entrada + total.salida * PRECIO.salida) / 1e6;
const ahora = await resumen();
const listosAhora = listaPaises().filter(p => ahora.get(p.codigo)?.tieneContenido).length;
console.log(`\n📊 Resumen: ${hechos} generados · ${fallidos.length} con problemas · ${listosAhora}/${listaPaises().length} países listos`);
console.log(`💰 Tokens: ${total.entrada.toLocaleString('es')} de entrada y ${total.salida.toLocaleString('es')} de salida ≈ $${costo.toFixed(2)} USD`);
if (fallidos.length) {
  console.log('\n⚠️  Países pendientes (vuelve a ejecutar el comando para reintentarlos):');
  for (const f of fallidos) console.log(`   - ${f.pais} (${f.codigo}): ${f.error}`);
  if (ingles) console.log('   (con --idioma en)');
}
db.cerrar();
process.exit(detener || (fallidos.length && !hechos) ? 1 : 0);
