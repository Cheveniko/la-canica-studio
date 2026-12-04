import { wordmarks } from './wordmarks';

export const width = 1080;
export const height = 1350;
export const sampleHeadline = 'Ecuador inaugura otro lunes sin previo aviso';
export const headlineLimit = 220;

export type Box = { x: number; y: number; w: number; h: number };
type Template = {
  id: string;
  name: string;
  paper: string;
  ink: string;
  accent: string;
  /** Logo color on this background (see /paleta for the contrast rules) */
  logo: string;
  photo: Box;
  headline: Box & { size: number; font: string };
  label?: string;
  mark: { x: number; y: number };
  footer: { x: number; y: number };
};

export const palette = {
  celeste: '#3BA8F5',
  celesteHondo: '#0B6FB8',
  celesteVidrio: '#DCEFFE',
  tinta: '#0B1220',
  papel: '#F6F4EF',
  blanco: '#FFFFFF',
  amarillo: '#FFD23F',
  coral: '#FF5A4E',
  lima: '#C8F169',
  rosa: '#FFB8CB',
} as const;

export const fontFamily = '"Schibsted Grotesk", system-ui, sans-serif';

export const templates: Template[] = [
  {
    id: 'editorial', name: 'Editorial', paper: palette.papel, ink: palette.tinta, accent: palette.celesteVidrio, logo: palette.celesteHondo,
    photo: { x: 56, y: 156, w: 968, h: 570 },
    headline: { x: 56, y: 790, w: 968, h: 425, size: 124, font: `800 ${fontFamily}` },
    mark: { x: 56, y: 51 }, footer: { x: 56, y: 1262 }
  },
  {
    id: 'breaking', name: 'Última hora', paper: palette.tinta, ink: palette.blanco, accent: palette.coral, logo: palette.celeste,
    photo: { x: 0, y: 145, w: 1080, h: 590 },
    headline: { x: 56, y: 876, w: 968, h: 335, size: 112, font: `800 ${fontFamily}` },
    label: 'ÚLTIMA HORA', mark: { x: 56, y: 48 }, footer: { x: 56, y: 1262 }
  },
  {
    id: 'minimal', name: 'Celeste', paper: palette.celeste, ink: palette.tinta, accent: palette.celesteVidrio, logo: palette.tinta,
    photo: { x: 86, y: 165, w: 908, h: 710 },
    headline: { x: 86, y: 925, w: 908, h: 290, size: 94, font: `700 ${fontFamily}` },
    mark: { x: 86, y: 51 }, footer: { x: 86, y: 1262 }
  }
];

export type Crop = { x: number; y: number; zoom: number };
export const clamp = (value: number) => Math.min(1, Math.max(-1, value));

export function cover(box: Box, image: HTMLImageElement, zoom: number) {
  const scale = Math.max(box.w / image.naturalWidth, box.h / image.naturalHeight) * zoom;
  return { w: image.naturalWidth * scale, h: image.naturalHeight * scale };
}

// Bubbles marble in a 100x100 box. Cutouts are painted with `hole` (the color behind the logo).
const LENS_D = 'M-5 50C28 26 62 66 105 40C62 86 28 38 -5 50Z';
// Path2D only exists in the browser; build lazily so prerendering works.
let paths: { lens: Path2D; word: Path2D } | null = null;
const getPaths = () => (paths ??= { lens: new Path2D(LENS_D), word: new Path2D(wordmarks.schibsted.d) });
const BUBBLES: [number, number, number][] = [[70, 24, 5], [80, 33, 2.8], [26, 76, 3.5]];

function drawMarble(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, hole: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  ctx.beginPath();
  ctx.arc(50, 50, 50, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = hole;
  ctx.fill(getPaths().lens);
  for (const [cx, cy, r] of BUBBLES) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// Marble + outlined "la canica" wordmark, `height` = marble diameter
const WORD = wordmarks.schibsted;
function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, height: number, color: string, hole: string) {
  drawMarble(ctx, x, y, height, color, hole);
  const scale = height / WORD.base;
  ctx.save();
  ctx.translate(x + height + 22 * scale, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.fill(getPaths().word);
  ctx.restore();
}

function drawPhoto(ctx: CanvasRenderingContext2D, box: Box, color: string, image: HTMLImageElement | null, crop: Crop) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  if (image) {
    const { w, h } = cover(box, image, crop.zoom);
    ctx.drawImage(image, box.x + (box.w - w) * (1 - crop.x) / 2, box.y + (box.h - h) * (1 - crop.y) / 2, w, h);
  } else {
    // Placeholder: a big marble peeking out of the photo area
    ctx.fillStyle = color;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    const size = Math.min(box.w, box.h) * 0.9;
    ctx.globalAlpha = 0.16;
    drawMarble(ctx, box.x + box.w - size * 0.72, box.y + box.h - size * 0.7, size, palette.tinta, color);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.trim().split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = '';
      for (const character of word) {
        if (line && ctx.measureText(line + character).width > maxWidth) {
          lines.push(line);
          line = '';
        }
        line += character;
      }
    }
    lines.push(line);
  }
  return lines;
}

function drawHeadline(ctx: CanvasRenderingContext2D, box: Template['headline'], text: string) {
  let size = box.size;
  let lines: string[];
  do {
    const [weight, ...family] = box.font.split(' ');
    ctx.font = `${weight} ${size}px ${family.join(' ')}`;
    lines = wrap(ctx, text, box.w);
    if (lines.length * size * 1.08 <= box.h) break;
    size -= 1;
  } while (size > 0);
  ctx.textBaseline = 'alphabetic';
  lines.forEach((line, index) => ctx.fillText(line, box.x, box.y + size * (0.9 + index * 1.08), box.w));
}

export function drawPost(canvas: HTMLCanvasElement, template: Template, text: string, image: HTMLImageElement | null, crop: Crop) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = template.paper;
  ctx.fillRect(0, 0, width, height);
  drawPhoto(ctx, template.photo, template.accent, image, crop);
  const { x, y } = template.mark;
  drawLogo(ctx, x, y - 6, 62, template.logo, template.paper);

  if (template.label) {
    ctx.fillStyle = template.accent;
    ctx.fillRect(x, 778, 295, 59);
    ctx.fillStyle = template.paper;
    ctx.textBaseline = 'middle';
    ctx.font = `800 30px ${fontFamily}`;
    ctx.fillText(template.label, x + 18, 808);
  }

  ctx.fillStyle = template.ink;
  drawHeadline(ctx, template.headline, text);
  const footer = template.footer;
  ctx.fillRect(footer.x, footer.y - 22, width - footer.x * 2, 2);
  ctx.textBaseline = 'middle';
  ctx.font = `600 26px ${fontFamily}`;
  ctx.fillText('@lacanica.ec', footer.x, footer.y + 15);
}
