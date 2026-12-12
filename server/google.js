// Verifica el «ID token» que entrega el botón de Google (Google Identity Services).
// Se comprueba la firma con las llaves públicas de Google, quién lo emitió, para qué app es
// (GOOGLE_CLIENT_ID) y que no esté vencido. Sin librerías: solo el módulo crypto de Node.
import crypto from 'node:crypto';

const URL_LLAVES = 'https://www.googleapis.com/oauth2/v3/certs';
const EMISORES = new Set(['accounts.google.com', 'https://accounts.google.com']);

let cache = { llaves: null, hasta: 0 };

async function llavesDeGoogle() {
  if (cache.llaves && Date.now() < cache.hasta) return cache.llaves;
  const res = await fetch(URL_LLAVES, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`Google respondió ${res.status}`);
  const { keys } = await res.json();
  const edad = Number(/max-age=(\d+)/.exec(res.headers.get('cache-control') || '')?.[1]) || 3600;
  cache = { llaves: keys, hasta: Date.now() + edad * 1000 };
  return keys;
}

const decodificar = parte => JSON.parse(Buffer.from(parte, 'base64url').toString('utf8'));

/**
 * @param {string} credencial  el JWT que manda el botón de Google
 * @param {object} o
 * @param {string} o.clienteId  GOOGLE_CLIENT_ID de tu app
 * @param {() => Promise<object[]>} [o.obtenerLlaves]  para las pruebas
 * @returns {Promise<{ sub: string, email: string, nombre: string }>}  o lanza un error
 */
export async function verificarTokenGoogle(credencial, { clienteId, obtenerLlaves = llavesDeGoogle, ahora = Date.now() } = {}) {
  if (!clienteId) throw new Error('Google no está configurado');
  const partes = String(credencial || '').split('.');
  if (partes.length !== 3 || credencial.length > 4096) throw new Error('Token con formato inválido');

  const cabecera = decodificar(partes[0]);
  if (cabecera.alg !== 'RS256' || !cabecera.kid) throw new Error('Algoritmo no permitido');
  const jwk = (await obtenerLlaves()).find(k => k.kid === cabecera.kid);
  if (!jwk) throw new Error('Llave desconocida');

  const llave = crypto.createPublicKey({ key: jwk, format: 'jwk' });
  const valido = crypto.verify('RSA-SHA256', Buffer.from(`${partes[0]}.${partes[1]}`), llave, Buffer.from(partes[2], 'base64url'));
  if (!valido) throw new Error('Firma inválida');

  const datos = decodificar(partes[1]);
  const segundos = Math.floor(ahora / 1000);
  if (!EMISORES.has(datos.iss)) throw new Error('Emisor inválido');
  if (datos.aud !== clienteId) throw new Error('El token es para otra app');
  if (typeof datos.exp !== 'number' || datos.exp < segundos - 60) throw new Error('Token vencido');
  if (typeof datos.iat === 'number' && datos.iat > segundos + 300) throw new Error('Token del futuro');
  if (!datos.sub || !datos.email || datos.email_verified !== true) throw new Error('Correo de Google sin verificar');
  return { sub: String(datos.sub), email: String(datos.email).toLowerCase(), nombre: String(datos.given_name || datos.name || '') };
}
