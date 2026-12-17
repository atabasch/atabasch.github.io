const { test, expect } = require('@playwright/test');

const yol = '/docker-notlari.html';
test.use({ reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });

test('Docker notları ayrı açılır ve bölüm bağlantıları doğru yere gider', async ({ page }) => {
  expect((await page.goto(yol)).status()).toBe(200);
  await expect(page.locator('.site-nav [aria-current]')).toHaveAttribute('href', /\/docker\.html$/);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  const hedefler = await page.locator('main section').evaluateAll(s => s.map(x => '#' + x.id));
  expect(hedefler).toContain('#compose');
  expect(await page.locator('.wrap > nav a').evaluateAll(a => a.map(x => x.hash))).toEqual(hedefler);
  for (const link of await page.locator('a[href^="#"]').all()) {
    await expect(page.locator(await link.getAttribute('href'))).toHaveCount(1);
  }
  await page.locator('.hero a[href="#ilk"]').click();
  await expect(page.locator('#ilk h2')).toBeInViewport();
  await page.fill('#q', 'docker compose down');
  await expect(page.locator('#compose .warn')).toContainText('dosyalar silinir', { useInnerText: true });
  await expect(page.locator('#veri .warn')).toBeVisible();
  await expect(page.locator('#veri .warn')).toContainText('veriyi kaybedersin', { useInnerText: true });
  await page.locator('#q').press('Escape');
  await expect(page.locator('#ilk')).toContainText('127.0.0.1:8081:80');
  await page.locator('.wrap > nav a[href="#compose"]').click();
  await expect(page.locator('#compose h2')).toBeInViewport();
});

test('silme komutu ve uyarı hem kısayoldan hem aramayla bulunur', async ({ page }) => {
  expect((await page.goto(yol)).status()).toBe(200);
  await page.locator('.hero a[href="#sil"]').click();
  await expect(page.locator('#sil h2')).toBeInViewport();
  const sil = page.locator('#sil .r').filter({ hasText: 'docker rm not-web' });
  for (const ifade of ['sil', 'docker rm', 'container sil']) {
    await page.fill('#q', ifade);
    await expect(sil).toBeVisible();
    await expect(page.locator('#sil .warn')).toBeVisible();
    await expect(page.locator('#sil .warn')).toContainText('dosyalar silinir', { useInnerText: true });
    await expect(page.locator('#ilk .r').first()).toBeHidden();
  }
  await sil.locator('.cp').click();
  await expect(sil.locator('.cp')).toHaveText('Kopyalandı');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('docker rm not-web');
  await page.locator('#q').press('Escape');
  await expect(page.locator('#ilk .r').first()).toBeVisible();
  await page.fill('#q', 'docker rm');
  await page.locator('.wrap > nav a[href="#ilk"]').click();
  await expect(page.locator('#q')).toHaveValue('');
  await expect(page.locator('#ilk h2')).toBeInViewport();
});

test('telefonda çizimler ve komutlar ekrana sığar', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  expect((await page.goto(yol)).status()).toBe(200);
  await expect(page.locator('.hero svg')).toBeVisible();
  await expect(page.locator('main figure svg').first()).toBeVisible();
  const tasanlar = await page.locator('html, .hero, figure, .r').evaluateAll(alanlar =>
    alanlar.filter(x => x.scrollWidth > x.clientWidth).map(x => x.outerHTML.slice(0, 60)));
  expect(tasanlar).toEqual([]);
  await page.locator('.hero a[href="#sil"]').click();
  await expect(page.locator('#sil .risk .cp')).toBeInViewport({ ratio: 1 });
});
