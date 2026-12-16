// Lógica principal: buscar en la base de datos y, si no está, generar con IA y guardar.
//
// Flujo de una búsqueda:
//   1. ¿Está guardada (o es un alias)?                 → la devuelve
//   2. ¿La IA ya dijo antes que no existe?             → "no-existe" + sugerencias
//   3. ¿Se parece mucho a una palabra guardada?        → "quizas" (sin gastar en IA)
//      (se salta si el usuario pidió "buscar de todos modos")
//   4. Se genera con IA, se valida y se guarda
import { exacta, normalizar, levenshtein } from './utils.js';
import { validarEntrada, sugerenciasDeIA } from './validacion.js';

const unirSinRepetir = (...listas) => {
  const vistas = new Set();
  return listas.flat().filter(p => {
    const k = normalizar(p.palabra);
    return !vistas.has(k) && vistas.add(k);
  });
};

export function crearDiccionario({ db, generar = null, indice = null, maxDiarias = 300, ahora = () => new Date(), validar = validarEntrada }) {
  const enCurso = new Map();   // evita generar la misma palabra dos veces al mismo tiempo
  let dia = '';
  let usadas = 0;
  const hoy = () => ahora().toISOString().slice(0, 10);

  async function similares(clave, max = 4) {
    if (indice) return indice.parecidas(clave, max);
    // Sin índice (ej. scripts): búsqueda más simple en la base de datos
    const limite = Math.max(2, Math.floor(clave.length / 3));
    return (await db.sugerencias(clave.slice(0, 2), 80))
      .map(c => ({ c, d: levenshtein(clave, normalizar(c.palabra)) }))
      .filter(x => x.d > 0 && x.d <= limite)
      .sort((a, b) => a.d - b.d)
      .slice(0, max)
      .map(x => x.c);
  }

  // Las sugerencias de la IA se muestran con el emoji real si la palabra ya está guardada
  const aSugerencia = palabra => (indice && indice.buscar(palabra)) || { palabra, emoji: '🔎', tipo: '' };

  async function generarYGuardar(termino, clave, claveNoEncontrada = clave) {
    if (dia !== hoy()) { dia = hoy(); usadas = 0; }
    if (usadas >= maxDiarias) return { estado: 'limite' };
    usadas++;

    const crudo = await generar(termino);
    const entrada = validar(crudo);
    if (!entrada) {
      const sugerencias = unirSinRepetir(await similares(clave), sugerenciasDeIA(crudo).map(aSugerencia)).slice(0, 5);
      await db.marcarNoEncontrada(claveNoEncontrada, sugerencias);
      return { estado: 'no-existe', sugerencias };
    }
    const palabra = await db.guardar(entrada, 'ia', clave);
    if (indice) indice.agregar(palabra);
    return { estado: 'ok', palabra, nueva: true, variantes: await db.variantes(palabra.palabra, palabra.id) };
  }

  // Posibles singulares de un plural: perros → perro, flores → flor, lápices → lápiz, butterflies → butterfly
  function singulares(clave) {
    const c = [];
    if (clave.length > 4 && clave.endsWith('ies')) c.push(clave.slice(0, -3) + 'y');   // inglés: butterflies → butterfly
    if (clave.length > 3 && clave.endsWith('ces')) c.push(clave.slice(0, -3) + 'z');
    if (clave.length > 3 && clave.endsWith('es')) c.push(clave.slice(0, -2));
    if (clave.length > 2 && clave.endsWith('s')) c.push(clave.slice(0, -1));
    return c;
  }

  // Respuesta "ok" con las otras palabras que solo cambian por la tilde (papa ↔ papá)
  // aviso: { tipo: 'sin-tilde' | 'no-existe-sin-tilde', escrita } cuando se mostró otra palabra por la tilde
  async function responder(palabra, aviso = null) {
    // El contador de consultas no debe frenar la respuesta: se actualiza en segundo plano
    db.sumarConsulta(palabra.id).catch(err => console.warn('[BD] No se pudo sumar la consulta:', err.message));
    return { estado: 'ok', palabra, nueva: false, variantes: await db.variantes(palabra.palabra, palabra.id), aviso };
  }

  async function obtener(termino, { forzar = false } = {}) {
    const clave = normalizar(termino);          // sin tildes: "papa"
    const escrita = exacta(termino);            // como la escribió: "papá"
    const conTildes = escrita !== clave;        // ¿escribió alguna tilde a propósito?

    // 1) La palabra exacta (o un alias como un plural ya conocido)
    const guardada = await db.buscar(termino);
    if (guardada) return responder(guardada);

    // 2) Misma palabra con otras tildes. Si escribió SIN tildes, es un descuido: "arbol" → "árbol".
    //    Si escribió una tilde a propósito ("papá") y solo existe "papa", se busca la suya (más abajo).
    const variantes = await db.variantes(termino);
    if (variantes.length && !conTildes) {
      // ¿Ya sabemos que la forma sin tilde no existe? ("arbol") → solo se corrige
      if (await db.noEncontrada(clave)) return responder(variantes[0], { tipo: 'no-existe-sin-tilde', escrita: termino });
      // Primera vez: se muestra la de tilde y se ofrece buscar la otra ("papa" de comer) sin gastar IA todavía
      if (!forzar || !generar) return responder(variantes[0], generar ? { tipo: 'sin-tilde', escrita: termino } : null);
      // La persona pidió buscarla tal cual: la IA decide si existe
      if (!enCurso.has(clave)) enCurso.set(clave, generarYGuardar(termino, clave, clave).finally(() => enCurso.delete(clave)));
      const r = await enCurso.get(clave);
      return r.estado === 'no-existe' ? responder(variantes[0], { tipo: 'no-existe-sin-tilde', escrita: termino }) : r;
    }

    // Plurales de palabras guardadas: se responde directo y se recuerda como alias (sin gastar en IA)
    for (const singular of singulares(clave)) {
      const encontrada = await db.buscar(singular) || (await db.variantes(singular))[0];
      if (encontrada) {
        await db.guardarAlias([[clave, encontrada.palabra]]);
        return { estado: 'ok', palabra: encontrada, nueva: false };
      }
    }

    // Las palabras con tilde se recuerdan aparte: que "papá" no exista no dice nada de "papa"
    const claveNE = conTildes ? escrita : clave;
    const noExiste = await db.noEncontrada(claveNE);
    if (noExiste) {
      if (variantes.length) return responder(variantes[0]);
      return { estado: 'no-existe', sugerencias: unirSinRepetir(noExiste.sugerencias, await similares(clave)).slice(0, 5) };
    }

    // "¿Quizás?" solo si no hay una variante con tildes (en ese caso la persona escribió la tilde a propósito)
    if (!forzar && !variantes.length) {
      const cerca = await similares(clave);
      if (cerca.length) return { estado: 'quizas', sugerencias: cerca };
    }

    if (!generar) {
      if (variantes.length) return responder(variantes[0]);
      return { estado: 'sin-ia', sugerencias: await similares(clave) };
    }

    if (!enCurso.has(claveNE)) {
      enCurso.set(claveNE, generarYGuardar(termino, clave, claveNE).finally(() => enCurso.delete(claveNE)));
    }
    return enCurso.get(claveNE);
  }

  return {
    obtener,
    tieneIA: Boolean(generar),
    usadasHoy: () => (dia === hoy() ? usadas : 0)
  };
}
