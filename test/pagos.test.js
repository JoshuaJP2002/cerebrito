// Pruebas de los pagos de Premium (Paddle): firma del webhook, suscripciones, orden, repetidos,
// portal de cliente y borrar la cuenta con una suscripción activa.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';
import { firmaValida } from '../server/pagos.js';

const CARPETA_TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-pagos-'));
process.on('exit', () => { try { fs.rmSync(CARPETA_TMP, { recursive: true, force: true }); } catch { /* abiertos */ } });

const SECRETO = 'pdl_ntfset_secreto_de_prueba';
const PRECIOS = { mensual: 'pri_mensual', anual: 'pri_anual' };
const CLAVE = 'una frase larga y segura';

const firmar = (cuerpo, { ts = Math.floor(Date.now() / 1000), secreto = SECRETO } = {}) =>
  `ts=${ts};h1=${crypto.createHmac('sha256', secreto).update(`${ts}:${cuerpo}`).digest('hex')}`;

// Una "API de Paddle" de mentira que anota lo que se le pide
const llamadas = [];
let apiFalla = false;
async function apiFalsa(metodo, ruta, cuerpo) {
  llamadas.push({ metodo, ruta, cuerpo });
  if (apiFalla) throw new Error('Paddle no responde');
  if (ruta.endsWith('/portal-sessions')) return { urls: { general: { overview: 'https://sandbox-customer-portal.paddle.com/cpl_123' } } };
  if (ruta.startsWith('/customers/')) return { email: 'porcorreo@correo.com' };
  return {};
}

let ctx;
before(async () => {
  const db = await abrirBaseDeDatos({ url: `file:${path.join(CARPETA_TMP, 'bd.db')}` });
  const app = crearApp({
    db, diccionario: crearDiccionario({ db, generar: null }),
    limites: { general: 1000, busquedas: 1000, cuentas: 1000 },
    cuentas: { limites: { entrar: 1000 } },
    pagos: { config: { entorno: 'sandbox', tokenCliente: 'test_token', precios: PRECIOS, secretoWebhook: SECRETO }, llamarApi: apiFalsa }
  });
  const server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
  const raiz = `http://127.0.0.1:${server.address().port}/api`;
  const navegador = () => {
    let cookie = '';
    return async (metodo, ruta, cuerpo) => {
      const res = await fetch(raiz + ruta, {
        method: metodo,
        headers: { ...(cookie ? { Cookie: cookie } : {}), ...(cuerpo ? { 'Content-Type': 'application/json' } : {}), 'X-Cerebrito': '1' },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined
      });
      const nueva = /cb_sesion=([^;]*)/.exec(res.headers.get('set-cookie') || '')?.[1];
      if (nueva !== undefined) cookie = nueva ? `cb_sesion=${nueva}` : '';
      return { status: res.status, body: await res.json() };
    };
  };
  const webhook = async (evento, { firma } = {}) => {
    const cuerpo = JSON.stringify(evento);
    const res = await fetch(`${raiz}/pagos/webhook`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Paddle-Signature': firma ?? firmar(cuerpo) }, body: cuerpo
    });
    return { status: res.status, body: await res.json() };
  };
  ctx = { db, server, navegador, webhook };
});
after(() => ctx?.server.close());

let nEvento = 0;
const evento = (tipo, datos, { ocurrio = new Date().toISOString(), id = `evt_${++nEvento}` } = {}) =>
  ({ event_id: id, event_type: tipo, occurred_at: ocurrio, data: datos });
const enDias = d => new Date(Date.now() + d * 86_400_000).toISOString();
const suscripcion = (o = {}) => ({
  id: 'sub_1', status: 'active', customer_id: 'ctm_1', custom_data: { usuario_id: '1' },
  items: [{ price: { id: PRECIOS.mensual } }],
  current_billing_period: { starts_at: new Date().toISOString(), ends_at: enDias(30) },
  scheduled_change: null, ...o
});
async function nuevaCuenta(email) {
  const nav = ctx.navegador();
  await nav('POST', '/cuentas/registro', { email, contrasena: CLAVE, adulto: true });
  const id = Number((await ctx.db.sql.uno('SELECT id FROM usuarios WHERE email = ?', [email])).id);
  return { nav, id };
}

describe('firma del webhook', () => {
  const cuerpo = Buffer.from('{"hola":1}');
  test('acepta la firma correcta y rechaza las demás', () => {
    const ahora = Math.floor(Date.now() / 1000);
    assert.equal(firmaValida(firmar(cuerpo, { ts: ahora }), cuerpo, SECRETO, ahora), true);
    assert.equal(firmaValida(firmar(cuerpo, { ts: ahora, secreto: 'otro' }), cuerpo, SECRETO, ahora), false);
    assert.equal(firmaValida(firmar(cuerpo, { ts: ahora }), Buffer.from('{"hola":2}'), SECRETO, ahora), false, 'cuerpo cambiado');
    assert.equal(firmaValida(firmar(cuerpo, { ts: ahora - 3600 }), cuerpo, SECRETO, ahora), false, 'firma vieja');
    assert.equal(firmaValida('ts=1;h1=xyz', cuerpo, SECRETO, ahora), false);
    assert.equal(firmaValida('', cuerpo, SECRETO, ahora), false);
    // Durante un cambio de secreto puede haber dos h1: basta con que uno sea bueno
    const buena = firmar(cuerpo, { ts: ahora }).split(';')[1];
    assert.equal(firmaValida(`ts=${ahora};h1=${'0'.repeat(64)};${buena}`, cuerpo, SECRETO, ahora), true);
  });

  test('el servidor rechaza avisos sin firma válida', async () => {
    const r = await ctx.webhook(evento('subscription.created', suscripcion()), { firma: 'ts=1;h1=abc' });
    assert.equal(r.status, 401);
  });

  test('la configuración pública no incluye secretos', async () => {
    const res = await fetch(`http://127.0.0.1:${ctx.server.address().port}/api/pagos/config`);
    const c = await res.json();
    assert.deepEqual(c, { disponible: true, entorno: 'sandbox', token: 'test_token', precios: PRECIOS });
    assert.ok(!JSON.stringify(c).includes(SECRETO));
  });
});

describe('suscripciones', () => {
  test('una suscripción activa da Premium y se ve en /yo', async () => {
    const { nav, id } = await nuevaCuenta('paga@correo.com');
    assert.equal((await nav('GET', '/cuentas/yo')).body.usuario.premium, false);
    const r = await ctx.webhook(evento('subscription.created', suscripcion({ id: 'sub_a', custom_data: { usuario_id: String(id) } })));
    assert.equal(r.status, 200);
    assert.equal(r.body.resultado, 'ok');
    const yo = (await nav('GET', '/cuentas/yo')).body.usuario;
    assert.equal(yo.premium, true);
    assert.equal(yo.maxPerfiles, 3);
    assert.equal(yo.suscripcion.plan, 'mensual');
    assert.equal(yo.suscripcion.estado, 'active');
    assert.equal(yo.suscripcion.gestionable, true);
  });

  test('el plan anual se reconoce por su precio', async () => {
    const { nav, id } = await nuevaCuenta('anual@correo.com');
    await ctx.webhook(evento('subscription.created', suscripcion({ id: 'sub_b', custom_data: { usuario_id: String(id) }, items: [{ price: { id: PRECIOS.anual } }], current_billing_period: { ends_at: enDias(365) } })));
    assert.equal((await nav('GET', '/cuentas/yo')).body.usuario.suscripcion.plan, 'anual');
  });

  test('un aviso repetido se aplica una sola vez', async () => {
    const { id } = await nuevaCuenta('repetido@correo.com');
    const e = evento('subscription.created', suscripcion({ id: 'sub_c', custom_data: { usuario_id: String(id) } }));
    assert.equal((await ctx.webhook(e)).body.resultado, 'ok');
    assert.equal((await ctx.webhook(e)).body.resultado, 'repetido');
  });

  test('un aviso viejo no pisa uno nuevo (Paddle no garantiza el orden)', async () => {
    const { nav, id } = await nuevaCuenta('orden@correo.com');
    const s = { id: 'sub_d', custom_data: { usuario_id: String(id) } };
    await ctx.webhook(evento('subscription.canceled', suscripcion({ ...s, status: 'canceled', current_billing_period: null }), { ocurrio: enDias(0) }));
    const viejo = await ctx.webhook(evento('subscription.created', suscripcion(s), { ocurrio: enDias(-1) }));
    assert.equal(viejo.body.resultado, 'viejo');
    assert.equal((await nav('GET', '/cuentas/yo')).body.usuario.premium, false);
  });

  test('cancelar al final del periodo mantiene Premium hasta esa fecha', async () => {
    const { nav, id } = await nuevaCuenta('cancela@correo.com');
    const s = { id: 'sub_e', custom_data: { usuario_id: String(id) } };
    await ctx.webhook(evento('subscription.created', suscripcion(s), { ocurrio: enDias(-2) }));
    await ctx.webhook(evento('subscription.updated', suscripcion({ ...s, scheduled_change: { action: 'cancel', effective_at: enDias(30) } }), { ocurrio: enDias(-1) }));
    let yo = (await nav('GET', '/cuentas/yo')).body.usuario;
    assert.equal(yo.premium, true);
    assert.ok(yo.suscripcion.cancelaEl, 'se sabe cuándo termina');
    // Al llegar la fecha, Paddle avisa que se canceló
    await ctx.webhook(evento('subscription.canceled', suscripcion({ ...s, status: 'canceled', current_billing_period: null })));
    yo = (await nav('GET', '/cuentas/yo')).body.usuario;
    assert.equal(yo.premium, false);
    assert.equal(yo.maxPerfiles, 1);
  });

  test('pausada no da Premium; atrasada en el pago sí (Paddle sigue cobrando)', async () => {
    const { nav, id } = await nuevaCuenta('estados@correo.com');
    const s = { id: 'sub_f', custom_data: { usuario_id: String(id) } };
    await ctx.webhook(evento('subscription.past_due', suscripcion({ ...s, status: 'past_due' }), { ocurrio: enDias(-1) }));
    assert.equal((await nav('GET', '/cuentas/yo')).body.usuario.premium, true);
    await ctx.webhook(evento('subscription.paused', suscripcion({ ...s, status: 'paused', current_billing_period: null })));
    assert.equal((await nav('GET', '/cuentas/yo')).body.usuario.premium, false);
  });

  test('sin usuario_id, se busca la cuenta por el correo del cliente en Paddle', async () => {
    const { nav } = await nuevaCuenta('porcorreo@correo.com');
    const r = await ctx.webhook(evento('subscription.created', suscripcion({ id: 'sub_g', customer_id: 'ctm_g', custom_data: null })));
    assert.equal(r.body.resultado, 'ok');
    assert.equal((await nav('GET', '/cuentas/yo')).body.usuario.premium, true);
  });

  test('otros avisos se aceptan pero no cambian nada', async () => {
    const r = await ctx.webhook(evento('transaction.completed', { id: 'txn_1' }));
    assert.equal(r.status, 200);
    assert.equal(r.body.resultado, 'ignorado');
  });
});

describe('portal y borrar la cuenta', () => {
  test('el portal de cliente necesita sesión y una suscripción', async () => {
    const anonimo = ctx.navegador();
    assert.equal((await anonimo('POST', '/pagos/portal')).status, 401);
    const { nav } = await nuevaCuenta('sinsub@correo.com');
    assert.equal((await nav('POST', '/pagos/portal')).status, 404);
  });

  test('con suscripción, el portal devuelve el enlace de Paddle', async () => {
    const { nav, id } = await nuevaCuenta('portal@correo.com');
    await ctx.webhook(evento('subscription.created', suscripcion({ id: 'sub_p', customer_id: 'ctm_p', custom_data: { usuario_id: String(id) } })));
    const r = await nav('POST', '/pagos/portal');
    assert.equal(r.status, 200);
    assert.match(r.body.url, /^https:\/\/sandbox-customer-portal\.paddle\.com\//);
    assert.deepEqual(llamadas.at(-1), { metodo: 'POST', ruta: '/customers/ctm_p/portal-sessions', cuerpo: { subscription_ids: ['sub_p'] } });
  });

  test('borrar la cuenta cancela la suscripción; si Paddle falla, no se borra', async () => {
    const { nav, id } = await nuevaCuenta('borra@correo.com');
    await ctx.webhook(evento('subscription.created', suscripcion({ id: 'sub_x', customer_id: 'ctm_x', custom_data: { usuario_id: String(id) } })));
    apiFalla = true;
    const fallo = await nav('DELETE', '/cuentas/yo', { contrasena: CLAVE });
    apiFalla = false;
    assert.equal(fallo.status, 409);
    assert.ok(await ctx.db.sql.uno('SELECT id FROM usuarios WHERE id = ?', [id]), 'la cuenta sigue');
    const ok = await nav('DELETE', '/cuentas/yo', { contrasena: CLAVE });
    assert.equal(ok.status, 200);
    assert.deepEqual(llamadas.at(-1), { metodo: 'POST', ruta: '/subscriptions/sub_x/cancel', cuerpo: { effective_from: 'immediately' } });
    assert.equal(await ctx.db.sql.uno('SELECT id FROM suscripciones WHERE usuario_id = ?', [id]), null);
    // Si después llega el aviso de la cancelación, se acepta sin error
    const tarde = await ctx.webhook(evento('subscription.canceled', suscripcion({ id: 'sub_x', status: 'canceled', custom_data: { usuario_id: String(id) }, current_billing_period: null })));
    assert.equal(tarde.status, 200);
    assert.equal(tarde.body.resultado, 'sin-usuario');
  });
});
