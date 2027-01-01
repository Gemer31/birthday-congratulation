import { expect, test, type Page } from '@playwright/test';
import { expectStage, takeHelp } from './helpers';

test.beforeEach(async ({ page }, info) => {
  test.skip(!info.project.name.endsWith('portrait'), 'One screen size per browser is enough');
  await page.clock.install();
  await page.goto('/');
});

async function goToLock(page: Page): Promise<void> {
  await takeHelp(page);
  await expectStage(page, 'lock');
  await page.waitForTimeout(1600);
}

/**
 * A touch drag that ends away from the cake. Browsers send no click after a
 * touch drag, which synthetic pointer events reproduce in every engine.
 */
async function missedTouchDrag(page: Page, selector: string): Promise<void> {
  await page.locator(selector).evaluate((element) => {
    // Synthetic pointers cannot be captured.
    element.setPointerCapture = () => {};
    const rect = element.getBoundingClientRect();
    const fire = (type: string, x: number, y: number) =>
      element.dispatchEvent(
        new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch', clientX: x, clientY: y }),
      );
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    fire('pointerdown', x, y);
    fire('pointermove', x, y - 40);
    fire('pointermove', 4, 4);
    fire('pointerup', 4, 4);
  });
}

async function goToCake(page: Page): Promise<void> {
  await goToLock(page);
  await takeHelp(page);
  await expectStage(page, 'balloons');
  await page.waitForTimeout(2400);
  await takeHelp(page);
  await expectStage(page, 'cards');
  await page.waitForTimeout(1400);
  await takeHelp(page);
  await expectStage(page, 'cake');
  await page.waitForTimeout(900);
}

test('help still places treats after a missed touch drag', async ({ page }) => {
  await goToCake(page);
  await page.locator('.filling[data-filling="strawberry"]').click();

  await missedTouchDrag(page, '.tray__item:nth-child(1)');
  await expect(page.locator('.cake__treats .treat')).toHaveCount(0);
  await takeHelp(page);

  await expect(page.locator('.cake__treats .treat')).toHaveCount(2);
});

test('a tap or Enter on the match lights the next candle, Enter blows them out', async ({ page }) => {
  await goToCake(page);
  await page.locator('.filling[data-filling="mango"]').press('Enter');
  for (const item of [1, 2]) await page.locator(`.tray__item:nth-child(${item})`).press('Enter');

  const match = page.locator('.match');
  const lit = page.locator('.candle.is-lit');
  await match.click();
  await expect(lit).toHaveCount(1);
  await match.press('Enter');
  await expect(lit).toHaveCount(2);

  const candles = page.locator('.candles');
  await expect(candles).toBeFocused();
  await candles.press('Enter');
  await expect(candles).toHaveClass(/is-out/);
});

test('help still opens the lock when a finger lands on a spinning drum', async ({ page }) => {
  await goToLock(page);
  await takeHelp(page);
  await page.locator('.drum__window').first().click();
  await takeHelp(page);

  await expectStage(page, 'balloons');
});
