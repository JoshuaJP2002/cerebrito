// Categorías para "Explorar por temas".
// Salen de los títulos de sección de data/palabras-comunes.txt (# ---------- Animales ----------),
// así no hace falta pedirle nada a la IA ni cambiar la base de datos.
// Las palabras del Lote 3 (sacadas del diccionario, sin tema) no se asignan a ninguna categoría.
import fs from 'node:fs';
import { normalizar, exacta } from './utils.js';

// El orden de "patron" importa: gana la primera categoría cuyo patrón coincide con el título.
export const CATEGORIAS = [
  { id: 'animales', nombre: 'Animales', emoji: '🐾', desc: 'Mascotas, animales de la granja, de la selva y del mar.', patron: /animales/ },
  { id: 'plantas', nombre: 'Plantas y jardín', emoji: '🌻', desc: 'Flores, árboles y todo lo que crece.', patron: /plantas/ },
  { id: 'comida', nombre: 'Comida y cocina', emoji: '🍎', desc: 'Frutas, platos, bebidas y utensilios.', patron: /comida|cocina/ },
  { id: 'ciencia', nombre: 'Ciencia', emoji: '🔬', desc: 'Experimentos, materia, energía y descubrimientos.', patron: /ciencia/ },
  { id: 'cuerpo', nombre: 'Cuerpo y salud', emoji: '💪', desc: 'Las partes del cuerpo y cómo cuidarlo.', patron: /cuerpo|salud/ },
  { id: 'familia', nombre: 'Familia y personas', emoji: '👨‍👩‍👧', desc: 'Parientes, amigos y la gente que nos rodea.', patron: /familia|personas/ },
  { id: 'profesiones', nombre: 'Profesiones', emoji: '👩‍🚒', desc: 'Trabajos y oficios: ¿qué quieres ser?', patron: /profesiones/ },
  { id: 'naturaleza', nombre: 'Naturaleza y planeta', emoji: '🌋', desc: 'Ríos, montañas, clima y fenómenos naturales.', patron: /naturaleza|planeta/ },
  { id: 'espacio', nombre: 'El espacio', emoji: '🚀', desc: 'Planetas, estrellas y viajes espaciales.', patron: /^espacio/ },
  { id: 'casa', nombre: 'Casa y objetos', emoji: '🏠', desc: 'Muebles, herramientas y cosas de la casa.', patron: /casa/ },
  { id: 'ropa', nombre: 'Ropa', emoji: '👕', desc: 'Lo que nos ponemos y sus accesorios.', patron: /ropa/ },
  { id: 'ciudad', nombre: 'Ciudad y transporte', emoji: '🏙️', desc: 'Lugares, servicios y medios de transporte.', patron: /ciudad|lugares/ },
  { id: 'escuela', nombre: 'Escuela', emoji: '🏫', desc: 'Útiles, materias y palabras para aprender.', patron: /escuela/ },
  { id: 'matematicas', nombre: 'Matemáticas', emoji: '➗', desc: 'Números, operaciones y figuras.', patron: /matematicas/ },
  { id: 'tecnologia', nombre: 'Tecnología', emoji: '💻', desc: 'Computadoras, internet y aparatos.', patron: /tecnologia/ },
  { id: 'tiempo', nombre: 'Tiempo y calendario', emoji: '📅', desc: 'Días, meses, horas y celebraciones.', patron: /tiempo/ },
  { id: 'colores', nombre: 'Colores y formas', emoji: '🎨', desc: 'Todos los colores y las figuras.', patron: /colores/ },
  { id: 'emociones', nombre: 'Emociones', emoji: '💗', desc: 'Sentimientos, valores y maneras de ser.', patron: /sentimientos|emociones/ },
  { id: 'deportes', nombre: 'Deportes y juegos', emoji: '⚽', desc: 'Para correr, jugar y competir.', patron: /deportes/ },
  { id: 'arte', nombre: 'Arte y música', emoji: '🎵', desc: 'Instrumentos, pintura y entretenimiento.', patron: /arte|musica/ },
  { id: 'sociedad', nombre: 'Sociedad y trabajo', emoji: '🤝', desc: 'Ciudadanía, dinero, negocios y comunicación.', patron: /sociedad|trabajo|dinero|economia|geografia/ },
  { id: 'verbos', nombre: 'Verbos (acciones)', emoji: '🏃', desc: 'Palabras que dicen lo que hacemos.', patron: /verbos/ },
  { id: 'adjetivos', nombre: 'Adjetivos (cómo es)', emoji: '✨', desc: 'Palabras que describen cosas y personas.', patron: /adjetivos/ },
  { id: 'adverbios', nombre: 'Palabras útiles', emoji: '🧩', desc: 'Adverbios y palabras que ayudan a hablar mejor.', patron: /adverbios/ }
];

const publica = ({ patron, ...c }) => c;

/** Categoría para un título de sección, o null si no tiene (ej. "Palabras largas"). */
export function categoriaDeTitulo(titulo) {
  const t = normalizar(titulo).replace(/^mas\s+/, '').trim();
  return CATEGORIAS.find(c => c.patron.test(t))?.id ?? null;
}

/** Lee el texto de la lista y devuelve Map id → [palabras exactas, sin repetir, en orden alfabético]. */
export function leerCategorias(texto) {
  const mapa = new Map(CATEGORIAS.map(c => [c.id, new Set()]));
  let actual = null;
  for (const bruta of String(texto).split(/\r?\n/)) {
    const linea = bruta.trim();
    if (!linea) continue;
    if (linea.startsWith('#')) {
      if (/lote 3/i.test(linea)) break;                     // a partir de aquí no hay temas
      const titulo = linea.match(/^#\s*-{3,}\s*(.+?)\s*(?:\(\d+\))?\s*-*\s*$/);
      if (titulo) actual = categoriaDeTitulo(titulo[1]);
      continue;
    }
    if (actual) mapa.get(actual).add(exacta(linea));
  }
  const orden = (a, b) => normalizar(a).localeCompare(normalizar(b), 'es') || a.localeCompare(b, 'es');
  return new Map([...mapa].map(([id, s]) => [id, [...s].sort(orden)]));
}

/**
 * @param {object} o
 * @param {string} [o.ruta]   archivo de palabras (data/palabras-comunes.txt)
 * @param {string} [o.texto]  o el texto directamente (para las pruebas)
 */
export function crearCategorias({ ruta, texto } = {}) {
  let palabras = new Map();
  try {
    palabras = leerCategorias(texto ?? fs.readFileSync(ruta, 'utf8'));
  } catch (err) {
    console.warn('[CATEGORÍAS] No se pudo leer la lista de palabras:', err.message);
  }
  return {
    lista: () => CATEGORIAS.map(publica),
    info: id => {
      const c = CATEGORIAS.find(x => x.id === id);
      return c ? publica(c) : null;
    },
    palabrasDe: id => palabras.get(id) ?? []
  };
}
