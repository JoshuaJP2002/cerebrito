// Lógica principal: buscar en la base de datos y, si no está, generar con IA y guardar.
import { normalizar, levenshtein } from './utils.js';
import { validarEntrada } from './validacion.js';

export function crearDiccionario({ db, generar = null, maxDiarias = 300, ahora = () => new Date() }) {
  const enCurso = new Map();   // evita generar la misma palabra dos veces al mismo tiempo
  let dia = '';
  let usadas = 0;
  const hoy = () => ahora().toISOString().slice(0, 10);

  async function similares(clave, max = 4) {
    const limite = Math.max(2, Math.floor(clave.length / 3));
    return (await db.sugerencias(clave.slice(0, 2), 80))
      .map(c => ({ c, d: levenshtein(clave, normalizar(c.palabra)) }))
      .filter(x => x.d > 0 && x.d <= limite)
      .sort((a, b) => a.d - b.d)
      .slice(0, max)
      .map(x => x.c);
  }

  async function generarYGuardar(termino, clave) {
    if (dia !== hoy()) { dia = hoy(); usadas = 0; }
    if (usadas >= maxDiarias) return { estado: 'limite' };
    usadas++;

    const crudo = await generar(termino);
    const entrada = validarEntrada(crudo);
    if (!entrada) {
      await db.marcarNoEncontrada(clave);
      return { estado: 'no-existe', sugerencias: await similares(clave) };
    }
    const palabra = await db.guardar(entrada, 'ia', clave);
    return { estado: 'ok', palabra, nueva: true };
  }

  async function obtener(termino) {
    const clave = normalizar(termino);

    const guardada = await db.buscar(clave);
    if (guardada) {
      // El contador de consultas no debe frenar la respuesta: se actualiza en segundo plano
      db.sumarConsulta(guardada.id).catch(err => console.warn('[BD] No se pudo sumar la consulta:', err.message));
      return { estado: 'ok', palabra: guardada, nueva: false };
    }
    if (await db.esNoEncontrada(clave)) return { estado: 'no-existe', sugerencias: await similares(clave) };
    if (!generar) return { estado: 'sin-ia', sugerencias: await similares(clave) };

    if (!enCurso.has(clave)) {
      enCurso.set(clave, generarYGuardar(termino, clave).finally(() => enCurso.delete(clave)));
    }
    return enCurso.get(clave);
  }

  return {
    obtener,
    tieneIA: Boolean(generar),
    usadasHoy: () => (dia === hoy() ? usadas : 0)
  };
}
