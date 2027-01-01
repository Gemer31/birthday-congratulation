import type { Point } from '../shared/dom';
import { prefersReducedMotion } from '../shared/motion';
import { createGlow, createSurface, type Surface } from './canvas';

/** Device pixel ratio is capped to keep the particle layer cheap on phones. */
const MAX_DPR = 2;

export interface Effect {
  /** Advances the effect; returns false once it has nothing left to draw. */
  update(delta: number, time: number): boolean;
  draw(ctx: CanvasRenderingContext2D, time: number): void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
}

interface Motion {
  gravity: number;
  drag: number;
  grow: number;
  additive: boolean;
  opacity: number;
  /** Widens and flattens each particle, as a reflection on ice does. */
  stretch?: number;
}

/** Fade-in per second: 125 ms normally, 500 ms under reduced motion so nothing flashes. */
const FADE_RATE = { full: 8, calm: 2 };

class Particles implements Effect {
  constructor(
    private particles: Particle[],
    private readonly sprite: HTMLCanvasElement,
    private readonly motion: Motion,
  ) {}

  update(delta: number): boolean {
    const slow = Math.max(0, 1 - this.motion.drag * delta);
    this.particles = this.particles.filter((p) => {
      p.age += delta;
      // Not born yet: it waits at its source.
      if (p.age < 0) return true;
      p.vx *= slow;
      p.vy = p.vy * slow + this.motion.gravity * delta;
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.size += this.motion.grow * delta;
      return p.age < p.life;
    });
    return this.particles.length > 0;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.globalCompositeOperation = this.motion.additive ? 'lighter' : 'source-over';
    const fadeRate = prefersReducedMotion() ? FADE_RATE.calm : FADE_RATE.full;
    const stretch = this.motion.stretch ?? 1;
    for (const p of this.particles) {
      if (p.age < 0) continue;
      const fadeIn = Math.min(1, p.age * fadeRate);
      ctx.globalAlpha = fadeIn * (1 - p.age / p.life) * this.motion.opacity;
      const width = p.size * stretch;
      const height = p.size / stretch;
      ctx.drawImage(this.sprite, p.x - width / 2, p.y - height / 2, width, height);
    }
  }
}

/** Warm sparks drifting over the ice, the winter stand-in for fireflies. */
class Sparks implements Effect {
  private readonly seeds = Array.from({ length: 22 }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: 4 + Math.random() * 7,
    rise: 0.006 + Math.random() * 0.012,
    phase: Math.random() * Math.PI * 2,
  }));

  constructor(
    private readonly surface: Surface,
    private readonly sprite: HTMLCanvasElement,
  ) {}

  update(delta: number): boolean {
    const speed = prefersReducedMotion() ? 0.2 : 1;
    for (const seed of this.seeds) {
      seed.y -= seed.rise * delta * speed;
      if (seed.y < 0) seed.y = 1;
    }
    return true;
  }

  draw(ctx: CanvasRenderingContext2D, time: number): void {
    const { width, height } = this.surface;
    ctx.globalCompositeOperation = 'lighter';
    for (const seed of this.seeds) {
      const sway = prefersReducedMotion() ? 0 : Math.sin(time * 0.6 + seed.phase) * 8;
      ctx.globalAlpha = 0.18 + 0.4 * Math.max(0, Math.sin(time * 1.1 + seed.phase));
      // Sparks live on the ice, in the lower part of the screen.
      const y = height * (0.45 + seed.y * 0.55);
      ctx.drawImage(this.sprite, seed.x * width + sway, y, seed.size, seed.size);
    }
  }
}

/** The particle layer above the scene: sparks, bursts, smoke, fireworks. */
export class Fx {
  readonly surface: Surface;
  private effects = new Set<Effect>();
  /** Fireworks and their reflections: the scenery that lies behind the words. */
  private readonly scenery = new Set<Effect>();
  /** Words written in the sky: the scenery is dimmed behind them. */
  veil: HTMLElement | null = null;
  /** A panel standing on the ice: it hides the scenery behind it. */
  panel: HTMLElement | null = null;
  private readonly glows = new Map<string, HTMLCanvasElement>();

  constructor(canvas: HTMLCanvasElement) {
    this.surface = createSurface(canvas, () => Math.min(window.devicePixelRatio || 1, MAX_DPR));
    this.add(new Sparks(this.surface, this.glow('#ffb545')));
  }

  add(effect: Effect): void {
    this.effects.add(effect);
  }

  glow(color: string): HTMLCanvasElement {
    let sprite = this.glows.get(color);
    if (!sprite) {
      sprite = createGlow(color);
      this.glows.set(color, sprite);
    }
    return sprite;
  }

  burst({ x, y }: Point, color: string, count = 24, speed = 220): void {
    const calm = prefersReducedMotion();
    const particles = Array.from({ length: calm ? Math.ceil(count / 3) : count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const velocity = speed * (0.25 + Math.random() * 0.75) * (calm ? 0.15 : 1);
      return {
        x: x + (calm ? Math.cos(angle) * Math.random() * 40 : 0),
        y: y + (calm ? Math.sin(angle) * Math.random() * 40 : 0),
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        age: 0,
        life: 0.6 + Math.random() * 0.7,
        size: 6 + Math.random() * 10,
      };
    });
    this.add(
      new Particles(particles, this.glow(color), {
        gravity: calm ? 0 : 160,
        drag: 1.8,
        grow: 0,
        additive: true,
        opacity: 1,
      }),
    );
  }

  smoke({ x, y }: Point): void {
    const particles = Array.from({ length: 26 }, (_, index) => ({
      x: x + (Math.random() - 0.5) * 4,
      y,
      vx: (Math.random() - 0.5) * 16,
      vy: -26 - Math.random() * 26,
      age: -index * 0.055,
      life: 1.4 + Math.random() * 0.6,
      size: 8,
    }));
    this.add(
      new Particles(particles, this.glow('rgba(190,205,225,0.7)'), {
        gravity: -8,
        drag: 0.2,
        grow: 18,
        additive: false,
        opacity: 0.45,
      }),
    );
  }

  /**
   * A round shell of light; under reduced motion it only fades in place.
   * `iceY` is where its reflection lies on the ice.
   */
  firework({ x, y }: Point, color: string, radius: number, iceY: number): void {
    const calm = prefersReducedMotion();
    const count = calm ? 48 : 150;
    const particles = Array.from({ length: count }, (_, index) => {
      const angle = (index / count) * Math.PI * 2 + Math.random() * 0.2;
      const spread = radius * (index % 3 === 0 ? 0.55 : 1) * (0.85 + Math.random() * 0.3);
      // With drag 2.2 a particle travels about velocity / 2.2 before it stops.
      const velocity = calm ? 0 : spread * 2.4;
      return {
        x: x + (calm ? Math.cos(angle) * spread : 0),
        y: y + (calm ? Math.sin(angle) * spread : 0),
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        age: 0,
        life: (calm ? 2.6 : 1.4) + Math.random() * 0.8,
        size: 9 + Math.random() * 9,
      };
    });
    // Mirrored and squashed towards the horizon, like the sky in wet ice. It starts
    // already a little open: all particles on one spot would add up to a solid disc.
    const reflected = particles.map((p) => ({
      ...p,
      x: p.x + p.vx * 0.15,
      y: iceY - (p.y + p.vy * 0.15 - y) * 0.3,
      vx: p.vx * 0.65,
      vy: -p.vy * 0.2,
    }));
    const motion = {
      gravity: calm ? 0 : 40,
      drag: 2.2,
      grow: -2,
      additive: true,
      opacity: calm ? 0.6 : 1,
    };
    const sprite = this.glow(color);
    this.scenery.add(new Particles(particles, sprite, motion));
    this.scenery.add(
      new Particles(reflected, sprite, {
        ...motion,
        gravity: -motion.gravity * 0.3,
        opacity: motion.opacity * 0.24,
        stretch: 1.9,
      }),
    );
  }

  draw(delta: number, time: number): void {
    const { ctx, width, height } = this.surface;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);
    this.play(this.scenery, delta, time);
    this.dimBehindVeil();
    this.hideBehindPanel();
    this.play(this.effects, delta, time);
    ctx.globalAlpha = 1;
  }

  private play(effects: Set<Effect>, delta: number, time: number): void {
    for (const effect of effects) {
      if (effect.update(delta, time)) effect.draw(this.surface.ctx, time);
      else effects.delete(effect);
    }
  }

  /** A soft-edged oval, so the dimming has no visible border. */
  private dimBehindVeil(): void {
    if (!this.veil?.isConnected) return;
    const { ctx } = this.surface;
    const { left, top, width, height } = this.veil.getBoundingClientRect();
    ctx.save();
    ctx.translate(left + width / 2, top + height / 2);
    ctx.scale(width * 0.66, height * 0.66);
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, 'rgba(0,0,0,0.72)');
    shade.addColorStop(0.7, 'rgba(0,0,0,0.6)');
    shade.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = shade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  private hideBehindPanel(): void {
    if (!this.panel?.isConnected) return;
    const { ctx } = this.surface;
    const { left, top, width, height } = this.panel.getBoundingClientRect();
    // Follows the panel's fade-in, so nothing is cut out before it shows.
    ctx.globalAlpha = Number(this.panel.style.opacity || 1);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    ctx.fillRect(left, top, width, height);
  }
}
