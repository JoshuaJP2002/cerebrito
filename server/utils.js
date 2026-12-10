// Utilidades compartidas por el servidor

// Solo letras (con tildes y ñ), espacios, apóstrofo y guion. Máximo 40 caracteres.
export const PATRON_TERMINO = /^\p{L}[\p{L}\s'-]{0,39}$/u;

export function esTerminoValido(texto) {
  return typeof texto === 'string' && PATRON_TERMINO.test(texto.trim());
}

/**
 * Convierte un texto en "clave" de búsqueda: minúsculas, sin tildes, pero CONSERVANDO la ñ
 * (para que "año" y "ano" no se confundan).
 */
/**
 * Forma EXACTA de una palabra: minúsculas y CON tildes ("Papá " → "papá").
 * Sirve para distinguir palabras que solo cambian por la tilde (papa / papá).
 */
export function exacta(texto) {
  return String(texto).trim().toLowerCase().normalize('NFC').replace(/\s+/g, ' ');
}

export function normalizar(texto) {
  return String(texto)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/ñ/g, 'ñ')          // vuelve a unir la ñ
    .replace(/[̀-ͯ]/g, '')   // quita las demás tildes y diéresis
    .replace(/\s+/g, ' ');
}

// Distancia de edición: cuántos cambios hay entre dos palabras (sirve para "¿Quisiste decir?")
export function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}
