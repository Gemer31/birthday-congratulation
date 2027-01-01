import { prefersReducedMotion } from '../shared/motion';
import type { Effect, Fx } from './fx';

const GATHER_SECONDS = 2.2;
/** The written title starts to show under the stars once they are nearly in place. */
const TEXT_DELAY_SECONDS = 1.4;
const TEXT_FADE_SECONDS = 1.2;

interface Star {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  delay: number;
  phase: number;
  size: number;
  brightness: number;
}

interface Title {
  /** The written text, drawn once at the surface's resolution. */
  image: HTMLCanvasElement;
  /** `stray` stars sit outside the letters and shine weaker. */
  points: { x: number; y: number; stray: boolean }[];
  step: number;
}

function wrapLines(ctx: CanvasRenderingContext2D, lines: string[], maxWidth: number): string[] {
  return lines.flatMap((line) => {
    if (ctx.measureText(line).width <= maxWidth) return [line];
    const split = line.lastIndexOf(' ');
    return split < 0 ? [line] : [line.slice(0, split), line.slice(split + 1)];
  });
}

function createContext(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D is not available');
  return ctx;
}

/** Lays the text out inside `rect`, as an image and as star positions over it. */
function layoutTitle(text: string[], rect: DOMRect, scale: number): Title {
  const sample = createContext(rect.width, rect.height);

  let size = Math.min(110, rect.width / 5.5);
  let lines: string[];
  let widest: number;
  do {
    sample.font = `600 ${size}px Akt, sans-serif`;
    lines = wrapLines(sample, text, rect.width * 0.94);
    widest = Math.max(...lines.map((line) => sample.measureText(line).width));
    size -= 2;
  } while ((lines.length * size * 1.25 > rect.height || widest > rect.width * 0.94) && size > 20);

  const font = sample.font;
  const lineHeight = size * 1.25;
  const top = (rect.height - lines.length * lineHeight) / 2 + lineHeight / 2;
  const write = (ctx: CanvasRenderingContext2D) => {
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, index) => ctx.fillText(line, rect.width / 2, top + index * lineHeight));
  };

  const image = createContext(rect.width * scale, rect.height * scale);
  image.scale(scale, scale);
  image.fillStyle = '#eaf6ff';
  // A dark halo lifts the words off the sky; the light fill over it stays
  // sheer, so that the stars are what draws the letters.
  image.shadowColor = 'rgba(3, 8, 22, 0.95)';
  image.shadowBlur = 16 * scale;
  image.fillStyle = 'rgba(3, 8, 22, 0.8)';
  write(image);
  write(image);
  image.shadowColor = 'rgba(127, 214, 255, 0.55)';
  image.shadowBlur = 8 * scale;
  image.fillStyle = 'rgba(176, 214, 255, 0.34)';
  write(image);

  sample.fillStyle = '#fff';
  write(sample);
  const { data, width, height } = sample.getImageData(0, 0, sample.canvas.width, sample.canvas.height);
  const step = Math.max(2.7, size / 18);
  // Thrown off the sampling grid, so no rows or columns show.
  const jitter = () => (Math.random() - 0.5) * step * 0.8;
  const points: Title['points'] = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] ?? 0;
      // Only well inside a stroke, which leaves the holes in small letters open.
      if (alpha <= 220) continue;
      const star = { x: rect.left + x + jitter(), y: rect.top + y + jitter(), stray: false };
      points.push(star);
      // A few drift just past the edges of the letters.
      if (Math.random() < 0.16) {
        const angle = Math.random() * Math.PI * 2;
        const reach = step * (1.2 + Math.random() * 2.3);
        points.push({ x: star.x + Math.cos(angle) * reach, y: star.y + Math.sin(angle) * reach, stray: true });
      }
    }
  }
  return { image: image.canvas, points, step };
}

/** Stars that gather into words inside the element reserved for them. */
export class Constellation implements Effect {
  private stars: Star[] = [];
  private age = 0;
  private step = 3;
  private image: HTMLCanvasElement | null = null;
  private rect = new DOMRect();

  constructor(
    private readonly fx: Fx,
    private readonly anchor: HTMLElement,
    private readonly text: string[],
  ) {
    // Also fires once on observe, which performs the first layout.
    new ResizeObserver(() => this.layout()).observe(anchor);
  }

  private layout(): void {
    const rect = this.anchor.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const { ctx, width, height } = this.fx.surface;
    const { image, points, step } = layoutTitle(this.text, rect, ctx.canvas.width / width);
    this.rect = rect;
    this.image = image;
    this.step = step;
    const calm = prefersReducedMotion();
    this.stars = points.map(({ x, y, stray }) => ({
      fromX: calm ? x : Math.random() * width,
      fromY: calm ? y : Math.random() * height * 0.6,
      toX: x,
      toY: y,
      delay: Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      // Mostly small stars with a few bright ones.
      size: !stray && Math.random() < 0.06 ? 1.85 : 0.55 + Math.random() * 0.7,
      brightness: stray ? 0.7 : 0.75 + Math.random() * 0.25,
    }));
  }

  update(delta: number): boolean {
    this.age += delta;
    return this.anchor.isConnected;
  }

  draw(ctx: CanvasRenderingContext2D, time: number): void {
    const sprite = this.fx.glow('#d6f0ff');
    const dot = this.step * 1.85;
    const written = Math.min(1, Math.max(0, (this.age - TEXT_DELAY_SECONDS) / TEXT_FADE_SECONDS));
    ctx.globalCompositeOperation = 'source-over';
    if (this.image) {
      const { left, top, width, height } = this.rect;
      ctx.globalAlpha = written;
      ctx.drawImage(this.image, left, top, width, height);
    }
    for (const star of this.stars) {
      const progress = Math.min(1, Math.max(0, (this.age - star.delay) / GATHER_SECONDS));
      const eased = 1 - (1 - progress) ** 4;
      const size = dot * star.size;
      const x = star.fromX + (star.toX - star.fromX) * eased;
      const y = star.fromY + (star.toY - star.fromY) * eased;
      const twinkle = 0.74 + 0.26 * Math.sin(time * 2 + star.phase);
      ctx.globalAlpha = Math.min(1, progress * 2) * star.brightness * twinkle;
      ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
    }
  }
}
