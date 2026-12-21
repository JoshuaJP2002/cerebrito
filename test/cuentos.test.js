// Revisa que todos los cuentos estén completos y bien escritos
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../server/contenido/historias.js', import.meta.url), 'utf8'), ctx);
const HISTORIAS = [...ctx.window.HISTORIAS];
const MARCA = /\{([^}|]+)(?:\|([^}]+))?\}/g;

describe('cuentos', () => {
  test('hay cuentos y cada uno tiene un id único', () => {
    assert.ok(HISTORIAS.length >= 10);
    assert.equal(new Set(HISTORIAS.map(h => h.id)).size, HISTORIAS.length);
    for (const h of HISTORIAS) assert.match(h.id, /^[a-z0-9-]+$/);
  });

  for (const h of HISTORIAS) {
    test(`«${h.titulo}» está completo`, () => {
      assert.ok(h.titulo && h.autor && h.resumen && h.moraleja);
      assert.ok(['clasico', 'fabula', 'original'].includes(h.tipo), 'tipo');
      assert.ok(['3-6', '6-9', '9-12'].includes(h.edad), 'edad');
      assert.ok(Number.isInteger(h.color) && h.color >= 1 && h.color <= 20, 'color');
      assert.ok(h.portada.length >= 2 && h.portada.length <= 4, 'portada');
      assert.ok(h.paginas.length >= 5, 'al menos 5 páginas');
      for (const p of h.paginas) {
        assert.ok(p.dibujo && p.texto.length > 20, 'página con dibujo y texto');
        // Las marcas {palabra} deben estar bien cerradas
        const sinMarcas = p.texto.replace(MARCA, '');
        assert.ok(!/[{}|]/.test(sinMarcas), `marca rota en: ${p.texto}`);
      }
      assert.equal(h.preguntas.length, 3, '3 preguntas');
      for (const [q, ops, ok] of h.preguntas) {
        assert.ok(q && ops.length >= 2 && Number.isInteger(ok) && ok >= 0 && ok < ops.length, `pregunta: ${q}`);
      }
    });
  }

  test('los primeros 11 cuentos son gratis y los nuevos son Premium', () => {
    assert.ok(HISTORIAS.slice(0, 11).every(h => !h.premium));
    assert.ok(HISTORIAS.slice(11).length > 0 && HISTORIAS.slice(11).every(h => h.premium === true));
  });

  test('los clásicos dicen de dónde vienen y los originales son de Cerebrito', () => {
    for (const h of HISTORIAS) {
      if (h.tipo === 'original') assert.match(h.autor, /Cerebrito/);
      else assert.match(h.autor, /Esopo|Grimm|Andersen|Perrault|popular/);
    }
  });
});

describe('cuentos en inglés', () => {
  vm.runInContext(fs.readFileSync(new URL('../server/contenido/historias-en.js', import.meta.url), 'utf8'), ctx);
  const EN = ctx.window.HISTORIAS_EN;

  test('cada cuento tiene su versión en inglés con las mismas páginas y preguntas', () => {
    for (const h of HISTORIAS) {
      const e = EN[h.id];
      assert.ok(e, `falta en inglés: ${h.id}`);
      for (const campo of ['titulo', 'autor', 'resumen', 'moraleja']) assert.ok(e[campo]?.trim(), `${h.id}: falta ${campo}`);
      assert.equal(e.paginas.length, h.paginas.length, `${h.id}: distinto número de páginas`);
      assert.equal(e.preguntas.length, h.preguntas.length, `${h.id}: distinto número de preguntas`);
      e.preguntas.forEach(([q, ops, ok], i) => {
        assert.ok(q.trim() && ops.length === h.preguntas[i][1].length, `${h.id}: pregunta ${i + 1}`);
        assert.equal(ok, h.preguntas[i][2], `${h.id}: la respuesta correcta de la pregunta ${i + 1} cambió de lugar`);
      });
    }
    assert.deepEqual(Object.keys(EN).sort(), HISTORIAS.map(h => h.id).sort());
  });

  test('las palabras nuevas en inglés están bien marcadas', () => {
    for (const [id, e] of Object.entries(EN)) {
      const texto = [...e.paginas, e.moraleja].join(' ');
      const marcas = [...texto.matchAll(MARCA)];
      assert.ok(marcas.length >= 1, `${id}: no tiene palabras nuevas`);
      for (const m of marcas) assert.match(m[2] || m[1], /^[A-Za-z][A-Za-z' -]*$/, `${id}: palabra rara «${m[0]}»`);
      assert.equal((texto.match(/[{}]/g) || []).length, marcas.length * 2, `${id}: llaves sin cerrar`);
    }
  });
});
