const { test, expect } = require('@playwright/test');

test('git.html açılır, menüde Git işaretli', async ({ page }) => {
  const res = await page.goto('/git.html');
  expect(res.status()).toBe(200);
  await expect(page.locator('.site-nav a[data-id="git"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://note.atabasch.com/git.html');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test('git.html sayfa içi arama süzer', async ({ page }) => {
  await page.goto('/git.html');
  await page.fill('#q', 'stash');
  const gorunen = page.locator('.r:not([hidden])');
  expect(await gorunen.count()).toBeGreaterThan(0);
  for (const t of await gorunen.allTextContents()) expect(t.toLowerCase()).toContain('stash');
});

test('ana sayfada Git kartı ve sitemap kaydı var', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('a.kart[data-id="git"]')).toHaveAttribute('href', 'git.html');
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml).toContain('<loc>https://note.atabasch.com/git.html</loc>');
});
