export interface Surface {
  readonly ctx: CanvasRenderingContext2D;
  /** Size in CSS pixels. */
  width: number;
  height: number;
}

/**
 * Keeps a canvas backing store in step with its CSS box. `resolution` returns
 * backing pixels per CSS pixel; drawing code always works in CSS pixels.
 */
export function createSurface(
  canvas: HTMLCanvasElement,
  resolution: (cssWidth: number) => number,
): Surface {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  const surface: Surface = { ctx, width: 0, height: 0 };

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const scale = resolution(width);
    surface.width = width;
    surface.height = height;
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  };

  resize();
  new ResizeObserver(resize).observe(canvas);
  return surface;
}

/** Soft round light used by every particle; drawn once, stamped many times. */
export function createGlow(color: string, size = 32): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = size;
  const ctx = sprite.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  const half = size / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(0.2, color);
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return sprite;
}
