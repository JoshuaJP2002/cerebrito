// Datos básicos y verificados de los 195 países (193 miembros de la ONU + 2 observadores).
// Fuente: paquete "world-countries" (mledoze/countries, licencia ODbL) + nombres en español de Intl (CLDR).
// Estos datos NO los genera la IA.
import { createRequire } from 'node:module';
import path from 'node:path';
import { normalizar } from '../utils.js';

const require = createRequire(import.meta.url);
const TODOS = require('world-countries');

export const CARPETA_BANDERAS = path.join(path.dirname(require.resolve('flag-icons/package.json')), 'flags', '4x3');

const OBSERVADORES_ONU = ['VAT', 'PSE'];

// Nombre en español preferido (forma recomendada por la RAE / uso común en Hispanoamérica)
const NOMBRE_PREFERIDO = {
  CIV: 'Costa de Marfil',
  COG: 'República del Congo',
  PSE: 'Palestina',
  TLS: 'Timor Oriental',
  MMR: 'Myanmar',
  VCT: 'San Vicente y las Granadinas',
  USA: 'Estados Unidos',
  GBR: 'Reino Unido',
  KOR: 'Corea del Sur',
  PRK: 'Corea del Norte',
  CZE: 'Chequia',
  MKD: 'Macedonia del Norte',
  VAT: 'Ciudad del Vaticano'
};

export const CONTINENTES = {
  Americas: 'América',
  Europe: 'Europa',
  Asia: 'Asia',
  Africa: 'África',
  Oceania: 'Oceanía'
};

const SUBREGIONES = {
  'Caribbean': 'Caribe', 'Central America': 'Centroamérica', 'South America': 'Sudamérica', 'North America': 'Norteamérica',
  'Northern Europe': 'Europa del Norte', 'Western Europe': 'Europa occidental', 'Southern Europe': 'Europa del Sur',
  'Eastern Europe': 'Europa del Este', 'Central Europe': 'Europa central', 'Southeast Europe': 'Sudeste de Europa',
  'Eastern Asia': 'Asia oriental', 'South-Eastern Asia': 'Sudeste asiático', 'Southern Asia': 'Asia meridional',
  'Central Asia': 'Asia central', 'Western Asia': 'Asia occidental',
  'Northern Africa': 'Norte de África', 'Western Africa': 'África occidental', 'Eastern Africa': 'África oriental',
  'Middle Africa': 'África central', 'Southern Africa': 'África austral',
  'Australia and New Zealand': 'Australia y Nueva Zelanda', 'Melanesia': 'Melanesia', 'Micronesia': 'Micronesia', 'Polynesia': 'Polinesia'
};

const nombreRegion = new Intl.DisplayNames(['es'], { type: 'region' });
const nombreMoneda = new Intl.DisplayNames(['es'], { type: 'currency' });
const nombreIdioma = new Intl.DisplayNames(['es'], { type: 'language' });

const seguro = (fn, respaldo) => { try { return fn() || respaldo; } catch { return respaldo; } };

function construir(p) {
  const intl = seguro(() => nombreRegion.of(p.cca2), null);
  const nombre = NOMBRE_PREFERIDO[p.cca3] || intl || p.translations.spa.common;
  const alternativos = [...new Set([
    p.translations.spa.common, p.translations.spa.official, intl, p.name.common, p.name.official, ...(p.altSpellings || [])
  ].filter(n => n && n !== nombre))];

  return {
    codigo: p.cca3,
    codigo2: p.cca2.toLowerCase(),
    nombre,
    nombreOficial: p.translations.spa.official,
    alternativos,
    continente: CONTINENTES[p.region] || p.region,
    subregion: SUBREGIONES[p.subregion] || p.subregion,
    capitalOriginal: p.capital || [],          // en inglés; la versión en español viene de Wikipedia
    idiomas: Object.entries(p.languages || {}).map(([cod, en]) => seguro(() => nombreIdioma.of(cod), en)),
    monedas: Object.entries(p.currencies || {}).map(([cod, m]) => ({
      codigo: cod,
      nombre: seguro(() => nombreMoneda.of(cod), m.name),
      simbolo: m.symbol || ''
    })),
    superficie: p.area,
    coordenadas: p.latlng,
    vecinos: p.borders || [],
    sinLitoral: Boolean(p.landlocked),
    dominio: (p.tld || [])[0] || '',
    miembroOnu: Boolean(p.unMember)
  };
}

const PAISES = TODOS
  .filter(p => p.unMember || OBSERVADORES_ONU.includes(p.cca3))
  .map(construir)
  .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

const POR_CODIGO = new Map(PAISES.map(p => [p.codigo, p]));

export const listaPaises = () => PAISES;
export const paisPorCodigo = codigo => POR_CODIGO.get(String(codigo).toUpperCase()) || null;

/** Primera letra para el filtro alfabético (sin tildes: "Ámsterdam" → "A"). */
export const letraInicial = nombre => normalizar(nombre)[0].toUpperCase();

/**
 * Rectángulo del mapa alrededor del país, según su superficie.
 * Devuelve [oeste, sur, este, norte] en grados.
 */
export function rectanguloMapa(pais) {
  const [lat, lon] = pais.coordenadas;
  const lado = Math.sqrt(Math.max(pais.superficie || 1, 1)) / 111; // km → grados aproximados
  const d = Math.min(Math.max(lado * 0.9, 0.08), 35);
  const sur = Math.max(lat - d, -85), norte = Math.min(lat + d, 85);
  return [lon - d * 1.4, sur, lon + d * 1.4, norte].map(n => Number(n.toFixed(4)));
}
