// Pagos de Cerebrito Premium con Paddle (Paddle Billing): /api/pagos/*
//
// Cómo funciona:
// 1. La página abre el checkout de Paddle (Paddle.js) con el id del usuario en customData.
// 2. Paddle cobra y nos avisa por webhook (POST /api/pagos/webhook) cada vez que una suscripción
//    se crea, se renueva, se cancela, etc.
// 3. Con eso guardamos la suscripción y ponemos usuarios.premium_hasta. Lo demás de la app
//    (cuentos, juegos, estudio, perfiles, favoritos) ya mira premium_hasta.
//
// Seguridad:
// - El webhook solo se acepta con la firma HMAC-SHA256 correcta (PADDLE_WEBHOOK_SECRETO).
// - Cada evento se aplica una sola vez (event_id) y nunca un evento viejo encima de uno nuevo (occurred_at).
// - La llave de la API de Paddle solo vive en el servidor; la página solo recibe el token de cliente (público).
import express from 'express';
import crypto from 'node:crypto';

export const ESQUEMA_PAGOS = `
  CREATE TABLE IF NOT EXISTS suscripciones (
    id          TEXT PRIMARY KEY,                    -- sub_... de Paddle
    usuario_id  INTEGER NOT NULL,
    cliente_id  TEXT,                                -- ctm_... de Paddle (para el portal de cliente)
    estado      TEXT NOT NULL,                       -- active, trialing, past_due, paused, canceled
    plan        TEXT,                                -- mensual | anual
    hasta       TEXT,                                -- fin del periodo pagado (UTC, 'AAAA-MM-DD HH:MM:SS')
    cancela_el  TEXT,                                -- si se canceló, cuándo termina
    actualizado TEXT NOT NULL                        -- occurred_at del último evento aplicado (ISO)
  );
  CREATE INDEX IF NOT EXISTS idx_suscripciones_usuario ON suscripciones(usuario_id);
  CREATE TABLE IF NOT EXISTS pagos_eventos (
    event_id TEXT PRIMARY KEY,                       -- evt_... ya procesados (Paddle puede repetir avisos)
    tipo     TEXT NOT NULL,
    recibido TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

// Estados en los que la persona tiene Premium (past_due: Paddle sigue intentando cobrar)
const CON_ACCESO = ['active', 'trialing', 'past_due'];
// Unos días de margen después del fin del periodo, por si la renovación o el aviso tardan
const DIAS_MARGEN = 2;
const TOLERANCIA_FIRMA_S = 300;

const aSql = iso => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 19).replace('T', ' ');
};
const masDias = (sql, dias) => aSql(new Date(new Date(`${sql.replace(' ', 'T')}Z`).getTime() + dias * 86_400_000));

/**
 * Comprueba la cabecera Paddle-Signature ("ts=...;h1=...").
 * Se firma `${ts}:${cuerpo tal cual llegó}` con HMAC-SHA256 y el secreto del webhook.
 */
export function firmaValida(cabecera, cuerpo, secreto, ahoraS = Math.floor(Date.now() / 1000)) {
  if (!cabecera || !secreto || !Buffer.isBuffer(cuerpo)) return false;
  let ts = null;
  const firmas = [];
  for (const parte of String(cabecera).split(';')) {
    const i = parte.indexOf('=');
    if (i < 0) continue;
    const k = parte.slice(0, i).trim();
    const v = parte.slice(i + 1).trim();
    if (k === 'ts') ts = v;
    else if (k === 'h1') firmas.push(v);
  }
  if (!/^\d{1,12}$/.test(ts ?? '') || !firmas.length) return false;
  if (Math.abs(ahoraS - Number(ts)) > TOLERANCIA_FIRMA_S) return false;
  const esperada = crypto.createHmac('sha256', secreto).update(`${ts}:`).update(cuerpo).digest();
  return firmas.some(h => {
    if (!/^[0-9a-f]{64}$/i.test(h)) return false;
    return crypto.timingSafeEqual(Buffer.from(h, 'hex'), esperada);
  });
}

/**
 * @param {object} o
 * @param {object} o.sql            { uno, todos, ejecutar, lote }
 * @param {object} [o.config]       { entorno, tokenCliente, precios: { mensual, anual }, apiKey, secretoWebhook }
 * @param {Function} [o.requiereSesion]  middleware de cuentas.js
 * @param {Function} [o.llamarApi]  para las pruebas: (metodo, ruta, cuerpo) => datos
 */
export function crearPagos({ sql, config = {}, requiereSesion = null, llamarApi = null }) {
  const { uno, ejecutar } = sql;
  const entorno = config.entorno === 'production' ? 'production' : 'sandbox';
  const precios = { mensual: config.precios?.mensual || '', anual: config.precios?.anual || '' };
  const disponible = Boolean(config.tokenCliente && precios.mensual && precios.anual && config.secretoWebhook);
  const baseApi = entorno === 'production' ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com';

  // Llamadas a la API de Paddle (solo desde el servidor)
  const api = llamarApi ?? (async (metodo, ruta, cuerpo) => {
    if (!config.apiKey) throw new Error('Falta PADDLE_API_KEY');
    const r = await fetch(`${baseApi}${ruta}`, {
      method: metodo,
      headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      signal: AbortSignal.timeout(10_000)
    });
    const datos = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Paddle ${metodo} ${ruta}: HTTP ${r.status} ${datos?.error?.code ?? ''}`);
    return datos.data;
  });

  const planDe = s => {
    const ids = (s.items || []).map(i => i?.price?.id);
    if (ids.includes(precios.anual)) return 'anual';
    if (ids.includes(precios.mensual)) return 'mensual';
    return null;
  };

  /** Pone premium_hasta según las suscripciones de la persona. */
  async function recalcularPremium(usuarioId) {
    const marcas = CON_ACCESO.map(() => '?').join(', ');
    const f = await uno(`SELECT MAX(hasta) AS hasta FROM suscripciones WHERE usuario_id = ? AND estado IN (${marcas}) AND hasta IS NOT NULL`,
      [usuarioId, ...CON_ACCESO]);
    const hasta = f?.hasta ? masDias(f.hasta, DIAS_MARGEN) : null;
    await ejecutar('UPDATE usuarios SET premium_hasta = ? WHERE id = ?', [hasta, usuarioId]);
  }

  async function usuarioDe(s, anterior) {
    if (anterior) return Number(anterior.usuario_id);
    const id = Number(s.custom_data?.usuario_id);
    if (Number.isSafeInteger(id) && id > 0) {
      // Si el checkout dijo de quién es y esa cuenta ya no existe (se borró), no se le da a nadie más
      return (await uno('SELECT id FROM usuarios WHERE id = ?', [id])) ? id : null;
    }
    // Respaldo (compras sin usuario_id): el correo del cliente en Paddle, si hay llave de la API
    if (s.customer_id && (config.apiKey || llamarApi)) {
      try {
        const cliente = await api('GET', `/customers/${encodeURIComponent(s.customer_id)}`);
        const u = cliente?.email && await uno('SELECT id FROM usuarios WHERE email = ?', [String(cliente.email).toLowerCase()]);
        if (u) return Number(u.id);
      } catch (err) { console.error('[PAGOS] No se pudo leer el cliente:', err.message); }
    }
    return null;
  }

  async function aplicarSuscripcion(s, ocurrio) {
    if (!s?.id || !s.status) return 'sin-datos';
    const anterior = await uno('SELECT * FROM suscripciones WHERE id = ?', [s.id]);
    // Paddle no garantiza el orden: un aviso viejo nunca pisa uno más nuevo
    if (anterior && new Date(anterior.actualizado) > new Date(ocurrio)) return 'viejo';
    const usuarioId = await usuarioDe(s, anterior);
    if (!usuarioId) {
      console.warn(`[PAGOS] Suscripción ${s.id} sin usuario de Cerebrito (¿cuenta borrada?)`);
      return 'sin-usuario';
    }
    const hasta = s.current_billing_period?.ends_at ? aSql(s.current_billing_period.ends_at) : null;
    const cancelaEl = s.scheduled_change?.action === 'cancel' && s.scheduled_change.effective_at ? aSql(s.scheduled_change.effective_at) : null;
    await ejecutar(`
      INSERT INTO suscripciones (id, usuario_id, cliente_id, estado, plan, hasta, cancela_el, actualizado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET cliente_id = excluded.cliente_id, estado = excluded.estado,
        plan = COALESCE(excluded.plan, suscripciones.plan), hasta = excluded.hasta,
        cancela_el = excluded.cancela_el, actualizado = excluded.actualizado`,
    [s.id, usuarioId, s.customer_id ?? null, String(s.status), planDe(s), hasta, cancelaEl, String(ocurrio)]);
    await recalcularPremium(usuarioId);
    return 'ok';
  }

  /** Procesa un evento ya verificado. Devuelve qué pasó (para las pruebas y el registro). */
  async function procesarEvento(evento) {
    const id = evento?.event_id;
    const tipo = String(evento?.event_type ?? '');
    if (!id || !tipo) return 'sin-datos';
    if (await uno('SELECT event_id FROM pagos_eventos WHERE event_id = ?', [id])) return 'repetido';
    let resultado = 'ignorado';
    if (tipo.startsWith('subscription.')) resultado = await aplicarSuscripcion(evento.data, evento.occurred_at ?? new Date().toISOString());
    // Se anota DESPUÉS de aplicarlo: si algo falla, Paddle lo vuelve a mandar
    await ejecutar('INSERT OR IGNORE INTO pagos_eventos (event_id, tipo) VALUES (?, ?)', [id, tipo]);
    return resultado;
  }

  /** Lo que la página necesita saber de la suscripción de una persona. */
  async function suscripcionDe(usuarioId) {
    const f = await uno(`SELECT * FROM suscripciones WHERE usuario_id = ? ORDER BY
      CASE WHEN estado IN ('active', 'trialing', 'past_due') THEN 0 ELSE 1 END, actualizado DESC LIMIT 1`, [usuarioId]);
    if (!f) return null;
    return { plan: f.plan, estado: f.estado, hasta: f.hasta, cancelaEl: f.cancela_el, gestionable: Boolean(f.cliente_id) };
  }

  /**
   * Antes de borrar una cuenta: cancela sus suscripciones activas para que no le sigan cobrando.
   * Devuelve false si no se pudo (la cuenta no se borra).
   */
  async function cancelarAntesDeBorrar(usuarioId) {
    const marcas = ['active', 'trialing', 'past_due', 'paused'];
    const activas = await sql.todos(`SELECT id FROM suscripciones WHERE usuario_id = ? AND estado IN (${marcas.map(() => '?').join(', ')})`,
      [usuarioId, ...marcas]);
    for (const { id } of activas) {
      try { await api('POST', `/subscriptions/${encodeURIComponent(id)}/cancel`, { effective_from: 'immediately' }); }
      catch (err) { console.error('[PAGOS] No se pudo cancelar', id, err.message); return false; }
    }
    await ejecutar('DELETE FROM suscripciones WHERE usuario_id = ?', [usuarioId]);
    return true;
  }

  // ---------- Rutas ----------
  const r = express.Router();
  r.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

  // Datos públicos para abrir el checkout (el token de cliente de Paddle es público)
  r.get('/config', (req, res) => res.json(disponible
    ? { disponible: true, entorno, token: config.tokenCliente, precios }
    : { disponible: false }));

  // Avisos de Paddle: el cuerpo se lee crudo porque la firma se calcula sobre los bytes exactos
  r.post('/webhook', express.raw({ type: () => true, limit: '256kb' }), async (req, res) => {
    if (!config.secretoWebhook) return res.status(503).json({ error: 'pagos-apagados' });
    if (!firmaValida(req.get('paddle-signature'), req.body, config.secretoWebhook)) {
      return res.status(401).json({ error: 'firma-invalida' });
    }
    let evento;
    try { evento = JSON.parse(req.body.toString('utf8')); } catch { return res.status(400).json({ error: 'json-invalido' }); }
    try {
      const resultado = await procesarEvento(evento);
      res.json({ ok: true, resultado });
    } catch (err) {
      console.error('[PAGOS] Error al procesar', evento?.event_id, err.message);
      res.status(500).json({ error: 'error-interno' });      // Paddle lo reintenta
    }
  });

  // Portal de cliente de Paddle: cambiar de plan, tarjeta, ver facturas o cancelar
  const mismoOrigen = (req, res, next) => {
    const origen = req.get('origin');
    if (req.get('x-cerebrito') !== '1' || (origen && origen !== `${req.protocol}://${req.get('host')}` && origen !== `https://${req.get('host')}`)) {
      return res.status(403).json({ error: 'origen-no-permitido' });
    }
    next();
  };
  if (requiereSesion) {
    r.post('/portal', mismoOrigen, requiereSesion, async (req, res) => {
      const f = await uno('SELECT id, cliente_id FROM suscripciones WHERE usuario_id = ? AND cliente_id IS NOT NULL ORDER BY actualizado DESC LIMIT 1',
        [req.sesion.usuario.id]);
      if (!f) return res.status(404).json({ error: 'sin-suscripcion', mensaje: 'No tienes una suscripción.' });
      try {
        const sesion = await api('POST', `/customers/${encodeURIComponent(f.cliente_id)}/portal-sessions`, { subscription_ids: [f.id] });
        const url = sesion?.urls?.general?.overview;
        if (!url || !/^https:\/\//.test(url)) throw new Error('respuesta sin url');
        res.json({ url });
      } catch (err) {
        console.error('[PAGOS] Portal:', err.message);
        res.status(502).json({ error: 'portal-no-disponible', mensaje: 'No se pudo abrir la página de tu suscripción. Intenta de nuevo.' });
      }
    });
  }

  r.use((req, res) => res.status(404).json({ error: 'ruta-no-encontrada' }));

  return { rutas: r, disponible, procesarEvento, suscripcionDe, cancelarAntesDeBorrar, recalcularPremium };
}
