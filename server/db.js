// Base de datos con libSQL (compatible con SQLite):
// - En tu computadora usa un archivo local (file:cerebrito.db).
// - En producción usa Turso (libsql://...), que guarda los datos de forma permanente.
import { createClient } from '@libsql/client';
import { normalizar } from './utils.js';

const ESQUEMA = `
  CREATE TABLE IF NOT EXISTS palabras (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    clave          TEXT    NOT NULL UNIQUE,      -- palabra normalizada (sin tildes) para buscar
    palabra        TEXT    NOT NULL,
    emoji          TEXT    NOT NULL,
    tipo           TEXT    NOT NULL,
    silabas        TEXT    NOT NULL,
    apta_ninos     INTEGER NOT NULL DEFAULT 1,
    simple         TEXT    NOT NULL,
    ejemplo_simple TEXT    NOT NULL,
    adulto         TEXT    NOT NULL,
    ejemplo_adulto TEXT    NOT NULL,
    sinonimos      TEXT    NOT NULL,             -- JSON
    traducciones   TEXT    NOT NULL,             -- JSON
    origen         TEXT    NOT NULL,             -- 'manual' o 'ia'
    consultas      INTEGER NOT NULL DEFAULT 0,
    creada         TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  -- Formas que llevan a otra palabra: "perros" → "perro", "corriendo" → "correr"
  CREATE TABLE IF NOT EXISTS alias (
    termino    TEXT PRIMARY KEY,
    palabra_id INTEGER NOT NULL REFERENCES palabras(id) ON DELETE CASCADE
  );

  -- Términos que la IA dijo que no existen (evita pagar dos veces por lo mismo)
  CREATE TABLE IF NOT EXISTS no_encontradas (
    termino TEXT PRIMARY KEY,
    fecha   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- Textos de cada país (generados a partir de Wikipedia) y su población oficial
  CREATE TABLE IF NOT EXISTS paises (
    codigo          TEXT PRIMARY KEY,               -- ISO 3166 alfa-3, ej. DOM
    contenido       TEXT,                           -- JSON con resumen, geografía, historia, cultura...
    poblacion       INTEGER,                        -- Banco Mundial
    poblacion_anio  TEXT,
    wiki_titulo     TEXT,
    wiki_url        TEXT,
    wiki_revision   TEXT,
    wiki_fecha      TEXT,
    modelo          TEXT,
    avisos          TEXT,                           -- JSON: elementos quitados por la verificación
    generado        TEXT
  );
`;

const COLUMNAS = ['id', 'palabra', 'emoji', 'tipo', 'silabas', 'apta_ninos', 'simple', 'ejemplo_simple',
  'adulto', 'ejemplo_adulto', 'sinonimos', 'traducciones', 'origen'];
const SELECT_P = `SELECT ${COLUMNAS.map(c => 'p.' + c).join(', ')} FROM palabras p`;

function aObjeto(f) {
  if (!f) return null;
  return {
    id: Number(f.id),
    palabra: f.palabra,
    emoji: f.emoji,
    tipo: f.tipo,
    silabas: f.silabas,
    aptaNinos: Number(f.apta_ninos) === 1,
    simple: f.simple,
    ejemploSimple: f.ejemplo_simple,
    adulto: f.adulto,
    ejemploAdulto: f.ejemplo_adulto,
    sinonimos: JSON.parse(f.sinonimos),
    traducciones: JSON.parse(f.traducciones),
    origen: f.origen
  };
}

const aMini = f => ({ palabra: f.palabra, emoji: f.emoji, tipo: f.tipo, simple: f.simple, adulto: f.adulto });

function sentenciaInsertar(e, origen) {
  return {
    sql: `INSERT INTO palabras (clave, palabra, emoji, tipo, silabas, apta_ninos, simple, ejemplo_simple,
            adulto, ejemplo_adulto, sinonimos, traducciones, origen)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(clave) DO NOTHING`,
    args: [normalizar(e.palabra), e.palabra, e.emoji, e.tipo, e.silabas, e.aptaNinos === false ? 0 : 1,
      e.simple, e.ejemploSimple ?? '', e.adulto, e.ejemploAdulto ?? '',
      JSON.stringify(e.sinonimos ?? []), JSON.stringify(e.traducciones), e.origen ?? origen]
  };
}

/**
 * Abre la base de datos y crea las tablas si no existen.
 * @param {{ url?: string, authToken?: string }} opciones
 */
export async function abrirBaseDeDatos({ url = 'file:cerebrito.db', authToken } = {}) {
  const db = createClient({ url, authToken });
  await db.executeMultiple(ESQUEMA);

  // Migraciones: columnas agregadas después de la primera versión (si ya existen, no pasa nada)
  for (const sql of ["ALTER TABLE no_encontradas ADD COLUMN sugerencias TEXT NOT NULL DEFAULT '[]'"]) {
    try { await db.execute(sql); } catch { /* la columna ya existe */ }
  }

  const uno = async (sql, args = []) => (await db.execute({ sql, args })).rows[0] ?? null;
  const todos = async (sql, args = []) => (await db.execute({ sql, args })).rows;
  const contar = async () => Number((await uno('SELECT COUNT(*) AS n FROM palabras')).n);
  const porClave = async clave => aObjeto(await uno(`${SELECT_P} WHERE p.clave = ?`, [clave]));

  return {
    contar,

    /** Busca por clave normalizada o por alias, en una sola consulta. */
    async buscar(clave) {
      return aObjeto(await uno(
        `${SELECT_P} WHERE p.clave = ?
         UNION ALL
         ${SELECT_P} JOIN alias a ON a.palabra_id = p.id WHERE a.termino = ?
         LIMIT 1`,
        [clave, clave]
      ));
    },

    /** Guarda una palabra (sin duplicarla) y su alias, todo en una sola transacción. */
    async guardar(e, origen = 'ia', terminoBuscado = null) {
      const clave = normalizar(e.palabra);
      const lote = [sentenciaInsertar(e, origen)];
      if (terminoBuscado && terminoBuscado !== clave) {
        lote.push({
          sql: 'INSERT OR IGNORE INTO alias (termino, palabra_id) SELECT ?, id FROM palabras WHERE clave = ?',
          args: [terminoBuscado, clave]
        });
      }
      await db.batch(lote, 'write');
      return porClave(clave);
    },

    /** Guarda muchas palabras de una vez (semilla y migraciones). */
    async guardarVarias(lista, origen = 'manual') {
      if (!lista.length) return 0;
      await db.batch(lista.map(e => sentenciaInsertar(e, origen)), 'write');
      return lista.length;
    },

    /** Guarda alias como pares [termino, palabra]. */
    async guardarAlias(pares) {
      if (!pares.length) return 0;
      await db.batch(pares.map(([termino, palabra]) => ({
        sql: 'INSERT OR IGNORE INTO alias (termino, palabra_id) SELECT ?, id FROM palabras WHERE clave = ?',
        args: [termino, normalizar(palabra)]
      })), 'write');
      return pares.length;
    },

    /** Todas las claves conocidas (palabras, alias y no encontradas recientes) en una sola consulta. */
    async clavesConocidas() {
      const filas = await todos(`
        SELECT clave AS k FROM palabras
        UNION SELECT termino FROM alias
        UNION SELECT termino FROM no_encontradas WHERE fecha > datetime('now', '-30 days')`);
      return new Set(filas.map(f => f.k));
    },

    /** Devuelve todas las palabras completas (para copiarlas a otra base). */
    async exportar() {
      const palabras = (await todos(`${SELECT_P} ORDER BY p.id`)).map(aObjeto);
      const alias = (await todos('SELECT a.termino, p.palabra FROM alias a JOIN palabras p ON p.id = a.palabra_id'))
        .map(f => [f.termino, f.palabra]);
      return { palabras, alias };
    },

    async listar({ letra = '', pagina = 1, limite = 24 } = {}) {
      const patron = (letra ? normalizar(letra) : '') + '%';
      const [total, filas] = await Promise.all([
        uno('SELECT COUNT(*) AS n FROM palabras WHERE clave LIKE ?', [patron]),
        todos('SELECT palabra, emoji, tipo, simple, adulto FROM palabras WHERE clave LIKE ? ORDER BY clave LIMIT ? OFFSET ?',
          [patron, limite, (pagina - 1) * limite])
      ]);
      const n = Number(total.n);
      return { total: n, pagina, paginas: Math.max(1, Math.ceil(n / limite)), palabras: filas.map(aMini) };
    },

    async letras() {
      const filas = await todos('SELECT DISTINCT substr(clave, 1, 1) AS letra FROM palabras');
      return filas.map(f => String(f.letra).toUpperCase()).sort((a, b) => a.localeCompare(b, 'es'));
    },

    async sugerencias(prefijo, limite = 6) {
      const filas = await todos(
        'SELECT palabra, emoji, tipo FROM palabras WHERE clave LIKE ? ORDER BY length(clave), clave LIMIT ?',
        [prefijo + '%', limite]
      );
      return filas.map(f => ({ palabra: f.palabra, emoji: f.emoji, tipo: f.tipo }));
    },

    /** Palabras al azar para los juegos: solo aptas para niños y de una sola palabra. */
    async paraJuegos({ n = 10, min = 3, max = 12 } = {}) {
      const filas = await todos(
        `SELECT palabra, emoji, tipo, silabas, simple, sinonimos, traducciones FROM palabras
         WHERE apta_ninos = 1 AND simple <> '' AND instr(palabra, ' ') = 0 AND instr(palabra, '-') = 0
           AND length(palabra) BETWEEN ? AND ?
         ORDER BY random() LIMIT ?`, [min, max, n]);
      return filas.map(f => ({
        palabra: f.palabra, emoji: f.emoji, tipo: f.tipo, silabas: f.silabas,
        simple: f.simple, sinonimos: JSON.parse(f.sinonimos), traducciones: JSON.parse(f.traducciones)
      }));
    },

    async porPosicion(i) {
      const n = await contar();
      if (!n) return null;
      return aObjeto(await uno(`${SELECT_P} ORDER BY p.clave LIMIT 1 OFFSET ?`, [((i % n) + n) % n]));
    },

    async sumarConsulta(id) {
      await db.execute({ sql: 'UPDATE palabras SET consultas = consultas + 1 WHERE id = ?', args: [id] });
    },

    // ---------- Países ----------

    /** Guarda la población oficial de muchos países (Map código → { poblacion, anio }). */
    async guardarPoblaciones(mapa) {
      const lote = [...mapa].map(([codigo, { poblacion, anio }]) => ({
        sql: `INSERT INTO paises (codigo, poblacion, poblacion_anio) VALUES (?, ?, ?)
              ON CONFLICT(codigo) DO UPDATE SET poblacion = excluded.poblacion, poblacion_anio = excluded.poblacion_anio`,
        args: [codigo, poblacion, anio]
      }));
      if (lote.length) await db.batch(lote, 'write');
      return lote.length;
    },

    async guardarContenidoPais(codigo, { contenido, wiki, modelo, avisos = [] }) {
      await db.execute({
        sql: `INSERT INTO paises (codigo, contenido, wiki_titulo, wiki_url, wiki_revision, wiki_fecha, modelo, avisos, generado)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
              ON CONFLICT(codigo) DO UPDATE SET contenido = excluded.contenido, wiki_titulo = excluded.wiki_titulo,
                wiki_url = excluded.wiki_url, wiki_revision = excluded.wiki_revision, wiki_fecha = excluded.wiki_fecha,
                modelo = excluded.modelo, avisos = excluded.avisos, generado = excluded.generado`,
        args: [codigo, JSON.stringify(contenido), wiki.titulo, wiki.url, wiki.revision, wiki.fecha, modelo, JSON.stringify(avisos)]
      });
    },

    /** Map código → título del artículo de Wikipedia usado. */
    async titulosWikipedia() {
      const filas = await todos('SELECT codigo, wiki_titulo FROM paises WHERE wiki_titulo IS NOT NULL');
      return new Map(filas.map(f => [f.codigo, f.wiki_titulo]));
    },

    /** Datos guardados de un país, o null. */
    async pais(codigo) {
      const f = await uno('SELECT * FROM paises WHERE codigo = ?', [codigo]);
      if (!f) return null;
      return {
        contenido: f.contenido ? JSON.parse(f.contenido) : null,
        poblacion: f.poblacion == null ? null : Number(f.poblacion),
        poblacionAnio: f.poblacion_anio || null,
        wiki: f.wiki_url ? { titulo: f.wiki_titulo, url: f.wiki_url, revision: f.wiki_revision, fecha: f.wiki_fecha } : null,
        generado: f.generado
      };
    },

    /** Resumen de todos los países guardados: Map código → { capital, tieneContenido, poblacion, poblacionAnio }. */
    async resumenPaises() {
      const filas = await todos(`SELECT codigo, json_extract(contenido, '$.capital') AS capital,
                                        contenido IS NOT NULL AS tiene, poblacion, poblacion_anio FROM paises`);
      return new Map(filas.map(f => [f.codigo, {
        capital: f.capital || '',
        tieneContenido: Number(f.tiene) === 1,
        poblacion: f.poblacion == null ? null : Number(f.poblacion),
        poblacionAnio: f.poblacion_anio || null
      }]));
    },

    /** Datos mínimos de todas las palabras, para el índice de búsqueda en memoria. */
    async indice() {
      const filas = await todos('SELECT clave, palabra, emoji, tipo FROM palabras');
      return filas.map(f => ({ clave: f.clave, palabra: f.palabra, emoji: f.emoji, tipo: f.tipo }));
    },

    async marcarNoEncontrada(termino, sugerencias = []) {
      await db.execute({
        sql: 'INSERT OR REPLACE INTO no_encontradas (termino, sugerencias) VALUES (?, ?)',
        args: [termino, JSON.stringify(sugerencias)]
      });
    },

    /** Quita marcas de "no existe" para poder volver a intentar esas palabras. Devuelve cuántas quitó. */
    async borrarNoEncontradas(claves) {
      let total = 0;
      for (let i = 0; i < claves.length; i += 200) {
        const grupo = claves.slice(i, i + 200);
        const r = await db.execute({
          sql: `DELETE FROM no_encontradas WHERE termino IN (${grupo.map(() => '?').join(', ')})`,
          args: grupo
        });
        total += r.rowsAffected ?? 0;
      }
      return total;
    },

    /** Si el término se marcó como inexistente en los últimos 30 días, devuelve { sugerencias }. */
    async noEncontrada(termino) {
      const f = await uno(
        "SELECT sugerencias FROM no_encontradas WHERE termino = ? AND fecha > datetime('now', '-30 days')",
        [termino]
      );
      return f ? { sugerencias: JSON.parse(f.sugerencias || '[]') } : null;
    },

    async esNoEncontrada(termino) {
      return Boolean(await this.noEncontrada(termino));
    },

    cerrar() { db.close(); }
  };
}
