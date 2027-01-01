import type { Point } from '../shared/dom';
import { prefersReducedMotion } from '../shared/motion';
import { createSurface, type Surface } from './canvas';

/** The glow is soft by nature, so it is drawn small and scaled up by the browser. */
const RENDER_WIDTH = 220;
const FRAME_SECONDS = 1 / 30;
const COLUMN = 2;

interface Ribbon {
  sprite: HTMLCanvasElement;
  base: number;
  swing: number;
  reach: number;
  speed: number;
  phase: number;
  alpha: number;
}

interface Pulse {
  x: number;
  age: number;
}

/**
 * The answer to a touch: a bright fold that opens above it and ripples both ways.
 * Under reduced motion it only brightens, slowly and in place.
 */
const TOUCH = {
  full: { seconds: 1.3, strength: 0.75, travel: 0.32, stretch: 0.7 },
  calm: { seconds: 1.6, strength: 0.3, travel: 0, stretch: 0 },
};

function createRay(stops: [number, string][]): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = 1;
  sprite.height = 128;
  const ctx = sprite.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  const gradient = ctx.createLinearGradient(0, 0, 0, 128);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1, 128);
  return sprite;
}

/** Living northern lights laid additively over the painted sky. */
export class Aurora {
  private readonly surface: Surface;
  private readonly ribbons: Ribbon[];
  private pulses: Pulse[] = [];
  private target: Point | null = null;
  private leanPoint: Point = { x: 0, y: 0 };
  private lean = 0;
  private clock = 0;
  private pending = FRAME_SECONDS;

  constructor(canvas: HTMLCanvasElement) {
    this.surface = createSurface(canvas, (width) => Math.min(1, RENDER_WIDTH / width));
    const green = createRay([
      [0, 'rgba(92,242,168,0)'],
      [0.45, 'rgba(70,200,190,0.35)'],
      [0.88, 'rgba(120,255,180,0.95)'],
      [1, 'rgba(92,242,168,0)'],
    ]);
    const violet = createRay([
      [0, 'rgba(164,108,255,0)'],
      [0.5, 'rgba(164,108,255,0.85)'],
      [0.86, 'rgba(110,210,210,0.6)'],
      [1, 'rgba(92,242,168,0)'],
    ]);
    this.ribbons = [
      { sprite: green, base: 0.25, swing: 0.045, reach: 0.16, speed: 0.22, phase: 0, alpha: 0.2 },
      { sprite: violet, base: 0.17, swing: 0.035, reach: 0.15, speed: -0.16, phase: 2.4, alpha: 0.17 },
    ];
  }

  /** Bends the lights towards a point on screen (the help hint); `null` releases them. */
  leanTo(point: Point | null): void {
    this.target = point;
    if (point) this.leanPoint = point;
  }

  /** Answers a touch above the place it happened. */
  pulse(x: number): void {
    this.pulses.push({ x: x / this.surface.width, age: 0 });
  }

  draw(delta: number): void {
    this.pending += delta;
    if (this.pending < FRAME_SECONDS) return;
    const step = this.pending;
    this.pending = 0;

    const calm = prefersReducedMotion();
    this.clock += step * (calm ? 0.15 : 1);
    this.lean += ((this.target ? 1 : 0) - this.lean) * Math.min(1, step * 2);
    const touch = calm ? TOUCH.calm : TOUCH.full;
    this.pulses = this.pulses.filter((pulse) => (pulse.age += step) < touch.seconds);

    const { ctx, width, height } = this.surface;
    // One column is COLUMN backing pixels wide, whatever the CSS width is.
    const columnWidth = COLUMN / Math.min(1, RENDER_WIDTH / width);
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';

    const t = this.clock;
    const leanX = this.leanPoint.x / width;
    for (const ribbon of this.ribbons) {
      for (let x = 0; x < width; x += columnWidth) {
        const u = x / width;
        const pull = this.lean * Math.exp(-((u - leanX) ** 2) / 0.018);
        let flare = 0;
        for (const pulse of this.pulses) {
          const life = pulse.age / touch.seconds;
          const front = Math.abs(u - pulse.x) - life * touch.travel;
          flare += Math.exp(-(front ** 2) / 0.008) * Math.sin(Math.PI * life);
        }
        flare = Math.min(1, flare);
        const boost = pull * 0.3 + flare * touch.strength;
        const wave =
          Math.sin(u * 5.2 + t * ribbon.speed * 4 + ribbon.phase) * ribbon.swing +
          Math.sin(u * 13 - t * 0.7) * 0.012;
        const foot = height * (ribbon.base + wave + pull * 0.07 + flare * touch.stretch * 0.08);
        const reach =
          height *
          ribbon.reach *
          (0.7 + 0.3 * Math.sin(u * 37 + t * 1.3) * Math.sin(u * 9 - t * 0.5) + flare * touch.stretch);
        const flicker = 0.55 + 0.45 * Math.sin(u * 21 + t * 0.9 + ribbon.phase);
        ctx.globalAlpha = Math.min(1, ribbon.alpha * flicker + boost);
        // Columns abut exactly: any overlap would add up into visible stripes.
        ctx.drawImage(ribbon.sprite, x, foot - reach, columnWidth, reach);
      }
    }

    if (this.lean > 0.02) this.drawBeam(calm);
    ctx.globalAlpha = 1;
  }

  /** A faint shaft of light running from the sky down to the hinted element. */
  private drawBeam(calm: boolean): void {
    const { ctx, width, height } = this.surface;
    const { x, y } = this.leanPoint;
    const top = height * 0.2;
    const length = Math.max(y - top, height * 0.08);
    const breathe = calm ? 0.8 : 0.7 + 0.3 * Math.sin(this.clock * 3);
    const [ribbon] = this.ribbons;
    if (!ribbon) return;
    for (let layer = 0; layer < 3; layer += 1) {
      const beam = width * (0.08 + layer * 0.07);
      ctx.globalAlpha = this.lean * breathe * 0.2;
      ctx.drawImage(ribbon.sprite, x - beam / 2, top, beam, length * 1.1);
    }
  }
}
