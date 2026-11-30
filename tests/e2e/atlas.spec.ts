import { test, expect } from '@playwright/test';
test('home, crafted filtering, search and specimen detail', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1')).toContainText('别只看它');
  await expect(page.locator('canvas').first()).toBeVisible();
  await page.getByRole('link', { name: /进入图鉴/ }).click();
  await expect(page).toHaveURL(/#\/atlas/);
  const crafted = page.getByRole('button', { name: /CRAFTED/ });
  await crafted.click();
  await expect(crafted).toHaveAttribute('aria-pressed', 'true');
  await page.getByPlaceholder('搜标题、行为、材质、来源…').fill('按钮');
  const cards = page.getByRole('link', { name: /^打开标本：/ });
  await expect(cards.first()).toBeVisible();
  const hrefs = await cards.evaluateAll(nodes => nodes.map(n => n.getAttribute('href')));
  expect(hrefs.every(h => h?.includes('/s/crafted--'))).toBeTruthy();
  await cards.first().click();
  await expect(page).toHaveURL(/#\/s\/crafted--/);
  await expect(page.locator('h1')).toContainText('按钮');
  await expect(page.getByText('SPECIMEN DATA', { exact: true })).toBeVisible();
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
