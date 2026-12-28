// Copias de seguridad cifradas (respaldo.js)
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createClient } from '@libsql/client';
import { abrirBaseDeDatos } from '../server/db.js';
import { volcarBase, cifrar, descifrar, probarRestaurar, contarFilas, LARGO_MINIMO_CLAVE } from '../server/respaldo.js';

const CLAVE = 'una clave de respaldo muy larga 123';
const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'cerebrito-respaldo-'));
process.on('exit', () => { try { fs.rmSync(carpeta, { recursive: true, force: true }); } catch { /* abierto */ } });

describe('copias de seguridad', () => {
  test('copia toda la base real, se cifra, se abre y se restaura igual', async () => {
    const url = `file:${path.join(carpeta, 'origen.db')}`;
    const db = await abrirBaseDeDatos({ url });            // el esquema real de Cerebrito
    const c = createClient({ url });
    await c.execute({ sql: "INSERT INTO usuarios (email, nombre, hash_contrasena) VALUES (?, ?, ?)", args: ["o'neil@correo.com", 'Ana "la grande"', 'scrypt$1$2$3$x$y'] });
    await c.execute("INSERT INTO perfiles (usuario_id, nombre, avatar) VALUES (1, 'Pepe', '🦊')");
    await c.execute("INSERT INTO sesiones (token_hash, usuario_id, expira) VALUES ('abc', 1, datetime('now', '+1 day'))");
    await c.execute("INSERT INTO progreso (perfil_id, clave, datos) VALUES (1, 'favoritos', '[\"sol\",\"luna\"]')");

    const { sql, tablas } = await volcarBase(c);
    assert.equal(tablas.usuarios, 1);
    assert.equal(tablas.perfiles, 1);
    assert.equal(tablas.sesiones, 0, 'las sesiones no se copian');
    assert.ok(!sql.includes("'abc'"));

    const archivo = cifrar(sql, CLAVE);
    assert.ok(!archivo.includes(Buffer.from('correo.com')), 'el archivo no deja ver nada');
    const abierto = descifrar(archivo, CLAVE);
    assert.equal(abierto, sql);

    const conteo = await probarRestaurar(abierto);
    // Contar leyendo el texto da lo mismo que restaurar de verdad
    const rapido = contarFilas(abierto);
    for (const [t, n] of Object.entries(conteo)) assert.equal(rapido[t] ?? 0, n, `tabla ${t}`);
    assert.equal(conteo.usuarios, 1);
    assert.equal(conteo.progreso, 1);
    assert.equal(conteo.sesiones, 0);

    // Los textos raros (comillas, emojis) vuelven idénticos
    const otra = createClient({ url: ':memory:' });
    await otra.executeMultiple(abierto);
    const u = (await otra.execute('SELECT email, nombre FROM usuarios')).rows[0];
    assert.equal(u.email, "o'neil@correo.com");
    assert.equal(u.nombre, 'Ana "la grande"');
    assert.equal((await otra.execute('SELECT avatar FROM perfiles')).rows[0].avatar, '🦊');
    otra.close(); c.close(); db.sql?.cerrar?.();
  });

  test('con otra clave, o un archivo alterado, no se puede abrir', () => {
    const archivo = cifrar('SELECT 1;', CLAVE);
    assert.throws(() => descifrar(archivo, 'otra clave distinta y larga 456'), /clave no es correcta/);
    const alterado = Buffer.from(archivo);
    alterado[alterado.length - 1] ^= 1;
    assert.throws(() => descifrar(alterado, CLAVE), /clave no es correcta|dañado/);
    assert.throws(() => descifrar(Buffer.from('hola'), CLAVE), /no es una copia/);
  });

  test('cada copia es distinta aunque los datos sean iguales (sal e IV nuevos)', () => {
    assert.notDeepEqual(cifrar('SELECT 1;', CLAVE), cifrar('SELECT 1;', CLAVE));
  });

  test('los espacios o saltos de línea pegados sin querer no impiden abrir la copia', () => {
    assert.equal(descifrar(cifrar('SELECT 1;', `  ${CLAVE}\n`), CLAVE), 'SELECT 1;');
    assert.equal(descifrar(cifrar('SELECT 1;', CLAVE), `${CLAVE}\r\n`), 'SELECT 1;');
  });

  test('exige una clave larga', () => {
    assert.throws(() => cifrar('x', 'corta'), new RegExp(`al menos ${LARGO_MINIMO_CLAVE}`));
  });
});
