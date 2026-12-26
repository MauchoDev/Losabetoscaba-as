/* Cabañas Los Abetos · Hero y lugares para visitar */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = $('.hero'), escena = $('.escena'), nav = $('.nav');

  /* ---------- Órbita: la vista elegida pasa al centro y la cámara se acerca a ella ---------- */
  setTimeout(() => $('.orbita').classList.add('lista'), 1600);   // terminó la entrada
  $$('.entorno').forEach((ent) => {
  const orbita = $('.orbita', ent), ficha = $('.ficha', ent), vistas = $$('[data-vista]', ent);
  const lista = () => orbita.classList.add('lista');
  vistas.forEach((b) => b.addEventListener('click', () => {
    const centro = vistas.find((v) => v.dataset.pos === '0');
    if (b === centro) return;
    lista();
    centro.dataset.pos = b.dataset.pos;
    b.dataset.pos = '0';
    $(`[data-cuadro="${ent.dataset.de}"]`).dataset.foco = b.dataset.vista;
    vistas.forEach((v) => v.setAttribute('aria-pressed', v === b));
    $$('[data-ficha]', ent).forEach((f) => { f.hidden = f.dataset.ficha !== b.dataset.vista; });
    ficha.classList.remove('entra', 'cambia');
    void ficha.offsetWidth;                            // reinicia la animación
    ficha.classList.add('cambia');
  }));
  });

  /* ---------- Dos escenas: el volcán y la cabaña ---------- */
  const cambio = $('.cambio'), paso = $('.paso'), botones = $$('[data-ir]'), pausa = $('.pausa');
  const cuadroDe = (k) => $(`[data-cuadro="${k}"]`), entornoDe = (k) => $(`[data-de="${k}"]`);
  let escenaActual = 'volcan', pedida = 'volcan', pasando = false;

  async function pasar(k) {
    pedida = k;
    if (pasando || k === escenaActual) return;
    pasando = true;
    const antes = [cuadroDe(escenaActual), entornoDe(escenaActual)], ahora = [cuadroDe(k), entornoDe(k)];
    try { await Promise.all($$('img', ahora[0]).map((i) => i.decode())); } catch { pasando = false; pedida = escenaActual; return; }
    const vuelve = k === 'volcan', anima = !quieto.matches;
    escenaActual = k;
    botones.forEach((b) => b.setAttribute('aria-pressed', b.dataset.ir === k));
    ahora.forEach((n) => { n.hidden = false; });
    if (anima) {
      antes[0].classList.remove('entra');
      antes.forEach((n) => n.classList.add('sale'));
      ahora.forEach((n) => n.classList.add('llega'));
      ahora[0].classList.toggle('vuelve', vuelve);
      paso.before(ahora[0]);                             // la que llega va por delante
      paso.className = `paso pasa${vuelve ? ' vuelve' : ''}`;
      const orbita = $('.orbita', ahora[1]), ficha = $('.ficha', ahora[1]);
      orbita.classList.remove('lista');
      ficha.classList.remove('cambia');
      ficha.classList.add('entra');
      await new Promise((r) => setTimeout(r, 2450));
      orbita.classList.add('lista');
      ficha.classList.remove('entra');
    }
    antes.forEach((n) => { n.hidden = true; n.classList.remove('sale'); });
    ahora.forEach((n) => n.classList.remove('llega', 'vuelve'));
    paso.className = 'paso';
    pasando = false;
    if (pedida !== escenaActual) pasar(pedida);
  }

  /* Cambio automático: la línea bajo el nombre marca el tiempo. Se detiene para siempre al usar el Hero */
  const detener = () => { cambio.classList.remove('solo'); pausa.hidden = true; };
  if (!quieto.matches) {
    cambio.style.setProperty('--dura', `${Number(hero.dataset.segundos) || 8}s`);
    cambio.classList.add('solo');
    pausa.hidden = false;
    cambio.addEventListener('animationend', (ev) => {
      if (ev.animationName === 'avanza') pasar(escenaActual === 'volcan' ? 'cabana' : 'volcan');
    });
    new IntersectionObserver(([n]) => cambio.classList.toggle('quieta', !n.isIntersecting), { rootMargin: '-40% 0px 0px' }).observe(escena);
    hero.addEventListener('click', detener);
    hero.addEventListener('focusin', (ev) => { if (ev.target.matches(':focus-visible')) detener(); });
    $$('[data-contacto], .menu summary').forEach((n) => n.addEventListener('click', detener));
    quieto.addEventListener('change', detener);
  }
  botones.forEach((b) => b.addEventListener('click', () => pasar(b.dataset.ir)));
  let toque = null;                                      // en pantallas táctiles, también deslizando la foto
  escena.addEventListener('touchstart', (ev) => { const t = ev.touches[0]; toque = ev.target.closest('.reserva') ? null : [t.clientX, t.clientY]; }, { passive: true });
  escena.addEventListener('touchend', (ev) => {
    if (!toque) return;
    const t = ev.changedTouches[0], dx = t.clientX - toque[0], dy = t.clientY - toque[1];
    toque = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    detener();
    pasar(dx < 0 ? 'cabana' : 'volcan');
  }, { passive: true });

  /* ---------- Profundidad: al bajar o mover el puntero, cada capa va a su ritmo ---------- */
  const fotos = $$('.capa-foto'), titulos = $$('.titulo'), bruma = $('.bruma'), entorno = $('.entornos'), cartel = $('.cartel');
  let mx = 0, my = 0, x = 0, y = 0, cuadro = 0;
  const pedir = () => { cuadro ||= requestAnimationFrame(pintar); };
  function pintar() {
    cuadro = 0;
    const s = Math.max(0, scrollY), alto = escena.offsetHeight;
    nav.classList.toggle('solida', s > 40);   // antes de que el título llegue al menú
    if (quieto.matches) {
      [...fotos, ...titulos, bruma, entorno, $('.cartel-foto')].forEach((n) => { n.style.transform = n.style.opacity = ''; });
      return;
    }
    const r = cartel.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) {          // la foto del llamado también se mueve más lento
      const t = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height) * 2;
      $('.cartel-foto').style.transform = `translate3d(0, ${(t * -r.height * .05).toFixed(2)}px, 0)`;
    }
    if (s > alto) return;
    x += (mx - x) * .07; y += (my - y) * .07;
    const px = x * escena.offsetWidth * .005, py = y * alto * .005;
    const mover = (n, a, b) => { n.style.transform = `translate3d(${a.toFixed(2)}px, ${b.toFixed(2)}px, 0)`; };
    fotos.forEach((f) => mover(f, px, s * .2 + py));
    titulos.forEach((t) => mover(t, px * -.6, s * .2 + Math.min(s * .16, 60)));   // el título se hunde tras el volcán
    mover(bruma, 0, s * -.16);
    const ancha = innerWidth > 640;                             // en móvil la órbita va con el texto, sin desfase
    mover(entorno, 0, ancha ? s * .1 : 0);
    entorno.style.opacity = ancha ? Math.max(0, 1 - Math.max(0, s - alto * .12) / (alto * .5)).toFixed(3) : '';
    if (Math.abs(mx - x) + Math.abs(my - y) > .004) pedir();
  }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  quieto.addEventListener('change', pedir);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', (ev) => { mx = 1 - 2 * ev.clientX / innerWidth; my = 1 - 2 * ev.clientY / innerHeight; pedir(); });
    hero.addEventListener('pointerleave', () => { mx = my = 0; pedir(); });
  }
  pedir();

  /* ---------- Reserva ---------- */
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const form = $('.reserva'), cal = $('#calendario'), hues = $('#huespedes'), aviso = $('#aviso'), dias = $('.dias');
  const campos = Object.fromEntries($$('[data-campo]', form).filter((c) => c.matches('.campo')).map((c) => [c.dataset.campo, c]));
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const e = { desde: null, hasta: null, adultos: 2, ninos: 0, mes: new Date(hoy.getFullYear(), hoy.getMonth(), 1) };
  let activo = null;

  function abrir(cual) {
    activo = cual;
    aviso.hidden = true;
    cal.hidden = cual !== 'desde' && cual !== 'hasta';
    hues.hidden = cual !== 'huespedes';
    for (const [k, c] of Object.entries(campos)) {
      c.toggleAttribute('data-activo', k === cual);
      c.setAttribute('aria-expanded', k === cual);
    }
    if (!cal.hidden) {
      cal.dataset.campo = cual;
      const ref = e[cual] || e.desde;
      if (ref) e.mes = new Date(ref.getFullYear(), ref.getMonth(), 1);
      calendario(ref);
    } else if (!hues.hidden) $('button:not(:disabled)', hues).focus({ preventScroll: true });
    despejar();
  }
  // si el menú fijo tapa el panel abierto, baja la página lo justo para verlo entero
  function despejar() {
    const panel = [cal, hues, aviso].find((p) => !p.hidden);
    if (!panel) return;
    const falta = nav.offsetHeight + 8 - (form.getBoundingClientRect().top + panel.offsetTop);
    if (falta > 0) scrollBy(0, -falta);
  }
  function cerrar(volver) { const c = campos[activo]; abrir(null); if (volver) c?.focus({ preventScroll: true }); }

  const mismo = (a, b) => a && b && +a === +b;
  function calendario(foco) {
    const a = e.mes.getFullYear(), m = e.mes.getMonth();
    const minimo = activo === 'hasta' && e.desde ? new Date(e.desde.getFullYear(), e.desde.getMonth(), e.desde.getDate() + 1) : hoy;
    $('.pista').textContent = activo === 'hasta' ? 'Elige tu día de salida, hasta las 11:00. Mínimo 2 noches en temporada alta.' : 'Elige tu día de llegada, desde las 15:00.';
    $('.mes strong').textContent = `${MESES[m][0].toUpperCase()}${MESES[m].slice(1)} ${a}`;
    $('[data-mes="-1"]').disabled = e.mes <= hoy;
    dias.replaceChildren(...Array.from({ length: new Date(a, m + 1, 0).getDate() }, (_, i) => {
      const d = new Date(a, m, i + 1), b = document.createElement('button');
      b.type = 'button'; b.textContent = i + 1; b.fecha = d;
      b.setAttribute('aria-label', `${i + 1} de ${MESES[m]} de ${a}`);
      b.disabled = d < minimo && !(activo === 'hasta' && mismo(d, e.desde));
      if (!i) b.style.gridColumnStart = (d.getDay() + 6) % 7 + 1;
      return b;
    }));
    tramo(e.hasta);
    if (foco !== false) {
      const libres = $$('button:not(:disabled)', dias);
      (libres.find((b) => mismo(b.fecha, foco)) || libres[0])?.focus({ preventScroll: true });
    }
  }
  function tramo(fin) {
    $$('button', dias).forEach((b) => {
      const ext = mismo(b.fecha, e.desde) || mismo(b.fecha, e.hasta);
      b.classList.toggle('extremo', !!ext);
      if (ext) b.setAttribute('aria-pressed', 'true');
      b.classList.toggle('entre', !ext && !!e.desde && !!fin && b.fecha > e.desde && b.fecha < fin);
    });
  }
  dias.addEventListener('pointerover', (ev) => { if (activo === 'hasta' && !e.hasta && ev.target.fecha) tramo(ev.target.fecha); });
  dias.addEventListener('click', (ev) => {
    const d = ev.target.fecha;
    if (!d) return;
    if (activo === 'desde' || !e.desde) {
      e.desde = d;
      if (e.hasta && e.hasta <= d) e.hasta = null;
      resumen(); abrir('hasta');
    } else if (d > e.desde) { e.hasta = d; resumen(); abrir('huespedes'); }
  });
  dias.addEventListener('keydown', (ev) => {
    const paso = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key], f = ev.target.fecha;
    if (!paso || !f) return;
    ev.preventDefault();
    const d = new Date(f.getFullYear(), f.getMonth(), f.getDate() + paso);
    if (d < hoy) return;
    if (d.getMonth() !== e.mes.getMonth()) e.mes = new Date(d.getFullYear(), d.getMonth(), 1);
    calendario(d);
  });
  $$('[data-mes]').forEach((b) => b.addEventListener('click', () => {
    e.mes = new Date(e.mes.getFullYear(), e.mes.getMonth() + Number(b.dataset.mes), 1);
    calendario(false);
    despejar();
  }));

  const TOPES = { adultos: [1, 10], ninos: [0, 9] };
  $$('.fila').forEach((fila) => {
    const k = fila.dataset.tipo, [min, max] = TOPES[k], [menos, mas] = $$('button', fila);
    const pone = () => { $('output', fila).textContent = e[k]; menos.disabled = e[k] <= min; mas.disabled = e[k] >= max; };
    [menos, mas].forEach((b) => b.addEventListener('click', () => { e[k] = Math.min(max, Math.max(min, e[k] + Number(b.dataset.suma))); pone(); resumen(); }));
    pone();
  });
  const cuenta = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const quienes = () => cuenta(e.adultos, 'adulto', 'adultos') + (e.ninos ? `, ${cuenta(e.ninos, 'niño', 'niños')}` : '');
  /* Cada cabaña es para data-capacidad personas y una más se conversa; hay data-unidades cabañas */
  const cabe = Number(hero.dataset.capacidad), unidades = Number(hero.dataset.unidades), tope = unidades * (cabe + 1);
  const total = () => e.adultos + e.ninos;
  const nivel = () => [cabe, cabe + 1, unidades * cabe, tope].findIndex((n) => total() <= n);
  const AVISOS = [
    `Cada cabaña es para ${cabe} personas.`,
    `Cada cabaña es para ${cabe} personas. La quinta se conversa con los anfitriones.`,
    'Para tu grupo necesitas las dos cabañas.',
    'Necesitas las dos cabañas. Las personas adicionales se conversan con los anfitriones.',
  ];
  const PEDIDOS = ['', ' Me gustaría conversar por la quinta persona.', ' Necesitaríamos las dos cabañas.', ' Necesitaríamos las dos cabañas y conversar por las personas adicionales.'];
  function resumen() {
    $('.cupo').textContent = AVISOS[nivel()];
    $$('.fila [data-suma="1"]').forEach((b) => { b.disabled = total() >= tope; });
    for (const k of ['desde', 'hasta']) {
      const d = e[k];
      $('small', campos[k]).textContent = d ? `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}` : 'Agregar fecha';
      campos[k].classList.toggle('puesto', !!d);
    }
    $('small', campos.huespedes).textContent = quienes();
  }

  resumen();
  for (const [k, c] of Object.entries(campos)) c.addEventListener('click', () => (activo === k ? cerrar(true) : abrir(k === 'hasta' && !e.desde ? 'desde' : k)));

  const numero = hero.dataset.whatsapp.replace(/\D/g, '');
  const chat = (texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  function avisar(...textos) {
    aviso.replaceChildren(...textos.map((t) => Object.assign(document.createElement('p'), { textContent: t })));
    aviso.hidden = false;
  }

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!e.desde || !e.hasta) { abrir(e.desde ? 'hasta' : 'desde'); return; }
    abrir(null);
    const dia = (d) => `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
    const texto = `Hola, quiero consultar disponibilidad en Cabañas Los Abetos del ${dia(e.desde)} al ${dia(e.hasta)}, para ${quienes().replace(', ', ' y ')}.${PEDIDOS[nivel()]}`;
    if (numero) { window.open(chat(texto), '_blank', 'noopener'); return; }
    avisar(texto, 'Mensaje de prueba: falta agregar el número de WhatsApp para enviarlo.');
    despejar();
  });

  /* "Contacto" abre una conversación de WhatsApp; sin número todavía, muestra el aviso de prueba */
  const saludo = 'Hola, quiero hacer una consulta sobre Cabañas Los Abetos.';
  $$('[data-contacto]').forEach((a) => {
    if (numero) { Object.assign(a, { href: chat(saludo), target: '_blank', rel: 'noopener' }); return; }
    a.addEventListener('click', (ev) => {
      ev.preventDefault();
      abrir(null);
      form.scrollIntoView();
      avisar(saludo, 'Contacto de prueba: falta agregar el número de WhatsApp para abrir la conversación.');
    });
  });

  document.addEventListener('click', (ev) => {
    if (ev.composedPath().includes(form) || ev.target.closest?.('[data-contacto]')) return;
    if (activo) cerrar(false);
    aviso.hidden = true;
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    if (activo) cerrar(true);
    aviso.hidden = true;
    $('.menu').open = false;
  });
  $$('.menu a').forEach((a) => a.addEventListener('click', () => { $('.menu').open = false; }));

  /* ---------- La cabaña: una sola, con varias vistas ---------- */
  const marco = $('.marco'), velo = $('.velo'), escenario = $('.escenario'), miras = $$('[data-vista-cabana]');
  let mira = miras[0], turno = 0;

  async function mostrar(b) {
    if (!b) return;
    const mio = ++turno;
    if (b === mira) return;
    const nueva = new Image(1500, 1000);
    nueva.src = b.dataset.foto;
    nueva.alt = b.dataset.alt;
    try { await nueva.decode(); } catch { return; }    // si falla la foto, queda la anterior
    if (mio !== turno) return;                         // ya se eligió otra
    mira = b;
    miras.forEach((o) => o.setAttribute('aria-pressed', o === b));
    const fila = b.parentElement;                      // en el celular, la vista elegida queda a la vista
    fila.scrollTo({ left: b.offsetLeft - (fila.clientWidth - b.offsetWidth) / 2, behavior: quieto.matches ? 'auto' : 'smooth' });
    escenario.toggleAttribute('data-demo', 'demo' in b.dataset);
    const previas = $$('img', marco);
    if (quieto.matches) { previas.forEach((i) => i.remove()); marco.prepend(nueva); return; }
    previas.at(-1).classList.add('sale');
    nueva.classList.add('llega');
    nueva.addEventListener('animationend', () => {
      while (marco.firstElementChild !== nueva) marco.firstElementChild.remove();
      nueva.classList.remove('llega');
    }, { once: true });
    velo.before(nueva);
    velo.classList.remove('pasa');
    void velo.offsetWidth;
    velo.classList.add('pasa');
  }
  miras.forEach((b) => b.addEventListener('click', () => mostrar(b)));
  let inicio = null;                                   // en pantallas táctiles, también deslizando la foto
  marco.addEventListener('touchstart', (ev) => { const t = ev.touches[0]; inicio = [t.clientX, t.clientY]; }, { passive: true });
  marco.addEventListener('touchend', (ev) => {
    const t = ev.changedTouches[0], dx = t.clientX - inicio[0], dy = t.clientY - inicio[1];
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    mostrar(miras[miras.indexOf(mira) + (dx < 0 ? 1 : -1)]);
  }, { passive: true });
  // en el pie, cada nombre lleva a la sección con esa vista ya puesta
  $$('[data-ver]').forEach((a) => a.addEventListener('click', () => mostrar(miras.find((b) => b.dataset.vistaCabana === a.dataset.ver))));

  function irAReserva() {
    form.scrollIntoView();
    let listo = false;                                 // al llegar arriba, abre lo que falte por completar
    const seguir = () => { if (listo) return; listo = true; abrir(!e.desde ? 'desde' : !e.hasta ? 'hasta' : 'huespedes'); };
    addEventListener('scrollend', seguir, { once: true });
    setTimeout(seguir, 1400);
  }
  $$('.empezar, .consultar').forEach((b) => b.addEventListener('click', irAReserva));

  /* ---------- Tarjetas y entradas al bajar ---------- */
  const tarjetas = $$('.tarjeta');
  const ver = new IntersectionObserver((entradas) => entradas.filter((n) => n.isIntersecting).forEach(({ target: t }) => {
    const columnas = getComputedStyle(t.parentElement).gridTemplateColumns.split(' ').length;
    const orden = t.matches('.tarjeta') ? tarjetas.indexOf(t) % columnas : t.matches('.resena') ? 1 : 0;
    t.style.setProperty('--t', `${orden * .09}s`);
    t.classList.add('vista');
    ver.unobserve(t);
  }), { rootMargin: '0px 0px -6% 0px' });
  [...tarjetas, ...$$('.sube')].forEach((t) => ver.observe(t));

  $('[data-anio]').textContent = new Date().getFullYear();

  const CLAVE = 'abetos-lugares';
  let guardados = [];
  try { guardados = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { /* sin memoria: funciona igual */ }
  $$('.corazon').forEach((b) => {
    const k = b.dataset.lugar;
    b.setAttribute('aria-pressed', guardados.includes(k));
    b.addEventListener('click', () => {
      const si = !guardados.includes(k);
      guardados = si ? [...guardados, k] : guardados.filter((g) => g !== k);
      b.setAttribute('aria-pressed', si);
      b.classList.toggle('late', si);
      try { localStorage.setItem(CLAVE, JSON.stringify(guardados)); } catch { /* idem */ }
    });
  });
})();
