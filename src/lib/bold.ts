import {
  type Box,
  type Crop,
  drawLogo,
  drawMarble,
  drawPhoto,
  drawText,
  fitText,
  font,
  height,
  logoWidth,
  palette,
  today,
  width,
} from './canvas';

type Base = { id: string; name: string; photo: Box; paper: string };
export type BoldTemplate = Base & { layout: 'tv' | 'extra' | 'clipping' | 'bulletin' };
export const isBold = (t: { layout: string }): t is BoldTemplate => ['tv', 'extra', 'clipping', 'bulletin'].includes(t.layout);

export const boldTemplates: BoldTemplate[] = [
  { layout: 'tv', id: 'noticiero', name: 'Noticiero', paper: palette.tinta, photo: { x: 0, y: 0, w: width, h: height } },
  { layout: 'extra', id: 'extra', name: 'Extra', paper: palette.amarillo, photo: { x: 90, y: 740, w: 900, h: 460 } },
  { layout: 'clipping', id: 'recorte', name: 'Recorte', paper: palette.celeste, photo: { x: 120, y: 650, w: 840, h: 380 } },
  { layout: 'bulletin', id: 'comunicado', name: 'Comunicado', paper: palette.blanco, photo: { x: 56, y: 720, w: 968, h: 380 } },
];

const TICKER = 'Dólar se mantiene en un dólar  •  Quito: 14 °C y garúa  •  Se buscan panas en Guayaquil  •  Bache cumple 10 años  •  ';

type Draw = (ctx: CanvasRenderingContext2D, t: BoldTemplate, text: string, image: HTMLImageElement | null, crop: Crop) => void;

const tv: Draw = (ctx, t, text, image, crop) => {
  drawPhoto(ctx, t.photo, '#1B2536', image, crop);

  ctx.save();
  ctx.shadowColor = 'rgba(11, 18, 32, 0.5)';
  ctx.shadowBlur = 16;
  drawLogo(ctx, 56, 56, 50, palette.blanco, 'transparent');
  ctx.restore();

  ctx.font = font(800, 26);
  const live = 'EN VIVO';
  const liveW = ctx.measureText(live).width + 76;
  ctx.fillStyle = palette.tinta;
  ctx.beginPath();
  ctx.roundRect(width - 56 - liveW, 56, liveW, 52, 26);
  ctx.fill();
  ctx.fillStyle = palette.coral;
  ctx.beginPath();
  ctx.arc(width - 56 - liveW + 32, 82, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.blanco;
  ctx.textBaseline = 'middle';
  ctx.fillText(live, width - 56 - liveW + 52, 83);

  const tickerH = 72;
  const tickerY = height - tickerH;
  const layout = fitText(ctx, text, 940, 300, { size: 72, weight: 800, leading: 1.05, min: 36 });
  const boxH = layout.height + 60;
  const boxY = tickerY - 24 - boxH;
  ctx.fillStyle = palette.blanco;
  ctx.fillRect(0, boxY, 1032, boxH);
  ctx.fillStyle = palette.celeste;
  ctx.fillRect(0, boxY, 16, boxH);
  drawText(ctx, layout, 56, boxY + 30, { ink: palette.tinta, hiFill: palette.amarillo });

  const labelH = 60;
  const labelY = boxY - labelH;
  ctx.font = font(800, 30);
  const label = 'ÚLTIMA HORA';
  const labelW = ctx.measureText(label).width + 64;
  ctx.fillStyle = palette.coral;
  ctx.fillRect(0, labelY, labelW, labelH);
  ctx.fillStyle = palette.tinta;
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 40, labelY + labelH / 2 + 2);
  const { time } = today();
  ctx.font = font(700, 30);
  const timeW = ctx.measureText(time).width + 48;
  ctx.fillStyle = palette.tinta;
  ctx.fillRect(labelW, labelY, timeW, labelH);
  ctx.fillStyle = palette.blanco;
  ctx.fillText(time, labelW + 24, labelY + labelH / 2 + 2);

  ctx.fillStyle = palette.tinta;
  ctx.fillRect(0, tickerY, width, tickerH);
  ctx.fillStyle = palette.celeste;
  ctx.fillRect(0, tickerY, 236, tickerH);
  ctx.fillStyle = palette.tinta;
  ctx.font = font(800, 26);
  ctx.fillText('LA CANICA', 40, tickerY + tickerH / 2 + 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(236, tickerY, width - 236, tickerH);
  ctx.clip();
  ctx.fillStyle = palette.blanco;
  ctx.font = font(600, 26);
  ctx.fillText(TICKER + TICKER, 264, tickerY + tickerH / 2 + 2);
  ctx.restore();
};

const extra: Draw = (ctx, t, text, image, crop) => {
  ctx.fillStyle = t.paper;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = palette.tinta;
  ctx.fillRect(0, 0, width, 124);
  ctx.fillStyle = palette.amarillo;
  ctx.textBaseline = 'alphabetic';
  ctx.font = font(900, 104);
  ctx.fillText('¡EXTRA!', 48, 102);
  drawLogo(ctx, width - 56 - logoWidth(42), 41, 42, palette.celeste, palette.tinta);

  const { date } = today();
  ctx.fillStyle = palette.tinta;
  ctx.font = font(700, 22);
  ctx.textBaseline = 'middle';
  ctx.fillText(`QUITO · ${date.toLocaleUpperCase('es')}`, 56, 162);
  ctx.textAlign = 'right';
  ctx.fillText('EDICIÓN VESPERTINA', width - 56, 162);
  ctx.textAlign = 'left';
  ctx.fillRect(56, 186, width - 112, 4);

  const layout = fitText(ctx, text, width - 112, 490, { size: 150, weight: 900, leading: 0.94, upper: true, min: 48 });
  drawText(ctx, layout, 56, 214, { ink: palette.tinta, hiFill: palette.tinta, hiInk: palette.amarillo });

  const box = t.photo;
  ctx.save();
  ctx.translate(box.x + box.w / 2, box.y + box.h / 2);
  ctx.rotate((-2 * Math.PI) / 180);
  ctx.translate(-(box.x + box.w / 2), -(box.y + box.h / 2));
  ctx.fillStyle = palette.tinta;
  ctx.fillRect(box.x - 12, box.y - 12, box.w + 24, box.h + 24);
  drawPhoto(ctx, box, palette.papel, image, crop);
  ctx.restore();

  ctx.save();
  ctx.translate(924, 742);
  ctx.rotate((12 * Math.PI) / 180);
  ctx.fillStyle = palette.coral;
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.blanco;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.arc(0, 0, 94, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = palette.blanco;
  ctx.font = font(900, 40);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('¡NO ES', 0, -20);
  ctx.fillText('BROMA!', 0, 24);
  ctx.restore();
  ctx.textAlign = 'left';

  ctx.fillStyle = palette.tinta;
  ctx.fillRect(56, 1256, width - 112, 4);
  ctx.font = font(800, 26);
  ctx.textBaseline = 'middle';
  ctx.fillText('@lacanica.ec', 56, 1300);
  ctx.textAlign = 'right';
  ctx.font = font(700, 22);
  ctx.fillText('NOTICIAS QUE NO PASARON', width - 56, 1300);
  ctx.textAlign = 'left';
};

const noise = (i: number) => {
  const v = Math.sin(i * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

function textBars(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, bottom: number, columns: number, seed: number) {
  const gutter = 30;
  const colW = (w - gutter * (columns - 1)) / columns;
  ctx.fillStyle = palette.tinta;
  ctx.globalAlpha = 0.16;
  for (let c = 0; c < columns; c++) {
    let line = 0;
    for (let ly = y; ly + 9 <= bottom; ly += 22, line++) {
      const r = noise(seed + c * 97 + line);
      const lineW = r < 0.12 ? colW * (0.3 + r * 2) : colW * (0.86 + r * 0.14);
      ctx.beginPath();
      ctx.roundRect(x + c * (colW + gutter), ly, Math.min(lineW, colW), 9, 4.5);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

const clipping: Draw = (ctx, t, text, image, crop) => {
  ctx.fillStyle = t.paper;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate((-1.6 * Math.PI) / 180);
  ctx.translate(-width / 2, -height / 2);

  const sx = 70;
  const sy = 80;
  const sw = 940;
  const bottom = 1262;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx + sw, sy);
  const teeth = 46;
  for (let i = teeth; i >= 0; i--) ctx.lineTo(sx + (sw * i) / teeth, bottom + (noise(i) - 0.5) * 18);
  ctx.closePath();
  ctx.save();
  ctx.shadowColor = 'rgba(11, 18, 32, 0.3)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = palette.papel;
  ctx.fill();
  ctx.restore();

  const left = 120;
  const inner = 840;
  drawLogo(ctx, width / 2 - logoWidth(58) / 2, 118, 58, palette.tinta, palette.papel);
  ctx.fillStyle = palette.tinta;
  ctx.fillRect(left, 204, inner, 4);
  ctx.fillRect(left, 212, inner, 1.5);
  const { date } = today();
  ctx.fillStyle = palette.grafito;
  ctx.font = font(500, 21);
  ctx.textBaseline = 'middle';
  ctx.fillText(`Quito, ${date}`, left, 236);
  ctx.textAlign = 'right';
  ctx.fillText('Año 3 · Nº 1.234 · $0,50', left + inner, 236);
  ctx.textAlign = 'left';
  ctx.fillStyle = palette.tinta;
  ctx.fillRect(left, 258, inner, 1.5);

  ctx.fillStyle = palette.celesteHondo;
  ctx.font = font(800, 22);
  ctx.fillText('NACIONALES', left, 298);

  const layout = fitText(ctx, text, inner, 300, { size: 96, weight: 800, leading: 1.02, min: 40 });
  drawText(ctx, layout, left, 322, { ink: palette.tinta, hiFill: palette.amarillo });

  drawPhoto(ctx, t.photo, '#E4E0D7', image, crop, { grayscale: true });
  ctx.fillStyle = palette.grafito;
  ctx.font = font(500, 19);
  ctx.textBaseline = 'middle';
  ctx.fillText('Foto: Archivo La Canica', left, t.photo.y + t.photo.h + 24);
  textBars(ctx, left, t.photo.y + t.photo.h + 56, inner, 1218, 3, 7);
  ctx.restore();
};

function sealText(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, text: string) {
  ctx.font = font(700, 13);
  ctx.fillStyle = palette.tinta;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const total = [...text].reduce((sum, ch) => sum + ctx.measureText(ch).width + 1.2, 0);
  let angle = -Math.PI / 2 - total / radius / 2;
  for (const ch of text) {
    const w = ctx.measureText(ch).width + 1.2;
    angle += w / radius / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    angle += w / radius / 2;
  }
  ctx.textAlign = 'left';
}

const bulletin: Draw = (ctx, t, text, image, crop) => {
  ctx.fillStyle = t.paper;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = palette.amarillo;
  ctx.fillRect(0, 0, width, 24);
  ctx.fillStyle = palette.celesteHondo;
  ctx.fillRect(0, 24, width, 12);
  ctx.fillStyle = palette.coral;
  ctx.fillRect(0, 36, width, 12);

  const cx = 130;
  const cy = 158;
  ctx.strokeStyle = palette.tinta;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, Math.PI * 2);
  ctx.stroke();
  sealText(ctx, cx, cy, 62, 'REPÚBLICA DE LA CANICA ★ NOTICIAS ★ ');
  drawMarble(ctx, cx - 38, cy - 38, 76, palette.celesteHondo, palette.blanco);

  ctx.fillStyle = palette.tinta;
  ctx.font = font(800, 30);
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('REPÚBLICA DE LA CANICA', 236, 150);
  ctx.fillStyle = palette.grafito;
  ctx.font = font(500, 22);
  ctx.fillText('Secretaría Nacional de Noticias que No Pasaron', 236, 186);
  ctx.fillStyle = palette.tinta;
  ctx.fillRect(56, 254, width - 112, 2);

  ctx.font = font(800, 24);
  const label = 'COMUNICADO OFICIAL';
  const labelW = ctx.measureText(label).width + 40;
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 284, labelW, 50);
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 76, 311);
  const { date } = today();
  ctx.textAlign = 'right';
  ctx.font = font(700, 22);
  ctx.fillText('Nº 0427-2026', width - 56, 298);
  ctx.fillStyle = palette.grafito;
  ctx.font = font(500, 20);
  ctx.fillText(`Quito, ${date}`, width - 56, 326);
  ctx.textAlign = 'left';

  const layout = fitText(ctx, text, width - 112, 330, { size: 92, weight: 800, leading: 1.04, min: 40 });
  drawText(ctx, layout, 56, 366, { ink: palette.tinta, hiFill: palette.amarillo });

  if (image) drawPhoto(ctx, t.photo, palette.papel, image, crop);
  else textBars(ctx, 56, 736, width - 112, 1090, 2, 3);

  ctx.strokeStyle = palette.celesteHondo;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(74, 1196);
  ctx.bezierCurveTo(110, 1120, 132, 1230, 158, 1176);
  ctx.bezierCurveTo(176, 1138, 190, 1206, 214, 1182);
  ctx.bezierCurveTo(236, 1160, 250, 1200, 276, 1178);
  ctx.bezierCurveTo(300, 1158, 318, 1186, 350, 1170);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = palette.tinta;
  ctx.fillRect(56, 1222, 330, 1.5);
  ctx.font = font(700, 22);
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Lcdo. Canico Pérez', 56, 1256);
  ctx.fillStyle = palette.grafito;
  ctx.font = font(500, 19);
  ctx.fillText('Vocero oficial', 56, 1284);

  ctx.save();
  ctx.translate(840, 1200);
  ctx.rotate((-13 * Math.PI) / 180);
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = palette.coral;
  ctx.fillStyle = palette.coral;
  ctx.lineWidth = 6;
  ctx.strokeRect(-170, -62, 340, 124);
  ctx.lineWidth = 2;
  ctx.strokeRect(-158, -50, 316, 100);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(900, 54);
  ctx.fillText('APROBADO', 0, -6);
  ctx.font = font(800, 17);
  ctx.fillText('SIN LEER', 0, 34);
  ctx.restore();
  ctx.textAlign = 'left';

  ctx.fillStyle = palette.grafito;
  ctx.font = font(600, 20);
  ctx.textBaseline = 'middle';
  ctx.fillText('@lacanica.ec', 56, 1322);
};

const draws: Record<BoldTemplate['layout'], Draw> = { tv, extra, clipping, bulletin };

export function drawBold(ctx: CanvasRenderingContext2D, t: BoldTemplate, text: string, image: HTMLImageElement | null, crop: Crop) {
  ctx.save();
  draws[t.layout](ctx, t, text, image, crop);
  ctx.restore();
}
