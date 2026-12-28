// npm run admin-2fa
// Crea la clave secreta para la verificación en dos pasos del panel de administrador.
// Se ejecuta UNA vez en tu computadora. La clave no se guarda en ningún archivo: solo se muestra aquí.
import { nuevoSecreto, uriTotp, codigoTotp, contadorDe } from './totp.js';

const secreto = nuevoSecreto();
const agrupado = secreto.match(/.{1,4}/g).join(' ');

console.log(`
🔐 Verificación en dos pasos del panel de administrador de Cerebrito
====================================================================

1) En tu app de autenticación (2FAS, Google Authenticator…), toca "+" y luego
   "Ingresar clave manualmente" (o "Enter a setup key"):

      Nombre de la cuenta:  Cerebrito admin
      Clave:                ${agrupado}
      Tipo:                 Basado en el tiempo (TOTP), 6 dígitos

   La app debería mostrar ahora mismo el código: ${codigoTotp(secreto, contadorDe())}
   (si muestra otro, revisa que escribiste bien la clave).

2) Guarda la clave en Bitwarden, en la carpeta Cerebrito (por si cambias de teléfono).

3) En Render → tu servicio → Environment, agrega la variable:

      ADMIN_TOTP_SECRETO = ${secreto}

   Guarda los cambios (Render reinicia el servidor solo).

4) Desde ese momento, el panel /admin pide la contraseña Y el código de 6 números.

⚠️  Esta clave es SECRETA: no la compartas con nadie, no la subas a GitHub
    y no la pegues en el chat. Cierra esta ventana cuando termines.

(Para apps que aceptan enlaces: ${uriTotp(secreto)})
`);
