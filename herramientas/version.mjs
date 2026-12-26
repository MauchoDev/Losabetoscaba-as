/* Pone en index.html una marca que cambia cuando cambia hero.css o hero.js, para que
   el navegador no mezcle la página nueva con el diseño antiguo que tenga guardado.
   Uso, antes de subir cambios: node herramientas/version.mjs */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const base = new URL('../', import.meta.url);
const leer = (f) => readFileSync(new URL(f, base), 'utf8');
let pagina = leer('index.html');
for (const f of ['hero.css', 'hero.js']) {
  const marca = createHash('sha256').update(leer(f).replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);
  const antes = new RegExp(`"${f.replace('.', '\\.')}(\\?v=\\w+)?"`, 'g');
  if ((pagina.match(antes) || []).length !== 1) throw new Error(`index.html debe cargar ${f} una sola vez`);
  pagina = pagina.replace(antes, `"${f}?v=${marca}"`);
  console.log(`${f}?v=${marca}`);
}
writeFileSync(new URL('index.html', base), pagina);
