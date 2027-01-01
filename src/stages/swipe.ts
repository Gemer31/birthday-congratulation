const SWIPE_DISTANCE = 30;
const MARGIN = 18;

/**
 * Calls `onSwipe` when a pressed pointer travels across `target`. The gesture may
 * start anywhere inside `area` except on elements matching `ignore`.
 */
export function onSwipeAcross(
  area: HTMLElement,
  target: Element,
  ignore: string,
  onSwipe: () => void,
): void {
  let last: { id: number; x: number; y: number } | null = null;
  let travelled = 0;

  area.addEventListener('pointerdown', (event) => {
    if ((event.target as Element).closest(ignore)) return;
    last = { id: event.pointerId, x: event.clientX, y: event.clientY };
    travelled = 0;
  });

  area.addEventListener('pointermove', (event) => {
    if (last?.id !== event.pointerId) return;
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    const rect = target.getBoundingClientRect();
    // Sample along the segment so a fast flick cannot jump over the target.
    const samples = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 8));
    for (let index = 1; index <= samples; index += 1) {
      const x = last.x + (dx * index) / samples;
      const y = last.y + (dy * index) / samples;
      const inside =
        x > rect.left - MARGIN && x < rect.right + MARGIN && y > rect.top - MARGIN && y < rect.bottom + MARGIN;
      if (inside) travelled += Math.hypot(dx, dy) / samples;
    }
    last = { id: event.pointerId, x: event.clientX, y: event.clientY };
    if (travelled >= SWIPE_DISTANCE) {
      last = null;
      onSwipe();
    }
  });

  const end = () => {
    last = null;
  };
  area.addEventListener('pointerup', end);
  area.addEventListener('pointercancel', end);
}
