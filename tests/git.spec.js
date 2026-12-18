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

test('ilk bölümden durum komutu kopyalanır, ilk kayıt örneğine gidilir', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/git.html');
  await expect(page.locator('main section').first()).toHaveId('ozet');
  const kopyala = page.locator('#ozet').getByRole('button', { name: 'Kopyala: git status', exact: true });
  await kopyala.click();
  await expect(kopyala).toHaveText('Kopyalandı');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('git status');
  await page.locator('.hero a[href="#repo"]').click();
  await expect(page.locator('#repo h2')).toBeInViewport();
  await expect(page.locator('#repo .blk pre').first()).toHaveText('# Notlarım');
  await expect(page.locator('#repo .r > code')).toContainText(['git init -b main', 'git add README.md', 'git diff --staged', 'git commit -m']);
});

test('geri alma komutu arandığında ilgili uyarı da okunur', async ({ page }) => {
  await page.goto('/git.html');
  for (const [komut, risk] of [['git restore -- README.md', 'eklemediğin'], ['git clean -fd', 'takip etmediği'], ['git reset --hard', 'kaydedilmemiş']]) {
    await page.fill('#q', komut);
    await expect(page.locator('#geri-al .r:visible')).toContainText(komut);
    await expect(page.locator('#geri-al .note.warn:visible')).toHaveCount(1);
    await expect(page.locator('#geri-al .note.warn:visible')).toContainText(risk);
  }
  await page.press('#q', 'Escape');
  await expect(page.locator('#ozet')).toBeVisible();
});

test('dosyayı seçimden çıkarma ile içeriği silme aramada doğru başlıkta görünür', async ({ page }) => {
  await page.goto('/git.html');
  const baslik = page.locator('#geri-al h3:visible');
  await page.fill('#q', 'git restore -- README.md');
  await expect(baslik).toHaveText(['Dosyada yazdıklarımdan da vazgeçtim']);
  await page.fill('#q', 'git restore --staged README.md');
  await expect(baslik).toHaveText(['Dosya kalsın, bir sonraki kayda girmesin']);
  await expect(page.locator('#geri-al .warn:visible')).toHaveCount(0);
});

test('geri alma seçenekleri klavyeyle ve tıklayarak değişir, arama seçimi bozmaz', async ({ page }) => {
  await page.goto('/git.html#geri-al');
  const secili = page.getByRole('tab', { selected: true });
  const panel = page.getByRole('tabpanel');
  await expect(secili).toHaveText('Dosyayı seçtim');
  await expect(panel).toContainText('git restore --staged README.md');
  await secili.press('ArrowRight');
  await expect(secili).toHaveText('Henüz göndermedim');
  await expect(panel).toContainText('git reset --soft');
  await page.getByRole('tab', { name: 'GitHub’a gönderdim' }).click();
  await expect(panel).toContainText('git revert --no-edit HEAD');
  await page.fill('#q', 'git reset --soft');
  await expect(page.locator('#geri-al .r:visible')).toContainText('git reset --soft');
  await page.press('#q', 'Escape');
  await expect(panel).toHaveAccessibleName('GitHub’a gönderdim');
  await page.fill('#q', 'revert');
  await page.locator('.wrap > nav a[href="#repo"]').click();
  await expect(page.locator('#q')).toHaveValue('');
  await expect(page.locator('#repo h2')).toBeInViewport();
});

test('JavaScript kapalıyken geri alma örnekleri açık kalır', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto('/git.html#geri-al');
    const komutlar = await page.locator('#geri-al .r:visible > code').allTextContents();
    expect(komutlar).toEqual(expect.arrayContaining(['git restore --staged README.md', 'git reset --soft HEAD~1', 'git revert --no-edit HEAD', 'git clean -nd']));
  } finally { await page.close(); }
});
