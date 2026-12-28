// Códigos de 6 números de las apps de autenticación (2FAS, Google Authenticator, Microsoft…).
// Es el estándar TOTP (RFC 6238): HMAC-SHA1 del "contador" = segundos desde 1970 / 30.
// Sin librerías: solo el módulo crypto de Node.
import crypto from 'node:crypto';

const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';   // base32, como lo muestran las apps
const PERIODO_S = 30;

/** Texto base32 (con o sin espacios/guiones) → bytes, o null si no es válido. */
export function base32Decodificar(texto) {
  const limpio = String(texto ?? '').toUpperCase().replace(/[\s=-]/g, '');
  if (!limpio || !/^[A-Z2-7]+$/.test(limpio)) return null;
  let bits = 0;
  let valor = 0;
  const bytes = [];
  for (const c of limpio) {
    valor = ((valor << 5) | ALFABETO.indexOf(c)) & 0xfff;
    bits += 5;
    if (bits >= 8) { bytes.push((valor >>> (bits - 8)) & 0xff); bits -= 8; }
  }
  return Buffer.from(bytes);
}

export function base32Codificar(bytes) {
  let bits = 0;
  let valor = 0;
  let texto = '';
  for (const b of bytes) {
    valor = ((valor << 8) | b) & 0xffff;
    bits += 8;
    while (bits >= 5) { texto += ALFABETO[(valor >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) texto += ALFABETO[(valor << (5 - bits)) & 31];
  return texto;
}

/** ¿Sirve como secreto? (al menos 80 bits, como pide el estándar; lo normal son 160) */
export const secretoValido = s => (base32Decodificar(s)?.length ?? 0) >= 10;

/** Clave secreta nueva (160 bits) para configurar una app de autenticación. */
export const nuevoSecreto = () => base32Codificar(crypto.randomBytes(20));

/** El código de 6 números para un contador dado. */
export function codigoTotp(secreto, contador) {
  const llave = base32Decodificar(secreto);
  if (!llave) throw new Error('Secreto TOTP inválido');
  const mensaje = Buffer.alloc(8);
  mensaje.writeBigUInt64BE(BigInt(contador));
  const h = crypto.createHmac('sha1', llave).update(mensaje).digest();
  const i = h[h.length - 1] & 0x0f;
  const n = ((h[i] & 0x7f) << 24) | (h[i + 1] << 16) | (h[i + 2] << 8) | h[i + 3];
  return String(n % 1_000_000).padStart(6, '0');
}

export const contadorDe = (ahora = Date.now()) => Math.floor(ahora / 1000 / PERIODO_S);

/**
 * Comprueba un código. Acepta el de ahora y el de 30 s antes o después (por si el reloj
 * del teléfono va un poco desfasado), pero NUNCA uno igual o anterior a `ultimo`:
 * así un código ya usado no se puede volver a usar.
 * Devuelve el contador del código aceptado (guárdalo como `ultimo`) o null.
 */
export function verificarTotp(secreto, codigo, { ahora = Date.now(), ultimo = -1, ventana = 1 } = {}) {
  const c = String(codigo ?? '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(c) || !secretoValido(secreto)) return null;
  const actual = contadorDe(ahora);
  for (let d = -ventana; d <= ventana; d++) {
    const n = actual + d;
    if (n <= ultimo) continue;
    if (crypto.timingSafeEqual(Buffer.from(codigoTotp(secreto, n)), Buffer.from(c))) return n;
  }
  return null;
}

/** Enlace otpauth:// (el que va dentro del QR) para agregar la cuenta a una app. */
export function uriTotp(secreto, { cuenta = 'admin', emisor = 'Cerebrito' } = {}) {
  const etiqueta = `${encodeURIComponent(emisor)}:${encodeURIComponent(cuenta)}`;
  return `otpauth://totp/${etiqueta}?secret=${secreto}&issuer=${encodeURIComponent(emisor)}&algorithm=SHA1&digits=6&period=${PERIODO_S}`;
}
