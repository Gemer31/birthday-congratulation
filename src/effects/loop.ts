/** One animation frame loop for all canvases; stops while the page is hidden. */
export function startLoop(frame: (time: number, delta: number) => void): void {
  let request = 0;
  let last = 0;

  const tick = (now: number) => {
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    frame(now / 1000, Math.max(delta, 0));
    request = requestAnimationFrame(tick);
  };

  const sync = () => {
    cancelAnimationFrame(request);
    if (document.hidden) return;
    last = performance.now();
    request = requestAnimationFrame(tick);
  };

  document.addEventListener('visibilitychange', sync);
  sync();
}
