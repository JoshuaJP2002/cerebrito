/* =========================================================
   Cerebrito — Cuenta, perfiles y sincronización del avance
   Se crea desde app.js con window.CerebritoCuenta(ctx).   Ruta: #/cuenta
   - Invitado: todo se guarda solo en este dispositivo (como siempre).
   - Con cuenta: se elige un PERFIL (niño, niña o adulto) y su avance
     se guarda en el servidor para usarlo en cualquier dispositivo.
   - La sesión vive en una cookie HttpOnly: este código nunca ve ni guarda el token.
   ========================================================= */
window.CerebritoCuenta = function crearCuenta(ctx) {
  const { $, esc, toast, mascota } = ctx;
  const BASE = '/api/cuentas';
  const L = window.L || (es => es);
  const EN = Boolean(window.Idioma?.en);
  // Lo que se guarda por perfil (debe coincidir con CLAVES_PROGRESO del servidor)
  const CLAVES = ['favoritos', 'recientes', 'nivel', 'idiomas', 'favoritos-en', 'recientes-en', 'idiomas-en', 'cerebrito:progreso', 'cerebrito:cuentos',
    'cerebrito:cuentos-letra', 'cerebrito:estudio', 'cerebrito:estudio-notas'];
  const K_PERFIL = 'cerebrito:perfil';        // perfil activo en este dispositivo
  const K_SYNC = 'cerebrito:sync';            // lo último que se envió al servidor
  const K_INVITADO = 'cerebrito:invitado';    // respaldo del avance de invitado
  const K_DESTINO = 'cerebrito:destino';      // sección a la que quería ir antes de iniciar sesión
  const K_BIENVENIDA = 'cerebrito:bienvenida-vista';
  // Lo que un invitado puede usar: el diccionario (buscar y explorar) y los países
  const LIBRES = ['inicio', 'explorar', 'paises', 'pais', 'cuenta', 'premium'];   // Premium: cualquiera puede ver los precios
  const NOMBRES = EN
    ? { juegos: '🎮 Games', estudio: '📚 Study', cuentos: '📖 Stories', favoritos: '💖 Favorites', chat: '🎤 Talk with Cerebrito' }
    : { juegos: '🎮 Juegos', estudio: '📚 Estudio', cuentos: '📖 Cuentos', favoritos: '💖 Favoritos', chat: '🎤 Habla con Cerebrito' };

  const sesion = { listo: false, usuario: null, perfiles: [], perfil: null, config: { google: null, avatares: [], perfiles: { gratis: 1, premium: 3 } } };
  window.CerebritoSesion = { get listo() { return sesion.listo; }, get premium() { return Boolean(sesion.usuario?.premium); }, get usuario() { return sesion.usuario; }, get perfil() { return sesion.perfil; } };
  let vista = 'entrar';          // entrar | crear | olvide
  let tokenEnlace = null;        // token de un enlace del correo (se saca de la dirección enseguida)
  let modoEnlace = null;         // 'restablecer' | 'verificar'
  let editando = false;          // modo editar perfiles
  let creandoPerfil = false;
  let googleCargado = null;
  let googleIniciado = false;

  // ---------- Utilidades ----------
  const leer = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const escribir = (k, v) => { try { if (v === null || v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* lleno o bloqueado */ } };
  const leerJSON = (k, d) => { try { return JSON.parse(leer(k)) ?? d; } catch { return d; } };
  const fotoLocal = () => Object.fromEntries(CLAVES.map(k => [k, leer(k)]));
  const hayAvanceLocal = () => CLAVES.some(k => {
    const v = leer(k);
    return v && !['[]', '{}', 'null', '"both"'].includes(v);
  });

  async function api(metodo, ruta, cuerpo, { keepalive = false } = {}) {
    const res = await fetch(BASE + ruta, {
      method: metodo,
      credentials: 'same-origin',
      keepalive,
      // X-Idioma: el servidor responde los mensajes (y envía los correos) en el idioma de la página
      headers: { 'X-Cerebrito': '1', ...(EN ? { 'X-Idioma': 'en' } : {}), ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    let body = {};
    try { body = await res.json(); } catch { /* sin JSON */ }
    return { ok: res.ok, status: res.status, body };
  }

  const ICONO_USUARIO = '<svg class="ico" aria-hidden="true"><use href="#i-usuario"/></svg>';
  const pintarBoton = () => {
    const b = $('#cuenta-btn');
    if (!b) return;
    if (sesion.perfil) { b.textContent = sesion.perfil.avatar; b.setAttribute('aria-label', `${L('Cuenta', 'Account')}: ${sesion.perfil.nombre}`); b.title = sesion.perfil.nombre; }
    else if (sesion.usuario) { b.innerHTML = ICONO_USUARIO; b.setAttribute('aria-label', L('Elegir perfil', 'Choose a profile')); b.title = L('Elegir perfil', 'Choose a profile'); }
    else { b.innerHTML = ICONO_USUARIO; b.setAttribute('aria-label', L('Entrar o crear cuenta', 'Sign in or create an account')); b.title = L('Entrar', 'Sign in'); }
    b.classList.toggle('con-sesion', Boolean(sesion.usuario));
  };

  // =========================================================
  //  SINCRONIZACIÓN
  // =========================================================
  /** Envía al servidor lo que cambió en este dispositivo desde el último envío. */
  async function enviarCambios({ keepalive = false } = {}) {
    if (!sesion.perfil) return true;
    const sync = leerJSON(K_SYNC, { perfil: null, enviado: {} });
    if (sync.perfil !== sesion.perfil.id) return true;
    const actual = fotoLocal();
    const cambios = Object.fromEntries(Object.entries(actual).filter(([k, v]) => (sync.enviado[k] ?? null) !== (v ?? null)));
    if (!Object.keys(cambios).length) return true;
    try {
      const r = await api('PUT', `/perfiles/${sesion.perfil.id}/progreso`, { datos: cambios }, { keepalive });
      if (!r.ok) return false;
      escribir(K_SYNC, JSON.stringify({ perfil: sesion.perfil.id, enviado: { ...sync.enviado, ...cambios } }));
      return true;
    } catch { return false; }
  }

  /** Trae el avance del servidor; lo que se cambió aquí sin enviar no se pisa. Devuelve true si algo cambió. */
  async function traerCambios() {
    const r = await api('GET', `/perfiles/${sesion.perfil.id}/progreso`);
    if (!r.ok) return false;
    const sync = leerJSON(K_SYNC, { perfil: null, enviado: {} });
    const propio = sync.perfil === sesion.perfil.id ? sync.enviado : {};
    let cambio = false;
    const enviado = { ...propio };
    for (const k of CLAVES) {
      const servidor = r.body.datos?.[k] ?? null;
      const local = leer(k);
      const tocadoAqui = (propio[k] ?? null) !== (local ?? null);
      if (!tocadoAqui && servidor !== local) { escribir(k, servidor); cambio = true; }
      if (!tocadoAqui) enviado[k] = servidor;
    }
    escribir(K_SYNC, JSON.stringify({ perfil: sesion.perfil.id, enviado }));
    return cambio;
  }

  function vaciarLocal() { CLAVES.forEach(k => escribir(k, null)); }

  /** Antes de usar un perfil por primera vez se guarda una copia del avance de invitado. */
  function respaldarInvitado() {
    if (leer(K_PERFIL) || leer(K_INVITADO)) return;
    escribir(K_INVITADO, JSON.stringify(fotoLocal()));
  }
  function restaurarInvitado() {
    vaciarLocal();
    const r = leerJSON(K_INVITADO, null);
    if (r) Object.entries(r).forEach(([k, v]) => escribir(k, v));
    escribir(K_INVITADO, null);
  }

  async function usarPerfil(p, { llevarAvanceLocal = false } = {}) {
    if (sesion.perfil?.id === p.id) return;
    if (sesion.perfil) await enviarCambios();
    respaldarInvitado();
    if (llevarAvanceLocal) {
      const datos = Object.fromEntries(Object.entries(fotoLocal()).filter(([, v]) => v !== null));
      const r = await api('PUT', `/perfiles/${p.id}/progreso`, { datos });
      // Si falla, el perfil se usa igual: lo que no se envió queda pendiente y se reintenta solo
      escribir(K_SYNC, JSON.stringify({ perfil: p.id, enviado: r.ok ? fotoLocal() : {} }));
    } else {
      vaciarLocal();
      escribir(K_SYNC, JSON.stringify({ perfil: p.id, enviado: {} }));
      sesion.perfil = p;
      await traerCambios();
    }
    escribir(K_PERFIL, JSON.stringify(p));
    location.hash = destinoGuardado() || '#/';
    location.reload();
  }

  // ---------- A dónde ir después de iniciar sesión ----------
  function destinoGuardado() {
    let d = '';
    try { d = sessionStorage.getItem(K_DESTINO) || ''; sessionStorage.removeItem(K_DESTINO); } catch { /* nada */ }
    return /^#\/[a-z]/.test(d) ? d : '';
  }
  const guardarDestino = d => { try { sessionStorage.setItem(K_DESTINO, d); } catch { /* nada */ } };

  async function salir({ todos = false } = {}) {
    await enviarCambios();
    await api('POST', todos ? '/salir-todos' : '/salir');
    escribir(K_PERFIL, null);
    escribir(K_SYNC, null);
    restaurarInvitado();
    location.hash = '#/';
    location.reload();
  }

  /** Se llama al abrir la app, antes de mostrar la primera sección. */
  async function iniciar() {
    if (location.protocol === 'file:') { sesion.listo = true; return; }
    try {
      const [config, yo] = await Promise.all([api('GET', '/config'), api('GET', '/yo')]);
      if (config.ok) { sesion.config = config.body; sesion.servidor = true; }
      sesion.usuario = yo.body.usuario || null;
      sesion.perfiles = yo.body.perfiles || [];
    } catch { sesion.listo = true; pintarBoton(); return; }   // sin servidor: modo invitado

    const guardado = leerJSON(K_PERFIL, null);
    if (!sesion.usuario) {
      // La sesión se cerró (o venció): el avance de ese perfil no se queda a la vista en este dispositivo
      if (guardado) { escribir(K_PERFIL, null); escribir(K_SYNC, null); restaurarInvitado(); location.reload(); return; }
    } else {
      sesion.perfil = guardado && sesion.perfiles.find(p => p.id === guardado.id) || null;
      if (guardado && !sesion.perfil) { escribir(K_PERFIL, null); escribir(K_SYNC, null); restaurarInvitado(); }
      if (!sesion.perfil && sesion.perfiles.length === 1 && !guardado) {
        // Un solo perfil: se usa directamente
        return usarPerfil(sesion.perfiles[0]);
      }
      if (sesion.perfil) {
        escribir(K_PERFIL, JSON.stringify(sesion.perfil));
        await enviarCambios();
        const cambio = await traerCambios();
        // Si otro dispositivo cambió algo, se recarga una vez para mostrarlo
        if (cambio && sessionStorage.getItem('cerebrito:recargado') !== '1') {
          sessionStorage.setItem('cerebrito:recargado', '1');
          location.reload();
          return;
        }
        sessionStorage.removeItem('cerebrito:recargado');
        setInterval(() => { if (!document.hidden) enviarCambios(); }, 4000);
        document.addEventListener('visibilitychange', () => { if (document.hidden) enviarCambios({ keepalive: true }); });
      }
    }
    sesion.listo = true;
    pintarBoton();
  }

  // =========================================================
  //  PANTALLA #/cuenta
  // =========================================================
  function mostrar(ruta = 'cuenta', param = '') {
    document.title = L('Mi cuenta · Cerebrito', 'My account · Cerebrito');
    const cont = $('#cuenta');
    // Enlaces del correo: el token se guarda en memoria y se quita de la barra de direcciones
    if ((ruta === 'restablecer' || ruta === 'verificar') && /^[A-Za-z0-9_-]{30,60}$/.test(param)) {
      tokenEnlace = param;
      modoEnlace = ruta;
      history.replaceState(null, '', `${location.pathname}#/cuenta`);
    }
    if (modoEnlace === 'restablecer') { cont.innerHTML = htmlRestablecer(); $('#ct-clave')?.focus(); return; }
    if (modoEnlace === 'verificar') { verificarCorreo(cont); return; }
    if (!sesion.listo) { cont.innerHTML = `<div class="loading">${L('Cargando', 'Loading')}<span class="dots"></span></div>`; return; }
    if (location.protocol === 'file:') {
      cont.innerHTML = `<div class="cu-cuenta-tarjeta">${mascota('confundido', L('Las cuentas funcionan cuando Cerebrito se abre desde el servidor.', 'Accounts work when Cerebrito is opened from the server.'))}</div>`;
      return;
    }
    cont.innerHTML = sesion.usuario ? htmlConSesion() : htmlSinSesion();
    if (!sesion.usuario) montarGoogle();
  }

  function campoContrasena(id, etiqueta, autocompletar, ayuda = '') {
    return `
      <div class="ct-campo">
        <label for="${id}">${etiqueta}</label>
        <div class="ct-contrasena">
          <input id="${id}" name="contrasena" type="password" autocomplete="${autocompletar}" required minlength="${autocompletar === 'new-password' ? 10 : 1}" maxlength="200">
          <button type="button" class="ct-ver" data-ct-ver="${id}" aria-label="${L('Mostrar la contraseña', 'Show password')}" aria-pressed="false">👁️</button>
        </div>
        ${ayuda ? `<small>${ayuda}</small>` : ''}
      </div>`;
  }

  function htmlOlvide() {
    return `
      <div class="ct-tarjeta">
        <div class="ct-cabeza"><h1>${L('¿Olvidaste tu contraseña?', 'Forgot your password?')}</h1>
          <p>${L('Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva.', 'Enter your account email and we will send you a link to create a new one.')}</p></div>
        <form class="ct-form" id="ct-form-olvide" novalidate>
          <div class="ct-campo"><label for="ct-email">${L('Correo', 'Email')}</label>
            <input id="ct-email" name="email" type="email" autocomplete="email" required maxlength="254" inputmode="email"></div>
          <p class="ct-error" id="ct-error" role="alert" hidden></p>
          <p class="ct-exito" id="ct-exito" role="status" hidden></p>
          <button type="submit" class="btn-primary">${L('Enviar enlace', 'Send link')}</button>
        </form>
        <button type="button" class="ct-enlace ct-volver-entrar" data-ct-vista="entrar">${L('← Volver a entrar', '← Back to sign in')}</button>
      </div>`;
  }

  function htmlRestablecer() {
    return `
      <div class="ct-tarjeta">
        <div class="ct-cabeza"><h1>${L('Crea tu contraseña nueva', 'Create your new password')}</h1>
          <p>${L('Al guardarla se cerrará la sesión en todos tus otros dispositivos.', 'Saving it will sign you out on all your other devices.')}</p></div>
        <form class="ct-form" id="ct-form-restablecer" novalidate>
          ${campoContrasena('ct-clave', L('Contraseña nueva', 'New password'), 'new-password', L('Mínimo 10 caracteres. Consejo: usa una frase.', 'At least 10 characters. Tip: use a phrase.'))}
          <p class="ct-error" id="ct-error" role="alert" hidden></p>
          <button type="submit" class="btn-primary">${L('Guardar y entrar', 'Save and sign in')}</button>
        </form>
      </div>`;
  }

  async function verificarCorreo(cont) {
    cont.innerHTML = `<div class="loading">${L('Confirmando tu correo', 'Confirming your email')}<span class="dots"></span></div>`;
    const r = await api('POST', '/verificar', { token: tokenEnlace });
    tokenEnlace = null;
    modoEnlace = null;
    if (sesion.usuario && r.ok) sesion.usuario.verificado = true;
    cont.innerHTML = `
      <div class="ct-tarjeta"><div class="ct-cabeza">
        <h1>${r.ok ? L('✅ ¡Correo confirmado!', '✅ Email confirmed!') : L('😕 Enlace vencido', '😕 Expired link')}</h1>
        <p>${r.ok ? L('Gracias. Tu cuenta quedó más protegida.', 'Thank you. Your account is now better protected.') : esc(r.body.mensaje || L('El enlace no es válido o ya venció.', 'The link is not valid or has expired.'))}</p>
      </div><a class="btn-primary ct-boton-enlace" href="#/cuenta">${L('Ir a mi cuenta', 'Go to my account')}</a></div>`;
  }

  function htmlSinSesion({
    enVentana = false,
    titulo = L('Tu cuenta de Cerebrito', 'Your Cerebrito account'),
    texto = L('Guarda el avance de cada niño en la nube y úsalo en cualquier dispositivo.', 'Save each child’s progress in the cloud and use it on any device.'),
    estado = 'saludo'
  } = {}) {
    if (vista === 'olvide') return htmlOlvide();
    const crear = vista === 'crear';
    return `
      <div class="ct-tarjeta${enVentana ? ' en-ventana' : ''}">
        ${enVentana ? `<button type="button" class="ct-cerrar" data-ct-cerrar-ventana aria-label="${L('Cerrar', 'Close')}">✕</button>` : ''}
        <div class="ct-cabeza">
          <div class="ct-mascota" aria-hidden="true">${window.Mascota ? window.Mascota.svg(estado, { tamano: 84 }) : '🧠'}</div>
          <h1 id="${enVentana ? 'ct-ventana-titulo' : 'ct-titulo'}">${titulo}</h1>
          <p>${texto}</p>
        </div>
        <div class="ct-pestanas" role="tablist">
          <button type="button" role="tab" class="${crear ? '' : 'on'}" aria-selected="${!crear}" data-ct-vista="entrar">${L('Entrar', 'Sign in')}</button>
          <button type="button" role="tab" class="${crear ? 'on' : ''}" aria-selected="${crear}" data-ct-vista="crear">${L('Crear cuenta', 'Create account')}</button>
        </div>
        ${sesion.config.google ? `<div class="ct-google" id="ct-google"></div><p class="ct-o"><span>${L('o con tu correo', 'or with your email')}</span></p>` : ''}
        ${crear ? `
          <form class="ct-form" id="ct-form-crear" novalidate>
            <div class="ct-campo"><label for="ct-nombre">${L('Tu nombre <small>(opcional)</small>', 'Your name <small>(optional)</small>')}</label>
              <input id="ct-nombre" name="nombre" autocomplete="given-name" maxlength="40"></div>
            <div class="ct-campo"><label for="ct-email">${L('Correo', 'Email')}</label>
              <input id="ct-email" name="email" type="email" autocomplete="email" required maxlength="254" inputmode="email"></div>
            ${campoContrasena('ct-clave', L('Contraseña', 'Password'), 'new-password', L('Mínimo 10 caracteres. Consejo: usa una frase, como «mi perro come mango».', 'At least 10 characters. Tip: use a phrase, like “my dog eats mango”.'))}
            <label class="ct-check"><input type="checkbox" name="adulto" required> ${L('Soy una persona adulta (mamá, papá, tutor o maestro).', 'I am an adult (parent, guardian or teacher).')}</label>
            <p class="ct-nota">${L('🧒 Los niños no necesitan correo: después de crear la cuenta, creas un perfil para cada uno, solo con un nombre y un avatar.', '🧒 Kids don’t need an email: after creating the account, you create a profile for each one, with just a name and an avatar.')}</p>
            <p class="ct-error" id="ct-error" role="alert" hidden></p>
            <button type="submit" class="btn-primary">${L('Crear cuenta', 'Create account')}</button>
          </form>` : `
          <form class="ct-form" id="ct-form-entrar" novalidate>
            <div class="ct-campo"><label for="ct-email">${L('Correo', 'Email')}</label>
              <input id="ct-email" name="email" type="email" autocomplete="username" required maxlength="254" inputmode="email"></div>
            ${campoContrasena('ct-clave', L('Contraseña', 'Password'), 'current-password')}
            ${sesion.config.correo ? `<button type="button" class="ct-enlace ct-olvide" data-ct-vista="olvide">${L('¿Olvidaste tu contraseña?', 'Forgot your password?')}</button>` : ''}
            <p class="ct-error" id="ct-error" role="alert" hidden></p>
            <button type="submit" class="btn-primary">${L('Entrar', 'Sign in')}</button>
          </form>`}
        <div class="ct-invitado">
          ${enVentana ? `<button type="button" class="ct-enlace" data-ct-invitado>${L('Continuar como invitado →', 'Continue as a guest →')}</button>` : `<a href="#/">${L('Continuar como invitado →', 'Continue as a guest →')}</a>`}
          <small>${L('Como invitado puedes usar el diccionario y los países. Tu avance se guarda solo en este dispositivo.', 'As a guest you can use the dictionary and the countries. Your progress is saved only on this device.')}</small>
        </div>
      </div>
      <p class="ct-privacidad">${L('🔒 Tu contraseña se guarda cifrada y nunca la vemos. No pedimos datos de los niños.', '🔒 Your password is stored encrypted and we never see it. We don’t ask for any data about children.')} <a href="${L('/privacidad', '/privacy')}">${L('Política de privacidad', 'Privacy policy')}</a></p>`;
  }

  function htmlPerfiles() {
    const max = sesion.usuario?.maxPerfiles || sesion.config.perfiles?.gratis || 1;
    const premium = Boolean(sesion.usuario?.premium);
    return `
      <div class="ct-perfiles">
        ${sesion.perfiles.map(p => `
          <div class="ct-perfil${sesion.perfil?.id === p.id ? ' activo' : ''}">
            <button type="button" class="ct-perfil-boton" data-ct-usar="${p.id}" ${editando ? 'disabled' : ''}>
              <span class="ct-avatar" aria-hidden="true">${esc(p.avatar)}</span>
              <span class="ct-perfil-nombre">${esc(p.nombre)}</span>
              ${sesion.perfil?.id === p.id ? `<span class="ct-perfil-actual">${L('En uso', 'In use')}</span>` : ''}
            </button>
            ${editando ? `<div class="ct-perfil-acciones">
              <button type="button" class="ct-mini" data-ct-editar="${p.id}">${L('✏️ Editar', '✏️ Edit')}</button>
              <button type="button" class="ct-mini peligro" data-ct-borrar-perfil="${p.id}">${L('🗑️ Borrar', '🗑️ Delete')}</button></div>` : ''}
          </div>`).join('')}
        ${sesion.perfiles.length < max && !creandoPerfil ? `
          <button type="button" class="ct-perfil-nuevo" data-ct-nuevo-perfil>
            <span class="ct-avatar" aria-hidden="true">➕</span><span class="ct-perfil-nombre">${L('Agregar perfil', 'Add profile')}</span>
          </button>` : ''}
        ${sesion.perfiles.length >= max && !premium && !creandoPerfil ? `
          <div class="ct-perfil-nuevo ct-perfil-premium" role="note">
            <span class="ct-avatar" aria-hidden="true">🔒</span>
            <span class="ct-perfil-nombre">${L('Más perfiles', 'More profiles')}</span>
            <span class="jg-etiqueta premium">⭐ Premium</span>
          </div>` : ''}
      </div>
      <p class="ct-limite">${premium
        ? L(`⭐ Tu cuenta Premium puede tener hasta ${max} perfiles (${sesion.perfiles.length} de ${max}).`, `⭐ Your Premium account can have up to ${max} profiles (${sesion.perfiles.length} of ${max}).`)
        : L(`La cuenta gratis tiene ${max} perfil. Con <strong>Cerebrito Premium</strong> puedes tener hasta ${sesion.config.perfiles?.premium || 3}, uno para cada niño.`,
          `The free account has ${max} profile. With <strong>Cerebrito Premium</strong> you can have up to ${sesion.config.perfiles?.premium || 3}, one for each child.`)}</p>
      ${creandoPerfil ? htmlFormPerfil() : ''}
      ${sesion.perfiles.length ? `<button type="button" class="ct-enlace" data-ct-editando>${editando ? L('✔️ Listo', '✔️ Done') : L('✏️ Editar perfiles', '✏️ Edit profiles')}</button>` : ''}`;
  }

  function htmlFormPerfil(p = null) {
    const avatar = p?.avatar || sesion.config.avatares[0];
    const ofrecerAvance = !p && !sesion.perfiles.length && hayAvanceLocal();
    return `
      <form class="ct-form ct-form-perfil" id="ct-form-perfil" data-id="${p?.id ?? ''}" novalidate>
        <h3>${p ? L('Editar perfil', 'Edit profile') : L('Nuevo perfil', 'New profile')}</h3>
        <div class="ct-campo"><label for="ct-perfil-nombre">${L('Nombre o apodo', 'Name or nickname')}</label>
          <input id="ct-perfil-nombre" name="nombre" maxlength="20" required value="${esc(p?.nombre || '')}" autocomplete="off" placeholder="${L('Sofía', 'Emma')}">
          <small>${L('Solo un nombre o apodo. No escribas apellidos ni datos personales.', 'Just a first name or nickname. Don’t write last names or personal details.')}</small></div>
        <fieldset class="ct-avatares"><legend>${L('Elige un avatar', 'Choose an avatar')}</legend>
          ${sesion.config.avatares.map(a => `<label class="ct-avatar-opcion"><input type="radio" name="avatar" value="${esc(a)}" ${a === avatar ? 'checked' : ''}><span aria-hidden="true">${esc(a)}</span><span class="sr-only">${esc(a)}</span></label>`).join('')}
        </fieldset>
        ${ofrecerAvance ? `<label class="ct-check"><input type="checkbox" name="llevar" checked> ${L('Pasar a este perfil el avance guardado en este dispositivo (XP, cuentos, favoritos…).', 'Move the progress saved on this device to this profile (XP, stories, favorites…).')}</label>` : ''}
        <p class="ct-error" id="ct-error-perfil" role="alert" hidden></p>
        <div class="ct-botones"><button type="submit" class="btn-primary">${p ? L('Guardar', 'Save') : L('Crear perfil', 'Create profile')}</button>
          <button type="button" class="btn-soft" data-ct-cancelar-perfil>${L('Cancelar', 'Cancel')}</button></div>
      </form>`;
  }

  // Plan: gestionar la suscripción (Premium) o ver Premium (gratis)
  function htmlPlan(u) {
    const s = u.suscripcion;
    if (u.premium && s?.gestionable) {
      const aviso = s.estado === 'past_due'
        ? L('⚠️ No pudimos cobrar la renovación. Revisa tu forma de pago.', '⚠️ We couldn’t charge the renewal. Check your payment method.')
        : s.cancelaEl ? L('Cancelaste la renovación: Premium sigue hasta el final del periodo pagado.', 'You canceled the renewal: Premium lasts until the end of the paid period.')
          : L(`Plan ${s.plan === 'anual' ? 'anual' : 'mensual'}: se renueva solo. Puedes cancelar cuando quieras.`, `${s.plan === 'anual' ? 'Yearly' : 'Monthly'} plan: renews automatically. You can cancel anytime.`);
      return `<div class="ct-plan"><p>${aviso}</p>
        <button type="button" class="btn-soft" data-pr-accion="portal">⚙️ ${L('Gestionar mi suscripción', 'Manage my subscription')}</button></div>`;
    }
    if (u.premium) return '';
    return `<div class="ct-plan"><p>${L('Con <strong>Premium</strong> tienes todos los cuentos, juegos y libros, favoritos y hasta 3 perfiles.', 'With <strong>Premium</strong> you get every story, game and book, favorites and up to 3 profiles.')}</p>
      <a class="btn-primary" href="#/premium">⭐ ${L('Ver Cerebrito Premium', 'See Cerebrito Premium')}</a></div>`;
  }

  function htmlConSesion() {
    const u = sesion.usuario;
    return `
      <div class="ct-tarjeta ancha">
        <div class="ct-cabeza">
          <h1>${sesion.perfil ? `${L('Hola', 'Hi')}, ${esc(sesion.perfil.nombre)} ${esc(sesion.perfil.avatar)}` : L('¿Quién va a usar Cerebrito?', 'Who is going to use Cerebrito?')}</h1>
          <p>${sesion.perfil ? L('Toca otro perfil para cambiar. El avance de cada uno se guarda por separado.', 'Tap another profile to switch. Each one’s progress is saved separately.') : L('Elige tu perfil o crea uno nuevo.', 'Choose your profile or create a new one.')}</p>
        </div>
        ${htmlPerfiles()}
      </div>
      <div class="ct-tarjeta ancha ct-ajustes">
        <h2>${L('⚙️ Cuenta', '⚙️ Account')}</h2>
        ${!u.verificado && sesion.config.correo ? `
          <div class="ct-aviso-verificar">${L('📬 Confirma tu correo para poder recuperar tu cuenta si olvidas la contraseña.', '📬 Confirm your email so you can recover your account if you forget your password.')}
            <button type="button" class="ct-mini" data-ct-accion="reenviar">${L('Reenviar el correo', 'Resend the email')}</button></div>` : ''}
        <dl class="ct-datos">
          <div><dt>${L('Correo', 'Email')}</dt><dd>${esc(u.email)}</dd></div>
          <div><dt>${L('Plan', 'Plan')}</dt><dd>${u.premium ? '⭐ Premium' : L('Gratis', 'Free')}</dd></div>
          <div><dt>${L('Entra con', 'Signs in with')}</dt><dd>${[u.conGoogle ? 'Google' : '', u.conContrasena ? L('contraseña', 'password') : ''].filter(Boolean).join(L(' y ', ' and '))}</dd></div>
        </dl>
        ${htmlPlan(u)}
        <div class="ct-acciones">
          <button type="button" class="btn-soft peligro" data-ct-accion="borrar">🗑️ ${L('Borrar mi cuenta', 'Delete my account')}</button>
          <button type="button" class="btn-soft" data-ct-accion="contrasena">🔑 ${u.conContrasena ? L('Cambiar contraseña', 'Change password') : L('Crear una contraseña', 'Create a password')}</button>
          <button type="button" class="btn-soft" data-ct-accion="salir-todos">📱 ${L('Cerrar sesión en todos los dispositivos', 'Sign out on all devices')}</button>
          <button type="button" class="btn-primary ct-salir" data-ct-accion="salir">🚪 ${L('Cerrar sesión', 'Sign out')}</button>
        </div>
        <div id="ct-panel-accion"></div>
      </div>`;
  }

  function mostrarError(id, msg) {
    const e = $(`#${id}`);
    if (!e) return toast(msg);
    e.textContent = msg;
    e.hidden = !msg;
  }

  // =========================================================
  //  VENTANA PARA INICIAR SESIÓN (bienvenida y secciones con cuenta)
  // =========================================================
  let ventanaOpciones = null;

  function ventanaCuenta() {
    let dlg = $('#ventana-cuenta');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'ventana-cuenta';
      dlg.className = 'ventana ct-ventana';
      dlg.setAttribute('aria-labelledby', 'ct-ventana-titulo');
      document.body.appendChild(dlg);
      dlg.addEventListener('close', () => { try { sessionStorage.setItem(K_BIENVENIDA, '1'); } catch { /* nada */ } });
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });     // tocar fuera la cierra
    }
    return dlg;
  }

  function pintarVentana() {
    const dlg = ventanaCuenta();
    // La pantalla de cuenta (oculta) se vacía para que no haya dos formularios con los mismos ids
    const pagina = $('#cuenta');
    if (pagina && !dlg.contains(pagina)) pagina.innerHTML = '';
    dlg.innerHTML = htmlSinSesion({ enVentana: true, ...ventanaOpciones });
    montarGoogle();
  }

  function abrirVentana(opciones) {
    if (sesion.usuario || !sesion.servidor) return;
    ventanaOpciones = opciones;
    vista = 'entrar';
    const dlg = ventanaCuenta();
    pintarVentana();
    if (!dlg.open) dlg.showModal();
  }

  /** ¿Puede entrar a esta sección? Los invitados solo usan el diccionario y los países. */
  function puedeEntrar(seccion) {
    return !sesion.servidor || Boolean(sesion.usuario) || LIBRES.includes(seccion);
  }

  /** Se llama cuando un invitado intenta entrar a una sección con cuenta. */
  function pedirSesion(seccion, destino) {
    guardarDestino(destino);
    abrirVentana({
      titulo: L(`🔒 Inicia sesión para entrar a ${NOMBRES[seccion] || 'esta sección'}`, `🔒 Sign in to open ${NOMBRES[seccion] || 'this section'}`),
      texto: L('Debes iniciar sesión para entrar a este apartado. Como invitado puedes usar el diccionario y los países.',
        'You need to sign in to open this section. As a guest you can use the dictionary and the countries.'),
      estado: 'pensando'
    });
  }

  /** Ventana de bienvenida: una vez por visita, si no hay sesión. */
  function bienvenida() {
    let vista1 = false;
    try { vista1 = sessionStorage.getItem(K_BIENVENIDA) === '1'; } catch { /* nada */ }
    if (vista1 || sesion.usuario || !sesion.servidor) return;
    if (/^#\/(cuenta|restablecer|verificar)/.test(location.hash)) return;
    abrirVentana({
      titulo: L('¡Hola! Soy Cerebrito 👋', 'Hi! I’m Cerebrito 👋'),
      texto: L('Inicia sesión para guardar tu avance y usar los juegos, los cuentos y el estudio. O continúa como invitado para usar el diccionario y los países.',
        'Sign in to save your progress and use the games, stories and study. Or continue as a guest to use the dictionary and the countries.')
    });
  }

  const enVentanaAbierta = () => Boolean($('#ventana-cuenta')?.open);

  // ---------- Google ----------
  function montarGoogle() {
    const lugar = $('#ct-google');
    if (!lugar || !sesion.config.google) return;
    googleCargado ??= new Promise((ok, mal) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = ok;
      s.onerror = mal;
      document.head.appendChild(s);
    });
    googleCargado.then(() => {
      if (!window.google?.accounts?.id || !document.body.contains(lugar)) return;
      // Google se inicializa una sola vez (si se repite, avisa en la consola y puede fallar)
      if (!googleIniciado) {
        window.google.accounts.id.initialize({ client_id: sesion.config.google, callback: alEntrarConGoogle, ux_mode: 'popup', context: 'signin' });
        googleIniciado = true;
      }
      // El botón se dibuja con el ancho real de su espacio, y se vuelve a dibujar si ese ancho cambia
      // (sección que se hace visible, celular girado, ventana más angosta…); si no, sale cortado
      let anchoDibujado = 0;
      const dibujar = () => {
        const ancho = Math.round(Math.max(200, Math.min(400, lugar.getBoundingClientRect().width)));
        if (!lugar.isConnected || !lugar.getBoundingClientRect().width || Math.abs(ancho - anchoDibujado) < 12) return;
        anchoDibujado = ancho;
        lugar.innerHTML = '';
        window.google.accounts.id.renderButton(lugar, {
          theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: EN ? 'en' : 'es', width: ancho
        });
      };
      if ('ResizeObserver' in window) {
        const vigia = new ResizeObserver(() => { if (!lugar.isConnected) vigia.disconnect(); else dibujar(); });
        vigia.observe(lugar);
      }
      dibujar();
    }).catch(() => { lugar.innerHTML = `<p class="ct-nota">${L('No se pudo cargar el botón de Google.', 'The Google button could not load.')}</p>`; });
  }

  async function alEntrarConGoogle({ credential }) {
    const r = await api('POST', '/google', { credencial: credential });
    if (!r.ok) return mostrarError('ct-error', r.body.mensaje || L('No se pudo entrar con Google.', 'Could not sign in with Google.'));
    await despuesDeEntrar(r.body);
  }

  async function despuesDeEntrar(body) {
    sesion.usuario = body.usuario;
    sesion.perfiles = body.perfiles || [];
    toast(L(`👋 ¡Bienvenido${body.usuario.nombre ? `, ${body.usuario.nombre}` : ''}!`, `👋 Welcome${body.usuario.nombre ? `, ${body.usuario.nombre}` : ''}!`));
    if (enVentanaAbierta()) $('#ventana-cuenta').close();
    if (sesion.perfiles.length === 1) return usarPerfil(sesion.perfiles[0]);
    // Hay que elegir o crear un perfil: eso se hace en la pantalla de la cuenta
    if (!location.hash.startsWith('#/cuenta')) { creandoPerfil = !sesion.perfiles.length; pintarBoton(); location.hash = '#/cuenta'; return; }
    creandoPerfil = !sesion.perfiles.length;
    pintarBoton();
    mostrar();
    window.scrollTo({ top: 0 });
    $('#ct-perfil-nombre')?.focus({ preventScroll: true });
  }

  // ---------- Formularios ----------
  document.addEventListener('submit', async e => {
    const f = e.target;
    if (!f.closest('#cuenta, #ventana-cuenta')) return;
    e.preventDefault();
    const boton = f.querySelector('[type="submit"]');
    const d = Object.fromEntries(new FormData(f));
    boton.disabled = true;
    try {
      if (f.id === 'ct-form-entrar' || f.id === 'ct-form-crear') {
        if (!d.email || !d.contrasena) return mostrarError('ct-error', L('Escribe tu correo y tu contraseña.', 'Enter your email and password.'));
        if (f.id === 'ct-form-crear' && !d.adulto) return mostrarError('ct-error', L('La cuenta debe crearla una persona adulta.', 'The account must be created by an adult.'));
        const r = f.id === 'ct-form-entrar'
          ? await api('POST', '/entrar', { email: d.email, contrasena: d.contrasena })
          : await api('POST', '/registro', { email: d.email, contrasena: d.contrasena, nombre: d.nombre, adulto: Boolean(d.adulto) });
        if (!r.ok) return mostrarError('ct-error', r.body.mensaje || L('No se pudo. Intenta de nuevo.', 'That did not work. Please try again.'));
        await despuesDeEntrar(r.body);
      } else if (f.id === 'ct-form-olvide') {
        if (!d.email) return mostrarError('ct-error', L('Escribe tu correo.', 'Enter your email.'));
        const r = await api('POST', '/olvide', { email: d.email });
        if (!r.ok) return mostrarError('ct-error', r.body.mensaje || L('No se pudo. Intenta de nuevo.', 'That did not work. Please try again.'));
        mostrarError('ct-error', '');
        const ok = $('#ct-exito');
        ok.textContent = `📬 ${r.body.mensaje}`;
        ok.hidden = false;
      } else if (f.id === 'ct-form-restablecer') {
        const r = await api('POST', '/restablecer', { token: tokenEnlace, contrasena: d.contrasena });
        if (!r.ok) return mostrarError('ct-error', r.body.mensaje || L('No se pudo cambiar la contraseña.', 'Could not change the password.'));
        tokenEnlace = null;
        modoEnlace = null;
        toast(L('🔑 ¡Contraseña nueva guardada!', '🔑 New password saved!'));
        await despuesDeEntrar(r.body);
      } else if (f.id === 'ct-form-perfil') {
        const id = f.dataset.id;
        const r = id
          ? await api('PATCH', `/perfiles/${id}`, { nombre: d.nombre, avatar: d.avatar })
          : await api('POST', '/perfiles', { nombre: d.nombre, avatar: d.avatar });
        if (!r.ok) return mostrarError('ct-error-perfil', r.body.mensaje || L('No se pudo guardar el perfil.', 'Could not save the profile.'));
        if (id) {
          sesion.perfiles = sesion.perfiles.map(p => (p.id === r.body.perfil.id ? r.body.perfil : p));
          if (sesion.perfil?.id === r.body.perfil.id) { sesion.perfil = r.body.perfil; escribir(K_PERFIL, JSON.stringify(sesion.perfil)); pintarBoton(); }
          creandoPerfil = false;
          mostrar();
        } else {
          sesion.perfiles.push(r.body.perfil);
          creandoPerfil = false;
          toast(L(`${r.body.perfil.avatar} ¡Perfil de ${r.body.perfil.nombre} creado!`, `${r.body.perfil.avatar} ${r.body.perfil.nombre}’s profile is ready!`));
          await usarPerfil(r.body.perfil, { llevarAvanceLocal: Boolean(d.llevar) });
        }
      } else if (f.id === 'ct-form-contrasena') {
        const r = await api('POST', '/contrasena', { actual: d.actual, nueva: d.contrasena });
        if (!r.ok) return mostrarError('ct-error-accion', r.body.mensaje || L('No se pudo cambiar.', 'Could not change it.'));
        sesion.usuario.conContrasena = true;
        toast(L('🔑 Contraseña guardada. Se cerró la sesión en los otros dispositivos.', '🔑 Password saved. You were signed out on your other devices.'));
        mostrar();
      } else if (f.id === 'ct-form-borrar') {
        const r = await api('DELETE', '/yo', sesion.usuario.conContrasena ? { contrasena: d.contrasena } : { email: d.email });
        if (!r.ok) return mostrarError('ct-error-accion', r.body.mensaje || L('No se pudo borrar.', 'Could not delete it.'));
        escribir(K_PERFIL, null);
        escribir(K_SYNC, null);
        restaurarInvitado();
        alert(L('Tu cuenta y todo su avance se borraron.', 'Your account and all its progress were deleted.'));
        location.hash = '#/';
        location.reload();
      }
    } finally {
      if (document.body.contains(boton)) boton.disabled = false;
    }
  });

  // ---------- Botones ----------
  document.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b || !b.closest('#cuenta, #ventana-cuenta')) return;
    const d = b.dataset;
    if (d.ctCerrarVentana !== undefined || d.ctInvitado !== undefined) { $('#ventana-cuenta')?.close(); return; }
    if (d.ctVista) { vista = d.ctVista; if (b.closest('#ventana-cuenta')) pintarVentana(); else mostrar(); $('#ct-email')?.focus(); }
    else if (d.ctVer) {
      const input = $(`#${d.ctVer}`);
      const ver = input.type === 'password';
      input.type = ver ? 'text' : 'password';
      b.setAttribute('aria-pressed', String(ver));
      b.setAttribute('aria-label', ver ? L('Ocultar la contraseña', 'Hide password') : L('Mostrar la contraseña', 'Show password'));
      b.textContent = ver ? '🙈' : '👁️';
    } else if (d.ctUsar) {
      const p = sesion.perfiles.find(x => x.id === Number(d.ctUsar));
      if (p) await usarPerfil(p);
    } else if (d.ctNuevoPerfil !== undefined) { creandoPerfil = true; editando = false; mostrar(); $('#ct-perfil-nombre')?.focus(); }
    else if (d.ctCancelarPerfil !== undefined) { creandoPerfil = false; mostrar(); }
    else if (d.ctEditando !== undefined) { editando = !editando; creandoPerfil = false; mostrar(); }
    else if (d.ctEditar) {
      const p = sesion.perfiles.find(x => x.id === Number(d.ctEditar));
      b.closest('.ct-perfiles').insertAdjacentHTML('afterend', htmlFormPerfil(p));
      $('#ct-perfil-nombre')?.focus();
    } else if (d.ctBorrarPerfil) {
      const p = sesion.perfiles.find(x => x.id === Number(d.ctBorrarPerfil));
      if (!p || !confirm(L(`¿Borrar el perfil de ${p.nombre} y todo su avance? No se puede deshacer.`, `Delete ${p.nombre}’s profile and all its progress? This cannot be undone.`))) return;
      const r = await api('DELETE', `/perfiles/${p.id}`);
      if (!r.ok) return toast(L('No se pudo borrar el perfil.', 'Could not delete the profile.'));
      sesion.perfiles = sesion.perfiles.filter(x => x.id !== p.id);
      if (sesion.perfil?.id === p.id) {
        sesion.perfil = null;
        escribir(K_PERFIL, null);
        escribir(K_SYNC, null);
        restaurarInvitado();
        location.reload();
        return;
      }
      mostrar();
    } else if (d.ctAccion === 'reenviar') {
      await api('POST', '/reenviar-verificacion');
      toast(L('📬 Te enviamos el correo otra vez. Revisa también la carpeta de spam.', '📬 We sent the email again. Check your spam folder too.'));
    } else if (d.ctAccion === 'salir') await salir();
    else if (d.ctAccion === 'salir-todos') { if (confirm(L('¿Cerrar la sesión en todos los dispositivos, incluido este?', 'Sign out on all devices, including this one?'))) await salir({ todos: true }); }
    else if (d.ctAccion === 'contrasena') {
      $('#ct-panel-accion').innerHTML = `
        <form class="ct-form" id="ct-form-contrasena" novalidate>
          ${sesion.usuario.conContrasena ? campoContrasena('ct-actual', L('Contraseña actual', 'Current password'), 'current-password').replace('name="contrasena"', 'name="actual"') : ''}
          ${campoContrasena('ct-nueva', L('Contraseña nueva', 'New password'), 'new-password', L('Mínimo 10 caracteres. Mejor si es una frase.', 'At least 10 characters. A phrase is best.'))}
          <p class="ct-error" id="ct-error-accion" role="alert" hidden></p>
          <button type="submit" class="btn-primary">${L('Guardar contraseña', 'Save password')}</button>
        </form>`;
      $('#ct-panel-accion input')?.focus();
    } else if (d.ctAccion === 'borrar') {
      $('#ct-panel-accion').innerHTML = `
        <form class="ct-form ct-peligro" id="ct-form-borrar" novalidate>
          <p><strong>${L('⚠️ Esto borra tu cuenta, todos los perfiles y todo su avance.', '⚠️ This deletes your account, all profiles and all their progress.')}</strong> ${L('No se puede deshacer.', 'It cannot be undone.')}</p>
          ${sesion.usuario.suscripcion && ['active', 'trialing', 'past_due'].includes(sesion.usuario.suscripcion.estado)
            ? `<p>${L('⭐ Tu suscripción Premium se cancelará en ese momento y no se te volverá a cobrar.', '⭐ Your Premium subscription will be canceled right away and you won’t be charged again.')}</p>` : ''}
          ${sesion.usuario.conContrasena
            ? campoContrasena('ct-borrar-clave', L('Escribe tu contraseña para confirmar', 'Enter your password to confirm'), 'current-password')
            : `<div class="ct-campo"><label for="ct-borrar-email">${L('Escribe tu correo para confirmar', 'Enter your email to confirm')}</label><input id="ct-borrar-email" name="email" type="email" autocomplete="off" required></div>`}
          <p class="ct-error" id="ct-error-accion" role="alert" hidden></p>
          <button type="submit" class="btn-primary peligro">${L('Borrar mi cuenta para siempre', 'Delete my account forever')}</button>
        </form>`;
      $('#ct-panel-accion input')?.focus();
    }
  });

  return { iniciar, mostrar, sesion, puedeEntrar, pedirSesion, bienvenida };
};
