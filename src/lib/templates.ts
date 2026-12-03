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
  photo: Box;
  headline: Box & { size: number; font: string };
  label?: string;
  mark: { x: number; y: number };
  footer: { x: number; y: number };
};

export const templates: Template[] = [
  {
    id: 'editorial', name: 'Editorial', paper: '#dedfa8', ink: '#212517', accent: '#333b23',
    photo: { x: 56, y: 156, w: 968, h: 570 },
    headline: { x: 56, y: 790, w: 968, h: 425, size: 124, font: 'bold Georgia, serif' },
    mark: { x: 56, y: 51 }, footer: { x: 56, y: 1262 }
  },
  {
    id: 'breaking', name: 'Última hora', paper: '#252321', ink: '#fff8e9', accent: '#f36c50',
    photo: { x: 0, y: 145, w: 1080, h: 590 },
    headline: { x: 56, y: 876, w: 968, h: 335, size: 112, font: '900 system-ui, sans-serif' },
    label: 'ÚLTIMA HORA', mark: { x: 56, y: 48 }, footer: { x: 56, y: 1262 }
  },
  {
    id: 'minimal', name: 'Minimal', paper: '#f5ecde', ink: '#28241f', accent: '#855446',
    photo: { x: 86, y: 165, w: 908, h: 710 },
    headline: { x: 86, y: 925, w: 908, h: 290, size: 94, font: '700 system-ui, sans-serif' },
    mark: { x: 86, y: 51 }, footer: { x: 86, y: 1262 }
  }
];

export type Crop = { x: number; y: number; zoom: number };
export const clamp = (value: number) => Math.min(1, Math.max(-1, value));

export function cover(box: Box, image: HTMLImageElement, zoom: number) {
  const scale = Math.max(box.w / image.naturalWidth, box.h / image.naturalHeight) * zoom;
  return { w: image.naturalWidth * scale, h: image.naturalHeight * scale };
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
    ctx.fillStyle = color;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    const unit = Math.min(box.w, box.h);
    const centerX = box.x + box.w * 0.5;
    const centerY = box.y + box.h * 0.5;
    ctx.translate(centerX, centerY);
    ctx.rotate(-0.4);
    ctx.strokeStyle = '#fff8e9';
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2.5;
    for (const radius of [0.21, 0.30, 0.39, 0.48]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, unit * radius * 1.6, unit * radius * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f2ecc9';
    ctx.beginPath();
    ctx.arc(0, 0, unit * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, unit * 0.17, unit * 0.049, 0, 0, Math.PI * 2);
    ctx.fill();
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
  ctx.fillStyle = template.ink;
  ctx.beginPath();
  ctx.arc(x + 24, y + 24, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = template.paper;
  ctx.beginPath();
  ctx.ellipse(x + 24, y + 24, 22, 7, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = template.ink;
  ctx.textBaseline = 'middle';
  ctx.font = '900 38px system-ui, sans-serif';
  ctx.fillText('LA CANICA', x + 64, y + 25);

  if (template.label) {
    ctx.fillStyle = template.accent;
    ctx.fillRect(x, 778, 295, 59);
    ctx.fillStyle = template.paper;
    ctx.font = '800 30px system-ui, sans-serif';
    ctx.fillText(template.label, x + 18, 808);
  }

  ctx.fillStyle = template.ink;
  drawHeadline(ctx, template.headline, text);
  const footer = template.footer;
  ctx.fillRect(footer.x, footer.y - 22, width - footer.x * 2, 2);
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.fillText('@lacanica.ec', footer.x, footer.y + 15);
}
