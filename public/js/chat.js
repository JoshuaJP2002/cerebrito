/* =========================================================
   Cerebrito — Habla con Cerebrito (Premium)
   Ruta: #/chat
   - Voz → texto con el reconocimiento de voz del NAVEGADOR (el audio no llega a nuestro servidor).
   - Texto → Cerebrito (servidor /api/chat) → respuesta escrita y leída en voz alta.
   - La transcripción se ve en pantalla, se puede descargar y queda guardada en el perfil.
   ========================================================= */
window.CerebritoChat = function crearChat({ $, esc, toast = () => {}, hablar = null, callar = () => {} }) {
  const EN = window.Idioma?.en ?? false;
  const L = window.L || ((es, en) => (EN ? en : es));
  const EN_MI_COMPU = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const CLAVE_VOZ = 'cerebrito:chat-voz';

  const MODOS = [
    { id: 'estudio', icono: '📚', nombre: L('Tareas y estudio', 'Homework & study'),
      ejemplos: L('¿Cómo se suman fracciones?|¿Qué es la fotosíntesis?|¿Quién fue Juan Pablo Duarte?', 'How do I add fractions?|What is photosynthesis?|Who was George Washington?') },
    { id: 'curiosidades', icono: '🔭', nombre: L('Curiosidades', 'Curiosities'),
      ejemplos: L('¿Por qué el cielo es azul?|¿Cuál es el animal más rápido?|¿Cómo duermen los delfines?', 'Why is the sky blue?|What is the fastest animal?|How do dolphins sleep?') },
    { id: 'cuentos', icono: '📖', nombre: L('Cuentos', 'Stories'),
      ejemplos: L('Cuéntame un cuento de un dragón amable|¿Qué aprendemos de la liebre y la tortuga?|Inventa un cuento del espacio', 'Tell me a story about a kind dragon|What do we learn from the hare and the tortoise?|Make up a story about space') },
    { id: 'practicar', icono: '🗣️', nombre: L('Practicar inglés', 'Practice Spanish'),
      ejemplos: L('Hello! My favorite color is blue|How do you say «perro» in English?|Can we talk about animals?', '¡Hola! Mi color favorito es el azul|How do you say “dog” in Spanish?|¿Podemos hablar de animales?') }
  ];

  const st = { modo: 'curiosidades', conversacion: null, mensajes: [], restantes: null, limite: 25, escuchando: false, enviando: false, historial: false };
  let reconocedor = null;
  let leerEnVoz = true;
  try { leerEnVoz = localStorage.getItem(CLAVE_VOZ) !== 'no'; } catch { /* nada */ }

  const sesion = () => window.CerebritoSesion;
  const perfil = () => sesion()?.perfil;
  const contenedor = () => $('#chat');
  // Idioma en que se habla: al practicar, el otro idioma
  const idiomaVoz = () => (st.modo === 'practicar' ? (EN ? 'es-MX' : 'en-US') : (EN ? 'en-US' : 'es-MX'));

  async function api(metodo, ruta, cuerpo) {
    const r = await fetch(`/api/chat${ruta}`, {
      method: metodo, credentials: 'same-origin',
      headers: { 'X-Cerebrito': '1', ...(EN ? { 'X-Idioma': 'en' } : {}), ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    let body = {};
    try { body = await r.json(); } catch { /* sin JSON */ }
    return { ok: r.ok, status: r.status, body };
  }

  // ---------- Pantallas ----------
  async function mostrar() {
    document.title = L('Habla con Cerebrito', 'Talk with Cerebrito');
    const mascota = window.Mascota ? window.Mascota.svg('saludo', { tamano: 96 }) : '🧠';
    if (!(sesion()?.premium || EN_MI_COMPU)) {
      contenedor().innerHTML = `
        <div class="ch ch-centro">
          <div aria-hidden="true">${mascota}</div>
          <span class="jg-etiqueta premium">🔒 Premium</span>
          <h1>${L('Habla con Cerebrito', 'Talk with Cerebrito')}</h1>
          <p>${L('Pregúntale a Cerebrito en voz alta sobre tus tareas, curiosidades del mundo o cuentos, y practica inglés conversando. Es parte de <strong>Cerebrito Premium</strong>.',
            'Ask Cerebrito out loud about homework, curious facts or stories, and practice Spanish by talking. It’s part of <strong>Cerebrito Premium</strong>.')}</p>
          <a class="btn-primary boton-premium" href="#/premium">${L('⭐ Ver Cerebrito Premium', '⭐ See Cerebrito Premium')}</a>
          <p class="muted">${L('¿Eres niño o niña? Pídele ayuda a un adulto.', 'Are you a kid? Ask an adult for help.')}</p>
        </div>`;
      return;
    }
    if (!perfil()) {
      contenedor().innerHTML = `
        <div class="ch ch-centro">
          <div aria-hidden="true">${mascota}</div>
          <h1>${L('¿Quién va a hablar con Cerebrito?', 'Who is going to talk with Cerebrito?')}</h1>
          <p>${L('Primero elige tu perfil. Así cada niño tiene sus propias conversaciones.', 'First choose your profile, so each child has their own conversations.')}</p>
          <a class="btn-primary" href="#/cuenta">${L('👤 Elegir perfil', '👤 Choose profile')}</a>
        </div>`;
      return;
    }
    pintar();
    const e = await api('GET', `/estado?perfil=${perfil().id}`);
    if (e.ok) { st.restantes = e.body.restantes; st.limite = e.body.limite; pintarContador(); }
  }

  function pintar() {
    const p = perfil();
    contenedor().innerHTML = `
      <div class="ch">
        <header class="ch-cabeza">
          <h1><span class="titulo-ico" aria-hidden="true"><svg class="ico"><use href="#i-hablar"/></svg></span>${L('Habla con Cerebrito', 'Talk with Cerebrito')}</h1>
          <span class="ch-perfil">${esc(p.avatar)} ${esc(p.nombre)}</span>
          <span class="ch-contador" id="ch-contador"></span>
        </header>
        <div class="ch-modos" role="group" aria-label="${L('Tema de la conversación', 'Conversation topic')}">
          ${MODOS.map(m => `<button type="button" class="chip${m.id === st.modo ? ' on' : ''}" data-ch-modo="${m.id}" aria-pressed="${m.id === st.modo}">${m.icono} ${m.nombre}</button>`).join('')}
        </div>
        <div class="ch-mensajes" id="ch-mensajes" aria-live="polite"></div>
        <form class="ch-entrada" id="ch-form" autocomplete="off">
          ${Reconocimiento ? `<button type="button" class="ch-mic" id="ch-mic" aria-pressed="false" aria-label="${L('Hablar', 'Talk')}" title="${L('Toca y habla', 'Tap and talk')}">🎤</button>` : ''}
          <label for="ch-texto" class="sr-only">${L('Tu pregunta', 'Your question')}</label>
          <input id="ch-texto" type="text" maxlength="500" placeholder="${Reconocimiento ? L('Toca 🎤 y habla, o escribe aquí…', 'Tap 🎤 and talk, or type here…') : L('Escribe tu pregunta…', 'Type your question…')}">
          <button type="submit" class="btn-primary ch-enviar" id="ch-enviar">${L('Enviar', 'Send')}</button>
        </form>
        <div class="ch-acciones">
          <button type="button" class="btn-soft" data-ch-accion="voz" aria-pressed="${leerEnVoz}" title="${L('Cerebrito responde en voz alta cuando le hablas con el 🎤', 'Cerebrito answers out loud when you talk with the 🎤')}">${leerEnVoz ? '🔊' : '🔇'} ${L('Leer en voz alta', 'Read aloud')}</button>
          <button type="button" class="btn-soft" data-ch-accion="nueva">🆕 ${L('Nueva conversación', 'New conversation')}</button>
          <button type="button" class="btn-soft" data-ch-accion="historial">🕘 ${L('Conversaciones anteriores', 'Past conversations')}</button>
          <button type="button" class="btn-soft" data-ch-accion="descargar">⬇️ ${L('Descargar', 'Download')}</button>
        </div>
        <div id="ch-historial" class="ch-historial" hidden></div>
        <p class="ch-aviso">🔒 ${L('Tu voz no se guarda: solo el texto de la conversación, que un adulto puede ver y borrar. No digas tu nombre completo, tu dirección ni tu escuela.',
          'Your voice is not saved: only the text of the conversation, which an adult can see and delete. Don’t say your full name, address or school.')}
          ${Reconocimiento ? '' : `<br>${L('Tu navegador no reconoce la voz: puedes escribir tus preguntas. (En Chrome sí funciona el micrófono.)', 'Your browser can’t recognize voice: you can type your questions. (The microphone works in Chrome.)')}`}</p>
      </div>`;
    pintarMensajes();
    pintarContador();
  }

  function pintarContador() {
    const c = $('#ch-contador');
    if (!c || st.restantes === null) return;
    c.textContent = L(`Te quedan ${st.restantes} de ${st.limite} hoy`, `${st.restantes} of ${st.limite} left today`);
    c.classList.toggle('pocas', st.restantes <= 5);
  }

  function bienvenida() {
    const m = MODOS.find(x => x.id === st.modo);
    const textos = {
      estudio: L('¡Hola! Soy Cerebrito. ¿En qué tarea o tema te ayudo hoy?', 'Hi! I’m Cerebrito. Which homework or topic can I help you with today?'),
      curiosidades: L('¡Hola! Soy Cerebrito. Pregúntame lo que quieras saber del mundo.', 'Hi! I’m Cerebrito. Ask me anything you want to know about the world.'),
      cuentos: L('¡Hola! ¿Quieres que te cuente un cuento o hablamos de uno que leíste?', 'Hi! Shall I tell you a story, or shall we talk about one you read?'),
      practicar: L('Hi! Let’s practice English together. How are you today?', '¡Hola! Vamos a practicar español juntos. ¿Cómo estás hoy?')
    };
    return `
      <div class="ch-msj cerebrito"><span class="ch-autor" aria-hidden="true">🧠</span><p>${esc(textos[st.modo])}</p></div>
      <div class="ch-ejemplos">${m.ejemplos.split('|').map(t => `<button type="button" class="ch-ejemplo" data-ch-ejemplo="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
  }

  function pintarMensajes() {
    const caja = $('#ch-mensajes');
    if (!caja) return;
    const p = perfil();
    caja.innerHTML = (st.mensajes.length ? '' : bienvenida()) + st.mensajes.map((m, i) => `
      <div class="ch-msj ${m.rol === 'persona' ? 'persona' : 'cerebrito'}">
        <span class="ch-autor" aria-hidden="true">${m.rol === 'persona' ? esc(p?.avatar || '🙂') : '🧠'}</span>
        <p>${esc(m.texto)}</p>
        ${m.rol === 'cerebrito' ? `<button type="button" class="ch-escuchar" data-ch-escuchar="${i}" aria-label="${L('Escuchar', 'Listen')}">🔊</button>` : ''}
      </div>`).join('') + (st.enviando ? `<div class="ch-msj cerebrito pensando"><span class="ch-autor" aria-hidden="true">🧠</span><p>${L('Pensando', 'Thinking')}<span class="dots"></span></p></div>` : '');
    caja.scrollTop = caja.scrollHeight;
  }

  // ---------- Enviar ----------
  async function enviar(texto, { porVoz = false } = {}) {
    texto = String(texto || '').trim();
    if (!texto || st.enviando) return;
    if (st.restantes === 0) return toast(L('Ya usaste las preguntas de hoy. ¡Mañana seguimos!', 'You’ve used today’s questions. See you tomorrow!'));
    callar();
    st.mensajes.push({ rol: 'persona', texto });
    st.enviando = true;
    $('#ch-texto').value = '';
    pintarMensajes();
    const r = await api('POST', '/mensaje', { perfil: perfil().id, conversacion: st.conversacion, modo: st.modo, idioma: EN ? 'en' : 'es', texto }).catch(() => ({ ok: false, body: {} }));
    st.enviando = false;
    if (!r.ok) {
      st.mensajes.pop();
      $('#ch-texto').value = texto;
      if (typeof r.body.restantes === 'number') { st.restantes = r.body.restantes; pintarContador(); }
      pintarMensajes();
      return toast(r.body.mensaje || L('No se pudo enviar. Revisa tu conexión.', 'Could not send. Check your connection.'));
    }
    st.conversacion = r.body.conversacion;
    st.restantes = r.body.restantes;
    st.mensajes.push({ rol: 'cerebrito', texto: r.body.respuesta });
    pintarMensajes();
    pintarContador();
    // Solo se lee sola si la pregunta se hizo hablando; si se escribió, se escucha con 🔊
    if (porVoz && leerEnVoz && hablar) hablar(r.body.respuesta, idiomaVoz());
  }

  // ---------- Micrófono ----------
  function escuchar() {
    if (!Reconocimiento) return;
    if (st.escuchando) { reconocedor?.stop(); return; }
    callar();
    reconocedor = new Reconocimiento();
    reconocedor.lang = idiomaVoz();
    reconocedor.interimResults = true;
    reconocedor.continuous = false;
    let final = '';
    reconocedor.onresult = e => {
      let parcial = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript;
        else parcial += e.results[i][0].transcript;
      }
      const campo = $('#ch-texto');
      if (campo) campo.value = (final + parcial).trim();
    };
    reconocedor.onerror = e => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast(L('Permite el micrófono para hablar con Cerebrito 🎤', 'Allow the microphone to talk with Cerebrito 🎤'));
      else if (e.error === 'no-speech') toast(L('No te escuché. Toca 🎤 y vuelve a intentar.', 'I didn’t hear you. Tap 🎤 and try again.'));
    };
    reconocedor.onend = () => {
      st.escuchando = false;
      marcarMic();
      if (final.trim()) enviar(final, { porVoz: true });
    };
    try { reconocedor.start(); st.escuchando = true; marcarMic(); } catch { st.escuchando = false; }
  }
  function marcarMic() {
    const b = $('#ch-mic');
    if (!b) return;
    b.classList.toggle('escuchando', st.escuchando);
    b.setAttribute('aria-pressed', String(st.escuchando));
    b.textContent = st.escuchando ? '⏹️' : '🎤';
  }

  // ---------- Historial ----------
  async function abrirHistorial() {
    const h = $('#ch-historial');
    if (!h) return;
    if (!h.hidden) { h.hidden = true; return; }
    h.hidden = false;
    h.innerHTML = `<p class="muted">${L('Cargando', 'Loading')}<span class="dots"></span></p>`;
    const r = await api('GET', `/conversaciones?perfil=${perfil().id}`);
    const lista = r.body.conversaciones || [];
    const fecha = f => new Date(`${String(f).replace(' ', 'T')}Z`).toLocaleDateString(EN ? 'en-US' : 'es-DO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    h.innerHTML = lista.length ? `
      <ul class="ch-lista">${lista.map(c => `
        <li><button type="button" class="ch-abrir" data-ch-abrir="${c.id}"><strong>${esc(c.titulo)}</strong>
          <small>${MODOS.find(m => m.id === c.modo)?.icono || ''} ${fecha(c.actualizada)} · ${c.mensajes} ${L('mensajes', 'messages')}</small></button>
          <button type="button" class="ch-borrar" data-ch-borrar="${c.id}" aria-label="${L('Borrar conversación', 'Delete conversation')}">🗑️</button></li>`).join('')}</ul>
      <button type="button" class="btn-soft peligro" data-ch-accion="borrar-todo">🗑️ ${L('Borrar todas las conversaciones de este perfil', 'Delete all of this profile’s conversations')}</button>`
      : `<p class="muted">${L('Todavía no hay conversaciones guardadas.', 'There are no saved conversations yet.')}</p>`;
  }

  async function abrirConversacion(id) {
    const r = await api('GET', `/conversaciones/${id}?perfil=${perfil().id}`);
    if (!r.ok) return toast(L('No se pudo abrir la conversación.', 'Could not open the conversation.'));
    callar();
    st.conversacion = r.body.conversacion.id;
    st.modo = r.body.conversacion.modo;
    st.mensajes = r.body.mensajes.map(m => ({ rol: m.rol, texto: m.texto }));
    pintar();
  }

  function nueva() {
    callar();
    reconocedor?.abort();
    st.conversacion = null;
    st.mensajes = [];
    pintar();
  }

  function descargar() {
    if (!st.mensajes.length) return toast(L('Todavía no hay nada que descargar.', 'There’s nothing to download yet.'));
    const p = perfil();
    const hoy = new Date().toLocaleString(EN ? 'en-US' : 'es-DO');
    const texto = [`${L('Conversación con Cerebrito', 'Conversation with Cerebrito')} — ${hoy}`, `${L('Tema', 'Topic')}: ${MODOS.find(m => m.id === st.modo)?.nombre}`, '',
      ...st.mensajes.map(m => `${m.rol === 'persona' ? p.nombre : 'Cerebrito'}: ${m.texto}`), ''].join('\n');
    const url = URL.createObjectURL(new Blob([texto], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `cerebrito-conversacion-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  // ---------- Eventos ----------
  document.addEventListener('submit', e => {
    if (e.target.id !== 'ch-form') return;
    e.preventDefault();
    enviar($('#ch-texto').value);
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b || !b.closest('#chat')) return;
    const d = b.dataset;
    if (b.id === 'ch-mic') return escuchar();
    if (d.chModo) {
      if (d.chModo === st.modo) return undefined;
      st.modo = d.chModo;
      return nueva();                          // cada tema es una conversación distinta
    }
    if (d.chEjemplo) return enviar(d.chEjemplo);
    if (d.chEscuchar !== undefined && hablar) return hablar(st.mensajes[Number(d.chEscuchar)]?.texto || '', idiomaVoz(), b);
    if (d.chAbrir) return abrirConversacion(Number(d.chAbrir));
    if (d.chBorrar) {
      const r = await api('DELETE', `/conversaciones/${d.chBorrar}?perfil=${perfil().id}`);
      if (r.ok) {
        if (Number(d.chBorrar) === st.conversacion) nueva();
        $('#ch-historial').hidden = true;
        abrirHistorial();
        toast(L('🗑️ Conversación borrada', '🗑️ Conversation deleted'));
      }
      return undefined;
    }
    const accion = d.chAccion;
    if (accion === 'voz') {
      leerEnVoz = !leerEnVoz;
      try { localStorage.setItem(CLAVE_VOZ, leerEnVoz ? 'si' : 'no'); } catch { /* nada */ }
      if (!leerEnVoz) callar();
      b.setAttribute('aria-pressed', String(leerEnVoz));
      b.textContent = `${leerEnVoz ? '🔊' : '🔇'} ${L('Leer en voz alta', 'Read aloud')}`;
    } else if (accion === 'nueva') nueva();
    else if (accion === 'historial') abrirHistorial();
    else if (accion === 'descargar') descargar();
    else if (accion === 'borrar-todo') {
      if (!confirm(L('¿Borrar todas las conversaciones de este perfil? No se puede deshacer.', 'Delete all of this profile’s conversations? This can’t be undone.'))) return undefined;
      const r = await api('DELETE', `/conversaciones?perfil=${perfil().id}`);
      if (r.ok) { nueva(); toast(L('🗑️ Conversaciones borradas', '🗑️ Conversations deleted')); }
    }
    return undefined;
  });

  // Al salir de la página del chat se apaga el micrófono
  window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#/chat')) { reconocedor?.abort(); st.escuchando = false; } });

  return { mostrar };
};
