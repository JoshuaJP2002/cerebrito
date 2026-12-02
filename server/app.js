// Aplicación Express: rutas de la API + archivos del frontend
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { esTerminoValido, normalizar } from './utils.js';

const CARPETA_PUBLICA = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const sinId = ({ id, ...resto }) => resto;

export function crearApp({
  db,
  diccionario,
  indice = null,
  origenesPermitidos = [],
  confiarProxy = false,
  limites = { general: 120, busquedas: 30 }
}) {
  const app = express();
  app.disable('x-powered-by');
  if (confiarProxy) app.set('trust proxy', 1);

  // Cabeceras de seguridad (CSP permite solo lo que la app usa)
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        'default-src': ["'self'"],
        'style-src': ["'self'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com'],
        'img-src': ["'self'", 'data:'],
        'connect-src': ["'self'", 'https://api.mymemory.translated.net']
      }
    }
  }));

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

  // Estado del servidor
  api.get('/salud', async (req, res) => {
    res.json({ ok: true, ia: diccionario.tieneIA, palabras: await db.contar() });
  });

  // Autocompletado
  api.get('/sugerencias', async (req, res) => {
    const q = String(req.query.q ?? '');
    if (!esTerminoValido(q)) return res.json([]);
    // Con índice: también sugiere palabras parecidas aunque estén mal escritas
    res.json(indice ? indice.sugerir(q, 6) : await db.sugerencias(normalizar(q), 6));
  });

  // Letras disponibles para Explorar
  api.get('/letras', async (req, res) => res.json(await db.letras()));

  // Lista paginada: /api/palabras?letra=a&pagina=1&limite=24
  api.get('/palabras', async (req, res) => {
    const letra = String(req.query.letra ?? '');
    if (letra && !/^\p{L}$/u.test(letra)) return res.status(400).json({ error: 'letra-invalida' });
    const pagina = Math.max(1, parseInt(req.query.pagina, 10) || 1);
    const limite = Math.min(60, Math.max(1, parseInt(req.query.limite, 10) || 24));
    res.json(await db.listar({ letra, pagina, limite }));
  });

  // Buscar una palabra (si no existe, se genera con IA)
  api.get('/palabras/:termino', crearLimite(limites.busquedas), async (req, res) => {
    const termino = req.params.termino.trim();
    if (!esTerminoValido(termino)) {
      return res.status(400).json({ error: 'termino-invalido', mensaje: 'Usa solo letras (máximo 40).' });
    }

    let r;
    try {
      r = await diccionario.obtener(termino, { forzar: req.query.forzar === '1' });
    } catch (err) {
      console.error('[BUSQUEDA]', err.message);
      return res.status(502).json({ error: 'ia-error', mensaje: 'No pudimos generar la definición ahora. Intenta más tarde.' });
    }

    switch (r.estado) {
      case 'ok':
        return res.json({ palabra: sinId(r.palabra), nueva: r.nueva });
      case 'quizas':
        return res.status(404).json({ error: 'quizas', mensaje: '¿Quizás quisiste buscar otra palabra?', sugerencias: r.sugerencias });
      case 'no-existe':
        return res.status(404).json({ error: 'no-existe', mensaje: 'No encontramos esa palabra en español.', sugerencias: r.sugerencias });
      case 'sin-ia':
        return res.status(404).json({ error: 'sin-ia', mensaje: 'Esta palabra aún no está en el diccionario.', sugerencias: r.sugerencias });
      case 'limite':
        return res.status(429).json({ error: 'limite-diario', mensaje: 'Llegamos al límite de palabras nuevas por hoy. ¡Vuelve mañana!' });
      default:
        return res.status(500).json({ error: 'error-interno' });
    }
  });

  api.get('/palabra-del-dia', async (req, res) => {
    const p = await db.porPosicion(Math.floor(Date.now() / 864e5));
    return p ? res.json({ palabra: sinId(p) }) : res.status(404).json({ error: 'vacio' });
  });

  api.get('/aleatoria', async (req, res) => {
    const p = await db.porPosicion(Math.floor(Math.random() * 1e9));
    return p ? res.json({ palabra: sinId(p) }) : res.status(404).json({ error: 'vacio' });
  });

  api.use((req, res) => res.status(404).json({ error: 'ruta-no-encontrada' }));
  app.use('/api', api);

  // Frontend
  app.use(express.static(CARPETA_PUBLICA));

  // Errores inesperados
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'error-interno' });
  });

  return app;
}
