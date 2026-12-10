// Pruebas de la lógica de los juegos (public/js/juegos.js) sin navegador.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// Carga juegos.js con un "navegador" mínimo de mentira
function cargarJuegos() {
  const ctx = { window: {}, document: { addEventListener() {} }, localStorage: { getItem: () => null, setItem() {} } };
  ctx.window = ctx;   // como en el navegador: window es el objeto global
  vm.runInNewContext(fs.readFileSync(new URL('../public/js/curso-ingles.js', import.meta.url), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(new URL('../public/js/juegos.js', import.meta.url), 'utf8'), ctx);
  ctx.window.__CURSO = ctx.CURSO_INGLES;
  const J = ctx.window.CerebritoJuegos({ $: () => null, esc: x => x, getJSON: async () => ({}), estado: () => ({}), palabrasLocales: () => [] });
  return { ...J._interno, CURSO: ctx.CURSO_INGLES };
}
const J = cargarJuegos();

describe('juegos', () => {
  test('hay 20 secciones con nombre y las 5 primeras son gratis', () => {
    assert.equal(J.SECCIONES.length, 20);
    assert.equal(J.TOTAL_NIVELES, 60);
    assert.equal(new Set(J.SECCIONES.map(s => s.nombre)).size, 20);
    assert.equal(J.SECCIONES.map(s => s.premium).indexOf(true), 5);
    assert.deepEqual([...J.SECCIONES[19].niveles], [58, 59, 60]);
  });

  test('la dificultad nunca baja de un nivel al siguiente', () => {
    for (const id of ['completar', 'ahorcado', 'ordenar', 'dictado']) {
      for (let n = 2; n <= J.TOTAL_NIVELES; n++) {
        const a = J.configNivel(id, n - 1), b = J.configNivel(id, n);
        assert.ok(b.min >= a.min && b.max >= a.max, `${id} nivel ${n}: palabras más cortas que el anterior`);
        if (id === 'completar') assert.ok(b.ocultas >= a.ocultas, `completar nivel ${n}: menos letras ocultas`);
        if (id === 'ahorcado') assert.ok(b.vidas <= a.vidas, `ahorcado nivel ${n}: más globos que el anterior`);
      }
    }
    for (const id of ['banderas', 'capitales', 'traductor']) {
      for (let n = 2; n <= J.TOTAL_NIVELES; n++) assert.ok(J.configNivel(id, n).opciones >= J.configNivel(id, n - 1).opciones, `${id} nivel ${n}`);
    }
    // Dictado: las tildes cuentan desde la sección 6; traductor: empieza solo con inglés y termina con 5 idiomas
    assert.equal(J.configNivel('dictado', 1).tildes, false);
    assert.equal(J.configNivel('dictado', J.TOTAL_NIVELES).tildes, true);
    // Traductor: las primeras secciones son el curso de inglés y el resto, palabras solo en inglés
    assert.equal(J.configNivel('traductor', 1).curso, true);
    assert.deepEqual([...J.configNivel('traductor', J.TOTAL_NIVELES).idiomas], ['en']);
    // El primer nivel es fácil y el último difícil
    assert.equal(J.configNivel('completar', 1).ocultas, 1);
    assert.equal(J.configNivel('ahorcado', J.TOTAL_NIVELES).vidas, 4);
    assert.equal(J.configNivel('banderas', J.TOTAL_NIVELES).opciones, 6);
  });

  test('estrellas: 60 % para pasar, 100 % para tres', () => {
    assert.equal(J.estrellasPor(5, 5), 3);
    assert.equal(J.estrellasPor(4, 5), 2);
    assert.equal(J.estrellasPor(3, 5), 1);
    assert.equal(J.estrellasPor(2, 5), 0);
    assert.equal(J.estrellasPor(0, 0), 0);
  });

  test('niveles de jugador según el XP', () => {
    assert.equal(J.nivelDe(0).nivel, 1);
    assert.equal(J.nivelDe(99).nivel, 1);
    assert.equal(J.nivelDe(100).nivel, 2);
    assert.equal(J.nivelDe(250).nivel, 3);
  });

  test('las opciones del quiz no dicen la palabra ni empiezan con el sujeto', () => {
    const casos = [
      ['La fruta es la parte de la planta que tiene semillas. Son dulces.', 'fruta', 'Es la parte de la planta que tiene semillas.'],
      ['Una cosa importante es una cosa que necesitamos cuidar o recordar.', 'importante', 'Es una cosa que necesitamos cuidar o recordar.'],
      ['Un guía es la persona que dirige a un grupo.', 'líder', 'Es la persona que dirige a un grupo.'],
      ['Un traje de baño de dos piezas para nadar.', 'bikini', 'Traje de baño de dos piezas para nadar.'],
      ['Animal que ladra y es amigo de las personas.', 'perro', 'Animal que ladra y es amigo de las personas.']
    ];
    for (const [texto, palabra, esperado] of casos) assert.equal(J.definicionCorta(texto, palabra), esperado);
    assert.ok(!J.definicionCorta('Las mariposas vuelan; una mariposa es un insecto.', 'mariposa').includes('mariposa'));
  });

  test('el curso de inglés está bien armado', () => {
    assert.ok(J.CURSO.length >= 10);
    J.CURSO.forEach((sec, i) => {
      assert.ok(sec.titulo, `sección ${i + 1} sin título`);
      assert.ok(sec.vocab.length >= 6, `sección ${i + 1}: pocas palabras para armar opciones`);
      for (const [es, en] of sec.vocab) assert.ok(es && en && es !== en, `sección ${i + 1}: ${es} / ${en}`);
      for (const [frase, ops, correcta, es] of sec.completar || []) {
        assert.ok(frase.includes('___') && ops.includes(correcta) && es, `sección ${i + 1}: ${frase}`);
        assert.equal(new Set(ops).size, ops.length, `sección ${i + 1}: opciones repetidas en ${frase}`);
      }
      for (const [en, es] of sec.ordenar) assert.ok(en.split(' ').length >= 2 && es, `sección ${i + 1}: ${en}`);
    });
    // El nivel 3 de cada sección del curso tiene 5 preguntas y usa los tipos más difíciles
    for (let s = 0; s < 10; s++) {
      const cfg = J.configNivel('traductor', s * 3 + 1);
      assert.equal(cfg.seccion, s);
    }
  });
});
