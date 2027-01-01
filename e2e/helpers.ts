import { expect, type Page } from '@playwright/test';

export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

export async function expectStage(page: Page, stage: string): Promise<void> {
  await expect(page.locator(`.stage--${stage}`)).toBeVisible({ timeout: 20_000 });
}

/** Sits idle until help is offered, then takes it. Needs `page.clock.install()`. */
export async function takeHelp(page: Page): Promise<void> {
  await page.clock.fastForward(6000);
  await page.clock.fastForward(6000);
  await page.getByRole('button', { name: 'Помочь' }).click();
}

/** Every control on screen offers at least a 44x44px touch target. */
export async function expectTouchTargets(page: Page): Promise<void> {
  const small = await page.locator('button:visible, [role="spinbutton"]:visible').evaluateAll((elements) =>
    elements
      .map((element) => ({ element, rect: element.getBoundingClientRect() }))
      // Half a pixel of tolerance for layout rounding.
      .filter(({ rect }) => rect.width < 43.5 || rect.height < 43.5)
      .map(({ element, rect }) => `${element.getAttribute('class')} ${rect.width}x${rect.height}`),
  );
  expect(small, 'touch targets under 44px').toEqual([]);
}

/** Every element matching `selector` lies fully inside the screen. */
export async function expectInViewport(page: Page, selector: string): Promise<void> {
  const outside = await page.locator(selector).evaluateAll((elements) =>
    elements
      .map((element) => element.getBoundingClientRect())
      .filter(
        (rect) =>
          rect.left < -1 ||
          rect.top < -1 ||
          rect.right > window.innerWidth + 1 ||
          rect.bottom > window.innerHeight + 1,
      )
      .map((rect) => `${rect.left},${rect.top} ${rect.width}x${rect.height}`),
  );
  expect(outside, `${selector} outside the screen`).toEqual([]);
}

/** Drags with a real pointer from the centre of `from` to a point, at a human pace. */
export async function dragTo(page: Page, from: string, to: { x: number; y: number }): Promise<void> {
  const box = await page.locator(from).first().boundingBox();
  if (!box) throw new Error(`Not visible: ${from}`);
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  const steps = 8;
  for (let step = 1; step <= steps; step += 1) {
    await page.waitForTimeout(40);
    await page.mouse.move(
      start.x + ((to.x - start.x) * step) / steps,
      start.y + ((to.y - start.y) * step) / steps,
    );
  }
  await page.waitForTimeout(120);
  await page.mouse.up();
}
