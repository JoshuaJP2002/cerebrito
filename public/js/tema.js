/* =========================================================
   Cerebrito — modo día / noche
   - AUTOMÁTICO por la hora del dispositivo de la persona:
     noche de 7:00 p. m. a 6:59 a. m., día el resto.
   - MANUAL con el botón 🌙/☀️. Lo que elija se respeta hasta
     el siguiente cambio de horario (al amanecer o al anochecer);
     ahí vuelve a ser automático.
   Se carga en <head> para aplicar el tema antes de pintar
   (así la página no "parpadea" en blanco al abrir de noche).
   ========================================================= */
(() => {
  'use strict';
  const CLAVE = 'cerebrito:tema';
  const HORA_NOCHE = 19;  // 7:00 p. m.
  const HORA_DIA = 7;     // 7:00 a. m.
  const raiz = document.documentElement;
  const L = window.L || (es => es);           // idioma.js se carga antes

  // Si se abre una sección directo (#/cuentos, #/juegos…), el contenido espera invisible
  // hasta que app.js la muestre: evita que primero se vea el inicio y luego "brinque".
  if (/^#\/[a-z]/.test(location.hash)) raiz.classList.add('cargando');

  const esDeNoche = (fecha = new Date()) => {
    const h = fecha.getHours();
    return h >= HORA_NOCHE || h < HORA_DIA;
  };
  const temaPorHora = () => (esDeNoche() ? 'noche' : 'dia');

  // Momento del próximo cambio automático (siguiente 7 a. m. o 7 p. m.).
  function proximoCambio(desde = new Date()) {
    const d = new Date(desde);
    d.setMinutes(0, 0, 0);
    const h = d.getHours();
    if (h >= HORA_NOCHE) { d.setDate(d.getDate() + 1); d.setHours(HORA_DIA); }
    else if (h < HORA_DIA) d.setHours(HORA_DIA);
    else d.setHours(HORA_NOCHE);
    return d.getTime();
  }

  // Elección manual guardada: { tema, hasta }. Si ya venció, se ignora.
  function eleccionManual() {
    try {
      const e = JSON.parse(localStorage.getItem(CLAVE));
      if (e && (e.tema === 'dia' || e.tema === 'noche') && Date.now() < e.hasta) return e.tema;
      localStorage.removeItem(CLAVE);
    } catch { /* sin almacenamiento o dato viejo */ }
    return null;
  }

  const temaActual = () => eleccionManual() || temaPorHora();

  function aplicar(tema) {
    raiz.dataset.tema = tema;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = tema === 'noche' ? '#1C1934' : '#FFD6E0';
    const btn = document.getElementById('tema-btn');
    if (btn) {
      const noche = tema === 'noche';
      // Íconos de línea si la página los tiene (index.html); si no (admin.html), los emojis de siempre
      if (document.getElementById('i-sol')) btn.innerHTML = `<svg class="ico" aria-hidden="true"><use href="#i-${noche ? 'sol' : 'luna'}"/></svg>`;
      else btn.textContent = noche ? '☀️' : '🌙';
      btn.setAttribute('aria-label', noche ? L('Cambiar a modo día', 'Switch to day mode') : L('Cambiar a modo noche', 'Switch to night mode'));
      btn.title = noche ? L('Modo día', 'Day mode') : L('Modo noche', 'Night mode');
      btn.setAttribute('aria-pressed', String(noche));
    }
  }

  // 1) Lo antes posible.
  aplicar(temaActual());

  // 2) Si la página queda abierta, revisar cada minuto (ej. se hace de noche).
  setInterval(() => {
    const t = temaActual();
    if (t !== raiz.dataset.tema) aplicar(t);
  }, 60 * 1000);

  // 3) El botón de la barra superior.
  document.addEventListener('DOMContentLoaded', () => {
    aplicar(raiz.dataset.tema);
    const boton = document.getElementById('tema-btn');
    boton?.addEventListener('click', () => {
      const nuevo = raiz.dataset.tema === 'noche' ? 'dia' : 'noche';
      try { localStorage.setItem(CLAVE, JSON.stringify({ tema: nuevo, hasta: proximoCambio() })); } catch { /* sin almacenamiento */ }
      // El nuevo tema se abre como un círculo desde el botón (en navegadores que lo permiten)
      const calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!document.startViewTransition || calma) return aplicar(nuevo);
      const r = boton.getBoundingClientRect();
      raiz.style.setProperty('--vt-x', `${r.left + r.width / 2}px`);
      raiz.style.setProperty('--vt-y', `${r.top + r.height / 2}px`);
      raiz.classList.add('cambiando-tema');
      const t = document.startViewTransition(() => aplicar(nuevo));
      t.finished.finally(() => raiz.classList.remove('cambiando-tema'));
    });
  });

  // Para pruebas.
  window.CerebritoTema = { esDeNoche, proximoCambio };
})();
