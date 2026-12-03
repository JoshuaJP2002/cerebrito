// Llenador automático: genera con IA las palabras de una lista que aún no están en la base de datos.
import fs from 'node:fs';
import { normalizar, esTerminoValido } from './utils.js';
import { ErrorIA } from './ia.js';

/** Lee un archivo de palabras (una por línea, # = comentario) y quita repetidas e inválidas. */
export function leerListaDePalabras(ruta) {
  const vistas = new Set();
  const palabras = [];
  for (const linea of fs.readFileSync(ruta, 'utf8').split(/\r?\n/)) {
    const palabra = linea.trim();
    if (!palabra || palabra.startsWith('#') || !esTerminoValido(palabra)) continue;
    const clave = normalizar(palabra);
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    palabras.push(palabra);
  }
  return palabras;
}

const esperar = ms => new Promise(r => setTimeout(r, ms));

/**
 * Genera hasta `limite` palabras nuevas.
 * Se detiene antes si hay varios errores seguidos (ej. sin saldo en la API).
 */
export async function poblar({
  db,
  diccionario,
  palabras,
  limite = 50,
  concurrencia = 1,
  pausaMs = 1500,
  maxErroresSeguidos = 3,
  log = console.log
}) {
  const conocidas = await db.clavesConocidas();
  const pendientes = palabras.filter(p => !conocidas.has(normalizar(p)));
  const lote = pendientes.slice(0, limite);

  const r = { revisadas: palabras.length, pendientes: pendientes.length, nuevas: 0, yaExistian: 0, noExisten: 0, errores: 0, detenido: false };
  log(`📋 ${palabras.length} palabras en la lista · ${pendientes.length} pendientes · se generarán hasta ${lote.length}` +
    (concurrencia > 1 ? ` (${concurrencia} a la vez)` : ''));

  const cola = [...lote];
  let erroresSeguidos = 0;
  let hechas = 0;
  let parar = false;

  async function procesar(palabra) {
    try {
      // forzar: la lista ya está escrita bien, así que no se debe frenar por palabras parecidas (pato/gato)
      const res = await diccionario.obtener(palabra, { forzar: true });
      erroresSeguidos = 0;
      hechas++;
      const n = `[${hechas}/${lote.length}]`;
      if (res.estado === 'ok' && res.nueva) { r.nuevas++; log(`  ✅ ${palabra}${res.palabra.palabra !== palabra ? ` → ${res.palabra.palabra}` : ''}  ${n}`); }
      else if (res.estado === 'ok') { r.yaExistian++; log(`  ↪️  ${palabra} (ya existía como ${res.palabra.palabra})  ${n}`); }
      else if (res.estado === 'no-existe') { r.noExisten++; log(`  🤔 ${palabra}: la IA dice que no es una palabra del español  ${n}`); }
      else if (res.estado === 'limite') { log('  ⏸️  Se alcanzó el límite diario.'); parar = true; }
      else { r.errores++; log(`  ⚠️  ${palabra}: ${res.estado}  ${n}`); }
    } catch (err) {
      r.errores++;
      log(`  ❌ ${palabra}: ${err.message}`);
      // Solo los errores de la API (clave, saldo, conexión) cuentan para detener todo;
      // una respuesta mal formada de una palabra no es motivo para parar
      if (err instanceof ErrorIA) erroresSeguidos++;
      else return;
      if (erroresSeguidos >= maxErroresSeguidos && !r.detenido) {
        r.detenido = true;
        parar = true;
        log(`🛑 ${maxErroresSeguidos} errores seguidos: me detengo para no gastar de más. Revisa tu clave o tu saldo.`);
      }
    }
  }

  // Varios "trabajadores" toman palabras de la misma cola
  await Promise.all(Array.from({ length: Math.max(1, concurrencia) }, async () => {
    while (cola.length && !parar) {
      await procesar(cola.shift());
      if (pausaMs && cola.length && !parar) await esperar(pausaMs);
    }
  }));

  log(`\n📊 Resumen: ${r.nuevas} nuevas · ${r.yaExistian} ya existían · ${r.noExisten} no existen · ${r.errores} errores`);
  log(`   Quedan ${Math.max(0, r.pendientes - r.nuevas - r.yaExistian - r.noExisten)} palabras pendientes en la lista.`);
  return r;
}
