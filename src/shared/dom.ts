import { gsap } from 'gsap';

export interface Point {
  x: number;
  y: number;
}

/** Parses trusted, static markup into its single root element. */
export function fromMarkup<T extends Element = HTMLElement>(markup: string): T {
  const template = document.createElement('template');
  template.innerHTML = markup.trim();
  return template.content.firstElementChild as T;
}

export function find<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
}

export function center(element: Element): Point {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/** Pause that follows the animation clock, so it also stops while the page is hidden. */
export function wait(seconds: number): Promise<void> {
  return new Promise((resolve) => gsap.delayedCall(seconds, resolve));
}

export function nextClick(element: Element): Promise<void> {
  return new Promise((resolve) => element.addEventListener('click', () => resolve(), { once: true }));
}
