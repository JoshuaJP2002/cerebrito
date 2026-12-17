// Categorías para "Explorar por temas".
// Salen de los títulos de sección de data/palabras-comunes.txt (# ---------- Animales ----------),
// así no hace falta pedirle nada a la IA ni cambiar la base de datos.
// Las palabras del Lote 3 (sacadas del diccionario, sin tema) no se asignan a ninguna categoría.
import fs from 'node:fs';
import { normalizar, exacta } from './utils.js';

// El orden de "patron" importa: gana la primera categoría cuyo patrón coincide con el título.
export const CATEGORIAS = [
  { id: 'animales', nombre: 'Animales', emoji: '🐾', desc: 'Mascotas, animales de la granja, de la selva y del mar.', patron: /animales/,
    en: { nombre: 'Animals', desc: 'Pets, farm animals, jungle and sea creatures.', patron: /animals/ } },
  { id: 'plantas', nombre: 'Plantas y jardín', emoji: '🌻', desc: 'Flores, árboles y todo lo que crece.', patron: /plantas/,
    en: { nombre: 'Plants and garden', desc: 'Flowers, trees and everything that grows.', patron: /plants/ } },
  { id: 'comida', nombre: 'Comida y cocina', emoji: '🍎', desc: 'Frutas, platos, bebidas y utensilios.', patron: /comida|cocina/,
    en: { nombre: 'Food and cooking', desc: 'Fruits, dishes, drinks and kitchen tools.', patron: /food|cooking|kitchen/ } },
  { id: 'ciencia', nombre: 'Ciencia', emoji: '🔬', desc: 'Experimentos, materia, energía y descubrimientos.', patron: /ciencia/,
    en: { nombre: 'Science', desc: 'Experiments, matter, energy and discoveries.', patron: /science/ } },
  { id: 'cuerpo', nombre: 'Cuerpo y salud', emoji: '💪', desc: 'Las partes del cuerpo y cómo cuidarlo.', patron: /cuerpo|salud/,
    en: { nombre: 'Body and health', desc: 'Body parts and how to take care of them.', patron: /body|health/ } },
  { id: 'familia', nombre: 'Familia y personas', emoji: '👨‍👩‍👧', desc: 'Parientes, amigos y la gente que nos rodea.', patron: /familia|personas/,
    en: { nombre: 'Family and people', desc: 'Relatives, friends and the people around us.', patron: /family|people/ } },
  { id: 'profesiones', nombre: 'Profesiones', emoji: '👩‍🚒', desc: 'Trabajos y oficios: ¿qué quieres ser?', patron: /profesiones/,
    en: { nombre: 'Jobs', desc: 'Jobs and trades: what do you want to be?', patron: /jobs|professions/ } },
  { id: 'naturaleza', nombre: 'Naturaleza y planeta', emoji: '🌋', desc: 'Ríos, montañas, clima y fenómenos naturales.', patron: /naturaleza|planeta/,
    en: { nombre: 'Nature and planet', desc: 'Rivers, mountains, weather and natural events.', patron: /nature|planet|weather/ } },
  { id: 'espacio', nombre: 'El espacio', emoji: '🚀', desc: 'Planetas, estrellas y viajes espaciales.', patron: /^espacio/,
    en: { nombre: 'Space', desc: 'Planets, stars and space travel.', patron: /^space/ } },
  { id: 'casa', nombre: 'Casa y objetos', emoji: '🏠', desc: 'Muebles, herramientas y cosas de la casa.', patron: /casa/,
    en: { nombre: 'Home and objects', desc: 'Furniture, tools and things around the house.', patron: /home|house/ } },
  { id: 'ropa', nombre: 'Ropa', emoji: '👕', desc: 'Lo que nos ponemos y sus accesorios.', patron: /ropa/,
    en: { nombre: 'Clothes', desc: 'What we wear and accessories.', patron: /clothes|clothing/ } },
  { id: 'ciudad', nombre: 'Ciudad y transporte', emoji: '🏙️', desc: 'Lugares, servicios y medios de transporte.', patron: /ciudad|lugares/,
    en: { nombre: 'City and transportation', desc: 'Places, services and ways to travel.', patron: /city|places|transportation/ } },
  { id: 'escuela', nombre: 'Escuela', emoji: '🏫', desc: 'Útiles, materias y palabras para aprender.', patron: /escuela/,
    en: { nombre: 'School', desc: 'Supplies, subjects and words for learning.', patron: /school/ } },
  { id: 'matematicas', nombre: 'Matemáticas', emoji: '➗', desc: 'Números, operaciones y figuras.', patron: /matematicas/,
    en: { nombre: 'Math', desc: 'Numbers, operations and shapes.', patron: /math/ } },
  { id: 'tecnologia', nombre: 'Tecnología', emoji: '💻', desc: 'Computadoras, internet y aparatos.', patron: /tecnologia/,
    en: { nombre: 'Technology', desc: 'Computers, the internet and devices.', patron: /technology/ } },
  { id: 'tiempo', nombre: 'Tiempo y calendario', emoji: '📅', desc: 'Días, meses, horas y celebraciones.', patron: /tiempo/,
    en: { nombre: 'Time and calendar', desc: 'Days, months, hours and holidays.', patron: /time|calendar/ } },
  { id: 'colores', nombre: 'Colores y formas', emoji: '🎨', desc: 'Todos los colores y las figuras.', patron: /colores/,
    en: { nombre: 'Colors and shapes', desc: 'All the colors and shapes.', patron: /colors/ } },
  { id: 'emociones', nombre: 'Emociones', emoji: '💗', desc: 'Sentimientos, valores y maneras de ser.', patron: /sentimientos|emociones/,
    en: { nombre: 'Feelings', desc: 'Emotions, values and personality.', patron: /feelings|emotions/ } },
  { id: 'deportes', nombre: 'Deportes y juegos', emoji: '⚽', desc: 'Para correr, jugar y competir.', patron: /deportes/,
    en: { nombre: 'Sports and games', desc: 'For running, playing and competing.', patron: /sports/ } },
  { id: 'arte', nombre: 'Arte y música', emoji: '🎵', desc: 'Instrumentos, pintura y entretenimiento.', patron: /arte|musica/,
    en: { nombre: 'Art and music', desc: 'Instruments, painting and entertainment.', patron: /art|music/ } },
  { id: 'sociedad', nombre: 'Sociedad y trabajo', emoji: '🤝', desc: 'Ciudadanía, dinero, negocios y comunicación.', patron: /sociedad|trabajo|dinero|economia|geografia/,
    en: { nombre: 'Society and work', desc: 'Citizenship, money, business and communication.', patron: /society|work|money/ } },
  { id: 'verbos', nombre: 'Verbos (acciones)', emoji: '🏃', desc: 'Palabras que dicen lo que hacemos.', patron: /verbos/,
    en: { nombre: 'Verbs (actions)', desc: 'Words that tell what we do.', patron: /^verbs/ } },
  { id: 'adjetivos', nombre: 'Adjetivos (cómo es)', emoji: '✨', desc: 'Palabras que describen cosas y personas.', patron: /adjetivos/,
    en: { nombre: 'Adjectives (describing)', desc: 'Words that describe things and people.', patron: /adjectives/ } },
  { id: 'adverbios', nombre: 'Palabras útiles', emoji: '🧩', desc: 'Adverbios y palabras que ayudan a hablar mejor.', patron: /adverbios/,
    en: { nombre: 'Useful words', desc: 'Adverbs and words that help us speak better.', patron: /adverbs|useful/ } }
];

// En inglés se muestran el nombre y la descripción en inglés (el id es el mismo en los dos idiomas)
const publica = (c, idioma = 'es') => {
  const { patron, en, ...resto } = c;
  return idioma === 'en' ? { ...resto, nombre: en.nombre, desc: en.desc } : resto;
};

/** Categoría para un título de sección, o null si no tiene (ej. "Palabras largas"). */
export function categoriaDeTitulo(titulo, idioma = 'es') {
  if (idioma === 'en') {
    const t = normalizar(titulo).replace(/^more\s+/, '').trim();
    return CATEGORIAS.find(c => c.en.patron.test(t))?.id ?? null;
  }
  const t = normalizar(titulo).replace(/^mas\s+/, '').trim();
  return CATEGORIAS.find(c => c.patron.test(t))?.id ?? null;
}

/** Lee el texto de la lista y devuelve Map id → [palabras exactas, sin repetir, en orden alfabético]. */
export function leerCategorias(texto, idioma = 'es') {
  const mapa = new Map(CATEGORIAS.map(c => [c.id, new Set()]));
  let actual = null;
  for (const bruta of String(texto).split(/\r?\n/)) {
    const linea = bruta.trim();
    if (!linea) continue;
    if (linea.startsWith('#')) {
      if (/lote 3|batch 3/i.test(linea)) break;             // a partir de aquí no hay temas
      const titulo = linea.match(/^#\s*-{3,}\s*(.+?)\s*(?:\(\d+\))?\s*-*\s*$/);
      if (titulo) actual = categoriaDeTitulo(titulo[1], idioma);
      continue;
    }
    if (actual) mapa.get(actual).add(exacta(linea));
  }
  const orden = (a, b) => normalizar(a).localeCompare(normalizar(b), idioma) || a.localeCompare(b, idioma);
  return new Map([...mapa].map(([id, s]) => [id, [...s].sort(orden)]));
}

/**
 * @param {object} o
 * @param {string} [o.ruta]   archivo de palabras (data/palabras-comunes.txt)
 * @param {string} [o.texto]  o el texto directamente (para las pruebas)
 */
export function crearCategorias({ ruta, texto, idioma = 'es' } = {}) {
  let palabras = new Map();
  try {
    palabras = leerCategorias(texto ?? fs.readFileSync(ruta, 'utf8'), idioma);
  } catch (err) {
    console.warn('[CATEGORÍAS] No se pudo leer la lista de palabras:', err.message);
  }
  return {
    lista: () => CATEGORIAS.map(c => publica(c, idioma)),
    info: id => {
      const c = CATEGORIAS.find(x => x.id === id);
      return c ? publica(c, idioma) : null;
    },
    palabrasDe: id => palabras.get(id) ?? []
  };
}
