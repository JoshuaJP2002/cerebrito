// Revisa que todas las materias y unidades de Estudio estén completas
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../public/js/estudio-datos.js', import.meta.url), 'utf8'), ctx);
const MATERIAS = [...ctx.window.ESTUDIO];
const MARCA = /\{([^}|]+)(?:\|([^}]+))?\}/g;

describe('estudio', () => {
  test('materias universales + un libro «Mi País» por país', () => {
    assert.equal(new Set(MATERIAS.map(m => m.id)).size, MATERIAS.length, 'ids únicos');
    const universales = MATERIAS.filter(m => !m.pais);
    const paises = MATERIAS.filter(m => m.pais);
    assert.ok(universales.length >= 5, 'al menos 5 materias para todos los países');
    assert.ok(paises.some(m => m.pais === 'DO'), 'existe el libro de República Dominicana');
    assert.equal(new Set(paises.map(m => m.pais)).size, paises.length, 'un solo libro por país');
    for (const m of paises) assert.ok(/^[A-Z]{2}$/.test(m.pais) && m.paisNombre && m.bandera, `datos del país: ${m.id}`);
  });

  test('los libros universales no hablan de un solo país en sus unidades', () => {
    const universales = MATERIAS.filter(m => !m.pais);
    for (const m of universales) for (const u of m.unidades) {
      assert.ok(!/taín|Duarte|Restauración|República Dominicana/.test(JSON.stringify(u)), `${m.id}/${u.id} parece de un solo país`);
    }
  });

  for (const m of MATERIAS) {
    test(`${m.nombre}: unidades completas y de lo fácil a lo difícil`, () => {
      assert.ok(m.nombre && m.emoji && m.desc && m.color >= 1 && m.color <= 20);
      assert.ok(m.unidades.length >= 4, 'al menos 4 unidades');
      assert.equal(new Set(m.unidades.map(u => u.id)).size, m.unidades.length, 'ids de unidad únicos');
      // Primero primaria y después secundaria (nunca al revés)
      const niveles = m.unidades.map(u => u.nivel);
      assert.ok(niveles.every(n => ['primaria', 'secundaria'].includes(n)));
      assert.ok(niveles.indexOf('secundaria') === -1 || niveles.slice(niveles.indexOf('secundaria')).every(n => n === 'secundaria'));
      for (const u of m.unidades) {
        assert.ok(u.titulo && u.grado, `título y grado: ${u.id}`);
        assert.ok(u.paginas.length >= 3, `${u.id}: al menos 3 páginas`);
        for (const pg of u.paginas) {
          assert.ok(pg.t && pg.d && pg.p.length >= 1, `${u.id}: página completa`);
          for (const t of [...pg.p, pg.ej || '']) assert.ok(!/[{}]/.test(t.replace(MARCA, '')), `marca rota: ${t}`);
        }
        assert.ok(u.quiz.length >= 4, `${u.id}: al menos 4 preguntas`);
        for (const [q, ops, ok] of u.quiz) {
          assert.ok(q && ops.length >= 2 && Number.isInteger(ok) && ok >= 0 && ok < ops.length, `${u.id}: ${q}`);
          assert.equal(new Set(ops).size, ops.length, `opciones repetidas: ${q}`);
        }
      }
    });
  }
});
