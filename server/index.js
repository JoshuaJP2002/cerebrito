// Punto de entrada: npm start
import { abrirBaseDeDatos } from './db.js';
import { crearDiccionario } from './diccionario.js';
import { crearGeneradorIA, PROMPT_SISTEMA_EN } from './ia.js';
import { crearLlamadaChat } from './chat.js';
import { validarEntrada, OPCIONES_EN } from './validacion.js';
import { crearApp } from './app.js';
import { cargarSemilla } from './semilla.js';
import { crearIndice } from './indice.js';
import { crearCorreo } from './correo.js';
import { crearCategorias } from './categorias.js';

// Lee el archivo .env si existe (Node 22+ lo trae incluido)
try { process.loadEnvFile(); } catch { /* sin .env: se usan los valores por defecto */ }

const PUERTO = Number(process.env.PORT || process.env.PUERTO) || 3000;
const URL_BD = process.env.TURSO_DATABASE_URL || 'file:cerebrito.db';
const enLaNube = !URL_BD.startsWith('file:');

let db;
try {
  db = await abrirBaseDeDatos({ url: URL_BD, authToken: process.env.TURSO_AUTH_TOKEN });
  if (await db.contar() === 0) {
    const n = await cargarSemilla(db);
    console.log(`🌱 Base de datos vacía: se cargaron ${n} palabras iniciales`);
  }
} catch (err) {
  console.error('❌ No se pudo conectar a la base de datos:', err.message);
  if (enLaNube) console.error('   Revisa TURSO_DATABASE_URL y TURSO_AUTH_TOKEN.');
  process.exit(1);
}

// Índice en memoria para sugerencias; se recarga cada 5 minutos (incluye lo que agrega el llenador nocturno)
const indice = crearIndice(db);
await indice.recargar();
indice.iniciarRecargaAutomatica();

const generar = crearGeneradorIA({
  apiKey: process.env.ANTHROPIC_API_KEY,
  modelo: process.env.MODELO_IA
});

const diccionario = crearDiccionario({
  db,
  generar,
  indice,
  maxDiarias: Number(process.env.MAX_PALABRAS_NUEVAS_DIA) || 300
});

function dominioDe(url) {
  try {
    const { hostname, protocol } = new URL(url || '');
    return protocol === 'https:' && !hostname.endsWith('.onrender.com') ? hostname : '';
  } catch { return ''; }
}

// ---------- Diccionario de inglés (tablas en_* en la misma base de datos) ----------
const dbEn = await db.idioma('en');
const indiceEn = crearIndice(dbEn);
await indiceEn.recargar();
indiceEn.iniciarRecargaAutomatica();
const generarEn = crearGeneradorIA({ apiKey: process.env.ANTHROPIC_API_KEY, modelo: process.env.MODELO_IA, sistema: PROMPT_SISTEMA_EN, idioma: 'en' });
const diccionarioEn = crearDiccionario({
  db: dbEn,
  generar: generarEn,
  indice: indiceEn,
  maxDiarias: Number(process.env.MAX_PALABRAS_NUEVAS_DIA_EN || process.env.MAX_PALABRAS_NUEVAS_DIA) || 300,
  validar: e => validarEntrada(e, OPCIONES_EN)
});

const app = crearApp({
  db,
  diccionario,
  indice,
  categorias: crearCategorias({ ruta: new URL('../data/palabras-comunes.txt', import.meta.url) }),
  idiomas: {
    en: {
      db: dbEn, diccionario: diccionarioEn, indice: indiceEn,
      categorias: crearCategorias({ ruta: new URL('../data/palabras-ingles.txt', import.meta.url), idioma: 'en' })
    }
  },
  admin: { clave: process.env.ADMIN_CLAVE || '', totp: process.env.ADMIN_TOTP_SECRETO || '', generar, generarEn, validarEn: e => validarEntrada(e, OPCIONES_EN) },
  cuentas: {
    googleClienteId: process.env.GOOGLE_CLIENT_ID || '',
    // En tu computadora todo es Premium para probar, SOLO si lo pides con MODO_LOCAL=true (nunca en Render)
    premiumLocal: process.env.MODO_LOCAL === 'true' && !process.env.RENDER,
    cookieSegura: Boolean(process.env.RENDER),  // en Render la sesión solo viaja por HTTPS
    correo: crearCorreo({
      apiKey: process.env.RESEND_API_KEY || '',
      remitente: process.env.CORREO_REMITENTE || '',
      // Render define RENDER_EXTERNAL_URL solo; en tu computadora se usa localhost
      urlPublica: process.env.URL_PUBLICA || process.env.RENDER_EXTERNAL_URL || `http://localhost:${PUERTO}`
    })
  },
  // Premium con Paddle. El token de cliente y los precios son públicos; la API key y el secreto, NO.
  pagos: {
    config: {
      entorno: process.env.PADDLE_ENTORNO || 'sandbox',              // 'sandbox' para pruebas, 'production' para cobrar de verdad
      tokenCliente: process.env.PADDLE_TOKEN_CLIENTE || '',
      precios: { mensual: process.env.PADDLE_PRECIO_MENSUAL || '', anual: process.env.PADDLE_PRECIO_ANUAL || '' },
      apiKey: process.env.PADDLE_API_KEY || '',
      secretoWebhook: process.env.PADDLE_WEBHOOK_SECRETO || ''
    }
  },
  // Anuncios de Google AdSense (públicos): ADSENSE_CLIENTE = ca-pub-…, ADSENSE_SLOT = número del bloque
  anuncios: { cliente: process.env.ADSENSE_CLIENTE || '', slot: process.env.ADSENSE_SLOT || '' },
  // Hablar con Cerebrito (Premium): usa la misma llave de Anthropic
  chat: {
    llamarIA: crearLlamadaChat({ apiKey: process.env.ANTHROPIC_API_KEY, modelo: process.env.MODELO_CHAT || process.env.MODELO_IA }),
    maxDiaGlobal: Number(process.env.MAX_CHAT_DIA) || 3000
  },
  origenesPermitidos: (process.env.ORIGENES_PERMITIDOS || '').split(',').map(s => s.trim()).filter(Boolean),
  // En Render (que define RENDER=true) siempre hay un proxy delante: así cada visitante tiene su propio límite de intentos
  confiarProxy: process.env.CONFIAR_PROXY === 'true' || Boolean(process.env.RENDER),
  // En Render, la dirección de URL_PUBLICA es la oficial (la de onrender.com redirige a ella)
  dominioPrincipal: process.env.RENDER ? dominioDe(process.env.URL_PUBLICA) : ''
});

const total = await db.contar();
app.listen(PUERTO, () => {
  console.log(`🧠 Cerebrito listo en http://localhost:${PUERTO}  (${total} palabras guardadas)`);
  console.log(enLaNube ? '☁️  Base de datos: Turso (permanente)' : '💾 Base de datos: archivo local cerebrito.db');
  const claveAdmin = process.env.ADMIN_CLAVE || '';
  console.log(claveAdmin.length >= 12
    ? `🛠️  Panel de administrador activo en /admin.html${process.env.ADMIN_TOTP_SECRETO ? ' (con verificación en dos pasos)' : ' (sin verificación en dos pasos: npm run admin-2fa)'}`
    : '🔒 Panel de administrador apagado (define ADMIN_CLAVE con 12 caracteres o más para usarlo)');
  console.log(process.env.GOOGLE_CLIENT_ID
    ? '🔑 Entrar con Google: activado'
    : '🔑 Entrar con Google: apagado (define GOOGLE_CLIENT_ID para activarlo)');
  console.log(process.env.RESEND_API_KEY
    ? '📧 Correos (recuperar contraseña): activados'
    : '📧 Correos: apagados (define RESEND_API_KEY, CORREO_REMITENTE y URL_PUBLICA). En localhost los enlaces salen aquí en la consola.');
  const p = process.env;
  console.log(p.PADDLE_TOKEN_CLIENTE && p.PADDLE_PRECIO_MENSUAL && p.PADDLE_PRECIO_ANUAL && p.PADDLE_WEBHOOK_SECRETO
    ? `⭐ Pagos Premium (Paddle ${p.PADDLE_ENTORNO === 'production' ? 'REAL' : 'de prueba'}): activados${p.PADDLE_API_KEY ? '' : ' — falta PADDLE_API_KEY para el portal de cliente'}`
    : '⭐ Pagos Premium: apagados (define las variables PADDLE_*)');
  console.log(generar
    ? `🤖 IA activada con el modelo ${process.env.MODELO_IA || 'claude-haiku-5-5'}`
    : '⚠️  Sin ANTHROPIC_API_KEY: solo se mostrarán las palabras guardadas.');
});
