import { expect, test, type Page } from '@playwright/test';
import { expectInViewport, expectStage, expectTouchTargets } from './helpers';

/** Small and common phones, both ways up. */
const SCREENS = [
  [320, 568],
  [360, 640],
  [390, 844],
  [568, 320],
  [667, 375],
  [844, 340],
  [844, 390],
] as const;

const PARTS = '.stage--lock .prompt, .lock__shackle, .drum__step, .drum__window, .drum__caption, #help';

/** Pairs of lock stage parts whose boxes intersect. */
async function overlaps(page: Page): Promise<string[]> {
  return page.locator(PARTS).evaluateAll((elements) => {
    const boxes = elements.map((element) => {
      // The prompt's box spans the screen; only its text counts.
      const range = document.createRange();
      range.selectNodeContents(element);
      const rect = element.matches('.prompt') ? range.getBoundingClientRect() : element.getBoundingClientRect();
      return { name: element.id || element.getAttribute('class'), rect };
    });
    return boxes.flatMap((a, index) =>
      boxes
        .slice(index + 1)
        .filter(
          (b) =>
            Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left) > 0.5 &&
            Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top) > 0.5,
        )
        .map((b) => `${a.name} / ${b.name}`),
    );
  });
}

test('the lock stage fits every phone with 44px controls', async ({ page }, info) => {
  test.skip(!info.project.name.endsWith('portrait'), 'The test sets its own screen sizes');
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Открыть' }).click();
  await expectStage(page, 'lock');
  await page.waitForTimeout(1600);
  await page.clock.fastForward(6000);
  await page.clock.fastForward(6000);
  await expect(page.locator('#help')).toBeVisible();

  for (const [width, height] of SCREENS) {
    await test.step(`${width}x${height}`, async () => {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(600);
      await expectTouchTargets(page);
      await expectInViewport(page, PARTS);
      expect(await overlaps(page), `overlaps at ${width}x${height}`).toEqual([]);
      await page.screenshot({ path: `.impeccable/review/e2e/${info.project.name}-lock-${width}x${height}.png` });
    });
  }
});
