/* =========================================================
   Cerebrito — Premium (precios y pago con Paddle)
   Ruta: #/premium
   - Muestra los planes, lo que incluye Premium y el pago (checkout de Paddle).
   - El pago lo procesa Paddle; el servidor se entera por webhook y activa Premium.
   - Aquí NUNCA se marca a nadie como Premium: después del pago solo se pregunta al servidor.
   ========================================================= */
window.CerebritoPremium = function crearPremium({ $, esc, toast, confeti = () => {}, pedirSesion = () => {} }) {
  const EN = window.Idioma?.en ?? false;
  const L = window.L || ((es, en) => (EN ? en : es));
  const PADDLE_JS = 'https://cdn.paddle.com/paddle/v2/paddle.js';

  // Precios en dólares (los mismos que se crean en Paddle)
  const PLANES = {
    mensual: { precio: 1.99, nombre: L('Mensual', 'Monthly'), periodo: L('al mes', 'per month') },
    anual: { precio: 20.99, nombre: L('Anual', 'Yearly'), periodo: L('al año', 'per year') }
  };
  const ahorro = Math.round((1 - PLANES.anual.precio / (PLANES.mensual.precio * 12)) * 100);
  const porMes = (PLANES.anual.precio / 12).toFixed(2);
  const dinero = n => `US$${n.toFixed(2)}`;
  const fecha = sql => {
    const d = new Date(`${String(sql).replace(' ', 'T')}Z`);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(EN ? 'en-US' : 'es-DO', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  let config = null;          // { disponible, entorno, token, precios }
  let paddleListo = null;     // promesa: Paddle.js cargado e iniciado
  let esperando = false;      // después de pagar, mientras se confirma

  const contenedor = () => $('#premium');
  const sesion = () => window.CerebritoSesion;

  async function cargarConfig() {
    if (config) return config;
    try {
      const r = await fetch('/api/pagos/config', { credentials: 'same-origin' });
      config = r.ok ? await r.json() : { disponible: false };
    } catch { config = { disponible: false }; }
    return config;
  }

  function cargarPaddle() {
    if (paddleListo) return paddleListo;
    paddleListo = new Promise((resolver, rechazar) => {
      const s = document.createElement('script');
      s.src = PADDLE_JS;
      s.async = true;
      s.onload = () => {
        try {
          if (config.entorno === 'sandbox') window.Paddle.Environment.set('sandbox');
          window.Paddle.Initialize({ token: config.token, eventCallback: alEventoPaddle });
          resolver(window.Paddle);
        } catch (err) { rechazar(err); }
      };
      s.onerror = () => rechazar(new Error('No se pudo cargar Paddle.js'));
      document.head.appendChild(s);
    }).catch(err => { paddleListo = null; throw err; });
    return paddleListo;
  }

  function alEventoPaddle(e) {
    if (e?.name === 'checkout.completed') {
      setTimeout(() => { try { window.Paddle.Checkout.close(); } catch { /* ya cerrado */ } }, 1500);
      confirmarPago();
    }
  }

  // ---------- Después de pagar: esperar a que el servidor reciba el aviso de Paddle ----------
  async function confirmarPago() {
    if (esperando) return;
    esperando = true;
    pintarEsperando();
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, i < 5 ? 1500 : 3000));
      try {
        const r = await fetch('/api/cuentas/yo', { credentials: 'same-origin', headers: EN ? { 'X-Idioma': 'en' } : {} });
        const yo = await r.json();
        if (yo?.usuario?.premium) { esperando = false; return pintarBienvenida(); }
      } catch { /* se vuelve a intentar */ }
    }
    esperando = false;
    pintarDemora();
  }

  async function pagar(plan) {
    const u = sesion()?.usuario;
    if (!u) return pedirSesion('premium', '#/premium');
    if (!config?.disponible || !config.precios?.[plan]) return toast(L('Los pagos todavía no están disponibles. Vuelve pronto.', 'Payments are not available yet. Come back soon.'));
    const boton = contenedor().querySelector(`[data-pr-plan="${plan}"]`);
    if (boton) { boton.disabled = true; boton.dataset.texto = boton.textContent; boton.textContent = L('Abriendo…', 'Opening…'); }
    try {
      const Paddle = await cargarPaddle();
      Paddle.Checkout.open({
        items: [{ priceId: config.precios[plan], quantity: 1 }],
        customer: { email: u.email },
        customData: { usuario_id: String(u.id) },
        settings: {
          displayMode: 'overlay',
          locale: EN ? 'en' : 'es',
          theme: document.documentElement.dataset.tema === 'noche' ? 'dark' : 'light',
          allowLogout: false
        }
      });
    } catch {
      toast(L('No se pudo abrir el pago. Revisa tu conexión e intenta de nuevo.', 'The payment could not open. Check your connection and try again.'));
    } finally {
      if (boton) { boton.disabled = false; boton.textContent = boton.dataset.texto; }
    }
  }

  async function abrirPortal(boton) {
    if (boton) boton.disabled = true;
    try {
      const r = await fetch('/api/pagos/portal', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'X-Cerebrito': '1', ...(EN ? { 'X-Idioma': 'en' } : {}) }
      });
      const body = await r.json().catch(() => ({}));
      if (r.ok && /^https:\/\//.test(body.url || '')) { window.location.href = body.url; return; }
      toast(body.mensaje || L('No se pudo abrir tu suscripción. Intenta de nuevo.', 'Your subscription could not open. Please try again.'));
    } catch {
      toast(L('No se pudo abrir tu suscripción. Intenta de nuevo.', 'Your subscription could not open. Please try again.'));
    } finally { if (boton) boton.disabled = false; }
  }

  // ---------- Pantallas ----------
  const BENEFICIOS = () => [
    ['📖', L('Todos los cuentos', 'Every story'), L('Los cuentos gratis y todos los Premium, con preguntas al final.', 'The free stories plus all the Premium ones, with questions at the end.')],
    ['🎮', L('Todos los juegos y niveles', 'Every game and level'), L('Ordena las letras, banderas, capitales, dictado, el Traductor veloz y todos los niveles.', 'Unscramble, flags, capitals, dictation, Speedy translator and every level.')],
    ['📚', L('Todo Estudio', 'All of Study'), L('Todas las unidades de cada libro, no solo las primeras.', 'Every unit of every book, not just the first ones.')],
    ['🎤', L('Habla con Cerebrito', 'Talk with Cerebrito'), L('Pregúntale en voz alta sobre tareas, curiosidades y cuentos, y practica inglés conversando (25 preguntas al día por perfil).', 'Ask out loud about homework, curious facts and stories, and practice Spanish by talking (25 questions a day per profile).')],
    ['💖', L('Favoritos', 'Favorites'), L('Guarda tus palabras favoritas y tenlas en todos tus dispositivos.', 'Save your favorite words and have them on all your devices.')],
    ['👨‍👩‍👧', L('Hasta 3 perfiles', 'Up to 3 profiles'), L('Un perfil para cada niño, cada uno con su propio avance.', 'One profile for each child, each with their own progress.')],
    ['🚫', L('Sin anuncios', 'No ads'), L('Cerebrito Premium nunca muestra anuncios.', 'Cerebrito Premium never shows ads.')]
  ];

  function tarjetaPlan(id, destacado) {
    const p = PLANES[id];
    return `
      <div class="pr-plan${destacado ? ' destacado' : ''}">
        ${destacado ? `<span class="pr-insignia">${L(`Ahorras ${ahorro}%`, `Save ${ahorro}%`)}</span>` : ''}
        <h3>${p.nombre}</h3>
        <p class="pr-precio"><strong>${dinero(p.precio)}</strong> <span>${p.periodo}</span></p>
        <p class="pr-detalle">${id === 'anual'
          ? L(`Como pagar US$${porMes} al mes`, `Like paying US$${porMes} a month`)
          : L('Cancela cuando quieras', 'Cancel anytime')}</p>
        <button type="button" class="${destacado ? 'btn-primary' : 'btn-soft'} pr-boton" data-pr-plan="${id}">${L(`Elegir ${p.nombre.toLowerCase()}`, `Choose ${p.nombre.toLowerCase()}`)}</button>
      </div>`;
  }

  function bloqueSuscripcion(u) {
    const s = u.suscripcion;
    let detalle = '';
    if (s?.estado === 'past_due') detalle = L('⚠️ No pudimos cobrar la última renovación. Revisa tu forma de pago para no perder Premium.', '⚠️ We couldn’t charge your last renewal. Check your payment method so you don’t lose Premium.');
    else if (s?.cancelaEl) detalle = L(`Cancelaste la renovación. Tu Premium sigue hasta el ${fecha(s.cancelaEl)}.`, `You canceled the renewal. Your Premium lasts until ${fecha(s.cancelaEl)}.`);
    else if (s?.hasta) detalle = L(`Plan ${s.plan === 'anual' ? 'anual' : 'mensual'} · se renueva el ${fecha(s.hasta)}.`, `${s.plan === 'anual' ? 'Yearly' : 'Monthly'} plan · renews on ${fecha(s.hasta)}.`);
    else if (u.premiumHasta) detalle = L(`Tu Premium sigue hasta el ${fecha(u.premiumHasta)}.`, `Your Premium lasts until ${fecha(u.premiumHasta)}.`);
    return `
      <div class="pr-ya">
        <h2>${L('¡Ya eres Premium! ⭐', 'You’re already Premium! ⭐')}</h2>
        ${detalle ? `<p>${esc(detalle)}</p>` : ''}
        ${s?.gestionable ? `<button type="button" class="btn-soft" data-pr-accion="portal">⚙️ ${L('Gestionar mi suscripción', 'Manage my subscription')}</button>
          <p class="pr-letra">${L('Cambia de plan o de tarjeta, mira tus facturas o cancela.', 'Change plan or card, see your invoices or cancel.')}</p>` : ''}
      </div>`;
  }

  async function mostrar() {
    document.title = L('Cerebrito Premium', 'Cerebrito Premium');
    if (esperando) return pintarEsperando();
    await cargarConfig();
    const u = sesion()?.usuario;
    const yaPremium = Boolean(u?.premium);
    const mascota = window.Mascota ? window.Mascota.svg('feliz', { tamano: 104 }) : '🧠';
    contenedor().innerHTML = `
      <div class="pr">
        <header class="pr-cabeza">
          <div class="pr-mascota" aria-hidden="true">${mascota}</div>
          <span class="jg-etiqueta premium">⭐ Premium</span>
          <h1>Cerebrito Premium</h1>
          <p class="pr-lema">${L('Desbloquea todos los cuentos, juegos y libros de estudio, guarda favoritos y crea un perfil para cada niño.',
            'Unlock every story, game and study book, save favorites and create a profile for each child.')}</p>
        </header>

        ${yaPremium ? bloqueSuscripcion(u) : `
        <div class="pr-planes">
          ${tarjetaPlan('mensual', false)}
          ${tarjetaPlan('anual', true)}
        </div>
        ${config?.disponible ? '' : `<p class="pr-aviso">${L('🛠️ Los pagos se están preparando y estarán disponibles muy pronto.', '🛠️ Payments are being set up and will be available very soon.')}</p>`}
        ${u ? '' : `<p class="pr-aviso">${L('Para suscribirte, primero inicia sesión o crea una cuenta (la cuenta la crea un adulto).', 'To subscribe, first sign in or create an account (an adult creates the account).')}</p>`}`}

        <h2 class="pr-titulo">${L('Qué incluye Premium', 'What Premium includes')}</h2>
        <ul class="pr-beneficios">
          ${BENEFICIOS().map(([e, t, d]) => `<li><span class="pr-emoji" aria-hidden="true">${e}</span><div><strong>${t}</strong><p>${d}</p></div></li>`).join('')}
        </ul>

        <div class="pr-gratis">
          <h2>${L('Siempre gratis 💚', 'Always free 💚')}</h2>
          <p>${L('El diccionario con definiciones para niños y adultos, las traducciones, Explorar por temas y los países del mundo. Además, una parte de los cuentos, juegos y Estudio.',
            'The dictionary with definitions for kids and adults, translations, Explore by topic and the countries of the world. Plus some of the stories, games and Study.')}</p>
        </div>

        <div class="pr-letra-chica">
          <p>${L('Precios en dólares estadounidenses. Según tu país, puede sumarse el impuesto que corresponda, y lo verás antes de pagar. La suscripción se renueva sola al final de cada periodo hasta que la canceles; puedes cancelarla cuando quieras desde <strong>Mi cuenta → Gestionar mi suscripción</strong> y seguirás teniendo Premium hasta el final del periodo pagado.',
            'Prices in US dollars. Depending on your country, applicable tax may be added, and you’ll see it before paying. The subscription renews automatically at the end of each period until you cancel it; you can cancel anytime from <strong>My account → Manage my subscription</strong> and keep Premium until the end of the paid period.')}</p>
          <p>${L('Los pagos los procesa de forma segura <strong>Paddle.com</strong>, nuestro revendedor autorizado y comerciante registrado. Cerebrito nunca ve ni guarda los datos de tu tarjeta.',
            'Payments are securely processed by <strong>Paddle.com</strong>, our authorized reseller and merchant of record. Cerebrito never sees or stores your card details.')}</p>
          <p><a href="${L('/terminos', '/terms')}">${L('Términos y condiciones', 'Terms and conditions')}</a> · <a href="${L('/reembolsos', '/refunds')}">${L('Política de reembolsos (14 días)', 'Refund policy (14 days)')}</a> · <a href="${L('/privacidad', '/privacy')}">${L('Privacidad', 'Privacy')}</a></p>
          <p class="pr-ninos">${L('¿Eres niño o niña? Pídele a un adulto que te ayude. 💜', 'Are you a kid? Ask an adult to help you. 💜')}</p>
        </div>
      </div>`;
  }

  function pintarEsperando() {
    contenedor().innerHTML = `
      <div class="pr pr-centro">
        <div class="pr-mascota" aria-hidden="true">${window.Mascota ? window.Mascota.svg('pensando', { tamano: 104 }) : '🧠'}</div>
        <h1>${L('¡Gracias! Activando tu Premium…', 'Thank you! Activating your Premium…')}</h1>
        <p role="status">${L('Estamos confirmando el pago. Esto tarda solo unos segundos; no cierres esta página.', 'We’re confirming the payment. This only takes a few seconds; don’t close this page.')}</p>
        <div class="pr-cargando" aria-hidden="true"></div>
      </div>`;
  }

  function pintarBienvenida() {
    confeti();
    contenedor().innerHTML = `
      <div class="pr pr-centro">
        <div class="pr-mascota" aria-hidden="true">${window.Mascota ? window.Mascota.svg('feliz', { tamano: 120 }) : '🧠'}</div>
        <h1>${L('¡Bienvenido a Cerebrito Premium! ⭐', 'Welcome to Cerebrito Premium! ⭐')}</h1>
        <p>${L('Ya tienes todos los cuentos, juegos y libros de estudio, favoritos y hasta 3 perfiles.', 'You now have every story, game and study book, favorites and up to 3 profiles.')}</p>
        <a class="btn-primary" href="#/cuenta" data-pr-accion="recargar">${L('👨‍👩‍👧 Crear perfiles', '👨‍👩‍👧 Create profiles')}</a>
        <a class="btn-soft" href="#/" data-pr-accion="recargar">${L('🏠 Ir al inicio', '🏠 Go home')}</a>
      </div>`;
  }

  function pintarDemora() {
    contenedor().innerHTML = `
      <div class="pr pr-centro">
        <div class="pr-mascota" aria-hidden="true">${window.Mascota ? window.Mascota.svg('pensando', { tamano: 104 }) : '🧠'}</div>
        <h1>${L('Tu pago se recibió 💜', 'Your payment was received 💜')}</h1>
        <p>${L('Premium está tardando un poquito en activarse. Recarga la página en unos minutos. Si no se activa, escríbenos a cerebrito.app@gmail.com.',
          'Premium is taking a little longer to activate. Reload the page in a few minutes. If it doesn’t activate, write to us at cerebrito.app@gmail.com.')}</p>
        <a class="btn-primary" href="#/premium" data-pr-accion="recargar">${L('🔄 Recargar', '🔄 Reload')}</a>
      </div>`;
  }

  // ---------- Clics ----------
  document.addEventListener('click', e => {
    const plan = e.target.closest('[data-pr-plan]');
    if (plan && contenedor()?.contains(plan)) return pagar(plan.dataset.prPlan);
    const accion = e.target.closest('[data-pr-accion]');
    if (!accion) return;
    if (accion.dataset.prAccion === 'portal') { e.preventDefault(); abrirPortal(accion); }
    else if (accion.dataset.prAccion === 'recargar') {
      // Se recarga la página para que toda la app vea el Premium nuevo
      e.preventDefault();
      location.hash = accion.getAttribute('href');
      location.reload();
    }
  });

  return { mostrar, abrirPortal };
};
