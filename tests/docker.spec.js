const { test, expect } = require('@playwright/test');

test('docker.html 200 ile açılır ve başlığı doğrudur', async ({ page }) => {
  const res = await page.goto('/docker.html');
  expect(res.status()).toBe(200);
  await expect(page).toHaveTitle('docker · cep rehberi');
});

test('375 pikselde yatay taşma yok', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/docker.html');
  const taşma = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(taşma).toBe(false);
});

test('sayfa içi arama satırları süzer', async ({ page }) => {
  await page.goto('/docker.html');
  await page.fill('#q', 'prune');
  const görünen = page.locator('.r:not([hidden])');
  expect(await görünen.count()).toBeGreaterThan(0);
  for (const metin of await görünen.allTextContents()) {
    expect(metin.toLowerCase()).toContain('prune');
  }
});
