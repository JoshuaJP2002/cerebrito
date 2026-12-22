/* =========================================================
   Cerebrito — Juegos de palabras
   - 5 juegos: ¿Qué significa?, Completa la palabra, El ahorcado,
     Ordena las letras y ¿De qué país es la bandera?
   - XP, niveles, racha de días y récords (por ahora se guardan en
     este dispositivo; cuando haya cuentas se guardarán en el servidor).
   - Algunos juegos son Premium (ver PLAN y JUEGOS abajo).
   ========================================================= */
window.CerebritoJuegos = function crearJuegos({ $, esc, getJSON, estado, palabrasLocales, apiBase = '', confeti = () => {}, toast = () => {}, abrirPalabra = null, abrirPais = null, hablar = null }) {

  // ---------- Configuración ----------
  // Cuando existan las cuentas, "premium" vendrá del servidor según el usuario.
  // MODO PRUEBA: en tu computadora (npm run dev → localhost) todo el Premium está desbloqueado
  // para poder probarlo. En la página publicada sigue bloqueado.
  const EN_MI_COMPU = ['localhost', '127.0.0.1', '[::1]'].includes(globalThis.location?.hostname);
  // Premium: en tu computadora siempre; en la web, si la cuenta tiene Premium
  const PLAN = { get premium() { return EN_MI_COMPU || Boolean(window.CerebritoSesion?.premium); } };
  // Idioma de la página: en inglés, los juegos usan el diccionario de inglés y el curso va al revés (aprender español)
  const L = window.L || (es => es);
  const EN = Boolean(window.Idioma?.en);
  const VOZ = EN ? 'en-US' : 'es-ES';                 // voz de las palabras de los juegos
  const META = EN ? 'es' : 'en';                       // idioma que se aprende en el Traductor veloz
  const VOZ_META = EN ? 'es-MX' : 'en-US';
  const conLang = ruta => (EN ? `${ruta}${ruta.includes('?') ? '&' : '?'}lang=en` : ruta);
  const RONDAS = 8;          // preguntas por partida (el ahorcado usa 5 palabras)
  const XP_ACIERTO = 10;
  const XP_FINAL = 20;       // por terminar una partida
  const XP_DIARIO = 15;      // primera partida del día
  const XP_CON_PISTA = 5;    // acierto usando la pista

  const JUEGOS = [
    { id: 'quiz', emoji: '🧠', nombre: L('¿Qué significa?', 'What does it mean?'), desc: L('Lee la palabra y elige la definición correcta.', 'Read the word and choose the right definition.'), premium: false, color: 'rosa' },
    { id: 'completar', emoji: '✏️', nombre: L('Completa la palabra', 'Complete the word'), desc: L('Toca las letras que faltan en la palabra.', 'Tap the letters missing from the word.'), premium: false, color: 'menta', camino: true },
    { id: 'ahorcado', emoji: '🎈', nombre: L('El ahorcado', 'Balloon hangman'), desc: L('Adivina la palabra antes de que se revienten los globos.', 'Guess the word before the balloons pop.'), premium: false, color: 'cielo', camino: true },
    { id: 'ordenar', emoji: '🔀', nombre: L('Ordena las letras', 'Unscramble the letters'), desc: L('Las letras se mezclaron. ¡Ponlas en orden!', 'The letters got mixed up. Put them in order!'), premium: true, color: 'lila', camino: true },
    { id: 'banderas', emoji: '🚩', nombre: L('¿De qué país es?', 'Which country is it?'), desc: L('Mira la bandera y adivina el país.', 'Look at the flag and guess the country.'), premium: true, color: 'durazno', camino: true },
    { id: 'dictado', emoji: '🎧', nombre: L('Escucha y escribe', 'Listen and write'), desc: L('Cerebrito dice una palabra y tú la escribes.', 'Cerebrito says a word and you write it.'), premium: true, color: 'cielo', camino: true },
    { id: 'capitales', emoji: '🏛️', nombre: L('Capitales del mundo', 'World capitals'), desc: L('Elige la capital de cada país.', 'Choose the capital of each country.'), premium: true, color: 'durazno', camino: true },
    { id: 'traductor', emoji: '🌍', nombre: L('Traductor veloz', 'Speedy translator'), desc: L('Aprende inglés paso a paso: palabras, el verbo to be y frases.', 'Learn Spanish step by step: words, the verbs ser and estar, and sentences.'), premium: true, color: 'menta', camino: true }
  ];

  const IDIOMAS = EN ? {
    es: { nombre: 'Spanish', voz: 'es-MX' }, fr: { nombre: 'French', voz: 'fr-FR' }, pt: { nombre: 'Portuguese', voz: 'pt-BR' },
    it: { nombre: 'Italian', voz: 'it-IT' }, de: { nombre: 'German', voz: 'de-DE' }
  } : {
    en: { nombre: 'inglés', voz: 'en-US' }, fr: { nombre: 'francés', voz: 'fr-FR' }, pt: { nombre: 'portugués', voz: 'pt-BR' },
    it: { nombre: 'italiano', voz: 'it-IT' }, de: { nombre: 'alemán', voz: 'de-DE' }
  };

  // ---------- Camino de niveles (como las secciones de Duolingo) ----------
  // 20 secciones de aventura, 3 niveles cada una. Cada sección tiene su propio diseño (ver .tema-N en el CSS).
  // Para pasar un nivel hay que acertar al menos el 60 %.
  const TEMAS = [
    { nombre: 'Jardín de las Letras', icono: '🌱', desc: 'Las primeras palabras brotan como flores.', deco: ['🌼', '🦋', '🌷', '🐞'] },
    { nombre: 'Bosque Encantado', icono: '🌳', desc: 'Entre árboles mágicos se esconden palabras.', deco: ['🍄', '🦉', '🍃', '🦊'] },
    { nombre: 'Playa del Sol', icono: '🏖️', desc: 'Arena, olas y palabras para descubrir.', deco: ['🐚', '🦀', '🌴', '⛱️'] },
    { nombre: 'Río Cristalino', icono: '🏞️', desc: 'Sigue la corriente de las palabras.', deco: ['🐟', '🪷', '💧', '🐸'] },
    { nombre: 'Granja Alegre', icono: '🐄', desc: 'Los animales de la granja te ayudan.', deco: ['🐔', '🌻', '🐷', '🚜'] },
    { nombre: 'Selva Misteriosa', icono: '🐒', desc: 'Palabras salvajes entre lianas.', deco: ['🦜', '🌺', '🐸', '🌿'] },
    { nombre: 'Desierto Dorado', icono: '🏜️', desc: 'Cruza las dunas con tu ingenio.', deco: ['🌵', '🐪', '☀️', '🦎'] },
    { nombre: 'Montaña Nevada', icono: '🏔️', desc: 'Sube a la cima entre copos de nieve.', deco: ['❄️', '⛄', '🐧', '🌨️'] },
    { nombre: 'Cueva de Cristales', icono: '💎', desc: 'Palabras que brillan en la oscuridad.', deco: ['💎', '🦇', '✨', '🔦'] },
    { nombre: 'Fondo del Mar', icono: '🐠', desc: 'Bucea hasta las palabras más profundas.', deco: ['🐙', '🫧', '🐚', '🐢'] },
    { nombre: 'Ciudad de los Libros', icono: '📚', desc: 'Cada edificio guarda una historia.', deco: ['📖', '✏️', '🏛️', '🔖'] },
    { nombre: 'Pueblo de los Dulces', icono: '🍭', desc: 'Palabras dulces como caramelos.', deco: ['🍬', '🧁', '🍩', '🍪'] },
    { nombre: 'Castillo Real', icono: '🏰', desc: 'Demuestra que eres de la realeza.', deco: ['👑', '🛡️', '🐉', '⚔️'] },
    { nombre: 'Isla Pirata', icono: '🏴‍☠️', desc: 'Busca el tesoro escondido.', deco: ['🦜', '⚓', '🗺️', '💰'] },
    { nombre: 'Volcán de Fuego', icono: '🌋', desc: 'Solo los valientes llegan hasta aquí.', deco: ['🔥', '🪨', '🦖', '💥'] },
    { nombre: 'Valle de los Dinosaurios', icono: '🦕', desc: 'Palabras gigantes de otra época.', deco: ['🦖', '🌿', '🥚', '🌋'] },
    { nombre: 'Reino de las Nubes', icono: '☁️', desc: 'Vuela alto entre arcoíris.', deco: ['🎈', '🌈', '🕊️', '🪁'] },
    { nombre: 'Estación Espacial', icono: '🚀', desc: 'Despega hacia las palabras del espacio.', deco: ['🪐', '🛰️', '⭐', '👩‍🚀'] },
    { nombre: 'Galaxia Brillante', icono: '🌌', desc: 'Entre estrellas y cometas.', deco: ['🌟', '☄️', '👽', '🌙'] },
    { nombre: 'Palacio del Saber', icono: '👑', desc: 'La última prueba de un verdadero cerebrito.', deco: ['🏆', '🎓', '✨', '📜'] }
  ];
  // Las mismas secciones en inglés (nombre y descripción, en el mismo orden)
  const TEMAS_EN = [
    ['Garden of Letters', 'The first words bloom like flowers.'], ['Enchanted Forest', 'Words hide among magic trees.'],
    ['Sunny Beach', 'Sand, waves and words to discover.'], ['Crystal River', 'Follow the stream of words.'],
    ['Happy Farm', 'The farm animals help you.'], ['Mystery Jungle', 'Wild words among the vines.'],
    ['Golden Desert', 'Cross the dunes with your wits.'], ['Snowy Mountain', 'Climb to the top among snowflakes.'],
    ['Crystal Cave', 'Words that shine in the dark.'], ['Under the Sea', 'Dive down to the deepest words.'],
    ['City of Books', 'Every building holds a story.'], ['Candy Town', 'Words as sweet as candy.'],
    ['Royal Castle', 'Show that you are royalty.'], ['Pirate Island', 'Look for the hidden treasure.'],
    ['Fire Volcano', 'Only the brave make it here.'], ['Dinosaur Valley', 'Giant words from another time.'],
    ['Cloud Kingdom', 'Fly high among rainbows.'], ['Space Station', 'Blast off to space words.'],
    ['Shining Galaxy', 'Among stars and comets.'], ['Palace of Knowledge', 'The final test of a true Cerebrito.']
  ];
  if (EN) TEMAS.forEach((t, i) => { [t.nombre, t.desc] = TEMAS_EN[i]; });
  const TEMAS_OSCUROS = [2, 9, 10, 11, 12, 14, 15, 16, 18, 19];   // banner oscuro con letras blancas
  const SECCIONES_GRATIS = 5;       // en los juegos gratis, estas primeras secciones no son Premium
  const NIVELES_POR_SECCION = 3;
  const SECCIONES = TEMAS.map((t, i) => ({
    ...t,
    tema: i + 1,
    oscuro: TEMAS_OSCUROS.includes(i + 1),
    niveles: Array.from({ length: NIVELES_POR_SECCION }, (_, k) => i * NIVELES_POR_SECCION + k + 1),
    premium: i >= SECCIONES_GRATIS
  }));
  const TOTAL_NIVELES = SECCIONES.length * NIVELES_POR_SECCION;
  const RONDAS_NIVEL = 5;

  // Dificultad de cada nivel: va subiendo poco a poco del nivel 1 al último
  function configNivel(id, nivel) {
    if (!nivel || nivel < 1 || nivel > TOTAL_NIVELES) return {};
    const t = (nivel - 1) / (TOTAL_NIVELES - 1);   // 0 = primer nivel, 1 = último
    if (id === 'completar') {
      const min = Math.round(4 + t * 6);
      return { n: RONDAS_NIVEL, min, max: min + 1 + Math.round(t * 2), ocultas: 1 + Math.floor(t * 3.99), teclas: 5 + Math.round(t * 6) };
    }
    if (id === 'ahorcado') {
      const min = Math.round(4 + t * 7);
      return { n: 3 + Math.floor(t * 2.99), min, max: min + 1 + Math.round(t * 2), vidas: Math.max(4, 6 - Math.floor(t * 3)) };
    }
    if (id === 'ordenar') {
      const min = Math.round(4 + t * 6);
      return { n: RONDAS_NIVEL, min, max: min + Math.round(t * 2) };
    }
    if (id === 'banderas' || id === 'capitales') {
      return { n: RONDAS_NIVEL, opciones: 3 + Math.round(t * 3), modo: t < 0.1 ? 'lejos' : t < 0.35 ? 'azar' : 'cerca' };
    }
    if (id === 'dictado') {
      const min = Math.round(3 + t * 7);
      // Desde la sección 6 las tildes cuentan para acertar (en inglés no hay tildes)
      return { n: RONDAS_NIVEL, min, max: min + 1 + Math.round(t * 2), tildes: !EN && t >= 0.25 };
    }
    if (id === 'traductor') {
      // Secciones con curso de inglés (public/js/curso-ingles.js); el resto, palabras variadas solo en inglés
      const seccion = Math.floor((nivel - 1) / NIVELES_POR_SECCION);
      if (curso()[seccion]) return { n: RONDAS_NIVEL, curso: true, seccion, paso: (nivel - 1) % NIVELES_POR_SECCION, opciones: seccion < 5 ? 3 : 4 };
      return { n: RONDAS_NIVEL, min: 3, max: 6 + Math.round(t * 6), opciones: 4, idiomas: [META] };
    }
    return {};
  }
  const curso = () => globalThis.window?.CURSO_INGLES || [];
  const seccionDe = n => SECCIONES.find(s => s.niveles.includes(n));
  const nivelBloqueadoPremium = n => Boolean(seccionDe(n)?.premium) && !PLAN.premium;
  const estrellasPor = (aciertos, total) => {
    const r = total ? aciertos / total : 0;
    return r >= 1 ? 3 : r >= 0.8 ? 2 : r >= 0.6 ? 1 : 0;
  };

  const TITULOS = EN ? [
    [1, 'Little Seed', '🌱'], [3, 'Curious Reader', '📖'], [5, 'Word Explorer', '🧭'],
    [8, 'Junior Sage', '🦉'], [12, 'Word Master', '🏆'], [16, 'Cerebrito Legend', '👑']
  ] : [
    [1, 'Semillita', '🌱'], [3, 'Lector curioso', '📖'], [5, 'Explorador de palabras', '🧭'],
    [8, 'Sabio junior', '🦉'], [12, 'Maestro de palabras', '🏆'], [16, 'Leyenda Cerebrito', '👑']
  ];

  // ---------- Utilidades ----------
  const contenedor = () => $('#juegos');
  const mezclar = lista => {
    const a = [...lista];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const azar = lista => lista[Math.floor(Math.random() * lista.length)];
  // Letra "base": sin tildes ni diéresis, pero la ñ se queda como ñ
  const base = c => {
    const m = String(c).toLowerCase();
    return m === 'ñ' ? 'ñ' : m.normalize('NFD').replace(/[̀-ͯ]/g, '');
  };
  const baseTexto = t => [...String(t)].map(base).join('');
  const letras = p => [...p.toLowerCase()];
  const mascota = (estadoM, tam = 72) => (window.Mascota ? window.Mascota.svg(estadoM, { tamano: tam }) : '🧠');

  // Tapa la palabra (y su familia) dentro de la pista, para no regalar la respuesta
  // ¿"t" es la misma palabra o de su familia? (perro → perros, perrito; pero no "personas")
  function esFamilia(t, palabra) {
    const w = baseTexto(palabra), b = baseTexto(t);
    if ([...w].length <= 5) return b === w || b === `${w}s` || b === `${w}es`;
    return b.startsWith(w.slice(0, [...w].length - 2));
  }
  function taparPalabra(texto, palabra) {
    return String(texto).replace(/\p{L}+/gu, t => (esFamilia(t, palabra) ? '＿＿＿' : t));
  }

  /**
   * Definición corta y sin sujeto, para opciones y pistas:
   * - solo la primera oración
   * - quita el inicio tipo "La fruta es…", "Un perro es…", "Fruta: …"
   * - tapa la palabra (y su familia) si aparece en otra parte
   */
  /** Inglés: "A dog is an animal…" → "An animal…"; "A pet animal that barks." → "Pet animal that barks." */
  function definicionCortaEn(texto, palabra) {
    let t = String(texto).trim().split(/(?<=[.!?])\s+/)[0];
    const sujeto = t.match(/^\s*((?:(?:a|an|the)\s+)?(?:\p{L}+\s+){0,3}?\p{L}+)\s*(?::|,?\s+(is|are|was|were|means)\b)\s*/iu);
    if (sujeto && (/^(?:a|an|the)\s/i.test(sujeto[1]) || sujeto[1].split(/\s+/).some(w => esFamilia(w, palabra)))) {
      const verbo = (sujeto[2] || '').toLowerCase();
      const resto = t.slice(sujeto[0].length);
      t = ['is', 'are', 'was', 'were'].includes(verbo) ? `${verbo} ${resto}` : resto;
    } else {
      t = t.replace(/^\s*(?:a|an|the)\s+/i, '');
    }
    t = taparPalabra(t, palabra).trim();
    if (!t) return taparPalabra(texto, palabra);
    t = t.charAt(0).toUpperCase() + t.slice(1);
    return /[.!?…]$/.test(t) ? t : `${t}.`;
  }

  function definicionCorta(texto, palabra) {
    if (EN) return definicionCortaEn(texto, palabra);
    let t = String(texto).trim().split(/(?<=[.!?])\s+/)[0];
    // Sujeto al principio (hasta 4 palabras): "Una cosa importante es…", "Un guía es…", "Fruta: …"
    const NO = '(?!(?:que|cuando|si|porque|donde|y|o)\\b)';
    const sujeto = t.match(new RegExp(
      `^\\s*((?:(?:el|la|los|las|lo|un|una|unos|unas)\\s+)?(?:${NO}\\p{L}+\\s+){0,3}?${NO}\\p{L}+)` +
      `\\s*(?::|,?\\s+(es|son|era|eran|significa|quiere decir|se refiere a)\\b)\\s*`, 'iu'));
    let quitado = false;
    if (sujeto) {
      const frase = sujeto[1];
      const conArticulo = /^(?:el|la|los|las|lo|un|una|unos|unas)\s/i.test(frase);
      const tieneLaPalabra = frase.split(/\s+/).some(w => esFamilia(w, palabra));
      if (conArticulo || tieneLaPalabra) {
        const verbo = (sujeto[2] || '').toLowerCase();
        const resto = t.slice(sujeto[0].length);
        // "… es una cosa que…" → "Es una cosa que…"
        t = ['es', 'son', 'era', 'eran'].includes(verbo) ? `${verbo} ${resto}` : resto;
        quitado = true;
      }
    }
    // Sin artículo suelto al principio: "Un traje de baño…" → "Traje de baño…"
    if (!quitado) t = t.replace(/^\s*(?:el|la|los|las|un|una|unos|unas)\s+(?!que\b)/iu, '');
    t = taparPalabra(t, palabra).trim();
    if (!t) return taparPalabra(texto, palabra);
    t = t.charAt(0).toUpperCase() + t.slice(1);
    return /[.!?…]$/.test(t) ? t : `${t}.`;
  }

  // ---------- Progreso: XP, nivel, racha ----------
  const CLAVE = 'cerebrito:progreso';
  const hoy = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const ayer = () => { const d = new Date(); d.setDate(d.getDate() - 1); return hoy(d); };

  function leerProgreso() {
    const vacio = { xp: 0, partidas: 0, aciertos: 0, racha: { dias: 0, ultimo: '' }, records: {} };
    try { return { ...vacio, ...JSON.parse(localStorage.getItem(CLAVE)) }; } catch { return vacio; }
  }
  function guardarProgreso(p) {
    try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch { /* sin almacenamiento */ }
  }

  const xpPara = n => 100 + (n - 1) * 50;   // XP para pasar del nivel n al n+1
  function nivelDe(xp) {
    let n = 1, resto = xp;
    while (resto >= xpPara(n)) { resto -= xpPara(n); n++; }
    const [, titulo, icono] = [...TITULOS].reverse().find(([desde]) => n >= desde);
    return { nivel: n, actual: resto, meta: xpPara(n), titulo, icono };
  }
  const rachaVisible = p => (p.racha.ultimo === hoy() || p.racha.ultimo === ayer() ? p.racha.dias : 0);

  /** Suma lo ganado en una partida. Devuelve el detalle para la pantalla final. */
  function registrarPartida(juego, { xp, aciertos, total }) {
    const p = leerProgreso();
    const antes = nivelDe(p.xp);
    let bonoDiario = 0;
    if (p.racha.ultimo !== hoy()) {
      p.racha.dias = p.racha.ultimo === ayer() ? p.racha.dias + 1 : 1;
      p.racha.ultimo = hoy();
      bonoDiario = XP_DIARIO;
    }
    const ganado = xp + XP_FINAL + bonoDiario;
    p.xp += ganado;
    p.partidas++;
    p.aciertos += aciertos;
    const record = (p.records[juego] || 0) < aciertos;
    if (record) p.records[juego] = aciertos;
    guardarProgreso(p);
    const despues = nivelDe(p.xp);
    return { ganado, xpJuego: xp, bonoDiario, record, subioNivel: despues.nivel > antes.nivel, nivel: despues, racha: p.racha.dias, aciertos, total };
  }

  // ---------- De dónde salen las palabras ----------
  async function pedirPalabras(n, { min = 3, max = 12 } = {}) {
    if (estado().modo === 'servidor') {
      try {
        const r = await getJSON(conLang(`/api/juegos/palabras?n=${n}&min=${min}&max=${max}`));
        if (r.ok && r.body.palabras.length >= Math.min(n, 4)) return r.body.palabras;
      } catch { /* usa las locales */ }
    }
    return mezclar(palabrasLocales().filter(w => w.aptaNinos !== false && w.simple &&
      !/[\s-]/.test(w.palabra) && [...w.palabra].length >= min && [...w.palabra].length <= max)).slice(0, n);
  }

  let cachePaises = null;
  async function pedirPaises() {
    if (cachePaises) return cachePaises;
    if (estado().modo !== 'servidor') return [];
    try {
      const r = await getJSON(conLang('/api/paises'));
      if (r.ok) cachePaises = r.body.paises;
    } catch { /* sin conexión */ }
    return cachePaises || [];
  }

  // ---------- Armar las rondas de cada juego ----------
  async function rondasQuiz() {
    // Se piden más palabras de las necesarias para quedarse con las de definición más corta
    const todas = await pedirPalabras(30, { min: 3, max: 14 });
    const ps = todas
      .map(p => ({ ...p, corta: definicionCorta(p.simple, p.palabra) }))
      .sort((a, b) => (a.corta.length > 110) - (b.corta.length > 110))
      .slice(0, RONDAS + 12);
    const preguntas = mezclar(ps.slice(0, Math.min(RONDAS, ps.length - 3)));
    return preguntas.map(p => {
      const otras = mezclar(ps.filter(o => o.palabra !== p.palabra && o.corta !== p.corta)).slice(0, 3);
      return { palabra: p, opciones: mezclar([p, ...otras]).map(o => ({ texto: o.corta, ok: o === p })) };
    });
  }

  // Si no hay suficientes palabras del largo pedido, completa con otras
  async function palabrasPara(n, min, max) {
    let ps = await pedirPalabras(n, { min, max });
    if (ps.length < n) {
      const extra = await pedirPalabras(n * 2, { min: 3, max: 14 });
      ps = [...ps, ...extra.filter(e => !ps.some(x => x.palabra === e.palabra))].slice(0, n);
    }
    return ps;
  }

  async function rondasCompletar({ n = RONDAS, min = 4, max = 9, ocultas: fijas = null, teclas: totalTeclas = 6 } = {}) {
    const ps = await palabrasPara(n, min, max);
    return ps.map(p => {
      const ls = letras(p.palabra);
      const posibles = ls.map((l, i) => i).filter(i => i > 0 && /[a-zñ]/.test(ls[i]));
      const cuantas = Math.min(posibles.length, fijas ?? (ls.length <= 5 ? 1 : ls.length <= 7 ? 2 : 3));
      const ocultas = mezclar(posibles).slice(0, cuantas).sort((a, b) => a - b);
      const señuelos = mezclar([...'aeiourslnmtcdpbgf'].filter(l => !ocultas.some(i => ls[i] === l))).slice(0, Math.max(2, totalTeclas - cuantas));
      const teclas = mezclar([...ocultas.map(i => ls[i]), ...señuelos]).map((l, id) => ({ id, l, usada: false }));
      return { palabra: p, ls, ocultas, llenas: 0, errores: 0, teclas };
    });
  }

  async function rondasAhorcado({ n = 5, min = 4, max = 10, vidas = 6 } = {}) {
    const ps = await palabrasPara(n, min, max);
    return ps.map(p => ({ palabra: p, ls: letras(p.palabra), probadas: [], vidas, vidasMax: vidas }));
  }

  async function rondasOrdenar({ n = RONDAS, min = 4, max = 9 } = {}) {
    const ps = await palabrasPara(n, min, max);
    return ps.map(p => {
      const ls = letras(p.palabra);
      let fichas = mezclar(ls.map((l, id) => ({ id, l })));
      for (let k = 0; k < 5 && fichas.map(f => f.l).join('') === ls.join(''); k++) fichas = mezclar(fichas);
      return { palabra: p, ls, fichas, elegidas: [], errores: 0 };
    });
  }

  async function rondasBanderas({ n = RONDAS, opciones = 4, modo = 'cerca' } = {}) {
    const todos = await pedirPaises();
    if (todos.length < 6) return [];
    return mezclar(todos).slice(0, n).map(p => {
      const resto = todos.filter(o => o.codigo !== p.codigo);
      const cerca = resto.filter(o => o.continente === p.continente);
      const lejos = resto.filter(o => o.continente !== p.continente);
      const fuente = modo === 'cerca' ? cerca : modo === 'lejos' ? lejos : resto;
      const otros = mezclar(fuente.length >= opciones - 1 ? fuente : resto).slice(0, opciones - 1);
      return { pais: p, opciones: mezclar([p, ...otros]).map(o => ({ texto: o.nombre, ok: o === p })) };
    });
  }

  async function rondasCapitales({ n = RONDAS, opciones = 4, modo = 'cerca' } = {}) {
    const conCapital = (await pedirPaises()).filter(p => p.capital && p.capital !== '—');
    // Preferimos los países con datos ya verificados (capital en español); si no hay suficientes, todos
    const verificados = conCapital.filter(p => p.listo);
    const todos = verificados.length >= 20 ? verificados : conCapital;
    if (todos.length < 6) return [];
    return mezclar(todos).slice(0, n).map(p => {
      const resto = todos.filter(o => o.codigo !== p.codigo && baseTexto(o.capital) !== baseTexto(p.capital));
      const cerca = resto.filter(o => o.continente === p.continente);
      const lejos = resto.filter(o => o.continente !== p.continente);
      const fuente = modo === 'cerca' ? cerca : modo === 'lejos' ? lejos : resto;
      const otros = mezclar(fuente.length >= opciones - 1 ? fuente : resto).slice(0, opciones - 1);
      return { pais: p, opciones: mezclar([p, ...otros]).map(o => ({ texto: o.capital, ok: o === p })) };
    });
  }

  async function rondasDictado({ n = RONDAS, min = 3, max = 8, tildes = false } = {}) {
    const ps = await palabrasPara(n, min, max);
    return ps.map(p => ({ palabra: p, tildes, intentos: 0, intento: '' }));
  }

  /**
   * Rondas del curso de inglés. "paso" es el nivel dentro de la sección:
   * 0 = elegir la traducción (con emoji) · 1 = al revés y escuchar · 2 = completar y ordenar frases + repaso
   */
  function rondasCurso({ n = RONDAS_NIVEL, seccion = 0, paso = 0, opciones = 3 }) {
    const C = curso();
    const sec = C[seccion];
    if (!sec) return [];
    const conVoz = Boolean(hablar) && 'speechSynthesis' in (globalThis.window || {});
    const vocab = sec.vocab.map(([es, en, emoji]) => ({ es, en, emoji }));
    const elegir = (item, pool, campo) => mezclar([item, ...mezclar(pool.filter(x => x[campo].toLowerCase() !== item[campo].toLowerCase())).slice(0, opciones - 1)])
      .map(x => ({ texto: x[campo], ok: x === item }));
    // Modos: 'es-en' = se ve en español y se elige en inglés · 'en-es' = al revés · 'escuchar' = se oye el idioma
    // que se aprende y se elige en el propio. En español se aprende inglés; en inglés, español.
    const campoOpciones = modo => (modo === 'es-en' ? 'en' : modo === 'en-es' ? 'es' : (EN ? 'en' : 'es'));
    const deVocab = (modo, item, pool = vocab) => ({ modo, item, idioma: META, opciones: elegir(item, pool, campoOpciones(modo)) });
    const APRENDER = EN ? 'en-es' : 'es-en';           // de mi idioma al que aprendo
    const ENTENDER = EN ? 'es-en' : 'en-es';           // del que aprendo al mío
    const completar = ([frase, ops, correcta, es]) => ({
      modo: 'completar', item: { frase, correcta, es, en: frase.replace('___', correcta) }, idioma: 'en',
      opciones: mezclar(ops).map(t => ({ texto: t, ok: t === correcta }))
    });
    // Se ordenan las palabras de la frase en el idioma que se aprende
    const ordenar = ([en, es]) => {
      const frase = EN ? es : en;
      const ls = frase.split(' ');
      let fichas = mezclar(ls.map((l, id) => ({ id, l })));
      for (let k = 0; k < 5 && fichas.map(f => f.l).join(' ') === frase; k++) fichas = mezclar(fichas);
      return { modo: 'ordenar', item: { en, es }, idioma: META, ls, fichas, elegidas: [], errores: 0 };
    };
    const items = mezclar(vocab);
    let rondas;
    if (paso === 0) {
      rondas = items.slice(0, n).map(it => deVocab(APRENDER, it));
    } else if (paso === 1) {
      const modos = [APRENDER, ENTENDER, ENTENDER, conVoz ? 'escuchar' : ENTENDER, conVoz ? 'escuchar' : ENTENDER];
      rondas = items.slice(0, n).map((it, k) => deVocab(modos[k % modos.length], it));
    } else {
      // "Completar la frase" son frases en inglés: en la página en inglés se cambian por más vocabulario
      const comp = EN ? [] : mezclar(sec.completar || []).slice(0, 2).map(completar);
      const ord = mezclar(sec.ordenar || []).slice(0, 2).map(ordenar);
      const extra = comp.length ? [] : items.slice(0, 2).map(it => deVocab(ENTENDER, it));
      // Repaso: una pregunta de la sección anterior para no olvidar
      const previa = C[seccion - 1];
      const repaso = previa
        ? [deVocab(APRENDER, azar(previa.vocab.map(([es, en, emoji]) => ({ es, en, emoji }))), previa.vocab.map(([es, en, emoji]) => ({ es, en, emoji })))]
        : items.slice(2, 3).map(it => deVocab(APRENDER, it));
      if (repaso[0]) repaso[0].repaso = true;
      // El repaso de otra sección usa sus propias opciones (se arman con su vocabulario)
      rondas = [...comp, ...extra, ...ord, ...repaso].slice(0, n);
    }
    return rondas;
  }

  async function rondasTraductor({ n = RONDAS, min = 3, max = 10, opciones = 4, idiomas = [META], curso: esCurso = false, seccion = 0, paso = 0 } = {}) {
    if (esCurso) return rondasCurso({ n, seccion, paso, opciones });
    const limpia = t => String(t || '').trim();
    const ps = (await palabrasPara(Math.min(30, n + 15), min, max)).filter(p => p.traducciones);
    const rondas = [];
    for (const p of ps) {
      if (rondas.length >= n) break;
      const idioma = azar(idiomas);
      const correcta = limpia(p.traducciones[idioma]);
      if (!correcta || correcta === '—') continue;
      const vistas = new Set([correcta.toLowerCase()]);
      const otras = [];
      for (const o of mezclar(ps)) {
        const t = limpia(o.traducciones?.[idioma]);
        if (!t || t === '—' || vistas.has(t.toLowerCase())) continue;
        vistas.add(t.toLowerCase());
        otras.push(t);
        if (otras.length >= opciones - 1) break;
      }
      if (otras.length < 2) continue;
      rondas.push({ palabra: p, idioma, opciones: mezclar([{ texto: correcta, ok: true }, ...otras.map(t => ({ texto: t, ok: false }))]) });
    }
    return rondas;
  }

  const ARMAR = {
    quiz: rondasQuiz, completar: rondasCompletar, ahorcado: rondasAhorcado, ordenar: rondasOrdenar, banderas: rondasBanderas,
    dictado: rondasDictado, capitales: rondasCapitales, traductor: rondasTraductor
  };

  // ---------- Estado de la partida ----------
  let partida = null;
  const juegoActual = () => JUEGOS.find(j => j.id === partida?.juego);
  const ronda = () => partida.rondas[partida.i];

  // Las barras se llenan con JavaScript (la seguridad del sitio bloquea style="" en el HTML)
  function llenarBarras() {
    contenedor().querySelectorAll('.jg-barra span[data-pct]').forEach(b => {
      requestAnimationFrame(() => { b.style.width = `${b.dataset.pct}%`; });
    });
  }

  // ---------- Pantalla principal de juegos ----------
  function tarjetaNivel() {
    const p = leerProgreso();
    const n = nivelDe(p.xp);
    const pct = Math.round((n.actual / n.meta) * 100);
    return `
      <section class="jg-nivel" aria-label="${L('Tu progreso', 'Your progress')}">
        <div class="jg-nivel-icono" aria-hidden="true">${n.icono}</div>
        <div class="jg-nivel-info">
          <p class="jg-nivel-titulo">${esc(n.titulo)} · ${L('Jugador nivel', 'Player level')} ${n.nivel}</p>
          <div class="jg-barra" role="progressbar" aria-label="${L('Experiencia para el siguiente nivel', 'Experience to the next level')}"
               aria-valuemin="0" aria-valuemax="${n.meta}" aria-valuenow="${n.actual}">
            <span data-pct="${pct}"></span>
          </div>
          <p class="jg-nivel-xp">${n.actual} / ${n.meta} XP ${L('para ser jugador nivel', 'to reach player level')} ${n.nivel + 1}</p>
        </div>
        <ul class="jg-stats">
          <li><strong>🔥 ${rachaVisible(p)}</strong><span>${rachaVisible(p) === 1 ? L('día seguido', 'day in a row') : L('días seguidos', 'days in a row')}</span></li>
          <li><strong>⭐ ${p.xp}</strong><span>${L('XP total', 'total XP')}</span></li>
          <li><strong>🎮 ${p.partidas}</strong><span>${L('partidas', 'games')}</span></li>
        </ul>
      </section>`;
  }

  function mostrarInicio() {
    partida = null;
    document.title = L('Juegos · Cerebrito', 'Games · Cerebrito');
    const p = leerProgreso();
    contenedor().innerHTML = `
      <div class="panel-head">
        <span class="titulo-ico" aria-hidden="true"><svg class="ico"><use href="#i-juegos"/></svg></span>
        <h1>${L('Juegos de palabras', 'Word games')}</h1>
        <p class="hero-sub">${L('Juega, aprende palabras nuevas y gana XP para subir de nivel.', 'Play, learn new words and earn XP to level up.')}</p>
      </div>
      ${tarjetaNivel()}
      <div class="jg-lista">
        ${JUEGOS.map(j => {
          const bloqueado = j.premium && !PLAN.premium;
          const record = p.records[j.id];
          const c = j.camino ? caminoDe(p, j.id) : null;
          const estrellas = c ? Object.values(c.estrellas).reduce((a, b) => a + b, 0) : 0;
          return `
          <button type="button" class="jg-tarjeta jg-${j.color}${bloqueado ? ' bloqueado' : ''}" ${j.camino ? `data-camino="${j.id}"` : `data-juego="${j.id}"`}>
            <span class="jg-tarjeta-emoji" aria-hidden="true">${j.emoji}</span>
            <span class="jg-tarjeta-texto">
              <span class="jg-etiqueta ${j.premium ? 'premium' : 'gratis'}">${j.premium ? (bloqueado ? '🔒 Premium' : '⭐ Premium') : L('Gratis', 'Free')}</span>
              <strong>${esc(j.nombre)}</strong>
              <span>${esc(j.desc)}</span>
              ${c ? `<small>🗺️ ${L('Nivel', 'Level')} ${Math.min(c.desbloqueado, TOTAL_NIVELES)} ${L('de', 'of')} ${TOTAL_NIVELES} · ⭐ ${estrellas} / ${TOTAL_NIVELES * 3}</small>`
                : record ? `<small>🏅 ${L('Récord', 'Record')}: ${record} ${record === 1 ? L('acierto', 'correct answer') : L('aciertos', 'correct answers')}</small>` : ''}
            </span>
          </button>`;
        }).join('')}
      </div>`;
    llenarBarras();
  }

  // ---------- Camino de niveles ----------
  function caminoDe(p, id) {
    const c = p.caminos?.[id] || {};
    return { desbloqueado: c.desbloqueado || 1, estrellas: c.estrellas || {} };
  }
  function guardarCamino(id, nivel, estrellas) {
    const p = leerProgreso();
    const c = caminoDe(p, id);
    const antes = c.estrellas[nivel] || 0;
    if (estrellas > antes) c.estrellas[nivel] = estrellas;
    let nuevo = false;
    if (estrellas > 0 && nivel === c.desbloqueado && nivel < TOTAL_NIVELES) { c.desbloqueado = nivel + 1; nuevo = true; }
    if (estrellas > 0 && nivel === TOTAL_NIVELES && c.desbloqueado === TOTAL_NIVELES) c.desbloqueado = TOTAL_NIVELES + 1;
    p.caminos = { ...(p.caminos || {}), [id]: c };
    guardarProgreso(p);
    return { nuevo, mejor: estrellas > antes };
  }
  const estrellasHTML = (n, clase = '') =>
    `<span class="jg-estrellas ${clase}" aria-label="${n} ${L('de 3 estrellas', 'of 3 stars')}">${[1, 2, 3].map(k => `<span class="${k <= n ? 'llena' : ''}">★</span>`).join('')}</span>`;

  const arriba = () => window.scrollTo({ top: 0 });
  // Forma de serpiente del camino: desplazamiento horizontal de cada nivel (en px de escritorio)
  const SERPIENTE = [0, 55, 75, 55, 0, -55, -75, -55];
  const desplazamiento = n => SERPIENTE[(n - 1) % SERPIENTE.length];
  const FILA = 120;  // alto de cada nivel en el camino (igual que en el CSS)

  // Dibuja el sendero curvo de una sección (SVG). "recorridos" = cuántos niveles (desde abajo) ya se alcanzaron.
  function sendero(niveles, recorridos, clase, completa = false) {
    const alto = niveles.length * FILA;
    // De arriba hacia abajo: el nivel más alto va primero
    const puntos = [...niveles].reverse().map((n, k) => ({ x: 150 + desplazamiento(n), y: k * FILA + 48 }));
    const trazo = pts => {
      if (!pts.length) return '';
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let k = 1; k < pts.length; k++) {
        const a = pts[k - 1], b = pts[k];
        d += ` C ${a.x} ${a.y + FILA / 2}, ${b.x} ${b.y - FILA / 2}, ${b.x} ${b.y}`;
      }
      return d;
    };
    // Se extiende hasta el borde de abajo (y arriba) para unirse con la sección vecina
    const completos = [{ x: puntos[0].x, y: 0 }, ...puntos, { x: puntos[puntos.length - 1].x, y: alto }];
    const hechos = recorridos > 0 ? completos.slice(completos.length - 1 - recorridos - (completa ? 1 : 0)) : [];
    return `
      <svg class="jg-sendero" viewBox="0 0 300 ${alto}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path class="jg-sendero-base" d="${trazo(completos)}" vector-effect="non-scaling-stroke"></path>
        ${hechos.length > 1 ? `<path class="jg-sendero-hecho${clase ? ` ${clase}` : ''}" d="${trazo(hechos)}" vector-effect="non-scaling-stroke"></path>` : ''}
      </svg>`;
  }

  function mostrarCamino(id) {
    partida = null;
    const j = JUEGOS.find(x => x.id === id);
    if (!j) return mostrarInicio();
    if (j.premium && !PLAN.premium) return mostrarPremium(j);
    document.title = `${j.nombre} · ${L('Juegos', 'Games')} · Cerebrito`;
    const c = caminoDe(leerProgreso(), id);
    const total = Object.values(c.estrellas).reduce((a, b) => a + b, 0);
    const todoHecho = c.desbloqueado > TOTAL_NIVELES;
    const frases = EN ? ['You can do it!', 'Go, champ!', 'Let’s go!', 'Keep it up!'] : ['¡Tú puedes!', '¡Vamos, campeón!', '¡A por ello!', '¡Sigamos!'];

    const acompanante = n => {
      const premium = nivelBloqueadoPremium(n);
      const texto = premium ? L('¡Lo que sigue es Premium!', 'What comes next is Premium!') : n === 1 ? L('¡Empecemos la aventura!', 'Let’s start the adventure!') : `${L(`¡Vamos al nivel ${n}!`, `On to level ${n}!`)} ${azar(frases)}`;
      const lado = desplazamiento(n) > 0 ? 'izq' : 'der';
      return `
        <div class="jg-acompanante lado-${lado}" aria-hidden="true">
          <span class="jg-acompanante-dialogo">${esc(texto)}</span>
          ${mascota('saludo', 72)}
        </div>`;
    };

    const tramo = (s, si) => {
      const premium = s.premium && !PLAN.premium;
      const hechos = s.niveles.filter(n => (c.estrellas[n] || 0) > 0 || n < c.desbloqueado).length;
      const estrellas = s.niveles.reduce((a, n) => a + (c.estrellas[n] || 0), 0);
      const recorridos = s.niveles.filter(n => n <= c.desbloqueado).length;
      return `
        <section class="jg-tramo tema-${s.tema}${s.oscuro ? ' tema-oscuro' : ''}${premium ? ' premium' : ''}" aria-label="${L('Sección', 'Section')} ${si + 1}: ${esc(s.nombre)}">
          <div class="jg-decos" aria-hidden="true">${s.deco.map((d, k) => `<span class="jg-deco d${k}">${d}</span>`).join('')}</div>
          <div class="jg-ruta">
            ${sendero(s.niveles, premium ? 0 : recorridos, '', !premium && s.niveles.every(n => n < c.desbloqueado))}
            <ol class="jg-nodos" reversed>
              ${[...s.niveles].reverse().map(n => {
                const est = c.estrellas[n] || 0;
                const estado = premium ? 'bloqueado premium' : (est > 0 || n < c.desbloqueado) ? 'hecho' : n === c.desbloqueado ? 'actual' : 'bloqueado';
                const etiqueta = estado.startsWith('bloqueado') ? `${L('Nivel', 'Level')} ${n}, ${L('bloqueado', 'locked')}` : `${L('Nivel', 'Level')} ${n}${estado === 'actual' ? L(', siguiente', ', next') : ''}, ${est} ${L('de 3 estrellas', 'of 3 stars')}`;
                return `
                <li class="jg-nodo-fila off${(n - 1) % SERPIENTE.length}">
                  ${n === c.desbloqueado && !todoHecho ? acompanante(n) : ''}
                  <button type="button" class="jg-nodo ${estado}" data-jugar="${id}" data-nivel="${n}" aria-label="${etiqueta}">
                    <span class="jg-nodo-num" aria-hidden="true">${estado.startsWith('bloqueado') ? '🔒' : n}</span>
                    ${estado === 'hecho' ? '<span class="jg-nodo-check" aria-hidden="true">✓</span>' : ''}
                  </button>
                  ${estado === 'actual' ? `<span class="jg-nodo-empezar" aria-hidden="true">${L('EMPEZAR', 'START')}</span>` : estrellasHTML(est)}
                </li>`;
              }).join('')}
            </ol>
          </div>
          <div class="jg-banner">
            <span class="jg-banner-icono" aria-hidden="true">${s.icono}</span>
            <div class="jg-banner-texto">
              <p class="jg-seccion-num">${L('Sección', 'Section')} ${si + 1}</p>
              <h2>${esc(s.nombre)}</h2>
              <p class="jg-seccion-desc">${id === 'traductor' && curso()[si] ? (EN ? `🇪🇸 ${esc(curso()[si].tituloEn || curso()[si].titulo)}` : `🇬🇧 ${esc(curso()[si].titulo)}`) : esc(s.desc)}</p>
            </div>
            <div class="jg-banner-avance">
              ${premium ? '<span class="jg-etiqueta premium">🔒 Premium</span>'
                : `<strong>${hechos}/${s.niveles.length}</strong><span>${L('niveles', 'levels')}</span><span class="jg-banner-estrellas">⭐ ${estrellas}/${s.niveles.length * 3}</span>`}
            </div>
          </div>
        </section>`;
    };

    contenedor().innerHTML = `
      <div class="jg-camino-cabecera">
        <button type="button" class="volver" data-accion="volver">${L('← Juegos', '← Games')}</button>
        <h1>${j.emoji} ${esc(j.nombre)}</h1>
        <p class="jg-cabecera-xp" aria-label="${total} ${L('de', 'of')} ${TOTAL_NIVELES * 3} ${L('estrellas', 'stars')}">⭐ ${total} / ${TOTAL_NIVELES * 3}</p>
      </div>
      <div class="jg-mapa">
        <div class="jg-meta${todoHecho ? ' lograda' : ''}">
          ${todoHecho ? `<div class="jg-meta-mascota" aria-hidden="true">${mascota('celebrando', 80)}</div>` : ''}
          <span class="jg-meta-icono" aria-hidden="true">🏆</span>
          <p><strong>${L('Meta', 'Goal')}</strong>${todoHecho ? L('¡Completaste todo el camino!', 'You completed the whole path!') : L(`Completa los ${TOTAL_NIVELES} niveles`, `Complete all ${TOTAL_NIVELES} levels`)}</p>
        </div>
        ${SECCIONES.map((s, si) => tramo(s, si)).reverse().join('')}
        <p class="jg-inicio">${L('🚩 Aquí empieza tu aventura', '🚩 Your adventure starts here')}</p>
      </div>`;

    // Ir directo al nivel donde va la persona
    const destino = contenedor().querySelector('.jg-nodo.actual, .jg-acompanante') || contenedor().querySelector(todoHecho ? '.jg-meta' : '.jg-inicio');
    requestAnimationFrame(() => destino?.scrollIntoView({ block: 'center' }));
  }

  function tocarNivel(id, n) {
    const c = caminoDe(leerProgreso(), id);
    if (nivelBloqueadoPremium(n)) return mostrarPremium(JUEGOS.find(x => x.id === id), { seccion: seccionDe(n) });
    if (n > c.desbloqueado) return toast(L('🔒 Completa el nivel anterior para desbloquear este.', '🔒 Complete the previous level to unlock this one.'));
    empezar(id, n);
  }

  function mostrarPremium(j, { seccion = null } = {}) {
    contenedor().innerHTML = `
      <div class="jg-panel jg-centro">
        <div class="mascota-dialogo">${mascota('pensando', 96)}</div>
        <span class="jg-etiqueta premium">🔒 Premium</span>
        <h2>${j.emoji} ${esc(j.nombre)}${seccion ? ` · ${esc(seccion.nombre)}` : ''}</h2>
        <p>${EN
          ? `${seccion ? `The <strong>${esc(seccion.nombre)}</strong> section` : 'This game'} is part of <strong>Cerebrito Premium</strong>.`
          : `${seccion ? `La sección <strong>${esc(seccion.nombre)}</strong>` : 'Este juego'} es parte de <strong>Cerebrito Premium</strong>.`}</p>
        <a class="btn-primary boton-premium" href="#/premium">${L('⭐ Ver Cerebrito Premium', '⭐ See Cerebrito Premium')}</a>
        <p class="muted">${L('¿Eres niño o niña? Pídele ayuda a un adulto para desbloquearlo.', 'Are you a kid? Ask an adult for help to unlock it.')}</p>
        ${seccion ? `<button type="button" class="btn-primary" data-camino="${j.id}">${L('🗺️ Volver al camino', '🗺️ Back to the path')}</button>`
          : `<button type="button" class="btn-primary" data-accion="volver">${L('← Volver a los juegos', '← Back to the games')}</button>`}
      </div>`;
  }

  // ---------- Empezar una partida ----------
  async function empezar(id, nivel = null) {
    const j = JUEGOS.find(x => x.id === id);
    if (!j) return mostrarInicio();
    if (j.premium && !PLAN.premium) return mostrarPremium(j);
    if (nivel && nivelBloqueadoPremium(nivel)) return mostrarPremium(j, { seccion: seccionDe(nivel) });
    if (id === 'dictado' && (!hablar || !('speechSynthesis' in window))) {
      contenedor().innerHTML = `
        <div class="jg-panel jg-centro">
          <div class="mascota-dialogo">${mascota('triste', 96)}</div>
          <h2>${L('Este navegador no puede hablar 🔇', 'This browser can’t speak 🔇')}</h2>
          <p class="muted">${L('Escucha y escribe necesita la voz del navegador. Prueba con Chrome, Edge o Safari.', 'Listen and write needs the browser’s voice. Try Chrome, Edge or Safari.')}</p>
          <button type="button" class="btn-primary" data-accion="volver">${L('← Volver a los juegos', '← Back to the games')}</button>
        </div>`;
      return;
    }
    contenedor().innerHTML = `<div class="loading" role="status"><div class="mascota-dialogo">${mascota('pensando', 96)}</div>${L('Preparando el juego', 'Getting the game ready')}<span class="dots"></span></div>`;
    const rondas = await ARMAR[id](nivel ? configNivel(id, nivel) : {});
    if (!rondas.length) {
      contenedor().innerHTML = `
        <div class="jg-panel jg-centro">
          <div class="mascota-dialogo">${mascota('triste', 96)}</div>
          <h2>${L('No pudimos preparar este juego', 'We couldn’t get this game ready')}</h2>
          <p class="muted">${['banderas', 'capitales'].includes(id) ? L('Este juego necesita conexión con el servidor.', 'This game needs a connection to the server.') : L('Aún no hay suficientes palabras. ¡Prueba más tarde!', 'There aren’t enough words yet. Try again later!')}</p>
          <button type="button" class="btn-primary" data-accion="volver">${L('← Volver a los juegos', '← Back to the games')}</button>
        </div>`;
      return;
    }
    partida = { juego: id, nivel, rondas, i: 0, aciertos: 0, xp: 0, combo: 0, respondida: false };
    pintar();
    arriba();
    alEmpezarRonda();
  }

  // ---------- Dibujar la ronda ----------
  function cabecera() {
    const j = juegoActual();
    const total = partida.rondas.length;
    return `
      <div class="jg-cabecera">
        ${partida.nivel ? `<button type="button" class="volver" data-camino="${j.id}">${L('← Camino', '← Path')}</button>`
          : `<button type="button" class="volver" data-accion="volver">${L('← Juegos', '← Games')}</button>`}
        <p class="jg-cabecera-titulo">${j.emoji} ${esc(j.nombre)}${partida.nivel ? ` · ${L('Nivel', 'Level')} ${partida.nivel}` : ''}</p>
        <p class="jg-cabecera-xp" aria-label="${L('XP ganado en esta partida', 'XP earned in this game')}">⭐ ${partida.xp} XP</p>
      </div>
      <div class="jg-progreso" aria-label="${L('Pregunta', 'Question')} ${partida.i + 1} ${L('de', 'of')} ${total}">
        ${partida.rondas.map((r, k) => `<span class="${k < partida.i ? 'hecha' : k === partida.i ? 'actual' : ''}${r.resultado === false ? ' fallada' : ''}"></span>`).join('')}
      </div>`;
  }

  const pista = r => `<p class="jg-pista">📖 ${esc(definicionCorta(r.palabra.simple, r.palabra.palabra))}</p>`;

  function cuerpo() {
    const r = ronda();
    switch (partida.juego) {
      case 'quiz': return `
        <p class="jg-pregunta">${L('¿Qué significa…', 'What does it mean…')}</p>
        <p class="jg-palabra"><span aria-hidden="true">${esc(r.palabra.emoji)}</span> ${esc(r.palabra.palabra)}?</p>
        <div class="jg-opciones">
          ${r.opciones.map((o, k) => `<button type="button" class="jg-opcion${partida.respondida ? (o.ok ? ' correcta' : r.elegida === k ? ' incorrecta' : '') : o.quitada ? ' quitada' : ''}"
              data-opcion="${k}" ${partida.respondida || o.quitada ? 'disabled' : ''}>${esc(o.texto)}</button>`).join('')}
        </div>`;

      case 'banderas': return `
        <p class="jg-pregunta">${L('¿De qué país es esta bandera?', 'Which country does this flag belong to?')}</p>
        <img class="jg-bandera" src="${apiBase}/banderas/${esc(r.pais.codigo2)}.svg" alt="${L('Bandera para adivinar', 'Flag to guess')}" width="240" height="180">
        <div class="jg-opciones dos">
          ${r.opciones.map((o, k) => `<button type="button" class="jg-opcion${partida.respondida ? (o.ok ? ' correcta' : r.elegida === k ? ' incorrecta' : '') : o.quitada ? ' quitada' : ''}"
              data-opcion="${k}" ${partida.respondida || o.quitada ? 'disabled' : ''}>${esc(o.texto)}</button>`).join('')}
        </div>`;

      case 'capitales': return `
        <img class="jg-bandera chica" src="${apiBase}/banderas/${esc(r.pais.codigo2)}.svg" alt="" width="160" height="120">
        <p class="jg-pregunta">${L('¿Cuál es la capital de…', 'What is the capital of…')}</p>
        <p class="jg-palabra">${esc(r.pais.nombre)}?</p>
        <div class="jg-opciones dos">
          ${r.opciones.map((o, k) => `<button type="button" class="jg-opcion${partida.respondida ? (o.ok ? ' correcta' : r.elegida === k ? ' incorrecta' : '') : o.quitada ? ' quitada' : ''}"
              data-opcion="${k}" ${partida.respondida || o.quitada ? 'disabled' : ''}>${esc(o.texto)}</button>`).join('')}
        </div>`;

      case 'traductor': {
        const idioma = IDIOMAS[r.idioma];
        const opcionesHTML = (lang, dos = true) => `
        <div class="jg-opciones${dos ? ' dos' : ''}">
          ${r.opciones.map((o, k) => `<button type="button" lang="${lang}" class="jg-opcion${partida.respondida ? (o.ok ? ' correcta' : r.elegida === k ? ' incorrecta' : '') : o.quitada ? ' quitada' : ''}"
              data-opcion="${k}" ${partida.respondida || o.quitada ? 'disabled' : ''}>${esc(o.texto)}</button>`).join('')}
        </div>`;
        const repaso = r.repaso ? `<p class="jg-repaso">${L('🔁 Repaso', '🔁 Review')}</p>` : '';
        const emoji = r.item.emoji ? `<span aria-hidden="true">${esc(r.item.emoji)}</span> ` : '';
        if (EN) {
          // Página en inglés: se aprende español
          if (r.modo === 'en-es') return `${repaso}
        <p class="jg-pregunta">How do you say it in <strong>Spanish</strong>…</p>
        <p class="jg-palabra">${emoji}“${esc(r.item.en)}”</p>
        ${opcionesHTML('es')}`;
          if (r.modo === 'es-en') return `${repaso}
        <p class="jg-pregunta">What does it mean in English…</p>
        <p class="jg-palabra"><span lang="es">“${esc(r.item.es)}”</span>
          <button type="button" class="icon-btn small jg-oir" data-speak="${esc(r.item.es)}" data-lang="es-MX" aria-label="Listen in Spanish">🔊</button></p>
        ${opcionesHTML('en')}`;
          if (r.modo === 'escuchar') return `
        <p class="jg-pregunta">Listen in Spanish and choose what it means</p>
        <div class="jg-dictado jg-escuchar-ingles"><button type="button" class="jg-escuchar" data-speak="${esc(r.item.es)}" data-lang="es-MX" aria-label="Listen in Spanish">🔊</button></div>
        ${opcionesHTML('en')}`;
        }
        if (r.modo === 'es-en') return `${repaso}
        <p class="jg-pregunta">¿Cómo se dice en <strong>inglés</strong>…</p>
        <p class="jg-palabra">${emoji}“${esc(r.item.es)}”</p>
        ${opcionesHTML('en')}`;
        if (r.modo === 'en-es') return `${repaso}
        <p class="jg-pregunta">¿Qué significa en español…</p>
        <p class="jg-palabra"><span lang="en">“${esc(r.item.en)}”</span>
          <button type="button" class="icon-btn small jg-oir" data-speak="${esc(r.item.en)}" data-lang="en-US" aria-label="Escuchar en inglés">🔊</button></p>
        ${opcionesHTML('es')}`;
        if (r.modo === 'escuchar') return `
        <p class="jg-pregunta">Escucha en inglés y elige qué significa</p>
        <div class="jg-dictado jg-escuchar-ingles"><button type="button" class="jg-escuchar" data-speak="${esc(r.item.en)}" data-lang="en-US" aria-label="Escuchar en inglés">🔊</button></div>
        ${opcionesHTML('es')}`;
        if (r.modo === 'completar') return `
        <p class="jg-pregunta">Completa la frase en inglés</p>
        <p class="jg-frase" lang="en">${esc(r.item.frase).replace('___', `<span class="jg-hueco-frase">${partida.respondida ? esc(r.item.correcta) : '?'}</span>`)}</p>
        <p class="jg-pista">📖 ${esc(r.item.es)}</p>
        ${opcionesHTML('en', false).replace('class="jg-opciones"', 'class="jg-opciones fila"')}`;
        if (r.modo === 'ordenar') {
          const usadas = new Set(r.elegidas);
          const armada = partida.respondida
            ? r.ls.map(w => `<span class="jg-ficha-palabra puesta">${esc(w)}</span>`).join('')
            : r.elegidas.length
              ? r.elegidas.map((id, k) => `<button type="button" class="jg-ficha-palabra puesta" data-quitar="${k}" aria-label="${L('Quitar', 'Remove')} ${esc(r.fichas.find(f => f.id === id).l)}">${esc(r.fichas.find(f => f.id === id).l)}</button>`).join('')
              : `<span class="jg-frase-vacia">${L('Toca las palabras en orden…', 'Tap the words in order…')}</span>`;
          return `
        <p class="jg-pregunta">${L('Ordena las palabras en inglés', 'Put the Spanish words in order')}</p>
        <p class="jg-pista">📖 ${esc(EN ? r.item.en : r.item.es)}</p>
        <p class="jg-frase-armada" lang="${META}">${armada}</p>
        <div class="jg-teclado palabras" lang="${META}">
          ${r.fichas.map(f => `<button type="button" class="jg-tecla jg-ficha-palabra" data-ficha="${f.id}" ${usadas.has(f.id) || partida.respondida ? 'disabled' : ''}>${esc(f.l)}</button>`).join('')}
        </div>
        ${partida.respondida ? '' : `<button type="button" class="btn-link" data-accion="borrar">${L('↺ Empezar de nuevo esta frase', '↺ Start this sentence again')}</button>`}`;
        }
        return `
        <p class="jg-pregunta">${L('¿Cómo se dice en', 'How do you say it in')} <strong>${idioma.nombre}</strong>…</p>
        <p class="jg-palabra"><span aria-hidden="true">${esc(r.palabra.emoji)}</span> ${esc(r.palabra.palabra)}?</p>
        <div class="jg-opciones dos">
          ${r.opciones.map((o, k) => `<button type="button" lang="${r.idioma}" class="jg-opcion${partida.respondida ? (o.ok ? ' correcta' : r.elegida === k ? ' incorrecta' : '') : o.quitada ? ' quitada' : ''}"
              data-opcion="${k}" ${partida.respondida || o.quitada ? 'disabled' : ''}>${esc(o.texto)}</button>`).join('')}
        </div>`;
      }

      case 'dictado': return `
        <p class="jg-pregunta">${L('Toca 🔊 para escuchar la palabra y escríbela con tu teclado', 'Tap 🔊 to hear the word and type it with your keyboard')}</p>
        <div class="jg-dictado">
          <button type="button" class="jg-escuchar" data-speak="${esc(r.palabra.palabra)}" data-lang="${VOZ}" aria-label="${L('Escuchar la palabra otra vez', 'Listen to the word again')}">🔊</button>
          ${pista(r)}
          <form class="jg-dictado-form" data-dictado novalidate>
            <label class="sr-only" for="jg-escribe">${L('Escribe la palabra que escuchaste', 'Type the word you heard')}</label>
            <input id="jg-escribe" class="jg-escribe" type="text" maxlength="30" placeholder="${L('Escribe aquí la palabra…', 'Type the word here…')}" value="${esc(partida.respondida ? r.palabra.palabra : r.intento)}"
                   autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${partida.respondida ? 'disabled' : ''}>
            <button type="submit" class="btn-primary" ${partida.respondida ? 'disabled' : ''}>${L('Comprobar', 'Check')}</button>
          </form>
          ${EN ? '' : `<p class="jg-tildes-ayuda" id="jg-tildes-ayuda">¿Tu teclado no tiene tildes? Úsalas aquí:</p>
          <div class="jg-tildes" role="group" aria-labelledby="jg-tildes-ayuda">
            ${['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü'].map(l => `<button type="button" class="jg-tecla" data-insertar="${l}" ${partida.respondida ? 'disabled' : ''}>${l}</button>`).join('')}
          </div>`}
          ${r.tildes ? '<p class="jg-nota">✍️ En este nivel las tildes cuentan.</p>' : ''}
          ${r.intentos && !partida.respondida ? `<p class="jg-nota">${L('Te queda 1 intento.', 'You have 1 try left.')}</p>` : ''}
        </div>`;

      case 'completar': {
        const huecos = r.ls.map((l, i) => {
          const k = r.ocultas.indexOf(i);
          if (k === -1) return `<span class="jg-letra">${esc(l)}</span>`;
          const llena = k < r.llenas || partida.respondida;
          return `<span class="jg-letra hueco${llena ? ' llena' : ''}${k === r.llenas && !partida.respondida ? ' siguiente' : ''}">${llena ? esc(l) : ''}</span>`;
        }).join('');
        return `
          <p class="jg-pregunta">${L('Completa la palabra', 'Complete the word')} <span aria-hidden="true">${esc(r.palabra.emoji)}</span></p>
          ${pista(r)}
          <p class="jg-palabra-letras" aria-label="${L(`Palabra con ${r.ocultas.length - r.llenas} letras por completar`, `Word with ${r.ocultas.length - r.llenas} letters missing`)}">${huecos}</p>
          <div class="jg-teclado">
            ${r.teclas.map(t => `<button type="button" class="jg-tecla" data-tecla="${t.id}" ${t.usada || partida.respondida ? 'disabled' : ''}>${esc(t.l)}</button>`).join('')}
          </div>`;
      }

      case 'ahorcado': {
        const huecos = r.ls.map(l => {
          const vista = partida.respondida || !/\p{L}/u.test(l) || r.probadas.includes(base(l));
          return `<span class="jg-letra hueco${vista ? ' llena' : ''}">${vista ? esc(l) : ''}</span>`;
        }).join('');
        const max = r.vidasMax || 6;
        const desde = Math.floor((6 - max) / 2);
        const globos = Array.from({ length: max }, (_, k) =>
          `<span class="jg-globo g${desde + k}${k >= r.vidas ? ' reventado' : ''}" aria-hidden="true"></span>`).join('');
        return `
          <div class="jg-globos" role="img" aria-label="${L(`Quedan ${r.vidas} de ${max} globos`, `${r.vidas} of ${max} balloons left`)}">
            ${globos}
            <div class="jg-globos-mascota">${mascota(r.vidas <= 2 ? 'confundido' : 'feliz', 70)}</div>
          </div>
          ${pista(r)}
          <p class="jg-palabra-letras">${huecos}</p>
          <div class="jg-teclado abc">
            ${[...(EN ? 'abcdefghijklmnopqrstuvwxyz' : 'abcdefghijklmnñopqrstuvwxyz')].map(l => {
              const usada = r.probadas.includes(l);
              const acierto = usada && r.ls.some(x => base(x) === l);
              return `<button type="button" class="jg-tecla${usada ? (acierto ? ' bien' : ' mal') : ''}" data-letra="${l}" ${usada || partida.respondida ? 'disabled' : ''}>${l}</button>`;
            }).join('')}
          </div>`;
      }

      case 'ordenar': {
        const usadas = new Set(r.elegidas);
        const respuesta = partida.respondida
          ? r.ls.map(l => `<span class="jg-letra hueco llena">${esc(l)}</span>`).join('')
          : r.ls.map((_, k) => {
            const id = r.elegidas[k];
            const f = r.fichas.find(x => x.id === id);
            return f ? `<button type="button" class="jg-letra hueco llena" data-quitar="${k}" aria-label="${L('Quitar', 'Remove')} ${esc(f.l)}">${esc(f.l)}</button>`
              : `<span class="jg-letra hueco${k === r.elegidas.length ? ' siguiente' : ''}"></span>`;
          }).join('');
        return `
          <p class="jg-pregunta">${L('Ordena las letras', 'Put the letters in order')} <span aria-hidden="true">${esc(r.palabra.emoji)}</span></p>
          ${pista(r)}
          <p class="jg-palabra-letras">${respuesta}</p>
          <div class="jg-teclado">
            ${r.fichas.map(f => `<button type="button" class="jg-tecla" data-ficha="${f.id}" ${usadas.has(f.id) || partida.respondida ? 'disabled' : ''}>${esc(f.l)}</button>`).join('')}
          </div>
          ${partida.respondida ? '' : `<button type="button" class="btn-link" data-accion="borrar">${L('↺ Empezar de nuevo esta palabra', '↺ Start this word again')}</button>`}`;
      }
    }
    return '';
  }

  // Botones de ayuda: 1 pista gratis por pregunta; ver la respuesta es Premium
  function ayudas() {
    if (partida.respondida) return '';
    const r = ronda();
    return `
      <div class="jg-ayudas">
        ${r.pista ? `<p class="jg-ayuda-texto" role="status">💡 ${esc(r.pista)}</p>` : ''}
        <div class="jg-ayudas-botones">
          <button type="button" class="jg-ayuda" data-accion="pista" ${r.pistaUsada ? 'disabled' : ''}>
            💡 ${r.pistaUsada ? L('Pista usada', 'Hint used') : L('Pista', 'Hint')}
          </button>
          <button type="button" class="jg-ayuda${PLAN.premium ? '' : ' bloqueada'}" data-accion="respuesta">
            👀 ${L('Ver respuesta', 'Show answer')}${PLAN.premium ? '' : ' <span class="jg-etiqueta premium">🔒 Premium</span>'}
          </button>
        </div>
      </div>`;
  }

  function retro() {
    const r = ronda();
    if (!partida.respondida) return '<div class="jg-retro" role="status" aria-live="polite"></div>';
    const ultima = partida.i === partida.rondas.length - 1;
    const bien = r.resultado;
    const frasesBien = EN ? ['Great job!', 'Excellent!', 'That’s it!', 'Awesome!', 'You got it!'] : ['¡Muy bien!', '¡Excelente!', '¡Eso es!', '¡Genial!', '¡Lo lograste!'];
    const conocePais = L('🌎 Conoce este país', '🌎 Meet this country');
    const verDiccionario = L('📖 Ver en el diccionario', '📖 See it in the dictionary');
    const escuchar = L('🔊 Escuchar', '🔊 Listen');
    const botonPais = r.pais && abrirPais ? `<button type="button" class="jg-ver-palabra" data-ver-pais="${esc(r.pais.codigo)}">${conocePais}</button>` : '';
    const botonPalabra = r.palabra && abrirPalabra ? `<button type="button" class="jg-ver-palabra" data-ver-palabra="${esc(r.palabra.palabra)}">${verDiccionario}</button>` : '';
    const detalle = partida.juego === 'capitales'
      ? `${L('La capital de', 'The capital of')} <strong>${esc(r.pais.nombre)}</strong> ${L('es', 'is')} <strong>${esc(r.pais.capital)}</strong>. ${botonPais}`
      : partida.juego === 'traductor' && r.modo
      ? (EN
        ? `“${esc(r.item.en)}” in Spanish: <strong lang="es">${esc(r.item.es)}</strong>
         <button type="button" class="jg-ver-palabra" data-speak="${esc(r.item.es)}" data-lang="es-MX">${escuchar}</button>`
        : `<strong>${esc(r.item.es)}</strong> en inglés: <strong lang="en">${esc(r.item.en)}</strong>
         <button type="button" class="jg-ver-palabra" data-speak="${esc(r.item.en)}" data-lang="en-US">${escuchar}</button>`)
      : partida.juego === 'traductor'
      ? `<strong>${esc(r.palabra.palabra)}</strong> ${L('en', 'in')} ${IDIOMAS[r.idioma].nombre} ${L('se dice', 'is')} <strong lang="${r.idioma}">${esc(r.opciones.find(o => o.ok).texto)}</strong>
         <button type="button" class="jg-ver-palabra" data-speak="${esc(r.opciones.find(o => o.ok).texto)}" data-lang="${IDIOMAS[r.idioma].voz}">${escuchar}</button> ${botonPalabra}`
      : partida.juego === 'dictado'
      ? `${L('Se escribe', 'It is spelled')} <strong class="jg-escrito">${esc(r.palabra.palabra)}</strong>.${r.notaTilde ? ' ✍️ ¡Ojo con la tilde!' : ''} ${esc(r.palabra.simple)} ${botonPalabra}`
      : r.pais
      ? `${L('Es', 'It’s')} <strong>${esc(r.pais.nombre)}</strong>. ${abrirPais
        ? `<button type="button" class="jg-ver-palabra" data-ver-pais="${esc(r.pais.codigo)}">${conocePais}</button>`
        : `<a href="#/pais/${esc(r.pais.codigo)}" target="_blank" rel="noopener">${L('Conoce este país ↗', 'Meet this country ↗')}<span class="sr-only">${L(' (se abre en otra pestaña)', ' (opens in a new tab)')}</span></a>`}`
      : `<strong>${esc(r.palabra.palabra)}</strong>: ${esc(r.palabra.simple)} ${abrirPalabra
        ? `<button type="button" class="jg-ver-palabra" data-ver-palabra="${esc(r.palabra.palabra)}">${verDiccionario}</button>`
        : `<a href="#/palabra/${encodeURIComponent(r.palabra.palabra)}">${L('Ver en el diccionario →', 'See it in the dictionary →')}</a>`}`;
    return `
      <div class="jg-retro ${bien ? 'bien' : 'mal'}" role="status" aria-live="polite">
        <div class="jg-retro-mascota">${mascota(bien ? 'feliz' : r.revelada ? 'pensando' : 'triste', 64)}</div>
        <div class="jg-retro-texto">
          <p class="jg-retro-titulo">${bien ? `${azar(frasesBien)} <span class="jg-mas-xp">+${r.xp} XP</span>${r.pistaUsada ? ` <small class="muted">${L('(con pista)', '(with a hint)')}</small>` : ''}` : r.revelada ? L('👀 Esta es la respuesta:', '👀 Here is the answer:') : L('¡Casi! La respuesta era…', 'Almost! The answer was…')}</p>
          <p>${detalle}</p>
        </div>
        <button type="button" class="btn-primary" data-accion="siguiente">${ultima ? L('Ver resultado 🏁', 'See results 🏁') : L('Siguiente →', 'Next →')}</button>
      </div>`;
  }

  function pintar({ enfocar = true } = {}) {
    contenedor().innerHTML = `<div class="jg-panel jg-juego">${cabecera()}${cuerpo()}${ayudas()}${retro()}</div>`;
    if (enfocar && partida.respondida) $('[data-accion="siguiente"]', contenedor())?.focus({ preventScroll: true });
  }

  // ---------- Responder ----------
  function terminarRonda(acierto, xpBase = XP_ACIERTO) {
    const r = ronda();
    partida.respondida = true;
    r.resultado = acierto;
    r.xp = 0;
    if (acierto) {
      if (r.pistaUsada) xpBase = Math.min(xpBase, XP_CON_PISTA);
      partida.combo++;
      r.xp = xpBase + Math.min(10, (partida.combo - 1) * 2);   // bono por racha de aciertos
      partida.aciertos++;
      partida.xp += r.xp;
    } else {
      partida.combo = 0;
    }
    pintar();
  }

  function sacudir() {
    const el = $('.jg-palabra-letras', contenedor());
    if (!el) return;
    el.classList.remove('sacudir');
    void el.offsetWidth;
    el.classList.add('sacudir');
  }

  function elegirOpcion(k) {
    const r = ronda();
    if (partida.respondida || !r.opciones[k]) return;
    r.elegida = k;
    terminarRonda(r.opciones[k].ok);
  }

  function tocarTecla(id) {
    const r = ronda();
    const t = r.teclas.find(x => x.id === id);
    if (partida.respondida || !t || t.usada) return;
    const esperada = r.ls[r.ocultas[r.llenas]];
    if (t.l === esperada) {
      t.usada = true;
      r.llenas++;
      if (r.llenas === r.ocultas.length) return terminarRonda(true, r.errores === 0 ? XP_ACIERTO : 5);
      pintar({ enfocar: false });
    } else {
      r.errores++;
      if (r.errores >= 3) return terminarRonda(false);
      sacudir();
    }
  }

  function probarLetra(l) {
    const r = ronda();
    if (partida.respondida || r.probadas.includes(l)) return;
    r.probadas.push(l);
    if (!r.ls.some(x => base(x) === l)) r.vidas--;
    const completa = r.ls.every(x => !/\p{L}/u.test(x) || r.probadas.includes(base(x)));
    if (completa) return terminarRonda(true, XP_ACIERTO + r.vidas * 2);
    if (r.vidas <= 0) return terminarRonda(false);
    pintar({ enfocar: false });
    $(`[data-letra="${l}"]`, contenedor())?.nextElementSibling?.focus({ preventScroll: true });
  }

  function tocarFicha(id) {
    const r = ronda();
    if (partida.respondida || r.elegidas.includes(id)) return;
    r.elegidas.push(id);
    if (r.elegidas.length < r.ls.length) return pintar({ enfocar: false });
    const intento = r.elegidas.map(x => r.fichas.find(f => f.id === x).l).join('');
    if (intento === r.ls.join('')) return terminarRonda(true, r.errores === 0 ? XP_ACIERTO : 5);
    r.errores++;
    if (r.errores >= 3) return terminarRonda(false);
    pintar({ enfocar: false });
    sacudir();
    setTimeout(() => { if (partida && ronda() === r && !partida.respondida) { r.elegidas = []; pintar({ enfocar: false }); } }, 700);
  }

  // ---------- Pista y respuesta ----------
  function usarPista() {
    const r = ronda();
    if (partida.respondida || r.pistaUsada) return;
    r.pistaUsada = true;
    switch (partida.juego) {
      case 'quiz':
        azar(r.opciones.filter(o => !o.ok)).quitada = true;
        r.pista = L('Quitamos una respuesta que no era. ¡Ahora tienes menos opciones!', 'We removed a wrong answer. Now you have fewer options!');
        break;
      case 'banderas':
        r.pista = L(`Este país está en ${r.pais.continente}.`, `This country is in ${r.pais.continente}.`);
        break;
      case 'capitales': {
        const c = r.pais.capital;
        const largo = [...c.replace(/[\s-]/g, '')].length;
        r.pista = L(`La capital empieza con «${[...c][0]}» y tiene ${largo} letras.`, `The capital starts with “${[...c][0]}” and has ${largo} letters.`);
        break;
      }
      case 'traductor':
        if (r.modo === 'ordenar') {
          const primera = r.fichas.find(f => f.l === r.ls[0]);
          r.elegidas = primera ? [primera.id] : [];
          r.pista = L('La primera palabra ya está en su lugar.', 'The first word is already in place.');
        } else {
          azar(r.opciones.filter(o => !o.ok && !o.quitada)).quitada = true;
          r.pista = L('Quitamos una opción que no era.', 'We removed a wrong option.');
        }
        break;
      case 'dictado': {
        const p = r.palabra.palabra;
        r.pista = L(`Empieza con «${[...p][0]}» y tiene ${[...p].length} letras.`, `It starts with “${[...p][0]}” and has ${[...p].length} letters.`);
        break;
      }
      case 'completar': {
        const l = r.ls[r.ocultas[r.llenas]];
        const t = r.teclas.find(x => !x.usada && x.l === l);
        if (t) t.usada = true;
        r.llenas++;
        r.pista = L('Te pusimos una de las letras que faltan.', 'We filled in one of the missing letters.');
        if (r.llenas === r.ocultas.length) return terminarRonda(true, XP_CON_PISTA);
        break;
      }
      case 'ahorcado': {
        const faltan = [...new Set(r.ls.filter(x => /\p{L}/u.test(x)).map(base))].filter(l => !r.probadas.includes(l));
        if (faltan.length) r.probadas.push(azar(faltan));
        r.pista = L('Te descubrimos una letra, ¡sin reventar globos!', 'We revealed a letter, without popping any balloons!');
        if (r.ls.every(x => !/\p{L}/u.test(x) || r.probadas.includes(base(x)))) return terminarRonda(true, XP_CON_PISTA);
        break;
      }
      case 'ordenar': {
        const primera = r.fichas.find(f => f.l === r.ls[0]);
        r.elegidas = primera ? [primera.id] : [];
        r.pista = L('La primera letra ya está en su lugar.', 'The first letter is already in place.');
        break;
      }
    }
    pintar({ enfocar: false });
  }

  function verRespuesta() {
    if (partida.respondida) return;
    if (!PLAN.premium) {
      toast(L('🔒 Ver la respuesta es parte de Cerebrito Premium. ¡Usa tu pista! 💡', '🔒 Showing the answer is part of Cerebrito Premium. Use your hint! 💡'));
      return;
    }
    const r = ronda();
    r.revelada = true;
    r.elegida = undefined;
    terminarRonda(false);
  }

  // Al empezar cada ronda del dictado: Cerebrito dice la palabra y el cursor queda listo para escribir
  function alEmpezarRonda() {
    if (partida?.juego === 'traductor' && ronda()?.modo === 'escuchar') {
      const r = ronda();
      setTimeout(() => { if (partida && ronda() === r && !partida.respondida) hablar?.(EN ? r.item.es : r.item.en, VOZ_META); }, 350);
      return;
    }
    if (partida?.juego !== 'dictado') return;
    $('#jg-escribe', contenedor())?.focus({ preventScroll: true });
    const r = ronda();
    setTimeout(() => { if (partida && ronda() === r && !partida.respondida) hablar?.(r.palabra.palabra, VOZ); }, 350);
  }

  // ---------- Dictado: comprobar lo que escribió ----------
  function comprobarDictado(texto) {
    const r = ronda();
    if (partida.respondida) return;
    const escrito = String(texto).trim().toLowerCase().replace(/\s+/g, ' ');
    if (!escrito) { toast(L('✏️ Escribe la palabra que escuchaste.', '✏️ Type the word you heard.')); return; }
    r.intento = texto;
    const correcta = r.palabra.palabra.toLowerCase();
    if (escrito === correcta) return terminarRonda(true, r.intentos === 0 ? XP_ACIERTO : 5);
    const soloTildes = baseTexto(escrito) === baseTexto(correcta);
    if (soloTildes && !r.tildes) {
      r.notaTilde = true;   // en los primeros niveles vale, pero le enseñamos cómo se escribe
      return terminarRonda(true, r.intentos === 0 ? XP_ACIERTO : 5);
    }
    r.intentos++;
    if (r.intentos >= 2) return terminarRonda(false);
    pintar({ enfocar: false });
    sacudir();
    toast(soloTildes ? L('✍️ ¡Casi! Revisa las tildes.', '✍️ Almost! Check the accents.') : L('🔁 Esa no es. Escucha otra vez e inténtalo.', '🔁 That’s not it. Listen again and try.'));
    const campo = $('#jg-escribe', contenedor());
    if (campo) { campo.focus(); campo.select(); }
  }

  function insertarLetra(l) {
    const campo = $('#jg-escribe', contenedor());
    if (!campo || campo.disabled) return;
    const ini = campo.selectionStart ?? campo.value.length;
    const fin = campo.selectionEnd ?? campo.value.length;
    campo.value = campo.value.slice(0, ini) + l + campo.value.slice(fin);
    campo.focus();
    campo.setSelectionRange(ini + l.length, ini + l.length);
  }

  // ---------- Siguiente y final ----------
  function siguiente() {
    if (partida.i < partida.rondas.length - 1) {
      partida.i++;
      partida.respondida = false;
      pintar({ enfocar: false });
      $('.jg-juego', contenedor())?.scrollIntoView({ block: 'nearest' });
      alEmpezarRonda();
      return;
    }
    final();
  }

  function final() {
    const j = juegoActual();
    const total = partida.rondas.length;
    const res = registrarPartida(j.id, { xp: partida.xp, aciertos: partida.aciertos, total });
    const frase = res.aciertos === total ? L('¡Perfecto! ¡Las acertaste todas! 🌟', 'Perfect! You got them all right! 🌟')
      : res.aciertos >= total * 0.7 ? L('¡Muy buen trabajo!', 'Great work!')
      : res.aciertos >= total * 0.4 ? L('¡Bien! Cada partida aprendes más.', 'Good! You learn more every game.')
      : L('¡Sigue practicando, tú puedes!', 'Keep practicing, you can do it!');
    const pct = Math.round((res.nivel.actual / res.nivel.meta) * 100);
    // Camino: estrellas, desbloqueo y botones
    const nivel = partida.nivel;
    let bloqueCamino = '';
    let botones = `
          <button type="button" class="btn-primary" data-juego="${j.id}">${L('🔁 Jugar otra vez', '🔁 Play again')}</button>
          <button type="button" class="btn-soft" data-accion="volver">${L('🎮 Otros juegos', '🎮 Other games')}</button>`;
    let celebrar = res.aciertos >= total / 2;
    if (nivel) {
      const est = estrellasPor(res.aciertos, total);
      const cam = guardarCamino(j.id, nivel, est);
      const minimo = Math.ceil(total * 0.6);
      const sig = nivel + 1;
      const haySiguiente = est > 0 && sig <= TOTAL_NIVELES;
      bloqueCamino = `
        ${estrellasHTML(est, 'grandes')}
        ${est === 0 ? `<p class="jg-record">${L(`Necesitas ${minimo} correctas para pasar este nivel. ¡Tú puedes!`, `You need ${minimo} correct answers to pass this level. You can do it!`)}</p>`
          : cam.nuevo ? `<p class="jg-subio">${L(`🔓 ¡Desbloqueaste el nivel ${sig}!`, `🔓 You unlocked level ${sig}!`)}${seccionDe(sig) !== seccionDe(nivel) ? ` ${L('Empieza la sección', 'The section starts:')} <strong>${esc(seccionDe(sig).nombre)}</strong>.` : ''}</p>`
          : nivel === TOTAL_NIVELES ? `<p class="jg-subio">${L('🏆 ¡Completaste todo el camino!', '🏆 You completed the whole path!')}</p>` : ''}`;
      botones = `
          ${haySiguiente ? `<button type="button" class="btn-primary" data-jugar="${j.id}" data-nivel="${sig}">${nivelBloqueadoPremium(sig) ? '🔒' : '▶️'} ${L('Nivel', 'Level')} ${sig}</button>` : ''}
          <button type="button" class="${haySiguiente ? 'btn-soft' : 'btn-primary'}" data-jugar="${j.id}" data-nivel="${nivel}">${L('🔁 Repetir nivel', '🔁 Repeat level')}</button>
          <button type="button" class="btn-soft" data-camino="${j.id}">${L('🗺️ Ver camino', '🗺️ See the path')}</button>`;
      celebrar = est > 0;
    }
    contenedor().innerHTML = `
      <div class="jg-panel jg-centro jg-final">
        <div class="mascota-dialogo">${mascota(celebrar ? 'celebrando' : 'feliz', 110)}</div>
        ${nivel ? `<p class="jg-seccion-num">${esc(seccionDe(nivel).nombre)} · ${L('Nivel', 'Level')} ${nivel}</p>` : ''}
        <h2>${frase}</h2>
        <p class="jg-final-aciertos"><strong>${res.aciertos}</strong> ${L('de', 'of')} ${total} ${L('correctas', 'correct')}</p>
        ${bloqueCamino}
        ${!nivel && res.record ? `<p class="jg-record">${L('🏅 ¡Nuevo récord en este juego!', '🏅 New record in this game!')}</p>` : ''}
        <ul class="jg-final-xp">
          <li><span>${L('Respuestas correctas', 'Correct answers')}</span><strong>+${res.xpJuego} XP</strong></li>
          <li><span>${L('Terminar la partida', 'Finishing the game')}</span><strong>+${XP_FINAL} XP</strong></li>
          ${res.bonoDiario ? `<li><span>${L('Primera partida del día 🔥', 'First game of the day 🔥')}</span><strong>+${res.bonoDiario} XP</strong></li>` : ''}
          <li class="total"><span>Total</span><strong>+${res.ganado} XP</strong></li>
        </ul>
        ${res.subioNivel ? `<p class="jg-subio">${L(`🎉 ¡Ahora eres jugador nivel ${res.nivel.nivel}!`, `🎉 You are now player level ${res.nivel.nivel}!`)} <strong>${res.nivel.icono} ${esc(res.nivel.titulo)}</strong></p>` : ''}
        <div class="jg-final-nivel">
          <p>${L('Jugador nivel', 'Player level')} ${res.nivel.nivel} · ${res.nivel.actual} / ${res.nivel.meta} XP</p>
          <div class="jg-barra" role="progressbar" aria-label="${L('Experiencia para el siguiente nivel', 'Experience to the next level')}" aria-valuemin="0" aria-valuemax="${res.nivel.meta}" aria-valuenow="${res.nivel.actual}"><span data-pct="${pct}"></span></div>
          <p class="muted">🔥 ${res.racha === 1 ? L('1 día jugando: ¡vuelve mañana para empezar tu racha!', '1 day playing: come back tomorrow to start your streak!') : L(`${res.racha} días seguidos jugando`, `${res.racha} days in a row playing`)}</p>
        </div>
        <div class="jg-final-botones">${botones}
        </div>
      </div>`;
    llenarBarras();
    arriba();
    if (celebrar || res.subioNivel) confeti();
    partida = null;
  }

  // ---------- Clics (un solo escuchador para todo) ----------
  document.addEventListener('click', e => {
    const raiz = contenedor();
    if (!raiz || !raiz.contains(e.target)) return;
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.verPalabra) return abrirPalabra?.(d.verPalabra);   // ventana encima: la partida sigue igual
    if (d.verPais) return abrirPais?.(d.verPais);
    if (d.insertar) return insertarLetra(d.insertar);
    if (d.juego) return empezar(d.juego);
    if (d.camino) return mostrarCamino(d.camino);
    if (d.jugar) return tocarNivel(d.jugar, Number(d.nivel));
    if (d.accion === 'volver') return mostrarInicio();
    if (!partida) return;
    if (d.accion === 'siguiente') return siguiente();
    if (d.accion === 'pista') return usarPista();
    if (d.accion === 'respuesta') return verRespuesta();
    if (d.accion === 'borrar') { ronda().elegidas = []; return pintar({ enfocar: false }); }
    if (d.opcion != null) return elegirOpcion(Number(d.opcion));
    if (d.tecla != null) return tocarTecla(Number(d.tecla));
    if (d.letra) return probarLetra(d.letra);
    if (d.ficha != null) return tocarFicha(Number(d.ficha));
    if (d.quitar != null) { ronda().elegidas.splice(Number(d.quitar), 1); return pintar({ enfocar: false }); }
  });

  // En el ahorcado también se puede jugar con el teclado físico
  // Dictado: Enter o el botón "Comprobar"
  document.addEventListener('submit', e => {
    if (!e.target.matches?.('form[data-dictado]') || !partida) return;
    e.preventDefault();
    comprobarDictado($('#jg-escribe', contenedor())?.value || '');
  });

  document.addEventListener('keydown', e => {
    if (!partida || partida.juego !== 'ahorcado' || partida.respondida || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!contenedor()?.offsetParent || /input|textarea|select/i.test(e.target.tagName)) return;
    const l = base(e.key);
    if ((EN ? /^[a-z]$/ : /^[a-zñ]$/).test(l)) { e.preventDefault(); probarLetra(l); }
  });

  return {
    mostrar: mostrarInicio,
    progreso: () => { const p = leerProgreso(); return { ...p, ...nivelDe(p.xp) }; },
    // Para pruebas
    _interno: { nivelDe, xpPara, taparPalabra, definicionCorta, base, configNivel, estrellasPor, rondasCurso, TOTAL_NIVELES, SECCIONES, JUEGOS }
  };
};
