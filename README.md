# Ignacio Cena Webs

Web del estudio y 3 demos navegables (clínica dental, centro de estética y peluquería/barbería).
Es HTML, CSS y JavaScript sin build ni dependencias, y está lista para GitHub Pages.

## Estructura

```
index.html            Web principal
ia/                   Landing de soluciones con IA (usa styles.css y main.js de la raíz + ia.css, ia.js y su manifest.js)
styles.css / main.js  Estilos e interacciones de la web principal
lib/manifest.js       Precios que usa la calculadora
demos/                Demos (demo-base.css y demo.js compartidos + una carpeta por demo)
assets/img/           favicon.svg y og-image.png (imagen para compartir en redes)
.nojekyll             Necesario para GitHub Pages
```

## Publicar o reemplazar en GitHub Pages

1. Abrí tu repositorio en GitHub. Si es nuevo, creálo, por ejemplo `ignacio-cena-webs`, o `TU-USUARIO.github.io` para que quede en la dirección principal.
2. Si ya tenías la versión anterior, borrá del repositorio los archivos viejos. Así no queda nada desactualizado, por ejemplo las imágenes `assets/img/demo-*.webp`, que ya no se usan.
3. Subí **todo el contenido de esta carpeta** a la raíz del repositorio, incluido `.nojekyll`. Desde la web: *Add file → Upload files*, arrastrás todo y confirmás con *Commit changes*.
4. Revisá la configuración en *Settings → Pages → Source: "Deploy from a branch"*: rama `main`, carpeta `/ (root)`, y *Save*.
5. En uno o dos minutos la web queda en `https://TU-USUARIO.github.io/ignacio-cena-webs/`.

Si ves la versión vieja, recargá con Ctrl + F5.

## Imagen al compartir el link (WhatsApp, Facebook, LinkedIn)

Las redes necesitan la dirección completa de la imagen. Cuando sepas la URL final, cambiá esta línea en `index.html`:

```html
<meta property="og:image" content="assets/img/og-image.png">
```

Debe quedar con tu URL, por ejemplo:

```html
<meta property="og:image" content="https://TU-USUARIO.github.io/ignacio-cena-webs/assets/img/og-image.png">
```

Si querés, agregá también `<link rel="canonical" href="https://TU-URL/">`.

## Cambiar precios o contacto

- Precios visibles: `index.html`, sección Planes. El FAQ y los datos estructurados del `<head>` también mencionan precios.
- Precios que usa la calculadora: `lib/manifest.js`.
- WhatsApp y mail: buscá `5493584250898` y `ignaciocenawebs@gmail.com` en `index.html` y en `demos/*/index.html`.
- Después de cada cambio, cambiá el número `?v=20261212q` en todos los `index.html`, por ejemplo a `?v=20270105a`, para que los navegadores carguen la versión nueva.

## Demos

Los negocios de las demos (Clínica Sonríe, Luma Estética, Estudio Navaja) son **ficticios**, igual que sus nombres, direcciones, equipos y precios. Cada demo lo aclara en una barra superior.

Los formularios de las demos no envían nada a un negocio real. Arman el mensaje de WhatsApp y muestran cómo llegaría. Desde ahí, el visitante puede escribirte a vos.

En la web principal las demos se ven en vivo, dentro de un marco. Con `?preview=1` se ocultan la barra de demo y los botones flotantes.

## Probar en tu computadora

Abrí la carpeta con un servidor local, por ejemplo con Python:

```
python -m http.server 8000
```

Después entrá a `http://localhost:8000/`. Si abrís `index.html` con doble clic, algunos navegadores pueden no mostrar bien las vistas previas de las demos. En GitHub Pages funcionan normalmente.

## Landing de IA

Está en `ia/` y queda publicada en `https://nachocena0.github.io/ignacio-cena-webs/ia/`.

- Textos y precios: `ia/index.html` (sección Planes y preguntas frecuentes).
- Mensaje de WhatsApp del formulario: `ia/manifest.js`.
- Calculadora de tiempo perdido: `ia/ia.js`.
- Estilos propios (hero, soluciones): `ia/ia.css`. El resto sale de `styles.css` de la raíz, así que un cambio de colores ahí afecta a las dos webs.
