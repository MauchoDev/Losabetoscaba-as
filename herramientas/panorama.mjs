// Convierte originales/puerto-varas.webp (2000 × 2000) en la panorámica de la web.
// Quita el título y el cielo crema, y continúa el dibujo 800 px a cada lado.
// Todas las medidas están en píxeles de la ilustración original: x va de -800 a 2800.
// Uso, desde la carpeta del portafolio:  node cabanas-los-abetos/herramientas/panorama.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const s = createRequire(path.join(aqui, '../../package.json'))('sharp');
const ORIGEN = path.join(aqui, '../originales/puerto-varas.webp');
const SALIDA = path.join(aqui, '../hero-v2/assets');

const N = 2000, IZQ = 800, DER = 800, ARRIBA = 350, W = N + IZQ + DER, H = N - ARRIBA;
const T = '#1e2b2e', G = 2.7;   // color y grosor del trazo

/* ---------- La ilustración: cielo transparente y frontón del teatro completo ---------- */
const d = await s(ORIGEN).ensureAlpha().raw().toBuffer();
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lejos = (i, c) => Math.hypot(d[i * 4] - c[0], d[i * 4 + 1] - c[1], d[i * 4 + 2] - c[2]);

function mancha(semillas, color, tol, dentro) {   // relleno por contigüidad
  const m = new Uint8Array(N * N), pila = semillas.map(([x, y]) => y * N + x);
  while (pila.length) {
    const i = pila.pop(); if (m[i]) continue;
    const x = i % N, y = (i / N) | 0;
    if (!dentro(x, y) || lejos(i, color) > tol) continue;
    m[i] = 1;
    if (x) pila.push(i - 1); if (x < N - 1) pila.push(i + 1); if (y) pila.push(i - N); if (y < N - 1) pila.push(i + N);
  }
  return m;
}
function borde(m, r) {   // píxeles a menos de r de la mancha
  const o = [];
  for (let y = r; y < N - r; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; if (m[i]) continue;
    let toca = false;
    for (let b = -r; b <= r && !toca; b++) for (let a = -r; a <= r; a++) { const q = x + a; if (q >= 0 && q < N && m[i + b * N + a]) { toca = true; break; } }
    if (toca) o.push(i);
  }
  return o;
}
const crema = rgb('#fcf2da'), trazo = rgb(T);
const cielo = mancha([[5, 320], [1995, 320], [1000, 330], [5, 800]], crema, 26, (x, y) => y >= 302 && y < 1100);
for (const i of borde(cielo, 2)) {   // el suavizado del borde pasa de crema a trazo
  const t = Math.max(0, Math.min(1, (d[i * 4] - trazo[0]) / (crema[0] - trazo[0])));
  if (lejos(i, [0, 1, 2].map((c) => trazo[c] + (crema[c] - trazo[c]) * t)) > 60) continue;
  for (let c = 0; c < 3; c++) d[i * 4 + c] = trazo[c];
  d[i * 4 + 3] = Math.round(255 * (1 - t));
}
for (let i = 0; i < N * N; i++) if (cielo[i]) d[i * 4 + 3] = 0;

const lago = rgb('#35bcc7'), madera = rgb('#cc8f5f');
const fronton = mancha([[1990, 1235]], lago, 40, (x, y) => x > 1826 && y > 1160 && y < 1284);
for (let i = 0; i < N * N; i++) if (fronton[i]) for (let c = 0; c < 3; c++) d[i * 4 + c] = madera[c];

const cruda = { raw: { width: N, height: N, channels: 4 } };
// la nube cortada del borde izquierdo se quita y se vuelve a poner entera
for (let y = 575; y < 685; y++) for (let x = 0; x < 195; x++) d[(y * N + x) * 4 + 3] = 0;
const original = await s(d, cruda).extract({ left: 0, top: ARRIBA, width: N, height: H }).png().toBuffer();
const nube = (left, top, width, height) => s(d, cruda).extract({ left, top, width, height }).png().toBuffer();

/* ---------- Piezas para continuar el dibujo ---------- */
const p = (pts, f, g = G) => `<path d="M${pts.map((q) => q.join(' ')).join('L')}Z" fill="${f}" stroke="${T}" stroke-width="${g}" stroke-linejoin="round"/>`;
const r = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${T}" stroke-width="${G}"/>`;
const l = (x1, y1, x2, y2, c = T, g = G) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${g}" stroke-linecap="round" fill="none"/>`;
const c = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" stroke="${T}" stroke-width="${G}"/>`;

const PINO = ['#3a7d5c', '#1f4d3e', '#5a9e5f'];
function pino(x, y, alto, k) {   // y = punta
  const a = alto / 145, e = (dx, dy) => [x + dx * a, y + dy * a];
  return r(x - 5 * a, y + 140 * a, 10 * a, 18 * a, '#7a4a2c') +
    p([e(0, 0), e(21, 50), e(12, 50), e(29, 96), e(18, 96), e(38, 145), e(-38, 145), e(-18, 96), e(-29, 96), e(-12, 50), e(-21, 50)], PINO[k]);
}
function ventana(x, y, w = 30, h = 40, v = '#2e4a5c') {
  const a = (w - 11) / 2, b = (h - 11) / 2;
  return r(x, y, w, h, '#fff') + [0, 1].map((i) => [0, 1].map((j) => `<rect x="${x + 4 + i * (a + 3)}" y="${y + 4 + j * (b + 3)}" width="${a}" height="${b}" fill="${v}"/>`).join('')).join('');
}
const arbol = (x) => c(x, 1569, 35, '#6ea03f') + l(x, 1552, x, 1629) + l(x, 1576, x - 14, 1562) + l(x, 1576, x + 14, 1562);
const LUZ = '#f6c445', PIE = 1606;

function entramada(x, w, pared, viga, techo, puerta) {   // casa alemana de dos aguas
  const m = x + w / 2, cumbre = 1345, alero = 1468;
  const v = (x1, y1, x2, y2) => l(x1, y1, x2, y2, viga, 8);
  return p([[x, PIE], [x, alero - 12], [m, cumbre + 22], [x + w, alero - 12], [x + w, PIE]], pared) +
    v(x + 5, 1518, x + w - 5, 1518) + v(x + 38, 1446, x + w - 38, 1446) + v(x + 50, 1446, x + 50, PIE - 4) + v(x + w - 50, 1446, x + w - 50, PIE - 4) +
    v(x + 48, 1522, x + 8, PIE - 6) + v(x + w - 48, 1522, x + w - 8, PIE - 6) +
    ventana(m - 15, 1395) + ventana(m - 40, 1462) + ventana(m + 10, 1462) + r(m - 21, 1534, 42, PIE - 1534, puerta) +
    p([[m, cumbre - 8], [x + w + 28, alero + 8], [x + w + 12, alero + 24], [m, cumbre + 26], [x - 12, alero + 24], [x - 28, alero + 8]], techo);
}
function mansarda(x, w, pared, linea, techo, luz) {   // casa de techo quebrado con lucarna
  const m = x + w / 2;
  return r(x, 1468, w, PIE - 1468, pared) + [1492, 1516, 1540, 1564, 1588].map((y) => l(x + 2, y, x + w - 2, y, linea, 2)).join('') +
    p([[x - 18, 1470], [x + 20, 1394], [x + w - 20, 1394], [x + w + 18, 1470]], techo) +
    p([[m - 27, 1454], [m - 27, 1412], [m, 1388], [m + 27, 1412], [m + 27, 1454]], pared) + ventana(m - 12, 1414, 24, 30) +
    p([[m, 1372], [m + 42, 1408], [m + 36, 1417], [m, 1387], [m - 36, 1417], [m - 42, 1408]], techo) +
    ventana(x + 15, 1494) + ventana(x + w - 45, 1494, 30, 40, luz) + r(m - 18, 1534, 36, PIE - 1534, '#fff');
}
function edificio(x, y, w, pared, techo, col) {
  const paso = (w - 24) / col; let o = r(x, y, w, 1500 - y, pared) + p([[x - 16, y + 2], [x + 10, y - 44], [x + w - 10, y - 44], [x + w + 16, y + 2]], techo);
  for (let f = 0; f < 4; f++) for (let i = 0; i < col; i++) o += ventana(x + 12 + paso * (i + .5) - 11, y + 24 + f * 62, 22, 24, (i * 3 + f * 5) % 7 === 0 ? LUZ : '#2e4a5c');
  return o;
}
function seto(a, b, y) {   // matorral de ondas
  let o = `M${a} ${PIE}V${y}`; const n = Math.round((b - a) / 78), q = (b - a) / n;
  for (let i = 0; i < n; i++) o += `a${q * .56} ${q * .5} 0 0 1 ${q} 0`;
  return `<path d="${o}V${PIE}Z" fill="#6ea03f" stroke="${T}" stroke-width="${G}"/>`;
}
const olas = (o) => o.map(([x, y, w]) => l(x, y, x + w, y, '#fff', 4)).join('');
const velero = (x, y, vela) => p([[x - 65, y], [x + 65, y], [x + 43, y + 30], [x - 46, y + 30]], '#fff') +
  p([[x - 7, y - 110], [x - 7, y - 14], [x - 54, y - 14]], '#fff') + p([[x + 7, y - 124], [x + 7, y - 14], [x + 66, y - 14]], vela) + l(x, y - 134, x, y, T, 4);
function costanera(a, b, corre) {
  let o = r(a, PIE, b - a, 40, '#ecddb9') + r(a, 1646, b - a, 15, '#a0a9a9') + r(a, 1661, b - a, 15, '#a0a9a9');
  for (let x = a + corre; x < b; x += 200) o += l(x, 1647, x, 1660) + l(x + 100, 1662, x + 100, 1675);
  return `<rect x="${a}" y="1676" width="${b - a}" height="${N - 1676}" fill="#1fa7b9"/>` + o;
}
const bruma = (x, y, w) => r(x, y, w, 18, '#fff', 9);

/* ---------- Izquierda: el bosque y el barrio siguen hacia la costanera ---------- */
const izquierda =
  `<path d="M-810 1090C-690 1010-560 960-400 948S-120 960 10 981V1610H-810Z" fill="#2b5f49" stroke="${T}" stroke-width="${G}"/>` +
  [[-770, 985, 150, 0], [-690, 935, 170, 1], [-610, 890, 165, 0], [-520, 860, 175, 1], [-440, 845, 170, 0], [-350, 870, 165, 1], [-270, 850, 175, 0], [-185, 880, 165, 1], [-105, 865, 170, 0],
    [-735, 1070, 150, 2], [-650, 1040, 160, 0], [-565, 1010, 150, 2], [-300, 1000, 150, 2], [-215, 1020, 160, 1], [-130, 1010, 150, 2], [-60, 1050, 150, 0],
    [-760, 1175, 160, 1], [-680, 1190, 160, 0], [-190, 1165, 165, 0], [-110, 1185, 165, 1], [-40, 1190, 160, 2]].map((q) => pino(...q)).join('') +
  bruma(-690, 1150, 170) + edificio(-585, 1165, 330, '#fef8e6', '#3b4c56', 7) + bruma(-250, 1128, 150) +
  seto(-812, 46, 1362) + costanera(-810, 12, 140) +
  entramada(-790, 180, '#8fb59a', '#fef8e6', '#3b4c56', '#a8322e') + mansarda(-555, 168, '#d9732d', '#b75c20', '#4a3027', LUZ) +
  entramada(-335, 186, '#fef8e6', '#2c6aa5', '#2f5672', '#2c6aa5') +
  arbol(-582) + arbol(-368) + arbol(-60) +
  olas([[-760, 1735, 90], [-610, 1762, 60], [-250, 1728, 100], [-300, 1850, 60], [-690, 1880, 110], [-520, 1945, 80], [-180, 1905, 110], [-90, 1800, 50], [-770, 1975, 60], [-330, 1975, 90]]) +
  velero(-430, 1822, '#2c6aa5');

/* ---------- Derecha: el Calbuco al fondo, el lago y más barrio ---------- */
const derecha =
  p([[2330, 1060], [2440, 940], [2520, 850], [2560, 790], [2590, 800], [2615, 772], [2650, 790], [2680, 770], [2715, 822], [2760, 870], [2820, 930], [2820, 1060]], '#5f86ad') +
  p([[2520, 850], [2560, 790], [2590, 800], [2615, 772], [2650, 790], [2680, 770], [2715, 822], [2736, 845], [2716, 868], [2694, 846], [2672, 890], [2645, 850], [2620, 902], [2590, 856], [2565, 884], [2546, 852], [2530, 868]], '#fff') +
  l(2470, 950, 2440, 1010, '#2f5b87') + l(2600, 930, 2585, 1010, '#2f5b87') + l(2700, 930, 2730, 1010, '#2f5b87') +
  `<path d="M2380 883C2460 899 2540 915 2620 950S2760 1000 2820 1010V1060H2380Z" fill="#8fb59a" stroke="${T}" stroke-width="${G}"/>` +
  `<path d="M2380 1003C2440 1016 2500 1034 2580 1048L2640 1056H2380Z" fill="#5e9579" stroke="${T}" stroke-width="${G}"/>` +
  r(2370, 1055, 450, 39, '#2f6c57') + `<rect x="2370" y="1095" width="450" height="511" fill="#35bcc7"/>` + olas([[2412, 1130, 60], [2440, 1172, 40], [2420, 1290, 50]]) +
  `<path d="M2455 1610C2470 1400 2520 1180 2600 1110S2740 1040 2820 1030V1610Z" fill="#2b5f49" stroke="${T}" stroke-width="${G}"/>` +
  [[2790, 930, 170, 1], [2725, 960, 165, 0], [2655, 1000, 160, 1], [2590, 1060, 160, 0], [2770, 1080, 160, 2], [2695, 1110, 160, 0], [2540, 1160, 165, 1], [2625, 1180, 160, 2], [2510, 1270, 150, 0], [2780, 1210, 160, 1], [2570, 1290, 160, 0]].map((q) => pino(...q)).join('') +
  edificio(2640, 1220, 200, '#b9503a', '#3b4c56', 4) + bruma(2560, 1160, 150) + seto(2452, 2820, 1392) + costanera(1990, 2810, 110) +
  mansarda(2482, 160, '#5e9579', '#437a60', '#3b4c56', LUZ) + entramada(2690, 184, '#f3c54a', '#6b3a22', '#7a3028', '#7a3028') + arbol(2664) +
  olas([[2300, 1728, 90], [2440, 1760, 60], [2700, 1735, 80], [2330, 1870, 110], [2480, 1935, 60], [2660, 1905, 100], [2290, 1965, 70], [2730, 1970, 60]]);

/* ---------- Encima de todo: uniones ---------- */
const roca = [[2000, 1884], [2047, 1907], [2103, 1902], [2130, 1927], [2180, 1934], [2202, 1966], [2246, 1977], [2260, 2002], [2000, 2002]];
const delante =
  `<path d="M-46 1370a50 40 0 0 1 92 0V1392H-46Z" fill="#6ea03f"/><path d="M-46 1370a50 40 0 0 1 92 0" fill="none" stroke="${T}" stroke-width="${G}"/>` +
  `<rect x="2386" y="1492" width="5" height="112" fill="#d9732d"/>` + l(2391, 1492, 2391, 1600) + `<rect x="2376" y="1663" width="11" height="11" fill="#a0a9a9"/>` +
  pino(-12, 930, 160, 1) + bruma(-120, 1114, 132) +
  c(2420, 1620, 19, '#4d8f3c') + c(2366, 1620, 19, '#4d8f3c') + c(2393, 1613, 24, '#4d8f3c') +
  [[2424, 1612], [2414, 1628], [2362, 1613], [2372, 1628], [2388, 1602], [2400, 1618], [2383, 1623]].map(([x, y]) => c(x, y, 5.5, '#cf3d33')).join('') +
  r(1992, 1474, 16, 132, '#d9732d') + c(2000, 1240, 17, '#2e4a5c') + l(1984, 1240, 2016, 1240, '#fff', 3) + l(2000, 1224, 2000, 1256, '#fff', 3) +
  p(roca, '#59666b') + l(2103, 1902, 2117, 1964) + l(2117, 1964, 2180, 1934) + l(2117, 1964, 2125, 2002) + l(2047, 1907, 2053, 1960) + l(2053, 1960, 2117, 1964) + l(2053, 1960, 2000, 1966) + l(2202, 1966, 2190, 2002);

const svg = (x) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${-IZQ} ${ARRIBA} ${W} ${H}">${x}</svg>`);

// el teatro, en espejo: x original de 1612 a 2000, desde los cerros hasta la costanera
const espejo = await s(d, cruda).extract({ left: 1612, top: 700, width: 388, height: 976 }).flop().png().toBuffer();

const porche = await s(d, cruda).extract({ left: 1588, top: 1440, width: 24, height: 74 }).flop().png().toBuffer();

const pieza = (input, x, y) => ({ input, left: x + IZQ, top: y - ARRIBA });
const lienzo = await s({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([
  { input: svg(izquierda + derecha), left: 0, top: 0 },
  pieza(espejo, 2000, 700),
  pieza(porche, 2388, 1440),
  pieza(original, 0, ARRIBA),
  pieza(await nube(1600, 390, 262, 95), -70, 583),
  pieza(await nube(1600, 390, 262, 95), -640, 470),
  pieza(await nube(240, 360, 238, 85), 2130, 560),
  pieza(await nube(1010, 440, 180, 68), 2500, 430),
  { input: svg(delante), left: 0, top: 0 },
]).png().toBuffer();

for (const [ancho, q] of [[3600, 80], [1800, 82]]) {
  const i = await s(lienzo).resize(ancho).webp({ quality: q, alphaQuality: 90, smartSubsample: true }).toFile(path.join(SALIDA, `puerto-varas-${ancho}.webp`));
  console.log(ancho, i.height, Math.round(i.size / 1024) + ' KB');
}
if (process.argv[2]) await s(lienzo).flatten({ background: '#f5f8fa' }).resize(1800).png().toFile(process.argv[2]);
