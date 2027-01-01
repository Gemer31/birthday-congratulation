const query = window.matchMedia('(prefers-reduced-motion: reduce)');

/** True when the system asks for less motion: no flashes, no sharp zooms. */
export const prefersReducedMotion = (): boolean => query.matches;
