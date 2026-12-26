# Cabañas Los Abetos

Web de una página para Cabañas Los Abetos, en Puerto Varas, Chile. Muestra la cabaña y los lugares para visitar, y permite consultar fechas por WhatsApp.

Está hecha con HTML, CSS y JavaScript, sin dependencias ni compilación. Las tipografías se cargan desde Google Fonts.

## Estructura

- `index.html`: contenido y textos.
- `hero.css`: diseño.
- `hero.js`: portada, calendario, reserva por WhatsApp y vistas de la cabaña.
- `assets/`: imágenes de la web.
- `herramientas/`: programas con los que se prepararon algunas imágenes. No hacen falta para ver la web. Necesitan Node.js, el paquete `sharp` y las fotos originales, que no están en el repositorio.

## Enlaces para compartir

Agregar `?de=instagram`, `?de=facebook`, `?de=google` o `?de=tiktok` al final de la dirección. El mensaje de WhatsApp dirá de dónde viene el cliente.

## Verla en el computador

Con Python instalado, desde esta carpeta:

```
python -m http.server 4330 --bind 127.0.0.1
```

Después, abrir http://127.0.0.1:4330

## Cambios frecuentes

Todos están en `index.html`:

- **WhatsApp:** `data-whatsapp` en la sección `hero`, con código de país y solo dígitos. El número también está escrito en el pie de página.
- **Capacidad:** `data-capacidad` (personas por cabaña) y `data-unidades` (cantidad de cabañas), en la misma sección.
- **Precio:** está en tres lugares, que se cambian juntos: `oferta` (bajo la reserva), `precio` (en la sección `cabanas`) y `fija` (la barra del celular).
- **Horarios y condiciones:** la lista `estadia`, en la sección `cabanas`. Las horas y la estadía mínima también aparecen en las indicaciones del calendario, en `hero.js`.
- **Dirección:** en `llegar`, dentro del pie, y en los datos para Google, al inicio de la página.
- **Dominio:** reemplazar la dirección de la web en las etiquetas para compartir y los datos para Google, al inicio de la página.

Después de cambiar `hero.css` o `hero.js`, ejecutar `node herramientas/version.mjs` antes de subir. Así los visitantes reciben el diseño nuevo.

## Derechos

Las fotografías pertenecen a sus autores y no pueden reutilizarse sin su permiso.
