const { test, expect } = require('@playwright/test');

const SAYFA = '/claude/eklentiler.html';

test('eklentiler sayfası açılır, menüde Claude işaretli, meta doğru', async ({ page }) => {
  const res = await page.goto(SAYFA);
  expect(res.status()).toBe(200);
  await expect(page.locator('body[data-konu="claude"]')).toHaveCount(1);
  await expect(page.locator('.site-nav a[data-id="claude"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://note.atabasch.com/claude/eklentiler.html');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('.hero p.surum')).toHaveCount(1);
});

test('eklentiler yüklenirken yerel sunucudan 400 ve üstü dönmez', async ({ page }) => {
  const hatalar = [];
  page.on('response', (r) => {
    if (new URL(r.url()).host === 'localhost:8000' && r.status() >= 400) hatalar.push(`${r.status()} ${r.url()}`);
  });
  await page.goto(SAYFA, { waitUntil: 'networkidle' });
  expect(hatalar).toEqual([]);
});

test('eklentiler 375 pikselde yatay taşma yok', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(SAYFA);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});

test('eklentiler bölüm menüsü en az 5 bağlantı, hedefleri sayfada var', async ({ page }) => {
  await page.goto(SAYFA);
  const idler = await page.locator('.wrap > nav a[href^="#"]').evaluateAll((a) => a.map((x) => x.getAttribute('href').slice(1)));
  expect(idler.length).toBeGreaterThanOrEqual(5);
  const eksik = await page.evaluate((l) => l.filter((id) => !document.getElementById(id)), idler);
  expect(eksik).toEqual([]);
});

test('eklentiler arama "install" ile süzer', async ({ page }) => {
  await page.goto(SAYFA);
  await page.fill('#q', 'install');
  const gorunen = page.locator('.r:not([hidden])');
  expect(await gorunen.count()).toBeGreaterThan(0);
  for (const t of await gorunen.allTextContents()) expect(t.toLowerCase()).toContain('install');
});

test('eklentiler sayfasından rehbere link var ve /claude/ açılır', async ({ page }) => {
  await page.goto(SAYFA);
  const link = page.locator('.wrap > nav a[href="./"]');
  await expect(link).toHaveCount(1);
  await link.click();
  await expect(page).toHaveURL(/\/claude\/$/);
  await expect(page.locator('body[data-konu="claude"]')).toHaveCount(1);
});

test('rehberden eklentiler sayfasına link var', async ({ page }) => {
  await page.goto('/claude/');
  await expect(page.locator('.wrap > nav a[href="eklentiler.html"]')).toHaveCount(1);
});

test('sitemap eklentiler sayfasını içerir', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml).toContain('<loc>https://note.atabasch.com/claude/eklentiler.html</loc>');
});
