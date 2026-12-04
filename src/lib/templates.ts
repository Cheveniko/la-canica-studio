import { type BoldTemplate, boldTemplates, drawBold, isBold } from './bold';
import {
  type Box,
  type Crop,
  drawHeadline,
  drawLogo,
  drawPhoto,
  font,
  height,
  logoWidth,
  palette,
  width,
} from './canvas';

export { clamp, cover, height, palette, width } from './canvas';
export { isBold } from './bold';
export type { Box, Crop } from './canvas';

export const sampleHeadline = 'Ecuador inaugura otro lunes sin previo aviso';
export const headlineLimit = 220;

type Colors = {
  paper: string;
  ink: string;
  /** Logo color: ink or white for contrast; deep blue only on paper */
  logo: string;
};
type Headline = Box & { size: number; weight: number };
export type Tone = 'claro' | 'oscuro';
type ClassicColors = Colors & { accent: string };
type Classic = ClassicColors & {
  layout: 'classic';
  id: string;
  name: string;
  /** Colors for each tone; the top-level colors are the default tone */
  tones: Record<Tone, ClassicColors>;
  tone: Tone;
  photo: Box;
  headline: Headline;
  label?: string;
  mark: { x: number; y: number };
  footer: { x: number; y: number };
};
/** Solid background from `backgrounds`, big headline, logo in the bottom-right corner. */
type Statement = Colors & {
  layout: 'statement';
  id: string;
  name: string;
  photo: Box;
  photoShape: 'circle' | 'rect';
  /** Headline area when the post has a photo */
  headline: Headline;
  /** Headline area for text-only posts; omit to keep the photo slot */
  textOnly?: Headline;
  logoY: number;
};
export type Template = Classic | Statement | BoldTemplate;
export type Background = Colors & { id: string; name: string };

export const backgrounds: Background[] = [
  { id: 'papel', name: 'Papel', paper: palette.papel, ink: palette.tinta, logo: palette.celesteHondo },
  { id: 'tinta', name: 'Tinta', paper: palette.tinta, ink: palette.blanco, logo: palette.blanco },
  { id: 'amarillo', name: 'Amarillo', paper: palette.amarillo, ink: palette.tinta, logo: palette.tinta },
  { id: 'coral', name: 'Coral', paper: palette.coral, ink: palette.tinta, logo: palette.tinta },
  { id: 'lima', name: 'Lima', paper: palette.lima, ink: palette.tinta, logo: palette.tinta },
  { id: 'rosa', name: 'Rosa', paper: palette.rosa, ink: palette.tinta, logo: palette.tinta },
  { id: 'celeste', name: 'Celeste', paper: palette.celeste, ink: palette.tinta, logo: palette.tinta },
];

const colorsOf = ({ paper, ink, logo }: Background): Colors => ({ paper, ink, logo });
const backgroundColors = (id: string) => colorsOf(backgrounds.find((b) => b.id === id)!);
const PAD = 80;
const LOGO_H = 56;

const editorialTones: Record<Tone, ClassicColors> = {
  claro: { paper: palette.papel, ink: palette.tinta, accent: palette.celesteVidrio, logo: palette.celesteHondo },
  oscuro: { paper: palette.tinta, ink: palette.blanco, accent: '#1B2536', logo: palette.blanco },
};
const breakingTones: Record<Tone, ClassicColors> = {
  claro: { paper: palette.blanco, ink: palette.tinta, accent: palette.coral, logo: palette.tinta },
  oscuro: { paper: palette.tinta, ink: palette.blanco, accent: palette.coral, logo: palette.blanco },
};

export const templates: Template[] = [
  {
    layout: 'classic', id: 'editorial', name: 'Editorial', tones: editorialTones, tone: 'claro', ...editorialTones.claro,
    photo: { x: 0, y: 156, w: width, h: 570 },
    headline: { x: 56, y: 790, w: 968, h: 425, size: 124, weight: 800 },
    mark: { x: 56, y: 51 }, footer: { x: 56, y: 1262 }
  },
  {
    layout: 'classic', id: 'breaking', name: 'Última hora', tones: breakingTones, tone: 'oscuro', ...breakingTones.oscuro,
    photo: { x: 0, y: 145, w: 1080, h: 590 },
    headline: { x: 56, y: 876, w: 968, h: 335, size: 112, weight: 800 },
    label: 'ÚLTIMA HORA', mark: { x: 56, y: 48 }, footer: { x: 56, y: 1262 }
  },
  {
    layout: 'statement', id: 'titular-foto', name: 'Titular + foto', ...backgroundColors('tinta'),
    photo: { x: PAD, y: 650, w: width - PAD * 2, h: 470 }, photoShape: 'rect',
    headline: { x: PAD, y: 110, w: width - PAD * 2, h: 480, size: 120, weight: 800 },
    logoY: height - PAD - LOGO_H,
  },
  {
    layout: 'statement', id: 'titular', name: 'Titular', ...backgroundColors('papel'),
    photo: { x: PAD, y: height - PAD - 400, w: 400, h: 400 }, photoShape: 'circle',
    headline: { x: PAD, y: 110, w: width - PAD * 2, h: 700, size: 130, weight: 800 },
    textOnly: { x: PAD, y: 110, w: width - PAD * 2, h: 1000, size: 140, weight: 800 },
    logoY: height - PAD - LOGO_H,
  },
  ...boldTemplates,
];

export type Format = 'post' | 'historia';
export const formats: Record<Format, { name: string; height: number }> = {
  post: { name: 'Post', height },
  historia: { name: 'Historia', height: 1920 },
};

// Stories keep clear of Instagram's profile bar (top) and reply bar (bottom).
const STORY_TOP = 200;
const STORY_BOTTOM = 260;
const STORY_PHOTO_GROWTH = formats.historia.height - height - STORY_TOP - 200;

/** Template geometry for a format. Bold templates only exist as posts. */
export function layoutFor(template: Template, format: Format): Template {
  if (format === 'post' || isBold(template)) return template;
  const storyH = formats.historia.height;
  if (template.layout === 'classic') {
    const shift = STORY_TOP + STORY_PHOTO_GROWTH;
    return {
      ...template,
      mark: { ...template.mark, y: template.mark.y + STORY_TOP },
      photo: { ...template.photo, y: template.photo.y + STORY_TOP, h: template.photo.h + STORY_PHOTO_GROWTH },
      headline: { ...template.headline, y: template.headline.y + shift },
      footer: { ...template.footer, y: template.footer.y + shift },
    };
  }
  const top = 110 + STORY_TOP;
  const logoY = storyH - STORY_BOTTOM - LOGO_H;
  if (template.photoShape === 'circle') {
    return {
      ...template,
      photo: { ...template.photo, y: logoY + LOGO_H - template.photo.h },
      headline: { ...template.headline, y: top, h: 760 },
      textOnly: template.textOnly && { ...template.textOnly, y: top, h: logoY - 90 - top },
      logoY,
    };
  }
  return {
    ...template,
    headline: { ...template.headline, y: top, h: 560 },
    photo: { ...template.photo, y: top + 620, h: 560 },
    logoY,
  };
}

function drawStatement(ctx: CanvasRenderingContext2D, template: Statement, text: string, image: HTMLImageElement | null, crop: Crop, canvasH: number) {
  ctx.fillStyle = template.paper;
  ctx.fillRect(0, 0, width, canvasH);
  const textOnly = !image && template.textOnly;
  if (!textOnly) drawPhoto(ctx, template.photo, `${template.ink}1A`, image, crop, { shape: template.photoShape });
  const highlight = template.paper === palette.amarillo ? palette.blanco : palette.amarillo;
  drawHeadline(ctx, textOnly || template.headline, text, { ink: template.ink, hiFill: highlight, hiInk: palette.tinta });
  drawLogo(ctx, width - PAD - logoWidth(LOGO_H), template.logoY, LOGO_H, template.logo, template.paper);
}

function drawClassic(ctx: CanvasRenderingContext2D, template: Classic, text: string, image: HTMLImageElement | null, crop: Crop, canvasH: number) {
  ctx.fillStyle = template.paper;
  ctx.fillRect(0, 0, width, canvasH);
  drawPhoto(ctx, template.photo, template.accent, image, crop);
  const { x, y } = template.mark;
  drawLogo(ctx, x, y - 6, 62, template.logo, template.paper);

  if (template.label) {
    ctx.fillStyle = template.accent;
    const labelY = template.photo.y + template.photo.h + 43;
    ctx.fillRect(x, labelY, 295, 59);
    ctx.fillStyle = palette.tinta;
    ctx.textBaseline = 'middle';
    ctx.font = font(800, 30);
    ctx.fillText(template.label, x + 18, labelY + 30);
  }

  drawHeadline(ctx, template.headline, text, { ink: template.ink, hiFill: palette.amarillo, hiInk: palette.tinta });
  const footer = template.footer;
  ctx.fillStyle = template.ink;
  ctx.fillRect(footer.x, footer.y - 22, width - footer.x * 2, 2);
  ctx.textBaseline = 'middle';
  ctx.font = font(600, 26);
  ctx.fillText('@lacanica.ec', footer.x, footer.y + 15);
}

type Options = { background?: Background; tone?: Tone; canvasH?: number };

/** `template` must already be laid out for the format (see `layoutFor`). */
export function drawPost(canvas: HTMLCanvasElement, template: Template, text: string, image: HTMLImageElement | null, crop: Crop, { background, tone, canvasH = height }: Options = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  if (template.layout === 'statement') {
    drawStatement(ctx, background ? { ...template, ...colorsOf(background) } : template, text, image, crop, canvasH);
  } else if (template.layout === 'classic') {
    drawClassic(ctx, tone ? { ...template, ...template.tones[tone] } : template, text, image, crop, canvasH);
  } else {
    drawBold(ctx, template, text, image, crop);
  }
}
