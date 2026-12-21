// Contenido de Cuentos y Estudio: los textos completos viven SOLO en el servidor (server/contenido/).
//
// - La página recibe versiones "públicas" (public/js/historias.js, etc.) en las que lo Premium
//   lleva solo el título, la portada y cuántas páginas tiene, pero NO los textos ni las preguntas.
// - Cuando alguien con Premium abre un cuento o una unidad, la página pide el texto a
//   /api/contenido/... y el servidor revisa la sesión antes de entregarlo.
//
// Para editar un cuento o una unidad: cambia el archivo en server/contenido/ y después
// ejecuta `npm run contenido` para regenerar los archivos públicos (las pruebas avisan si se olvida).
import fs from 'node:fs';
import vm from 'node:vm';
import express from 'express';

const CARPETA = new URL('./contenido/', import.meta.url);
export const UNIDADES_GRATIS = 3;          // en cada libro de Estudio, las 3 primeras unidades son gratis
const MARCA = /\{([^}|]+)(?:\|([^}]+))?\}/g;
const plano = t => String(t ?? '').replace(MARCA, '$1');

/** Lee los cuatro archivos de contenido (son JavaScript que llenan window.*). */
export function cargarContenido(carpeta = CARPETA) {
  const ventana = {};
  const ctx = vm.createContext({ window: ventana });
  for (const f of ['historias.js', 'historias-en.js', 'estudio-datos.js', 'estudio-en.js']) {
    vm.runInContext(fs.readFileSync(new URL(f, carpeta), 'utf8'), ctx, { filename: f });
  }
  // Se pasan por JSON para tener objetos normales (no de otro "realm" de vm)
  const json = o => JSON.parse(JSON.stringify(o ?? null));
  return {
    historias: json(ventana.HISTORIAS) ?? [],
    historiasEn: json(ventana.HISTORIAS_EN) ?? {},
    estudio: json(ventana.ESTUDIO) ?? [],
    estudioEn: json(ventana.ESTUDIO_EN) ?? []
  };
}

const minutosDe = textos => Math.max(1, Math.round(textos.reduce((n, t) => n + plano(t).split(/\s+/).length, 0) / 90));
const esUnidadPremium = (m, i) => i >= UNIDADES_GRATIS;

// ---------- Versiones públicas (sin los textos Premium) ----------
function historiaPublica(h) {
  if (!h.premium) return h;
  const { paginas, moraleja, preguntas, ...resto } = h;      // eslint-disable-line no-unused-vars
  return {
    ...resto,
    protegido: true,
    min: minutosDe(paginas.map(p => p.texto)),
    paginas: paginas.map(p => ({ dibujo: p.dibujo, texto: '' })),
    moraleja: '',
    preguntas: []
  };
}
function historiaEnPublica(id, e, premium) {
  if (!premium) return e;
  return { titulo: e.titulo, autor: e.autor, resumen: e.resumen, min: minutosDe(e.paginas), paginas: [], moraleja: '', preguntas: [] };
}
function unidadPublica(u) {
  return {
    id: u.id, titulo: u.titulo, nivel: u.nivel, grado: u.grado,
    protegido: true,
    paginas: u.paginas.map(p => ({ t: p.t, d: p.d, p: [] })),
    quiz: u.quiz.map(() => ['', [], -1])
  };
}
const librosPublicos = libros => libros.map(m => ({ ...m, unidades: m.unidades.map((u, i) => (esUnidadPremium(m, i) ? unidadPublica(u) : u)) }));

const CABECERA = nombre => `/* =========================================================
   Cerebrito — ${nombre}
   ARCHIVO GENERADO: no lo edites a mano. El original está en server/contenido/
   y este se crea con \`npm run contenido\`. Lo Premium va sin textos: la página
   los pide al servidor (/api/contenido) solo si la cuenta tiene Premium.
   ========================================================= */
`;

/** Los cuatro archivos públicos: { 'historias.js': '...', ... } */
export function archivosPublicos(c = cargarContenido()) {
  const premiumIds = new Set(c.historias.filter(h => h.premium).map(h => h.id));
  const historiasEn = Object.fromEntries(Object.entries(c.historiasEn).map(([id, e]) => [id, historiaEnPublica(id, e, premiumIds.has(id))]));
  const js = (nombre, variable, valor) => `${CABECERA(nombre)}window.${variable} = ${JSON.stringify(valor, null, 1)};\n`;
  return {
    'historias.js': js('Cuentos', 'HISTORIAS', c.historias.map(historiaPublica)),
    'historias-en.js': js('Stories in English', 'HISTORIAS_EN', historiasEn),
    'estudio-datos.js': js('Estudio', 'ESTUDIO', librosPublicos(c.estudio)),
    'estudio-en.js': js('Study in English', 'ESTUDIO_EN', librosPublicos(c.estudioEn))
  };
}

// ---------- Lo Premium completo, para la API ----------
export function crearContenidoPremium(c = cargarContenido()) {
  return {
    /** { paginas: [{dibujo, texto}], moraleja, preguntas } o null */
    cuento(id, idioma = 'es') {
      const h = c.historias.find(x => x.id === id && x.premium);
      if (!h) return null;
      if (idioma === 'en') {
        const e = c.historiasEn[id];
        if (!e) return null;
        return { titulo: e.titulo, paginas: h.paginas.map((p, i) => ({ dibujo: p.dibujo, texto: e.paginas[i] ?? p.texto })), moraleja: e.moraleja, preguntas: e.preguntas };
      }
      return { titulo: h.titulo, paginas: h.paginas, moraleja: h.moraleja, preguntas: h.preguntas };
    },
    /** La unidad completa o null */
    unidad(materia, unidad, idioma = 'es') {
      const libros = idioma === 'en' ? c.estudioEn : c.estudio;
      const m = libros.find(x => x.id === materia);
      const i = m ? m.unidades.findIndex(u => u.id === unidad) : -1;
      if (i < 0 || !esUnidadPremium(m, i)) return null;
      return m.unidades[i];
    }
  };
}

/**
 * Rutas /api/contenido/*
 * @param {object} o
 * @param {Function[]} o.requierePremium  middlewares de cuentas.js (sesión + Premium)
 */
export function crearRutasContenido({ requierePremium, contenido = crearContenidoPremium() }) {
  const r = express.Router();
  r.use((req, res, next) => { res.set('Cache-Control', 'private, no-store'); next(); });
  const idioma = req => (req.query.lang === 'en' ? 'en' : 'es');
  const ID = /^[a-z0-9-]{1,60}$/;

  r.get('/cuento/:id', ...requierePremium, (req, res) => {
    if (!ID.test(req.params.id)) return res.status(400).json({ error: 'id-invalido' });
    const c = contenido.cuento(req.params.id, idioma(req));
    return c ? res.json(c) : res.status(404).json({ error: 'no-existe' });
  });
  r.get('/estudio/:materia/:unidad', ...requierePremium, (req, res) => {
    if (!ID.test(req.params.materia) || !ID.test(req.params.unidad)) return res.status(400).json({ error: 'id-invalido' });
    const u = contenido.unidad(req.params.materia, req.params.unidad, idioma(req));
    return u ? res.json(u) : res.status(404).json({ error: 'no-existe' });
  });
  r.use((req, res) => res.status(404).json({ error: 'ruta-no-encontrada' }));
  return r;
}
