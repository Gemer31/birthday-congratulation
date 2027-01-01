import type { Stage, StageContext } from './stage';

/** Plays the stages once, in order. */
export async function playStages(stages: readonly Stage[], context: StageContext): Promise<void> {
  for (const stage of stages) {
    document.body.dataset.stage = stage.name;
    await stage.run(context);
    context.help.disarm();
  }
}
