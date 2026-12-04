import { wordmarks } from './wordmarks';

export const width = 1080;
export const height = 1350;

export type Box = { x: number; y: number; w: number; h: number };
export type Crop = { x: number; y: number; zoom: number };

export const palette = {
  celeste: '#3BA8F5',
  celesteHondo: '#0B6FB8',
  celesteVidrio: '#DCEFFE',
  tinta: '#0B1220',
  grafito: '#5B6472',
  papel: '#F6F4EF',
  blanco: '#FFFFFF',
  amarillo: '#FFD23F',
  coral: '#FF5A4E',
  lima: '#C8F169',
  rosa: '#FFB8CB',
} as const;

export const fontFamily = '"Schibsted Grotesk", system-ui, sans-serif';
export const font = (weight: number, size: number) => `${weight} ${size}px ${fontFamily}`;

export const clamp = (value: number) => Math.min(1, Math.max(-1, value));

export function cover(box: Box, image: HTMLImageElement, zoom: number) {
  const scale = Math.max(box.w / image.naturalWidth, box.h / image.naturalHeight) * zoom;
  return { w: image.naturalWidth * scale, h: image.naturalHeight * scale };
}

export function today() {
  const now = new Date();
  const date = new Intl.DateTimeFormat('es-EC', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    .format(now)
    .replace(',', '');
  const time = new Intl.DateTimeFormat('es-EC', { hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  return { date, time };
}

export const shortDate = () =>
  new Intl.DateTimeFormat('es-EC', { day: 'numeric', month: 'short', year: 'numeric' })
    .format(new Date())
    .replaceAll('.', '')
    .replaceAll(' de ', ' ');

// Bubbles marble in a 100x100 box; the cutouts are painted with `hole`.
const LENS_D = 'M-5 50C28 26 62 66 105 40C62 86 28 38 -5 50Z';
// Path2D only exists in the browser; build lazily so prerendering works.
let paths: { lens: Path2D; word: Path2D } | null = null;
const getPaths = () => (paths ??= { lens: new Path2D(LENS_D), word: new Path2D(wordmarks.schibsted.d) });
const BUBBLES: [number, number, number][] = [[70, 24, 5], [80, 33, 2.8], [26, 76, 3.5]];

/** `hole: 'transparent'` lets whatever is behind show through the cutouts. */
export function drawMarble(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, hole: string) {
  if (hole === 'transparent') {
    const scale = 2;
    const off = document.createElement('canvas');
    off.width = off.height = Math.ceil(size * scale);
    const octx = off.getContext('2d')!;
    drawMarble(octx, 0, 0, size * scale, color, '#000');
    octx.globalCompositeOperation = 'destination-out';
    octx.scale(scale, scale);
    octx.scale(size / 100, size / 100);
    octx.fill(getPaths().lens);
    for (const [cx, cy, r] of BUBBLES) {
      octx.beginPath();
      octx.arc(cx, cy, r, 0, Math.PI * 2);
      octx.fill();
    }
    ctx.drawImage(off, x, y, size, size);
    return;
  }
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

const WORD = wordmarks.schibsted;
export const logoWidth = (size: number) => size + (size / WORD.base) * (22 + WORD.w);
/** Draws `text` so its ink (not its advance box) ends exactly at `right`. */
export function fillTextToRight(ctx: CanvasRenderingContext2D, text: string, right: number, y: number) {
  const align = ctx.textAlign;
  ctx.textAlign = 'left';
  ctx.fillText(text, right - ctx.measureText(text).actualBoundingBoxRight, y);
  ctx.textAlign = align;
}

/** Marble + "la canica" wordmark; `size` is the marble diameter. */
export function drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, hole: string) {
  drawMarble(ctx, x, y, size, color, hole);
  const scale = size / WORD.base;
  ctx.save();
  ctx.translate(x + size + 22 * scale, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.fill(getPaths().word);
  ctx.restore();
}

type PhotoOptions = { shape?: 'rect' | 'circle' | 'rounded'; grayscale?: boolean };

export function drawPhoto(
  ctx: CanvasRenderingContext2D,
  box: Box,
  color: string,
  image: HTMLImageElement | null,
  crop: Crop,
  { shape = 'rect', grayscale = false }: PhotoOptions = {},
) {
  ctx.save();
  ctx.beginPath();
  if (shape === 'circle') ctx.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w / 2, box.h / 2, 0, 0, Math.PI * 2);
  else if (shape === 'rounded') ctx.roundRect(box.x, box.y, box.w, box.h, 28);
  else ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  if (image) {
    const { w, h } = cover(box, image, crop.zoom);
    const dx = ((box.w - w) * (1 - crop.x)) / 2;
    const dy = ((box.h - h) * (1 - crop.y)) / 2;
    if (grayscale) ctx.drawImage(toGrayscale(image, box, dx, dy, w, h), box.x, box.y);
    else ctx.drawImage(image, box.x + dx, box.y + dy, w, h);
  } else {
    ctx.fillStyle = color;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    const size = Math.min(box.w, box.h) * 0.9;
    ctx.globalAlpha = 0.16;
    drawMarble(ctx, box.x + box.w - size * 0.72, box.y + box.h - size * 0.7, size, palette.tinta, color);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// Canvas `filter` is not supported by Safari, so convert the pixels by hand.
function toGrayscale(image: HTMLImageElement, box: Box, dx: number, dy: number, w: number, h: number) {
  const out = document.createElement('canvas');
  out.width = Math.round(box.w);
  out.height = Math.round(box.h);
  const octx = out.getContext('2d')!;
  octx.drawImage(image, dx, dy, w, h);
  const pixels = octx.getImageData(0, 0, out.width, out.height);
  const d = pixels.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const v = Math.max(0, Math.min(255, (lum - 128) * 1.18 + 128));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  octx.putImageData(pixels, 0, 0);
  return out;
}

/* Headlines. Words wrapped in *asterisks* are highlighted. */

type Word = { text: string; hi: boolean; gap: boolean };
type Placed = Word & { x: number; w: number };
export type TextLayout = { lines: Placed[][]; size: number; leading: number; weight: number; height: number };
export type TextStyle = { size: number; weight: number; leading: number; upper?: boolean; min?: number };

function parse(text: string, upper = false): Word[][] {
  return text.split('\n').map((paragraph) => {
    const words: Word[] = [];
    let hi = false;
    let current: Word | null = null;
    let gap = false;
    const push = () => {
      if (current?.text) words.push(current);
      current = null;
    };
    for (const ch of upper ? paragraph.toLocaleUpperCase('es') : paragraph) {
      if (ch === '*') {
        push();
        hi = !hi;
      } else if (/\s/.test(ch)) {
        push();
        gap = true;
      } else {
        if (!current) {
          current = { text: '', hi, gap: gap && words.length > 0 };
          gap = false;
        }
        current.text += ch;
      }
    }
    push();
    return words;
  });
}

/**
 * A run of words that should stay on one line. If it doesn't fit, it breaks
 * into `parts` (or into single words as a last resort).
 */
type Unit = { words: Word[]; parts?: Unit[] };

// Spanish press style: these words never end a line; they travel with the next one.
const GLUE = new Set(['a', 'e', 'o', 'u', 'y', 'ni', 'al', 'de', 'del', 'el', 'en', 'la', 'las', 'le', 'les', 'lo', 'los', 'mi', 'por', 'que', 'se', 'su', 'sus', 'tu', 'un', 'una', 'con']);

function toUnits(words: Word[]): Unit[] {
  const runs: Unit[] = [];
  for (const word of words) {
    const last = runs.at(-1);
    if (last && !word.gap) {
      last.words.push(word);
      last.parts?.at(-1)?.words.push(word);
    } else if (last && word.hi && last.words.at(-1)!.hi) {
      last.words.push(word);
      last.parts = [...(last.parts ?? [{ words: last.words.slice(0, -1) }]), { words: [word] }];
    } else {
      runs.push({ words: [word] });
    }
  }
  const units: Unit[] = [];
  for (let i = runs.length - 1; i >= 0; i--) {
    const run = runs[i];
    const next = units[0];
    const glue = next && run.words.length === 1 && !run.words[0].hi && GLUE.has(run.words[0].text.toLocaleLowerCase('es'));
    if (glue) units[0] = { words: [...run.words, ...next.words], parts: [run, next] };
    else units.unshift(run);
  }
  return units;
}

function wrap(units: Unit[][], maxW: number, measure: (t: string) => number, space: number) {
  const lines: Placed[][] = [];
  let fits = true;
  let broken = 0;
  for (const paragraph of units) {
    let line: Placed[] = [];
    let x = 0;
    const widthOf = (u: Unit) => u.words.reduce((sum, word, i) => sum + measure(word.text) + (i && word.gap ? space : 0), 0);
    const place = (u: Unit) => {
      const uw = widthOf(u);
      if (uw > maxW && (u.parts || u.words.length > 1)) {
        broken++;
        return (u.parts ?? u.words.map((word) => ({ words: [word] }))).forEach(place);
      }
      const lead = line.length && u.words[0].gap ? space : 0;
      if (line.length && x + lead + uw > maxW) {
        lines.push(line);
        line = [];
        x = 0;
      }
      if (uw > maxW) fits = false;
      u.words.forEach((word, i) => {
        if (line.length && (i > 0 ? word.gap : u.words[0].gap)) x += space;
        const ww = measure(word.text);
        line.push({ ...word, x, w: ww });
        x += ww;
      });
    };
    paragraph.forEach(place);
    lines.push(line);
  }
  return { lines, fits, broken };
}

export function fitText(ctx: CanvasRenderingContext2D, text: string, w: number, h: number, style: TextStyle): TextLayout {
  const paragraphs = parse(text, style.upper).map(toUnits);
  const min = style.min ?? 12;
  const attempt = (size: number) => {
    ctx.font = font(style.weight, size);
    const widths = new Map<string, number>();
    const measure = (t: string) => widths.get(t) ?? widths.set(t, ctx.measureText(t).width).get(t)!;
    const space = measure(' ');
    const result = wrap(paragraphs, w, measure, space);
    const height = result.lines.length * size * style.leading;
    return { ...result, size, height, measure, space, ok: result.fits && height <= h };
  };

  let best = attempt(style.size);
  while (!best.ok && best.size > min) best = attempt(best.size - 2);

  // Shrinking a little is better than splitting a highlight or stranding a short word.
  if (best.ok && best.broken > 0) {
    for (let size = best.size - 2; size >= Math.max(min, best.size * 0.85); size -= 2) {
      const candidate = attempt(size);
      if (candidate.ok && candidate.broken === 0) {
        best = candidate;
        break;
      }
    }
  }
  ctx.font = font(style.weight, best.size);

  let lines = best.lines;
  // Balance: the narrowest measure that keeps the same lines count and breaks.
  if (best.ok && lines.length > 1) {
    let lo = w * 0.5;
    let hi = w;
    while (hi - lo > 4) {
      const mid = (lo + hi) / 2;
      const r = wrap(paragraphs, mid, best.measure, best.space);
      if (r.fits && r.lines.length <= lines.length && r.broken <= best.broken) hi = mid;
      else lo = mid;
    }
    lines = wrap(paragraphs, hi, best.measure, best.space).lines;
  }
  return { lines, size: best.size, leading: style.leading, weight: style.weight, height: best.height };
}

type Ink = { ink: string; hiFill?: string; hiInk?: string };

export function drawText(ctx: CanvasRenderingContext2D, layout: TextLayout, x: number, y: number, { ink, hiFill, hiInk }: Ink) {
  const { size, leading } = layout;
  ctx.font = font(layout.weight, size);
  ctx.textBaseline = 'alphabetic';
  const pad = size * 0.12;
  layout.lines.forEach((line, i) => {
    const baseline = y + size * (0.9 + i * leading);
    if (hiFill) {
      ctx.fillStyle = hiFill;
      for (let start = 0; start < line.length; start++) {
        if (!line[start].hi) continue;
        let end = start;
        while (end + 1 < line.length && line[end + 1].hi) end++;
        const left = Math.max(0, line[start].x - pad);
        const right = line[end].x + line[end].w + pad;
        ctx.fillRect(x + left, baseline - size * 0.84, right - left, size * 1.02);
        start = end;
      }
    }
    for (const word of line) {
      ctx.fillStyle = word.hi && hiInk ? hiInk : ink;
      ctx.fillText(word.text, x + word.x, baseline);
    }
  });
}

type HeadlineBox = Box & { size: number; weight: number; valign?: 'top' | 'center' };

export function drawHeadline(ctx: CanvasRenderingContext2D, box: HeadlineBox, text: string, colors: Ink) {
  const layout = fitText(ctx, text, box.w, box.h, { size: box.size, weight: box.weight, leading: 1.08 });
  const offset = box.valign === 'center' ? Math.max(0, (box.h - layout.height) / 2) : 0;
  drawText(ctx, layout, box.x, box.y + offset, colors);
}
