// Mensajes de las cuentas en inglés. El servidor escribe sus mensajes en español y, si la página
// está en inglés (encabezado X-Idioma: en), se cambian aquí antes de enviarlos.
// Si un mensaje no está en la lista, se envía en español (mejor eso que nada).

const EXACTOS = new Map([
  ['Petición no permitida.', 'Request not allowed.'],
  ['Demasiados intentos. Espera unos minutos y vuelve a probar.', 'Too many attempts. Wait a few minutes and try again.'],
  ['Demasiados intentos con este correo. Espera unos minutos.', 'Too many attempts with this email. Wait a few minutes.'],
  ['Inicia sesión para continuar.', 'Sign in to continue.'],
  ['No pudimos cancelar tu suscripción Premium. Cancélala en «Gestionar mi suscripción» y vuelve a intentarlo.',
    'We could not cancel your Premium subscription. Cancel it in “Manage my subscription” and try again.'],
  ['No tienes una suscripción.', 'You don’t have a subscription.'],
  ['Esto es parte de Cerebrito Premium.', 'This is part of Cerebrito Premium.'],
  ['Elige un perfil para usar el chat.', 'Choose a profile to use the chat.'],
  ['El chat no está disponible en este momento.', 'The chat is not available right now.'],
  ['Escribe o di algo primero.', 'Type or say something first.'],
  ['Ese mensaje es muy largo. Prueba con algo más corto.', 'That message is too long. Try something shorter.'],
  ['Cerebrito está muy ocupado ahora. Intenta más tarde.', 'Cerebrito is very busy right now. Please try again later.'],
  ['Cerebrito no pudo responder. Intenta otra vez.', 'Cerebrito couldn’t answer. Please try again.'],
  ['No se pudo abrir la página de tu suscripción. Intenta de nuevo.', 'Your subscription page could not open. Please try again.'],
  ['Escribe un correo válido.', 'Enter a valid email.'],
  ['La cuenta debe crearla una persona adulta.', 'The account must be created by an adult.'],
  ['Ese correo ya tiene una cuenta. Inicia sesión o entra con Google.', 'That email already has an account. Sign in or continue with Google.'],
  ['El correo o la contraseña no son correctos.', 'The email or password is not correct.'],
  ['Entrar con Google no está disponible.', 'Signing in with Google is not available.'],
  ['No pudimos confirmar tu cuenta de Google. Intenta de nuevo.', 'We could not confirm your Google account. Please try again.'],
  ['La recuperación por correo todavía no está disponible.', 'Email recovery is not available yet.'],
  ['Si ese correo tiene una cuenta, te enviamos un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.',
    'If that email has an account, we sent you a link to create a new password. Check your spam folder too.'],
  ['El enlace no es válido o ya venció. Pide uno nuevo.', 'The link is not valid or has expired. Ask for a new one.'],
  ['El enlace no es válido o ya venció.', 'The link is not valid or has expired.'],
  ['La contraseña actual no es correcta.', 'Your current password is not correct.'],
  ['La contraseña no es correcta.', 'The password is not correct.'],
  ['Escribe tu correo exactamente para confirmar.', 'Type your email exactly to confirm.'],
  ['Escribe un nombre de 1 a 20 letras o números.', 'Enter a name with 1 to 20 letters or numbers.'],
  ['Elige uno de los avatares.', 'Choose one of the avatars.'],
  ['Hay demasiado avance guardado en este perfil.', 'There is too much progress saved in this profile.'],
  ['Algo salió mal. Intenta de nuevo.', 'Something went wrong. Please try again.'],
  ['Hay muchas personas entrando ahora mismo. Intenta de nuevo en unos segundos.', 'Lots of people are signing in right now. Please try again in a few seconds.'],
  // Contraseñas (seguridad.js)
  ['La contraseña debe tener al menos 10 caracteres.', 'The password must have at least 10 characters.'],
  ['La contraseña es demasiado larga.', 'The password is too long.'],
  ['Esa contraseña es muy fácil de adivinar. Prueba con una frase.', 'That password is too easy to guess. Try a phrase.'],
  ['La contraseña no debe contener tu correo.', 'The password must not contain your email.'],
  ['La contraseña no debe contener tu nombre.', 'The password must not contain your name.']
]);

const CON_NUMEROS = [
  [/^Ya usaste las (\d+) preguntas de hoy\. ¡Mañana seguimos!$/, (_, n) => `You’ve used today’s ${n} questions. See you tomorrow!`],
  [/^Tu cuenta Premium puede tener hasta (\d+) perfiles\.$/, (_, n) => `Your Premium account can have up to ${n} profiles.`],
  [/^La cuenta gratis tiene (\d+) perfil\. Con Premium puedes tener hasta (\d+)\.$/,
    (_, a, b) => `The free account has ${a} profile. With Premium you can have up to ${b}.`],
  [/^No se puede guardar «(.+)»\.$/, (_, c) => `“${c}” cannot be saved.`]
];

export function mensajeEnIngles(texto) {
  if (typeof texto !== 'string') return texto;
  if (EXACTOS.has(texto)) return EXACTOS.get(texto);
  for (const [patron, cambio] of CON_NUMEROS) if (patron.test(texto)) return texto.replace(patron, cambio);
  return texto;
}

/** ¿La página que hizo la petición está en inglés? */
export const pideIngles = req => req.get('x-idioma') === 'en';

/** Middleware: si la página está en inglés, los mensajes de las respuestas salen en inglés. */
export function traducirMensajes(req, res, next) {
  if (!pideIngles(req)) return next();
  const json = res.json.bind(res);
  res.json = body => json(body && typeof body === 'object' && 'mensaje' in body ? { ...body, mensaje: mensajeEnIngles(body.mensaje) } : body);
  next();
}
