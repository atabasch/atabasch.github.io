const { test, expect } = require('@playwright/test');

const DUGME = '.site-nav .tema-dugme';
const tema = (page) => page.evaluate(() => document.documentElement.dataset.theme);
const zemin = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test.describe('tema düğmesi (açık başlangıç)', () => {
  test.use({ colorScheme: 'light' });

  test('docker.html: düğme görünür ve en az 44x44 piksel', async ({ page }) => {
    await page.goto('/docker.html');
    const düğme = page.locator(DUGME);
    await expect(düğme).toBeVisible();
    const kutu = await düğme.boundingBox();
    expect(kutu.width).toBeGreaterThanOrEqual(44);
    expect(kutu.height).toBeGreaterThanOrEqual(44);
  });

  test('tıklanınca tema, zemin rengi ve aria-label değişir', async ({ page }) => {
    await page.goto('/docker.html');
    const düğme = page.locator(DUGME);
    const önceTema = await tema(page);
    const önceZemin = await zemin(page);
    const önceEtiket = await düğme.getAttribute('aria-label');
    await düğme.click();
    expect(await tema(page)).toBe('dark');
    expect(await tema(page)).not.toBe(önceTema);
    expect(await zemin(page)).not.toBe(önceZemin);
    await expect(düğme).toHaveAttribute('aria-label', 'Açık temaya geç');
    expect(önceEtiket).toBe('Koyu temaya geç');
  });

  test('yenileyince seçilen tema kalır', async ({ page }) => {
    await page.goto('/docker.html');
    await page.locator(DUGME).click();
    const seçilen = await tema(page);
    await page.reload();
    expect(await tema(page)).toBe(seçilen);
    expect(await page.evaluate(() => localStorage.getItem('tema'))).toBe(seçilen);
  });

  test('ikinci tıklama ilk temaya döndürür', async ({ page }) => {
    await page.goto('/docker.html');
    const düğme = page.locator(DUGME);
    await düğme.click();
    const ilkZemin = await zemin(page);
    await düğme.click();
    expect(await tema(page)).toBe('light');
    expect(await zemin(page)).not.toBe(ilkZemin);
    await expect(düğme).toHaveAttribute('aria-label', 'Koyu temaya geç');
  });

  test('alt klasördeki /debian/ sayfasında da düğme çalışır', async ({ page }) => {
    await page.goto('/debian/');
    const düğme = page.locator(DUGME);
    await expect(düğme).toBeVisible();
    await düğme.click();
    expect(await tema(page)).toBe('dark');
    await page.reload();
    expect(await tema(page)).toBe('dark');
  });

  test('375 piksel genişlikte düğme görünür ve sayfa yatay taşmaz', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/docker.html');
    await expect(page.locator(DUGME)).toBeVisible();
    const taşma = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(taşma).toBe(false);
  });
});

test.describe('tema düğmesi (koyu başlangıç)', () => {
  test.use({ colorScheme: 'dark' });

  test('sistem koyuyken ilk tıklama açık temaya geçirir', async ({ page }) => {
    await page.goto('/docker.html');
    await page.locator(DUGME).click();
    expect(await tema(page)).toBe('light');
  });
});
