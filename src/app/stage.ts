import type { Fx } from '../effects/fx';
import type { Gift } from '../scene/gift';
import type { Help } from '../shared/help';

export interface StageContext {
  /** The composition layer stages render into. */
  readonly scene: HTMLElement;
  /** Darkens the landscape behind the scene. */
  readonly night: HTMLElement;
  readonly gift: Gift;
  readonly fx: Fx;
  readonly help: Help;
}

export interface Stage {
  readonly name: 'entry' | 'lock' | 'balloons' | 'cards' | 'cake' | 'finale';
  /** Resolves once the player has completed the stage and it has left the screen. */
  run(context: StageContext): Promise<void>;
}
