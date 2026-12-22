/* =========================================================
   Cerebrito — lógica del frontend (JavaScript sin frameworks)
   Funciona en dos modos:
   - SERVIDOR: si encuentra la API (/api), usa la base de datos y la IA.
   - LOCAL: si abres el HTML solo, usa las 30 palabras de data.js.
   ========================================================= */
(() => {
  'use strict';
  // Ícono de línea del conjunto de index.html (#i-…)
  const ico = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  // ---------- Configuración ----------
  // Si publicas el frontend en otro dominio (ej. GitHub Pages), define antes de este script:
  // <script>window.CEREBRITO_API = 'https://tu-servidor.onrender.com'</script>
  const API_BASE = String(window.CEREBRITO_API || '').replace(/\/$/, '');

  // ---------- Idioma de la página (public/js/idioma.js) ----------
  const IDIOMA = window.Idioma || { en: false, actual: 'es', locale: 'es-DO', L: es => es, aplicar() {} };
  const EN = IDIOMA.en;
  const L = IDIOMA.L;
  const LOCALE = IDIOMA.locale;
  const VOZ = EN ? 'en-US' : 'es-ES';           // voz para leer palabras y definiciones
  IDIOMA.aplicar();                             // textos del HTML en inglés (data-en)

  // Traducción automática al otro idioma de Cerebrito: el diccionario de español traduce al inglés y el de inglés al español
  const TRAD = EN
    ? { code: 'es', nombre: 'Spanish', bandera: '🇪🇸', voz: 'es-MX' }
    : { code: 'en', nombre: 'Inglés', bandera: '🇬🇧', voz: 'en-US' };
  // Favoritos, recientes e idiomas de traducción se guardan aparte para cada diccionario
  const K = clave => (EN ? `${clave}-en` : clave);
  // Todas las peticiones del diccionario llevan el idioma (?lang=en)
  const conLang = ruta => (EN ? `${ruta}${ruta.includes('?') ? '&' : '?'}lang=en` : ruta);
  const VALID_QUERY = /^\p{L}[\p{L}\s'-]{0,39}$/u;
  const POR_PAGINA = 24;

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
      catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* sin almacenamiento */ }
    }
  };

  // ---------- Utilidades ----------
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const norm = s => String(s).trim().toLowerCase().normalize('NFD')
    .replace(/ñ/g, 'ñ').replace(/[̀-ͯ]/g, '');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mini = w => ({ palabra: w.palabra, emoji: w.emoji, tipo: w.tipo, simple: w.simple, adulto: w.adulto });

  // Las 30 palabras de data.js son en español: en inglés, sin servidor no hay palabras
  const LOCAL_WORDS = EN ? [] : [...(window.PALABRAS || [])].sort((a, b) => a.palabra.localeCompare(b.palabra, 'es'));
  const LOCAL_BY_KEY = new Map(LOCAL_WORDS.map(w => [norm(w.palabra), w]));
  const firstLetter = w => norm(w.palabra)[0].toUpperCase();

  function levenshtein(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
    }
    return d[a.length][b.length];
  }

  const tolerancia = largo => (largo <= 4 ? 1 : largo <= 8 ? 2 : 3);

  // Favoritos guardados como objetos pequeños (las versiones anteriores guardaban solo el texto)
  const favsGuardados = store.get(K('favoritos'), [])
    .map(f => (typeof f === 'string' ? (LOCAL_BY_KEY.get(norm(f)) && mini(LOCAL_BY_KEY.get(norm(f)))) : f))
    .filter(Boolean);

  const state = {
    modo: 'local',                                  // 'servidor' | 'local'
    ia: false,
    total: LOCAL_WORDS.length,
    level: store.get('nivel', 'both'),              // kids | adults | both
    favs: favsGuardados,
    recent: store.get(K('recientes'), []),
    explore: { letra: 'Todas', pagina: 1, paginas: 1, palabras: [], letras: [] },
    categorias: null,                                   // lista de temas (se pide una vez)
    tema: { id: '', info: null, pagina: 1, paginas: 1, total: 0, palabras: [] },
    current: { type: 'loading', q: '' }
  };

  const els = {
    form: $('#search-form'), input: $('#search-input'), sugg: $('#suggestions'),
    levels: $('#levels'), recent: $('#recent'), random: $('#random-btn'),
    result: $('#result'), alphabet: $('#alphabet'), exploreGrid: $('#explore-grid'),
    exploreMore: $('#explore-more'), favGrid: $('#fav-grid'), count: $('#word-count'),
    toast: $('#toast'), modeBadge: $('#mode-badge'),
    exTemas: $('#explorar-temas'), exTema: $('#explorar-tema'), exAbc: $('#explorar-abc'), exModos: $('#explorar-modos'),
    temasGrid: $('#temas-grid'), temaCab: $('#tema-cabecera'), temaGrid: $('#tema-grid'), temaMas: $('#tema-mas')
  };

  let toastTimer;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2400);
  }

  // =========================================================
  //  VOZ DEL NARRADOR
  //  Busca la voz más natural que tenga el dispositivo:
  //  las "Natural"/"Neural" de Microsoft Edge, las de Google, las "mejoradas" de Apple...
  // =========================================================
  const hayVoz = 'speechSynthesis' in window;
  let voces = [];
  const ACENTOS_LATINOS = ['es-MX', 'es-US', 'es-419', 'es-DO', 'es-CO', 'es-AR', 'es-CL', 'es-PE', 'es-VE'];

  function cargarVoces() {
    if (hayVoz) voces = speechSynthesis.getVoices();
  }

  function puntuarVoz(v, lang) {
    const nombre = v.name.toLowerCase();
    const vLang = v.lang.replace('_', '-');
    let p = 0;
    if (/natural|neural|online/.test(nombre)) p += 30;                  // voces neuronales (Edge, Windows)
    if (/premium|enhanced|mejorada|siri/.test(nombre)) p += 20;         // voces mejoradas (Apple)
    if (/google/.test(nombre)) p += 15;                                 // voces de Google (Chrome, Android)
    if (vLang === lang) p += 8;                                         // mismo país exacto
    if (lang.startsWith('es') && ACENTOS_LATINOS.includes(vLang)) p += 6; // español latinoamericano
    if (/compact|espeak/.test(nombre)) p -= 20;                         // voces de baja calidad
    return p;
  }

  function mejorVoz(lang) {
    const base = lang.slice(0, 2);
    const candidatas = voces.filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(base));
    if (!candidatas.length) return null;
    return candidatas.reduce((mejor, v) => (puntuarVoz(v, lang) > puntuarVoz(mejor, lang) ? v : mejor));
  }

  // ---------- Botón de audio: el mismo botón inicia y detiene ----------
  let botonSonando = null;
  let vigilante = null;

  function marcarBoton(boton, sonando) {
    if (!boton) return;
    if (sonando) {
      boton.dataset.original = boton.innerHTML;
      boton.dataset.etiqueta = boton.getAttribute('aria-label') || '';
      boton.innerHTML = boton.matches('.icon-btn') ? ico('detener') : boton.matches('.jg-escuchar') ? '⏹️' : boton.matches('.mini-btn') ? `${ico('detener')}<span>${L('Detener', 'Stop')}</span>` : L('⏹️ Detener', '⏹️ Stop');
      boton.setAttribute('aria-label', L('Detener el audio', 'Stop the audio'));
      boton.classList.add('sonando');
      boton.setAttribute('aria-pressed', 'true');
    } else if (boton.dataset.original !== undefined) {
      boton.innerHTML = boton.dataset.original;
      if (boton.dataset.etiqueta) boton.setAttribute('aria-label', boton.dataset.etiqueta); else boton.removeAttribute('aria-label');
      delete boton.dataset.original;
      delete boton.dataset.etiqueta;
      boton.classList.remove('sonando');
      boton.removeAttribute('aria-pressed');
    }
  }

  function detenerAudio() {
    clearInterval(vigilante);
    if (hayVoz) speechSynthesis.cancel();
    marcarBoton(botonSonando, false);
    botonSonando = null;
  }

  function speak(text, lang = 'es-ES', boton = null) {
    if (!hayVoz) return toast(L('Tu navegador no puede leer en voz alta 😕', 'Your browser cannot read aloud 😕'));
    // Tocar el mismo botón mientras suena = detener
    if (boton && boton === botonSonando) return detenerAudio();
    detenerAudio();

    const u = new SpeechSynthesisUtterance(text);
    // Para español se busca primero un acento latinoamericano
    const voz = mejorVoz(lang.startsWith('es') ? 'es-MX' : lang);
    if (voz) { u.voice = voz; u.lang = voz.lang; } else { u.lang = lang; }
    // Las voces neuronales ya suenan naturales a velocidad normal; las básicas se entienden mejor un poco más lentas
    u.rate = voz && puntuarVoz(voz, lang) >= 15 ? 1 : 0.9;

    const terminar = () => { if (botonSonando === boton) detenerAudio(); };
    u.onend = terminar;
    u.onerror = terminar;
    if (boton) {
      botonSonando = boton;
      marcarBoton(boton, true);
      // Algunos navegadores no avisan cuando termina: se revisa cada medio segundo
      vigilante = setInterval(() => {
        if (!speechSynthesis.speaking && !speechSynthesis.pending) terminar();
      }, 500);
    }
    speechSynthesis.speak(u);
  }

  async function getJSON(ruta, opciones = {}) {
    const res = await fetch(API_BASE + ruta, opciones);
    let body = null;
    try { body = await res.json(); } catch { /* respuesta sin JSON */ }
    return { status: res.status, ok: res.ok, body };
  }

  // =========================================================
  //  FUENTE DE DATOS: servidor o local
  // =========================================================
  const Fuente = {
    async detectar() {
      if (location.protocol === 'file:' && !API_BASE) return;
      try {
        const r = await getJSON(conLang('/api/salud'), { signal: AbortSignal.timeout(3000) });
        if (r.ok && r.body && r.body.ok === true) {
          state.modo = 'servidor';
          state.ia = r.body.ia;
          state.total = r.body.palabras;
        }
      } catch { /* sin servidor: modo local */ }
    },

    /** Devuelve { tipo: 'ok'|'quizas'|'no-existe'|'sin-ia'|'limite'|'error', palabra?, nueva?, sugerencias?, mensaje? } */
    async buscar(q, { forzar = false } = {}) {
      if (state.modo === 'servidor') {
        try {
          const r = await getJSON(conLang(`/api/palabras/${encodeURIComponent(q)}${forzar ? '?forzar=1' : ''}`));
          if (r.ok) {
            if (r.body.nueva) state.total++;
            return { tipo: 'ok', palabra: r.body.palabra, nueva: r.body.nueva, variantes: r.body.variantes || [], aviso: r.body.aviso || null };
          }
          const b = r.body || {};
          const tipo = ['quizas', 'no-existe', 'sin-ia', 'limite-diario'].includes(b.error)
            ? (b.error === 'limite-diario' ? 'limite' : b.error) : 'error';
          return { tipo, mensaje: b.mensaje, sugerencias: b.sugerencias || [] };
        } catch {
          return { tipo: 'error', mensaje: L('No pudimos conectar con el servidor.', 'We could not connect to the server.'), sugerencias: [] };
        }
      }
      const w = LOCAL_BY_KEY.get(norm(q));
      if (w) return { tipo: 'ok', palabra: w, nueva: false };
      const parecidas = Fuente.similaresLocal(q);
      if (parecidas.length && !forzar) return { tipo: 'quizas', sugerencias: parecidas };
      return { tipo: 'sin-ia', sugerencias: parecidas };
    },

    // Misma regla que el servidor: más tolerancia de errores en palabras largas
    similaresLocal(q, max = 4) {
      const k = norm(q);
      const limite = tolerancia(k.length);
      return LOCAL_WORDS.map(w => ({ w, d: levenshtein(k, norm(w.palabra)) }))
        .filter(x => x.d > 0 && x.d <= limite).sort((a, b) => a.d - b.d).slice(0, max).map(x => mini(x.w));
    },

    async sugerencias(q, signal) {
      const k = norm(q);
      if (state.modo === 'servidor') {
        const r = await getJSON(conLang(`/api/sugerencias?q=${encodeURIComponent(q)}`), { signal });
        return r.ok ? r.body : [];
      }
      const starts = LOCAL_WORDS.filter(w => norm(w.palabra).startsWith(k)).map(w => ({ ...w, coincidencia: 'prefijo' }));
      if (starts.length >= 6 || k.length < 3) return starts.slice(0, 6);
      const lim = tolerancia(k.length);
      const parecidas = LOCAL_WORDS
        .filter(w => !norm(w.palabra).startsWith(k))
        .map(w => ({ w, d: Math.min(levenshtein(k, norm(w.palabra)), levenshtein(k, norm(w.palabra).slice(0, k.length))) }))
        .filter(x => x.d <= lim).sort((a, b) => a.d - b.d)
        .map(x => ({ ...x.w, coincidencia: 'parecida' }));
      return [...starts, ...parecidas].slice(0, 6);
    },

    async letras() {
      if (state.modo === 'servidor') {
        const r = await getJSON(conLang('/api/letras'));
        return r.ok ? r.body : [];
      }
      return [...new Set(LOCAL_WORDS.map(firstLetter))];
    },

    async listar(letra, pagina) {
      if (state.modo === 'servidor') {
        const l = letra === 'Todas' ? '' : letra;
        const r = await getJSON(conLang(`/api/palabras?letra=${encodeURIComponent(l)}&pagina=${pagina}&limite=${POR_PAGINA}`));
        return r.ok ? r.body : { total: 0, pagina: 1, paginas: 1, palabras: [] };
      }
      const lista = letra === 'Todas' ? LOCAL_WORDS : LOCAL_WORDS.filter(w => firstLetter(w) === letra);
      return { total: lista.length, pagina: 1, paginas: 1, palabras: lista.map(mini) };
    },

    /** Temas para Explorar (solo con servidor). */
    async categorias() {
      if (state.modo !== 'servidor') return [];
      const r = await getJSON(conLang('/api/categorias'));
      return r.ok ? r.body : [];
    },

    async categoria(id, pagina) {
      const r = await getJSON(conLang(`/api/categorias/${encodeURIComponent(id)}?pagina=${pagina}&limite=${POR_PAGINA}`));
      return r.ok ? r.body : null;
    },

    async delDia() {
      if (state.modo === 'servidor') {
        const r = await getJSON(conLang('/api/palabra-del-dia'));
        if (r.ok) return r.body.palabra;
        if (EN) return null;                  // el diccionario de inglés todavía está vacío
      }
      if (!LOCAL_WORDS.length) return null;
      const d = new Date();
      const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
      return LOCAL_WORDS[day % LOCAL_WORDS.length];
    },

    async aleatoria() {
      if (state.modo === 'servidor') {
        const r = await getJSON(conLang('/api/aleatoria'));
        if (r.ok) return r.body.palabra;
      }
      if (!LOCAL_WORDS.length) return null;
      return LOCAL_WORDS[Math.floor(Math.random() * LOCAL_WORDS.length)];
    }
  };

  // Traducción automática para palabras que no están en el diccionario
  const onlineCache = new Map();
  async function translateOnline(q) {
    const key = norm(q);
    if (onlineCache.has(key)) return onlineCache.get(key);
    try {
      const pairs = await Promise.all([TRAD.code].map(async code => {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${IDIOMA.actual}|${code}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return [code, (data && data.responseData && data.responseData.translatedText) || '—'];
      }));
      const trad = Object.fromEntries(pairs);
      onlineCache.set(key, trad);
      return trad;
    } catch (err) {
      console.warn('Traducción en línea no disponible:', err);
      return null;
    }
  }

  // =========================================================
  //  CONTROLES
  // =========================================================
  function renderMode() {
    if (!els.modeBadge) return;
    const palabras = `${numero(state.total)} ${L('palabras', 'words')}`;
    // Un puntito "en vivo" + el número de palabras (solo números y textos fijos: seguro para innerHTML)
    const texto = state.modo === 'servidor'
      ? (state.ia ? `${palabras} · ${L('IA activa', 'AI on')}` : palabras)
      : `${L('Modo sin servidor', 'Offline mode')} · ${palabras}`;
    els.modeBadge.innerHTML = `<span class="punto ${state.modo === 'servidor' ? '' : 'apagado'}" aria-hidden="true"></span>${esc(texto)}`;
    els.count.textContent = state.total;
  }

  function renderLevels() {
    $$('[data-level]').forEach(b => {
      const on = b.dataset.level === state.level;
      b.classList.toggle('active', on);
      b.setAttribute('aria-checked', String(on));
    });
  }



  function renderRecent() {
    els.recent.innerHTML = state.recent.length
      ? `<span class="recent-label">${L('Recientes:', 'Recent:')}</span>` +
        state.recent.map(r => `<button type="button" class="pill" data-word="${esc(r)}">${esc(r)}</button>`).join('')
      : '';
  }

  function addRecent(word) {
    state.recent = [word, ...state.recent.filter(r => norm(r) !== norm(word))].slice(0, 6);
    store.set(K('recientes'), state.recent);
    renderRecent();
  }

  // =========================================================
  //  TARJETAS
  // =========================================================
  const isFav = word => state.favs.some(f => f.palabra === word);

  function favButton(word) {
    const on = isFav(word);
    return `<button class="icon-btn fav ${on ? 'on' : ''}" data-fav="${esc(word)}" aria-pressed="${on}"
      aria-label="${on ? L('Quitar de favoritos', 'Remove from favorites') : L('Agregar a favoritos', 'Add to favorites')}">${ico('corazon')}</button>`;
  }

  function definitionBlock(kind, def, example, w) {
    const title = kind === 'kids' ? L('Para niños y jóvenes', 'For kids and teens') : L('Para adultos', 'For adults');
    // Texto listo para pegar: "mariposa (sustantivo femenino): definición\nEjemplo: ..."
    const textoCopiar = `${w.palabra}${w.tipo ? ` (${w.tipo})` : ''}: ${def}${example ? `\n${L('Ejemplo', 'Example')}: ${example}` : ''}`;
    return `
      <div class="def def-${kind}">
        <h3>${title}</h3>
        <p>${esc(def)}</p>
        ${example ? `<p class="example"><span>${L('Ejemplo:', 'Example:')}</span> ${esc(example)}</p>` : ''}
        <div class="def-actions">
          <button class="mini-btn" data-speak="${esc(def)}" data-lang="${VOZ}">${ico('sonido')}<span>${L('Escuchar', 'Listen')}</span></button>
          <button class="mini-btn" data-copy="${esc(textoCopiar)}" aria-label="${kind === 'kids' ? L('Copiar la definición para niños y jóvenes', 'Copy the definition for kids and teens') : L('Copiar la definición para adultos', 'Copy the definition for adults')}">${ico('copiar')}<span>${L('Copiar', 'Copy')}</span></button>
        </div>
      </div>`;
  }

  /** Copia texto al portapapeles (con plan B para navegadores sin la API moderna). */
  async function copiarTexto(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      const area = document.createElement('textarea');
      area.value = texto;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      area.remove();
      return ok;
    }
  }

  function translationsBlock(trad) {
    const t = (trad && trad[TRAD.code]) || '—';
    return `
      <section class="translations"><h3>${L('Traducción', 'Translation')}</h3>
        <ul class="trans-list"><li>
          <span class="flag" aria-hidden="true">${TRAD.bandera}</span>
          <span class="trans-text">
            <span class="lang">${TRAD.nombre}</span>
            <strong lang="${TRAD.code}">${esc(t)}</strong>
          </span>
          <button class="icon-btn small" data-speak="${esc(t)}" data-lang="${TRAD.voz}" aria-label="${L('Escuchar en', 'Listen in')} ${TRAD.nombre}">${ico('sonido')}</button>
        </li></ul>
      </section>`;
  }

  // "papa" y "papá" son palabras distintas: se avisa y se puede pasar a la otra
  // "papa" → se mostró "papá": se avisa y se ofrece buscar la palabra tal cual se escribió
  function avisoTildeBlock(aviso, w) {
    if (!aviso || !aviso.escrita) return '';
    if (aviso.tipo === 'no-existe-sin-tilde') {
      return `<p class="aviso-tilde"><span>${L(`✍️ «${esc(aviso.escrita)}» sin tilde no existe en español: se escribe <strong>${esc(w.palabra)}</strong>.`,
        `✍️ “${esc(aviso.escrita)}” is spelled <strong>${esc(w.palabra)}</strong>.`)}</span></p>`;
    }
    return `<p class="aviso-tilde"><span>${L(`🤔 Escribiste <strong>«${esc(aviso.escrita)}»</strong> sin tilde y te mostramos <strong>${esc(w.palabra)}</strong>.`,
      `🤔 You typed <strong>“${esc(aviso.escrita)}”</strong> and we are showing <strong>${esc(w.palabra)}</strong>.`)}</span>
      <button type="button" class="pill sinonimo" data-forzar="${esc(aviso.escrita)}">${L(`🔎 Buscar «${esc(aviso.escrita)}» tal cual`, `🔎 Look up “${esc(aviso.escrita)}” as typed`)}</button></p>`;
  }

  function wordCard(w, badge = '', variantes = [], aviso = null) {
    const kids = state.level !== 'adults';
    const adults = state.level !== 'kids';
    const synonyms = w.sinonimos && w.sinonimos.length
      ? `<p class="synonyms"><span>${L('Sinónimos:', 'Synonyms:')}</span>${w.sinonimos.map(s =>
          `<button type="button" class="pill sinonimo" data-forzar="${esc(s)}" title="${L(`Ver la definición de «${esc(s)}»`, `See the definition of “${esc(s)}”`)}">${esc(s)}</button>`).join('')}</p>`
      : '';
    return `
      <article class="word-card">
        ${badge ? `<span class="badge">${badge}</span>` : ''}
        <header class="word-head">
          <span class="word-emoji" aria-hidden="true">${esc(w.emoji)}</span>
          <div class="word-info">
            <h2 class="word-title">${esc(w.palabra)}</h2>
            <p class="word-meta"><span class="tag">${esc(w.tipo)}</span><span class="syll">${esc(w.silabas)}</span></p>
          </div>
          <div class="word-actions">
            <button class="icon-btn" data-speak="${esc(w.palabra)}" data-lang="${VOZ}" aria-label="${L('Escuchar la palabra', 'Listen to the word')}">${ico('sonido')}</button>
            ${favButton(w.palabra)}
            <button class="icon-btn" data-share="${esc(w.palabra)}" aria-label="${L('Copiar enlace de esta palabra', 'Copy a link to this word')}">${ico('enlace')}</button>
          </div>
        </header>
        ${avisoTildeBlock(aviso, w)}
        <div class="defs ${kids && adults ? 'two' : ''}">
          ${kids ? definitionBlock('kids', w.simple, w.ejemploSimple, w) : ''}
          ${adults ? definitionBlock('adults', w.adulto, w.ejemploAdulto, w) : ''}
        </div>
        ${synonyms}
        ${translationsBlock(w.traducciones)}
      </article>`;
  }

  // =========================================================
  //  VENTANA DE PALABRA (se abre encima, por ejemplo desde los juegos)
  // =========================================================
  let ventanaPalabra = null;   // la palabra que se está mostrando en la ventana
  let ventanaHistorial = [];   // palabras anteriores (al tocar sinónimos), para poder volver

  function ventana() {
    let dlg = $('#ventana-palabra');
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.id = 'ventana-palabra';
    dlg.className = 'ventana';
    dlg.setAttribute('aria-labelledby', 'ventana-titulo');
    dlg.innerHTML = `
      <div class="ventana-barra">
        <button type="button" class="volver ventana-atras" data-ventana-atras hidden>${L('← Volver', '← Back')}</button>
        <p id="ventana-titulo">${L('📖 Diccionario', '📖 Dictionary')}</p>
        <button type="button" class="icon-btn" data-cerrar-ventana aria-label="${L('Cerrar y seguir jugando', 'Close and keep playing')}">✕</button>
      </div>
      <div class="ventana-cuerpo"></div>
      <div class="ventana-pie">
        <button type="button" class="btn-primary" data-cerrar-ventana>${L('← Seguir jugando', '← Keep playing')}</button>
      </div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('close', () => { detenerAudio(); ventanaPalabra = null; ventanaHistorial = []; });
    // Tocar fuera de la ventana (el fondo oscuro) también la cierra
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    return dlg;
  }

  async function abrirPalabra(q, { desdeSinonimo = false } = {}) {
    const dlg = ventana();
    const cuerpo = $('.ventana-cuerpo', dlg);
    if (!dlg.open) ventanaHistorial = [];
    $('#ventana-titulo', dlg).textContent = L('📖 Diccionario', '📖 Dictionary');
    if (desdeSinonimo && ventanaPalabra) ventanaHistorial.push(ventanaPalabra.palabra);
    const atras = $('[data-ventana-atras]', dlg);
    atras.hidden = !ventanaHistorial.length;
    if (ventanaHistorial.length) atras.textContent = L(`← Volver a «${ventanaHistorial[ventanaHistorial.length - 1]}»`, `← Back to “${ventanaHistorial[ventanaHistorial.length - 1]}”`);
    cuerpo.innerHTML = `<div class="loading">${mascota('pensando', `${L('Buscando', 'Searching')}<span class="dots"></span>`)}</div>`;
    if (!dlg.open) dlg.showModal();
    detenerAudio();
    const c = await Fuente.buscar(q, { forzar: true });
    if (!dlg.open) return;
    if (c.tipo === 'ok') {
      ventanaPalabra = c.palabra;
      cuerpo.innerHTML = wordCard(c.palabra, '', c.variantes, c.aviso);
    } else {
      ventanaPalabra = null;
      cuerpo.innerHTML = `<p class="empty">${esc(c.mensaje || L('No pudimos cargar esta palabra. Intenta de nuevo.', 'We could not load this word. Please try again.'))}</p>`;
    }
    cuerpo.scrollTop = 0;
  }

  // Ficha corta de un país en la misma ventana (desde el juego de banderas)
  async function abrirPais(codigo) {
    const dlg = ventana();
    const cuerpo = $('.ventana-cuerpo', dlg);
    ventanaPalabra = null;
    ventanaHistorial = [];
    $('[data-ventana-atras]', dlg).hidden = true;
    $('#ventana-titulo', dlg).textContent = L('🌎 Conoce el país', '🌎 Meet the country');
    cuerpo.innerHTML = `<div class="loading">${mascota('pensando', `${L('Buscando el país', 'Looking up the country')}<span class="dots"></span>`)}</div>`;
    if (!dlg.open) dlg.showModal();
    detenerAudio();
    const html = await paises?.fichaCorta(codigo);
    if (!dlg.open) return;
    cuerpo.innerHTML = html || `<p class="empty">${L('No pudimos cargar este país. Intenta de nuevo.', 'We could not load this country. Please try again.')}</p>`;
    cuerpo.scrollTop = 0;
  }

  function suggestionsBlock(list) {
    return list && list.length
      ? `<div class="did-you-mean"><span>${L('¿Quizás quisiste buscar?', 'Did you mean?')}</span>${list.map(w =>
          `<button type="button" class="pill" data-word="${esc(w.palabra)}">${esc(w.emoji)} ${esc(w.palabra)}</button>`).join('')}</div>`
      : '';
  }

  function quizasCard(c) {
    return `
      <article class="word-card quizas-card">
        <header class="word-head">
          ${mascotaMini('confundido')}
          <div class="word-info">
            <p class="quizas-label">${L(`Buscaste «${esc(c.q)}»`, `You searched for “${esc(c.q)}”`)}</p>
            <h2 class="quizas-title">${L('¿Quizás quisiste buscar?', 'Did you mean?')}</h2>
          </div>
        </header>
        <div class="quizas-options">
          ${c.sugerencias.map(w => `
            <button type="button" class="quizas-option" data-word="${esc(w.palabra)}">
              <span class="quizas-emoji" aria-hidden="true">${esc(w.emoji)}</span>
              <span class="quizas-text"><strong>${esc(w.palabra)}</strong>${w.tipo ? `<small>${esc(w.tipo)}</small>` : ''}</span>
              <span class="quizas-arrow" aria-hidden="true">→</span>
            </button>`).join('')}
        </div>
        <button type="button" class="btn-link" data-forzar="${esc(c.q)}">${L(`🔎 No, quiero buscar «${esc(c.q)}» de todos modos`, `🔎 No, look up “${esc(c.q)}” anyway`)}</button>
      </article>`;
  }

  function missingCard(c) {
    if (c.tipo === 'quizas') return quizasCard(c);
    // Otro diccionario de confianza para consultar: la RAE en español, Merriam-Webster en inglés
    const raeLink = EN
      ? `<a href="https://www.merriam-webster.com/dictionary/${encodeURIComponent(c.q)}" target="_blank" rel="noopener">Merriam-Webster dictionary ↗</a>`
      : `<a href="https://dle.rae.es/${encodeURIComponent(c.q)}" target="_blank" rel="noopener">Diccionario de la RAE ↗</a>`;
    let nota;
    if (c.tipo === 'no-existe') {
      nota = L(`No encontramos «${esc(c.q)}» como palabra del español. Revisa cómo está escrita o búscala en el ${raeLink}.`,
        `We could not find “${esc(c.q)}” as an English word. Check the spelling or look it up in the ${raeLink}.`);
    } else {
      const motivo = c.tipo === 'limite' ? esc(c.mensaje)
        : c.tipo === 'error' ? esc(c.mensaje || L('No pudimos generar la definición ahora.', 'We could not write the definition right now.'))
        : L('Esta palabra todavía no está en nuestro diccionario con definiciones por edad.', 'This word is not in our dictionary with definitions for each age yet.');
      nota = `${motivo} ${c.trad ? L('Te mostramos su traducción automática.', 'Here is an automatic translation.') : ''} ${L('Puedes ver su definición en el', 'You can see its definition in the')} ${raeLink}.`;
    }
    return `
      <article class="word-card">
        <header class="word-head">
          ${c.tipo === 'no-existe' ? mascotaMini('triste') : '<span class="word-emoji" aria-hidden="true">🔎</span>'}
          <div class="word-info">
            <h2 class="word-title">${esc(c.q)}</h2>
            <p class="word-meta"><span class="tag">${c.tipo === 'no-existe' ? L('no encontrada', 'not found') : L('búsqueda en línea', 'online search')}</span></p>
          </div>
        </header>
        <p class="note">${nota}</p>
        ${c.trad ? translationsBlock(c.trad) : ''}
        ${suggestionsBlock(c.sugerencias)}
      </article>`;
  }

  // ---------- Mascota (public/js/mascota.js) ----------
  const mascota = (estado, texto, opciones) => (window.Mascota ? window.Mascota.dialogo(estado, texto, opciones) : '');
  const mascotaMini = estado => (window.Mascota
    ? `<span class="word-emoji mascota-mini" aria-hidden="true">${window.Mascota.svg(estado, { tamano: 72 })}</span>`
    : '<span class="word-emoji" aria-hidden="true">🤔</span>');

  // Confeti para celebrar una palabra nueva (se elimina solo)
  function confeti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colores = ['#FF9EB5', '#B9A3F5', '#7FD8B8', '#8CC4F5', '#FFD66B'];
    const capa = document.createElement('div');
    capa.className = 'confeti';
    capa.setAttribute('aria-hidden', 'true');
    // Los estilos se ponen con JavaScript: la seguridad del sitio (CSP) bloquea style="" en el HTML
    for (let i = 0; i < 36; i++) {
      const pieza = document.createElement('span');
      Object.assign(pieza.style, {
        left: `${Math.random() * 100}%`,
        background: colores[i % colores.length],
        animationDelay: `${(Math.random() * 0.4).toFixed(2)}s`,
        animationDuration: `${(1.6 + Math.random() * 1.2).toFixed(2)}s`,
        transform: `rotate(${Math.round(Math.random() * 360)}deg)`
      });
      capa.appendChild(pieza);
    }
    document.body.appendChild(capa);
    setTimeout(() => capa.remove(), 3500);
  }

  function renderResult() {
    const c = state.current;
    if (c.type === 'home') {
      const hola = window.Mascota ? window.Mascota.saludoDelDia() : L('¡Hola!', 'Hi!');
      els.result.innerHTML = c.word
        ? mascota('saludo', `${hola} ${L('Soy <strong>Cerebrito</strong> 🧠 Hoy te enseño esta palabra:', 'I’m <strong>Cerebrito</strong> 🧠 Today I’ll teach you this word:')}`) +
          wordCard(c.word, `${ico('chispa')}${L('Palabra del día', 'Word of the day')}`)
        // Diccionario todavía vacío (al estrenar el de inglés)
        : mascota('saludo', `${hola} ${L('Soy <strong>Cerebrito</strong> 🧠 Busca cualquier palabra y te la explico.', 'I’m <strong>Cerebrito</strong> 🧠 Look up any word and I’ll explain it to you.')}`);
    } else if (c.type === 'word') {
      els.result.innerHTML = (c.nueva
        ? mascota('celebrando', L('¡Descubriste una palabra nueva! Ya la guardé en el diccionario 🎉', 'You discovered a new word! I saved it in the dictionary 🎉'))
        : '') + wordCard(c.word, c.nueva ? L('🆕 ¡Palabra nueva en el diccionario!', '🆕 New word in the dictionary!') : '', c.variantes, c.aviso);
      if (c.nueva && !c.celebrada) { c.celebrada = true; confeti(); }
    }
    else if (c.type === 'missing') els.result.innerHTML = missingCard(c);
    else if (c.type === 'loading') {
      const texto = !c.q ? L('Un momento…', 'One moment…')
        : state.modo === 'servidor' && state.ia
          ? L(`Déjame pensar en «${esc(c.q)}»… Si es una palabra nueva, la estoy escribiendo para ti ✍️`, `Let me think about “${esc(c.q)}”… If it’s a new word, I’m writing it for you ✍️`)
          : L(`Buscando «${esc(c.q)}»…`, `Looking up “${esc(c.q)}”…`);
      els.result.innerHTML = `<div class="loading">${mascota('pensando', `${texto}<span class="dots"></span>`)}</div>`;
    }
  }

  // =========================================================
  //  BÚSQUEDA
  // =========================================================
  let busquedaActual = 0;

  async function showWord(q, { forzar = false } = {}) {
    const id = ++busquedaActual;
    state.current = { type: 'loading', q };
    renderResult();

    const r = await Fuente.buscar(q, { forzar });
    if (id !== busquedaActual) return; // el usuario ya buscó otra cosa

    if (r.tipo === 'ok') {
      state.current = { type: 'word', word: r.palabra, nueva: r.nueva, variantes: r.variantes || [], aviso: r.aviso || null };
      addRecent(r.palabra.palabra);
      renderResult();
      renderMode();
      document.title = `${r.palabra.palabra} · Cerebrito`;
      return;
    }

    // Si parece mal escrita, no se traduce: primero se ofrecen las opciones
    const trad = r.tipo === 'no-existe' || r.tipo === 'quizas' ? null : await translateOnline(q);
    if (id !== busquedaActual) return;
    state.current = { type: 'missing', q, tipo: r.tipo, mensaje: r.mensaje, sugerencias: r.sugerencias, trad };
    renderResult();
    document.title = `${q} · Cerebrito`;
  }

  async function showHome() {
    const id = ++busquedaActual;
    if (state.current.type !== 'home') { state.current = { type: 'loading', q: '' }; renderResult(); }
    const w = await Fuente.delDia();
    if (id !== busquedaActual) return;
    state.current = { type: 'home', word: w };
    renderResult();
    document.title = L('Cerebrito · Diccionario para todas las edades', 'Cerebrito · A dictionary for all ages');
  }

  // =========================================================
  //  EXPLORAR Y FAVORITOS
  // =========================================================
  function miniCard(w) {
    const def = state.level === 'adults' ? w.adulto : w.simple;
    return `
      <button type="button" class="mini-card" data-word="${esc(w.palabra)}">
        <span class="mini-emoji" aria-hidden="true">${esc(w.emoji)}</span>
        <span class="mini-title">${esc(w.palabra)}</span>
        <span class="mini-def">${esc(def)}</span>
      </button>`;
  }

  function renderAlphabet() {
    const ex = state.explore;
    els.alphabet.innerHTML = ['Todas', ...ex.letras].map(l =>
      `<button type="button" class="letter ${ex.letra === l ? 'on' : ''}" data-letter="${esc(l)}" aria-pressed="${ex.letra === l}">${esc(l === 'Todas' ? L('Todas', 'All') : l)}</button>`
    ).join('');
  }

  async function loadExplore({ reset = true } = {}) {
    const ex = state.explore;
    if (reset) {
      ex.pagina = 1;
      ex.palabras = [];
      ex.letras = await Fuente.letras();
      renderAlphabet();
      els.exploreGrid.innerHTML = `<div class="loading">${L('Cargando', 'Loading')}<span class="dots"></span></div>`;
    }
    const r = await Fuente.listar(ex.letra, ex.pagina);
    ex.paginas = r.paginas;
    ex.palabras = [...ex.palabras, ...r.palabras];
    els.exploreGrid.innerHTML = ex.palabras.length
      ? ex.palabras.map(miniCard).join('')
      : `<div class="empty">${mascota('confundido', L('Todavía no hay palabras con esta letra. ¡Pronto llegarán más!', 'No words with this letter yet. More are coming soon!'))}</div>`;
    els.exploreMore.hidden = ex.pagina >= ex.paginas;
  }

  // ---------- Explorar por temas ----------
  const numero = n => Number(n).toLocaleString(LOCALE);
  const nPalabras = n => `${numero(n)} ${n === 1 ? L('palabra', 'word') : L('palabras', 'words')}`;

  /** Muestra una de las 3 partes de Explorar: 'temas', 'tema' o 'abc'. */
  function mostrarParteExplorar(parte) {
    els.exTemas.hidden = parte !== 'temas';
    els.exTema.hidden = parte !== 'tema';
    els.exAbc.hidden = parte !== 'abc';
    $$('#explorar-modos a').forEach(a => {
      const on = a.dataset.modo === (parte === 'abc' ? 'abc' : 'temas');
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  async function cargarCategorias() {
    if (!state.categorias) state.categorias = await Fuente.categorias();
    return state.categorias;
  }

  async function loadTemas() {
    mostrarParteExplorar('temas');
    document.title = L('Explorar por temas · Cerebrito', 'Explore by topic · Cerebrito');
    if (!state.categorias) els.temasGrid.innerHTML = `<div class="loading">${L('Cargando', 'Loading')}<span class="dots"></span></div>`;
    const temas = await cargarCategorias();
    els.temasGrid.innerHTML = temas.length
      ? temas.map((c, i) => `
        <a class="tema-card tema-${(i % 20) + 1}" href="#/explorar/${esc(c.id)}" data-deco="${esc(c.emoji)}">
          <span class="tema-card-emoji" aria-hidden="true">${esc(c.emoji)}</span>
          <strong>${esc(c.nombre)}</strong>
          <small>${esc(c.desc)}</small>
          <span class="tema-card-n">${nPalabras(c.total)}</span>
        </a>`).join('')
      : `<div class="empty">${mascota('confundido', L('Todavía no hay temas. ¡Pronto llegarán palabras!', 'No topics yet. Words are coming soon!'))}</div>`;
  }

  async function loadTema(id, { reset = true } = {}) {
    const t = state.tema;
    mostrarParteExplorar('tema');
    if (reset) {
      Object.assign(t, { id, info: null, pagina: 1, paginas: 1, total: 0, palabras: [] });
      els.temaCab.innerHTML = '';
      els.temaGrid.innerHTML = `<div class="loading">${L('Cargando', 'Loading')}<span class="dots"></span></div>`;
      els.temaMas.hidden = true;
    }
    const r = await Fuente.categoria(id, t.pagina);
    if (t.id !== id) return;                          // el usuario ya se fue a otro tema
    if (!r) {
      els.temaGrid.innerHTML = `<div class="empty">${mascota('confundido', L('No encontramos ese tema.', 'We could not find that topic.'))}</div>`;
      return;
    }
    Object.assign(t, { info: r.categoria, paginas: r.paginas, total: r.total, palabras: [...t.palabras, ...r.palabras] });
    if (reset) {
      const temas = await cargarCategorias();
      const pos = Math.max(0, temas.findIndex(c => c.id === id));
      els.exTema.className = `tema-${(pos % 20) + 1}`;
      els.temaCab.innerHTML = `
        <span class="tema-card-emoji" aria-hidden="true">${esc(r.categoria.emoji)}</span>
        <div>
          <h2>${esc(r.categoria.nombre)}</h2>
          <p>${esc(r.categoria.desc)} · <strong>${nPalabras(r.total)}</strong></p>
        </div>
        <a class="tema-volver" href="#/explorar">${L('← Todos los temas', '← All topics')}</a>`;
      document.title = `${r.categoria.nombre} · Cerebrito`;
    }
    els.temaGrid.innerHTML = t.palabras.length
      ? t.palabras.map(miniCard).join('')
      : `<div class="empty">${mascota('confundido', L('Este tema todavía no tiene palabras. ¡Pronto llegarán!', 'This topic has no words yet. They are coming soon!'))}</div>`;
    els.temaMas.hidden = t.pagina >= t.paginas;
  }

  /** #/explorar → temas · #/explorar/abc → de la A a la Z · #/explorar/animales → un tema */
  function rutaExplorar(param) {
    // Sin servidor no hay temas: se queda solo la vista de la A a la Z
    els.exModos.hidden = state.modo !== 'servidor';
    if (state.modo !== 'servidor' || param === 'abc') {
      mostrarParteExplorar('abc');
      document.title = L('Explorar de la A a la Z · Cerebrito', 'Explore A to Z · Cerebrito');
      return loadExplore();
    }
    if (param && /^[a-z]{2,20}$/.test(param)) return loadTema(param);
    return loadTemas();
  }

  // Favoritos es parte de Premium (en tu computadora y sin servidor, todo está abierto)
  const EN_MI_COMPU = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const favoritosAbiertos = () => EN_MI_COMPU || state.modo !== 'servidor' || Boolean(window.CerebritoSesion?.premium);

  function renderFavs() {
    if (!favoritosAbiertos()) {
      els.favGrid.innerHTML = `<div class="empty">${mascota('pensando', L('💖 Guardar palabras favoritas es parte de Cerebrito Premium.', '💖 Saving favorite words is part of Cerebrito Premium.'))}
        <a class="btn-primary boton-premium" href="#/premium">${L('⭐ Ver Cerebrito Premium', '⭐ See Cerebrito Premium')}</a></div>`;
      return;
    }
    els.favGrid.innerHTML = state.favs.length
      ? [...state.favs].sort((a, b) => a.palabra.localeCompare(b.palabra, IDIOMA.actual)).map(miniCard).join('')
      : `<div class="empty">${mascota('durmiendo', L('Aún no tienes favoritos… Toca el 🤍 en cualquier palabra para guardarla aquí.', 'You have no favorites yet… Tap the 🤍 on any word to save it here.'))}</div>`;
  }

  // =========================================================
  //  NAVEGACIÓN (rutas con #)
  // =========================================================
  function goWord(word) {
    const target = `#/palabra/${encodeURIComponent(word)}`;
    if (location.hash === target) route();
    else location.hash = target;
    requestAnimationFrame(() => els.result.scrollIntoView({ block: 'start' }));
  }

  // Secciones que todavía no están traducidas: en inglés se muestran en español con un aviso
  const SOLO_ESPANOL = [];            // ¡todo Cerebrito ya está en inglés!
  function avisoSoloEspanol(v) {
    if (!EN || !SOLO_ESPANOL.includes(v)) return;
    const seccion = $(`#view-${v}`);
    if (!seccion || $('.aviso-idioma', seccion)) return;
    seccion.insertAdjacentHTML('afterbegin',
      '<p class="aviso-idioma"><span aria-hidden="true">🇪🇸</span> This section is in Spanish for now. We’re translating it into English. Coming soon!</p>');
  }

  // Al cambiar de idioma viendo una palabra: se abre su traducción en el otro diccionario
  // (mariposa → butterfly, resident → residente). "el/la/to/the…" se quitan; si hay dos, se usa la primera.
  const ARTICULOS = /^(el|la|los|las|un|una|lo|to|the|a|an)\s+/i;
  IDIOMA.destinoAlCambiar = nuevo => {
    const w = state.current.type === 'word' ? state.current.word : null;
    const trad = w?.traducciones?.[nuevo];
    if (!trad) return '#/';
    const palabra = String(trad).split(/\s*[\/,;(]\s*/)[0].replace(ARTICULOS, '').trim().toLowerCase();
    return palabra && VALID_QUERY.test(palabra) ? `#/palabra/${encodeURIComponent(palabra)}` : '#/';
  };

  function route() {
    let hash = '';
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch { hash = ''; }
    const [, view = '', param = ''] = hash.split('/');
    const known = { '': 'inicio', palabra: 'inicio', buscar: 'inicio', explorar: 'explorar', favoritos: 'favoritos', paises: 'paises', pais: 'pais', juegos: 'juegos', cuentos: 'cuentos', cuento: 'cuentos', estudio: 'estudio', cuenta: 'cuenta', premium: 'premium', chat: 'chat', restablecer: 'cuenta', verificar: 'cuenta' };
    const v = known[view] || 'inicio';
    // Los invitados solo usan el diccionario y los países: lo demás pide iniciar sesión
    if (cuenta && !cuenta.puedeEntrar(v)) {
      cuenta.pedirSesion(v, location.hash);
      history.replaceState(null, '', `${location.pathname}#/`);
      return route();
    }
    state.vista = v;
    avisoSoloEspanol(v);

    $$('.view').forEach(s => { s.hidden = s.id !== `view-${v}`; });
    $$('[data-nav]').forEach(a => {
      const on = a.dataset.nav === (v === 'pais' ? 'paises' : v);
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });

    if (v === 'inicio') {
      // #/buscar/x = "buscar de todos modos" (sin el paso de ¿Quizás?)
      if ((view === 'palabra' || view === 'buscar') && param && VALID_QUERY.test(param)) showWord(param, { forzar: view === 'buscar' });
      else showHome();
    } else if (v === 'explorar') {
      rutaExplorar(param);
    } else if (v === 'juegos') {
      juegos?.mostrar();
    } else if (v === 'cuenta') {
      cuenta?.mostrar(view, param);
    } else if (v === 'premium') {
      premium?.mostrar();
    } else if (v === 'chat') {
      chat?.mostrar();
    } else if (v === 'estudio') {
      estudio?.mostrar(param, hash.split('/')[3] || '');
    } else if (v === 'cuentos') {
      if (view === 'cuento' && param) cuentos?.abrir(param); else cuentos?.mostrar();
    } else if (v === 'paises') {
      paises?.mostrarLista();
    } else if (v === 'pais') {
      if (/^[A-Za-z]{3}$/.test(param)) paises?.mostrarPais(param.toUpperCase());
      else location.hash = '#/paises';
    } else {
      renderFavs();
      document.title = L('Favoritos · Cerebrito', 'Favorites · Cerebrito');
    }
  }

  // =========================================================
  //  SUGERENCIAS DEL BUSCADOR
  // =========================================================
  let activeIndex = -1;
  let suggTimer;
  let suggController;

  function hideSuggestions() {
    els.sugg.hidden = true;
    els.input.setAttribute('aria-expanded', 'false');
    els.input.removeAttribute('aria-activedescendant');
    activeIndex = -1;
  }

  function onSearchInput() {
    clearTimeout(suggTimer);
    const q = els.input.value.trim();
    if (!q || !VALID_QUERY.test(q)) return hideSuggestions();
    suggTimer = setTimeout(async () => {
      if (suggController) suggController.abort();
      suggController = new AbortController();
      let list = [];
      let listaPaises = [];
      try {
        [list, listaPaises] = await Promise.all([
          Fuente.sugerencias(q, suggController.signal),
          state.modo === 'servidor' && paises && q.length >= 3 ? paises.sugerirPaises(q, 2) : []
        ]);
      } catch { return; }
      if (els.input.value.trim() !== q) return;
      activeIndex = -1;
      if (!list.length && !listaPaises.length) return hideSuggestions();
      // Las parecidas (posibles errores de escritura) van debajo de un pequeño título
      const primeraParecida = list.findIndex(w => w.coincidencia === 'parecida');
      els.sugg.innerHTML = list.map((w, i) =>
        `${i === primeraParecida ? `<li class="sugg-header" role="presentation">${L('🤔 ¿Quizás quisiste decir?', '🤔 Did you mean?')}</li>` : ''}
        <li role="option" id="sug-${i}" data-word="${esc(w.palabra)}" aria-selected="false">
          <span aria-hidden="true">${esc(w.emoji)}</span> ${esc(w.palabra)} <small>${esc(w.tipo)}</small>
        </li>`).join('') +
        (listaPaises.length ? `<li class="sugg-header" role="presentation">${L('🌎 Países', '🌎 Countries')}</li>` + listaPaises.map((p, i) =>
          `<li role="option" id="sug-p${i}" data-pais="${p.codigo}" aria-selected="false">
            <img class="flag-xs" src="${API_BASE}/banderas/${p.codigo2}.svg" alt="" width="20" height="15"> ${esc(p.nombre)} <small>${L('país', 'country')} · ${esc(p.continente)}</small>
          </li>`).join('') : '');
      els.sugg.hidden = false;
      els.input.setAttribute('aria-expanded', 'true');
    }, state.modo === 'servidor' ? 150 : 0);
  }

  function moveActive(step) {
    const items = $$('li[role="option"]', els.sugg);
    if (!items.length) return;
    activeIndex = (activeIndex + step + items.length) % items.length;
    items.forEach((li, i) => {
      const on = i === activeIndex;
      li.classList.toggle('active', on);
      li.setAttribute('aria-selected', String(on));
    });
    els.input.setAttribute('aria-activedescendant', items[activeIndex].id);
  }

  // =========================================================
  //  EVENTOS
  // =========================================================
  els.form.addEventListener('submit', e => {
    e.preventDefault();
    const q = els.input.value.trim();
    if (!q) return toast(L('Escribe una palabra para buscar ✏️', 'Type a word to look up ✏️'));
    if (!VALID_QUERY.test(q)) return toast(L('Usa solo letras (máx. 40) 🙂', 'Use letters only (40 max) 🙂'));
    hideSuggestions();
    goWord(q);
  });

  els.input.addEventListener('input', onSearchInput);
  els.input.addEventListener('keydown', e => {
    if (els.sugg.hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); moveActive(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveActive(-1); }
    else if (e.key === 'Escape') hideSuggestions();
    else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      const elegido = $$('li[role="option"]', els.sugg)[activeIndex];
      if (elegido.dataset.pais) {
        hideSuggestions();
        location.hash = `#/pais/${elegido.dataset.pais}`;
        return;
      }
      const word = elegido.dataset.word;
      els.input.value = word;
      hideSuggestions();
      goWord(word);
    }
  });
  els.input.addEventListener('blur', () => setTimeout(hideSuggestions, 150));

  els.random.addEventListener('click', async () => {
    const w = await Fuente.aleatoria();
    if (!w) return toast(L('Todavía no hay palabras guardadas. ¡Busca una!', 'No saved words yet. Look one up!'));
    els.input.value = w.palabra;
    goWord(w.palabra);
  });

  els.exploreMore.addEventListener('click', () => {
    state.explore.pagina++;
    loadExplore({ reset: false });
  });

  els.temaMas.addEventListener('click', () => {
    state.tema.pagina++;
    loadTema(state.tema.id, { reset: false });
  });

  document.addEventListener('click', e => {
    if (e.target.closest('[data-cerrar-ventana]')) { $('#ventana-palabra')?.close(); return; }
    // "Ver todo sobre el país": primero avisa que se sale del juego
    const salir = e.target.closest('[data-salir-pais], [data-cancelar-salir], [data-ir-pais]');
    if (salir) {
      const caja = salir.closest('.pais-corto-mas');
      const aviso = $('.aviso-salir', caja);
      const boton = $('[data-salir-pais]', caja);
      if (salir.dataset.irPais) {
        $('#ventana-palabra')?.close();
        location.hash = `#/pais/${salir.dataset.irPais}`;
      } else if (salir.hasAttribute('data-salir-pais')) {
        aviso.hidden = false; boton.hidden = true;
        $('[data-cancelar-salir]', aviso).focus();
      } else {
        aviso.hidden = true; boton.hidden = false;
        boton.focus();
      }
      return;
    }
    if (e.target.closest('[data-ventana-atras]')) {
      const anterior = ventanaHistorial.pop();
      if (anterior) { ventanaPalabra = null; abrirPalabra(anterior); }
      return;
    }
    const t = e.target.closest('[data-word],[data-forzar],[data-copy],[data-speak],[data-fav],[data-share],[data-level],[data-letter]');
    if (!t) return;
    const d = t.dataset;
    const enVentana = Boolean(t.closest('#ventana-palabra'));

    if (d.forzar !== undefined && enVentana) {
      // Un sinónimo dentro de la ventana se abre en la misma ventana (sin salir del juego)
      abrirPalabra(d.forzar, { desdeSinonimo: true });
    } else if (d.forzar !== undefined) {
      // Los sinónimos ya están bien escritos: se buscan directo, sin el paso de "¿Quizás?"
      els.input.value = d.forzar;
      location.hash = `#/buscar/${encodeURIComponent(d.forzar)}`;
      requestAnimationFrame(() => els.result.scrollIntoView({ block: 'start' }));
    } else if (d.word !== undefined) {
      hideSuggestions();
      els.input.value = d.word;
      goWord(d.word);
    } else if (d.copy !== undefined) {
      copiarTexto(d.copy).then(ok => {
        if (!ok) return toast(L('No se pudo copiar 😕 Selecciona el texto y cópialo a mano.', 'Could not copy 😕 Select the text and copy it by hand.'));
        toast(L('Definición copiada 📋', 'Definition copied 📋'));
        const original = t.innerHTML;
        t.innerHTML = t.matches('.mini-btn') ? `${ico('check')}<span>${L('¡Copiado!', 'Copied!')}</span>` : L('✅ ¡Copiado!', '✅ Copied!');
        t.classList.add('copiado');
        setTimeout(() => { t.innerHTML = original; t.classList.remove('copiado'); }, 1800);
      });
    } else if (d.speak !== undefined) {
      speak(d.speak, d.lang, t);
    } else if (d.fav !== undefined) {
      const on = isFav(d.fav);
      if (!on && !favoritosAbiertos()) {
        toast(L('💖 Los favoritos son parte de Premium', '💖 Favorites are part of Premium'));
        $('#ventana-palabra')?.close();
        location.hash = '#/premium';
        return;
      }
      if (on) {
        state.favs = state.favs.filter(f => f.palabra !== d.fav);
      } else {
        const w = enVentana && ventanaPalabra?.palabra === d.fav ? ventanaPalabra : state.current.word;
        if (w && w.palabra === d.fav) state.favs = [...state.favs, mini(w)];
      }
      store.set(K('favoritos'), state.favs);
      renderResult();
      if (enVentana && ventanaPalabra) $('#ventana-palabra .ventana-cuerpo').innerHTML = wordCard(ventanaPalabra);
      toast(on ? L('Quitada de favoritos', 'Removed from favorites') : L('Guardada en favoritos 💖', 'Saved to favorites 💖'));
    } else if (d.share !== undefined) {
      const url = `${location.origin}${location.pathname}#/palabra/${encodeURIComponent(d.share)}`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => toast(L('Enlace copiado 🔗', 'Link copied 🔗')), () => toast(url));
      } else toast(url);
    } else if (d.level !== undefined) {
      state.level = d.level;
      store.set('nivel', state.level);
      renderLevels();
      renderResult();
      if (state.vista === 'pais') paises?.renderPais();
    } else if (d.letter !== undefined) {
      state.explore.letra = d.letter;
      loadExplore();
    }
  });

  if (hayVoz) {
    cargarVoces();
    // Muchos navegadores cargan las voces un momento después
    speechSynthesis.addEventListener('voiceschanged', cargarVoces);
  }

  // Al cambiar de página, el audio se detiene
  window.addEventListener('hashchange', () => { detenerAudio(); $('#ventana-palabra')?.close(); route(); });

  // ---------- Módulo de países (public/js/paises.js) ----------
  const paises = window.CerebritoPaises
    ? window.CerebritoPaises({ $, $$, esc, norm, levenshtein, tolerancia, toast, getJSON, copiarTexto, apiBase: API_BASE, estado: () => state })
    : null;

  // ---------- Módulo de juegos (public/js/juegos.js) ----------
  const juegos = window.CerebritoJuegos
    ? window.CerebritoJuegos({ $, esc, getJSON, estado: () => state, palabrasLocales: () => LOCAL_WORDS, apiBase: API_BASE, confeti, toast, abrirPalabra, abrirPais, hablar: speak })
    : null;
  const cuenta = window.CerebritoCuenta
    ? window.CerebritoCuenta({ $, esc, toast, mascota })
    : null;
  const estudio = window.CerebritoEstudio
    ? window.CerebritoEstudio({ $, esc, abrirPalabra, hablar: speak, callar: detenerAudio, confeti, toast })
    : null;
  const premium = window.CerebritoPremium
    ? window.CerebritoPremium({ $, esc, toast, confeti, pedirSesion: (v, destino) => cuenta?.pedirSesion(v, destino) })
    : null;
  const chat = window.CerebritoChat
    ? window.CerebritoChat({ $, esc, toast, hablar: speak, callar: detenerAudio })
    : null;
  const cuentos = window.CerebritoCuentos
    ? window.CerebritoCuentos({ $, esc, abrirPalabra, hablar: speak, callar: detenerAudio, confeti, toast })
    : null;

  // Tocar "Juegos" estando ya en un juego vuelve a la lista (la dirección no cambia)
  document.addEventListener('click', e => {
    const enlace = e.target.closest('a[href="#/juegos"]');
    if (enlace && location.hash === '#/juegos') { e.preventDefault(); juegos?.mostrar(); window.scrollTo({ top: 0 }); }
  });

  // ---------- Inicio ----------
  const logo = $('.brand-icon');
  if (logo && window.Mascota) logo.innerHTML = window.Mascota.svg('feliz', { tamano: 40, titulo: 'Cerebrito' });

  // ---------- Footer ----------
  const footerMascota = $('.footer-mascota');
  if (footerMascota && window.Mascota) footerMascota.innerHTML = window.Mascota.svg('saludo', { tamano: 64 });
  const anio = $('#footer-anio');
  if (anio) anio.textContent = new Date().getFullYear();
  $('#footer-arriba')?.addEventListener('click', () => {
    const suave = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: suave ? 'smooth' : 'auto' });
    $('#search-input')?.focus({ preventScroll: true });
  });

  (async () => {
    renderLevels();
    renderRecent();
    // La cuenta (y el avance del perfil) se revisan antes de mostrar la primera sección
    await Promise.all([Fuente.detectar(), cuenta?.iniciar()]);
    renderMode();
    route();
    document.documentElement.classList.remove('cargando');
    cuenta?.bienvenida();
  })();
})();
