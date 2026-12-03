// Población oficial de cada país desde la API pública del Banco Mundial (indicador SP.POP.TOTL).
// Se pide el dato más reciente disponible de cada país, con su año.

export const URL_BANCO_MUNDIAL =
  'https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=500';

/** Convierte la respuesta del Banco Mundial en un Map: código ISO3 → { poblacion, anio }. */
export function interpretarPoblacion(respuesta) {
  const filas = Array.isArray(respuesta) && Array.isArray(respuesta[1]) ? respuesta[1] : [];
  const resultado = new Map();
  for (const f of filas) {
    const codigo = f && f.countryiso3code;
    const valor = Number(f && f.value);
    if (/^[A-Z]{3}$/.test(codigo || '') && Number.isFinite(valor) && valor > 0) {
      resultado.set(codigo, { poblacion: Math.round(valor), anio: String(f.date) });
    }
  }
  return resultado;
}

export async function descargarPoblacion(fetchFn = globalThis.fetch) {
  const res = await fetchFn(URL_BANCO_MUNDIAL, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`Banco Mundial respondió ${res.status}`);
  return interpretarPoblacion(await res.json());
}
