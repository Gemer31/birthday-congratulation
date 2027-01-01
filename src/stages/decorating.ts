import { gsap } from 'gsap';
import { fromMarkup } from '../shared/dom';

/** Where a treat lands when placed without dragging, as fractions of the cake box. */
const SPOTS = [
  // Top tier: on the front face, wholly below the candles.
  [0.27, 0.335],
  [0.73, 0.335],
  [0.5, 0.35],
  [0.24, 0.51],
  [0.76, 0.51],
  [0.5, 0.56],
  [0.35, 0.72],
  [0.65, 0.72],
] as const;

const TAP_SLOP = 8;

interface DecoratingOptions {
  items: Iterable<HTMLButtonElement>;
  /** Receives the placed treats, positioned in percent of this element. */
  surface: HTMLElement;
  /** Parent of the treat that follows the finger. */
  overlay: HTMLElement;
  onPlaced: () => void;
}

/**
 * Drag treats onto the cake; a tap or Enter places one too.
 * Returns the placing itself, so help does not depend on the gesture state.
 */
export function enableDecorating({
  items,
  surface,
  overlay,
  onPlaced,
}: DecoratingOptions): (item: HTMLButtonElement) => void {
  let placed = 0;

  const place = (art: string, x: number, y: number) => {
    const treat = fromMarkup(`<span class="treat">${art}</span>`);
    treat.style.left = `${x * 100}%`;
    treat.style.top = `${y * 100}%`;
    surface.append(treat);
    gsap.from(treat.firstElementChild, { scale: 0.3, duration: 0.35, ease: 'power3.out' });
    placed += 1;
    onPlaced();
  };

  const placeAtNextSpot = (item: HTMLButtonElement) => {
    const [x, y] = SPOTS[placed % SPOTS.length] ?? SPOTS[0];
    place(item.innerHTML, x, y);
  };

  for (const item of items) {
    let drag: { id: number; x: number; y: number; ghost: HTMLElement | null } | null = null;
    let dragged = false;

    item.addEventListener('pointerdown', (event) => {
      if (item.disabled || drag) return;
      item.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null };
      dragged = false;
    });

    item.addEventListener('pointermove', (event) => {
      if (drag?.id !== event.pointerId) return;
      let { ghost } = drag;
      if (!ghost) {
        if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < TAP_SLOP) return;
        dragged = true;
        ghost = fromMarkup<HTMLElement>(`<span class="treat treat--ghost">${item.innerHTML}</span>`);
        drag.ghost = ghost;
        overlay.append(ghost);
      }
      const bounds = overlay.getBoundingClientRect();
      ghost.style.left = `${event.clientX - bounds.left}px`;
      ghost.style.top = `${event.clientY - bounds.top}px`;
    });

    const release = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      const { ghost } = drag;
      drag = null;
      if (!ghost) return;
      const rect = surface.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      if (event.type === 'pointerup' && x >= 0 && x <= 1 && y >= 0 && y <= 1) {
        ghost.remove();
        place(item.innerHTML, x, y);
      } else {
        gsap.to(ghost, { opacity: 0, scale: 0.4, duration: 0.25, onComplete: () => ghost.remove() });
      }
    };
    item.addEventListener('pointerup', release);
    item.addEventListener('pointercancel', release);

    item.addEventListener('click', () => {
      if (dragged) {
        dragged = false;
        return;
      }
      placeAtNextSpot(item);
    });
  }
  return placeAtNextSpot;
}
