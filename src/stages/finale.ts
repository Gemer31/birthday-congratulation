import { gsap } from 'gsap';
import type { Stage } from '../app/stage';
import { FINALE_TITLE, LETTER } from '../content';
import { Constellation } from '../effects/constellation';
import type { Fx } from '../effects/fx';
import { find, fromMarkup, nextClick, wait } from '../shared/dom';
import { prefersReducedMotion } from '../shared/motion';
import './finale.css';

const DARK_PAUSE_SECONDS = 1;
const COLORS = ['#5cf2a8', '#a46cff', '#ffb545', '#bfe9ff'];
const VOLLEYS = 16;
/** The horizon of the backdrop, as a fraction of the viewport height. */
const HORIZON = 0.35;

/**
 * Volleys across the whole sky: a quick opening, then slower ones that die out.
 * The effects layer dims them behind the title and hides them behind the letter.
 */
function launchFireworks(fx: Fx): void {
  const gap = prefersReducedMotion() ? 0.9 : 0.45;
  for (let index = 0; index < VOLLEYS; index += 1) {
    const delay = index < 8 ? index * gap : 8 * gap + (index - 8) * 1.3;
    gsap.delayedCall(delay, () => {
      const { width, height } = fx.surface;
      const origin = {
        x: width * (0.15 + Math.random() * 0.7),
        y: height * (0.1 + Math.random() * 0.2),
      };
      fx.firework(
        origin,
        COLORS[index % COLORS.length] ?? '#bfe9ff',
        Math.min(width, height) * (0.24 + Math.random() * 0.1),
        2 * HORIZON * height - origin.y,
      );
    });
  }
}

export const finaleStage: Stage = {
  name: 'finale',
  async run({ scene, night, fx }) {
    await wait(DARK_PAUSE_SECONDS);

    const section = fromMarkup(`
      <section class="stage stage--finale">
        <h2 class="visually-hidden">${FINALE_TITLE.join(' ')}</h2>
        <div class="finale__stars" aria-hidden="true"></div>
        <article class="letter" data-scrollable tabindex="0" aria-label="Письмо"><p>${LETTER}</p></article>
        <button type="button" class="button-amber finale__again">Посмотреть ещё раз</button>
      </section>
    `);
    const letter = find(section, '.letter');
    const again = find<HTMLButtonElement>(section, '.finale__again');
    gsap.set([letter, again], { autoAlpha: 0 });
    scene.append(section);
    fx.panel = letter;

    const title = find(section, '.finale__stars');
    fx.veil = title;
    launchFireworks(fx);
    gsap.to(night, { opacity: 0.62, duration: 2.5 });

    await wait(0.8);
    await document.fonts.load('600 48px Akt', FINALE_TITLE.join(''));
    fx.add(new Constellation(fx, title, FINALE_TITLE));

    await wait(3);
    await gsap.fromTo(
      [letter, again],
      { autoAlpha: 0, y: prefersReducedMotion() ? 0 : 30 },
      { autoAlpha: 1, y: 0, duration: 1, stagger: 0.4, ease: 'power3.out' },
    );

    await nextClick(again);
    window.location.reload();
    // The page is reloading; the stage never completes.
    await new Promise<never>(() => {});
  },
};
