import { gsap } from 'gsap';
import { prefersReducedMotion } from '../shared/motion';

const TAP_SLOP = 8;

/**
 * Drag the match: `onMove` runs as it travels, and on release it goes back home.
 * A tap or Enter calls `onTap` instead.
 */
export function enableMatch(match: HTMLButtonElement, onMove: () => void, onTap: () => void): void {
  let drag: { id: number; startX: number; startY: number; x: number; y: number } | null = null;
  let dragged = false;

  match.addEventListener('pointerdown', (event) => {
    if (drag) return;
    match.setPointerCapture(event.pointerId);
    // It may be caught on its way home.
    gsap.killTweensOf(match, 'x,y');
    drag = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: Number(gsap.getProperty(match, 'x')),
      y: Number(gsap.getProperty(match, 'y')),
    };
    dragged = false;
  });

  match.addEventListener('pointermove', (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!dragged && Math.hypot(dx, dy) < TAP_SLOP) return;
    dragged = true;
    gsap.set(match, { x: drag.x + dx, y: drag.y + dy });
    onMove();
  });

  const release = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    gsap.to(match, { x: 0, y: 0, duration: prefersReducedMotion() ? 0 : 0.35, ease: 'power2.out' });
  };
  match.addEventListener('pointerup', release);
  match.addEventListener('pointercancel', release);

  // A mouse drag ends in a click too; keyboard clicks have detail 0.
  match.addEventListener('click', (event) => {
    if (event.detail === 0 || !dragged) onTap();
  });
}
