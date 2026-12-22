// Chat con Cerebrito: solo Premium, perfil propio, límite diario, datos personales, historial y borrar.
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';
import { sinDatosPersonales, instrucciones, diaRD, LIMITE_DIARIO } from '../server/chat.js';

const CLAVE = 'una frase larga y segura';
const llamadas = [];
let falla = false;
async function iaFalsa(sistema, mensajes) {
  llamadas.push({ sistema, mensajes });
  if (falla) throw new Error('sin conexión');
  return `Respuesta ${llamadas.length}: escríbeme a ana@correo.com`;   // la IA nunca debería, pero se limpia igual
}

let ctx;
before(async () => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-chat-'));
  const db = await abrirBaseDeDatos({ url: `file:${path.join(carpeta, 'bd.db')}` });
  const app = crearApp({
    db, diccionario: crearDiccionario({ db, generar: null }),
    limites: { general: 1000, busquedas: 1000, cuentas: 1000 }, cuentas: { limites: { entrar: 1000 } },
    chat: { llamarIA: iaFalsa, maxDiaGlobal: 10_000 }
  });
  const server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
  ctx = { db, server, base: `http://127.0.0.1:${server.address().port}/api` };
});
after(() => ctx?.server.close());

async function cuenta(email, { premium = true } = {}) {
  let cookie = '';
  const nav = async (metodo, ruta, cuerpo) => {
    const r = await fetch(ctx.base + ruta, {
      method: metodo,
      headers: { ...(cookie ? { Cookie: cookie } : {}), ...(cuerpo ? { 'Content-Type': 'application/json' } : {}), 'X-Cerebrito': '1' },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    const c = /cb_sesion=[^;]+/.exec(r.headers.get('set-cookie') || '')?.[0];
    if (c) cookie = c;
    return { status: r.status, body: await r.json() };
  };
  await nav('POST', '/cuentas/registro', { email, contrasena: CLAVE, adulto: true });
  if (premium) await ctx.db.sql.ejecutar("UPDATE usuarios SET premium_hasta = datetime('now', '+30 days') WHERE email = ?", [email]);
  const perfil = (await nav('POST', '/cuentas/perfiles', { nombre: 'Ana', avatar: '🦊' })).body.perfil.id;
  return { nav, perfil };
}

describe('ayudas', () => {
  test('borra correos y teléfonos, pero no números cortos', () => {
    assert.equal(sinDatosPersonales('mi correo es ana.p@gmail.com'), 'mi correo es [correo]');
    assert.equal(sinDatosPersonales('llámame al 809-555-1234'), 'llámame al [número]');
    assert.equal(sinDatosPersonales('¿cuánto es 12 + 30?'), '¿cuánto es 12 + 30?');
    assert.equal(sinDatosPersonales('en 1492 llegó Colón'), 'en 1492 llegó Colón');
  });
  test('las instrucciones incluyen las reglas de seguridad y el modo', () => {
    const es = instrucciones('practicar', 'es');
    assert.match(es, /Nunca pidas datos personales/);
    assert.match(es, /EN INGLÉS/);
    const en = instrucciones('cuentos', 'en');
    assert.match(en, /Never ask for personal information/);
    assert.match(en, /The Hare and the Tortoise/, 'conoce los cuentos de Cerebrito');
  });
  test('el día del límite es el de República Dominicana', () => {
    assert.equal(diaRD(Date.UTC(2026, 11, 22, 3, 0)), '2026-12-21');   // 11:00 p. m. en RD
    assert.equal(diaRD(Date.UTC(2026, 11, 22, 5, 0)), '2026-12-22');
  });
});

describe('API del chat', () => {
  test('sin Premium no se puede; sin la cabecera de la página tampoco', async () => {
    const gratis = await cuenta('gratis@correo.com', { premium: false });
    assert.equal((await gratis.nav('POST', '/chat/mensaje', { perfil: gratis.perfil, texto: 'hola' })).status, 403);
    const r = await fetch(`${ctx.base}/chat/mensaje`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    assert.equal(r.status, 403);
  });

  test('conversa, recuerda lo anterior, limpia datos personales y guarda la transcripción', async () => {
    const { nav, perfil } = await cuenta('chat@correo.com');
    const uno = await nav('POST', '/chat/mensaje', { perfil, texto: '¿Por qué el cielo es azul? Mi tel es 809 555 1234', modo: 'curiosidades', idioma: 'es' });
    assert.equal(uno.status, 200);
    assert.equal(uno.body.restantes, LIMITE_DIARIO - 1);
    assert.match(uno.body.respuesta, /\[correo\]/);
    const conv = uno.body.conversacion;
    const ultima = llamadas.at(-1);
    assert.match(ultima.mensajes.at(-1).content, /\[número\]/, 'a la IA no le llega el teléfono');
    assert.match(ultima.sistema, /CURIOSIDADES/);

    await nav('POST', '/chat/mensaje', { perfil, conversacion: conv, texto: '¿Y de noche?', modo: 'estudio' });
    const segunda = llamadas.at(-1);
    assert.equal(segunda.mensajes.length, 3, 'recuerda la pregunta y la respuesta anteriores');
    assert.match(segunda.sistema, /CURIOSIDADES/, 'la conversación mantiene su modo');

    const lista = (await nav('GET', `/chat/conversaciones?perfil=${perfil}`)).body.conversaciones;
    assert.equal(lista.length, 1);
    assert.equal(lista[0].mensajes, 4);
    const t = (await nav('GET', `/chat/conversaciones/${conv}?perfil=${perfil}`)).body;
    assert.deepEqual(t.mensajes.map(m => m.rol), ['persona', 'cerebrito', 'persona', 'cerebrito']);
    assert.ok(!JSON.stringify(t).includes('555'), 'el teléfono no se guardó');
  });

  test('no se puede usar ni ver el perfil de otra cuenta', async () => {
    const a = await cuenta('dueno@correo.com');
    const conv = (await a.nav('POST', '/chat/mensaje', { perfil: a.perfil, texto: 'hola' })).body.conversacion;
    const b = await cuenta('otro@correo.com');
    assert.equal((await b.nav('POST', '/chat/mensaje', { perfil: a.perfil, texto: 'hola' })).status, 404);
    assert.equal((await b.nav('GET', `/chat/conversaciones/${conv}?perfil=${a.perfil}`)).status, 404);
    assert.equal((await b.nav('GET', `/chat/conversaciones/${conv}?perfil=${b.perfil}`)).status, 404);
  });

  test('límite diario: borrar conversaciones no regala preguntas', async () => {
    const { nav, perfil } = await cuenta('limite@correo.com');
    let ultima;
    for (let i = 0; i < LIMITE_DIARIO; i++) ultima = await nav('POST', '/chat/mensaje', { perfil, texto: `pregunta ${i}` });
    assert.equal(ultima.body.restantes, 0);
    const extra = await nav('POST', '/chat/mensaje', { perfil, texto: 'una más' });
    assert.equal(extra.status, 429);
    assert.equal((await nav('DELETE', `/chat/conversaciones?perfil=${perfil}`)).status, 200);
    assert.equal((await nav('GET', `/chat/conversaciones?perfil=${perfil}`)).body.conversaciones.length, 0);
    assert.equal((await nav('GET', `/chat/estado?perfil=${perfil}`)).body.restantes, 0);
    assert.equal((await nav('POST', '/chat/mensaje', { perfil, texto: 'otra' })).status, 429);
    // Los textos borrados no quedan guardados
    const textos = await ctx.db.sql.todos("SELECT texto FROM chat_mensajes WHERE perfil_id = ? AND texto <> ''", [perfil]);
    assert.equal(textos.length, 0);
  });

  test('si la IA falla, no se gasta la pregunta', async () => {
    const { nav, perfil } = await cuenta('falla@correo.com');
    falla = true;
    const r = await nav('POST', '/chat/mensaje', { perfil, texto: 'hola' });
    falla = false;
    assert.equal(r.status, 502);
    assert.equal((await nav('GET', `/chat/estado?perfil=${perfil}`)).body.restantes, LIMITE_DIARIO);
  });

  test('borrar el perfil borra sus conversaciones', async () => {
    const { nav, perfil } = await cuenta('borra@correo.com');
    await nav('POST', '/chat/mensaje', { perfil, texto: 'hola' });
    await nav('POST', '/cuentas/perfiles', { nombre: 'Beto', avatar: '🐼' });      // la cuenta necesita otro perfil
    assert.equal((await nav('DELETE', `/cuentas/perfiles/${perfil}`)).status, 200);
    assert.equal(await ctx.db.sql.uno('SELECT id FROM chat_conversaciones WHERE perfil_id = ?', [perfil]), null);
    assert.equal(await ctx.db.sql.uno('SELECT id FROM chat_mensajes WHERE perfil_id = ?', [perfil]), null);
  });
});
