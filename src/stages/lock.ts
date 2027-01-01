import { gsap } from 'gsap';
import type { Stage } from '../app/stage';
import { CODE, LOCK_PROMPT } from '../content';
import { center, find, fromMarkup, wait } from '../shared/dom';
import { prefersReducedMotion } from '../shared/motion';
import { Drum } from './drum';
import './lock.css';

const SETTLE_SECONDS = 0.45;

export const lockStage: Stage = {
  name: 'lock',
  async run({ scene, gift, fx, help }) {
    const section = fromMarkup(`
      <section class="stage stage--lock">
        <h2 class="prompt">${LOCK_PROMPT}</h2>
        <div class="lock">
          <div class="lock__shackle" aria-hidden="true"></div>
          <div class="lock__body"></div>
        </div>
      </section>
    `);
    const lock = find(section, '.lock');

    const unlocked = new Promise<void>((resolve) => {
      let pending: gsap.core.Tween | undefined;
      const isCode = () => day.value === CODE.day && month.value === CODE.month;
      const check = () => {
        pending?.kill();
        if (!isCode()) return;
        // Wait a beat so that merely scrolling past the date does not open it.
        pending = gsap.delayedCall(SETTLE_SECONDS, () => {
          if (!isCode()) return;
          day.lock();
          month.lock();
          resolve();
        });
      };
      const day = new Drum({ label: 'день', count: 31, onSettle: check });
      const month = new Drum({ label: 'месяц', count: 12, onSettle: check });
      find(section, '.lock__body').append(day.element, month.element);
      scene.append(section);

      help.arm({
        target: () => lock,
        perform: () => {
          day.spinTo(CODE.day);
          month.spinTo(CODE.month);
        },
      });
    });

    gsap.from(section.children, { opacity: 0, y: prefersReducedMotion() ? 0 : 24, duration: 0.6, stagger: 0.15 });
    await unlocked;
    help.disarm();

    const calm = prefersReducedMotion();
    fx.burst(center(lock), '#ffc45e', 40, 300);
    await gsap.to(find(section, '.lock__shackle'), { y: calm ? 0 : -18, rotation: calm ? 0 : -16, duration: 0.3 });
    await gsap.to(section.children, {
      y: calm ? 0 : (index: number) => (index === 1 ? window.innerHeight * 0.35 : 0),
      rotation: calm ? 0 : (index: number) => (index === 1 ? 14 : 0),
      opacity: 0,
      duration: 0.7,
      ease: 'power2.in',
    });
    section.remove();

    await gift.open(fx);
    await wait(0.35);
  },
};
