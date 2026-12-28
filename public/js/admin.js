/* =========================================================
   Cerebrito — Panel de administrador
   Se entra con la contraseña (ADMIN_CLAVE) y, si está activada, el código de 6 números
   de la app de autenticación. El servidor da una sesión de 8 horas: eso (no la contraseña)
   se guarda solo en esta pestaña (sessionStorage). Al cerrarla hay que volver a entrar.
   ========================================================= */
(() => {
  'use strict';

  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CLAVE = 'cerebrito:admin';
  const CLAVE_IDIOMA = 'cerebrito:admin-idioma';
  // Diccionario que se revisa: español (traduce al inglés) o inglés (traduce al español)
  const idiomas = () => (st.lang === 'en' ? [['es', 'Traducción al español']] : [['en', 'Traducción al inglés']]);
  let langGuardado = 'es';
  try { langGuardado = sessionStorage.getItem(CLAVE_IDIOMA) === 'en' ? 'en' : 'es'; } catch { /* nada */ }

  const st = { lang: langGuardado, clave: '', filtro: 'recientes', q: '', pagina: 1, total: 0, palabras: [], actual: null, propuesta: null };

  // ---------- Utilidades ----------
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  async function api(metodo, ruta, cuerpo) {
    const conIdioma = st.lang === 'en' ? `${ruta}${ruta.includes('?') ? '&' : '?'}lang=en` : ruta;
    const res = await fetch(`/api/admin${conIdioma}`, {
      method: metodo,
      headers: { Authorization: `Bearer ${st.clave}`, ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    let body = null;
    try { body = await res.json(); } catch { /* sin JSON */ }
    if (res.status === 401) { salir('Tu sesión ya no es válida. Vuelve a entrar.'); throw new Error('no-autorizado'); }
    return { ok: res.ok, status: res.status, body: body || {} };
  }

  const fecha = f => {
    const d = new Date(`${String(f).replace(' ', 'T')}Z`);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('es-DO', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  // ---------- Entrar / salir ----------
  function errorLogin(msg) {
    const err = $('#ad-login-error');
    err.textContent = msg;
    err.hidden = false;
  }

  // Entrar en dos pasos: 1) contraseña → 2) código de la app (si está activado) → sesión
  let pase = '';
  const postJSON = (ruta, datos) => fetch(ruta, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos)
  }).then(async r => ({ ok: r.ok, status: r.status, body: await r.json().catch(() => ({})) })).catch(() => null);

  function mostrarPaso(paso) {
    const codigo = paso === 'codigo';
    $('#ad-paso-clave').hidden = codigo;
    $('#ad-clave').required = !codigo;
    $('#ad-codigo-campo').hidden = !codigo;
    $('#ad-codigo').required = codigo;
    $('#ad-codigo').value = '';
    $('#ad-volver').hidden = !codigo;
    $('#ad-entrar').textContent = codigo ? 'Confirmar código' : 'Entrar';
    $('#ad-login-error').hidden = true;
    (codigo ? $('#ad-codigo') : $('#ad-clave')).focus();
  }

  async function sesionLista(token) {
    pase = '';
    $('#ad-clave').value = '';
    try { sessionStorage.setItem(CLAVE, token); } catch { /* sin almacenamiento */ }
    mostrarPaso('clave');
    return abrirPanel(token);
  }

  async function entrarConClave(clave) {
    const r = await postJSON('/api/admin/entrar/clave', { clave });
    if (!r) return errorLogin('No se pudo conectar con el servidor.');
    if (!r.ok) { $('#ad-clave').select(); return errorLogin(r.body.mensaje || 'No se pudo entrar.'); }
    if (r.body.token) return sesionLista(r.body.token);
    pase = r.body.pase || '';
    mostrarPaso('codigo');
    return undefined;
  }

  async function entrarConCodigo(codigo) {
    const r = await postJSON('/api/admin/entrar/codigo', { pase, codigo });
    if (!r) return errorLogin('No se pudo conectar con el servidor.');
    if (r.ok && r.body.token) return sesionLista(r.body.token);
    if (r.body.error === 'pase-vencido') { pase = ''; mostrarPaso('clave'); }
    else { $('#ad-codigo').value = ''; $('#ad-codigo').focus(); }
    return errorLogin(r.body.mensaje || 'No se pudo entrar.');
  }

  async function abrirPanel(token) {
    st.clave = token;
    const r = await fetch('/api/admin/resumen', { headers: { Authorization: `Bearer ${token}` } }).catch(() => null);
    const body = r ? await r.json().catch(() => ({})) : {};
    if (!r || !r.ok) {
      salir(!r ? 'No se pudo conectar con el servidor.' : r.status === 401 ? 'Tu sesión venció. Vuelve a entrar.' : body.mensaje || 'No se pudo entrar.');
      return false;
    }
    $('#ad-login').hidden = true;
    $('#ad-panel').hidden = false;
    $('#ad-salir').hidden = false;
    pintarIdioma();
    if (st.lang === 'en') recargarResumen(); else pintarResumen(body);
    cargarLista(true);
    return true;
  }

  function salir(mensaje = '') {
    st.clave = '';
    pase = '';
    mostrarPaso('clave');
    try { sessionStorage.removeItem(CLAVE); } catch { /* nada */ }
    $('#ad-panel').hidden = true;
    $('#ad-salir').hidden = true;
    $('#ad-login').hidden = false;
    $('#ad-clave').value = '';
    const err = $('#ad-login-error');
    err.textContent = mensaje;
    err.hidden = !mensaje;
    $('#ad-clave').focus();
  }

  // ---------- Resumen ----------
  function pintarResumen(r) {
    const n = v => Number(v || 0).toLocaleString('es-DO');
    const datos = [
      ['📚', 'Palabras', n(r.total)],
      ['🤖', 'Creadas por la IA', n(r.ia)],
      ['👀', 'Sin revisar', n(r.sinRevisar)],
      ['🔞', 'No aptas para niños', n(r.noAptas)],
      ['🆕', 'Nuevas en 24 horas', n(r.hoy)],
      ['🚫', 'No encontradas (30 días)', n(r.noEncontradas)]
    ];
    $('#ad-resumen').innerHTML = datos.map(([i, t, v]) =>
      `<li><span class="ad-resumen-icono" aria-hidden="true">${i}</span><strong>${v}</strong><span>${t}</span></li>`).join('');
    $('#ad-ia').textContent = r.conIA ? '🤖 IA conectada: puedes regenerar definiciones.' : '⚠️ Sin IA: no se pueden regenerar definiciones.';
  }
  async function recargarResumen() {
    const r = await api('GET', '/resumen');
    if (r.ok) pintarResumen(r.body);
  }

  // ---------- Lista ----------
  async function cargarLista(reiniciar = false) {
    if (reiniciar) { st.pagina = 1; st.palabras = []; $('#ad-lista').innerHTML = '<li class="ad-cargando">Cargando…</li>'; }
    const q = encodeURIComponent(st.q);
    const r = await api('GET', `/palabras?filtro=${st.filtro}&q=${q}&pagina=${st.pagina}`);
    if (!r.ok) return toast('No se pudo cargar la lista.');
    st.total = r.body.total;
    st.palabras = reiniciar ? r.body.palabras : [...st.palabras, ...r.body.palabras];
    pintarLista();
  }

  function pintarLista() {
    $('#ad-total').textContent = `${st.total.toLocaleString('es-DO')} ${st.total === 1 ? 'palabra' : 'palabras'}`;
    $('#ad-lista').innerHTML = st.palabras.length ? st.palabras.map(p => `
      <li>
        <button type="button" class="ad-item${st.actual?.id === p.id ? ' activo' : ''}" data-id="${p.id}">
          <span class="ad-item-emoji" aria-hidden="true">${esc(p.emoji)}</span>
          <span class="ad-item-texto">
            <strong>${esc(p.palabra)}</strong>
            <small>${esc(p.tipo)} · ${fecha(p.creada)}${p.consultas ? ` · 🔎 ${p.consultas}` : ''}</small>
          </span>
          <span class="ad-item-marcas">
            ${p.revisada ? '<span class="ad-marca ok" title="Revisada">✅</span>' : ''}
            ${p.aptaNinos ? '' : '<span class="ad-marca" title="No apta para niños">🔞</span>'}
            <span class="ad-marca origen">${p.origen === 'ia' ? '🤖' : '✍️'}</span>
          </span>
        </button>
      </li>`).join('') : '<li class="ad-cargando">No hay palabras con este filtro.</li>';
    $('#ad-mas').hidden = st.palabras.length >= st.total;
  }

  // ---------- Editor ----------
  async function abrir(id) {
    const r = await api('GET', `/palabras/${id}`);
    if (!r.ok) return toast('No se encontró esa palabra.');
    st.actual = r.body.palabra;
    st.propuesta = null;
    pintarEditor(st.actual);
    pintarLista();
    if (window.matchMedia('(max-width: 900px)').matches) $('#ad-editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const campo = (id, etiqueta, valor, { area = false, filas = 3, ayuda = '' } = {}) => `
    <div class="ad-campo">
      <label for="f-${id}">${etiqueta}</label>
      ${area ? `<textarea id="f-${id}" name="${id}" rows="${filas}">${esc(valor)}</textarea>`
        : `<input id="f-${id}" name="${id}" value="${esc(valor)}" autocomplete="off">`}
      ${ayuda ? `<small>${ayuda}</small>` : ''}
    </div>`;

  function pintarEditor(p, { esPropuesta = false } = {}) {
    const a = st.actual;
    $('#ad-editor').innerHTML = `
      <div class="ad-editor-cabecera">
        <span class="ad-editor-emoji" aria-hidden="true">${esc(p.emoji)}</span>
        <div>
          <h2>${esc(a.palabra)}</h2>
          <p class="muted">${a.origen === 'ia' ? '🤖 Creada por la IA' : '✍️ Escrita a mano'} · ${fecha(a.creada)} · 🔎 ${a.consultas} búsquedas
            ${a.revisada ? ' · <strong class="ad-ok">✅ Revisada</strong>' : ' · <strong class="ad-pendiente">👀 Sin revisar</strong>'}</p>
        </div>
        <a class="ad-boton-suave" href="./#/buscar/${encodeURIComponent(a.palabra)}" target="_blank" rel="noopener">↗ Ver en la app</a>
      </div>
      ${esPropuesta ? `
        <div class="ad-aviso" role="status">🤖 <strong>Propuesta nueva de la IA</strong> cargada en el formulario.
          Revísala y pulsa <strong>Guardar</strong> para aplicarla, o <button type="button" class="ad-enlace" data-accion="descartar">descártala</button>.</div>` : ''}
      <form id="ad-form" class="ad-form">
        <div class="ad-fila">
          ${campo('palabra', 'Palabra', p.palabra)}
          ${campo('emoji', 'Emoji', p.emoji)}
        </div>
        <div class="ad-fila">
          ${campo('tipo', 'Tipo', p.tipo, { ayuda: 'ej. sustantivo femenino' })}
          ${campo('silabas', 'Sílabas', p.silabas, { ayuda: 'ej. ma·ri·po·sa' })}
        </div>
        <label class="ad-check"><input type="checkbox" name="aptaNinos" ${p.aptaNinos ? 'checked' : ''}> 🧒 Apta para niños</label>
        <fieldset class="ad-grupo ad-ninos">
          <legend>🧒 Para niños y jóvenes</legend>
          ${campo('simple', 'Definición', p.simple, { area: true })}
          ${campo('ejemploSimple', 'Ejemplo', p.ejemploSimple, { area: true, filas: 2 })}
        </fieldset>
        <fieldset class="ad-grupo ad-adultos">
          <legend>🧑 Para adultos</legend>
          ${campo('adulto', 'Definición', p.adulto, { area: true, filas: 4 })}
          ${campo('ejemploAdulto', 'Ejemplo', p.ejemploAdulto, { area: true, filas: 2 })}
        </fieldset>
        ${campo('sinonimos', 'Sinónimos', (p.sinonimos || []).join(', '), { ayuda: 'Separados por comas (máximo 4).' })}
        <fieldset class="ad-grupo">
          <legend>🌍 Traducciones</legend>
          <div class="ad-traducciones">
            ${idiomas().map(([c, n]) => campo(`tr-${c}`, n, p.traducciones?.[c] || '')).join('')}
          </div>
        </fieldset>
        <p class="ad-error" id="ad-form-error" role="alert" hidden></p>
        <div class="ad-acciones">
          <button type="submit" class="btn-primary">💾 Guardar cambios</button>
          <button type="button" class="ad-boton-suave" data-accion="revisada">${a.revisada ? '↩️ Quitar revisada' : '✅ Marcar como revisada'}</button>
          <button type="button" class="ad-boton-suave" data-accion="regenerar">🤖 Regenerar con IA</button>
          <button type="button" class="ad-boton-suave peligro" data-accion="borrar">🗑️ Borrar</button>
        </div>
        <div class="ad-confirmar" id="ad-confirmar" hidden>
          <p>⚠️ ¿Seguro que quieres <strong>borrar «${esc(a.palabra)}»</strong>? Esto no se puede deshacer.</p>
          <button type="button" class="btn-primary peligro" data-accion="borrar-si">Sí, borrar</button>
          <button type="button" class="ad-boton-suave" data-accion="borrar-no">Cancelar</button>
        </div>
      </form>`;
  }

  function leerFormulario() {
    const f = $('#ad-form');
    const v = n => f.elements[n].value.trim();
    return {
      palabra: v('palabra'),
      emoji: v('emoji'),
      tipo: v('tipo'),
      silabas: v('silabas'),
      apta_ninos: f.elements.aptaNinos.checked,
      simple: v('simple'),
      ejemploSimple: v('ejemploSimple'),
      adulto: v('adulto'),
      ejemploAdulto: v('ejemploAdulto'),
      sinonimos: v('sinonimos').split(',').map(s => s.trim()).filter(Boolean),
      traducciones: Object.fromEntries(idiomas().map(([c]) => [c, v(`tr-${c}`)]))
    };
  }

  function errorForm(msg) {
    const e = $('#ad-form-error');
    e.textContent = msg;
    e.hidden = !msg;
  }

  async function guardar() {
    errorForm('');
    const datos = leerFormulario();
    if (!datos.apta_ninos) { datos.simple = ''; datos.ejemploSimple = ''; }
    const r = await api('PUT', `/palabras/${st.actual.id}`, datos);
    if (!r.ok) return errorForm(r.body.mensaje || 'No se pudo guardar.');
    st.actual = r.body.palabra;
    st.propuesta = null;
    actualizarEnLista(st.actual);
    pintarEditor(st.actual);
    recargarResumen();
    toast('💾 Cambios guardados');
  }

  function actualizarEnLista(p) {
    const i = st.palabras.findIndex(x => x.id === p.id);
    if (i >= 0) st.palabras[i] = { ...st.palabras[i], palabra: p.palabra, emoji: p.emoji, tipo: p.tipo, aptaNinos: p.aptaNinos, revisada: p.revisada };
    pintarLista();
  }

  async function alternarRevisada() {
    const r = await api('POST', `/palabras/${st.actual.id}/revisada`, { revisada: !st.actual.revisada });
    if (!r.ok) return toast('No se pudo cambiar.');
    st.actual = r.body.palabra;
    actualizarEnLista(st.actual);
    pintarEditor(st.actual);
    recargarResumen();
    toast(st.actual.revisada ? '✅ Marcada como revisada' : '↩️ Marcada como sin revisar');
  }

  async function regenerar(boton) {
    boton.disabled = true;
    boton.textContent = '🤖 Pensando…';
    const r = await api('POST', `/palabras/${st.actual.id}/regenerar`);
    boton.disabled = false;
    boton.textContent = '🤖 Regenerar con IA';
    if (!r.ok) return toast(r.body.mensaje || 'No se pudo regenerar.');
    st.propuesta = r.body.propuesta;
    pintarEditor(st.propuesta, { esPropuesta: true });
  }

  async function borrar() {
    const r = await api('DELETE', `/palabras/${st.actual.id}`);
    if (!r.ok) return toast('No se pudo borrar.');
    toast(`🗑️ «${st.actual.palabra}» borrada`);
    st.palabras = st.palabras.filter(p => p.id !== st.actual.id);
    st.total = Math.max(0, st.total - 1);
    st.actual = null;
    $('#ad-editor').innerHTML = '<p class="ad-vacio">👈 Elige una palabra para revisarla o corregirla.</p>';
    pintarLista();
    recargarResumen();
  }

  // ---------- No encontradas ----------
  async function cargarNoEncontradas() {
    $('#ad-ne').innerHTML = '<li class="ad-cargando">Cargando…</li>';
    const r = await api('GET', '/no-encontradas');
    const lista = r.body.terminos || [];
    $('#ad-ne').innerHTML = lista.length ? lista.map(t => `
      <li>
        <div>
          <strong>${esc(t.termino)}</strong> <small class="muted">${fecha(t.fecha)}</small>
          ${t.sugerencias.length ? `<small class="muted">· sugerencias: ${t.sugerencias.map(esc).join(', ')}</small>` : ''}
        </div>
        <button type="button" class="ad-boton-suave" data-reintentar="${esc(t.termino)}">🔁 Reintentar</button>
      </li>`).join('') : '<li class="ad-cargando">🎉 No hay búsquedas sin resultado.</li>';
  }

  // ---------- Diccionario en español / en inglés ----------
  function pintarIdioma() {
    $$('[data-ad-idioma]').forEach(b => {
      const on = b.dataset.adIdioma === st.lang;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  function cambiarIdioma(lang) {
    if (lang === st.lang) return;
    st.lang = lang === 'en' ? 'en' : 'es';
    try { sessionStorage.setItem(CLAVE_IDIOMA, st.lang); } catch { /* nada */ }
    pintarIdioma();
    st.actual = null;
    st.propuesta = null;
    $('#ad-editor').innerHTML = '<p class="ad-vacio">👈 Elige una palabra para revisarla o corregirla.</p>';
    recargarResumen();
    cargarLista(true);
    if (!$('#ad-vista-no-encontradas').hidden) cargarNoEncontradas();
  }

  function cambiarPestana(nombre) {
    $$('.ad-pestana').forEach(b => {
      const on = b.dataset.pestana === nombre;
      b.classList.toggle('activa', on);
      b.setAttribute('aria-selected', String(on));
    });
    $('#ad-vista-palabras').hidden = nombre !== 'palabras';
    $('#ad-vista-no-encontradas').hidden = nombre !== 'no-encontradas';
    if (nombre === 'no-encontradas') cargarNoEncontradas();
  }

  // ---------- Eventos ----------
  $('#ad-login-form').addEventListener('submit', e => {
    e.preventDefault();
    if (!$('#ad-codigo-campo').hidden) {
      const codigo = $('#ad-codigo').value.replace(/\s/g, '');
      if (codigo) entrarConCodigo(codigo);
      return;
    }
    const clave = $('#ad-clave').value;
    if (clave) entrarConClave(clave);
  });
  $('#ad-volver').addEventListener('click', () => { pase = ''; mostrarPaso('clave'); });
  $('#ad-salir').addEventListener('click', () => {
    // Cierra también la sesión en el servidor
    if (st.clave) fetch('/api/admin/salir', { method: 'POST', headers: { Authorization: `Bearer ${st.clave}` } }).catch(() => {});
    salir();
  });

  let tBuscar;
  $('#ad-q').addEventListener('input', e => {
    clearTimeout(tBuscar);
    tBuscar = setTimeout(() => { st.q = e.target.value.trim(); cargarLista(true); }, 300);
  });
  $('#ad-buscar').addEventListener('submit', e => e.preventDefault());

  document.addEventListener('submit', e => {
    if (e.target.id !== 'ad-form') return;
    e.preventDefault();
    guardar();
  });

  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.filtro) {
      st.filtro = b.dataset.filtro;
      $$('.ad-filtros .chip').forEach(c => c.classList.toggle('on', c === b));
      return cargarLista(true);
    }
    if (b.dataset.id) return abrir(Number(b.dataset.id));
    if (b.dataset.pestana) return cambiarPestana(b.dataset.pestana);
    if (b.dataset.adIdioma) return cambiarIdioma(b.dataset.adIdioma);
    if (b.id === 'ad-mas') { st.pagina++; return cargarLista(); }
    if (b.dataset.reintentar) {
      return api('DELETE', `/no-encontradas/${encodeURIComponent(b.dataset.reintentar)}`).then(() => {
        toast(`🔁 «${b.dataset.reintentar}» se podrá volver a buscar`);
        cargarNoEncontradas();
        recargarResumen();
      });
    }
    const accion = b.dataset.accion;
    if (!accion || !st.actual) return;
    if (accion === 'revisada') return alternarRevisada();
    if (accion === 'regenerar') return regenerar(b);
    if (accion === 'descartar') { st.propuesta = null; return pintarEditor(st.actual); }
    if (accion === 'borrar') { $('#ad-confirmar').hidden = false; return $('[data-accion="borrar-no"]').focus(); }
    if (accion === 'borrar-no') { $('#ad-confirmar').hidden = true; return undefined; }
    if (accion === 'borrar-si') return borrar();
    return undefined;
  });

  // ---------- Inicio ----------
  if (window.Mascota) {
    $('#ad-login-mascota').innerHTML = window.Mascota.svg('pensando', { tamano: 110 });
    const logo = $('.brand-icon');
    if (logo) logo.innerHTML = window.Mascota.svg('feliz', { tamano: 40, titulo: 'Cerebrito' });
  }
  let guardada = '';
  try { guardada = sessionStorage.getItem(CLAVE) || ''; } catch { /* nada */ }
  if (guardada) abrirPanel(guardada);
  else $('#ad-clave').focus();
})();
