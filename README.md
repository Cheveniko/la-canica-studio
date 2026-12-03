# La Canica Studio

Editor de publicaciones para [@lacanica.ec](https://www.instagram.com/lacanica.ec/). Incluye las plantillas Editorial, Última hora y Minimal y exporta imágenes PNG de 1080 × 1350 px. Las fotografías y los titulares se procesan en el navegador.

## Desarrollo

Requiere Node.js 22.12 o superior.

```sh
npm ci
npm run dev
```

```sh
npm run check
npm run build
npm run preview
```

## Cloudflare Pages

Conecta el repositorio a un proyecto de Pages. Usa `main` como rama de producción, Node.js 22 (por ejemplo, `NODE_VERSION=22`), `npm run build` como comando y `build` como directorio de salida. El adaptador estático de SvelteKit genera todos los archivos servidos.

## Uso y plantillas

Elige un diseño, escribe el titular y, si quieres, añade una foto. Ajusta el encuadre con los controles o arrastra la foto en la vista previa. Si Safari en iPhone o iPad abre el menú de compartir al pulsar **Descargar PNG**, elige **Guardar imagen** o **Guardar en Archivos**.

El módulo `src/lib/templates.ts` contiene la paleta, el encuadre, la tipografía y las posiciones de cada diseño, además del dibujo del logo provisional. La vista previa y la exportación usan el mismo lienzo y el mismo renderizador. Para agregar una plantilla, añade su definición a `templates`.
