// Uso: npm run poblar                    → genera hasta 50 palabras
//      npm run poblar -- --limite 200    → genera hasta 200
//      npm run poblar -- --ver           → solo muestra cuántas faltan, sin gastar nada
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirBaseDeDatos } from './db.js';
import { crearDiccionario } from './diccionario.js';
import { crearGeneradorIA } from './ia.js';
import { leerListaDePalabras, poblar } from './poblador.js';
import { normalizar } from './utils.js';

try { process.loadEnvFile(); } catch { /* sin .env (ej. GitHub Actions usa secretos) */ }

const args = process.argv.slice(2);
const valor = nombre => { const i = args.indexOf(nombre); return i >= 0 ? args[i + 1] : undefined; };

// El límite se valida como número para que nadie pueda inyectar otra cosa
const limite = Math.min(1000, Math.max(1, parseInt(valor('--limite') ?? process.env.POBLAR_LIMITE ?? '50', 10) || 50));
const soloVer = args.includes('--ver');
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const archivo = path.resolve(RAIZ, valor('--archivo') ?? 'data/palabras-comunes.txt');

const db = await abrirBaseDeDatos({
  url: process.env.TURSO_DATABASE_URL || 'file:cerebrito.db',
  authToken: process.env.TURSO_AUTH_TOKEN
});
const palabras = leerListaDePalabras(archivo);
console.log(`🗄️  Base de datos: ${process.env.TURSO_DATABASE_URL ? 'Turso' : 'archivo local'} · ${await db.contar()} palabras guardadas`);

if (soloVer) {
  const conocidas = await db.clavesConocidas();
  const faltan = palabras.filter(p => !conocidas.has(normalizar(p)));
  console.log(`📋 ${palabras.length} palabras en la lista · faltan ${faltan.length}`);
  console.log(`   Próximas: ${faltan.slice(0, 15).join(', ')}${faltan.length > 15 ? '…' : ''}`);
  db.cerrar();
  process.exit(0);
}

const generar = crearGeneradorIA({ apiKey: process.env.ANTHROPIC_API_KEY, modelo: process.env.MODELO_IA });
if (!generar) {
  console.error('❌ Falta ANTHROPIC_API_KEY.');
  process.exit(1);
}

const diccionario = crearDiccionario({ db, generar, maxDiarias: limite });
const r = await poblar({ db, diccionario, palabras, limite });
console.log(`🗄️  Ahora hay ${await db.contar()} palabras en la base de datos.`);
db.cerrar();

// Código de salida 1 si no salió nada bien, para que GitHub Actions lo marque en rojo
process.exit(r.detenido || (r.errores > 0 && r.nuevas === 0) ? 1 : 0);
