// Pruebas de la fila de espera de scrypt (seguridad.js): pocos cálculos a la vez,
// y "intenta en unos segundos" (503) cuando la fila se llena, en vez de tumbar el servidor.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { conTurno, configurarFila, estadoFila, ServidorOcupado, hashearContrasena, verificarContrasena } from '../server/seguridad.js';
import { abrirBaseDeDatos } from '../server/db.js';
import { crearDiccionario } from '../server/diccionario.js';
import { crearApp } from '../server/app.js';

const espera = ms => new Promise(r => setTimeout(r, ms));
const NORMAL = { maxALaVez: 2, maxEsperando: 30 };
after(() => configurarFila(NORMAL));

describe('fila de espera de las contraseñas', () => {
  test('nunca hay más cálculos a la vez que el máximo', async () => {
    configurarFila({ maxALaVez: 2, maxEsperando: 10 });
    let ahora = 0;
    let maximo = 0;
    const tarea = () => conTurno(async () => {
      ahora++; maximo = Math.max(maximo, ahora);
      await espera(20);
      ahora--;
      return 'ok';
    });
    const resultados = await Promise.all(Array.from({ length: 8 }, tarea));
    assert.deepEqual(resultados, Array(8).fill('ok'));
    assert.equal(maximo, 2);
    assert.deepEqual(estadoFila(), { activos: 0, esperando: 0 });       // todo se liberó
  });

  test('con la fila llena responde "ocupado" en vez de esperar sin fin', async () => {
    configurarFila({ maxALaVez: 1, maxEsperando: 1 });
    const lenta = () => conTurno(() => espera(50));
    const p1 = lenta();                         // se ejecuta
    const p2 = lenta();                         // espera en la fila
    await assert.rejects(lenta(), err => err instanceof ServidorOcupado && err.code === 'SERVIDOR_OCUPADO');
    await Promise.all([p1, p2]);
    assert.deepEqual(estadoFila(), { activos: 0, esperando: 0 });
  });

  test('un error dentro del turno no deja el turno ocupado', async () => {
    configurarFila({ maxALaVez: 1, maxEsperando: 5 });
    await assert.rejects(conTurno(async () => { throw new Error('falló'); }), /falló/);
    assert.equal(await conTurno(async () => 'sigue'), 'sigue');
    assert.deepEqual(estadoFila(), { activos: 0, esperando: 0 });
  });

  test('las contraseñas se siguen guardando y comprobando igual', async () => {
    configurarFila(NORMAL);
    const h = await hashearContrasena('una frase larga y bonita');
    assert.equal(await verificarContrasena('una frase larga y bonita', h), true);
    assert.equal(await verificarContrasena('otra cosa distinta', h), false);
  });

  test('la API responde 503 con Retry-After cuando hay demasiados intentos a la vez', async () => {
    const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-fila-'));
    const db = await abrirBaseDeDatos({ url: `file:${path.join(carpeta, 'bd.db')}` });
    const app = crearApp({
      db, diccionario: crearDiccionario({ db, generar: null }),
      limites: { general: 1000, busquedas: 1000, cuentas: 1000 },
      cuentas: { limites: { entrar: 1000 }, correo: { disponible: false } }
    });
    const server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
    try {
      configurarFila({ maxALaVez: 1, maxEsperando: 0 });
      const entrar = (idioma = 'es') => fetch(`http://127.0.0.1:${server.address().port}/api/cuentas/entrar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Cerebrito': '1', ...(idioma === 'en' ? { 'X-Idioma': 'en' } : {}) },
        body: JSON.stringify({ email: 'nadie@correo.com', contrasena: 'una frase larga y bonita' })
      });
      const respuestas = await Promise.all([entrar(), entrar(), entrar(), entrar('en'), entrar('en')]);
      const estados = respuestas.map(r => r.status);
      assert.ok(estados.includes(401), 'al menos uno se procesa (correo inexistente → 401)');
      const ocupadas = respuestas.filter(r => r.status === 503);
      assert.ok(ocupadas.length >= 1, `alguno debe recibir 503 (estados: ${estados})`);
      for (const r of ocupadas) {
        assert.equal(r.headers.get('retry-after'), '5');
        const body = await r.json();
        assert.equal(body.error, 'ocupado');
        assert.match(body.mensaje, /Intenta de nuevo en unos segundos|try again in a few seconds/);
      }
    } finally {
      configurarFila(NORMAL);
      await new Promise(r => server.close(r));
      try { fs.rmSync(carpeta, { recursive: true, force: true }); } catch { /* abierto */ }
    }
  });
});
