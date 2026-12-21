/* =========================================================
   Cerebrito — Anuncios (Google AdSense)
   - Solo para quien NO tiene Premium (Premium = sin anuncios).
   - Solo en las páginas del diccionario, Explorar y Países: nunca en Juegos, Cuentos,
     Estudio, Mi cuenta ni Premium (las partes pensadas para los niños).
   - Todos los anuncios se piden con «tratamiento de niño» (data-tag-for-age-treatment="1"):
     Google desactiva los anuncios personalizados y el remarketing.
   - Si el servidor no tiene AdSense configurado, este archivo no hace nada.
   ========================================================= */
(function () {
  const L = window.L || ((es, en) => (window.Idioma?.en ? en : es));
  const VISTAS_CON_ANUNCIO = ['view-inicio', 'view-explorar', 'view-paises', 'view-pais'];
  const EN_MI_COMPU = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  let config = null;
  let scriptCargado = false;

  async function leerConfig() {
    if (config) return config;
    try {
      const r = await fetch('/api/anuncios', { credentials: 'same-origin' });
      config = r.ok ? await r.json() : { activo: false };
    } catch { config = { activo: false }; }
    return config;
  }

  // Espera a saber si hay sesión y si es Premium (para no mostrar un anuncio y quitarlo después)
  function sesionLista() {
    return new Promise(listo => {
      let n = 0;
      const mirar = () => (window.CerebritoSesion?.listo || ++n > 40 ? listo() : setTimeout(mirar, 250));
      mirar();
    });
  }

  function cargarScript(cliente) {
    if (scriptCargado) return;
    scriptCargado = true;
    const s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cliente)}`;
    document.head.appendChild(s);
  }

  function ponerAnuncio(vista, { cliente, slot }) {
    if (vista.querySelector('.anuncio')) return;            // uno por página; se queda al volver
    const caja = document.createElement('aside');
    caja.className = 'anuncio';
    caja.setAttribute('aria-label', L('Publicidad', 'Advertisement'));
    caja.innerHTML = `<small class="anuncio-etiqueta">${L('Publicidad', 'Advertisement')} · <a href="#/premium">${L('Quitar anuncios con Premium', 'Remove ads with Premium')}</a></small>`;
    const ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.dataset.adClient = cliente;
    ins.dataset.adSlot = slot;
    ins.dataset.adFormat = 'auto';
    ins.dataset.fullWidthResponsive = 'true';
    ins.dataset.tagForAgeTreatment = '1';                      // tratamiento de niño: sin anuncios personalizados
    caja.appendChild(ins);
    vista.appendChild(caja);
    cargarScript(cliente);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* bloqueador de anuncios */ }
  }

  async function revisar() {
    if (EN_MI_COMPU) return;
    const c = await leerConfig();
    if (!c.activo) return;
    await sesionLista();
    if (window.CerebritoSesion?.premium) {
      document.querySelectorAll('.anuncio').forEach(a => a.remove());
      return;
    }
    const vista = document.querySelector('.view:not([hidden])');
    if (vista && VISTAS_CON_ANUNCIO.includes(vista.id)) ponerAnuncio(vista, c);
  }

  // app.js cambia de página en "hashchange": se mira un momento después, cuando ya cambió
  window.addEventListener('hashchange', () => setTimeout(revisar, 50));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(revisar, 50));
  else setTimeout(revisar, 50);
})();
