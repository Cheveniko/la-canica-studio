import { type BoldTemplate, boldTemplates, drawBold } from './bold';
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
  /** Logo color on this background (see /paleta for the contrast rules) */
  logo: string;
};
type Headline = Box & { size: number; weight: number };
type Classic = Colors & {
  layout: 'classic';
  id: string;
  name: string;
  accent: string;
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
  photoShape: 'circle' | 'rounded';
  /** Headline area when the post has a photo */
  headline: Headline;
  /** Headline area for text-only posts; omit to keep the photo slot */
  textOnly?: Headline;
};
export type Template = Classic | Statement | BoldTemplate;
export type Background = Colors & { id: string; name: string };

export const backgrounds: Background[] = [
  { id: 'celeste', name: 'Celeste', paper: palette.celeste, ink: palette.tinta, logo: palette.tinta },
  { id: 'tinta', name: 'Tinta', paper: palette.tinta, ink: palette.blanco, logo: palette.celeste },
  { id: 'amarillo', name: 'Amarillo', paper: palette.amarillo, ink: palette.tinta, logo: palette.tinta },
  { id: 'coral', name: 'Coral', paper: palette.coral, ink: palette.tinta, logo: palette.tinta },
  { id: 'lima', name: 'Lima', paper: palette.lima, ink: palette.tinta, logo: palette.tinta },
  { id: 'rosa', name: 'Rosa', paper: palette.rosa, ink: palette.tinta, logo: palette.tinta },
  { id: 'papel', name: 'Papel', paper: palette.papel, ink: palette.tinta, logo: palette.celesteHondo },
];

const colorsOf = ({ paper, ink, logo }: Background): Colors => ({ paper, ink, logo });
const PAD = 80;
const LOGO_H = 56;

export const templates: Template[] = [
  {
    layout: 'classic', id: 'editorial', name: 'Editorial', paper: palette.papel, ink: palette.tinta, accent: palette.celesteVidrio, logo: palette.celesteHondo,
    photo: { x: 56, y: 156, w: 968, h: 570 },
    headline: { x: 56, y: 790, w: 968, h: 425, size: 124, weight: 800 },
    mark: { x: 56, y: 51 }, footer: { x: 56, y: 1262 }
  },
  {
    layout: 'classic', id: 'breaking', name: 'Última hora', paper: palette.tinta, ink: palette.blanco, accent: palette.coral, logo: palette.celeste,
    photo: { x: 0, y: 145, w: 1080, h: 590 },
    headline: { x: 56, y: 876, w: 968, h: 335, size: 112, weight: 800 },
    label: 'ÚLTIMA HORA', mark: { x: 56, y: 48 }, footer: { x: 56, y: 1262 }
  },
  {
    layout: 'statement', id: 'titular', name: 'Titular', ...colorsOf(backgrounds[0]),
    photo: { x: PAD, y: height - PAD - 400, w: 400, h: 400 }, photoShape: 'circle',
    headline: { x: PAD, y: 110, w: width - PAD * 2, h: 700, size: 130, weight: 800 },
    textOnly: { x: PAD, y: 110, w: width - PAD * 2, h: 1000, size: 140, weight: 800 },
  },
  {
    layout: 'statement', id: 'titular-foto', name: 'Titular + foto', ...colorsOf(backgrounds[1]),
    photo: { x: PAD, y: 650, w: width - PAD * 2, h: 470 }, photoShape: 'rounded',
    headline: { x: PAD, y: 110, w: width - PAD * 2, h: 480, size: 120, weight: 800 },
  },
  {
    layout: 'classic', id: 'minimal', name: 'Celeste', paper: palette.celeste, ink: palette.tinta, accent: palette.celesteVidrio, logo: palette.tinta,
    photo: { x: 86, y: 165, w: 908, h: 710 },
    headline: { x: 86, y: 925, w: 908, h: 290, size: 94, weight: 700 },
    mark: { x: 86, y: 51 }, footer: { x: 86, y: 1262 }
  },
  ...boldTemplates,
];

function drawStatement(ctx: CanvasRenderingContext2D, template: Statement, text: string, image: HTMLImageElement | null, crop: Crop) {
  ctx.fillStyle = template.paper;
  ctx.fillRect(0, 0, width, height);
  const textOnly = !image && template.textOnly;
  if (!textOnly) drawPhoto(ctx, template.photo, `${template.ink}1A`, image, crop, { shape: template.photoShape });
  const highlight = template.paper === palette.amarillo ? palette.blanco : palette.amarillo;
  drawHeadline(ctx, textOnly || template.headline, text, { ink: template.ink, hiFill: highlight, hiInk: palette.tinta });
  drawLogo(ctx, width - PAD - logoWidth(LOGO_H), height - PAD - LOGO_H, LOGO_H, template.logo, template.paper);
}

function drawClassic(ctx: CanvasRenderingContext2D, template: Classic, text: string, image: HTMLImageElement | null, crop: Crop) {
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
    ctx.font = font(800, 30);
    ctx.fillText(template.label, x + 18, 808);
  }

  drawHeadline(ctx, template.headline, text, { ink: template.ink, hiFill: palette.amarillo, hiInk: palette.tinta });
  const footer = template.footer;
  ctx.fillStyle = template.ink;
  ctx.fillRect(footer.x, footer.y - 22, width - footer.x * 2, 2);
  ctx.textBaseline = 'middle';
  ctx.font = font(600, 26);
  ctx.fillText('@lacanica.ec', footer.x, footer.y + 15);
}

export function drawPost(canvas: HTMLCanvasElement, template: Template, text: string, image: HTMLImageElement | null, crop: Crop, background?: Background) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  if (template.layout === 'statement') {
    drawStatement(ctx, background ? { ...template, ...colorsOf(background) } : template, text, image, crop);
  } else if (template.layout === 'classic') {
    drawClassic(ctx, template, text, image, crop);
  } else {
    drawBold(ctx, template, text, image, crop);
  }
}
