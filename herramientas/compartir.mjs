/* Crea la imagen que se ve al compartir la web (WhatsApp, Instagram, Facebook) y los íconos de la pestaña y del celular.
   Uso, si cambia la foto de la portada o el abeto: node herramientas/compartir.mjs */
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const ruta = (f) => fileURLToPath(new URL(`../${f}`, import.meta.url));

// 1200 × 630 es la medida que piden las redes; en JPG y liviana, porque WhatsApp descarta las pesadas
await sharp(ruta('assets/cabana.webp'))
  .extract({ left: 0, top: 380, width: 1990, height: 1045 })   // sin la parte derecha, que repite el camino en espejo
  .resize(1200, 630)
  .jpeg({ quality: 80, mozjpeg: true })
  .toFile(ruta('assets/compartir.jpg'));

// El abeto del separador, en blanco sobre el verde de los botones
const forma = await sharp(ruta('originales/separador-abeto.webp'))
  .extract({ left: 920, top: 0, width: 160, height: 200 })
  .extractChannel('alpha').trim({ background: '#000', threshold: 10 }).toBuffer();
for (const [nombre, lado, alto] of [['icono.png', 96, 88], ['icono-celular.png', 180, 132]]) {
  const mascara = await sharp(forma).resize({ height: alto }).toBuffer({ resolveWithObject: true });
  const { width, height } = mascara.info;
  const abeto = await sharp({ create: { width, height, channels: 3, background: '#fff' } })
    .joinChannel(await sharp(mascara.data).extractChannel(0).toBuffer()).png().toBuffer();
  await sharp({ create: { width: lado, height: lado, channels: 3, background: '#17513a' } })
    .composite([{ input: abeto, gravity: 'centre' }]).png({ compressionLevel: 9 }).toFile(ruta(`assets/${nombre}`));
}
