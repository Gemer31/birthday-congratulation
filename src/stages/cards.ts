import { gsap } from 'gsap';
import type { Stage } from '../app/stage';
import { CARDS_PROMPT, PREDICTIONS } from '../content';
import { center, find, fromMarkup, wait } from '../shared/dom';
import { prefersReducedMotion } from '../shared/motion';
import './cards.css';

/** Seconds to read the last prediction before the cards leave. */
const READING_SECONDS = 2.8;

/** One small constellation per card, as percentages of its back. */
const CONSTELLATIONS = [
  [[8, 62], [17, 38], [29, 24], [70, 20], [84, 40], [91, 70]],
  [[10, 28], [22, 52], [16, 78], [78, 76], [88, 52], [76, 24]],
  [[12, 72], [24, 80], [34, 70], [68, 30], [80, 18], [90, 34]],
] as const;

/** Positions are percentages without a viewBox, so the stars stay round at any card shape. */
function constellationArt(index: number): string {
  const stars = CONSTELLATIONS[index % CONSTELLATIONS.length] ?? CONSTELLATIONS[0];
  const lines = stars
    .slice(1)
    .map(([x, y], i) => {
      // The middle pair is not joined: the two halves flank the central star.
      if (i === 2) return '';
      const [fromX, fromY] = stars[i] ?? [x, y];
      return `<line x1="${fromX}%" y1="${fromY}%" x2="${x}%" y2="${y}%"/>`;
    })
    .join('');
  const dots = stars.map(([x, y], i) => `<circle cx="${x}%" cy="${y}%" r="${i % 3 === 0 ? 3 : 2}"/>`).join('');
  return `<svg class="card__constellation">${lines}${dots}</svg>`;
}

/** A frost fern growing in from one corner. */
const frostArt = (corner: string) => `
  <svg class="card__frost card__frost--${corner}" viewBox="0 0 60 60">
    <path d="M2 2C14 12 26 22 44 40M10 9l1 13M10 9l13 1M19 17l1 14M19 17l14 1M29 26l2 11M29 26l11 2M2 2l3 24M2 2l24 3M4 16l6 7M16 4l7 6"/>
  </svg>
`;

const cardMarkup = (text: string, index: number) => `
  <button type="button" class="card" aria-label="Карточка ${index + 1}: перевернуть">
    <span class="card__inner">
      <span class="card__side card__back" aria-hidden="true">
        ${constellationArt(index)}
        ${['tl', 'tr', 'bl', 'br'].map((corner) => frostArt(corner)).join('')}
        <svg class="card__star" viewBox="0 0 48 48">
          <path d="M24 3l4.6 16.4L45 24l-16.4 4.6L24 45l-4.6-16.4L3 24l16.4-4.6Z" fill="currentColor"/>
          <path d="M11 11l9 9m17-9l-9 9m9 17l-9-9m-17 9l9-9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </span>
      <span class="card__side card__face" aria-hidden="true">${text}</span>
    </span>
  </button>
`;

export const cardsStage: Stage = {
  name: 'cards',
  async run({ scene, fx, help }) {
    const section = fromMarkup(`
      <section class="stage stage--cards">
        <h2 class="prompt cards__prompt">${CARDS_PROMPT}</h2>
        <div class="cards">${PREDICTIONS.map(cardMarkup).join('')}</div>
      </section>
    `);
    scene.append(section);
    const cards = [...section.querySelectorAll<HTMLButtonElement>('.card')];
    const prompt = find(section, '.cards__prompt');
    const calm = prefersReducedMotion();
    const isDown = (card: Element) => !card.classList.contains('is-flipped');

    gsap.from(cards, {
      y: calm ? 0 : 70,
      opacity: 0,
      duration: 0.8,
      stagger: 0.16,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
    gsap.from(prompt, { opacity: 0, duration: 0.8 });

    await new Promise<void>((resolve) => {
      const arm = () =>
        help.arm({
          target: () => cards.find(isDown) ?? null,
          perform: () => {
            cards.filter(isDown).forEach((card, index) => gsap.delayedCall(index * 0.6, () => card.click()));
          },
        });

      cards.forEach((card, index) => {
        card.addEventListener('click', () => {
          if (!isDown(card)) return;
          card.classList.add('is-flipped');
          card.querySelector('.card__face')?.removeAttribute('aria-hidden');
          card.setAttribute('aria-label', PREDICTIONS[index] ?? '');
          fx.burst(center(card), '#8dffd0', 22, 240);
          if (cards.some(isDown)) arm();
          else resolve();
        });
      });
      arm();
    });
    help.disarm();
    gsap.to(prompt, { autoAlpha: 0, duration: 0.5, overwrite: true });

    await wait(READING_SECONDS);
    await gsap.to(cards, { y: calm ? 0 : -50, opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power2.in' });
    section.remove();
  },
};
