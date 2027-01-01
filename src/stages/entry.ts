import { gsap } from 'gsap';
import type { Stage } from '../app/stage';
import { center, find, nextClick } from '../shared/dom';

/** The first screen is static markup, so it paints before the script runs. */
export const entryStage: Stage = {
  name: 'entry',
  async run({ scene, gift, fx, help }) {
    const open = find<HTMLButtonElement>(scene, '#open');
    const extras = [open, find(scene, '#headline'), find(scene, '#trace')];

    help.arm({ target: () => open, perform: () => open.click() });
    await nextClick(open);
    help.disarm();
    open.disabled = true;
    fx.burst(center(open), '#ffc45e', 36, 320);

    await Promise.all([gsap.to(extras, { opacity: 0, duration: 0.5 }), gift.approach()]);
    extras.forEach((element) => element.remove());
  },
};
