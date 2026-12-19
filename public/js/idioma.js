/* =========================================================
   Cerebrito — idioma de la página (español / inglés)
   - La primera vez se elige por el idioma del navegador:
     si la persona usa español → español; cualquier otro idioma → inglés.
   - El botón ES/EN de la barra lo cambia y se recuerda en este dispositivo.
   - Textos del HTML: el español va escrito normal y el inglés en atributos
       data-en="Search"  data-en-placeholder="…"  data-en-aria-label="…"  data-en-title="…"
   - Textos de JavaScript: L('Buscar', 'Search') devuelve el del idioma actual.
   Se carga en <head> (antes que todo) para que la página no "brinque" de idioma.
   ========================================================= */
(() => {
  'use strict';
  const CLAVE = 'cerebrito:idioma';
  const VALIDOS = ['es', 'en'];

  function detectar() {
    const lista = navigator.languages?.length ? navigator.languages : [navigator.language || 'es'];
    return String(lista[0] || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  }

  let elegido = null;
  try { elegido = localStorage.getItem(CLAVE); } catch { /* sin almacenamiento */ }
  const actual = VALIDOS.includes(elegido) ? elegido : detectar();
  const en = actual === 'en';
  document.documentElement.lang = actual;

  const ATRIBUTOS = ['placeholder', 'aria-label', 'title', 'href'];

  /** Pone los textos en inglés del HTML (data-en…). En español no hace nada: ya están escritos. */
  function aplicar(raiz = document) {
    if (!en) return;
    raiz.querySelectorAll('[data-en]').forEach(el => { el.textContent = el.dataset.en; });
    for (const a of ATRIBUTOS) {
      raiz.querySelectorAll(`[data-en-${a}]`).forEach(el => el.setAttribute(a, el.getAttribute(`data-en-${a}`)));
    }
    const titulo = document.querySelector('meta[name="description"]');
    if (titulo?.dataset.en) titulo.content = titulo.dataset.en;
  }

  function cambiar(nuevo) {
    if (!VALIDOS.includes(nuevo) || nuevo === actual) return;
    try { localStorage.setItem(CLAVE, nuevo); } catch { /* sin almacenamiento */ }
    // Una palabra de un diccionario no existe en el otro: app.js dice a dónde ir (su traducción o el inicio)
    if (/^#\/(palabra|buscar)\//.test(location.hash)) {
      let destino = '#/';
      try { destino = window.Idioma.destinoAlCambiar?.(nuevo) || '#/'; } catch { /* inicio */ }
      history.replaceState(null, '', `${location.pathname}${destino}`);
    }
    // Se recarga para que todo (textos, diccionario, voces) quede en el idioma nuevo
    location.reload();
  }

  function pintarBoton() {
    const b = document.getElementById('idioma-btn');
    if (!b) return;
    // El botón muestra el idioma AL QUE se cambia: en español dice "EN", en inglés dice "ES"
    b.textContent = en ? 'ES' : 'EN';
    b.setAttribute('aria-label', en ? 'Ver la página en español' : 'View the page in English');
    b.title = en ? 'Español' : 'English';
    b.lang = en ? 'es' : 'en';
  }

  document.addEventListener('DOMContentLoaded', () => {
    pintarBoton();
    document.getElementById('idioma-btn')?.addEventListener('click', () => cambiar(en ? 'es' : 'en'));
  });

  window.Idioma = {
    actual,
    en,
    detectar,
    aplicar,
    cambiar,
    /** L('texto en español', 'English text') */
    L: (es, ingles) => (en ? ingles : es),
    locale: en ? 'en-US' : 'es-DO',
    destinoAlCambiar: null       // app.js lo define: a dónde ir si se cambia de idioma viendo una palabra
  };
  window.L = window.Idioma.L;
})();
