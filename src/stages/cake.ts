import { gsap } from 'gsap';
import type { Stage } from '../app/stage';
import { CAKE_PROMPTS } from '../content';
import { center, find, fromMarkup, wait } from '../shared/dom';
import { CAKE_SVG, CANDLES_SVG, FILLINGS, MATCH_SVG, TREATS, WICKS, type Filling } from './cake-art';
import { enableDecorating } from './decorating';
import { enableMatch } from './match';
import { onSwipeAcross } from './swipe';
import './cake.css';

/** Treats on the cake before the candles can be lit. */
const MIN_TREATS = 2;

type Step = 'filling' | 'decorate' | 'light' | 'blow' | 'done';

const touches = (a: DOMRect, b: DOMRect) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

const fillingButton = (filling: Filling) => `
  <button type="button" class="filling" data-filling="${filling.id}" aria-pressed="false">
    <span class="filling__swatch" style="background:${filling.cream}" aria-hidden="true"></span>${filling.label}
  </button>
`;

export const cakeStage: Stage = {
  name: 'cake',
  async run({ scene, night, fx, help }) {
    const section = fromMarkup(`
      <section class="stage stage--cake">
        <h2 class="prompt cake__prompt" aria-live="polite">${CAKE_PROMPTS.filling}</h2>
        <div class="cake">
          <div class="cake__body">
            ${CAKE_SVG}
            <div class="cake__treats"></div>
            <button type="button" class="candles" aria-label="Свечи 2 и 9">${CANDLES_SVG}</button>
            <button type="button" class="match" aria-label="Спичка: зажечь свечу" hidden>${MATCH_SVG}</button>
          </div>
        </div>
        <div class="cake__controls">
          <div class="fillings" role="group" aria-label="Начинка">${FILLINGS.map(fillingButton).join('')}</div>
          <div class="tray" role="group" aria-label="Ягоды и сладости">
            ${TREATS.map(
              (treat) =>
                `<button type="button" class="tray__item" aria-label="${treat.label}" disabled>${treat.svg}</button>`,
            ).join('')}
          </div>
        </div>
      </section>
    `);
    scene.append(section);

    const prompt = find(section, '.cake__prompt');
    const body = find(section, '.cake__body');
    const candles = find<HTMLButtonElement>(section, '.candles');
    const digits = [...section.querySelectorAll('.candle')];
    const match = find<HTMLButtonElement>(section, '.match');
    const surface = find(section, '.cake__treats');
    const controls = find(section, '.cake__controls');
    const fillings = [...section.querySelectorAll<HTMLButtonElement>('.filling')];
    const treats = [...section.querySelectorAll<HTMLButtonElement>('.tray__item')];
    let step: Step = 'filling';
    let finish: () => void = () => {};
    const finished = new Promise<void>((resolve) => (finish = resolve));

    const unlit = () => digits.filter((digit) => !digit.classList.contains('is-lit'));

    /** Starts the idle countdown afresh for a step. */
    const armHelp = (current: Exclude<Step, 'done'>) => {
      const targets = {
        filling: find(section, '.fillings'),
        decorate: find(section, '.tray'),
        light: match,
        blow: candles,
      };
      const actions = {
        filling: () => fillings[0]?.click(),
        decorate: () => treats.slice(surface.childElementCount, MIN_TREATS).forEach(placeTreat),
        light: () => unlit().forEach(light),
        blow: () => blow(),
      };
      help.arm({ target: () => targets[current], perform: actions[current] });
    };

    const showPrompt = (text: string) => {
      if (prompt.textContent === text) return;
      gsap.to(prompt, {
        opacity: 0,
        duration: 0.2,
        overwrite: true,
        onComplete: () => {
          prompt.textContent = text;
          gsap.to(prompt, { opacity: 1, duration: 0.35 });
        },
      });
    };

    const goTo = (next: Exclude<Step, 'done'>) => {
      step = next;
      showPrompt(CAKE_PROMPTS[next]);
      section.dataset.step = next;
      armHelp(next);
    };

    const light = (digit: Element) => {
      if (step !== 'light' || digit.classList.contains('is-lit')) return;
      digit.classList.add('is-lit');
      fx.burst(center(find(digit, '.flame')), '#ffc45e', 16, 130);
      if (unlit().length > 0) {
        armHelp('light');
        return;
      }
      candles.classList.add('is-lit');
      // The match leaves; keyboard players carry on from the candles.
      if (document.activeElement === match) candles.focus();
      gsap.to([controls, match], { autoAlpha: 0, duration: 0.5 });
      gsap.to(night, { opacity: 0.45, duration: 1.2 });
      goTo('blow');
    };

    const blow = async () => {
      if (step !== 'blow') return;
      step = 'done';
      help.disarm();
      candles.classList.replace('is-lit', 'is-out');
      digits.forEach((digit) => digit.classList.remove('is-lit'));
      const rect = candles.getBoundingClientRect();
      for (const wick of WICKS) {
        fx.smoke({ x: rect.left + rect.width * wick.x, y: rect.top + rect.height * wick.y * 0.9 });
      }
      await wait(1.7);
      await Promise.all([
        gsap.to(section, { opacity: 0, duration: 0.8 }),
        gsap.to(night, { opacity: 0.96, duration: 0.8 }),
      ]);
      section.remove();
      finish();
    };

    fillings.forEach((button) => {
      button.addEventListener('click', () => {
        const filling = FILLINGS.find(({ id }) => id === button.dataset.filling);
        if (!filling) return;
        body.style.setProperty('--cream', filling.cream);
        body.style.setProperty('--drip', filling.drip);
        fillings.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
        if (step !== 'filling') return;
        treats.forEach((treat) => (treat.disabled = false));
        goTo('decorate');
      });
    });

    const placeTreat = enableDecorating({
      items: treats,
      surface,
      overlay: section,
      onPlaced: () => {
        if (step !== 'decorate') return;
        if (surface.childElementCount < MIN_TREATS) {
          armHelp('decorate');
          return;
        }
        goTo('light');
        match.hidden = false;
        gsap.from(match, { opacity: 0, duration: 0.5 });
      },
    });

    enableMatch(
      match,
      () => {
        const flame = find(match, '.flame').getBoundingClientRect();
        unlit()
          .filter((digit) => touches(flame, find(digit, '.flame').getBoundingClientRect()))
          .forEach(light);
      },
      () => unlit().slice(0, 1).forEach(light),
    );

    // Dragging the match never counts as the swipe that blows the candles out.
    onSwipeAcross(section, candles, '.cake__controls, .match', blow);
    // A tap does not blow them out; keyboard clicks have detail 0.
    candles.addEventListener('click', (event) => {
      if (event.detail === 0) void blow();
    });

    goTo('filling');
    gsap.from([prompt, find(section, '.cake'), controls], { opacity: 0, duration: 0.7, stagger: 0.15 });
    await finished;
  },
};
