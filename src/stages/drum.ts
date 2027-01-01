import { gsap } from 'gsap';
import { find, fromMarkup } from '../shared/dom';
import { prefersReducedMotion } from '../shared/motion';

const ROWS = [-2, -1, 0, 1, 2];
const FLICK_ROWS_PER_SECOND = 10;

const chevron = (path: string) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const wrap = (value: number, count: number) => ((((value - 1) % count) + count) % count) + 1;

export interface DrumOptions {
  label: string;
  /** Values run from 1 to `count` and wrap around. */
  count: number;
  /** Called whenever the drum comes to rest. */
  onSettle: () => void;
}

/** A spinning number wheel: drag it, tap the arrows, or use the arrow keys. */
export class Drum {
  readonly element: HTMLElement;
  private readonly window: HTMLElement;
  private readonly rows: HTMLElement[];
  private readonly state = { position: 1 };
  private target = 1;
  private locked = false;

  constructor(private readonly options: DrumOptions) {
    const { label, count } = options;
    this.element = fromMarkup(`
      <div class="drum">
        <button type="button" class="drum__step" data-step="1" aria-label="${label}: следующее число">${chevron('M5 15l7-7 7 7')}</button>
        <div class="drum__window" role="spinbutton" tabindex="0" aria-label="${label}" aria-valuemin="1" aria-valuemax="${count}">
          ${ROWS.map(() => '<span class="drum__row" aria-hidden="true"></span>').join('')}
        </div>
        <button type="button" class="drum__step" data-step="-1" aria-label="${label}: предыдущее число">${chevron('M5 9l7 7 7-7')}</button>
        <span class="drum__caption" aria-hidden="true">${label}</span>
      </div>
    `);
    this.window = find(this.element, '.drum__window');
    this.rows = [...this.element.querySelectorAll<HTMLElement>('.drum__row')];
    this.bindInput();
    this.render();
  }

  get value(): number {
    return wrap(Math.round(this.state.position), this.options.count);
  }

  /** Turns the shortest way to `value`. */
  spinTo(value: number): void {
    const { count } = this.options;
    const from = Math.round(this.state.position);
    let delta = (((value - wrap(from, count)) % count) + count) % count;
    if (delta > count / 2) delta -= count;
    this.turnTo(from + delta, 1);
  }

  lock(): void {
    this.locked = true;
  }

  private turnTo(target: number, duration = 0.35): void {
    this.target = target;
    gsap.to(this.state, {
      position: target,
      duration: prefersReducedMotion() ? 0.15 : duration,
      ease: 'power3.out',
      overwrite: true,
      onUpdate: () => this.render(),
      onComplete: () => this.options.onSettle(),
    });
  }

  private step(delta: number): void {
    if (!this.locked) this.turnTo(this.target + delta);
  }

  private bindInput(): void {
    this.element.querySelectorAll<HTMLButtonElement>('.drum__step').forEach((button) => {
      button.addEventListener('click', () => this.step(Number(button.dataset.step)));
    });

    this.window.addEventListener('keydown', (event) => {
      const delta = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0;
      if (!delta) return;
      event.preventDefault();
      this.step(delta);
    });

    let drag: { y: number; from: number; lastY: number; lastTime: number; speed: number } | null = null;
    const rowHeight = () => this.window.clientHeight / 3;

    this.window.addEventListener('pointerdown', (event) => {
      if (this.locked) return;
      this.window.setPointerCapture(event.pointerId);
      gsap.killTweensOf(this.state);
      drag = {
        y: event.clientY,
        from: this.state.position,
        lastY: event.clientY,
        lastTime: event.timeStamp,
        speed: 0,
      };
    });

    this.window.addEventListener('pointermove', (event) => {
      if (!drag || this.locked) return;
      const elapsed = Math.max(1, event.timeStamp - drag.lastTime) / 1000;
      drag.speed = (drag.lastY - event.clientY) / rowHeight() / elapsed;
      drag.lastY = event.clientY;
      drag.lastTime = event.timeStamp;
      this.state.position = drag.from - (event.clientY - drag.y) / rowHeight();
      this.render();
    });

    const release = (event: PointerEvent) => {
      if (!drag) return;
      const { y, speed, lastTime } = drag;
      drag = null;
      if (this.locked) return;
      if (event.type === 'pointerup' && Math.abs(event.clientY - y) < 6) {
        // A tap on a neighbouring number brings it to the middle.
        const rect = this.window.getBoundingClientRect();
        const offset = Math.round((event.clientY - rect.top - rect.height / 2) / rowHeight());
        this.turnTo(Math.round(this.state.position) + offset);
        return;
      }
      // Only a real flick carries on; a slow drag stops exactly where it was left.
      const flung = event.timeStamp - lastTime < 80 && Math.abs(speed) > FLICK_ROWS_PER_SECOND;
      const flick = flung ? Math.max(-4, Math.min(4, speed * 0.08)) : 0;
      this.turnTo(Math.round(this.state.position + flick), 0.5);
    };
    this.window.addEventListener('pointerup', release);
    this.window.addEventListener('pointercancel', release);
  }

  private render(): void {
    const base = Math.floor(this.state.position);
    const shift = this.state.position - base;
    this.rows.forEach((row, index) => {
      const offset = ROWS[index] ?? 0;
      row.textContent = String(wrap(base + offset, this.options.count)).padStart(2, '0');
      row.style.transform = `translateY(${(offset - shift) * 100}%)`;
      row.style.opacity = String(Math.max(0.28, 1 - Math.abs(offset - shift) * 0.72));
    });
    this.window.setAttribute('aria-valuenow', String(this.value));
  }
}
