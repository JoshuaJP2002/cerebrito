// Copia las palabras de tu base local (cerebrito.db) a Turso.
// Uso: npm run migrar
// No borra nada: las palabras que ya existen en Turso se dejan como están.
import { abrirBaseDeDatos } from './db.js';

try { process.loadEnvFile(); } catch { /* sin .env */ }

const origenUrl = process.argv[2] || 'file:cerebrito.db';
const destinoUrl = process.env.TURSO_DATABASE_URL;

if (!destinoUrl || destinoUrl.startsWith('file:')) {
  console.error('❌ Falta TURSO_DATABASE_URL en tu .env (debe empezar con libsql://).');
  process.exit(1);
}
if (origenUrl === destinoUrl) {
  console.error('❌ El origen y el destino son la misma base de datos.');
  process.exit(1);
}

const origen = await abrirBaseDeDatos({ url: origenUrl });
const destino = await abrirBaseDeDatos({ url: destinoUrl, authToken: process.env.TURSO_AUTH_TOKEN });

const antes = await destino.contar();
const { palabras, alias } = await origen.exportar();
console.log(`📦 ${palabras.length} palabras y ${alias.length} alias encontrados en ${origenUrl}`);

// Se envían en grupos para no mandar una petición gigante
const TAMANO = 100;
for (let i = 0; i < palabras.length; i += TAMANO) {
  await destino.guardarVarias(palabras.slice(i, i + TAMANO));
  console.log(`   ↳ ${Math.min(i + TAMANO, palabras.length)}/${palabras.length}`);
}
await destino.guardarAlias(alias);

const despues = await destino.contar();
console.log(`✅ Listo. Turso pasó de ${antes} a ${despues} palabras.`);
origen.cerrar();
destino.cerrar();
