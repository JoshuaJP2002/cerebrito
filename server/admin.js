// Panel de administrador: rutas /api/admin/* para revisar y corregir las palabras.
// Protegido con la contraseña ADMIN_CLAVE del archivo .env (o de las variables de Render).
// Sin ADMIN_CLAVE (o con una muy corta) el panel queda APAGADO.
// Con ADMIN_TOTP_SECRETO (npm run admin-2fa) además pide el código de 6 números de una app de
// autenticación: se entra con POST /entrar (contraseña + código) y se recibe una sesión de 8 horas.
import crypto from 'node:crypto';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { validarEntrada, ErrorValidacion } from './validacion.js';
import { secretoValido, verificarTotp } from './totp.js';

export const LARGO_MINIMO_CLAVE = 12;
const resumen = texto => crypto.createHash('sha256').update(String(texto)).digest();

// idiomas: { en: { db, indice, generar, validar } } → el panel también maneja el diccionario de inglés (?lang=en)
export function crearRutasAdmin({ db, indice = null, generar = null, clave = '', totp = '', idiomas = {} }) {
  const base = { db, indice, generar, validar: e => validarEntrada(e) };
  const dic = req => (req.query.lang === 'en' && idiomas.en ? { ...base, ...idiomas.en } : base);
  const r = express.Router();
  const activo = typeof clave === 'string' && clave.length >= LARGO_MINIMO_CLAVE;
  const claveResumida = activo ? resumen(clave) : null;
  const claveCorrecta = enviada => typeof enviada === 'string' && enviada.length > 0 && crypto.timingSafeEqual(resumen(enviada), claveResumida);
  // Verificación en dos pasos (código de una app de autenticación)
  const dosPasos = activo && secretoValido(totp);
  if (activo && totp && !dosPasos) console.warn('[ADMIN] ADMIN_TOTP_SECRETO no es válido: el panel funciona SIN verificación en dos pasos.');
  let ultimoCodigo = -1;                     // un código ya usado no sirve otra vez
  // Sesiones del panel: en la memoria del servidor (al reiniciar hay que volver a entrar).
  // Solo se guarda la huella SHA-256 de cada sesión, como en las cuentas.
  const HORAS_SESION = 8;
  const MAX_SESIONES = 5;
  const sesiones = new Map();                // huella → vence (ms)
  const huellaSesion = t => crypto.createHash('sha256').update(String(t)).digest('hex');
  const sesionValida = token => {
    if (!token || token.length > 100) return false;
    const h = huellaSesion(token);
    const vence = sesiones.get(h);
    if (vence && vence > Date.now()) return true;
    if (vence) sesiones.delete(h);
    return false;
  };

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

  const apagado = res => res.status(503).json({ error: 'admin-apagado', mensaje: `El panel está apagado: define ADMIN_CLAVE (mínimo ${LARGO_MINIMO_CLAVE} caracteres).` });

  // La página pregunta si debe pedir el código (no revela nada secreto)
  r.get('/config', (req, res) => res.json({ activo, dosPasos }));

  // Entrar: contraseña (+ código si hay dos pasos) → sesión de 8 horas
  r.post('/entrar', (req, res) => {
    if (!activo) return apagado(res);
    const { clave: enviada, codigo } = req.body || {};
    const claveOk = claveCorrecta(enviada);
    let contador = null;
    if (dosPasos) contador = verificarTotp(totp, codigo, { ultimo: ultimoCodigo });
    if (!claveOk || (dosPasos && contador === null)) {
      return res.status(401).json({ error: 'no-autorizado', mensaje: dosPasos ? 'La contraseña o el código no son correctos.' : 'Contraseña incorrecta.' });
    }
    if (dosPasos) ultimoCodigo = contador;
    const ahora = Date.now();
    for (const [h, vence] of sesiones) if (vence <= ahora) sesiones.delete(h);
    while (sesiones.size >= MAX_SESIONES) sesiones.delete(sesiones.keys().next().value);   // la más vieja
    const token = crypto.randomBytes(32).toString('base64url');
    sesiones.set(huellaSesion(token), ahora + HORAS_SESION * 3600_000);
    res.json({ token, horas: HORAS_SESION, dosPasos });
  });

  // ---------- Entrar en dos pasos (como Google o GitHub) ----------
  // Paso 1: la contraseña. Si es correcta y hay dos pasos, NO abre el panel: da un "pase" de 5 minutos
  // que solo sirve para el paso 2 (y aguanta pocos intentos de código).
  const MINUTOS_PASE = 5;
  const INTENTOS_PASE = 5;
  const pases = new Map();                   // huella → { vence, intentos }
  const crearSesion = () => {
    const ahora = Date.now();
    for (const [h, vence] of sesiones) if (vence <= ahora) sesiones.delete(h);
    while (sesiones.size >= MAX_SESIONES) sesiones.delete(sesiones.keys().next().value);
    const token = crypto.randomBytes(32).toString('base64url');
    sesiones.set(huellaSesion(token), ahora + HORAS_SESION * 3600_000);
    return token;
  };

  r.post('/entrar/clave', (req, res) => {
    if (!activo) return apagado(res);
    if (!claveCorrecta(req.body?.clave)) return res.status(401).json({ error: 'no-autorizado', mensaje: 'Contraseña incorrecta.' });
    if (!dosPasos) return res.json({ token: crearSesion(), horas: HORAS_SESION, dosPasos });
    const ahora = Date.now();
    for (const [h, p] of pases) if (p.vence <= ahora) pases.delete(h);
    while (pases.size >= 20) pases.delete(pases.keys().next().value);
    const pase = crypto.randomBytes(32).toString('base64url');
    pases.set(huellaSesion(pase), { vence: ahora + MINUTOS_PASE * 60_000, intentos: 0 });
    res.json({ necesitaCodigo: true, pase, minutos: MINUTOS_PASE });
  });

  // Paso 2: el código de la app, con el pase del paso 1
  r.post('/entrar/codigo', (req, res) => {
    if (!activo) return apagado(res);
    const { pase, codigo } = req.body || {};
    const h = typeof pase === 'string' && pase.length <= 100 ? huellaSesion(pase) : '';
    const p = pases.get(h);
    if (!dosPasos || !p || p.vence <= Date.now() || p.intentos >= INTENTOS_PASE) {
      pases.delete(h);
      return res.status(401).json({ error: 'pase-vencido', mensaje: 'Vuelve a escribir la contraseña.' });
    }
    const contador = verificarTotp(totp, codigo, { ultimo: ultimoCodigo });
    if (contador === null) {
      p.intentos++;
      return res.status(401).json({ error: 'codigo-incorrecto', mensaje: 'El código no es correcto. Mira el que muestra tu app ahora.' });
    }
    ultimoCodigo = contador;
    pases.delete(h);
    res.json({ token: crearSesion(), horas: HORAS_SESION, dosPasos });
  });

  // Todo lo demás: "Authorization: Bearer <sesión>". Sin dos pasos también vale la contraseña
  // directa (como antes). Las comparaciones son en tiempo constante.
  r.use((req, res, next) => {
    if (!activo) return apagado(res);
    const enviada = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (sesionValida(enviada) || (!dosPasos && claveCorrecta(enviada))) { req.sesionAdmin = enviada; return next(); }
    return res.status(401).json({ error: 'no-autorizado', mensaje: dosPasos ? 'Tu sesión venció. Vuelve a entrar.' : 'Contraseña incorrecta.' });
  });

  r.post('/salir', (req, res) => {
    sesiones.delete(huellaSesion(req.sesionAdmin));
    res.json({ ok: true });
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
