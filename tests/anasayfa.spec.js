const { test, expect } = require('@playwright/test');

const CANON = 'https://note.atabasch.com';
const YEREL = 'http://localhost:8000';

async function metaDolu(page) {
  const d = await page.locator('meta[name="description"]').getAttribute('content');
  expect(d && d.trim().length).toBeGreaterThan(0);
  expect(d.length).toBeLessThanOrEqual(160);
}

test('ana sayfa açılır, menü ve çalışan konu kartları var', async ({ page, request }) => {
  const res = await page.goto('/');
  expect(res.status()).toBe(200);
  await expect(page.locator('.site-nav')).toBeVisible();
  const kartlar = page.locator('.kartlar a.kart');
  expect(await kartlar.count()).toBeGreaterThanOrEqual(1);
  await expect(page.locator('a.kart[data-id="docker"]')).toHaveCount(1);
  for (const href of await kartlar.evaluateAll((a) => a.map((x) => x.getAttribute('href')))) {
    const r = await request.get(new URL(href, YEREL + '/').href);
    expect(r.status(), href).toBe(200);
  }
});

test('ana sayfa canonical ve description taşır', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', CANON + '/');
  await metaDolu(page);
});

test('sitemap.xml geçerli adresler listeler', async ({ request }) => {
  const res = await request.get('/sitemap.xml');
  expect(res.status()).toBe(200);
  const locs = [...(await res.text()).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  expect(locs).toContain(CANON + '/docker.html');
  expect(locs.some((l) => l.includes('assets/sablon.html'))).toBe(false);
  for (const l of locs) {
    const r = await request.get(l.replace(CANON, YEREL));
    expect(r.status(), l).toBe(200);
  }
});

test('robots.txt sitemap satırını içerir', async ({ request }) => {
  const res = await request.get('/robots.txt');
  expect(res.status()).toBe(200);
  expect(await res.text()).toContain('Sitemap: ' + CANON + '/sitemap.xml');
});

test('404.html noindex, ana sayfa linki ve çalışan ortak dosyalar', async ({ page }) => {
  const hatalar = [];
  page.on('response', (r) => {
    if (new URL(r.url()).host === 'localhost:8000' && r.status() >= 400) hatalar.push(`${r.status()} ${r.url()}`);
  });
  const res = await page.goto('/404.html', { waitUntil: 'networkidle' });
  expect(res.status()).toBe(200);
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
  expect(await page.locator('a[href="/"]').count()).toBeGreaterThanOrEqual(1);
  expect(hatalar).toEqual([]);
});

test('docker.html SEO etiketlerini taşır', async ({ page }) => {
  await page.goto('/docker.html');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', CANON + '/docker.html');
  await metaDolu(page);
  await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
});
