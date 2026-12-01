// Carga las 30 palabras escritas a mano (public/js/data.js) en la base de datos vacía.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const RUTA_DATOS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'js', 'data.js');

export function leerPalabrasIniciales(ruta = RUTA_DATOS) {
  const codigo = fs.readFileSync(ruta, 'utf8');
  const contexto = { window: {} };
  vm.runInNewContext(codigo, contexto, { timeout: 1000 });
  return contexto.window.PALABRAS ?? [];
}

export function cargarSemilla(db, palabras = leerPalabrasIniciales()) {
  for (const p of palabras) db.guardar({ ...p, aptaNinos: true }, 'manual');
  return palabras.length;
}
