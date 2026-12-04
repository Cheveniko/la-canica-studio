# La Canica Studio

Editor de publicaciones para [@lacanica.ec](https://www.instagram.com/lacanica.ec/). Incluye las plantillas Editorial, Última hora y Minimal y exporta imágenes PNG de 1080 × 1350 px. Las fotografías y los titulares se procesan en el navegador.

## Desarrollo

Requiere Node.js 22.12 o superior y pnpm 12.21.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

```sh
pnpm check
pnpm build
pnpm preview
```

## Cloudflare Pages

Conecta el repositorio a un proyecto de Pages. Usa `main` como rama de producción, configura `NODE_VERSION=22` y `PNPM_VERSION=12.21.0`, y usa `pnpm build` como comando y `build` como directorio de salida. El adaptador estático de SvelteKit genera todos los archivos servidos.

## Uso y plantillas

Escribe el titular y, si quieres, añade una foto. Luego elige la plantilla, el tono o el fondo y el formato. Ajusta el encuadre con los controles o arrastra la foto en la vista previa.

En el teléfono o la tableta, **Publicar en Instagram** abre el menú de compartir con la imagen lista; elige Instagram y luego Feed o Historias. En la computadora, descarga la imagen y abre instagram.com en otra pestaña para subirla. **Descargar PNG** guarda dos archivos: el post (1080 × 1350) y la historia (1080 × 1920). Las plantillas que solo existen como post descargan un único archivo.

El módulo `src/lib/templates.ts` contiene la paleta, el encuadre, la tipografía y las posiciones de cada diseño, además del dibujo del logo provisional. La vista previa y la exportación usan el mismo lienzo y el mismo renderizador. Para agregar una plantilla, añade su definición a `templates`.
