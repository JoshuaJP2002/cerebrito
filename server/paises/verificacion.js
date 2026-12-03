// Valida el contenido que escribe la IA sobre un país y lo compara con el texto de Wikipedia.
// Regla principal: cada número (años, cifras) que aparezca en el contenido debe existir en la fuente.
import { normalizar } from '../utils.js';

export class ErrorContenido extends Error {}

const LIMITES = {
  simple: 600,
  adulto: 1400,
  item: 260,
  fecha: 40
};

/** Une separadores de miles para comparar cifras: "11 520 487" / "11.520.487" → "11520487". */
function unirMiles(texto) {
  return String(texto).replace(/(\d)[\s  .,'’](?=\d{3}(?!\d))/g, '$1');
}

/** Todos los números de 2 o más cifras de un texto. */
export function numerosDe(texto) {
  return (unirMiles(texto).match(/\d{2,}/g) || []);
}

/** Crea un verificador a partir del texto fuente. */
export function crearVerificador(fuente) {
  const conocidos = new Set(numerosDe(fuente));
  const fuenteNormal = normalizar(fuente);
  return {
    /** Números del texto que NO aparecen en la fuente. */
    numerosInventados: texto => numerosDe(texto).filter(n => !conocidos.has(n)),
    /** ¿El texto aparece tal cual (sin tildes ni mayúsculas) en la fuente? */
    aparece: texto => Boolean(texto) && fuenteNormal.includes(normalizar(texto))
  };
}

function texto(valor, max, campo) {
  if (typeof valor !== 'string' || !valor.trim()) throw new ErrorContenido(`Falta el campo ${campo}`);
  const limpio = valor.trim();
  if (limpio.length > max) throw new ErrorContenido(`Campo demasiado largo: ${campo}`);
  return limpio;
}

const lista = (valor, max) => (Array.isArray(valor) ? valor : []).slice(0, max);

function bloque(obj, campo, maxAdulto = LIMITES.adulto) {
  if (!obj || typeof obj !== 'object') throw new ErrorContenido(`Falta la sección ${campo}`);
  return {
    simple: texto(obj.simple, LIMITES.simple, `${campo}.simple`),
    adulto: texto(obj.adulto, maxAdulto, `${campo}.adulto`)
  };
}

/**
 * Valida la forma del contenido y verifica sus cifras contra la fuente.
 * - Párrafos con cifras inventadas → error (se vuelve a generar).
 * - Elementos de listas con cifras inventadas → se eliminan.
 * Devuelve { contenido, avisos }.
 */
export function validarContenidoPais(obj, fuente) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new ErrorContenido('La respuesta no es un objeto');
  const v = crearVerificador(fuente);
  const avisos = [];

  const contenido = {
    capital: typeof obj.capital === 'string' ? obj.capital.trim().slice(0, 80) : '',
    resumen: bloque(obj.resumen, 'resumen', 900),
    geografia: {
      ...bloque(obj.geografia, 'geografia'),
      destacados: lista(obj.geografia?.destacados, 6)
        .filter(d => d && typeof d.nombre === 'string' && typeof d.dato === 'string')
        .map(d => ({
          nombre: d.nombre.trim().slice(0, 80),
          tipo: typeof d.tipo === 'string' ? d.tipo.trim().slice(0, 30) : '',
          dato: d.dato.trim().slice(0, LIMITES.item)
        }))
    },
    historia: {
      ...bloque(obj.historia, 'historia'),
      lineaTiempo: lista(obj.historia?.lineaTiempo, 10)
        .filter(e => e && typeof e.fecha === 'string' && typeof e.evento === 'string')
        .map(e => ({ fecha: e.fecha.trim().slice(0, LIMITES.fecha), evento: e.evento.trim().slice(0, LIMITES.item) }))
    },
    cultura: {
      ...bloque(obj.cultura, 'cultura'),
      comidas: lista(obj.cultura?.comidas, 5).filter(c => typeof c === 'string' && c.trim()).map(c => c.trim().slice(0, 80)),
      tradiciones: lista(obj.cultura?.tradiciones, 5).filter(c => typeof c === 'string' && c.trim()).map(c => c.trim().slice(0, 120))
    },
    curiosidades: lista(obj.curiosidades, 5).filter(c => typeof c === 'string' && c.trim()).map(c => c.trim().slice(0, LIMITES.item))
  };

  // 1. Párrafos: si inventan una cifra, se rechaza todo
  const inventadas = [];
  for (const seccion of ['resumen', 'geografia', 'historia', 'cultura']) {
    for (const nivel of ['simple', 'adulto']) {
      const malas = v.numerosInventados(contenido[seccion][nivel]);
      if (malas.length) inventadas.push(`${seccion}.${nivel}: ${malas.join(', ')}`);
    }
  }
  if (inventadas.length) throw new ErrorContenido(`Cifras que no están en la fuente → ${inventadas.join(' | ')}`);

  // 2. Listas: se quitan los elementos con cifras inventadas
  const filtrar = (arr, aTexto, nombre) => arr.filter(item => {
    const malas = v.numerosInventados(aTexto(item));
    if (malas.length) avisos.push(`Se quitó un elemento de ${nombre} (cifra no verificada: ${malas.join(', ')})`);
    return !malas.length;
  });
  contenido.historia.lineaTiempo = filtrar(contenido.historia.lineaTiempo, e => `${e.fecha} ${e.evento}`, 'la línea de tiempo');
  contenido.geografia.destacados = filtrar(contenido.geografia.destacados, d => `${d.nombre} ${d.dato}`, 'geografía');
  contenido.curiosidades = filtrar(contenido.curiosidades, c => c, 'curiosidades');

  // 3. Mínimos para que la página quede completa
  if (contenido.historia.lineaTiempo.length < 3) throw new ErrorContenido('La línea de tiempo quedó con menos de 3 eventos verificados');
  if (contenido.curiosidades.length < 2) throw new ErrorContenido('Quedaron menos de 2 curiosidades verificadas');

  // 4. La capital debe aparecer en la fuente
  if (contenido.capital && !v.aparece(contenido.capital)) {
    avisos.push(`La capital "${contenido.capital}" no aparece en el artículo; se usará la del registro oficial`);
    contenido.capital = '';
  }

  return { contenido, avisos };
}
