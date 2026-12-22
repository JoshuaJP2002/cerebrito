/* =========================================================
   Cerebrito — Estudio: estante de materias, índice y libro con pase de página.
   Se crea desde app.js con window.CerebritoEstudio(ctx).
   ctx: { $, esc, abrirPalabra, hablar, callar, confeti, toast }
   Rutas: #/estudio · #/estudio/<materia> · #/estudio/<materia>/<unidad>
   ========================================================= */
window.CerebritoEstudio = function crearEstudio(ctx) {
  const { $, esc } = ctx;
  const L = window.L || (es => es);
  const EN = Boolean(window.Idioma?.en);
  // En inglés, los libros salen de estudio-en.js (se descarga solo cuando la página está en inglés)
  let MATERIAS = window.ESTUDIO || [];
  let enIngles = null;
  function cargarIngles() {
    enIngles ??= new Promise(listo => {
      const s = document.createElement('script');
      s.src = 'js/estudio-en.js';
      s.onload = () => { if (window.ESTUDIO_EN?.length) MATERIAS = window.ESTUDIO_EN; listo(); };
      s.onerror = () => { enIngles = null; listo(); };          // sin conexión: se muestran en español
      document.head.appendChild(s);
    });
    return enIngles;
  }
  if (EN && window.ESTUDIO_EN?.length) MATERIAS = window.ESTUDIO_EN;
  const UNIDADES_GRATIS = 3;
  const APROBAR = 0.75;                       // 3 de 4 respuestas para completar la unidad
  const CLAVE_PROGRESO = 'cerebrito:estudio';
  const CLAVE_NOTAS = 'cerebrito:estudio-notas';
  const NIVELES = EN
    ? { primaria: '🎒 Elementary school', secundaria: '🎓 Middle and high school' }
    : { primaria: '🎒 Primaria', secundaria: '🎓 Secundaria' };
  // Todas las materias se ven en todos los países (el libro «Mi País» se quitó en diciembre de 2026)
  const visibles = () => MATERIAS;

  // Igual que juegos y cuentos: Premium vendrá de las cuentas; en tu computadora todo está abierto.
  const EN_MI_COMPU = ['localhost', '127.0.0.1', '[::1]'].includes(globalThis.location?.hostname);
  // Premium: en tu computadora siempre; en la web, si la cuenta tiene Premium
  const PLAN = { get premium() { return EN_MI_COMPU || Boolean(window.CerebritoSesion?.premium); } };
  const esPremium = (m, u) => m.unidades.indexOf(u) >= UNIDADES_GRATIS;
  const bloqueada = (m, u) => esPremium(m, u) && !PLAN.premium;

  let lectura = null;     // { m, u, hoja, respuestas }  hoja = índice de la primera página visible
  let animando = false;
  let temporizadorNota;

  // ---------- Guardado en el dispositivo ----------
  const leerJSON = (clave, defecto) => { try { return JSON.parse(localStorage.getItem(clave)) || defecto; } catch { return defecto; } };
  const escribirJSON = (clave, valor) => { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin almacenamiento */ } };
  const progreso = () => leerJSON(CLAVE_PROGRESO, { unidades: {}, marcador: null });
  function guardarUnidad(m, u, datos) {
    const p = progreso();
    const k = `${m.id}/${u.id}`;
    p.unidades[k] = { ...p.unidades[k], ...datos };
    if (!datos.marcadorNo) p.marcador = { materia: m.id, unidad: u.id, fecha: Date.now() };
    delete p.unidades[k].marcadorNo;
    escribirJSON(CLAVE_PROGRESO, p);
  }
  const notas = () => leerJSON(CLAVE_NOTAS, {});
  const claveNota = (m, u, i) => `${m.id}/${u.id}/${i}`;
  const notasDeUnidad = (m, u) => Object.entries(notas()).filter(([k, v]) => k.startsWith(`${m.id}/${u.id}/`) && v.trim());

  // ---------- Texto ----------
  const MARCA = /\{([^}|]+)(?:\|([^}]+))?\}/g;
  const plano = t => String(t).replace(MARCA, (_, f) => f);
  const conPalabras = t => esc(t).replace(MARCA, (_, forma, lema) =>
    `<button type="button" class="es-palabra" data-es-palabra="${lema || forma}" title="${L(`Ver «${lema || forma}» en el diccionario`, `See “${lema || forma}” in the dictionary`)}">${forma}</button>`);

  const avanceMateria = m => {
    const p = progreso().unidades;
    const hechas = m.unidades.filter(u => p[`${m.id}/${u.id}`]?.completada).length;
    return { hechas, total: m.unidades.length, pct: Math.round(hechas / m.unidades.length * 100) };
  };

  // =========================================================
  //  1) ESTANTE DE MATERIAS
  // =========================================================
  function mostrarEstante() {
    lectura = null;
    ctx.callar?.();
    document.title = L('Estudio · Cerebrito', 'Study · Cerebrito');
    const p = progreso();
    const mm = p.marcador && MATERIAS.find(x => x.id === p.marcador.materia);
    const mu = mm && mm.unidades.find(x => x.id === p.marcador.unidad);
    const seguir = mm && mu && !bloqueada(mm, mu) && !p.unidades[`${mm.id}/${mu.id}`]?.completada ? { m: mm, u: mu } : null;

    $('#estudio').innerHTML = `
      <div class="panel-head">
        <span class="titulo-ico" aria-hidden="true"><svg class="ico"><use href="#i-estudio"/></svg></span>
        <h1>${L('Estudio', 'Study')}</h1>
        <p class="hero-sub">${L('Las materias básicas explicadas paso a paso, de lo más fácil a lo más difícil. Toca un libro para abrirlo.', 'The core school subjects explained step by step, from easiest to hardest. Tap a book to open it.')}</p>
      </div>
      ${seguir ? `
        <a class="es-seguir tema-${seguir.m.color}" href="#/estudio/${seguir.m.id}/${seguir.u.id}">
          <span class="es-seguir-icono" aria-hidden="true">🔖</span>
          <span><small>${L('Seguir estudiando', 'Keep studying')} · ${esc(seguir.m.nombre)}</small><strong>${esc(seguir.u.titulo)}</strong></span>
          <span class="es-seguir-flecha" aria-hidden="true">▶</span>
        </a>` : ''}
      <div class="es-estante" role="list">
        ${visibles().map(m => {
          const a = avanceMateria(m);
          return `
          <a class="es-lomo tema-${m.color}" role="listitem" href="#/estudio/${m.id}" aria-label="${esc(m.nombre)}: ${a.hechas} ${L('de', 'of')} ${a.total} ${L('unidades completadas', 'units completed')}">
            <span class="es-lomo-emoji" aria-hidden="true">${esc(m.emoji)}</span>
            <span class="es-lomo-titulo">${esc(m.corto || m.nombre)}</span>
            <span class="es-lomo-pie" aria-hidden="true">${a.hechas}/${a.total}</span>
          </a>`;
        }).join('')}
      </div>
      <div class="es-repisa" aria-hidden="true"></div>
      <div class="es-materias">
        ${visibles().map(m => {
          const a = avanceMateria(m);
          return `<a class="es-materia" href="#/estudio/${m.id}"><span aria-hidden="true">${esc(m.emoji)}</span>
            <span><strong>${esc(m.nombre)}</strong><small>${esc(m.desc)}</small></span><em>${a.pct} %</em></a>`;
        }).join('')}
      </div>
      <p class="es-nota-pie">${L('🎒 Primaria y 🎓 secundaria · Las 3 primeras unidades de cada materia son gratis.', '🎒 Elementary and 🎓 middle and high school · The first 3 units of every subject are free.')}</p>`;
    pintarBarras();
  }

  // Las barras de avance se llenan desde JS (la seguridad de la página no permite estilos en línea)
  const pintarBarras = () => document.querySelectorAll('#estudio .es-barra[data-pct]').forEach(b => { b.style.width = `${b.dataset.pct}%`; });

  // =========================================================
  //  2) ÍNDICE DE UNA MATERIA
  // =========================================================
  function mostrarIndice(m) {
    lectura = null;
    ctx.callar?.();
    document.title = `${m.nombre} · ${L('Estudio', 'Study')} · Cerebrito`;
    const p = progreso().unidades;
    const a = avanceMateria(m);
    const grupos = Object.keys(NIVELES).map(n => [n, m.unidades.filter(u => u.nivel === n)]).filter(([, l]) => l.length);
    $('#estudio').innerHTML = `
      <div class="es-indice tema-${m.color}">
        <a class="es-volver" href="#/estudio">${L('← Estante', '← Bookshelf')}</a>
        <div class="es-indice-grid">
          <div class="es-tapa" aria-hidden="true">
            <span class="es-tapa-emoji">${esc(m.emoji)}</span>
            <span class="es-tapa-titulo">${esc(m.nombre)}</span>
            <span class="es-tapa-pie">Cerebrito · ${L('Estudio', 'Study')}</span>
          </div>
          <div class="es-contenido">
            <h1>${esc(m.nombre)}</h1>
            <p class="es-desc">${esc(m.desc)}</p>
            <div class="es-avance-total"><span class="es-barra" data-pct="${a.pct}"></span></div>
            <p class="es-desc"><strong>${a.hechas}</strong> ${L('de', 'of')} ${a.total} ${L('unidades completadas', 'units completed')}</p>
            <h2 class="es-indice-titulo">${L('Índice', 'Contents')}</h2>
            ${grupos.map(([n, lista]) => `
              <h3 class="es-nivel">${NIVELES[n]}</h3>
              <ol class="es-unidades">
                ${lista.map(u => {
                  const num = m.unidades.indexOf(u) + 1;
                  const d = p[`${m.id}/${u.id}`] || {};
                  const cerrada = bloqueada(m, u);
                  const nNotas = notasDeUnidad(m, u).length;
                  return `
                  <li><a class="es-unidad${d.completada ? ' hecha' : ''}${cerrada ? ' cerrada' : ''}" href="#/estudio/${m.id}/${u.id}">
                    <span class="es-unidad-num">${d.completada ? '✓' : num}</span>
                    <span class="es-unidad-texto"><strong>${esc(u.titulo)}</strong><small>${esc(u.grado)} · ${u.paginas.length} ${L('páginas + quiz', 'pages + quiz')}</small></span>
                    <span class="es-unidad-marcas">
                      ${nNotas ? `<span class="es-chip-nota" title="${L('Tienes notas en esta unidad', 'You have notes in this unit')}">📝 ${nNotas}</span>` : ''}
                      ${d.mejor !== undefined ? `<span class="es-chip">⭐ ${d.mejor}/${u.quiz.length}</span>` : ''}
                      ${esPremium(m, u) ? `<span class="jg-etiqueta premium">${cerrada ? '🔒' : '⭐'} Premium</span>` : ''}
                    </span>
                  </a></li>`;
                }).join('')}
              </ol>`).join('')}
          </div>
        </div>
      </div>`;
    pintarBarras();
    window.scrollTo({ top: 0 });
  }

  function mostrarPremium(m, u) {
    lectura = null;
    $('#estudio').innerHTML = `
      <div class="es-indice tema-${m.color}">
        <a class="es-volver" href="#/estudio/${m.id}">← ${esc(m.nombre)}</a>
        <div class="es-candado">
          <span class="jg-etiqueta premium">🔒 Premium</span>
          <h2>${esc(u.titulo)}</h2>
          <p>${esc(u.grado)} · ${u.paginas.length} ${L('páginas + quiz', 'pages + quiz')}</p>
          <p>${L('Esta unidad es parte de <strong>Cerebrito Premium</strong>.', 'This unit is part of <strong>Cerebrito Premium</strong>.')}</p>
          <a class="btn-primary boton-premium" href="#/premium">${L('⭐ Ver Cerebrito Premium', '⭐ See Cerebrito Premium')}</a>
          <p class="es-desc">${L('¿Eres niño o niña? Pídele ayuda a un adulto para desbloquearla.', 'Are you a kid? Ask an adult for help to unlock it.')}</p>
          <a class="es-boton principal" href="#/estudio/${m.id}">${L('📖 Ver las unidades gratis', '📖 See the free units')}</a>
        </div>
      </div>`;
    window.scrollTo({ top: 0 });
  }

  // =========================================================
  //  3) EL LIBRO
  // =========================================================
  // En computadora se ven 2 páginas a la vez; en el celular, 1.
  const doble = () => window.matchMedia('(min-width: 860px)').matches;
  const porVista = () => (doble() ? 2 : 1);
  const totalHojas = u => u.paginas.length + 1;            // +1 = página del quiz

  async function traerProtegida(m, u) {
    $('#estudio').innerHTML = `<div class="loading">${L('Abriendo la unidad', 'Opening the unit')}<span class="dots"></span></div>`;
    try {
      const r = await fetch(`/api/contenido/estudio/${encodeURIComponent(m.id)}/${encodeURIComponent(u.id)}${EN ? '?lang=en' : ''}`,
        { credentials: 'same-origin', headers: EN ? { 'X-Idioma': 'en' } : {} });
      if (r.status === 401 || r.status === 403) { mostrarPremium(m, u); return false; }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const completa = await r.json();
      Object.assign(u, { paginas: completa.paginas, quiz: completa.quiz });
      delete u.protegido;
      return true;
    } catch {
      $('#estudio').innerHTML = `<div class="es-indice tema-${m.color}"><a class="es-volver" href="#/estudio/${m.id}">← ${esc(m.nombre)}</a>
        <p class="es-desc">${L('No se pudo abrir la unidad. Revisa tu conexión e intenta de nuevo.', 'The unit could not open. Check your connection and try again.')}</p></div>`;
      return false;
    }
  }

  function abrirUnidad(m, u) {
    if (bloqueada(m, u)) return mostrarPremium(m, u);
    // Las unidades Premium no vienen en la página: se piden al servidor (solo las entrega con Premium)
    if (u.protegido) return traerProtegida(m, u).then(ok => { if (ok && location.hash.includes(u.id)) abrirUnidad(m, u); });
    const d = progreso().unidades[`${m.id}/${u.id}`] || {};
    const pagina = d.completada ? 0 : Math.min(d.pagina || 0, totalHojas(u) - 1);
    // Las opciones del quiz se mezclan cada vez que se abre la unidad
    const orden = u.quiz.map(([, ops]) => ops.map((_, j) => j).sort(() => Math.random() - 0.5));
    lectura = { m, u, hoja: pagina - (pagina % porVista()), respuestas: [], orden };
    document.title = `${u.titulo} · ${m.nombre} · Cerebrito`;
    guardarUnidad(m, u, { pagina: lectura.hoja });
    pintarLibro();
    window.scrollTo({ top: 0 });
  }

  function htmlPagina(i) {
    const { m, u } = lectura;
    const total = totalHojas(u);
    if (i >= total) return '<div class="es-hoja-vacia" aria-hidden="true">🧠</div>';
    const pie = `<span class="es-folio">${i + 1}</span>`;
    if (i === u.paginas.length) return htmlQuiz() + pie;
    const pg = u.paginas[i];
    const tieneNota = (notas()[claveNota(m, u, i)] || '').trim();
    return `
      <div class="es-pagina-cabeza"><span>${esc(u.titulo)}</span>
        <button type="button" class="es-icono${tieneNota ? ' con-nota' : ''}" data-es-nota="${i}" aria-label="${L('Mi nota de esta página', 'My note for this page')}" title="${L('Mi nota', 'My note')}">📝</button>
        <button type="button" class="es-icono" data-es-leer="${i}" aria-label="${L('Escuchar esta página', 'Listen to this page')}" title="${L('Escuchar', 'Listen')}">🔊</button>
      </div>
      <div class="es-dibujo" aria-hidden="true">${esc(pg.d)}</div>
      <h2 class="es-pagina-titulo">${esc(pg.t)}</h2>
      ${pg.p.map(t => `<p>${conPalabras(t)}</p>`).join('')}
      ${pg.ej ? `<div class="es-ejemplo"><strong>${L('Ejemplo', 'Example')}</strong><pre${pg.ej.includes('\n') ? ' class="columnas"' : ''}>${conPalabras(pg.ej)}</pre></div>` : ''}
      ${pie}`;
  }

  function htmlQuiz() {
    const { u, respuestas, orden } = lectura;
    const listas = respuestas.filter(r => r !== undefined).length === u.quiz.length;
    const bien = respuestas.filter((r, i) => r === u.quiz[i][2]).length;
    return `
      <div class="es-dibujo" aria-hidden="true">📝✨</div>
      <h2 class="es-pagina-titulo">${L('Quiz: ¿qué aprendiste?', 'Quiz: what did you learn?')}</h2>
      ${u.quiz.map(([q, ops, ok], i) => `
        <fieldset class="es-pregunta">
          <legend>${i + 1}. ${esc(q)}</legend>
          ${orden[i].map(j => {
            const estado = respuestas[i] === undefined ? '' : j === ok ? ' correcta' : respuestas[i] === j ? ' incorrecta' : '';
            return `<button type="button" class="es-opcion${estado}" data-es-resp="${i}:${j}" ${respuestas[i] !== undefined ? 'disabled' : ''}>${esc(ops[j])}</button>`;
          }).join('')}
        </fieldset>`).join('')}
      ${listas ? `
        <div class="es-resultado ${bien / u.quiz.length >= APROBAR ? 'aprobado' : ''}">
          ${bien / u.quiz.length >= APROBAR
            ? L(`🏆 ¡${bien} de ${u.quiz.length}! Unidad completada.`, `🏆 ${bien} of ${u.quiz.length}! Unit completed.`)
            : L(`💪 ${bien} de ${u.quiz.length}. Necesitas ${Math.ceil(u.quiz.length * APROBAR)} para completar la unidad.`, `💪 ${bien} of ${u.quiz.length}. You need ${Math.ceil(u.quiz.length * APROBAR)} to complete the unit.`)}
          <button type="button" class="es-boton" data-es-repetir>${L('🔁 Repetir el quiz', '🔁 Try the quiz again')}</button>
        </div>` : ''}`;
  }

  function pintarLibro() {
    const { m, u, hoja } = lectura;
    const total = totalHojas(u);
    const n = porVista();
    const ultimaVista = hoja + n >= total;
    const siguiente = m.unidades[m.unidades.indexOf(u) + 1];
    $('#estudio').innerHTML = `
      <div class="es-lector tema-${m.color}">
        <div class="es-barra-lector">
          <a class="es-volver" href="#/estudio/${m.id}">← ${esc(m.nombre)}</a>
          <div class="es-barra-titulo"><strong>${esc(u.titulo)}</strong><small>${esc(u.grado)}</small></div>
          <button type="button" class="es-boton" data-es-mis-notas>${L('📝 Mis notas', '📝 My notes')}</button>
        </div>
        <div class="es-libro ${n === 2 ? 'doble' : 'simple'}" id="es-libro">
          <article class="es-pagina izq" id="es-pag-a">${htmlPagina(hoja)}</article>
          ${n === 2 ? `<article class="es-pagina der" id="es-pag-b">${htmlPagina(hoja + 1)}</article>` : ''}
        </div>
        <div class="es-panel-nota" id="es-panel-nota" hidden></div>
        <div class="es-navegar">
          <button type="button" class="es-boton" data-es-ir="-1" ${hoja === 0 ? 'disabled' : ''}>${L('◀ Anterior', '◀ Back')}</button>
          <span class="es-num">${hoja + 1}${n === 2 && hoja + 1 < total ? `–${hoja + 2}` : ''} ${L('de', 'of')} ${total}</span>
          ${ultimaVista
            ? (siguiente ? `<a class="es-boton principal" href="#/estudio/${m.id}/${siguiente.id}">${L('Siguiente unidad ▶', 'Next unit ▶')}</a>`
              : `<a class="es-boton principal" href="#/estudio/${m.id}">${L('📖 Volver al índice', '📖 Back to contents')}</a>`)
            : `<button type="button" class="es-boton principal" data-es-ir="1">${L('Siguiente ▶', 'Next ▶')}</button>`}
        </div>
      </div>`;
  }

  /** Pasa de página con una hoja que se voltea de verdad (3D). */
  function pasar(dir) {
    if (!lectura || animando) return;
    const { u } = lectura;
    const n = porVista();
    const nueva = lectura.hoja + dir * n;
    if (nueva < 0 || nueva >= totalHojas(u)) return;
    ctx.callar?.();
    cerrarNota();
    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const vieja = lectura.hoja;
    lectura.hoja = nueva;
    guardarUnidad(lectura.m, u, { pagina: nueva });
    if (sinMovimiento) { pintarLibro(); return; }

    const libro = $('#es-libro');
    const a = $('#es-pag-a');
    const b = $('#es-pag-b');
    const hoja = document.createElement('div');
    hoja.className = `es-hoja ${n === 2 ? 'mitad' : 'entera'}${dir < 0 ? ' atras' : ''}`;
    animando = true;

    if (n === 2) {
      // La hoja derecha se levanta y cae a la izquierda (o al revés al retroceder)
      if (dir > 0) {
        hoja.innerHTML = `<div class="cara frente es-pagina der">${b.innerHTML}</div><div class="cara dorso es-pagina izq">${htmlPagina(nueva)}</div>`;
        b.innerHTML = htmlPagina(nueva + 1);
      } else {
        hoja.innerHTML = `<div class="cara frente es-pagina der">${htmlPagina(nueva + 1)}</div><div class="cara dorso es-pagina izq">${a.innerHTML}</div>`;
        a.innerHTML = htmlPagina(nueva);
      }
    } else if (dir > 0) {
      hoja.innerHTML = `<div class="cara frente es-pagina">${a.innerHTML}</div><div class="cara dorso es-pagina es-reverso"></div>`;
      a.innerHTML = htmlPagina(nueva);
    } else {
      hoja.innerHTML = `<div class="cara frente es-pagina">${htmlPagina(nueva)}</div><div class="cara dorso es-pagina es-reverso"></div>`;
    }
    libro.appendChild(hoja);
    void hoja.offsetWidth;                                     // fuerza el punto de partida de la animación
    hoja.classList.add('volteando');
    let listo = false;
    const terminar = () => {
      if (listo) return;
      listo = true;
      animando = false;
      pintarLibro();
      $('#es-libro')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    hoja.addEventListener('transitionend', terminar, { once: true });
    setTimeout(terminar, 900);                                 // por si el navegador no avisa
  }

  // ---------- Notas ----------
  function abrirNota(i) {
    const { m, u } = lectura;
    const panel = $('#es-panel-nota');
    const texto = notas()[claveNota(m, u, i)] || '';
    panel.hidden = false;
    panel.innerHTML = `
      <div class="es-nota-cabeza"><strong>📝 ${L('Mi nota · página', 'My note · page')} ${i + 1}</strong>
        <button type="button" class="es-icono" data-es-cerrar-nota aria-label="${L('Cerrar la nota', 'Close the note')}">✕</button></div>
      <textarea id="es-nota-texto" rows="4" maxlength="1000" placeholder="${L('Escribe aquí lo que quieras recordar…', 'Write here anything you want to remember…')}">${esc(texto)}</textarea>
      <small class="es-nota-estado" id="es-nota-estado">${texto ? L('✔️ Guardada en este dispositivo', '✔️ Saved on this device') : L('Es opcional: se guarda sola en este dispositivo.', 'It’s optional: it saves itself on this device.')}</small>`;
    const area = $('#es-nota-texto');
    area.dataset.clave = claveNota(m, u, i);
    area.focus();
    panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function cerrarNota() {
    const panel = $('#es-panel-nota');
    if (panel) { panel.hidden = true; panel.innerHTML = ''; }
  }
  function guardarNota(area) {
    const todas = notas();
    if (area.value.trim()) todas[area.dataset.clave] = area.value; else delete todas[area.dataset.clave];
    escribirJSON(CLAVE_NOTAS, todas);
    const estado = $('#es-nota-estado');
    if (estado) estado.textContent = area.value.trim() ? L('✔️ Guardada en este dispositivo', '✔️ Saved on this device') : L('Nota vacía (no se guarda).', 'Empty note (not saved).');
    const i = Number(area.dataset.clave.split('/').pop());
    document.querySelector(`[data-es-nota="${i}"]`)?.classList.toggle('con-nota', Boolean(area.value.trim()));
  }
  function verMisNotas() {
    const { m, u } = lectura;
    const lista = notasDeUnidad(m, u);
    const panel = $('#es-panel-nota');
    panel.hidden = false;
    panel.innerHTML = `
      <div class="es-nota-cabeza"><strong>${L(`📝 Mis notas de «${esc(u.titulo)}»`, `📝 My notes for “${esc(u.titulo)}”`)}</strong>
        <button type="button" class="es-icono" data-es-cerrar-nota aria-label="${L('Cerrar', 'Close')}">✕</button></div>
      ${lista.length ? `<ul class="es-lista-notas">${lista.map(([k, v]) => {
          const i = Number(k.split('/').pop());
          return `<li><button type="button" class="es-ir-nota" data-es-ir-pagina="${i}">${L('Página', 'Page')} ${i + 1}: ${esc(u.paginas[i]?.t || '')}</button><p>${esc(v)}</p></li>`;
        }).join('')}</ul>`
        : `<p class="es-desc">${L('Todavía no tienes notas. Toca 📝 en cualquier página para escribir una (es opcional).', 'You don’t have any notes yet. Tap 📝 on any page to write one (it’s optional).')}</p>`}`;
    panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  // ---------- Quiz ----------
  function responder(i, j) {
    const { m, u, respuestas } = lectura;
    if (respuestas[i] !== undefined) return;
    respuestas[i] = j;
    ctx.toast?.(j === u.quiz[i][2] ? L('✅ ¡Correcto!', '✅ Correct!') : L('💪 Casi. La correcta está en verde.', '💪 Almost. The right one is in green.'));
    if (respuestas.filter(r => r !== undefined).length === u.quiz.length) {
      const bien = respuestas.filter((r, k) => r === u.quiz[k][2]).length;
      const previo = progreso().unidades[`${m.id}/${u.id}`] || {};
      const aprobada = bien / u.quiz.length >= APROBAR;
      guardarUnidad(m, u, {
        mejor: Math.max(bien, previo.mejor ?? 0),
        completada: Boolean(previo.completada || aprobada),
        pagina: 0,
        marcadorNo: aprobada
      });
      if (aprobada) ctx.confeti?.();
    }
    pintarQuiz();
  }

  // Se vuelve a pintar solo la página del quiz (sin animación)
  function pintarQuiz() {
    const q = lectura.u.paginas.length;
    const destino = porVista() === 2 && q % 2 === 1 ? $('#es-pag-b') : $('#es-pag-a');
    if (destino) destino.innerHTML = htmlPagina(q);
  }

  // ---------- Rutas ----------
  function mostrar(materiaId = '', unidadId = '') {
    const m = MATERIAS.find(x => x.id === materiaId);
    if (!materiaId) return mostrarEstante();
    if (!m) { location.hash = '#/estudio'; return undefined; }
    const u = m.unidades.find(x => x.id === unidadId);
    if (!unidadId || !u) return mostrarIndice(m);
    return abrirUnidad(m, u);
  }

  // ---------- Eventos ----------
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-es-ir],[data-es-palabra],[data-es-leer],[data-es-nota],[data-es-cerrar-nota],[data-es-mis-notas],[data-es-ir-pagina],[data-es-resp],[data-es-repetir]');
    if (!b || !b.closest('#estudio') || !lectura) {
      if (b?.dataset.esPalabra) ctx.abrirPalabra?.(b.dataset.esPalabra);
      return;
    }
    const d = b.dataset;
    if (d.esIr) pasar(Number(d.esIr));
    else if (d.esPalabra) ctx.abrirPalabra?.(d.esPalabra);
    else if (d.esLeer) {
      const pg = lectura.u.paginas[Number(d.esLeer)];
      ctx.hablar?.([pg.t, ...pg.p.map(plano), pg.ej ? `${L('Ejemplo', 'Example')}: ${plano(pg.ej)}` : ''].join('. '), EN || lectura.m.id === 'ingles' ? 'en-US' : 'es-ES', b);
    } else if (d.esNota) abrirNota(Number(d.esNota));
    else if (d.esCerrarNota !== undefined) cerrarNota();
    else if (d.esMisNotas !== undefined) verMisNotas();
    else if (d.esIrPagina) {
      const i = Number(d.esIrPagina);
      lectura.hoja = i - (i % porVista());
      pintarLibro();
      abrirNota(i);
    } else if (d.esResp) { const [i, j] = d.esResp.split(':').map(Number); responder(i, j); }
    else if (d.esRepetir !== undefined) { lectura.respuestas = []; pintarQuiz(); }
  });

  document.addEventListener('input', e => {
    if (e.target.id !== 'es-nota-texto') return;
    clearTimeout(temporizadorNota);
    temporizadorNota = setTimeout(() => guardarNota(e.target), 400);
  });

  // Flechas del teclado para pasar de página
  document.addEventListener('keydown', e => {
    if (!lectura || $('#view-estudio')?.hidden || e.target.closest('input, textarea, dialog[open]')) return;
    if (e.key === 'ArrowRight') pasar(1);
    else if (e.key === 'ArrowLeft') pasar(-1);
  });

  // Si cambia de computadora a celular (o se gira la pantalla), se reacomoda el libro
  let ultimoModo = doble();
  window.addEventListener('resize', () => {
    if (!lectura || doble() === ultimoModo) return;
    ultimoModo = doble();
    lectura.hoja -= lectura.hoja % porVista();
    pintarLibro();
  });

  // En inglés: primero se descargan los libros en inglés (mientras tanto se ve "Loading…")
  function mostrarConIdioma(...args) {
    if (!EN || MATERIAS === window.ESTUDIO_EN) return mostrar(...args);
    $('#estudio').innerHTML = '<div class="loading">Loading the books<span class="dots"></span></div>';
    return cargarIngles().then(() => mostrar(...args));
  }

  return {
    mostrar: mostrarConIdioma,
    _interno: { get MATERIAS() { return MATERIAS; }, UNIDADES_GRATIS, APROBAR, plano, PLAN, visibles }
  };
};
