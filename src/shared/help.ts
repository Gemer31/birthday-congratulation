import type { Aurora } from '../effects/aurora';
import { center } from './dom';

const HINT_AFTER_MS = 6000;
const OFFER_AFTER_MS = 6000;

export interface HelpStep {
  /** The element the hint should point at. */
  target: () => Element | null;
  /** Completes the step on the player's behalf. */
  perform: () => void;
}

/** Idle help: a visual hint first, then a button that does the step. */
export class Help {
  private step: HelpStep | null = null;
  private hinted: Element | null = null;
  private timer = 0;

  constructor(
    private readonly button: HTMLButtonElement,
    private readonly aurora: Aurora,
  ) {
    button.addEventListener('click', () => {
      const step = this.step;
      if (!step) return;
      // Stay armed in case the step is interrupted; one that advances re-arms or disarms.
      this.arm(step);
      step.perform();
    });
    document.addEventListener('pointerdown', this.onActivity, true);
    document.addEventListener('keydown', this.onActivity, true);
  }

  /** Starts counting idle time for a step; call again after each bit of progress. */
  arm(step: HelpStep): void {
    this.disarm();
    this.step = step;
    this.schedule();
  }

  disarm(): void {
    window.clearTimeout(this.timer);
    this.step = null;
    this.clearHint();
    this.button.hidden = true;
  }

  // Once offered, the button stays until the step is done.
  private readonly onActivity = (): void => {
    if (!this.step || !this.button.hidden) return;
    this.clearHint();
    this.schedule();
  };

  private schedule(): void {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      this.showHint();
      this.timer = window.setTimeout(() => {
        this.button.hidden = false;
      }, OFFER_AFTER_MS);
    }, HINT_AFTER_MS);
  }

  private showHint(): void {
    this.hinted = this.step?.target() ?? null;
    if (!this.hinted) return;
    this.hinted.classList.add('is-hinted');
    this.aurora.leanTo(center(this.hinted));
  }

  private clearHint(): void {
    this.hinted?.classList.remove('is-hinted');
    this.hinted = null;
    this.aurora.leanTo(null);
  }
}
