/* =========================================================
   Cerebrito — apartado de Países
   app.js llama a window.CerebritoPaises(herramientas) al iniciar y
   le pasa las funciones que comparten (esc, norm, speak, copiar...).
   ========================================================= */
window.CerebritoPaises = function crearPaises(h) {
  'use strict';
  const { $, $$, esc, norm, levenshtein, tolerancia, toast, getJSON, apiBase, estado } = h;
  const L = window.L || (es => es);
  const EN = Boolean(window.Idioma?.en);
  const LOCALE = EN ? 'en-US' : 'es-DO';
  const VOZ = EN ? 'en-US' : 'es-ES';
  const conLang = ruta => (EN ? `${ruta}${ruta.includes('?') ? '&' : '?'}lang=en` : ruta);

  // 'Todos' es el valor interno del filtro; en pantalla dice "Todos" o "All"
  const CONTINENTES = EN ? ['Todos', 'Americas', 'Europe', 'Asia', 'Africa', 'Oceania'] : ['Todos', 'América', 'Europa', 'Asia', 'África', 'Oceanía'];
  // Ideas para explorar (empezando por casa 🇩🇴)
  const IDEAS = ['DOM', 'JPN', 'EGY', 'BRA', 'ITA', 'MEX', 'AUS', 'KEN'];
  const ICONO_TIPO = {
    montaña: '⛰️', río: '🏞️', lago: '💧', volcán: '🌋', desierto: '🏜️', isla: '🏝️', costa: '🏖️', selva: '🌴',
    mountain: '⛰️', river: '🏞️', lake: '💧', volcano: '🌋', desert: '🏜️', island: '🏝️', coast: '🏖️', rainforest: '🌴'
  };

  const els = {
    form: $('#paises-form'), input: $('#paises-input'), sugg: $('#paises-sugg'),
    azar: $('#pais-azar'), ideas: $('#paises-ideas'), continentes: $('#paises-continentes'),
    letras: $('#paises-letras'), conteo: $('#paises-conteo'), grid: $('#paises-grid'),
    total: $('#paises-total'), detalle: $('#pais-detalle')
  };

  const st = {
    lista: null,            // [{ codigo, codigo2, nombre, alternativos, continente, capital, letra, listo }]
    cargando: null,
    continente: 'Todos',
    letra: 'Todas',
    actual: null            // datos del país abierto
  };

  const mascota = (estado, texto) => (window.Mascota ? window.Mascota.dialogo(estado, texto) : `<p>${texto}</p>`);

  const bandera = codigo2 => `${apiBase}/banderas/${codigo2}.svg`;
  const imgBandera = (p, clase = 'flag-sm') =>
    `<img class="${clase}" src="${bandera(p.codigo2)}" alt="" loading="lazy" width="40" height="30">`;
  const numero = n => Number(n).toLocaleString(LOCALE);

  // ---------- Carga de la lista ----------
  async function cargarLista() {
    if (st.lista) return st.lista;
    if (!st.cargando) {
      st.cargando = getJSON(conLang('/api/paises')).then(r => {
        if (!r.ok) throw new Error('sin servidor');
        st.lista = r.body.paises;
        return st.lista;
      }).catch(err => { st.cargando = null; throw err; });
    }
    return st.cargando;
  }

  // ---------- Búsqueda (por país, nombre alternativo o capital; tolera errores) ----------
  function buscar(texto, max = 6) {
    const k = norm(texto);
    if (!k || !st.lista) return [];
    const lim = tolerancia(k.length);
    const resultados = [];
    for (const p of st.lista) {
      const nombre = norm(p.nombre);
      const capital = norm(p.capital);
      const alternos = p.alternativos.map(norm);
      let puntos = null, porCapital = false;
      if (nombre.startsWith(k)) puntos = 0;
      else if (alternos.some(a => a.startsWith(k))) puntos = 1;
      else if (capital && capital.split(', ').some(c => c.startsWith(k))) { puntos = 2; porCapital = true; }
      else if (nombre.includes(k)) puntos = 3;
      else if (k.length >= 3) {
        const d = Math.min(levenshtein(k, nombre), levenshtein(k, nombre.slice(0, k.length)));
        const dc = capital ? levenshtein(k, capital) : 99;
        if (d <= lim) puntos = 4 + d;
        else if (dc <= lim) { puntos = 5 + dc; porCapital = true; }
      }
      if (puntos !== null) resultados.push({ p, puntos, porCapital });
    }
    // Si hay coincidencias claras, no se mezclan con las "parecidas" (ej. "japon" no debe sugerir Gabón)
    const hayClaras = resultados.some(r => r.puntos <= 3);
    return resultados
      .filter(r => !hayClaras || r.puntos <= 3)
      .sort((a, b) => a.puntos - b.puntos || a.p.nombre.localeCompare(b.p.nombre, LOCALE))
      .slice(0, max);
  }

  let activo = -1;
  function ocultarSugerencias() {
    els.sugg.hidden = true;
    els.input.setAttribute('aria-expanded', 'false');
    els.input.removeAttribute('aria-activedescendant');
    activo = -1;
  }

  function mostrarSugerencias() {
    const res = buscar(els.input.value);
    activo = -1;
    if (!res.length) return ocultarSugerencias();
    els.sugg.innerHTML = res.map((r, i) => `
      <li role="option" id="psug-${i}" data-pais="${r.p.codigo}" aria-selected="false">
        ${imgBandera(r.p)} ${esc(r.p.nombre)}
        <small>${r.porCapital ? `${L('capital', 'capital')}: ${esc(r.p.capital)}` : esc(r.p.continente)}</small>
      </li>`).join('');
    els.sugg.hidden = false;
    els.input.setAttribute('aria-expanded', 'true');
  }

  function moverActivo(paso) {
    const items = $$('li[role="option"]', els.sugg);
    if (!items.length) return;
    activo = (activo + paso + items.length) % items.length;
    items.forEach((li, i) => { li.classList.toggle('active', i === activo); li.setAttribute('aria-selected', String(i === activo)); });
    els.input.setAttribute('aria-activedescendant', items[activo].id);
  }

  const irAPais = codigo => { location.hash = `#/pais/${codigo}`; };

  // ---------- Vista: lista ----------
  function renderFiltros() {
    els.continentes.innerHTML = CONTINENTES.map(c =>
      `<button type="button" class="chip ${st.continente === c ? 'on' : ''}" data-continente="${c}" aria-pressed="${st.continente === c}">${c === 'Todos' ? L('🌐 Todos', '🌐 All') : esc(c)}</button>`
    ).join('');

    const delContinente = st.lista.filter(p => st.continente === 'Todos' || p.continente === st.continente);
    const letras = [...new Set(delContinente.map(p => p.letra))].sort((a, b) => a.localeCompare(b, LOCALE));
    if (st.letra !== 'Todas' && !letras.includes(st.letra)) st.letra = 'Todas';
    els.letras.innerHTML = ['Todas', ...letras].map(l =>
      `<button type="button" class="letter ${st.letra === l ? 'on' : ''}" data-letra-pais="${l}" aria-pressed="${st.letra === l}">${l === 'Todas' ? L('Todas', 'All') : l}</button>`
    ).join('');
  }

  function renderGrid() {
    const lista = st.lista.filter(p =>
      (st.continente === 'Todos' || p.continente === st.continente) && (st.letra === 'Todas' || p.letra === st.letra));
    els.conteo.textContent = EN
      ? `${lista.length} ${lista.length === 1 ? 'country' : 'countries'}` +
        `${st.continente !== 'Todos' ? ` in ${st.continente}` : ''}${st.letra !== 'Todas' ? ` starting with ${st.letra}` : ''}`
      : `${lista.length} ${lista.length === 1 ? 'país' : 'países'}` +
        `${st.continente !== 'Todos' ? ` en ${st.continente}` : ''}${st.letra !== 'Todas' ? ` que empiezan con ${st.letra}` : ''}`;
    els.grid.innerHTML = lista.map(p => `
      <button type="button" class="pais-card" data-pais="${p.codigo}">
        ${imgBandera(p, 'flag-card')}
        <span class="pais-card-texto">
          <span class="pais-card-nombre">${esc(p.nombre)}</span>
          <span class="pais-card-capital">🏛️ ${esc(p.capital)}</span>
          <span class="pais-card-cont">${esc(p.continente)}</span>
        </span>
      </button>`).join('');
  }

  function renderIdeas() {
    els.ideas.innerHTML = `<span class="ideas-label">${L('Ideas:', 'Ideas:')}</span>` + IDEAS
      .map(c => st.lista.find(p => p.codigo === c)).filter(Boolean)
      .map(p => `<button type="button" class="pill idea-pais" data-pais="${p.codigo}">${imgBandera(p, 'flag-xs')} ${esc(p.nombre)}</button>`)
      .join('');
  }

  async function mostrarLista() {
    document.title = L('Países · Cerebrito', 'Countries · Cerebrito');
    const zonaMascota = $('#paises-mascota');
    if (zonaMascota && !zonaMascota.innerHTML) zonaMascota.innerHTML = mascota('saludo', L('¿A qué país viajamos hoy? ✈️ Busca uno o explora la lista.', 'Which country shall we visit today? ✈️ Search for one or explore the list.'));
    if (!st.lista) els.grid.innerHTML = `<div class="loading">${mascota('pensando', L('Preparando el mapa del mundo…', 'Getting the world map ready…'))}</div>`;
    try {
      await cargarLista();
    } catch {
      els.grid.innerHTML = `<div class="empty"><span>🌎</span><p>${L('El apartado de países necesita el servidor de Cerebrito. Ábrelo desde <strong>localhost:3000</strong> o desde la web publicada.', 'The countries section needs the Cerebrito server. Open it from <strong>localhost:3000</strong> or from the published website.')}</p></div>`;
      return;
    }
    els.total.textContent = st.lista.length;
    renderIdeas();
    renderFiltros();
    renderGrid();
  }

  // ---------- Vista: un país ----------
  const ETIQUETA_NIVEL = { kids: L('🧒 Para niños y jóvenes', '🧒 For kids and teens'), adults: L('🧑 Para adultos', '🧑 For adults') };
  // Voz de los textos: la del idioma en que están escritos (en inglés pueden venir aún en español)
  let vozTextos = VOZ;

  function bloqueNivel(kind, texto, pais, titulo) {
    const copia = `${pais.nombre} — ${titulo}: ${texto}`;
    return `
      <div class="def def-${kind}">
        <h4>${ETIQUETA_NIVEL[kind]}</h4>
        <p>${esc(texto)}</p>
        <div class="def-actions">
          <button class="mini-btn" data-speak="${esc(texto)}" data-lang="${vozTextos}">${L('🔊 Escuchar', '🔊 Listen')}</button>
          <button class="mini-btn" data-copy="${esc(copia)}" aria-label="${L('Copiar', 'Copy')} ${esc(titulo)}">${L('📋 Copiar', '📋 Copy')}</button>
        </div>
      </div>`;
  }

  function seccion(id, icono, titulo, datos, pais, extra = '') {
    if (!datos) return '';
    const kids = estado().level !== 'adults';
    const adults = estado().level !== 'kids';
    return `
      <section class="pais-seccion" id="seccion-${id}">
        <h2>${icono} ${titulo}</h2>
        <div class="defs ${kids && adults ? 'two' : ''}">
          ${kids ? bloqueNivel('kids', datos.simple, pais, titulo) : ''}
          ${adults ? bloqueNivel('adults', datos.adulto, pais, titulo) : ''}
        </div>
        ${extra}
      </section>`;
  }

  function datosRapidos(p) {
    const tarjetas = [
      ['🏛️', L('Capital', 'Capital'), esc(p.capital || '—')],
      ['👥', L('Población', 'Population'), p.poblacion ? `${numero(p.poblacion)}<small>${L('Banco Mundial', 'World Bank')}, ${esc(p.poblacionAnio)}</small>` : L('Sin dato oficial', 'No official data')],
      ['📐', L('Superficie', 'Area'), `${numero(Math.round(p.superficie))} km²`],
      ['🗣️', p.idiomas.length > 1 ? L('Idiomas oficiales', 'Official languages') : L('Idioma oficial', 'Official language'), esc(p.idiomas.join(', ') || '—')],
      ['💰', L('Moneda', 'Currency'), esc(p.monedas.map(m => `${m.nombre} (${m.codigo})`).join(', ') || '—')],
      ['🌊', L('Salida al mar', 'Access to the sea'), p.sinLitoral ? L('No (sin litoral)', 'No (landlocked)') : L('Sí', 'Yes')],
      ['🌐', L('Dominio de internet', 'Internet domain'), esc(p.dominio || '—')],
      ['🗺️', L('Región', 'Region'), esc(`${p.continente} · ${p.subregion}`)]
    ];
    const vecinos = p.vecinos.length
      ? `<div class="vecinos"><span class="vecinos-label">${L('🤝 Países vecinos:', '🤝 Neighboring countries:')}</span>${p.vecinos.map(v =>
          `<button type="button" class="pill" data-pais="${v.codigo}">${imgBandera(v, 'flag-xs')} ${esc(v.nombre)}</button>`).join('')}</div>`
      : `<div class="vecinos"><span class="vecinos-label">${L('🤝 Países vecinos:', '🤝 Neighboring countries:')}</span> <span class="muted">${L('No comparte frontera terrestre con otros países.', 'It does not share a land border with other countries.')}</span></div>`;
    return `
      <section class="pais-seccion">
        <h2>${L('📌 Datos rápidos', '📌 Quick facts')}</h2>
        <div class="datos-grid">
          ${tarjetas.map(([icono, nombre, valor]) => `
            <div class="dato"><span class="dato-icono" aria-hidden="true">${icono}</span>
              <span class="dato-nombre">${nombre}</span><span class="dato-valor">${valor}</span></div>`).join('')}
        </div>
        ${vecinos}
      </section>`;
  }

  function mapa(p) {
    const [o, s, e, n] = p.mapa.rectangulo;
    const [lat, lon] = p.mapa.marcador;
    const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${o},${s},${e},${n}&layer=mapnik&marker=${lat},${lon}`;
    const grande = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=5/${lat}/${lon}`;
    return `
      <section class="pais-seccion">
        <h2>${L('🗺️ ¿Dónde está?', '🗺️ Where is it?')}</h2>
        <div class="mapa-caja">
          <iframe title="${L('Mapa de', 'Map of')} ${esc(p.nombre)}" src="${embed}" loading="lazy" referrerpolicy="no-referrer"></iframe>
        </div>
        <p class="mapa-credito">${L('Mapa ©', 'Map ©')} <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">${L('colaboradores de OpenStreetMap', 'OpenStreetMap contributors')}</a> ·
          <a href="${grande}" target="_blank" rel="noopener">${L('Ver mapa más grande ↗', 'View larger map ↗')}</a></p>
      </section>`;
  }

  function renderPais() {
    const d = st.actual;
    if (!d) return;
    const p = d.pais;
    const c = d.contenido;
    const nivel = estado().level;
    // En inglés, si el país todavía no tiene textos en inglés, se muestran los de español con un aviso
    const textosEnEspanol = EN && d.idiomaContenido === 'es';
    vozTextos = textosEnEspanol ? 'es-ES' : VOZ;

    const lineaTiempo = c ? `
      <ol class="timeline">
        ${c.historia.lineaTiempo.map(e => `<li><span class="timeline-fecha">${esc(e.fecha)}</span><span class="timeline-evento">${esc(e.evento)}</span></li>`).join('')}
      </ol>` : '';
    const destacados = c && c.geografia.destacados.length ? `
      <div class="destacados">
        ${c.geografia.destacados.map(x => `
          <div class="destacado"><span aria-hidden="true">${ICONO_TIPO[norm(x.tipo)] || ICONO_TIPO[x.tipo] || '📍'}</span>
            <div><strong>${esc(x.nombre)}</strong>${x.tipo ? ` <small>${esc(x.tipo)}</small>` : ''}<p>${esc(x.dato)}</p></div></div>`).join('')}
      </div>` : '';
    const cultura = c && (c.cultura.comidas.length || c.cultura.tradiciones.length) ? `
      <div class="cultura-listas">
        ${c.cultura.comidas.length ? `<div><h3>${L('🍽️ Comidas típicas', '🍽️ Typical food')}</h3><div class="chips-izq">${c.cultura.comidas.map(x => `<span class="pill static">${esc(x)}</span>`).join('')}</div></div>` : ''}
        ${c.cultura.tradiciones.length ? `<div><h3>${L('🎉 Tradiciones', '🎉 Traditions')}</h3><div class="chips-izq">${c.cultura.tradiciones.map(x => `<span class="pill static">${esc(x)}</span>`).join('')}</div></div>` : ''}
      </div>` : '';

    const fecha = d.fuente?.fecha ? new Date(d.fuente.fecha).toLocaleDateString(LOCALE, { year: 'numeric', month: 'long', day: 'numeric' }) : '';
    const wikiIdioma = d.idiomaContenido === 'en' ? L('Wikipedia en inglés', 'English Wikipedia') : L('Wikipedia en español', 'Spanish Wikipedia');

    els.detalle.innerHTML = `
      <a href="#/paises" class="volver">${L('← Todos los países', '← All countries')}</a>
      <header class="pais-hero">
        <img class="flag-hero" src="${bandera(p.codigo2)}" alt="${L('Bandera de', 'Flag of')} ${esc(p.nombre)}" width="160" height="120">
        <div class="pais-hero-texto">
          <p class="pais-region">${esc(p.continente)} · ${esc(p.subregion)}</p>
          <h1>${esc(p.nombre)}</h1>
          ${p.nombreOficial && p.nombreOficial !== p.nombre ? `<p class="pais-oficial">${esc(p.nombreOficial)}</p>` : ''}
        </div>
        <div class="word-actions">
          <button class="icon-btn" data-speak="${esc(p.nombre)}" data-lang="${VOZ}" aria-label="${L('Escuchar el nombre', 'Listen to the name')}">🔊</button>
          <button class="icon-btn" data-compartir-pais="${p.codigo}" aria-label="${L('Copiar enlace de este país', 'Copy a link to this country')}">🔗</button>
        </div>
      </header>

      <div class="segmented pais-niveles" role="radiogroup" aria-label="${L('Nivel de los textos', 'Reading level')}">
        <button type="button" role="radio" data-level="kids" class="${nivel === 'kids' ? 'active' : ''}" aria-checked="${nivel === 'kids'}">${L('🧒 Niños y jóvenes', '🧒 Kids and teens')}</button>
        <button type="button" role="radio" data-level="adults" class="${nivel === 'adults' ? 'active' : ''}" aria-checked="${nivel === 'adults'}">${L('🧑 Adultos', '🧑 Adults')}</button>
        <button type="button" role="radio" data-level="both" class="${nivel === 'both' ? 'active' : ''}" aria-checked="${nivel === 'both'}">${L('✨ Ambos', '✨ Both')}</button>
      </div>

      ${c ? `<nav class="pais-indice" aria-label="${L('Secciones', 'Sections')}">
        <a href="#seccion-resumen" data-ir="seccion-resumen">${L('📖 Resumen', '📖 Overview')}</a>
        <a href="#seccion-geografia" data-ir="seccion-geografia">${L('🏔️ Geografía', '🏔️ Geography')}</a>
        <a href="#seccion-historia" data-ir="seccion-historia">${L('📜 Historia', '📜 History')}</a>
        <a href="#seccion-cultura" data-ir="seccion-cultura">${L('🎭 Cultura', '🎭 Culture')}</a>
        <a href="#seccion-curiosidades" data-ir="seccion-curiosidades">${L('💡 Curiosidades', '💡 Fun facts')}</a>
      </nav>` : ''}

      ${textosEnEspanol ? `<p class="aviso-idioma pais-aviso-idioma"><span aria-hidden="true">🇪🇸</span> The history, geography and culture of ${esc(p.nombre)} are in Spanish for now. The English version is coming soon!</p>` : ''}

      <article class="word-card pais-card-principal">
        ${c ? seccion('resumen', '📖', L('Resumen', 'Overview'), c.resumen, p) : ''}
        ${datosRapidos(p)}
        ${mapa(p)}
        ${c ? `
          <div${textosEnEspanol ? ' lang="es"' : ''}>
          ${seccion('geografia', '🏔️', L('Geografía', 'Geography'), c.geografia, p, destacados)}
          ${seccion('historia', '📜', L('Historia', 'History'), c.historia, p, `<h3 class="timeline-titulo">${L('🕰️ Línea de tiempo', '🕰️ Timeline')}</h3>${lineaTiempo}`)}
          ${seccion('cultura', '🎭', L('Cultura', 'Culture'), c.cultura, p, cultura)}
          <section class="pais-seccion" id="seccion-curiosidades">
            <h2>${L('💡 Curiosidades', '💡 Fun facts')}</h2>
            <ul class="curiosidades">${c.curiosidades.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          </section>
          </div>` : `
          <p class="note">${L(`📝 Estamos preparando la historia, geografía y cultura de ${esc(p.nombre)}. Mientras tanto, aquí tienes sus datos oficiales.`,
            `📝 We are preparing the history, geography and culture of ${esc(p.nombre)}. In the meantime, here are its official facts.`)}</p>`}
      </article>

      <footer class="fuentes">
        <h3>${L('📚 Fuentes', '📚 Sources')}</h3>
        <ul>
          ${d.fuente ? `<li>${L('Textos resumidos con IA a partir del artículo', 'Texts summarized with AI from the article')} <a href="${esc(d.fuente.url)}" target="_blank" rel="noopener">“${esc(d.fuente.titulo)}” ${L('de', 'on')} ${wikiIdioma} ↗</a>${fecha ? ` (${L('versión del', 'version of')} ${esc(fecha)})` : ''}, ${L('con licencia', 'licensed under')} <a href="https://creativecommons.org/licenses/by-sa/4.0/${EN ? '' : 'deed.es'}" target="_blank" rel="noopener">CC BY-SA 4.0</a>. ${L('Cada año y cifra se comprobó contra el artículo, pero la IA puede cometer errores.', 'Every year and figure was checked against the article, but AI can make mistakes.')}</li>` : ''}
          <li>${L('Población: Banco Mundial (indicador SP.POP.TOTL).', 'Population: World Bank (indicator SP.POP.TOTL).')}</li>
          <li>${L('Capital, idiomas, moneda, superficie y vecinos', 'Capital, languages, currency, area and neighbors')}: <a href="https://github.com/mledoze/countries" target="_blank" rel="noopener">mledoze/countries</a> (${L('licencia ODbL', 'ODbL license')}).</li>
          <li>${L('Banderas', 'Flags')}: <a href="https://github.com/lipis/flag-icons" target="_blank" rel="noopener">flag-icons</a> (${L('licencia MIT', 'MIT license')}).</li>
        </ul>
      </footer>`;
  }

  async function mostrarPais(codigo) {
    document.title = L('Países · Cerebrito', 'Countries · Cerebrito');
    els.detalle.innerHTML = `<div class="loading">${mascota('pensando', L('Abriendo el atlas…', 'Opening the atlas…'))}</div>`;
    let r;
    try {
      r = await getJSON(conLang(`/api/paises/${encodeURIComponent(codigo)}`));
    } catch {
      els.detalle.innerHTML = `<div class="empty"><span>🌎</span><p>${L('El apartado de países necesita el servidor de Cerebrito.', 'The countries section needs the Cerebrito server.')}</p></div>`;
      return;
    }
    if (!r.ok) {
      els.detalle.innerHTML = `<div class="empty">${mascota('confundido', L('Hmm… no encontré ese país.', 'Hmm… I couldn’t find that country.'))}<a href="#/paises" class="btn-soft">${L('Ver todos los países', 'See all countries')}</a></div>`;
      return;
    }
    st.actual = r.body;
    renderPais();
    document.title = `${r.body.pais.nombre} · Cerebrito`;
    window.scrollTo({ top: 0 });
  }

  // ---------- Para el buscador principal: sugerir países ----------
  async function sugerirPaises(texto, max = 2) {
    try { await cargarLista(); } catch { return []; }
    return buscar(texto, max).filter(r => r.puntos <= 3).map(r => r.p);
  }

  // ---------- Eventos ----------
  els.input.addEventListener('input', () => { cargarLista().then(mostrarSugerencias).catch(() => {}); });
  els.input.addEventListener('blur', () => setTimeout(ocultarSugerencias, 150));
  els.input.addEventListener('keydown', e => {
    if (els.sugg.hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); moverActivo(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moverActivo(-1); }
    else if (e.key === 'Escape') ocultarSugerencias();
    else if (e.key === 'Enter' && activo >= 0) {
      e.preventDefault();
      irAPais($$('li[role="option"]', els.sugg)[activo].dataset.pais);
      ocultarSugerencias();
    }
  });
  els.form.addEventListener('submit', e => {
    e.preventDefault();
    const res = buscar(els.input.value, 1);
    if (!els.input.value.trim()) return toast(L('Escribe el nombre de un país o una capital 🌎', 'Type the name of a country or a capital 🌎'));
    if (!res.length) return toast(L('No encontramos ese país 🤔 Revisa cómo está escrito.', 'We couldn’t find that country 🤔 Check the spelling.'));
    ocultarSugerencias();
    irAPais(res[0].p.codigo);
  });
  els.azar.addEventListener('click', () => {
    if (!st.lista) return;
    irAPais(st.lista[Math.floor(Math.random() * st.lista.length)].codigo);
  });

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-pais],[data-continente],[data-letra-pais],[data-compartir-pais],[data-ir]');
    if (!t) return;
    const d = t.dataset;
    if (d.pais) { e.preventDefault(); ocultarSugerencias(); irAPais(d.pais); }
    else if (d.continente) { st.continente = d.continente; renderFiltros(); renderGrid(); }
    else if (d.letraPais) { st.letra = d.letraPais; renderFiltros(); renderGrid(); }
    else if (d.ir) { e.preventDefault(); document.getElementById(d.ir)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (d.compartirPais) {
      const url = `${location.origin}${location.pathname}#/pais/${d.compartirPais}`;
      h.copiarTexto(url).then(ok => toast(ok ? L('Enlace copiado 🔗', 'Link copied 🔗') : url));
    }
  });

  // Ficha corta de un país para mostrar en una ventana (por ejemplo, desde los juegos)
  async function fichaCorta(codigo) {
    let r;
    try { r = await getJSON(conLang(`/api/paises/${encodeURIComponent(codigo)}`)); } catch { return null; }
    if (!r.ok || !r.body?.pais) return null;
    const p = r.body.pais;
    const c = r.body.contenido;
    const oraciones = (t, n) => String(t || '').split(/(?<=[.!?])\s+/).slice(0, n).join(' ');
    const resumen = oraciones(c?.resumen?.simple, 2);
    const curiosidad = c?.curiosidades?.[0];
    const datos = [
      ['🏛️', L('Capital', 'Capital'), esc(p.capital || '—')],
      ['👥', L('Población', 'Population'), p.poblacion ? numero(p.poblacion) : L('Sin dato oficial', 'No official data')],
      ['🗣️', p.idiomas.length > 1 ? L('Idiomas', 'Languages') : L('Idioma', 'Language'), esc(p.idiomas.slice(0, 2).join(', ') || '—')],
      ['💰', L('Moneda', 'Currency'), esc(p.monedas[0]?.nombre || '—')]
    ];
    return `
      <article class="word-card pais-corto">
        <header class="pais-hero">
          ${imgBandera(p, 'flag-hero')}
          <div class="pais-hero-texto">
            <p class="pais-region">${esc(p.continente)} · ${esc(p.subregion)}</p>
            <h2>${esc(p.nombre)}</h2>
          </div>
        </header>
        <div class="datos-grid">
          ${datos.map(([icono, nombre, valor]) => `
            <div class="dato"><span class="dato-icono" aria-hidden="true">${icono}</span>
              <span class="dato-nombre">${nombre}</span><span class="dato-valor">${valor}</span></div>`).join('')}
        </div>
        ${resumen ? `<div class="def def-kids"><h3>${L('📖 En pocas palabras', '📖 In a few words')}</h3><p>${esc(resumen)}</p></div>` : ''}
        ${curiosidad ? `<ul class="curiosidades"><li>${esc(curiosidad)}</li></ul>` : ''}
        <div class="pais-corto-mas">
          <p>${L(`¿Quieres conocer más sobre <strong>${esc(p.nombre)}</strong>? Historia, geografía, cultura y su mapa.`, `Want to know more about <strong>${esc(p.nombre)}</strong>? History, geography, culture and its map.`)}</p>
          <button type="button" class="btn-soft" data-salir-pais>${L(`🌎 Ver todo sobre ${esc(p.nombre)} →`, `🌎 See everything about ${esc(p.nombre)} →`)}</button>
          <div class="aviso-salir" role="alert" hidden>
            <p>${L('⚠️ <strong>Si sales ahora, saldrás del juego</strong> y perderás esta partida.', '⚠️ <strong>If you leave now, you will exit the game</strong> and lose this round.')}</p>
            <div class="aviso-salir-botones">
              <button type="button" class="btn-primary" data-ir-pais="${esc(p.codigo)}">${L('Sí, ir al país', 'Yes, go to the country')}</button>
              <button type="button" class="btn-soft" data-cancelar-salir>${L('Seguir jugando', 'Keep playing')}</button>
            </div>
          </div>
        </div>
      </article>`;
  }

  return { mostrarLista, mostrarPais, renderPais, sugerirPaises, cargarLista, fichaCorta };
};
