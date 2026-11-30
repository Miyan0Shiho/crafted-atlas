import { test, expect } from '@playwright/test';

test('home, crafted filtering, live previews, search and specimen detail', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1')).toContainText('先看它');
  await expect(page.locator('canvas').first()).toBeVisible();
  await page.getByRole('link', { name: /浏览全部作品/ }).click();
  await expect(page).toHaveURL(/#\/atlas/);

  const crafted = page.getByRole('button', { name: '手作', exact: true });
  await crafted.click();
  await expect(crafted).toHaveAttribute('aria-pressed', 'true');

  await page.getByPlaceholder('搜标题、用途、材质或来源…').fill('按钮');
  const cards = page.getByRole('link', { name: /^打开标本：/ });
  await expect(cards.first()).toBeVisible();
  const hrefs = await cards.evaluateAll(nodes => nodes.map(n => n.getAttribute('href')));
  expect(hrefs.length).toBeGreaterThan(0);
  expect(hrefs.every(h => h?.includes('/s/crafted--'))).toBeTruthy();

  // a card shows a description and can play its motion in the list
  await expect(page.locator('article p').first()).not.toBeEmpty();
  const play = page.getByRole('button', { name: /播放动效|重新播放动效/ }).first();
  if (await play.count()) {
    await play.click();
    await expect(page.locator('article iframe').first()).toBeVisible({ timeout: 8000 });
  }

  await cards.first().click();
  await expect(page).toHaveURL(/#\/s\/crafted--/);
  await expect(page.locator('h1')).toContainText('按钮');
  await expect(page.getByText('作品数据', { exact: true })).toBeVisible();
});

test('language switch gives a complete Chinese and English shell', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('h1')).toContainText('See how');
  await expect(page.getByRole('link', { name: 'Atlas', exact: true }).first()).toBeVisible();
  await expect(page.getByText('Drag · hover · click to open', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Atlas', exact: true }).first().click();
  await expect(page.locator('h1')).toContainText('The atlas');
  await expect(page.getByRole('button', { name: 'All intents', exact: true })).toBeVisible();
  await expect(page.getByPlaceholder('Search titles, uses, materials or sources…')).toBeVisible();

  await page.getByRole('button', { name: '中', exact: true }).click();
  await expect(page.locator('h1')).toContainText('全部作品');
  await expect(page.getByRole('button', { name: '全部方向', exact: true })).toBeVisible();
});

test('filtering by intent keeps the URL and can be reset', async ({ page }) => {
  await page.goto('/#/atlas?group=type', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/group=type/);
  const cards = page.getByRole('link', { name: /^打开标本：/ });
  await expect(cards.first()).toBeVisible();
  await expect(page.locator('[class*="resultCount"]')).toContainText('107');
  await page.getByRole('button', { name: /全部方向/ }).click();
  await expect(page.locator('[class*="resultCount"]')).toContainText('1,069');
  await expect(page).not.toHaveURL(/group=type/);
});

test('returning to the atlas restores filters and scroll position', async ({ page }) => {
  await page.goto('/#/atlas?category=cards', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 1300));
  await page.waitForTimeout(400);
  const before = await page.evaluate(() => window.scrollY);
  const target = page.locator('a[aria-label^="打开标本"]').nth(4);
  const href = await target.getAttribute('href');
  await page.evaluate((next) => {
    const link = Array.from(document.querySelectorAll('a')).find((a) => a.getAttribute('href') === next);
    (link as HTMLAnchorElement | undefined)?.click();
  }, href);
  await expect(page).toHaveURL(/#\/s\//);
  await page.goBack();
  await expect(page).toHaveURL(/category=cards/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(before - 8);
});

test('mobile filters stay collapsed until asked', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/atlas', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[class*="filterPanel"]').first()).toBeHidden();
  await page.getByRole('button', { name: /筛选/ }).click();
  await expect(page.locator('[class*="filterPanel"]').first()).toBeVisible();
  await expect(page.getByRole('button', { name: '全部方向', exact: true })).toBeVisible();
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('does not auto-mount list previews', async ({ page }) => {
    await page.goto('/#/atlas', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);
    await expect(page.locator('article iframe')).toHaveCount(0);
  });
});

test('route first demo and source provenance', async ({ page }) => {
  await page.goto('/#/route', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1')).toContainText('十件');
  await page.getByRole('link', { name: /打开标本/ }).first().click();
  await expect(page).toHaveURL(/#\/s\//);
  await expect(page.locator('h1')).toBeVisible();
  await page.goto('/#/sources', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1')).toContainText('七个来源');
  await expect(page.getByRole('link', { name: '筛出全部 →' })).toHaveCount(7);
});

test('390px routes fit without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/', '/atlas', '/route', '/sources']) {
    await page.goto('/#' + route, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), { message: route }).toBeLessThanOrEqual(1);
  }
});