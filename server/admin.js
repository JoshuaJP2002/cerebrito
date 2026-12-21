// Panel de administrador: rutas /api/admin/* para revisar y corregir las palabras.
// Protegido con la contraseña ADMIN_CLAVE del archivo .env (o de las variables de Render).
// Sin ADMIN_CLAVE (o con una muy corta) el panel queda APAGADO.
import crypto from 'node:crypto';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { validarEntrada, ErrorValidacion } from './validacion.js';

export const LARGO_MINIMO_CLAVE = 12;
const resumen = texto => crypto.createHash('sha256').update(String(texto)).digest();

// idiomas: { en: { db, indice, generar, validar } } → el panel también maneja el diccionario de inglés (?lang=en)
export function crearRutasAdmin({ db, indice = null, generar = null, clave = '', idiomas = {} }) {
  const base = { db, indice, generar, validar: e => validarEntrada(e) };
  const dic = req => (req.query.lang === 'en' && idiomas.en ? { ...base, ...idiomas.en } : base);
  const r = express.Router();
  const activo = typeof clave === 'string' && clave.length >= LARGO_MINIMO_CLAVE;
  const claveResumida = activo ? resumen(clave) : null;

  // Pocos intentos por minuto: frena a quien intente adivinar la contraseña
  r.use(rateLimit({
    windowMs: 60_000, limit: 40, standardHeaders: 'draft-7', legacyHeaders: false,
    message: { error: 'demasiadas-peticiones', mensaje: 'Demasiados intentos. Espera un minuto.' }
  }));
  // Y contra quien intente adivinar la contraseña: 10 intentos FALLIDOS cada 15 minutos por IP
  const fallidos = rateLimit({
    windowMs: 15 * 60_000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false,
    requestWasSuccessful: (req, res) => res.statusCode !== 401,
    skipSuccessfulRequests: true,
    message: { error: 'demasiados-intentos', mensaje: 'Demasiados intentos fallidos. Espera 15 minutos.' }
  });
  r.use(fallidos);
  r.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  r.use(express.json({ limit: '50kb' }));

  // Contraseña en la cabecera "Authorization: Bearer ...". Se compara en tiempo constante.
  r.use((req, res, next) => {
    if (!activo) return res.status(503).json({ error: 'admin-apagado', mensaje: `El panel está apagado: define ADMIN_CLAVE (mínimo ${LARGO_MINIMO_CLAVE} caracteres).` });
    const enviada = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (!enviada || !crypto.timingSafeEqual(resumen(enviada), claveResumida)) {
      return res.status(401).json({ error: 'no-autorizado', mensaje: 'Contraseña incorrecta.' });
    }
    next();
  });

  const idValido = v => (/^\d+$/.test(v) ? Number(v) : null);
  const recargarIndice = d => d.indice?.recargar().catch(err => console.warn('[ADMIN] No se pudo recargar el índice:', err.message));

  r.get('/resumen', async (req, res) => {
    const d = dic(req);
    res.json({ ...(await d.db.adminResumen()), conIA: Boolean(d.generar), idiomas: ['es', ...Object.keys(idiomas)] });
  });

  r.get('/palabras', async (req, res) => {
    const filtros = ['recientes', 'sin-revisar', 'revisadas', 'no-aptas', 'mas-buscadas'];
    const filtro = filtros.includes(req.query.filtro) ? req.query.filtro : 'recientes';
    const pagina = Math.max(1, Math.min(1000, Number.parseInt(req.query.pagina, 10) || 1));
    const q = String(req.query.q || '').trim().slice(0, 40);
    res.json(await dic(req).db.adminListar({ q, filtro, pagina }));
  });

  r.get('/palabras/:id', async (req, res) => {
    const id = idValido(req.params.id);
    const p = id && await dic(req).db.porId(id);
    return p ? res.json({ palabra: p }) : res.status(404).json({ error: 'no-encontrada' });
  });

  // Guardar cambios: se valida igual que lo que escribe la IA
  r.put('/palabras/:id', async (req, res) => {
    const d = dic(req);
    const id = idValido(req.params.id);
    if (!id || !(await d.db.porId(id))) return res.status(404).json({ error: 'no-encontrada' });
    let entrada;
    try {
      entrada = d.validar({ ...req.body, existe: true });
    } catch (err) {
      if (err instanceof ErrorValidacion) return res.status(400).json({ error: 'invalida', mensaje: err.message });
      throw err;
    }
    const p = await d.db.actualizar(id, entrada);
    if (!p) return res.status(409).json({ error: 'repetida', mensaje: `Ya existe otra palabra «${entrada.palabra}».` });
    await recargarIndice(d);
    res.json({ palabra: p });
  });

  r.post('/palabras/:id/revisada', async (req, res) => {
    const id = idValido(req.params.id);
    const p = id && await dic(req).db.marcarRevisada(id, req.body?.revisada !== false);
    return p ? res.json({ palabra: p }) : res.status(404).json({ error: 'no-encontrada' });
  });

  // Propuesta nueva de la IA: NO se guarda; el administrador la revisa y decide
  r.post('/palabras/:id/regenerar', async (req, res) => {
    const d = dic(req);
    if (!d.generar) return res.status(503).json({ error: 'sin-ia', mensaje: 'Falta ANTHROPIC_API_KEY.' });
    const id = idValido(req.params.id);
    const actual = id && await d.db.porId(id);
    if (!actual) return res.status(404).json({ error: 'no-encontrada' });
    try {
      const respuesta = await d.generar(actual.palabra);
      const propuesta = respuesta && d.validar(respuesta);
      if (!propuesta) return res.status(422).json({ error: 'no-existe', mensaje: 'La IA dice que esta palabra no existe.' });
      res.json({ propuesta });
    } catch (err) {
      console.error('[ADMIN] Error al regenerar:', err.message);
      res.status(502).json({ error: 'ia-error', mensaje: 'La IA no respondió bien. Intenta otra vez.' });
    }
  });

  r.delete('/palabras/:id', async (req, res) => {
    const d = dic(req);
    const id = idValido(req.params.id);
    if (!id || !(await d.db.porId(id))) return res.status(404).json({ error: 'no-encontrada' });
    await d.db.borrar(id);
    await recargarIndice(d);
    res.json({ ok: true });
  });

  r.get('/no-encontradas', async (req, res) => {
    res.json({ terminos: await dic(req).db.listarNoEncontradas() });
  });

  // Permite que una búsqueda marcada como "no existe" se vuelva a intentar con la IA
  r.delete('/no-encontradas/:termino', async (req, res) => {
    await dic(req).db.borrarNoEncontradas([String(req.params.termino).slice(0, 60)]);
    res.json({ ok: true });
  });

  r.use((req, res) => res.status(404).json({ error: 'ruta-no-encontrada' }));
  return r;
}
