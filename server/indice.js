// Índice en memoria de todas las palabras: permite sugerir mientras el usuario escribe
// y encontrar palabras parecidas cuando escribe algo mal ("girafa" → "jirafa").
// Se recarga cada cierto tiempo para incluir las palabras que agrega el llenador automático.
import { normalizar, levenshtein } from './utils.js';

const publico = e => ({ palabra: e.palabra, emoji: e.emoji, tipo: e.tipo });

// Cuántos errores se toleran según el largo de la palabra
export const tolerancia = largo => (largo <= 4 ? 1 : largo <= 8 ? 2 : 3);

export function crearIndice(db, { refrescarMs = 5 * 60_000 } = {}) {
  let entradas = [];
  let porClave = new Map();
  let temporizador = null;

  async function recargar() {
    const filas = await db.indice();
    entradas = filas.map(f => ({ clave: f.clave, palabra: f.palabra, emoji: f.emoji, tipo: f.tipo }));
    porClave = new Map(entradas.map(e => [e.clave, e]));
    return entradas.length;
  }

  function agregar(p) {
    const clave = normalizar(p.palabra);
    if (porClave.has(clave)) return;
    const e = { clave, palabra: p.palabra, emoji: p.emoji, tipo: p.tipo };
    entradas.push(e);
    porClave.set(clave, e);
  }

  /** Palabras parecidas a una palabra completa (para "¿Quizás quisiste buscar?"). */
  function parecidas(texto, max = 4) {
    const k = normalizar(texto);
    if (!k) return [];
    const lim = tolerancia(k.length);
    const encontradas = [];
    for (const e of entradas) {
      if (e.clave === k || Math.abs(e.clave.length - k.length) > lim) continue;
      const d = levenshtein(k, e.clave);
      if (d <= lim) encontradas.push({ e, d });
    }
    return encontradas
      .sort((a, b) => a.d - b.d || a.e.clave.length - b.e.clave.length)
      .slice(0, max)
      .map(x => publico(x.e));
  }

  /**
   * Sugerencias mientras se escribe: primero las que empiezan igual,
   * luego las parecidas (comparando también con el inicio de cada palabra).
   */
  function sugerir(texto, max = 6) {
    const k = normalizar(texto);
    if (!k) return [];

    const prefijo = entradas
      .filter(e => e.clave.startsWith(k))
      .sort((a, b) => a.clave.length - b.clave.length || a.clave.localeCompare(b.clave))
      .slice(0, max)
      .map(e => ({ ...publico(e), coincidencia: 'prefijo' }));

    if (prefijo.length >= max || k.length < 3) return prefijo;

    const ya = new Set(prefijo.map(p => normalizar(p.palabra)));
    const lim = tolerancia(k.length);
    const parecidasLista = [];
    for (const e of entradas) {
      if (ya.has(e.clave)) continue;
      const d = Math.min(levenshtein(k, e.clave), levenshtein(k, e.clave.slice(0, k.length)));
      if (d <= lim) parecidasLista.push({ e, d });
    }
    parecidasLista.sort((a, b) => a.d - b.d || a.e.clave.length - b.e.clave.length);

    return [
      ...prefijo,
      ...parecidasLista.slice(0, max - prefijo.length).map(x => ({ ...publico(x.e), coincidencia: 'parecida' }))
    ];
  }

  function buscar(texto) {
    const e = porClave.get(normalizar(texto));
    return e ? publico(e) : null;
  }

  function iniciarRecargaAutomatica() {
    if (temporizador || !refrescarMs) return;
    temporizador = setInterval(() => {
      recargar().catch(err => console.warn('[ÍNDICE] No se pudo recargar:', err.message));
    }, refrescarMs);
    temporizador.unref(); // no impide que el proceso termine
  }

  return { recargar, agregar, parecidas, sugerir, buscar, iniciarRecargaAutomatica, total: () => entradas.length };
}
