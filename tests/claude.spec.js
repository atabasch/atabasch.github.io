const { test, expect } = require('@playwright/test');

test('/claude/ açılır, menüde Claude işaretli, meta doğru', async ({ page }) => {
  const res = await page.goto('/claude/');
  expect(res.status()).toBe(200);
  await expect(page.locator('body[data-konu="claude"]')).toHaveCount(1);
  await expect(page.locator('.site-nav a[data-id="claude"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://note.atabasch.com/claude/');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('.hero p.surum')).toHaveCount(1);
});

test('üst menü sırası: docker, git, debian, claude', async ({ page }) => {
  await page.goto('/claude/');
  const idler = await page.locator('.site-nav a[data-id]').evaluateAll((a) => a.map((x) => x.dataset.id));
  expect(idler.slice(0, 4)).toEqual(['docker', 'git', 'debian', 'claude']);
});

test('/claude/ yüklenirken yerel sunucudan 400 ve üstü dönmez', async ({ page }) => {
  const hatalar = [];
  page.on('response', (r) => {
    if (new URL(r.url()).host === 'localhost:8000' && r.status() >= 400) hatalar.push(`${r.status()} ${r.url()}`);
  });
  await page.goto('/claude/', { waitUntil: 'networkidle' });
  expect(hatalar).toEqual([]);
});

test('375 pikselde yatay taşma yok', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/claude/');
  const tasma = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(tasma).toBe(false);
});

test('sol bölüm menüsü en az 5 bağlantı, hedefleri sayfada var', async ({ page }) => {
  await page.goto('/claude/');
  const idler = await page.locator('.wrap > nav a[href^="#"]').evaluateAll((a) => a.map((x) => x.getAttribute('href').slice(1)));
  expect(idler.length).toBeGreaterThanOrEqual(5);
  const eksik = await page.evaluate((l) => l.filter((id) => !document.getElementById(id)), idler);
  expect(eksik).toEqual([]);
});

test('/claude/ sayfa içi arama süzer', async ({ page }) => {
  await page.goto('/claude/');
  await page.fill('#q', 'compact');
  const gorunen = page.locator('.r:not([hidden])');
  expect(await gorunen.count()).toBeGreaterThan(0);
  for (const t of await gorunen.allTextContents()) expect(t.toLowerCase()).toContain('compact');
});

test('ana sayfada Claude kartı ve sitemap kaydı var', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('a.kart[data-id="claude"]')).toHaveAttribute('href', 'claude/');
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml).toContain('<loc>https://note.atabasch.com/claude/</loc>');
});
