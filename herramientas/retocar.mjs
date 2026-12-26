/* Retoque de las fotos de la cabaña. Uso, desde la carpeta del portafolio:
     node cabanas-los-abetos/herramientas/retocar.mjs [carpeta-de-prueba]
   Cada foto: encuadre 3:2, blancos, sombras más abiertas y menos azul de ventana.
   Solo luz, color y encuadre: no agrega ni cambia muebles, espacios ni vistas.
   "caja" está medida sobre la foto reducida a 960 px de ancho: [x, y, ancho]. */
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(base + '/')('sharp');
const origen = base + '/originales/cabanas/', destino = process.argv[2] || base + '/hero-v2/assets/cabana';
mkdirSync(destino, { recursive: true });

const FOTOS = {
  sala:       { de: 'dji_export_20261216_234123_1797460883674_editor.jpg', caja: [100, 0, 810], sombras: .30, blancos: [1.00, 1.00, .985], azul: .35 },
  estar:      { de: 'dji_export_20261216_234114_1797460874764_editor.jpg', caja: [130, 0, 810], sombras: .34, blancos: [.985, 1.00, 1.00], azul: .45 },
  cocina:     { de: 'dji_export_20261216_234103_1797460863371_editor.jpg', caja: [10, 33, 760], sombras: .34, blancos: [.985, 1.00, 1.01], azul: .30 },
  dormitorio: { de: 'dji_export_20261216_234203_1797460923238_editor.jpg', caja: [130, 0, 810], sombras: .34, blancos: [.985, 1.00, 1.01], azul: .75, verde: .85 },
  camas:      { de: 'dji_export_20261216_234211_1797460931168_editor.jpg', caja: [130, 0, 810], sombras: .46, blancos: [.985, 1.01, 1.00], azul: .75, verde: .85 },
  bano:       { de: 'dji_export_20261216_234151_1797460911394_editor.jpg', caja: [100, 0, 410], sombras: .32, blancos: [1.03, 1.00, .965], azul: .35 },
  terraza:    { de: '../cabana-exterior.jpg', caja: [210, 289, 564], sombras: .12, blancos: [1.00, 1.00, 1.00], azul: .20, color: .86 },
  exterior:   { de: '../cabana-exterior.jpg', caja: [0, 43, 960], sombras: .12, blancos: [1.00, 1.00, 1.00], azul: .26, color: .86 },
};

const MAXIMO = 1800;
for (const [nombre, f] of Object.entries(FOTOS)) {
  const m = await sharp(origen + f.de).metadata(), k = m.width / 960, [x, y, w] = f.caja;
  const ANCHO = Math.min(MAXIMO, Math.round(w * k)), ALTO = Math.round(ANCHO / 1.5);
  const { data, info } = await sharp(origen + f.de)
    .extract({ left: Math.round(x * k), top: Math.round(y * k), width: Math.round(w * k), height: Math.min(Math.round(w * k / 1.5), m.height - Math.round(y * k)) })
    .resize(ANCHO, ALTO).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // luminosidad borrosa: abre las sombras por zonas, sin aplanar el detalle
  const zona = await sharp(data, { raw: info }).greyscale().blur(38).raw().toBuffer({ resolveWithObject: true });
  const zc = zona.info.channels;
  for (let i = 0, p = 0; i < data.length; i += 3, p++) {
    const z = zona.data[p * zc] / 255;
    const sube = 1 + f.sombras * 2.1 * Math.pow(1 - z, 2.2);
    let r = data[i] / 255 * f.blancos[0], g = data[i + 1] / 255 * f.blancos[1], b = data[i + 2] / 255 * f.blancos[2];
    r *= sube; g *= sube; b *= sube;
    const mx = Math.max(r, g, b);                       // las luces se recogen, no se queman
    if (mx > .8) { const n = .8 + .2 * (1 - Math.exp(-(mx - .8) / .2)), q = n / mx; r *= q; g *= q; b *= q; }
    const l = .2126 * r + .7152 * g + .0722 * b, dom = b - Math.max(r, l * .98);
    if (dom > 0) {                                      // azul que entra por la ventana
      const t = f.azul * Math.min(1, dom / .06);
      r += (l - r) * t; g += (l - g) * t; b += (l - b) * t;
    }
    if (f.color) { const n = .2126 * r + .7152 * g + .0722 * b; r = n + (r - n) * f.color; g = n + (g - n) * f.color; b = n + (b - n) * f.color; }
    const vd = f.verde ? Math.min(g, b * 1.12) - r : 0;    // reflejo verdoso de las cortinas
    if (vd > 0) { const t = f.verde * Math.min(1, vd / .05), n = .2126 * r + .7152 * g + .0722 * b; r += (n - r) * t; g += (n - g) * t; b += (n - b) * t; }
    data[i] = Math.min(255, Math.max(0, r * 255)); data[i + 1] = Math.min(255, Math.max(0, g * 255)); data[i + 2] = Math.min(255, Math.max(0, b * 255));
  }
  await sharp(data, { raw: info }).sharpen({ sigma: .7, m1: .4, m2: .8 }).webp({ quality: 82 }).toFile(`${destino}/${nombre}.webp`);
  await sharp(data, { raw: info }).resize(204, 204).webp({ quality: 80 }).toFile(`${destino}/${nombre}-mini.webp`);   // para los círculos
  console.log(nombre);
}
