// Base de datos SQLite (incluida en Node.js 22+, no hay que instalar nada)
import { DatabaseSync } from 'node:sqlite';
import { normalizar } from './utils.js';

const ESQUEMA = `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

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
`;

const COLUMNAS = ['id', 'palabra', 'emoji', 'tipo', 'silabas', 'apta_ninos', 'simple', 'ejemplo_simple',
  'adulto', 'ejemplo_adulto', 'sinonimos', 'traducciones', 'origen'];

function aObjeto(f) {
  if (!f) return null;
  return {
    id: f.id,
    palabra: f.palabra,
    emoji: f.emoji,
    tipo: f.tipo,
    silabas: f.silabas,
    aptaNinos: f.apta_ninos === 1,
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

export function abrirBaseDeDatos(ruta = ':memory:') {
  const db = new DatabaseSync(ruta);
  db.exec(ESQUEMA);

  const st = {
    porClave: db.prepare(`SELECT ${COLUMNAS.join(', ')} FROM palabras WHERE clave = ?`),
    porAlias: db.prepare(`SELECT ${COLUMNAS.map(c => 'p.' + c).join(', ')}
                          FROM alias a JOIN palabras p ON p.id = a.palabra_id WHERE a.termino = ?`),
    insertar: db.prepare(`INSERT INTO palabras (clave, palabra, emoji, tipo, silabas, apta_ninos, simple,
                            ejemplo_simple, adulto, ejemplo_adulto, sinonimos, traducciones, origen)
                          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                          ON CONFLICT(clave) DO NOTHING`),
    insertarAlias: db.prepare('INSERT OR IGNORE INTO alias (termino, palabra_id) VALUES (?, ?)'),
    contar: db.prepare('SELECT COUNT(*) AS n FROM palabras'),
    contarPatron: db.prepare('SELECT COUNT(*) AS n FROM palabras WHERE clave LIKE ?'),
    listar: db.prepare('SELECT palabra, emoji, tipo, simple, adulto FROM palabras WHERE clave LIKE ? ORDER BY clave LIMIT ? OFFSET ?'),
    sugerir: db.prepare('SELECT palabra, emoji, tipo FROM palabras WHERE clave LIKE ? ORDER BY length(clave), clave LIMIT ?'),
    porPosicion: db.prepare(`SELECT ${COLUMNAS.join(', ')} FROM palabras ORDER BY clave LIMIT 1 OFFSET ?`),
    letras: db.prepare('SELECT DISTINCT substr(clave, 1, 1) AS letra FROM palabras'),
    sumarConsulta: db.prepare('UPDATE palabras SET consultas = consultas + 1 WHERE id = ?'),
    marcarNo: db.prepare('INSERT OR REPLACE INTO no_encontradas (termino) VALUES (?)'),
    esNo: db.prepare("SELECT 1 AS si FROM no_encontradas WHERE termino = ? AND fecha > datetime('now', '-30 days')")
  };

  const contar = () => st.contar.get().n;

  return {
    contar,

    /** Busca por clave normalizada o por alias. */
    buscar(clave) {
      return aObjeto(st.porClave.get(clave) ?? st.porAlias.get(clave));
    },

    /** Guarda una palabra (si ya existe, no la duplica) y opcionalmente un alias. */
    guardar(e, origen = 'ia', terminoBuscado = null) {
      const clave = normalizar(e.palabra);
      db.exec('BEGIN');
      try {
        st.insertar.run(clave, e.palabra, e.emoji, e.tipo, e.silabas, e.aptaNinos ? 1 : 0, e.simple,
          e.ejemploSimple, e.adulto, e.ejemploAdulto, JSON.stringify(e.sinonimos ?? []),
          JSON.stringify(e.traducciones), origen);
        const fila = st.porClave.get(clave);
        if (terminoBuscado && terminoBuscado !== clave) st.insertarAlias.run(terminoBuscado, fila.id);
        db.exec('COMMIT');
        return aObjeto(fila);
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    },

    listar({ letra = '', pagina = 1, limite = 24 } = {}) {
      const patron = (letra ? normalizar(letra) : '') + '%';
      const total = st.contarPatron.get(patron).n;
      return {
        total,
        pagina,
        paginas: Math.max(1, Math.ceil(total / limite)),
        palabras: st.listar.all(patron, limite, (pagina - 1) * limite).map(aMini)
      };
    },

    letras() {
      return st.letras.all().map(f => f.letra.toUpperCase()).sort((a, b) => a.localeCompare(b, 'es'));
    },

    sugerencias(prefijo, limite = 6) {
      return st.sugerir.all(prefijo + '%', limite).map(f => ({ ...f }));
    },

    porPosicion(i) {
      const n = contar();
      return n ? aObjeto(st.porPosicion.get(((i % n) + n) % n)) : null;
    },

    sumarConsulta(id) { st.sumarConsulta.run(id); },
    marcarNoEncontrada(termino) { st.marcarNo.run(termino); },
    esNoEncontrada(termino) { return Boolean(st.esNo.get(termino)); },
    cerrar() { db.close(); }
  };
}
