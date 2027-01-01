import { expect, test, type Page } from '@playwright/test';
import { collectErrors, dragTo, expectInViewport, expectStage, expectTouchTargets } from './helpers';

const shot = (page: Page, project: string, name: string) =>
  page.screenshot({ path: `.impeccable/review/e2e/${project}-${name}.png` });

const BALLOON_PROMPT = 'В каждом шарике прячется слово о тебе. Лопни все!';
const CARDS_PROMPT = 'Три секрета из будущего. Чур, открыть все!';

async function middle(page: Page, selector: string): Promise<{ x: number; y: number }> {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw new Error(`Not visible: ${selector}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * Drags the match until its flame sits on the flame of a candle (1 or 2),
 * then carries the same drag through `onward`.
 */
async function bringMatchTo(page: Page, candle: number, onward: { x: number; y: number }[] = []): Promise<void> {
  const grip = await middle(page, '.match');
  const flame = await middle(page, '.match .flame');
  const wick = await middle(page, `.candle:nth-of-type(${candle}) .flame`);
  await page.mouse.move(grip.x, grip.y);
  await page.mouse.down();
  for (const point of [{ x: grip.x + wick.x - flame.x, y: grip.y + wick.y - flame.y }, ...onward]) {
    await page.mouse.move(point.x, point.y, { steps: 8 });
  }
  await page.mouse.up();
}

async function swipeAcrossCandles(page: Page): Promise<void> {
  const box = await page.locator('.candles').boundingBox();
  if (!box) throw new Error('Candles are not visible');
  const y = box.y + box.height * 0.6;
  await page.mouse.move(box.x - 20, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width + 20, y, { steps: 6 });
  await page.mouse.up();
}

async function walkThrough(page: Page, label: string): Promise<void> {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole('heading', { name: 'Тут кое-что для тебя' })).toBeVisible();
  await expectInViewport(page, '#open');
  await expectTouchTargets(page);
  await shot(page, label, '1-entry');
  await page.getByRole('button', { name: 'Открыть' }).click();

  // Lock: keyboard on the day drum, a real drag on the month drum.
  await expectStage(page, 'lock');
  const day = page.getByRole('spinbutton', { name: 'день' });
  const month = page.getByRole('spinbutton', { name: 'месяц' });
  await expect(page.getByText('Набери дату своего рождения')).toBeVisible();
  await expect(day).toHaveAttribute('aria-valuenow', '1');
  await expect(month).toHaveAttribute('aria-valuenow', '1');
  await page.waitForTimeout(1600);
  await expectInViewport(page, '.drum__window');
  await expectInViewport(page, '.drum__step');
  await expectTouchTargets(page);
  await shot(page, label, '2-lock');
  const box = await month.boundingBox();
  if (!box) throw new Error('Month drum is not visible');
  await dragTo(page, '.drum:nth-child(2) .drum__window', {
    x: box.x + box.width / 2,
    y: box.y + box.height / 2 - box.height / 3,
  });
  await expect(month).toHaveAttribute('aria-valuenow', '2');
  for (let press = 0; press < 11; press += 1) await day.press('ArrowUp');

  // Balloons.
  await expectStage(page, 'balloons');
  await page.waitForTimeout(2400);
  await expectInViewport(page, '.balloon');
  await expectTouchTargets(page);
  await expect(page.getByText(BALLOON_PROMPT)).toBeVisible();
  await shot(page, label, '3-balloons');
  const balloons = page.locator('.balloon');
  await balloons.nth(0).click();
  await expect(page.getByText(BALLOON_PROMPT)).toBeHidden();
  for (let index = 1; index < 3; index += 1) await balloons.nth(index).click();
  await page.waitForTimeout(1800);
  await shot(page, label, '3-balloons-words');
  for (let index = 3; index < 5; index += 1) await balloons.nth(index).click();
  await expect(page.getByText('Это всё ты')).toBeVisible();
  await page.waitForTimeout(1100);
  await shot(page, label, '3-balloons-phrase');

  // Cards.
  await expectStage(page, 'cards');
  await page.waitForTimeout(1400);
  await expectInViewport(page, '.card');
  await expectTouchTargets(page);
  await expect(page.getByText(CARDS_PROMPT)).toBeVisible();
  await shot(page, label, '4-cards');
  const cards = page.locator('.card');
  for (let index = 0; index < 2; index += 1) await cards.nth(index).click();
  await expect(page.getByText(CARDS_PROMPT)).toBeVisible();
  await cards.nth(2).click();
  await expect(page.getByText(CARDS_PROMPT)).toBeHidden();
  await page.waitForTimeout(1200);
  await shot(page, label, '4-cards-open');

  // Cake: filling, a dragged and a tapped treat, a match for each candle, a swipe to blow out.
  await expectStage(page, 'cake');
  await page.waitForTimeout(900);
  await expect(page.getByRole('button', { name: 'Клубника', exact: true }).first()).toBeVisible();
  await expectInViewport(page, '.filling');
  await expectInViewport(page, '.tray__item');
  await expectInViewport(page, '.candles');
  await expectTouchTargets(page);
  await shot(page, label, '5-cake');
  await page.getByRole('button', { name: 'Шоколад' }).click();
  const cake = await page.locator('.cake__body').boundingBox();
  if (!cake) throw new Error('Cake is not visible');
  await dragTo(page, '.tray__item:nth-child(1)', {
    x: cake.x + cake.width * 0.3,
    y: cake.y + cake.height * 0.55,
  });
  await expect(page.locator('.cake__treats .treat')).toHaveCount(1);
  // One treat does not unlock the candles.
  const match = page.locator('.match');
  await expect(page.getByText('Какой торт без вкусностей? Перетащи их на него')).toBeVisible();
  await expect(match).toBeHidden();
  await page.locator('.tray__item:nth-child(2)').click();
  await expect(match).toBeVisible();
  await expect(page.getByText('Укрась ещё или поднеси спичку к свечам')).toBeVisible();
  for (const item of [3, 4]) await page.locator(`.tray__item:nth-child(${item})`).click();
  await page.waitForTimeout(600);
  await expectInViewport(page, '.match');
  await expectTouchTargets(page);
  await shot(page, label, '5-cake-decorated');

  const candles = page.locator('.candles');
  const lit = page.locator('.candle.is-lit');
  await bringMatchTo(page, 2);
  await expect(lit).toHaveCount(1);
  await expect(page.locator('.candle:nth-of-type(2)')).toHaveClass(/is-lit/);
  // Treats stay until both candles burn.
  await page.locator('.tray__item:nth-child(5)').click();
  await expect(page.locator('.cake__treats .treat')).toHaveCount(5);
  await page.waitForTimeout(600);
  await shot(page, label, '5-cake-one-lit');

  // The drag that lights the last candle goes on across both without blowing them out.
  const area = await candles.boundingBox();
  if (!area) throw new Error('Candles are not visible');
  const across = area.y + area.height * 0.6;
  await bringMatchTo(page, 1, [
    { x: area.x - 20, y: across },
    { x: area.x + area.width + 20, y: across },
  ]);
  await expect(lit).toHaveCount(2);
  await expect(candles).toHaveClass(/is-lit/);
  await expect(match).toBeHidden();
  await expect(page.locator('.tray')).toBeHidden();
  await expect(page.getByText('Загадай желание и задуй свечи взмахом')).toBeVisible();
  await page.waitForTimeout(900);
  await shot(page, label, '5-cake-lit');
  // A tap does not blow them out; a swipe does.
  await candles.click();
  await expect(candles).not.toHaveClass(/is-out/);
  await swipeAcrossCandles(page);
  await expect(candles).toHaveClass(/is-out/);
  await page.waitForTimeout(900);
  await shot(page, label, '5-cake-smoke');

  // Finale.
  await expectStage(page, 'finale');
  await page.waitForTimeout(2200);
  await shot(page, label, '6-finale-fireworks');
  const again = page.getByRole('button', { name: 'Посмотреть ещё раз' });
  await expect(again).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1800);
  await expect(page.getByText('Мне очень повезло дружить с тобой!')).toBeVisible();
  await expectInViewport(page, '.finale__again');
  await expectInViewport(page, '.letter');
  await expectTouchTargets(page);
  await shot(page, label, '6-finale');
  await again.click();
  await expect(page.getByRole('button', { name: 'Открыть' })).toBeVisible();
}

test('every stage can be completed by hand', async ({ page }, info) => {
  const errors = collectErrors(page);
  await walkThrough(page, info.project.name);
  expect(errors).toEqual([]);
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('keeps every stage', async ({ page }, info) => {
    test.skip(!info.project.name.endsWith('portrait'), 'One screen size per browser is enough');
    const errors = collectErrors(page);
    await walkThrough(page, `${info.project.name}-reduced`);
    expect(errors).toEqual([]);
  });
});

test('every step can be completed with the help button', async ({ page }, info) => {
  const errors = collectErrors(page);
  await page.clock.install();
  await page.goto('/');

  const help = page.getByRole('button', { name: 'Помочь' });
  const useHelp = async (target: string, name: string) => {
    await expect(help).toBeHidden();
    await page.clock.fastForward(6000);
    await expect(page.locator(`${target}.is-hinted`)).toHaveCount(1);
    await expect(help).toBeHidden();
    await page.clock.fastForward(6000);
    await expect(help).toBeVisible();
    await expectInViewport(page, '#help');
    await shot(page, info.project.name, `help-${name}`);
    await help.click();
  };

  await useHelp('#open', 'entry');

  await expectStage(page, 'lock');
  await page.waitForTimeout(1600);
  await expect(page.locator('body')).not.toContainText('12.02');
  await useHelp('.lock', 'lock');

  await expectStage(page, 'balloons');
  await page.waitForTimeout(2400);
  await useHelp('.balloon:nth-of-type(1)', 'balloons');

  await expectStage(page, 'cards');
  await page.waitForTimeout(1400);
  await useHelp('.card:nth-child(1)', 'cards');

  await expectStage(page, 'cake');
  await page.waitForTimeout(900);
  await useHelp('.fillings', 'cake-filling');
  await useHelp('.tray', 'cake-decorate');
  await expect(page.locator('.cake__treats .treat')).toHaveCount(2);
  await useHelp('.match', 'cake-light');
  await expect(page.locator('.candle.is-lit')).toHaveCount(2);
  await useHelp('.candles', 'cake-blow');

  await expectStage(page, 'finale');
  await expect(page.getByRole('button', { name: 'Посмотреть ещё раз' })).toBeVisible({ timeout: 15_000 });
  expect(errors).toEqual([]);
});
