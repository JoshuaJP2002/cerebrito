/* =========================================================
   Cerebrito — apartado de Países
   app.js llama a window.CerebritoPaises(herramientas) al iniciar y
   le pasa las funciones que comparten (esc, norm, speak, copiar...).
   ========================================================= */
window.CerebritoPaises = function crearPaises(h) {
  'use strict';
  const { $, $$, esc, norm, levenshtein, tolerancia, toast, getJSON, apiBase, estado } = h;

  const CONTINENTES = ['Todos', 'América', 'Europa', 'Asia', 'África', 'Oceanía'];
  // Ideas para explorar (empezando por casa 🇩🇴)
  const IDEAS = ['DOM', 'JPN', 'EGY', 'BRA', 'ITA', 'MEX', 'AUS', 'KEN'];
  const ICONO_TIPO = { montaña: '⛰️', río: '🏞️', lago: '💧', volcán: '🌋', desierto: '🏜️', isla: '🏝️', costa: '🏖️', selva: '🌴' };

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
  const numero = n => Number(n).toLocaleString('es-DO');

  // ---------- Carga de la lista ----------
  async function cargarLista() {
    if (st.lista) return st.lista;
    if (!st.cargando) {
      st.cargando = getJSON('/api/paises').then(r => {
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
      .sort((a, b) => a.puntos - b.puntos || a.p.nombre.localeCompare(b.p.nombre, 'es'))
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
        <small>${r.porCapital ? `capital: ${esc(r.p.capital)}` : esc(r.p.continente)}</small>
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
      `<button type="button" class="chip ${st.continente === c ? 'on' : ''}" data-continente="${c}" aria-pressed="${st.continente === c}">${c === 'Todos' ? '🌐 Todos' : esc(c)}</button>`
    ).join('');

    const delContinente = st.lista.filter(p => st.continente === 'Todos' || p.continente === st.continente);
    const letras = [...new Set(delContinente.map(p => p.letra))].sort((a, b) => a.localeCompare(b, 'es'));
    if (st.letra !== 'Todas' && !letras.includes(st.letra)) st.letra = 'Todas';
    els.letras.innerHTML = ['Todas', ...letras].map(l =>
      `<button type="button" class="letter ${st.letra === l ? 'on' : ''}" data-letra-pais="${l}" aria-pressed="${st.letra === l}">${l}</button>`
    ).join('');
  }

  function renderGrid() {
    const lista = st.lista.filter(p =>
      (st.continente === 'Todos' || p.continente === st.continente) && (st.letra === 'Todas' || p.letra === st.letra));
    els.conteo.textContent = `${lista.length} ${lista.length === 1 ? 'país' : 'países'}` +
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
    els.ideas.innerHTML = '<span class="ideas-label">Ideas:</span>' + IDEAS
      .map(c => st.lista.find(p => p.codigo === c)).filter(Boolean)
      .map(p => `<button type="button" class="pill idea-pais" data-pais="${p.codigo}">${imgBandera(p, 'flag-xs')} ${esc(p.nombre)}</button>`)
      .join('');
  }

  async function mostrarLista() {
    document.title = 'Países · Cerebrito';
    const zonaMascota = $('#paises-mascota');
    if (zonaMascota && !zonaMascota.innerHTML) zonaMascota.innerHTML = mascota('saludo', '¿A qué país viajamos hoy? ✈️ Busca uno o explora la lista.');
    if (!st.lista) els.grid.innerHTML = `<div class="loading">${mascota('pensando', 'Preparando el mapa del mundo…')}</div>`;
    try {
      await cargarLista();
    } catch {
      els.grid.innerHTML = '<div class="empty"><span>🌎</span><p>El apartado de países necesita el servidor de Cerebrito. Ábrelo desde <strong>localhost:3000</strong> o desde la web publicada.</p></div>';
      return;
    }
    els.total.textContent = st.lista.length;
    renderIdeas();
    renderFiltros();
    renderGrid();
  }

  // ---------- Vista: un país ----------
  const ETIQUETA_NIVEL = { kids: '🧒 Para niños y jóvenes', adults: '🧑 Para adultos' };

  function bloqueNivel(kind, texto, pais, titulo) {
    const copia = `${pais.nombre} — ${titulo}: ${texto}`;
    return `
      <div class="def def-${kind}">
        <h4>${ETIQUETA_NIVEL[kind]}</h4>
        <p>${esc(texto)}</p>
        <div class="def-actions">
          <button class="mini-btn" data-speak="${esc(texto)}" data-lang="es-ES">🔊 Escuchar</button>
          <button class="mini-btn" data-copy="${esc(copia)}" aria-label="Copiar ${esc(titulo)}">📋 Copiar</button>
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
      ['🏛️', 'Capital', esc(p.capital || '—')],
      ['👥', 'Población', p.poblacion ? `${numero(p.poblacion)}<small>Banco Mundial, ${esc(p.poblacionAnio)}</small>` : 'Sin dato oficial'],
      ['📐', 'Superficie', `${numero(Math.round(p.superficie))} km²`],
      ['🗣️', p.idiomas.length > 1 ? 'Idiomas oficiales' : 'Idioma oficial', esc(p.idiomas.join(', ') || '—')],
      ['💰', 'Moneda', esc(p.monedas.map(m => `${m.nombre} (${m.codigo})`).join(', ') || '—')],
      ['🌊', 'Salida al mar', p.sinLitoral ? 'No (sin litoral)' : 'Sí'],
      ['🌐', 'Dominio de internet', esc(p.dominio || '—')],
      ['🗺️', 'Región', esc(`${p.continente} · ${p.subregion}`)]
    ];
    const vecinos = p.vecinos.length
      ? `<div class="vecinos"><span class="vecinos-label">🤝 Países vecinos:</span>${p.vecinos.map(v =>
          `<button type="button" class="pill" data-pais="${v.codigo}">${imgBandera(v, 'flag-xs')} ${esc(v.nombre)}</button>`).join('')}</div>`
      : `<div class="vecinos"><span class="vecinos-label">🤝 Países vecinos:</span> <span class="muted">No comparte frontera terrestre con otros países.</span></div>`;
    return `
      <section class="pais-seccion">
        <h2>📌 Datos rápidos</h2>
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
        <h2>🗺️ ¿Dónde está?</h2>
        <div class="mapa-caja">
          <iframe title="Mapa de ${esc(p.nombre)}" src="${embed}" loading="lazy" referrerpolicy="no-referrer"></iframe>
        </div>
        <p class="mapa-credito">Mapa © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores de OpenStreetMap</a> ·
          <a href="${grande}" target="_blank" rel="noopener">Ver mapa más grande ↗</a></p>
      </section>`;
  }

  function renderPais() {
    const d = st.actual;
    if (!d) return;
    const p = d.pais;
    const c = d.contenido;
    const nivel = estado().level;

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
        ${c.cultura.comidas.length ? `<div><h3>🍽️ Comidas típicas</h3><div class="chips-izq">${c.cultura.comidas.map(x => `<span class="pill static">${esc(x)}</span>`).join('')}</div></div>` : ''}
        ${c.cultura.tradiciones.length ? `<div><h3>🎉 Tradiciones</h3><div class="chips-izq">${c.cultura.tradiciones.map(x => `<span class="pill static">${esc(x)}</span>`).join('')}</div></div>` : ''}
      </div>` : '';

    const fecha = d.fuente?.fecha ? new Date(d.fuente.fecha).toLocaleDateString('es-DO', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

    els.detalle.innerHTML = `
      <a href="#/paises" class="volver">← Todos los países</a>
      <header class="pais-hero">
        <img class="flag-hero" src="${bandera(p.codigo2)}" alt="Bandera de ${esc(p.nombre)}" width="160" height="120">
        <div class="pais-hero-texto">
          <p class="pais-region">${esc(p.continente)} · ${esc(p.subregion)}</p>
          <h1>${esc(p.nombre)}</h1>
          ${p.nombreOficial && p.nombreOficial !== p.nombre ? `<p class="pais-oficial">${esc(p.nombreOficial)}</p>` : ''}
        </div>
        <div class="word-actions">
          <button class="icon-btn" data-speak="${esc(p.nombre)}" data-lang="es-ES" aria-label="Escuchar el nombre">🔊</button>
          <button class="icon-btn" data-compartir-pais="${p.codigo}" aria-label="Copiar enlace de este país">🔗</button>
        </div>
      </header>

      <div class="segmented pais-niveles" role="radiogroup" aria-label="Nivel de los textos">
        <button type="button" role="radio" data-level="kids" class="${nivel === 'kids' ? 'active' : ''}" aria-checked="${nivel === 'kids'}">🧒 Niños y jóvenes</button>
        <button type="button" role="radio" data-level="adults" class="${nivel === 'adults' ? 'active' : ''}" aria-checked="${nivel === 'adults'}">🧑 Adultos</button>
        <button type="button" role="radio" data-level="both" class="${nivel === 'both' ? 'active' : ''}" aria-checked="${nivel === 'both'}">✨ Ambos</button>
      </div>

      ${c ? `<nav class="pais-indice" aria-label="Secciones">
        <a href="#seccion-resumen" data-ir="seccion-resumen">📖 Resumen</a>
        <a href="#seccion-geografia" data-ir="seccion-geografia">🏔️ Geografía</a>
        <a href="#seccion-historia" data-ir="seccion-historia">📜 Historia</a>
        <a href="#seccion-cultura" data-ir="seccion-cultura">🎭 Cultura</a>
        <a href="#seccion-curiosidades" data-ir="seccion-curiosidades">💡 Curiosidades</a>
      </nav>` : ''}

      <article class="word-card pais-card-principal">
        ${c ? seccion('resumen', '📖', 'Resumen', c.resumen, p) : ''}
        ${datosRapidos(p)}
        ${mapa(p)}
        ${c ? `
          ${seccion('geografia', '🏔️', 'Geografía', c.geografia, p, destacados)}
          ${seccion('historia', '📜', 'Historia', c.historia, p, `<h3 class="timeline-titulo">🕰️ Línea de tiempo</h3>${lineaTiempo}`)}
          ${seccion('cultura', '🎭', 'Cultura', c.cultura, p, cultura)}
          <section class="pais-seccion" id="seccion-curiosidades">
            <h2>💡 Curiosidades</h2>
            <ul class="curiosidades">${c.curiosidades.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          </section>` : `
          <p class="note">📝 Estamos preparando la historia, geografía y cultura de ${esc(p.nombre)}. Mientras tanto, aquí tienes sus datos oficiales.</p>`}
      </article>

      <footer class="fuentes">
        <h3>📚 Fuentes</h3>
        <ul>
          ${d.fuente ? `<li>Textos resumidos con IA a partir del artículo <a href="${esc(d.fuente.url)}" target="_blank" rel="noopener">«${esc(d.fuente.titulo)}» de Wikipedia en español ↗</a>${fecha ? ` (versión del ${esc(fecha)})` : ''}, con licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Cada año y cifra se comprobó contra el artículo, pero la IA puede cometer errores.</li>` : ''}
          <li>Población: Banco Mundial (indicador SP.POP.TOTL).</li>
          <li>Capital, idiomas, moneda, superficie y vecinos: <a href="https://github.com/mledoze/countries" target="_blank" rel="noopener">mledoze/countries</a> (licencia ODbL).</li>
          <li>Banderas: <a href="https://github.com/lipis/flag-icons" target="_blank" rel="noopener">flag-icons</a> (licencia MIT).</li>
        </ul>
      </footer>`;
  }

  async function mostrarPais(codigo) {
    document.title = 'Países · Cerebrito';
    els.detalle.innerHTML = `<div class="loading">${mascota('pensando', 'Abriendo el atlas…')}</div>`;
    let r;
    try {
      r = await getJSON(`/api/paises/${encodeURIComponent(codigo)}`);
    } catch {
      els.detalle.innerHTML = '<div class="empty"><span>🌎</span><p>El apartado de países necesita el servidor de Cerebrito.</p></div>';
      return;
    }
    if (!r.ok) {
      els.detalle.innerHTML = `<div class="empty">${mascota('confundido', 'Hmm… no encontré ese país.')}<a href="#/paises" class="btn-soft">Ver todos los países</a></div>`;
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
    if (!els.input.value.trim()) return toast('Escribe el nombre de un país o una capital 🌎');
    if (!res.length) return toast('No encontramos ese país 🤔 Revisa cómo está escrito.');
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
      h.copiarTexto(url).then(ok => toast(ok ? 'Enlace copiado 🔗' : url));
    }
  });

  // Ficha corta de un país para mostrar en una ventana (por ejemplo, desde los juegos)
  async function fichaCorta(codigo) {
    let r;
    try { r = await getJSON(`/api/paises/${encodeURIComponent(codigo)}`); } catch { return null; }
    if (!r.ok || !r.body?.pais) return null;
    const p = r.body.pais;
    const c = r.body.contenido;
    const oraciones = (t, n) => String(t || '').split(/(?<=[.!?])\s+/).slice(0, n).join(' ');
    const resumen = oraciones(c?.resumen?.simple, 2);
    const curiosidad = c?.curiosidades?.[0];
    const datos = [
      ['🏛️', 'Capital', esc(p.capital || '—')],
      ['👥', 'Población', p.poblacion ? numero(p.poblacion) : 'Sin dato oficial'],
      ['🗣️', p.idiomas.length > 1 ? 'Idiomas' : 'Idioma', esc(p.idiomas.slice(0, 2).join(', ') || '—')],
      ['💰', 'Moneda', esc(p.monedas[0]?.nombre || '—')]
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
        ${resumen ? `<div class="def def-kids"><h3>📖 En pocas palabras</h3><p>${esc(resumen)}</p></div>` : ''}
        ${curiosidad ? `<ul class="curiosidades"><li>${esc(curiosidad)}</li></ul>` : ''}
        <div class="pais-corto-mas">
          <p>¿Quieres conocer más sobre <strong>${esc(p.nombre)}</strong>? Historia, geografía, cultura y su mapa.</p>
          <button type="button" class="btn-soft" data-salir-pais>🌎 Ver todo sobre ${esc(p.nombre)} →</button>
          <div class="aviso-salir" role="alert" hidden>
            <p>⚠️ <strong>Si sales ahora, saldrás del juego</strong> y perderás esta partida.</p>
            <div class="aviso-salir-botones">
              <button type="button" class="btn-primary" data-ir-pais="${esc(p.codigo)}">Sí, ir al país</button>
              <button type="button" class="btn-soft" data-cancelar-salir>Seguir jugando</button>
            </div>
          </div>
        </div>
      </article>`;
  }

  return { mostrarLista, mostrarPais, renderPais, sugerirPaises, cargarLista, fichaCorta };
};
