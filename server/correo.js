// Envío de correos (recuperar contraseña y confirmar el correo) con Resend: https://resend.com
// Sin librerías: se usa fetch contra su API.
// Variables: RESEND_API_KEY (secreta), CORREO_REMITENTE («Cerebrito <hola@tudominio.com>»), URL_PUBLICA.
// Sin RESEND_API_KEY no se envía nada. Solo en tu computadora (URL_PUBLICA con localhost)
// el enlace se muestra en la consola del servidor para poder probar.

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function crearCorreo({ apiKey = '', remitente = '', urlPublica = '', fetchFn = globalThis.fetch } = {}) {
  const local = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(urlPublica);
  const configurado = Boolean(apiKey && remitente && urlPublica);

  async function enviar({ para, asunto, titulo, parrafos, boton, enlace, idioma = 'es' }) {
    const en = idioma === 'en';
    if (!configurado) {
      if (local) console.log(`📧 [correo de prueba para ${para}] ${asunto}\n   ${enlace}`);
      return local;
    }
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#3E3A56">
        <h1 style="font-size:22px">🧠 ${esc(titulo)}</h1>
        ${parrafos.map(p => `<p style="font-size:16px;line-height:1.5">${esc(p)}</p>`).join('')}
        <p style="text-align:center;margin:28px 0">
          <a href="${esc(enlace)}" style="background:#A88DF0;color:#fff;padding:14px 24px;border-radius:999px;text-decoration:none;font-weight:bold">${esc(boton)}</a>
        </p>
        <p style="font-size:13px;color:#6B6684">${en ? 'If the button does not work, copy this link into your browser:' : 'Si el botón no funciona, copia este enlace en tu navegador:'}<br>${esc(enlace)}</p>
        <p style="font-size:13px;color:#6B6684">${en ? 'If you did not ask for this, you can ignore this email: your account is still safe.' : 'Si no pediste esto, puedes ignorar este correo: tu cuenta sigue segura.'}</p>
      </div>`;
    const texto = `${titulo}\n\n${parrafos.join('\n\n')}\n\n${boton}: ${enlace}\n\n${en ? 'If you did not ask for this, ignore this email.' : 'Si no pediste esto, ignora este correo.'}`;
    try {
      const res = await fetchFn('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: remitente, to: [para], subject: asunto, html, text: texto }),
        signal: AbortSignal.timeout(10_000)
      });
      if (!res.ok) console.warn('[CORREO] Resend respondió', res.status);
      return res.ok;
    } catch (err) {
      console.warn('[CORREO] No se pudo enviar:', err.message);
      return false;
    }
  }

  const url = ruta => `${urlPublica.replace(/\/$/, '')}/#/${ruta}`;

  return {
    disponible: configurado || local,
    recuperar: (para, token, idioma = 'es') => enviar(idioma === 'en' ? {
      para, idioma,
      asunto: 'Reset your Cerebrito password',
      titulo: 'Reset your password',
      parrafos: ['Someone (probably you) asked to change the password of your Cerebrito account.', 'The link works only once and expires in 30 minutes.'],
      boton: 'Create a new password',
      enlace: url(`restablecer/${token}`)
    } : {
      para,
      asunto: 'Restablece tu contraseña de Cerebrito',
      titulo: 'Restablece tu contraseña',
      parrafos: ['Alguien (seguramente tú) pidió cambiar la contraseña de tu cuenta de Cerebrito.', 'El enlace funciona una sola vez y vence en 30 minutos.'],
      boton: 'Crear una contraseña nueva',
      enlace: url(`restablecer/${token}`)
    }),
    verificar: (para, token, idioma = 'es') => enviar(idioma === 'en' ? {
      para, idioma,
      asunto: 'Confirm your email on Cerebrito',
      titulo: 'Welcome to Cerebrito!',
      parrafos: ['Confirm that this email is yours to protect your account and to recover it if you forget your password.', 'The link expires in 7 days.'],
      boton: 'Confirm my email',
      enlace: url(`verificar/${token}`)
    } : {
      para,
      asunto: 'Confirma tu correo en Cerebrito',
      titulo: '¡Bienvenido a Cerebrito!',
      parrafos: ['Confirma que este correo es tuyo para proteger tu cuenta y poder recuperarla si olvidas la contraseña.', 'El enlace vence en 7 días.'],
      boton: 'Confirmar mi correo',
      enlace: url(`verificar/${token}`)
    })
  };
}
