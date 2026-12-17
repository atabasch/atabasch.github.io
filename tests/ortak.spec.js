const { test, expect } = require('@playwright/test');

test('docker.html ortak menüyü gösterir ve kendi linkini işaretler', async ({ page }) => {
  await page.goto('/docker.html');
  await expect(page.locator('.site-nav')).toBeVisible();
  await expect(page.locator('.site-nav a.site-home')).toHaveCount(1);
  await expect(page.locator('.site-nav a[data-id="docker"]')).toHaveAttribute('aria-current', 'page');
});

test('aşağı kaydırınca üst menüdeki işaret kaybolmaz', async ({ page }) => {
  await page.goto('/docker.html');
  await page.locator('#compose').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await expect(page.locator('.site-nav a[data-id="docker"]')).toHaveAttribute('aria-current', 'page');
});

test('docker.html yüklenirken yerel sunucudan 400 ve üstü dönmez', async ({ page }) => {
  const hatalar = [];
  page.on('response', (r) => {
    if (new URL(r.url()).host === 'localhost:8000' && r.status() >= 400) {
      hatalar.push(`${r.status()} ${r.url()}`);
    }
  });
  await page.goto('/docker.html', { waitUntil: 'networkidle' });
  expect(hatalar).toEqual([]);
});

test('docker.html ortak stil ve betiği yükler', async ({ page }) => {
  await page.goto('/docker.html');
  await expect(page.locator('link[href$="assets/site.css"]')).toHaveCount(1);
  await expect(page.locator('script[src$="assets/sayfa.js"]')).toHaveCount(1);
});

test.describe('kopyala', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  test('Kopyala düğmesi satırın komutunu panoya yazar', async ({ page }) => {
    await page.goto('/docker.html');
    const satır = page.locator('.r').first();
    const düğme = satır.locator('.cp');
    await düğme.click();
    await expect(düğme).toHaveText('Kopyalandı');
    const beklenen = (await satır.locator('code').first().textContent()).trim();
    const pano = await page.evaluate(() => navigator.clipboard.readText());
    expect(pano.trim()).toBe(beklenen);
  });
});

test('375 pikselde sayfa taşmaz ve menü görünür kalır', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/docker.html');
  await expect(page.locator('.site-nav')).toBeVisible();
  const taşma = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(taşma).toBe(false);
});

test('sablon.html açılır, menü ve arama içerir', async ({ page }) => {
  const res = await page.goto('/assets/sablon.html');
  expect(res.status()).toBe(200);
  await expect(page.locator('.site-nav')).toBeVisible();
  await expect(page.locator('#q')).toHaveCount(1);
});

// Telefonda bölüm takibi sol menüyü görünür yapmak için sayfayı menüye geri çekiyordu (2026-12-17).
for (const yol of ['/docker.html', '/git.html', '/claude/', '/dokploy.html', '/cloudflare.html']) {
  test(`${yol} 375 pikselde aşağı kaydırılabilir, sayfa geri çekilmez`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(yol);
    await page.mouse.move(187, 400);
    let once = 0;
    for (let i = 0; i < 10; i++) {
      await page.mouse.wheel(0, 500);
      await page.waitForTimeout(200);
      const y = await page.evaluate(() => scrollY);
      expect(y, `${i + 1}. kaydırmada sayfa geri çekildi`).toBeGreaterThan(once);
      once = y;
    }
  });
}
