import { gsap } from 'gsap';
import type { Stage } from '../app/stage';
import { BALLOON_PHRASE, BALLOON_PROMPT, BALLOON_WORDS } from '../content';
import { center, find, fromMarkup, wait } from '../shared/dom';
import { prefersReducedMotion } from '../shared/motion';
import './balloons.css';

/** Light, shade and spark colour of each balloon: all warm, because all can be touched. */
const TINTS = [
  ['#ffe08a', '#e8961f'],
  ['#ffc489', '#e06a2b'],
  ['#ffd36e', '#ee8a1c'],
  ['#ffb9a0', '#dd5b4d'],
  ['#ffedb0', '#d99a16'],
] as const;

const BODY_PATH = 'M50 3C23 3 5 23 5 50c0 31 27 54 45 60 18-6 45-29 45-60C95 23 77 3 50 3Z';

/** Each balloon catches the aurora on its rims; `--tint` colours its gleam on the ice. */
const balloonMarkup = ([light, shade]: (typeof TINTS)[number], index: number) => `
  <button type="button" class="balloon" style="--tint:${light}" aria-label="Лопнуть шарик ${index + 1}">
    <svg viewBox="0 0 100 150" aria-hidden="true">
      <defs>
        <radialGradient id="balloon-${index}" cx="0.34" cy="0.28" r="0.8">
          <stop offset="0" stop-color="#fff6dc"/>
          <stop offset="0.28" stop-color="${light}"/>
          <stop offset="1" stop-color="${shade}"/>
        </radialGradient>
        <linearGradient id="rim-${index}" x1="0" x2="1">
          <stop offset="0" stop-color="#5cf2a8"/>
          <stop offset="0.3" stop-color="#5cf2a8" stop-opacity="0"/>
          <stop offset="0.7" stop-color="#a46cff" stop-opacity="0"/>
          <stop offset="1" stop-color="#a46cff"/>
        </linearGradient>
      </defs>
      <path d="M50 112c4 10-5 18 0 36" fill="none" stroke="#cde3ee" stroke-opacity="0.6" stroke-width="1.5"/>
      <path d="${BODY_PATH}" fill="url(#balloon-${index})"/>
      <path d="${BODY_PATH}" fill="none" stroke="url(#rim-${index})" stroke-width="3.5"/>
      <path d="M50 108l-7 9h14Z" fill="${shade}"/>
    </svg>
  </button>
`;

export const balloonsStage: Stage = {
  name: 'balloons',
  async run({ scene, gift, fx, help }) {
    const section = fromMarkup(`
      <section class="stage stage--balloons">
        <div class="gathering">
          <h2 class="prompt balloons__prompt">${BALLOON_PROMPT}</h2>
          <ul class="words" aria-live="polite">
            ${BALLOON_WORDS.map((word) => `<li class="words__item" aria-hidden="true">${word}</li>`).join('')}
          </ul>
          <p class="phrase" aria-live="polite"></p>
        </div>
        ${TINTS.map(balloonMarkup).join('')}
      </section>
    `);
    scene.append(section);
    const balloons = [...section.querySelectorAll<HTMLButtonElement>('.balloon')];
    const words = [...section.querySelectorAll<HTMLElement>('.words__item')];
    const prompt = find(section, '.balloons__prompt');
    const calm = prefersReducedMotion();
    const origin = gift.mouth();

    gsap.from(balloons, {
      x: calm ? 0 : (_: number, element: Element) => origin.x - center(element).x,
      y: calm ? 0 : (_: number, element: Element) => origin.y - center(element).y,
      scale: calm ? 1 : 0.1,
      opacity: 0,
      duration: 1.2,
      stagger: 0.14,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
    });
    gsap.from(prompt, { opacity: 0, duration: 0.7 });
    void gift.leave();

    let popped = 0;
    await new Promise<void>((resolve) => {
      const arm = () =>
        help.arm({
          target: () => balloons.find((balloon) => !balloon.disabled) ?? null,
          perform: () => {
            balloons
              .filter((balloon) => !balloon.disabled)
              .forEach((balloon, index) => gsap.delayedCall(index * 0.35, () => balloon.click()));
          },
        });

      balloons.forEach((balloon, index) => {
        balloon.addEventListener('click', () => {
          if (balloon.disabled) return;
          const from = center(balloon);
          balloon.disabled = true;
          gsap.killTweensOf(balloon);
          gsap.set(balloon, { autoAlpha: 0 });
          fx.burst(from, TINTS[index]?.[0] ?? '#ffd36e', 34, 280);
          // The words take the prompt's place.
          if (popped === 0) gsap.to(prompt, { autoAlpha: 0, duration: 0.3, overwrite: true });
          showWord(words[popped], from, calm);
          popped += 1;
          if (popped < balloons.length) arm();
          else resolve();
        });
      });
      arm();
    });
    help.disarm();

    await wait(1.7);
    const phrase = find(section, '.phrase');
    phrase.textContent = BALLOON_PHRASE;
    await gatherWords(words, phrase, calm);
    fx.burst(center(phrase), '#8dffd0', calm ? 18 : 40, 260);
    await wait(1.9);
    await gsap.to(section, { opacity: 0, duration: 0.6 });
    section.remove();
  },
};

/** The five words draw together at the top and become the phrase. */
function gatherWords(words: HTMLElement[], phrase: HTMLElement, calm: boolean): gsap.core.Timeline {
  const meeting = center(phrase);
  return gsap
    .timeline()
    .to(words, {
      x: calm ? 0 : (_: number, word: Element) => meeting.x - center(word).x,
      y: calm ? 0 : (_: number, word: Element) => meeting.y - center(word).y,
      scale: calm ? 1 : 0.4,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.in',
    })
    .fromTo(
      phrase,
      { opacity: 0, scale: calm ? 1 : 0.6 },
      { opacity: 1, scale: 1, duration: 0.8, ease: 'power3.out' },
      '-=0.25',
    );
}

/** The word appears where the balloon burst, then flies up to its place. */
function showWord(word: HTMLElement | undefined, from: { x: number; y: number }, calm: boolean): void {
  if (!word) return;
  word.removeAttribute('aria-hidden');
  if (calm) {
    gsap.to(word, { opacity: 1, duration: 0.6 });
    return;
  }
  const slot = center(word);
  gsap
    .timeline()
    .fromTo(
      word,
      { x: from.x - slot.x, y: from.y - slot.y, scale: 0.4, opacity: 0 },
      { scale: 1.35, opacity: 1, duration: 0.3, ease: 'power3.out' },
    )
    .to(word, { x: 0, y: 0, scale: 1, duration: 0.8, ease: 'power2.inOut' }, '+=0.45');
}
