import { playStages } from './app/controller';
import { Aurora } from './effects/aurora';
import { Fx } from './effects/fx';
import { startLoop } from './effects/loop';
import { Gift } from './scene/gift';
import { find } from './shared/dom';
import { Help } from './shared/help';
import { balloonsStage } from './stages/balloons';
import { cakeStage } from './stages/cake';
import { cardsStage } from './stages/cards';
import { entryStage } from './stages/entry';
import { finaleStage } from './stages/finale';
import { lockStage } from './stages/lock';

const aurora = new Aurora(find<HTMLCanvasElement>(document, '#aurora'));
const fx = new Fx(find<HTMLCanvasElement>(document, '#fx'));
const help = new Help(find<HTMLButtonElement>(document, '#help'), aurora);

startLoop((time, delta) => {
  aurora.draw(delta);
  fx.draw(delta, time);
});

// The sky answers every touch.
document.addEventListener('pointerdown', (event) => aurora.pulse(event.clientX));

// Page gestures must not steal swipes and drags, including in in-app browsers.
document.addEventListener(
  'touchmove',
  (event) => {
    if (!(event.target as Element).closest('[data-scrollable]')) event.preventDefault();
  },
  { passive: false },
);

void playStages([entryStage, lockStage, balloonsStage, cardsStage, cakeStage, finaleStage], {
  scene: find(document, '#scene'),
  night: find(document, '#night'),
  gift: new Gift(find(document, '#gift')),
  fx,
  help,
});
