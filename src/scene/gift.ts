import { gsap } from 'gsap';
import type { Fx } from '../effects/fx';
import { find, type Point } from '../shared/dom';
import { prefersReducedMotion } from '../shared/motion';

/** The painted gift box; its parts are clipped from the same plate at runtime. */
export class Gift {
  constructor(private readonly element: HTMLElement) {}

  /** Brings the box close, keeping its position defined by CSS so rotation still works. */
  async approach(): Promise<void> {
    const { element } = this;
    if (prefersReducedMotion()) {
      await gsap.to(element, { opacity: 0, duration: 0.4 });
      element.classList.add('gift--close');
      await gsap.to(element, { opacity: 1, duration: 0.4 });
      return;
    }
    const before = element.getBoundingClientRect();
    element.classList.add('gift--close');
    const after = element.getBoundingClientRect();
    await gsap.from(element, {
      x: before.left + before.width / 2 - (after.left + after.width / 2),
      y: before.top + before.height / 2 - (after.top + after.height / 2),
      scale: before.width / after.width,
      duration: 1.3,
      ease: 'power3.inOut',
      clearProps: 'transform',
    });
  }

  /** The point inside the open box that things fly out of. */
  mouth(): Point {
    const rect = this.element.getBoundingClientRect();
    return { x: rect.left + rect.width * 0.5, y: rect.top + rect.height * 0.37 };
  }

  /** Unties the bow and throws the lid off. */
  async open(fx: Fx): Promise<void> {
    const box = find<HTMLImageElement>(this.element, '.gift__box');
    const part = (name: string) => {
      const clone = box.cloneNode() as HTMLImageElement;
      clone.className = `gift__part gift__part--${name}`;
      return clone;
    };
    const inside = document.createElement('div');
    inside.className = 'gift__inside';
    const lid = part('lid');
    const bows = [part('bow-left'), part('bow-right')];
    box.replaceWith(part('base'), inside, lid, ...bows);

    const calm = prefersReducedMotion();
    const move = (distance: number) => (calm ? 0 : distance);
    const height = this.element.offsetHeight;

    lid.classList.add('is-untied');
    fx.burst(this.mouth(), '#ffc45e', 30, 260);
    await gsap.to(bows, {
      x: (index: number) => move((index === 0 ? -1 : 1) * height * 0.3),
      y: move(height * 0.12),
      rotation: (index: number) => move(index === 0 ? -70 : 70),
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
    });

    gsap.to(this.element.querySelectorAll('.gift__reflection'), { opacity: 0, duration: 0.4 });
    gsap.to(inside, { opacity: 1, duration: 0.3 });
    gsap.to(lid, {
      y: move(-height * 0.9),
      x: move(height * 0.35),
      rotation: move(38),
      opacity: 0,
      duration: 0.9,
      ease: 'power2.out',
    });
    fx.burst(this.mouth(), '#ffe3a0', 44, 380);
  }

  async leave(): Promise<void> {
    await gsap.to(this.element, { opacity: 0, duration: 0.9, ease: 'power1.in' });
    this.element.remove();
  }
}
