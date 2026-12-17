// Descarga el artículo de Wikipedia de un país (en español o en inglés) y extrae las secciones útiles.
// La IA solo puede resumir este texto: así los datos se basan en una fuente verificable.
import { normalizar } from '../utils.js';

const API = { es: 'https://es.wikipedia.org/w/api.php', en: 'https://en.wikipedia.org/w/api.php' };
const AGENTE = 'CerebritoBot/1.0 (https://github.com/JoshuaJP2002/cerebrito; diccionario educativo)';

// Títulos especiales cuando el nombre común lleva a otra página
const TITULOS_ESPECIALES = {
  COG: 'República del Congo',
  COD: 'República Democrática del Congo',
  GIN: 'Guinea',
  MCO: 'Mónaco',
  PSE: 'Estado de Palestina',
  VAT: 'Ciudad del Vaticano',
  FSM: 'Estados Federados de Micronesia',
  IRL: 'Irlanda',
  CHN: 'China',
  TLS: 'Timor Oriental',
  JOR: 'Jordania',
  DMA: 'Dominica',
  TCD: 'Chad',
  NER: 'Níger',
  GRD: 'Granada (país)',          // "Granada" es la ciudad de España
  GEO: 'Georgia (país)'
};

// Títulos en la Wikipedia en inglés cuando el nombre común lleva a otra página
const TITULOS_ESPECIALES_EN = {
  COG: 'Republic of the Congo',
  COD: 'Democratic Republic of the Congo',
  GIN: 'Guinea',
  PSE: 'State of Palestine',
  VAT: 'Vatican City',
  FSM: 'Federated States of Micronesia',
  IRL: 'Republic of Ireland',
  CHN: 'China',
  TLS: 'East Timor',
  GEO: 'Georgia (country)',
  GRD: 'Grenada',
  JOR: 'Jordan',
  DMA: 'Dominica',
  TCD: 'Chad',
  NER: 'Niger',
  MCO: 'Monaco'
};

// Qué secciones se usan y cuánto texto como máximo de cada grupo (en caracteres)
const GRUPOS = [
  { clave: 'historia', limite: 16000, patron: /^(historia|antecedentes|independencia)/, patronEn: /^(history|independence|background)/ },
  { clave: 'geografia', limite: 9000, patron: /^(geograf|clima|hidrograf|relieve|orograf|flora|fauna|medio ambiente|biodiversidad|ecolog)/,
    patronEn: /^(geograph|climate|topograph|hydrolog|flora|fauna|environment|biodiversity|wildlife|ecolog)/ },
  { clave: 'cultura', limite: 7000, patron: /^(cultura|gastronom|cocina|musica|fiestas|tradicion|folclor|arte|literatura|deporte|patrimonio)/,
    patronEn: /^(culture|cuisine|food|music|festivals|holidays|tradition|folklore|art|literature|sport|heritage)/ }
];
const LIMITE_INTRO = 4000;

/** Recorta un texto largo en el último fin de párrafo antes del límite. */
export function recortar(texto, limite) {
  if (texto.length <= limite) return texto;
  const corte = texto.lastIndexOf('\n', limite);
  return texto.slice(0, corte > limite * 0.6 ? corte : limite).trim() + '\n[…]';
}

/**
 * Separa el texto plano de Wikipedia (con títulos "== Historia ==") en introducción y grupos.
 * Solo usa títulos de nivel 2; los subtítulos (=== ... ===) quedan dentro de su sección.
 */
export function extraerSecciones(textoPlano, idioma = 'es') {
  const partes = textoPlano.split(/^==[ \t]*([^=\n][^\n]*?)[ \t]*==[ \t]*$/m);
  const intro = (partes[0] || '').trim();
  const grupos = Object.fromEntries(GRUPOS.map(g => [g.clave, '']));

  for (let i = 1; i < partes.length; i += 2) {
    const titulo = partes[i].trim();
    const cuerpo = (partes[i + 1] || '').replace(/^=+[ \t]*([^=\n]+?)[ \t]*=+[ \t]*$/gm, '$1:').trim();
    const t = normalizar(titulo);
    const grupo = GRUPOS.find(g => (idioma === 'en' ? g.patronEn : g.patron).test(t));
    if (grupo && cuerpo) grupos[grupo.clave] += `\n\n### ${titulo}\n${cuerpo}`;
  }

  return {
    intro: recortar(intro, LIMITE_INTRO),
    ...Object.fromEntries(GRUPOS.map(g => [g.clave, recortar(grupos[g.clave].trim(), g.limite)]))
  };
}

/** Une las secciones en un solo texto para la IA (y para verificar cifras). */
export function textoFuente(secciones) {
  return [
    `## INTRODUCCIÓN\n${secciones.intro}`,
    secciones.historia && `## HISTORIA${secciones.historia}`,
    secciones.geografia && `## GEOGRAFÍA${secciones.geografia}`,
    secciones.cultura && `## CULTURA${secciones.cultura}`
  ].filter(Boolean).join('\n\n');
}

const PALABRAS_DE_PAIS = /\b(pais|estado|republica|reino|principado|nacion|monarquia|federacion|emirato|sultanato|archipielago)\b/;
const PALABRAS_DE_PAIS_EN = /\b(country|state|republic|kingdom|principality|nation|monarchy|federation|emirate|sultanate|archipelago)\b/;

/** pais: la ficha en el idioma del artículo (paisPorCodigo(codigo, idioma)). */
export function candidatosDeTitulo(pais, idioma = 'es') {
  if (idioma === 'en') {
    return [...new Set([TITULOS_ESPECIALES_EN[pais.codigo], pais.nombre, pais.nombreOficial, `${pais.nombre} (country)`].filter(Boolean))];
  }
  return [...new Set([
    TITULOS_ESPECIALES[pais.codigo],
    pais.nombre,
    pais.nombreOficial,
    `${pais.nombre} (país)`
  ].filter(Boolean))];
}

/**
 * Pregunta a Wikidata el código ISO 3166-1 alfa-3 (propiedad P298) de una ficha.
 * Devuelve la lista de códigos, o null si Wikidata no respondió.
 */
export async function codigosISO3(qid, fetchFn = globalThis.fetch) {
  const params = new URLSearchParams({ action: 'wbgetentities', format: 'json', ids: qid, props: 'claims' });
  try {
    const res = await fetchFn(`https://www.wikidata.org/w/api.php?${params}`, {
      headers: { 'User-Agent': AGENTE, 'Api-User-Agent': AGENTE },
      signal: AbortSignal.timeout(20_000)
    });
    if (!res.ok) return null;
    const datos = await res.json();
    const afirmaciones = datos?.entities?.[qid]?.claims?.P298 || [];
    return afirmaciones.map(a => a?.mainsnak?.datavalue?.value).filter(Boolean);
  } catch {
    return null;
  }
}

/**
 * ¿El artículo es de este país? Se comprueba con su ficha de Wikidata (código ISO).
 * true = confirmado · false = es de otra cosa · null = no se pudo comprobar
 */
export async function confirmarPais(pagina, pais, fetchFn = globalThis.fetch) {
  const qid = pagina?.pageprops?.wikibase_item;
  if (!qid) return null;
  const codigos = await codigosISO3(qid, fetchFn);
  if (codigos === null) return null;
  return codigos.includes(pais.codigo);
}

async function pedirPagina(titulo, fetchFn, idioma = 'es') {
  const params = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', redirects: '1',
    prop: 'extracts|pageprops|info|revisions', explaintext: '1',
    inprop: 'url', rvprop: 'timestamp|ids', titles: titulo
  });
  const res = await fetchFn(`${API[idioma] || API.es}?${params}`, {
    headers: { 'User-Agent': AGENTE, 'Api-User-Agent': AGENTE },
    signal: AbortSignal.timeout(30_000)
  });
  if (!res.ok) throw new Error(`Wikipedia respondió ${res.status}`);
  const datos = await res.json();
  return datos?.query?.pages?.[0] || null;
}

/** Busca el artículo correcto del país y devuelve { titulo, url, revision, fecha, secciones }. */
export { pedirPagina };

export async function descargarArticulo(pais, fetchFn = globalThis.fetch, idioma = 'es') {
  for (const titulo of candidatosDeTitulo(pais, idioma)) {
    const pagina = await pedirPagina(titulo, fetchFn, idioma);
    if (!pagina || pagina.missing || !pagina.extract) continue;
    if (pagina.pageprops && 'disambiguation' in pagina.pageprops) continue;
    if (pagina.extract.length < 4000) continue;
    const intro = normalizar(pagina.extract.slice(0, 1500));
    if (!(idioma === 'en' ? PALABRAS_DE_PAIS_EN : PALABRAS_DE_PAIS).test(intro)) continue;

    // Comprobación fuerte: la ficha de Wikidata del artículo debe tener el código ISO de este país
    // (así "Granada", la ciudad de España, no se confunde con Granada, el país del Caribe)
    const confirmado = await confirmarPais(pagina, pais, fetchFn);
    if (confirmado === false) continue;
    if (confirmado === null) console.warn(`  ⚠️  ${pais.nombre}: no se pudo confirmar con Wikidata; se usa «${pagina.title}»`);

    const revision = pagina.revisions?.[0] || {};
    return {
      titulo: pagina.title,
      url: pagina.fullurl || `https://${idioma === 'en' ? 'en' : 'es'}.wikipedia.org/wiki/${encodeURIComponent(pagina.title.replace(/ /g, '_'))}`,
      revision: revision.revid ? String(revision.revid) : '',
      fecha: revision.timestamp || '',
      secciones: extraerSecciones(pagina.extract, idioma)
    };
  }
  throw new Error(`No se encontró el artículo de Wikipedia (probé: ${candidatosDeTitulo(pais, idioma).join(', ')})`);
}
