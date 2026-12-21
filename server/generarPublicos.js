// npm run contenido
// Crea public/js/historias.js, historias-en.js, estudio-datos.js y estudio-en.js a partir de
// server/contenido/ (sin los textos Premium). Ejecútalo cada vez que edites un cuento o una unidad.
import fs from 'node:fs';
import { archivosPublicos } from './contenido.js';

const destino = new URL('../public/js/', import.meta.url);
for (const [nombre, texto] of Object.entries(archivosPublicos())) {
  fs.writeFileSync(new URL(nombre, destino), texto);
  console.log(`✅ public/js/${nombre} (${(texto.length / 1024).toFixed(1)} KB)`);
}
