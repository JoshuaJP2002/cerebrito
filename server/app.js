// Aplicación Express: rutas de la API + archivos del frontend
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { esTerminoValido, normalizar } from './utils.js';
import { crearRutasAdmin } from './admin.js';
import { validarEntrada, OPCIONES_EN } from './validacion.js';
import { crearRutasCuentas } from './cuentas.js';
import { crearPagos } from './pagos.js';
import { crearRutasContenido, crearContenidoPremium } from './contenido.js';
import { crearRutasChat } from './chat.js';
import { traducirMensajes } from './textos-en.js';
import { confianzaProxy } from './proxy.js';
import { listaPaises, paisPorCodigo, letraInicial, rectanguloMapa, CARPETA_BANDERAS } from './paises/datos.js';

const CARPETA_PUBLICA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const sinId = ({ id, ...resto }) => resto;

export function crearApp({
  db,
  diccionario,
  indice = null,
  categorias = null,       // crearCategorias(): temas para Explorar
  idiomas = {},            // otros diccionarios: { en: { db, diccionario, indice, categorias } } (?lang=en)
  admin = null,            // { clave, generar } para el panel de administrador
  cuentas = {},            // { googleClienteId, verificarGoogle, limites }
  pagos = {},              // { config, llamarApi } para Paddle (pagos.js)
  contenidoPremium = null, // para las pruebas (contenido.js)
  anuncios = {},           // { cliente: 'ca-pub-…', slot: '…' } de Google AdSense (apagado si falta)
  chat = {},               // { llamarIA, maxDiaGlobal } para hablar con Cerebrito (chat.js)
  origenesPermitidos = [],
  confiarProxy = false,
  dominioPrincipal = '',   // p. ej. 'holacerebrito.com': las otras direcciones mandan aquí
  limites = { general: 120, busquedas: 30 }
}) {
  const app = express();
  app.disable('x-powered-by');
  // Detrás de Render (y de Cloudflare): así req.ip es la IP real del visitante (ver proxy.js)
  if (confiarProxy) app.set('trust proxy', confianzaProxy);

  // Una sola dirección oficial: lo que llegue por *.onrender.com o por www. se manda al dominio principal
  // (301 = permanente). /api/salud se deja pasar para las comprobaciones de Render.
  if (dominioPrincipal) {
    app.use((req, res, next) => {
      const host = (req.hostname || '').toLowerCase();
      const otraDireccion = host.endsWith('.onrender.com') || host === `www.${dominioPrincipal}`;
      if (!otraDireccion || req.path === '/api/salud') return next();
      if (req.method !== 'GET' && req.method !== 'HEAD') return res.status(421).json({ error: `Usa https://${dominioPrincipal}` });
      res.redirect(301, `https://${dominioPrincipal}${req.originalUrl}`);
    });
  }

  // ---------- Anuncios (Google AdSense) ----------
  // Solo se activan con ADSENSE_CLIENTE. Google solo admite una CSP "estricta" con nonce para AdSense
  // (sus dominios cambian con el tiempo), así que con anuncios la política de scripts cambia a esa.
  const cliente = String(anuncios.cliente || '');
  const anunciosActivos = /^ca-pub-\d{10,20}$/.test(cliente);
  const slotAnuncio = /^\d{6,20}$/.test(String(anuncios.slot || '')) ? String(anuncios.slot) : '';
  // Un nonce nuevo en cada respuesta: solo los scripts que lo llevan pueden ejecutarse
  app.use((req, res, next) => { res.locals.nonce = crypto.randomBytes(16).toString('base64'); next(); });
  const conNonce = (req, res) => `'nonce-${res.locals.nonce}'`;
  const directivasAnuncios = anunciosActivos ? {
    'script-src': [conNonce, "'strict-dynamic'", "'unsafe-inline'", "'unsafe-eval'", 'https:'],   // lo que pide AdSense
    'object-src': ["'none'"],
    'frame-src': ['https:'],
    'img-src': ["'self'", 'data:', 'https:'],
    'connect-src': ["'self'", 'https:'],
    'style-src': ["'self'", "'unsafe-inline'", 'https:'],
    'font-src': ["'self'", 'https:']
  } : {};

  // Cabeceras de seguridad (CSP permite solo lo que la app usa)
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        'default-src': ["'self'"],
        // Estilos: el botón de Google inserta estilos propios en la página, así que se permiten
        // estilos en línea. Los SCRIPTS en línea siguen prohibidos (eso es lo que de verdad protege).
        'style-src': ["'self'", "'unsafe-inline'", 'https://accounts.google.com/gsi/style', 'https://cdn.paddle.com'],
        'font-src': ["'self'"],                                   // las letras están en /fonts
        'img-src': ["'self'", 'data:', 'https://*.paddle.com'],
        // Botón «Entrar con Google» (Google Identity Services)
        // Paddle.js (pagos de Premium) se carga de cdn.paddle.com y abre su checkout en un iframe de *.paddle.com
        'script-src': ["'self'", 'https://accounts.google.com/gsi/client', 'https://cdn.paddle.com'],
        'frame-src': ['https://www.openstreetmap.org', 'https://accounts.google.com/gsi/', 'https://*.paddle.com'],   // mapa + Google + checkout
        'connect-src': ["'self'", 'https://api.mymemory.translated.net', 'https://accounts.google.com/gsi/', 'https://*.paddle.com'],
        ...directivasAnuncios
      }
    },
    // Google necesita saber desde qué página se usa su botón, y abrir su ventanita
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' }
  }));
  // La página no puede usar cámara, micrófono, ubicación, pagos, etc. (aunque alguien lo intente)
  app.use((req, res, next) => {
    // payment: solo el checkout de Paddle (Apple Pay / Google Pay dentro de su ventana)
    res.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=(), payment=(self "https://buy.paddle.com" "https://sandbox-buy.paddle.com"), usb=(), serial=(), bluetooth=()');
    next();
  });

  // CORS solo para los dominios configurados (ej. tu GitHub Pages)
  app.use('/api', (req, res, next) => {
    const origen = req.headers.origin;
    if (origen && origenesPermitidos.includes(origen)) {
      res.set('Access-Control-Allow-Origin', origen);
      res.set('Access-Control-Allow-Methods', 'GET');
      res.set('Vary', 'Origin');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  const crearLimite = limit => rateLimit({
    windowMs: 60_000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'demasiadas-peticiones', mensaje: 'Vas muy rápido 🐢 Espera un momento.' }
  });

  const api = express.Router();
  api.use(crearLimite(limites.general));

  // ¿Qué diccionario usa esta petición? ?lang=en → inglés; si no, español
  const ES = { db, diccionario, indice, categorias, idioma: 'es' };
  const dic = req => (req.query.lang === 'en' && idiomas.en ? { ...idiomas.en, idioma: 'en' } : ES);
  // Mensajes de la API en el idioma de la petición
  const msj = (req, es, en) => (dic(req).idioma === 'en' ? en : es);

  // Estado del servidor
  api.get('/salud', async (req, res) => {
    const d = dic(req);
    res.json({ ok: true, ia: d.diccionario.tieneIA, palabras: await d.db.contar(), idiomas: ['es', ...Object.keys(idiomas)] });
  });

  // Autocompletado
  api.get('/sugerencias', async (req, res) => {
    const q = String(req.query.q ?? '');
    if (!esTerminoValido(q)) return res.json([]);
    const d = dic(req);
    // Con índice: también sugiere palabras parecidas aunque estén mal escritas
    res.json(d.indice ? d.indice.sugerir(q, 6) : await d.db.sugerencias(normalizar(q), 6));
  });

  // Letras disponibles para Explorar
  api.get('/letras', async (req, res) => res.json(await dic(req).db.letras()));

  // Categorías (Explorar por temas). Solo cuentan las palabras que ya están en la base de datos.
  const existentesDe = async (d, id) => {
    const lista = d.categorias?.palabrasDe(id) ?? [];
    return d.indice ? lista.filter(d.indice.tiene) : d.db.existentes(lista);
  };

  api.get('/categorias', async (req, res) => {
    const d = dic(req);
    if (!d.categorias) return res.json([]);
    const lista = await Promise.all(d.categorias.lista().map(async c => ({ ...c, total: (await existentesDe(d, c.id)).length })));
    res.json(lista.filter(c => c.total > 0));
  });

  api.get('/categorias/:id', async (req, res) => {
    const d = dic(req);
    const info = d.categorias?.info(String(req.params.id));
    if (!info) return res.status(404).json({ error: 'categoria-no-existe', mensaje: msj(req, 'Ese tema no existe.', 'That topic does not exist.') });
    const pagina = Math.max(1, parseInt(req.query.pagina, 10) || 1);
    const limite = Math.min(60, Math.max(1, parseInt(req.query.limite, 10) || 24));
    const todas = await existentesDe(d, info.id);
    const palabras = await d.db.miniPorClaves(todas.slice((pagina - 1) * limite, pagina * limite));
    res.json({ categoria: info, total: todas.length, pagina, paginas: Math.max(1, Math.ceil(todas.length / limite)), palabras });
  });

  // Lista paginada: /api/palabras?letra=a&pagina=1&limite=24
  api.get('/palabras', async (req, res) => {
    const letra = String(req.query.letra ?? '');
    if (letra && !/^\p{L}$/u.test(letra)) return res.status(400).json({ error: 'letra-invalida' });
    const pagina = Math.max(1, parseInt(req.query.pagina, 10) || 1);
    const limite = Math.min(60, Math.max(1, parseInt(req.query.limite, 10) || 24));
    res.json(await dic(req).db.listar({ letra, pagina, limite }));
  });

  // Buscar una palabra (si no existe, se genera con IA)
  api.get('/palabras/:termino', crearLimite(limites.busquedas), async (req, res) => {
    const termino = req.params.termino.trim();
    if (!esTerminoValido(termino)) {
      return res.status(400).json({ error: 'termino-invalido', mensaje: msj(req, 'Usa solo letras (máximo 40).', 'Use letters only (40 max).') });
    }

    let r;
    try {
      r = await dic(req).diccionario.obtener(termino, { forzar: req.query.forzar === '1' });
    } catch (err) {
      console.error('[BUSQUEDA]', err.message);
      return res.status(502).json({ error: 'ia-error', mensaje: msj(req, 'No pudimos generar la definición ahora. Intenta más tarde.', 'We could not write the definition right now. Please try again later.') });
    }

    switch (r.estado) {
      case 'ok':
        return res.json({
          palabra: sinId(r.palabra),
          nueva: r.nueva,
          // Otras palabras que solo cambian por la tilde (papa ↔ papá)
          variantes: (r.variantes || []).map(v => ({ palabra: v.palabra, emoji: v.emoji, tipo: v.tipo })),
          // Se mostró otra palabra por la tilde: "papa" → "papá"
          ...(r.aviso ? { aviso: r.aviso } : {})
        });
      case 'quizas':
        return res.status(404).json({ error: 'quizas', mensaje: msj(req, '¿Quizás quisiste buscar otra palabra?', 'Did you mean another word?'), sugerencias: r.sugerencias });
      case 'no-existe':
        return res.status(404).json({ error: 'no-existe', mensaje: msj(req, 'No encontramos esa palabra en español.', 'We could not find that English word.'), sugerencias: r.sugerencias });
      case 'sin-ia':
        return res.status(404).json({ error: 'sin-ia', mensaje: msj(req, 'Esta palabra aún no está en el diccionario.', 'This word is not in the dictionary yet.'), sugerencias: r.sugerencias });
      case 'limite':
        return res.status(429).json({ error: 'limite-diario', mensaje: msj(req, 'Llegamos al límite de palabras nuevas por hoy. ¡Vuelve mañana!', 'We reached today\'s limit of new words. Come back tomorrow!') });
      default:
        return res.status(500).json({ error: 'error-interno' });
    }
  });

  api.get('/palabra-del-dia', async (req, res) => {
    const p = await dic(req).db.porPosicion(Math.floor(Date.now() / 864e5));
    return p ? res.json({ palabra: sinId(p) }) : res.status(404).json({ error: 'vacio' });
  });

  api.get('/aleatoria', async (req, res) => {
    const p = await dic(req).db.porPosicion(Math.floor(Math.random() * 1e9));
    return p ? res.json({ palabra: sinId(p) }) : res.status(404).json({ error: 'vacio' });
  });

  // ---------- Juegos ----------
  // Palabras al azar para los juegos (?n=cantidad&min=letras&max=letras)
  api.get('/juegos/palabras', async (req, res) => {
    const entero = (v, def, lo, hi) => {
      const x = Number.parseInt(v, 10);
      return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : def;
    };
    const n = entero(req.query.n, 10, 1, 30);
    const min = entero(req.query.min, 3, 2, 20);
    const max = Math.max(min, entero(req.query.max, 12, 2, 30));
    res.set('Cache-Control', 'no-store');
    res.json({ palabras: await dic(req).db.paraJuegos({ n, min, max }) });     // ?lang=en → palabras en inglés
  });

  // ---------- Países ----------
  // El resumen de la base de datos se guarda 60 s en memoria (la lista se pide seguido y cambia poco)
  const cacheResumen = { es: { hasta: 0, datos: null }, en: { hasta: 0, datos: null } };
  async function resumenPaises(idioma = 'es') {
    const c = cacheResumen[idioma];
    if (Date.now() < c.hasta) return c.datos;
    const datos = idioma === 'en' ? await db.resumenPaisesEn() : await db.resumenPaises();
    cacheResumen[idioma] = { hasta: Date.now() + 60_000, datos };
    return datos;
  }

  const capitalDe = (pais, guardado) => guardado?.capital || pais.capitalOriginal.join(', ');
  const idiomaPaises = req => (req.query.lang === 'en' ? 'en' : 'es');

  api.get('/paises', async (req, res) => {
    const idioma = idiomaPaises(req);
    const resumen = await resumenPaises(idioma);
    // En inglés, un país "listo" es uno con textos en español o en inglés (si falta el inglés se muestra el español)
    const resumenEs = idioma === 'en' ? await resumenPaises('es') : resumen;
    const paises = listaPaises(idioma).map(p => ({
      codigo: p.codigo,
      codigo2: p.codigo2,
      nombre: p.nombre,
      alternativos: p.alternativos,
      continente: p.continente,
      capital: capitalDe(p, resumen.get(p.codigo)),
      letra: letraInicial(p.nombre),
      listo: Boolean(resumen.get(p.codigo)?.tieneContenido || resumenEs.get(p.codigo)?.tieneContenido),
      ...(idioma === 'en' ? { enIngles: Boolean(resumen.get(p.codigo)?.tieneContenido) } : {})
    }));
    res.set('Cache-Control', 'public, max-age=60');
    res.json({ total: paises.length, listos: paises.filter(p => p.listo).length, paises });
  });

  api.get('/paises/:codigo', async (req, res) => {
    const idioma = idiomaPaises(req);
    const pais = /^[A-Za-z]{3}$/.test(req.params.codigo) ? paisPorCodigo(req.params.codigo, idioma) : null;
    if (!pais) return res.status(404).json({ error: 'pais-no-encontrado' });
    const guardado = await db.pais(pais.codigo);                     // población y textos en español
    const ingles = idioma === 'en' ? await db.paisEn(pais.codigo) : null;
    // En inglés: textos en inglés si ya existen; si no, los de español (la página avisa con idiomaContenido)
    const textos = ingles ?? (guardado?.contenido ? { contenido: guardado.contenido, wiki: guardado.wiki } : null);
    res.json({
      pais: {
        ...pais,
        capital: capitalDe(pais, { capital: ingles?.contenido?.capital ?? (idioma === 'es' ? guardado?.contenido?.capital : '') }),
        poblacion: guardado?.poblacion ?? null,
        poblacionAnio: guardado?.poblacionAnio ?? null,
        mapa: { rectangulo: rectanguloMapa(pais), marcador: pais.coordenadas },
        vecinos: pais.vecinos.map(c => paisPorCodigo(c, idioma)).filter(Boolean).map(v => ({ codigo: v.codigo, codigo2: v.codigo2, nombre: v.nombre }))
      },
      contenido: textos?.contenido ?? null,
      fuente: textos?.wiki ?? null,
      idiomaContenido: textos ? (ingles ? 'en' : 'es') : null
    });
  });

  // Anuncios: la página pregunta si hay y con qué código (los dos datos son públicos)
  api.get('/anuncios', (req, res) => res.json(anunciosActivos && slotAnuncio
    ? { activo: true, cliente, slot: slotAnuncio }
    : { activo: false }));

  api.use((req, res) => res.status(404).json({ error: 'ruta-no-encontrada' }));
  // El panel va antes que el resto de la API (tiene su propia contraseña y límites)
  app.use('/api/admin', crearRutasAdmin({
    db, indice, generar: admin?.generar ?? null, clave: admin?.clave ?? '', totp: admin?.totp ?? '',
    // El panel también revisa el diccionario de inglés (?lang=en)
    idiomas: idiomas.en ? { en: { db: idiomas.en.db, indice: idiomas.en.indice ?? null, generar: admin?.generarEn ?? null, validar: admin?.validarEn ?? (e => validarEntrada(e, OPCIONES_EN)) } } : {}
  }));
  // Cuentas: tienen su propia protección contra CSRF y límites de intentos
  // Pagos (Paddle) y cuentas se necesitan entre sí: cuentas muestra la suscripción y la cancela al borrar
  // la cuenta; pagos usa la sesión de cuentas para abrir el portal de cliente.
  let requiereSesion = null;
  const rutasPagos = crearPagos({ sql: db.sql, ...pagos, requiereSesion: (req, res, next) => requiereSesion(req, res, next) });
  const rutasCuentas = crearRutasCuentas({ sql: db.sql, ...cuentas, pagos: rutasPagos });
  requiereSesion = rutasCuentas.requiereSesion;
  app.use('/api/cuentas', crearLimite(limites.cuentas ?? limites.general * 2), rutasCuentas.rutas);
  app.use('/api/pagos', crearLimite(limites.cuentas ?? limites.general * 2), traducirMensajes, rutasPagos.rutas);
  // Hablar con Cerebrito (Premium)
  app.use('/api/chat', crearLimite(limites.general), traducirMensajes,
    crearRutasChat({ sql: db.sql, requierePremium: rutasCuentas.requierePremium, llamarIA: chat.llamarIA ?? null, maxDiaGlobal: chat.maxDiaGlobal }));
  // Textos Premium de Cuentos y Estudio: solo con sesión Premium
  app.use('/api/contenido', crearLimite(limites.general), traducirMensajes,
    crearRutasContenido({ requierePremium: rutasCuentas.requierePremium, contenido: contenidoPremium ?? crearContenidoPremium() }));
  app.use('/api', api);

  // Banderas (imágenes SVG del paquete flag-icons; cambian muy poco, se guardan 30 días en caché)
  app.use('/banderas', express.static(CARPETA_BANDERAS, { maxAge: '30d', immutable: true }));

  // Frontend
  // ads.txt: le dice a los anunciantes que AdSense puede vender espacios de esta página
  app.get('/ads.txt', (req, res) => (anunciosActivos
    ? res.type('text/plain').send(`google.com, ${cliente.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`)
    : res.status(404).type('text/plain').send('')));

  // La página principal se sirve con el nonce de esta respuesta en cada <script> (y la marca de AdSense)
  // (con la CSP de los anuncios, un <script> sin nonce no se ejecutaría). Lo mismo con el panel.
  const conScripts = archivo => {
    const plantilla = fs.readFileSync(path.join(CARPETA_PUBLICA, archivo), 'utf8');
    return (req, res) => {
      let html = plantilla.replace(/<script(?=[\s>])/g, `<script nonce="${res.locals.nonce}"`);
      if (anunciosActivos && archivo === 'index.html') html = html.replace('</head>', `  <meta name="google-adsense-account" content="${cliente}">\n</head>`);
      res.set('Cache-Control', 'no-cache').type('html').send(html);
    };
  };
  app.get(['/', '/index.html'], conScripts('index.html'));
  app.get(['/admin', '/admin.html'], conScripts('admin.html'));

  app.use(express.static(CARPETA_PUBLICA, { extensions: ['html'] }));   // /privacidad → privacidad.html

  // Errores inesperados
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'error-interno' });
  });

  return app;
}
