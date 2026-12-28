// Copias de seguridad cifradas de la base de datos de Cerebrito.
//
//   npm run respaldo                      → crea respaldos/cerebrito-AAAA-MM-DD.sql.gz.enc
//   npm run respaldo:abrir -- <archivo>   → lo descifra a .sql y comprueba que se puede restaurar
//
// El archivo lleva TODA la base (palabras, cuentas, perfiles, avance, chats, suscripciones…)
// como SQL, comprimido y cifrado con AES-256-GCM. La llave sale de RESPALDO_CLAVE con scrypt.
// Sin esa clave el archivo no se puede leer, así que puede guardarse en un lugar público
// (como los "artifacts" de GitHub Actions de un repositorio público).
// Las sesiones y los enlaces de correo NO se copian: si un día se restaura, todos vuelven a entrar.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { createClient } from '@libsql/client';

const MAGIA = Buffer.from('CBR1');                // identifica el formato (versión 1)
const SCRYPT = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export const LARGO_MINIMO_CLAVE = 20;
const SIN_COPIAR = new Set(['sesiones', 'tokens_correo']);   // datos de un solo uso: no hace falta guardarlos
const FILAS_POR_TANDA = 500;

const comillas = nombre => `"${String(nombre).replace(/"/g, '""')}"`;

/** Un valor de SQLite escrito como SQL. */
function valorSql(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL';
  if (typeof v === 'bigint') return v.toString();
  if (typeof v === 'boolean') return v ? '1' : '0';
  if (v instanceof ArrayBuffer || ArrayBuffer.isView(v)) return `X'${Buffer.from(v.buffer ?? v, v.byteOffset ?? 0, v.byteLength).toString('hex')}'`;
  return `'${String(v).replace(/'/g, "''")}'`;
}

/**
 * Copia la base como texto SQL (CREATE + INSERT), lista para restaurar con
 * `turso db create … --from-dump archivo.sql` o con sqlite3.
 * Devuelve { sql, tablas: { nombre: filas } }.
 */
export async function volcarBase(cliente) {
  const esquema = (await cliente.execute(
    "SELECT type, name, tbl_name, sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '\\_%' ESCAPE '\\' AND name NOT LIKE 'libsql_%' ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'index' THEN 1 ELSE 2 END, name"
  )).rows;
  const partes = ['PRAGMA foreign_keys=OFF;', 'BEGIN TRANSACTION;'];
  const tablas = {};
  for (const t of esquema.filter(e => e.type === 'table')) {
    partes.push(`${t.sql};`);
    if (SIN_COPIAR.has(t.name)) { tablas[t.name] = 0; continue; }
    let n = 0;
    for (let desde = 0; ; desde += FILAS_POR_TANDA) {
      const r = await cliente.execute({ sql: `SELECT * FROM ${comillas(t.name)} ORDER BY rowid LIMIT ? OFFSET ?`, args: [FILAS_POR_TANDA, desde] });
      for (const fila of r.rows) {
        partes.push(`INSERT INTO ${comillas(t.name)} (${r.columns.map(comillas).join(', ')}) VALUES (${r.columns.map((_, i) => valorSql(fila[i])).join(', ')});`);
      }
      n += r.rows.length;
      if (r.rows.length < FILAS_POR_TANDA) break;
    }
    tablas[t.name] = n;
  }
  for (const e of esquema.filter(x => x.type !== 'table')) partes.push(`${e.sql};`);
  partes.push('COMMIT;');
  return { sql: `${partes.join('\n')}\n`, tablas };
}

function llaveDe(clave, sal) {
  if (typeof clave !== 'string' || clave.length < LARGO_MINIMO_CLAVE) {
    throw new Error(`RESPALDO_CLAVE debe tener al menos ${LARGO_MINIMO_CLAVE} caracteres.`);
  }
  return crypto.scryptSync(clave.normalize('NFKC'), sal, 32, SCRYPT);
}

// Un espacio o un salto de línea pegado sin querer (al crear el secreto de GitHub o al pegar
// la frase en la terminal) cambia por completo la llave. Por eso las copias se cifran con la
// frase "limpia" y, al abrir, también se prueban las variantes con esos caracteres invisibles.
const limpiar = clave => String(clave ?? '').trim();
const variantes = clave => [...new Set([limpiar(clave), String(clave ?? ''), `${limpiar(clave)}\n`, `${limpiar(clave)}\r\n`, ` ${limpiar(clave)}`, `${limpiar(clave)} `])];

/** Texto → comprimido y cifrado (CBR1 | sal 16 | iv 12 | etiqueta 16 | datos). */
export function cifrar(texto, clave) {
  clave = limpiar(clave);
  const sal = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', llaveDe(clave, sal), iv);
  c.setAAD(MAGIA);
  const datos = Buffer.concat([c.update(zlib.gzipSync(Buffer.from(texto, 'utf8'))), c.final()]);
  return Buffer.concat([MAGIA, sal, iv, c.getAuthTag(), datos]);
}

/** Lo contrario. Con una clave equivocada (o un archivo alterado) lanza un error claro. */
export function descifrar(archivo, clave) {
  if (!Buffer.isBuffer(archivo) || archivo.length < 48 || !archivo.subarray(0, 4).equals(MAGIA)) {
    throw new Error('Este archivo no es una copia de seguridad de Cerebrito.');
  }
  const sal = archivo.subarray(4, 20);
  const iv = archivo.subarray(20, 32);
  const etiqueta = archivo.subarray(32, 48);
  llaveDe(limpiar(clave), sal);                     // avisa si la clave es demasiado corta
  for (const intento of variantes(clave)) {
    if (intento.length < LARGO_MINIMO_CLAVE) continue;
    try {
      const d = crypto.createDecipheriv('aes-256-gcm', llaveDe(intento, sal), iv);
      d.setAAD(MAGIA);
      d.setAuthTag(etiqueta);
      return zlib.gunzipSync(Buffer.concat([d.update(archivo.subarray(48)), d.final()])).toString('utf8');
    } catch { /* probar la siguiente variante */ }
  }
  throw new Error(`No se pudo abrir: la clave no es correcta o el archivo está dañado. (La clave que recibí tiene ${limpiar(clave).length} caracteres sin contar espacios en los extremos.)`);
}

/** Cuenta las filas de cada tabla leyendo el texto del volcado (instantáneo, sin cargarlo). */
export function contarFilas(sql) {
  const conteo = {};
  for (const m of sql.matchAll(/^CREATE TABLE (?:IF NOT EXISTS )?"?([\w]+)"?/gm)) conteo[m[1]] = 0;
  for (const m of sql.matchAll(/^INSERT INTO "([^"]+)"/gm)) conteo[m[1]] = (conteo[m[1]] ?? 0) + 1;
  return conteo;
}

/** Carga un volcado en una base vacía (para comprobarlo) y cuenta las filas de cada tabla. */
export async function probarRestaurar(sql) {
  const prueba = createClient({ url: ':memory:' });
  try {
    await prueba.executeMultiple(sql);
    const tablas = (await prueba.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")).rows;
    const conteo = {};
    for (const { name } of tablas) conteo[name] = Number((await prueba.execute(`SELECT COUNT(*) AS n FROM ${comillas(name)}`)).rows[0].n);
    return conteo;
  } finally { prueba.close(); }
}

// ---------- Desde la terminal ----------
async function crearRespaldo() {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) throw new Error('Falta TURSO_DATABASE_URL.');
  const clave = limpiar(process.env.RESPALDO_CLAVE);
  llaveDe(clave, Buffer.alloc(16));                      // avisa antes de leer nada si la clave no sirve
  const cliente = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  try {
    const { sql, tablas } = await volcarBase(cliente);
    const conteo = await probarRestaurar(sql);           // nunca se guarda una copia que no se pueda restaurar
    for (const [t, n] of Object.entries(tablas)) {
      if (!SIN_COPIAR.has(t) && conteo[t] !== n) throw new Error(`La copia de «${t}» no coincide (${conteo[t]} de ${n}).`);
    }
    const carpeta = process.env.RESPALDO_CARPETA || 'respaldos';
    fs.mkdirSync(carpeta, { recursive: true });
    const nombre = path.join(carpeta, `cerebrito-${new Date().toISOString().slice(0, 10)}.sql.gz.enc`);
    fs.writeFileSync(nombre, cifrar(sql, clave));
    // Solo números en la salida: el registro de GitHub Actions es público
    const total = Object.values(tablas).reduce((a, b) => a + b, 0);
    console.log(`✅ Copia cifrada: ${nombre} (${Object.keys(tablas).length} tablas, ${total} filas, ${(fs.statSync(nombre).size / 1024).toFixed(0)} KB)`);
  } finally { cliente.close(); }
}

async function abrirRespaldo(archivo, { probar = false } = {}) {
  if (!archivo) throw new Error('Uso: npm run respaldo:abrir -- respaldos/cerebrito-AAAA-MM-DD.sql.gz.enc');
  console.log('🔑 Descifrando (tarda unos segundos)…');
  const sql = descifrar(fs.readFileSync(archivo), process.env.RESPALDO_CLAVE || '');
  const salida = archivo.replace(/\.gz\.enc$/, '').replace(/\.enc$/, '') + (archivo.endsWith('.sql.gz.enc') ? '' : '.sql');
  fs.writeFileSync(salida, sql);
  if (!sql.trimEnd().endsWith('COMMIT;')) throw new Error('La copia está incompleta (no termina en COMMIT).');
  // La prueba completa de restaurar ya se hace cada noche antes de guardar la copia;
  // aquí solo se cuenta (con --probar se carga entera, puede tardar varios minutos).
  if (probar) console.log('🧪 Cargando la copia en una base de prueba (puede tardar varios minutos)…');
  const conteo = probar ? await probarRestaurar(sql) : contarFilas(sql);
  console.log(`✅ Copia abierta${probar ? ' y restaurada de prueba' : ''}: ${salida}`);
  for (const [t, n] of Object.entries(conteo)) console.log(`   ${t}: ${n}`);
  console.log(`\nPara restaurarla en Turso (crea una base NUEVA; la actual no se toca):\n   turso db create cerebrito-restaurada --from-dump ${salida}`);
  console.log('⚠️  Ese .sql NO está cifrado: tiene datos de las cuentas. Bórralo cuando termines.');
}

const esPrincipal = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (esPrincipal) {
  const [orden, ...resto] = process.argv.slice(2);
  const archivo = resto.find(a => !a.startsWith('--'));
  (orden === 'abrir' ? abrirRespaldo(archivo, { probar: resto.includes('--probar') }) : crearRespaldo()).catch(err => {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  });
}
