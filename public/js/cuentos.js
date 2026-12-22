/* =========================================================
   Cerebrito — Cuentos: biblioteca con portadas y lector por páginas.
   Se crea desde app.js con window.CerebritoCuentos(ctx).
   ctx: { $, esc, abrirPalabra, hablar, callar, confeti, toast }
   ========================================================= */
window.CerebritoCuentos = function crearCuentos(ctx) {
  const { $, esc } = ctx;
  const L = window.L || (es => es);
  const EN = Boolean(window.Idioma?.en);
  const VOZ = EN ? 'en-US' : 'es-ES';
  let HISTORIAS = window.HISTORIAS || [];

  // ---------- Cuentos en inglés: historias-en.js se descarga solo cuando la página está en inglés ----------
  const traducir = (h, e) => (e ? {
    ...h,
    titulo: e.titulo, autor: e.autor, resumen: e.resumen, moraleja: e.moraleja, preguntas: e.preguntas,
    paginas: h.paginas.map((p, i) => ({ ...p, texto: e.paginas[i] ?? p.texto }))
  } : h);
  let enIngles = null;
  function cargarIngles() {
    enIngles ??= new Promise(listo => {
      const s = document.createElement('script');
      s.src = 'js/historias-en.js';
      s.onload = () => { HISTORIAS = HISTORIAS.map(h => traducir(h, window.HISTORIAS_EN?.[h.id])); listo(); };
      s.onerror = () => { enIngles = null; listo(); };     // sin conexión: se muestran en español
      document.head.appendChild(s);
    });
    return enIngles;
  }
  /** En inglés, primero se cargan los textos; mientras tanto se ve "Loading…". */
  const conIdioma = fn => (...args) => {
    if (!EN || window.HISTORIAS_EN) return fn(...args);
    $('#cuentos').innerHTML = `<div class="loading">Loading the stories<span class="dots"></span></div>`;
    return cargarIngles().then(() => fn(...args));
  };
  if (EN && window.HISTORIAS_EN) HISTORIAS = HISTORIAS.map(h => traducir(h, window.HISTORIAS_EN[h.id]));
  const CLAVE_PROGRESO = 'cerebrito:cuentos';
  const CLAVE_LETRA = 'cerebrito:cuentos-letra';
  const TAMANOS = ['chica', 'normal', 'grande', 'enorme'];

  const EDADES = [
    { id: '', nombre: L('Todas las edades', 'All ages') },
    { id: '3-6', nombre: L('🧸 3 a 6 años', '🧸 Ages 3 to 6') },
    { id: '6-9', nombre: L('🎒 6 a 9 años', '🎒 Ages 6 to 9') },
    { id: '9-12', nombre: L('🔭 9 a 12 años', '🔭 Ages 9 to 12') }
  ];
  const TIPOS = EN
    ? { clasico: '📜 Classic', fabula: '🦊 Fable', original: '🧠 Original' }
    : { clasico: '📜 Clásico', fabula: '🦊 Fábula', original: '🧠 Original' };

  // Igual que en los juegos: cuando existan las cuentas, "premium" vendrá del servidor.
  // Por ahora todo se desbloquea solo en tu computadora (localhost) para poder probarlo.
  const EN_MI_COMPU = ['localhost', '127.0.0.1', '[::1]'].includes(globalThis.location?.hostname);
  // Premium: en tu computadora siempre; en la web, si la cuenta tiene Premium
  const PLAN = { get premium() { return EN_MI_COMPU || Boolean(window.CerebritoSesion?.premium); } };
  const bloqueado = h => Boolean(h.premium) && !PLAN.premium;

  const filtros = { edad: '', tipo: '' };
  let actual = null;            // { h, pagina }  pagina = paginas.length → final con preguntas
  let respuestas = [];

  // ---------- Progreso guardado (qué páginas leyó y qué cuentos terminó) ----------
  function leer() {
    try { return JSON.parse(localStorage.getItem(CLAVE_PROGRESO)) || {}; } catch { return {}; }
  }
  function guardar(id, datos) {
    const p = leer();
    p[id] = { ...p[id], ...datos, fecha: Date.now() };
    try { localStorage.setItem(CLAVE_PROGRESO, JSON.stringify(p)); } catch { /* sin almacenamiento */ }
  }
  function tamanoLetra() {
    try { return TAMANOS.includes(localStorage.getItem(CLAVE_LETRA)) ? localStorage.getItem(CLAVE_LETRA) : 'normal'; } catch { return 'normal'; }
  }

  // ---------- Texto: {palabra} o {forma|lema} = palabra nueva que se abre en el diccionario ----------
  const MARCA = /\{([^}|]+)(?:\|([^}]+))?\}/g;
  const textoPlano = t => String(t).replace(MARCA, (_, forma) => forma);
  const conPalabras = t => esc(t).replace(MARCA, (_, forma, lema) =>
    `<button type="button" class="cu-palabra" data-cu-palabra="${lema || forma}" title="${L(`Ver «${lema || forma}» en el diccionario`, `See “${lema || forma}” in the dictionary`)}">${forma}</button>`);
  const palabrasNuevas = h => {
    const vistas = new Map();
    for (const t of [...h.paginas.map(p => p.texto), h.moraleja]) {
      for (const m of t.matchAll(MARCA)) vistas.set(m[2] || m[1], true);
    }
    return [...vistas.keys()];
  };
  const minutos = h => h.min ?? Math.max(1, Math.round(h.paginas.reduce((n, p) => n + textoPlano(p.texto).split(/\s+/).length, 0) / 90));

  // ---------- Portada (100 % CSS + emojis: no usa dibujos de nadie) ----------
  function portada(h, { grande = false } = {}) {
    const [principal, ...resto] = h.portada;
    return `
      <div class="cu-portada tema-${h.color}${grande ? ' grande' : ''}" aria-hidden="true">
        <span class="cu-lomo"></span>
        <span class="cu-arte">
          <span class="cu-arte-principal">${esc(principal)}</span>
          ${resto.map((e, i) => `<span class="cu-arte-extra e${i + 1}">${esc(e)}</span>`).join('')}
        </span>
        <span class="cu-portada-titulo">${esc(h.titulo)}</span>
        <span class="cu-portada-autor">${esc(h.autor)}</span>
        ${h.premium ? `<span class="cu-sello">${bloqueado(h) ? '🔒' : '⭐'} Premium</span>` : ''}
      </div>`;
  }

  // ---------- Biblioteca ----------
  function mostrarBiblioteca() {
    actual = null;
    ctx.callar?.();
    document.title = L('Cuentos · Cerebrito', 'Stories · Cerebrito');
    const progreso = leer();
    const lista = HISTORIAS.filter(h => (!filtros.edad || h.edad === filtros.edad) && (!filtros.tipo || h.tipo === filtros.tipo));
    const leyendo = HISTORIAS
      .filter(h => !bloqueado(h) && progreso[h.id] && !progreso[h.id].leido && progreso[h.id].pagina > 0)
      .sort((a, b) => progreso[b.id].fecha - progreso[a.id].fecha)[0];
    const leidos = HISTORIAS.filter(h => progreso[h.id]?.leido).length;

    $('#cuentos').innerHTML = `
      <div class="panel-head">
        <span class="titulo-ico" aria-hidden="true"><svg class="ico"><use href="#i-cuentos"/></svg></span>
        <h1>${L('Cuentos', 'Stories')}</h1>
        <p class="hero-sub">${L('Historias clásicas y originales para leer, escuchar y aprender palabras nuevas.', 'Classic and original stories to read, listen to and learn new words.')}</p>
        <p class="cu-contador">${L(`📚 Has leído <strong>${leidos}</strong> de ${HISTORIAS.length} cuentos`, `📚 You have read <strong>${leidos}</strong> of ${HISTORIAS.length} stories`)}</p>
      </div>
      ${leyendo ? `
        <a class="cu-seguir tema-${leyendo.color}" href="#/cuento/${leyendo.id}">
          <span class="cu-seguir-emoji" aria-hidden="true">${esc(leyendo.portada[0])}</span>
          <span><small>${L('Seguir leyendo', 'Keep reading')}</small><strong>${esc(leyendo.titulo)}</strong>
            <small>${L('Página', 'Page')} ${progreso[leyendo.id].pagina + 1} ${L('de', 'of')} ${leyendo.paginas.length}</small></span>
          <span class="cu-seguir-flecha" aria-hidden="true">▶</span>
        </a>` : ''}
      <div class="cu-filtros" role="group" aria-label="${L('Filtrar cuentos', 'Filter stories')}">
        ${EDADES.map(e => `<button type="button" class="chip${filtros.edad === e.id ? ' on' : ''}" data-cu-edad="${e.id}" aria-pressed="${filtros.edad === e.id}">${e.nombre}</button>`).join('')}
      </div>
      <div class="cu-filtros" role="group" aria-label="${L('Tipo de cuento', 'Type of story')}">
        ${[['', L('✨ Todos', '✨ All')], ...Object.entries(TIPOS)].map(([id, n]) => `<button type="button" class="chip${filtros.tipo === id ? ' on' : ''}" data-cu-tipo="${id}" aria-pressed="${filtros.tipo === id}">${n}</button>`).join('')}
      </div>
      ${lista.length ? '' : `<p class="empty">${L('No hay cuentos con estos filtros todavía.', 'There are no stories with these filters yet.')}</p>`}
      ${estante(lista.filter(h => !h.premium), L('📚 Cuentos gratis', '📚 Free stories'), progreso)}
      ${estante(lista.filter(h => h.premium), L('⭐ Cuentos Premium', '⭐ Premium stories'), progreso,
        PLAN.premium ? '' : L('Desbloquea todos los cuentos con <a href="#/premium">Cerebrito Premium</a>.', 'Unlock every story with <a href="#/premium">Cerebrito Premium</a>.'))}
      <p class="cu-nota">${L('📜 Los cuentos clásicos son de dominio público y están contados con palabras de Cerebrito. Las historias originales son de Cerebrito.', '📜 The classic tales are in the public domain and are told in Cerebrito’s own words. The original stories are by Cerebrito.')}</p>`;
  }

  function estante(lista, titulo, progreso, nota = '') {
    if (!lista.length) return '';
    return `
      <h2 class="cu-estante-titulo">${titulo}</h2>
      ${nota ? `<p class="cu-estante-nota">${nota}</p>` : ''}
      <div class="cu-estante">
        ${lista.map(h => `
          <a class="cu-libro${bloqueado(h) ? ' bloqueado' : ''}" href="#/cuento/${h.id}">
            ${portada(h)}
            ${progreso[h.id]?.leido ? `<span class="cu-cinta">${L('✅ Leído', '✅ Read')}</span>` : ''}
            <span class="cu-libro-info">
              <strong>${esc(h.titulo)}</strong>
              <small>${TIPOS[h.tipo]} · ${EN ? `ages ${h.edad}` : `${h.edad} años`} · ⏱️ ${minutos(h)} min</small>
              <span class="cu-libro-resumen">${esc(h.resumen)}</span>
            </span>
          </a>`).join('')}
      </div>`;
  }

  // Cuento Premium sin cuenta Premium: se muestra la portada y el resumen
  function mostrarPremium(h) {
    actual = null;
    document.title = `${h.titulo} · Cerebrito`;
    $('#cuentos').innerHTML = `
      <div class="cu-lector tema-${h.color}">
        <div class="cu-barra"><a class="cu-volver" href="#/cuentos">${L('← Biblioteca', '← Library')}</a></div>
        <article class="cu-pagina cu-candado">
          ${portada(h, { grande: true })}
          <span class="jg-etiqueta premium">🔒 Premium</span>
          <h2>${esc(h.titulo)}</h2>
          <p class="cu-texto">${esc(h.resumen)}</p>
          <p>${L('Este cuento es parte de <strong>Cerebrito Premium</strong>.', 'This story is part of <strong>Cerebrito Premium</strong>.')}</p>
          <a class="btn-primary boton-premium" href="#/premium">${L('⭐ Ver Cerebrito Premium', '⭐ See Cerebrito Premium')}</a>
          <p class="cu-ayuda">${L('¿Eres niño o niña? Pídele ayuda a un adulto para desbloquearlo.', 'Are you a kid? Ask an adult for help to unlock it.')}</p>
          <a class="cu-flecha principal" href="#/cuentos">${L('📚 Ver los cuentos gratis', '📚 See the free stories')}</a>
        </article>
      </div>`;
    window.scrollTo({ top: 0 });
  }

  // ---------- Lector ----------
  function abrir(id) {
    const h = HISTORIAS.find(x => x.id === id);
    if (!h) { location.hash = '#/cuentos'; return; }
    if (bloqueado(h)) return mostrarPremium(h);
    // Los textos Premium no vienen en la página: se piden al servidor (solo los entrega con Premium)
    if (h.protegido) return traerProtegido(h).then(ok => { if (ok && location.hash.includes(h.id)) abrir(id); });
    const guardado = leer()[id];
    const pagina = guardado && !guardado.leido ? Math.min(guardado.pagina || 0, h.paginas.length - 1) : 0;
    actual = { h, pagina };
    respuestas = [];
    document.title = `${h.titulo} · Cerebrito`;
    pintarLector();
    window.scrollTo({ top: 0 });
  }

  async function traerProtegido(h) {
    $('#cuentos').innerHTML = `<div class="loading">${L('Abriendo el cuento', 'Opening the story')}<span class="dots"></span></div>`;
    try {
      const r = await fetch(`/api/contenido/cuento/${encodeURIComponent(h.id)}${EN ? '?lang=en' : ''}`,
        { credentials: 'same-origin', headers: EN ? { 'X-Idioma': 'en' } : {} });
      if (r.status === 401 || r.status === 403) { mostrarPremium(h); return false; }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const c = await r.json();
      Object.assign(h, { paginas: c.paginas, moraleja: c.moraleja, preguntas: c.preguntas });
      delete h.protegido;
      return true;
    } catch {
      $('#cuentos').innerHTML = `<div class="empty"><p>${L('No se pudo abrir el cuento. Revisa tu conexión e intenta de nuevo.', 'The story could not open. Check your connection and try again.')}</p>
        <a class="cu-flecha principal" href="#/cuentos">${L('← Biblioteca', '← Library')}</a></div>`;
      return false;
    }
  }

  function pintarLector() {
    const { h, pagina } = actual;
    const total = h.paginas.length;
    const final = pagina >= total;
    $('#cuentos').innerHTML = `
      <div class="cu-lector tema-${h.color} letra-${tamanoLetra()}">
        <div class="cu-barra">
          <a class="cu-volver" href="#/cuentos">${L('← Biblioteca', '← Library')}</a>
          <div class="cu-barra-titulo"><strong>${esc(h.titulo)}</strong><small>${esc(h.autor)}</small></div>
          <div class="cu-herramientas">
            <button type="button" class="cu-boton" data-cu-letra="-1" aria-label="${L('Letra más pequeña', 'Smaller text')}">A−</button>
            <button type="button" class="cu-boton" data-cu-letra="1" aria-label="${L('Letra más grande', 'Bigger text')}">A+</button>
          </div>
        </div>
        <div class="cu-progreso" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${Math.min(pagina + 1, total)}"
          aria-label="${L('Avance del cuento', 'Story progress')}">${h.paginas.map((_, i) => `<span class="${i < pagina ? 'hecho' : i === pagina ? 'actual' : ''}"></span>`).join('')}<span class="${final ? 'actual' : ''}">⭐</span></div>
        ${final ? pintarFinal() : pintarPagina()}
        <div class="cu-navegar">
          <button type="button" class="cu-flecha" data-cu-ir="-1" ${pagina === 0 ? 'disabled' : ''}>${L('◀ Anterior', '◀ Back')}</button>
          <span class="cu-num">${final ? L('⭐ Final', '⭐ The end') : `${L('Página', 'Page')} ${pagina + 1} ${L('de', 'of')} ${total}`}</span>
          ${final
            ? `<a class="cu-flecha principal" href="#/cuentos">${L('📚 Otro cuento', '📚 Another story')}</a>`
            : `<button type="button" class="cu-flecha principal" data-cu-ir="1">${pagina === total - 1 ? L('Terminar ⭐', 'Finish ⭐') : L('Siguiente ▶', 'Next ▶')}</button>`}
        </div>
      </div>`;
  }

  function pintarPagina() {
    const { h, pagina } = actual;
    const p = h.paginas[pagina];
    return `
      <article class="cu-pagina" aria-live="polite">
        ${pagina === 0 ? `<div class="cu-pagina-portada">${portada(h, { grande: true })}</div>` : ''}
        <div class="cu-dibujo" aria-hidden="true">${esc(p.dibujo)}</div>
        <p class="cu-texto">${conPalabras(p.texto)}</p>
        <button type="button" class="cu-escuchar" data-cu-escuchar>${L('🔊 Escuchar esta página', '🔊 Listen to this page')}</button>
        ${pagina === 0 && palabrasNuevas(h).length ? `<p class="cu-ayuda">${L('💡 Toca las <span class="cu-palabra demo">palabras subrayadas</span> para ver qué significan.', '💡 Tap the <span class="cu-palabra demo">underlined words</span> to see what they mean.')}</p>` : ''}
      </article>`;
  }

  function pintarFinal() {
    const { h } = actual;
    const todas = respuestas.length === h.preguntas.length && respuestas.every(r => r !== undefined);
    const bien = respuestas.filter((r, i) => r === h.preguntas[i][2]).length;
    return `
      <article class="cu-pagina cu-final">
        <div class="cu-dibujo" aria-hidden="true">🌟</div>
        <h2>${L('¡Terminaste el cuento!', 'You finished the story!')}</h2>
        <div class="cu-moraleja"><strong>${L('💡 Lo que aprendimos', '💡 What we learned')}</strong><p>${conPalabras(h.moraleja)}</p></div>
        <div class="cu-nuevas"><strong>${L('📚 Palabras nuevas', '📚 New words')}</strong>
          <div>${palabrasNuevas(h).map(w => `<button type="button" class="pill sinonimo" data-cu-palabra="${esc(w)}">${esc(w)}</button>`).join('')}</div>
        </div>
        <div class="cu-preguntas">
          <strong>${L('🤔 ¿Entendiste el cuento?', '🤔 Did you understand the story?')}</strong>
          ${h.preguntas.map(([q, ops, ok], i) => `
            <fieldset class="cu-pregunta">
              <legend>${i + 1}. ${esc(q)}</legend>
              ${ops.map((o, j) => {
                const elegida = respuestas[i] === j;
                const estado = respuestas[i] === undefined ? '' : j === ok ? ' correcta' : elegida ? ' incorrecta' : '';
                return `<button type="button" class="cu-opcion${estado}" data-cu-respuesta="${i}:${j}" ${respuestas[i] !== undefined ? 'disabled' : ''}>${esc(o)}</button>`;
              }).join('')}
            </fieldset>`).join('')}
          ${todas ? `<p class="cu-resultado">${bien === h.preguntas.length
            ? L('🏆 ¡Perfecto! Acertaste todas.', '🏆 Perfect! You got them all right.')
            : L(`👏 Acertaste ${bien} de ${h.preguntas.length}. ¡Muy bien!`, `👏 You got ${bien} of ${h.preguntas.length} right. Well done!`)}</p>` : ''}
        </div>
      </article>`;
  }

  function ir(paso) {
    if (!actual) return;
    ctx.callar?.();
    const total = actual.h.paginas.length;
    actual.pagina = Math.max(0, Math.min(total, actual.pagina + paso));
    if (actual.pagina >= total) {
      guardar(actual.h.id, { pagina: 0, leido: true });
      ctx.confeti?.();
    } else {
      guardar(actual.h.id, { pagina: actual.pagina });
    }
    pintarLector();
    $('.cu-lector')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  function cambiarLetra(paso) {
    const i = Math.max(0, Math.min(TAMANOS.length - 1, TAMANOS.indexOf(tamanoLetra()) + paso));
    try { localStorage.setItem(CLAVE_LETRA, TAMANOS[i]); } catch { /* nada */ }
    const lector = $('.cu-lector');
    if (lector) TAMANOS.forEach(t => lector.classList.toggle(`letra-${t}`, t === TAMANOS[i]));
  }

  // ---------- Eventos ----------
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cu-edad],[data-cu-tipo],[data-cu-ir],[data-cu-letra],[data-cu-palabra],[data-cu-escuchar],[data-cu-respuesta]');
    if (!b || !b.closest('#cuentos')) return;
    const d = b.dataset;
    if (d.cuEdad !== undefined) { filtros.edad = d.cuEdad; mostrarBiblioteca(); }
    else if (d.cuTipo !== undefined) { filtros.tipo = d.cuTipo; mostrarBiblioteca(); }
    else if (d.cuIr) ir(Number(d.cuIr));
    else if (d.cuLetra) cambiarLetra(Number(d.cuLetra));
    else if (d.cuPalabra && !b.classList.contains('demo')) ctx.abrirPalabra?.(d.cuPalabra);
    else if (d.cuEscuchar !== undefined && actual) ctx.hablar?.(textoPlano(actual.h.paginas[actual.pagina].texto), VOZ, b);
    else if (d.cuRespuesta) {
      const [i, j] = d.cuRespuesta.split(':').map(Number);
      if (respuestas[i] !== undefined) return;
      respuestas[i] = j;
      if (j === actual.h.preguntas[i][2]) ctx.toast?.(L('✅ ¡Correcto!', '✅ Correct!')); else ctx.toast?.(L('💪 Casi. Mira la respuesta en verde.', '💪 Almost. Look at the answer in green.'));
      pintarLector();
      const hechas = respuestas.filter(r => r !== undefined).length;
      if (hechas === actual.h.preguntas.length && respuestas.every((r, k) => r === actual.h.preguntas[k][2])) ctx.confeti?.();
    }
  });

  // Flechas del teclado para pasar de página (si no se está escribiendo)
  document.addEventListener('keydown', e => {
    if (!actual || $('#view-cuentos')?.hidden || e.target.closest('input, textarea, dialog[open]')) return;
    if (e.key === 'ArrowRight') ir(1);
    else if (e.key === 'ArrowLeft') ir(-1);
  });

  return {
    mostrar: conIdioma(mostrarBiblioteca),
    abrir: conIdioma(abrir),
    _interno: { textoPlano, palabrasNuevas, minutos, get HISTORIAS() { return HISTORIAS; }, PLAN }
  };
};
