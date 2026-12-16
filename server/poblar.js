// Uso: npm run poblar                    → genera hasta 50 palabras
//      npm run poblar -- --limite 200    → genera hasta 200
//      npm run poblar -- --ver           → solo muestra cuántas faltan, sin gastar nada
//      npm run poblar -- --reintentar    → vuelve a intentar las que se marcaron como "no existe"
//      npm run poblar -- --limite 1000 --concurrencia 4  → 1000 palabras, 4 a la vez
//      npm run poblar -- --idioma en --limite 100         → diccionario de INGLÉS (data/palabras-ingles.txt)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirBaseDeDatos } from './db.js';
import { crearDiccionario } from './diccionario.js';
import { crearGeneradorIA, PROMPT_SISTEMA_EN } from './ia.js';
import { validarEntrada, OPCIONES_EN } from './validacion.js';
import { leerListaDePalabras, poblar } from './poblador.js';
import { normalizar } from './utils.js';

try { process.loadEnvFile(); } catch { /* sin .env (ej. GitHub Actions usa secretos) */ }

const args = process.argv.slice(2);
const valor = nombre => { const i = args.indexOf(nombre); return i >= 0 ? args[i + 1] : undefined; };

// El límite se valida como número para que nadie pueda inyectar otra cosa
const limite = Math.min(1000, Math.max(1, parseInt(valor('--limite') ?? process.env.POBLAR_LIMITE ?? '50', 10) || 50));
const soloVer = args.includes('--ver');
const reintentar = args.includes('--reintentar');
const concurrencia = Math.min(6, Math.max(1, parseInt(valor('--concurrencia') ?? process.env.POBLAR_CONCURRENCIA ?? '1', 10) || 1));
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const idioma = (valor('--idioma') ?? process.env.POBLAR_IDIOMA ?? 'es') === 'en' ? 'en' : 'es';
const ingles = idioma === 'en';
const archivo = path.resolve(RAIZ, valor('--archivo') ?? (ingles ? 'data/palabras-ingles.txt' : 'data/palabras-comunes.txt'));

const principal = await abrirBaseDeDatos({
  url: process.env.TURSO_DATABASE_URL || 'file:cerebrito.db',
  authToken: process.env.TURSO_AUTH_TOKEN
});
const db = await principal.idioma(idioma);
if (ingles) console.log('🇺🇸 Diccionario de INGLÉS');
const palabras = leerListaDePalabras(archivo);
console.log(`🗄️  Base de datos: ${process.env.TURSO_DATABASE_URL ? 'Turso' : 'archivo local'} · ${await db.contar()} palabras guardadas`);

if (soloVer) {
  const conocidas = await db.clavesConocidas();
  const faltan = palabras.filter(p => !conocidas.has(normalizar(p)));
  console.log(`📋 ${palabras.length} palabras en la lista · faltan ${faltan.length}`);
  console.log(`   Próximas: ${faltan.slice(0, 15).join(', ')}${faltan.length > 15 ? '…' : ''}`);
  principal.cerrar();
  process.exit(0);
}

const generar = crearGeneradorIA({
  apiKey: process.env.ANTHROPIC_API_KEY,
  modelo: process.env.MODELO_IA,
  ...(ingles ? { sistema: PROMPT_SISTEMA_EN, idioma: 'en' } : {})
});
if (!generar) {
  console.error('❌ Falta ANTHROPIC_API_KEY.');
  process.exit(1);
}

// --reintentar: vuelve a intentar las palabras de la lista que antes se marcaron como "no existe"
if (reintentar) {
  const quitadas = await db.borrarNoEncontradas(palabras.map(normalizar));
  console.log(`🔄 Se volverán a intentar ${quitadas} palabras que antes se marcaron como "no existe"`);
}

const diccionario = crearDiccionario({
  db, generar, maxDiarias: limite,
  ...(ingles ? { validar: e => validarEntrada(e, OPCIONES_EN) } : {})
});
const r = await poblar({ db, diccionario, palabras, limite, concurrencia });
console.log(`🗄️  Ahora hay ${await db.contar()} palabras en la base de datos.`);
principal.cerrar();

// Código de salida 1 si no salió nada bien, para que GitHub Actions lo marque en rojo
process.exit(r.detenido || (r.errores > 0 && r.nuevas === 0) ? 1 : 0);
