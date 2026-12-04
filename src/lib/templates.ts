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
  shortDate,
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
type Headline = Box & { size: number; weight: number; valign?: 'top' | 'center' };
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
  /** Defaults to just below the photo */
  labelY?: number;
  mark: { x: number; y: number };
  footer: { x: number; y: number };
  /** Logo sits in the footer row next to the handle instead of at `mark` */
  footerLogo?: boolean;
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
    photo: { x: 0, y: 0, w: width, h: 720 },
    headline: { x: 56, y: 790, w: 968, h: 420, size: 124, weight: 800 },
    mark: { x: 56, y: 51 }, footer: { x: 56, y: 1262 }, footerLogo: true
  },
  {
    layout: 'classic', id: 'breaking', name: 'Última hora', tones: breakingTones, tone: 'oscuro', ...breakingTones.oscuro,
    photo: { x: 0, y: 0, w: width, h: 735 },
    headline: { x: 56, y: 805, w: 968, h: 405, size: 112, weight: 800 },
    label: 'ÚLTIMA HORA', labelY: 705, mark: { x: 56, y: 48 }, footer: { x: 56, y: 1262 }, footerLogo: true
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
// Story safe zone: Instagram covers ~250px at the top and ~260px at the bottom.
const STORY_SAFE_TOP = 250;
const STORY_LOGO_Y = 1920 - 260 - LOGO_H;

/** Template geometry for a format. Bold templates only exist as posts. */
export function layoutFor(template: Template, format: Format): Template {
  if (format === 'post' || isBold(template)) return template;
  if (template.layout === 'classic') {
    // Photo bleeds to the top edge; logo moves to a closing row with the handle.
    const photo = { x: 0, y: 0, w: width, h: 1040 };
    return {
      ...template,
      photo,
      labelY: photo.h - 30,
      headline: { ...template.headline, y: 1110, h: 400 },
      footer: { ...template.footer, y: 1600 },
      footerLogo: true,
    };
  }
  if (template.photoShape === 'circle') {
    return {
      ...template,
      photo: { x: PAD, y: STORY_SAFE_TOP, w: 520, h: 520 },
      headline: { ...template.headline, y: 840, h: 680 },
      textOnly: template.textOnly && {
        ...template.textOnly, y: STORY_SAFE_TOP, h: STORY_LOGO_Y - 80 - STORY_SAFE_TOP, size: 150, valign: 'center',
      },
      logoY: STORY_LOGO_Y,
    };
  }
  // Image first, then headline: the natural reading order on a vertical screen.
  return {
    ...template,
    photo: { ...template.photo, y: STORY_SAFE_TOP, h: 830 },
    headline: { ...template.headline, y: 1140, h: 400 },
    logoY: STORY_LOGO_Y,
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
  ctx.fillStyle = template.ink;
  ctx.font = font(500, 26);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(shortDate(), width - PAD, template.logoY - 22);
  ctx.textAlign = 'left';
}

function drawClassic(ctx: CanvasRenderingContext2D, template: Classic, text: string, image: HTMLImageElement | null, crop: Crop, canvasH: number) {
  ctx.fillStyle = template.paper;
  ctx.fillRect(0, 0, width, canvasH);
  drawPhoto(ctx, template.photo, template.accent, image, crop);
  const { x, y } = template.mark;
  if (!template.footerLogo) drawLogo(ctx, x, y - 6, 62, template.logo, template.paper);

  if (template.label) {
    ctx.fillStyle = template.accent;
    const labelY = template.labelY ?? template.photo.y + template.photo.h + 43;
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
  if (template.footerLogo) {
    const mid = footer.y + 15;
    const logo = 34;
    drawLogo(ctx, footer.x, mid - logo / 2, logo, template.logo, template.paper);
    ctx.fillStyle = template.ink;
    ctx.font = font(500, 26);
    ctx.textAlign = 'right';
    ctx.fillText(shortDate(), width - footer.x, mid);
    ctx.textAlign = 'left';
  } else {
    ctx.fillText('@lacanica.ec', footer.x, footer.y + 15);
  }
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
