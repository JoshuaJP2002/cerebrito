// Base de datos con libSQL (compatible con SQLite):
// - En tu computadora usa un archivo local (file:cerebrito.db).
// - En producción usa Turso (libsql://...), que guarda los datos de forma permanente.
import { createClient } from '@libsql/client';
import { normalizar, exacta } from './utils.js';
import { ESQUEMA_CUENTAS } from './cuentas.js';
import { ESQUEMA_PAGOS } from './pagos.js';
import { ESQUEMA_CHAT } from './chat.js';

const ESQUEMA_PALABRAS = `
  CREATE TABLE IF NOT EXISTS palabras (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    clave          TEXT    NOT NULL UNIQUE,      -- palabra exacta en minúsculas, CON tildes (papa ≠ papá)
    base           TEXT,                         -- la misma palabra SIN tildes, para buscar con errores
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
    revisada       INTEGER NOT NULL DEFAULT 0,   -- 1 = revisada o corregida en el panel de administrador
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
`;

const ESQUEMA_PAISES = `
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

  -- Los mismos textos en inglés (de Wikipedia en inglés). La población está en "paises".
  CREATE TABLE IF NOT EXISTS paises_en (
    codigo          TEXT PRIMARY KEY,
    contenido       TEXT,
    wiki_titulo     TEXT,
    wiki_url        TEXT,
    wiki_revision   TEXT,
    wiki_fecha      TEXT,
    modelo          TEXT,
    avisos          TEXT,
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
    sql: `INSERT INTO palabras (clave, base, palabra, emoji, tipo, silabas, apta_ninos, simple, ejemplo_simple,
            adulto, ejemplo_adulto, sinonimos, traducciones, origen)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(clave) DO NOTHING`,
    args: [exacta(e.palabra), normalizar(e.palabra), e.palabra, e.emoji, e.tipo, e.silabas, e.aptaNinos === false ? 0 : 1,
      e.simple, e.ejemploSimple ?? '', e.adulto, e.ejemploAdulto ?? '',
      JSON.stringify(e.sinonimos ?? []), JSON.stringify(e.traducciones), e.origen ?? origen]
  };
}

/**
 * Migración "papa / papá" (una sola vez): antes la clave se guardaba SIN tildes y por eso
 * dos palabras que solo cambian por la tilde chocaban. Ahora:
 *   clave = palabra exacta con tildes (única) · base = sin tildes (para buscar).
 * Solo toca las filas que aún no tienen "base", así que repetirla no hace nada.
 */
async function migrarTildes(db) {
  const pendientes = (await db.execute('SELECT id, palabra FROM palabras WHERE base IS NULL')).rows;
  if (!pendientes.length) return 0;
  console.log(`🔧 Migrando ${pendientes.length} palabras al nuevo formato (papa ≠ papá)…`);
  for (let i = 0; i < pendientes.length; i += 300) {
    await db.batch(pendientes.slice(i, i + 300).map(f => ({
      sql: 'UPDATE palabras SET clave = ?, base = ? WHERE id = ?',
      args: [exacta(f.palabra), normalizar(f.palabra), f.id]
    })), 'write');
  }
  console.log('✅ Migración lista.');
  return pendientes.length;
}

/**
 * Abre la base de datos y crea las tablas si no existen.
 * @param {{ url?: string, authToken?: string }} opciones
 */
export async function abrirBaseDeDatos({ url = 'file:cerebrito.db', authToken } = {}) {
  const cliente = createClient({ url, authToken });
  await prepararPalabras(cliente);
  await cliente.executeMultiple(ESQUEMA_PAISES);
  await cliente.executeMultiple(ESQUEMA_CUENTAS);        // usuarios, sesiones, perfiles y avance
  await cliente.executeMultiple(ESQUEMA_PAGOS);          // suscripciones Premium (Paddle)
  await cliente.executeMultiple(ESQUEMA_CHAT);           // conversaciones con Cerebrito (Premium)

  const base = construir(cliente);
  const otros = new Map();
  /**
   * Diccionario de otro idioma en la MISMA base de datos, con sus propias tablas
   * (en_palabras, en_alias, en_no_encontradas): las palabras de cada idioma nunca se mezclan.
   */
  base.idioma = async codigo => {
    if (codigo === 'es') return base;
    if (!/^[a-z]{2}$/.test(codigo)) throw new Error(`Idioma inválido: ${codigo}`);
    if (!otros.has(codigo)) {
      const c = conPrefijo(cliente, `${codigo}_`);
      otros.set(codigo, prepararPalabras(c).then(() => construir(c)));
    }
    return otros.get(codigo);
  };
  return base;
}

/** Crea las tablas de palabras (si faltan) y aplica las migraciones. */
async function prepararPalabras(db) {
  await db.executeMultiple(ESQUEMA_PALABRAS);
  // Migraciones: columnas agregadas después de la primera versión (si ya existen, no pasa nada)
  for (const sql of [
    "ALTER TABLE no_encontradas ADD COLUMN sugerencias TEXT NOT NULL DEFAULT '[]'",
    'ALTER TABLE palabras ADD COLUMN base TEXT',
    'ALTER TABLE palabras ADD COLUMN revisada INTEGER NOT NULL DEFAULT 0'
  ]) {
    try { await db.execute(sql); } catch { /* la columna ya existe */ }
  }
  await migrarTildes(db);
  await db.execute('CREATE INDEX IF NOT EXISTS idx_palabras_base ON palabras(base)');
}

// Tablas que cada idioma tiene por separado (las demás, como países y cuentas, son compartidas)
const TABLAS_IDIOMA = /\b(palabras|alias|no_encontradas|idx_palabras_base)\b/g;
const renombrar = (sql, prefijo) => sql.replace(TABLAS_IDIOMA, `${prefijo}$1`);
const sentencia = (x, prefijo) => (typeof x === 'string' ? renombrar(x, prefijo) : { ...x, sql: renombrar(x.sql, prefijo) });

/** El mismo cliente, pero cada consulta usa las tablas con prefijo (en_palabras…). */
function conPrefijo(cliente, prefijo) {
  return {
    execute: x => cliente.execute(sentencia(x, prefijo)),
    batch: (lista, modo) => cliente.batch(lista.map(x => sentencia(x, prefijo)), modo),
    executeMultiple: sql => cliente.executeMultiple(renombrar(sql, prefijo)),
    close: () => {}                                   // el cliente lo cierra la base principal
  };
}

function construir(db) {
  const uno = async (sql, args = []) => (await db.execute({ sql, args })).rows[0] ?? null;
  const todos = async (sql, args = []) => (await db.execute({ sql, args })).rows;
  const contar = async () => Number((await uno('SELECT COUNT(*) AS n FROM palabras')).n);
  const porExacta = async palabra => aObjeto(await uno(`${SELECT_P} WHERE p.clave = ?`, [exacta(palabra)]));

  return {
    contar,
    // Acceso directo para las cuentas (cuentas.js tiene sus propias consultas)
    sql: {
      uno, todos,
      ejecutar: (sql, args = []) => db.execute({ sql, args }),
      lote: sentencias => db.batch(sentencias, 'write')
    },

    /** Busca la palabra EXACTA (con tildes) o un alias (plurales, etc.), en una sola consulta. */
    async buscar(termino) {
      return aObjeto(await uno(
        `${SELECT_P} WHERE p.clave = ?
         UNION ALL
         ${SELECT_P} JOIN alias a ON a.palabra_id = p.id WHERE a.termino = ?
         LIMIT 1`,
        [exacta(termino), normalizar(termino)]
      ));
    },

    /** Palabras que se escriben igual sin contar las tildes (papa, papá). */
    async variantes(termino, sinId = null) {
      const filas = await todos(`${SELECT_P} WHERE p.base = ? ORDER BY p.consultas DESC, p.id`, [normalizar(termino)]);
      return filas.map(aObjeto).filter(p => p.id !== sinId);
    },

    /** Guarda una palabra (sin duplicarla) y su alias, todo en una sola transacción. */
    async guardar(e, origen = 'ia', terminoBuscado = null) {
      const lote = [sentenciaInsertar(e, origen)];
      // Alias solo para formas distintas (perros → perro); "papa" no se vuelve alias de "papá"
      if (terminoBuscado && normalizar(terminoBuscado) !== normalizar(e.palabra)) {
        lote.push({
          sql: 'INSERT OR IGNORE INTO alias (termino, palabra_id) SELECT ?, id FROM palabras WHERE clave = ?',
          args: [normalizar(terminoBuscado), exacta(e.palabra)]
        });
      }
      await db.batch(lote, 'write');
      return porExacta(e.palabra);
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
        args: [termino, exacta(palabra)]
      })), 'write');
      return pares.length;
    },

    /** Todas las claves conocidas (palabras, alias y no encontradas recientes) en una sola consulta. */
    async clavesConocidas() {
      const filas = await todos(`
        SELECT base AS k FROM palabras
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
        uno('SELECT COUNT(*) AS n FROM palabras WHERE base LIKE ?', [patron]),
        todos('SELECT palabra, emoji, tipo, simple, adulto FROM palabras WHERE base LIKE ? ORDER BY base, clave LIMIT ? OFFSET ?',
          [patron, limite, (pagina - 1) * limite])
      ]);
      const n = Number(total.n);
      return { total: n, pagina, paginas: Math.max(1, Math.ceil(n / limite)), palabras: filas.map(aMini) };
    },

    /** Cuáles de estas palabras exactas existen (para las categorías cuando no hay índice en memoria). */
    async existentes(exactas) {
      const hay = new Set();
      for (let i = 0; i < exactas.length; i += 500) {
        const trozo = exactas.slice(i, i + 500);
        const filas = await todos(`SELECT clave FROM palabras WHERE clave IN (${trozo.map(() => '?').join(',')})`, trozo);
        filas.forEach(f => hay.add(f.clave));
      }
      return exactas.filter(x => hay.has(x));
    },

    /** Fichas cortas de estas palabras exactas, en el mismo orden. */
    async miniPorClaves(exactas) {
      if (!exactas.length) return [];
      const filas = await todos(
        `SELECT clave, palabra, emoji, tipo, simple, adulto FROM palabras WHERE clave IN (${exactas.map(() => '?').join(',')})`, exactas);
      const porClave = new Map(filas.map(f => [f.clave, aMini(f)]));
      return exactas.map(x => porClave.get(x)).filter(Boolean);
    },

    async letras() {
      const filas = await todos('SELECT DISTINCT substr(base, 1, 1) AS letra FROM palabras');
      return filas.map(f => String(f.letra).toUpperCase()).sort((a, b) => a.localeCompare(b, 'es'));
    },

    async sugerencias(prefijo, limite = 6) {
      const filas = await todos(
        'SELECT palabra, emoji, tipo FROM palabras WHERE base LIKE ? ORDER BY length(base), base LIMIT ?',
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
      return aObjeto(await uno(`${SELECT_P} ORDER BY p.base, p.clave LIMIT 1 OFFSET ?`, [((i % n) + n) % n]));
    },

    // ---------- Panel de administrador ----------
    async adminResumen() {
      const f = await uno(`SELECT COUNT(*) AS total,
          SUM(origen = 'ia') AS ia,
          SUM(revisada = 0) AS sinRevisar,
          SUM(apta_ninos = 0) AS noAptas,
          SUM(creada >= datetime('now', '-1 day')) AS hoy
        FROM palabras`);
      const ne = await uno("SELECT COUNT(*) AS n FROM no_encontradas WHERE fecha > datetime('now', '-30 days')");
      const n = v => Number(v || 0);
      return { total: n(f.total), ia: n(f.ia), sinRevisar: n(f.sinRevisar), noAptas: n(f.noAptas), hoy: n(f.hoy), noEncontradas: n(ne.n) };
    },

    async adminListar({ q = '', filtro = 'recientes', pagina = 1, limite = 30 } = {}) {
      const donde = [];
      const args = [];
      if (q) { donde.push('base LIKE ?'); args.push(normalizar(q) + '%'); }
      if (filtro === 'sin-revisar') donde.push('revisada = 0');
      if (filtro === 'revisadas') donde.push('revisada = 1');
      if (filtro === 'no-aptas') donde.push('apta_ninos = 0');
      const orden = filtro === 'mas-buscadas' ? 'consultas DESC, id DESC' : q ? 'length(base), base' : 'id DESC';
      const where = donde.length ? `WHERE ${donde.join(' AND ')}` : '';
      const [total, filas] = await Promise.all([
        uno(`SELECT COUNT(*) AS n FROM palabras ${where}`, args),
        todos(`SELECT id, palabra, emoji, tipo, origen, apta_ninos, revisada, consultas, creada FROM palabras ${where}
               ORDER BY ${orden} LIMIT ? OFFSET ?`, [...args, limite, (pagina - 1) * limite])
      ]);
      return {
        total: Number(total.n),
        palabras: filas.map(f => ({
          id: Number(f.id), palabra: f.palabra, emoji: f.emoji, tipo: f.tipo, origen: f.origen,
          aptaNinos: Number(f.apta_ninos) === 1, revisada: Number(f.revisada) === 1, consultas: Number(f.consultas), creada: f.creada
        }))
      };
    },

    async porId(id) {
      const f = await uno(`${SELECT_P.replace(' FROM palabras p', ', p.revisada, p.consultas, p.creada FROM palabras p')} WHERE p.id = ?`, [id]);
      if (!f) return null;
      return { ...aObjeto(f), revisada: Number(f.revisada) === 1, consultas: Number(f.consultas), creada: f.creada };
    },

    /** Reemplaza el contenido de una palabra (ya validado). Devuelve null si la palabra nueva ya existe en otra fila. */
    async actualizar(id, e) {
      const otra = await uno('SELECT id FROM palabras WHERE clave = ? AND id <> ?', [exacta(e.palabra), id]);
      if (otra) return null;
      await db.execute({
        sql: `UPDATE palabras SET clave = ?, base = ?, palabra = ?, emoji = ?, tipo = ?, silabas = ?, apta_ninos = ?,
                simple = ?, ejemplo_simple = ?, adulto = ?, ejemplo_adulto = ?, sinonimos = ?, traducciones = ?, revisada = 1
              WHERE id = ?`,
        args: [exacta(e.palabra), normalizar(e.palabra), e.palabra, e.emoji, e.tipo, e.silabas, e.aptaNinos ? 1 : 0,
          e.simple, e.ejemploSimple ?? '', e.adulto, e.ejemploAdulto ?? '', JSON.stringify(e.sinonimos ?? []), JSON.stringify(e.traducciones), id]
      });
      return this.porId(id);
    },

    async marcarRevisada(id, revisada = true) {
      await db.execute({ sql: 'UPDATE palabras SET revisada = ? WHERE id = ?', args: [revisada ? 1 : 0, id] });
      return this.porId(id);
    },

    async borrar(id) {
      await db.batch([
        { sql: 'DELETE FROM alias WHERE palabra_id = ?', args: [id] },
        { sql: 'DELETE FROM palabras WHERE id = ?', args: [id] }
      ], 'write');
    },

    async listarNoEncontradas(limite = 100) {
      const filas = await todos(
        "SELECT termino, sugerencias, fecha FROM no_encontradas WHERE fecha > datetime('now', '-30 days') ORDER BY fecha DESC LIMIT ?",
        [limite]);
      return filas.map(f => ({ termino: f.termino, fecha: f.fecha, sugerencias: JSON.parse(f.sugerencias || '[]').map(x => x.palabra || x) }));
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

    async guardarContenidoPais(codigo, { contenido, wiki, modelo, avisos = [] }, idioma = 'es') {
      const tabla = idioma === 'en' ? 'paises_en' : 'paises';
      await db.execute({
        sql: `INSERT INTO ${tabla} (codigo, contenido, wiki_titulo, wiki_url, wiki_revision, wiki_fecha, modelo, avisos, generado)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
              ON CONFLICT(codigo) DO UPDATE SET contenido = excluded.contenido, wiki_titulo = excluded.wiki_titulo,
                wiki_url = excluded.wiki_url, wiki_revision = excluded.wiki_revision, wiki_fecha = excluded.wiki_fecha,
                modelo = excluded.modelo, avisos = excluded.avisos, generado = excluded.generado`,
        args: [codigo, JSON.stringify(contenido), wiki.titulo, wiki.url, wiki.revision, wiki.fecha, modelo, JSON.stringify(avisos)]
      });
    },

    /** Map código → título del artículo de Wikipedia usado. */
    async titulosWikipedia(idioma = 'es') {
      const filas = await todos(`SELECT codigo, wiki_titulo FROM ${idioma === 'en' ? 'paises_en' : 'paises'} WHERE wiki_titulo IS NOT NULL`);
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

    /** Textos en inglés de un país: { contenido, wiki } o null si todavía no tiene. */
    async paisEn(codigo) {
      const f = await uno('SELECT * FROM paises_en WHERE codigo = ? AND contenido IS NOT NULL', [codigo]);
      if (!f) return null;
      return {
        contenido: JSON.parse(f.contenido),
        wiki: f.wiki_url ? { titulo: f.wiki_titulo, url: f.wiki_url, revision: f.wiki_revision, fecha: f.wiki_fecha } : null,
        generado: f.generado
      };
    },

    /** Resumen de los textos en inglés: Map código → { capital, tieneContenido }. */
    async resumenPaisesEn() {
      const filas = await todos(`SELECT codigo, json_extract(contenido, '$.capital') AS capital, contenido IS NOT NULL AS tiene FROM paises_en`);
      return new Map(filas.map(f => [f.codigo, { capital: f.capital || '', tieneContenido: Number(f.tiene) === 1 }]));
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
      const filas = await todos('SELECT clave, base, palabra, emoji, tipo FROM palabras');
      return filas.map(f => ({ exacta: f.clave, base: f.base, palabra: f.palabra, emoji: f.emoji, tipo: f.tipo }));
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
