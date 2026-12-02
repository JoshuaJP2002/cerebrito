// Punto de entrada: npm start
import { abrirBaseDeDatos } from './db.js';
import { crearDiccionario } from './diccionario.js';
import { crearGeneradorIA } from './ia.js';
import { crearApp } from './app.js';
import { cargarSemilla } from './semilla.js';

// Lee el archivo .env si existe (Node 22+ lo trae incluido)
try { process.loadEnvFile(); } catch { /* sin .env: se usan los valores por defecto */ }

const PUERTO = Number(process.env.PORT || process.env.PUERTO) || 3000;
const db = abrirBaseDeDatos(process.env.RUTA_BD || 'cerebrito.db');

if (db.contar() === 0) {
  const n = cargarSemilla(db);
  console.log(`🌱 Base de datos creada con ${n} palabras iniciales`);
}

const generar = crearGeneradorIA({
  apiKey: process.env.ANTHROPIC_API_KEY,
  modelo: process.env.MODELO_IA
});

const diccionario = crearDiccionario({
  db,
  generar,
  maxDiarias: Number(process.env.MAX_PALABRAS_NUEVAS_DIA) || 300
});

const app = crearApp({
  db,
  diccionario,
  origenesPermitidos: (process.env.ORIGENES_PERMITIDOS || '').split(',').map(s => s.trim()).filter(Boolean),
  confiarProxy: process.env.CONFIAR_PROXY === 'true'
});

app.listen(PUERTO, () => {
  console.log(`🧠 Cerebrito listo en http://localhost:${PUERTO}  (${db.contar()} palabras guardadas)`);
  console.log(generar
    ? `🤖 IA activada con el modelo ${process.env.MODELO_IA || 'claude-haiku-5-5'}`
    : '⚠️  Sin ANTHROPIC_API_KEY: solo se mostrarán las palabras guardadas.');
});
