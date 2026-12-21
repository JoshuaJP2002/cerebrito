// Valida y limpia lo que devuelve la IA antes de guardarlo.
// Regla de oro: nunca confiar en datos externos sin revisarlos.
import { esTerminoValido } from './utils.js';

// Solo se genera la traducción que muestra la página (ahorra créditos de IA). Las palabras guardadas
// antes pueden tener más idiomas: no se borran, simplemente no se usan.
export const IDIOMAS = ['en'];
export const MENSAJE_SOLO_ADULTOS =
  'Esta palabra es para personas adultas. Si tienes dudas, pregúntale a un adulto de confianza.';

// Lo que cambia en el diccionario de inglés: traduce al español (no al inglés) y avisa en inglés
export const IDIOMAS_EN = ['es'];
export const MENSAJE_SOLO_ADULTOS_EN = 'This word is for adults. If you have questions, ask an adult you trust.';
export const OPCIONES_EN = { idiomas: IDIOMAS_EN, mensajeAdultos: MENSAJE_SOLO_ADULTOS_EN };

export class ErrorValidacion extends Error {}

function texto(valor, max, campo, { opcional = false } = {}) {
  if (opcional && (valor === undefined || valor === null || valor === '')) return '';
  if (typeof valor !== 'string' || !valor.trim()) throw new ErrorValidacion(`Campo inválido: ${campo}`);
  const limpio = valor.trim();
  if (limpio.length > max) throw new ErrorValidacion(`Campo demasiado largo: ${campo}`);
  return limpio;
}

/** Extrae el primer objeto JSON de un texto (por si la IA agrega algo alrededor). */
export function extraerJSON(contenido) {
  const inicio = contenido.indexOf('{');
  const fin = contenido.lastIndexOf('}');
  if (inicio === -1 || fin < inicio) throw new ErrorValidacion('La IA no devolvió JSON');
  try {
    return JSON.parse(contenido.slice(inicio, fin + 1));
  } catch {
    throw new ErrorValidacion('La IA devolvió un JSON inválido');
  }
}

/** Palabras que la IA sugiere cuando el término no existe (máximo 3, todas validadas). */
export function sugerenciasDeIA(obj) {
  if (!obj || obj.existe !== false || !Array.isArray(obj.quizas)) return [];
  const vistas = new Set();
  return obj.quizas
    .filter(p => typeof p === 'string' && esTerminoValido(p.trim()))
    .map(p => p.trim().toLowerCase())
    .filter(p => !vistas.has(p) && vistas.add(p))
    .slice(0, 3);
}

/**
 * Devuelve la entrada limpia, o null si la IA dijo que la palabra no existe.
 * Lanza ErrorValidacion si la respuesta está mal formada.
 */
export function validarEntrada(obj, { idiomas = IDIOMAS, mensajeAdultos = MENSAJE_SOLO_ADULTOS } = {}) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new ErrorValidacion('La respuesta no es un objeto');
  if (obj.existe === false) return null;
  if (obj.existe !== true) throw new ErrorValidacion('Falta el campo "existe"');

  const palabra = texto(obj.palabra, 40, 'palabra').toLowerCase();
  if (!esTerminoValido(palabra)) throw new ErrorValidacion('La palabra tiene caracteres no permitidos');
  if (typeof obj.apta_ninos !== 'boolean') throw new ErrorValidacion('Campo inválido: apta_ninos');
  const aptaNinos = obj.apta_ninos;

  const trad = obj.traducciones;
  if (!trad || typeof trad !== 'object') throw new ErrorValidacion('Faltan las traducciones');
  const traducciones = Object.fromEntries(idiomas.map(c => [c, texto(trad[c], 80, `traducciones.${c}`)]));

  const sinonimos = Array.isArray(obj.sinonimos)
    ? obj.sinonimos.filter(s => typeof s === 'string' && s.trim() && s.length <= 40).map(s => s.trim()).slice(0, 4)
    : [];

  return {
    palabra,
    emoji: texto(obj.emoji, 16, 'emoji', { opcional: true }) || '📘',
    tipo: texto(obj.tipo, 40, 'tipo'),
    silabas: texto(obj.silabas, 80, 'silabas'),
    aptaNinos,
    simple: aptaNinos ? texto(obj.simple, 400, 'simple') : mensajeAdultos,
    ejemploSimple: aptaNinos ? texto(obj.ejemploSimple, 300, 'ejemploSimple') : '',
    adulto: texto(obj.adulto, 800, 'adulto'),
    ejemploAdulto: texto(obj.ejemploAdulto, 300, 'ejemploAdulto'),
    sinonimos,
    traducciones
  };
}
