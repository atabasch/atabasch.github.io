const { test, expect } = require('@playwright/test');

const KATEGORILER = ['Web sunucusu', 'Veritabanı', 'Programlama dili', 'Yardımcı paketler'];

test('/debian/ 200 döner, üst menü, canonical ve robots doğru', async ({ page }) => {
  const res = await page.goto('/debian/');
  expect(res.status()).toBe(200);
  await expect(page.locator('.site-nav a[data-id="debian"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://note.atabasch.com/debian/');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test('/debian/ yüklenirken yerel sunucudan 400 ve üstü dönmez', async ({ page }) => {
  const hatalar = [];
  page.on('response', (r) => {
    if (new URL(r.url()).host === 'localhost:8000' && r.status() >= 400) {
      hatalar.push(`${r.status()} ${r.url()}`);
    }
  });
  await page.goto('/debian/', { waitUntil: 'networkidle' });
  expect(hatalar).toEqual([]);
});

test('kategori menüsü dört kategoriyi sırayla gösterir, Genel bakış işaretli kalır', async ({ page }) => {
  await page.goto('/debian/');
  await expect(page.locator('nav.kat .kat-ad')).toHaveText(KATEGORILER);
  const genel = page.locator('nav.kat a[aria-current="page"]');
  await expect(genel).toHaveCount(1);
  await expect(genel).toHaveAttribute('href', /(^|\/)debian\/$|^\.\/?$/);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  await expect(page.locator('nav.kat a[aria-current="page"]')).toHaveCount(1);
});

test('kategori menüsündeki her link 200 döner', async ({ page, request }) => {
  await page.goto('/debian/');
  const hrefler = await page.locator('nav.kat a').evaluateAll((a) => a.map((x) => x.href));
  expect(hrefler.length).toBeGreaterThan(0);
  for (const h of hrefler) {
    const r = await request.get(h);
    expect(r.status(), h).toBe(200);
  }
});

test('375 pikselde /debian/ yatay taşmaz', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const res = await page.goto('/debian/');
  expect(res.status()).toBe(200);
  const taşma = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(taşma).toBe(false);
});

test('ana sayfada debian kartı ve sitemap kaydı var', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('a.kart[data-id="debian"]')).toHaveAttribute('href', 'debian/');
  const r = await request.get('/sitemap.xml');
  expect(await r.text()).toContain('<loc>https://note.atabasch.com/debian/</loc>');
});
