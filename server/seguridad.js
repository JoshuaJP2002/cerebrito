// Herramientas de seguridad para las cuentas (solo usa el módulo crypto de Node: sin dependencias extra)
import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt);

// scrypt es una función para guardar contraseñas: es lenta a propósito, así adivinarlas
// cuesta muchísimo aunque alguien robara la base de datos.
const PARAMS = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const LARGO = 64;

/** Convierte una contraseña en «scrypt$N$r$p$sal$hash». La contraseña real nunca se guarda. */
export async function hashearContrasena(contrasena) {
  const sal = crypto.randomBytes(16);
  const hash = await scrypt(String(contrasena).normalize('NFKC'), sal, LARGO, PARAMS);
  return ['scrypt', PARAMS.N, PARAMS.r, PARAMS.p, sal.toString('base64'), hash.toString('base64')].join('$');
}

/** Compara en tiempo constante (no revela cuántas letras coincidieron). */
export async function verificarContrasena(contrasena, guardado) {
  const partes = String(guardado || '').split('$');
  if (partes.length !== 6 || partes[0] !== 'scrypt') return false;
  const [, N, r, p, sal, hash] = partes;
  const esperado = Buffer.from(hash, 'base64');
  const calculado = await scrypt(String(contrasena).normalize('NFKC'), Buffer.from(sal, 'base64'), esperado.length,
    { N: Number(N), r: Number(r), p: Number(p), maxmem: PARAMS.maxmem });
  return crypto.timingSafeEqual(esperado, calculado);
}

// Hash de relleno: si el correo no existe se compara igual contra esto,
// así el tiempo de respuesta no delata qué correos tienen cuenta.
let relleno = null;
export async function hashDeRelleno() {
  relleno ??= await hashearContrasena(crypto.randomBytes(16).toString('hex'));
  return relleno;
}

/** Token de sesión: 32 bytes aleatorios. En la base de datos solo se guarda su huella (SHA-256). */
export const nuevoToken = () => crypto.randomBytes(32).toString('base64url');
export const huella = token => crypto.createHash('sha256').update(String(token)).digest('hex');

// ---------- Reglas para contraseñas (recomendaciones del NIST: largo > símbolos raros) ----------
const COMUNES = new Set([
  '123456789', '1234567890', '12345678910', 'qwertyuiop', 'contraseña', 'contrasena', 'password1', 'password123',
  'abcdefghij', 'aaaaaaaaaa', '1111111111', '0000000000', 'iloveyou12', 'teamo12345', 'cerebrito1', 'cerebrito123',
  'qwerty1234', 'asdfghjkl1', '1q2w3e4r5t', 'abc1234567', 'dominicana', 'republicadominicana', 'micontraseña'
]);

/** Devuelve un mensaje de error, o null si la contraseña sirve. */
export function problemaContrasena(contrasena, { email = '', nombre = '' } = {}) {
  const c = String(contrasena ?? '');
  if (c.length < 10) return 'La contraseña debe tener al menos 10 caracteres.';
  if (c.length > 200) return 'La contraseña es demasiado larga.';
  const baja = c.toLowerCase();
  if (COMUNES.has(baja) || /^(.)\1+$/.test(c) || /^(0123456789|9876543210)/.test(c)) return 'Esa contraseña es muy fácil de adivinar. Prueba con una frase.';
  const usuario = String(email).split('@')[0].toLowerCase();
  if (usuario.length >= 4 && baja.includes(usuario)) return 'La contraseña no debe contener tu correo.';
  if (String(nombre).trim().length >= 4 && baja.includes(String(nombre).trim().toLowerCase())) return 'La contraseña no debe contener tu nombre.';
  return null;
}

/** Correo en minúsculas y validado de forma sencilla, o null. */
export function limpiarEmail(email) {
  const e = String(email ?? '').trim().toLowerCase();
  if (e.length > 254 || !/^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[a-z]{2,}$/i.test(e)) return null;
  return e;
}

/** Texto corto sin caracteres de control (nombres de personas y perfiles). */
export function limpiarTexto(texto, max) {
  return String(texto ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
}
