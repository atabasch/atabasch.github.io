const { test, expect } = require('@playwright/test');

const yol = '/docker.html';
test.use({ reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });

test('ana Docker sayfası yeni notları ve bölüm bağlantılarını gösterir', async ({ page }) => {
  expect((await page.goto(yol)).status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('Docker notları');
  await expect(page.locator('.site-nav [aria-current]')).toHaveAttribute('href', /\/docker\.html$/);
  await expect(page.locator('meta[name=robots]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://note.atabasch.com/docker.html');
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

test('Docker önizleme bağlantısı bölümünü korur, eski adresler çalışır', async ({ page, request }) => {
  const eski = await request.get('/docker-notlari.html');
  expect(await eski.text()).toContain('name="robots" content="noindex"');
  await page.goto('/docker-notlari.html#ornekler');
  await expect(page).toHaveURL(/\/docker\.html#ornekler$/);
  await expect(page.locator('#ornekler h2')).toBeInViewport();
  for (const id of ['kurulum', 'imagelar', 'calistir', 'yonet', 'temizlik', 'arama', 'volume-ag', 'ozet']) {
    await expect(page.locator('#' + id)).toBeVisible();
  }
  await expect(page.locator('#imajlar')).toContainText('docker push');
  await page.fill('#q', 'prune');
  await expect(page.locator('#temizlik .warn')).toBeVisible();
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

const projeler = ['HTML / Nginx', 'JavaScript', 'PHP', 'Java', 'C#'];

test('kavram çizimi ve başvuru bölümleri menüden açılır', async ({ page }) => {
  await page.goto(yol);
  const basliklar = {
    kavramlar: ['Dockerfile', 'İmaj', 'Docker Hub', 'Container', 'Compose'],
    imajlar: ['docker pull', 'docker image ls'],
    container: ['docker exec', 'docker inspect'],
    talimatlar: ['FROM', 'COPY', 'RUN', 'CMD', 'EXPOSE'],
    anahtarlar: ['services', 'build', 'ports', 'volumes', 'environment', 'depends_on'],
  };
  for (const [id, terimler] of Object.entries(basliklar)) {
    await page.locator(`.wrap > nav a[href="#${id}"]`).click({ timeout: 2500 });
    await expect(page.locator('#' + id + ' h2')).toBeInViewport();
    for (const terim of terimler) await expect(page.locator('#' + id)).toContainText(terim);
  }
  await expect(page.locator('#kavramlar figure svg').first()).toBeVisible();
  await page.fill('#q', 'depends_on');
  await expect(page.locator('#anahtarlar')).toBeVisible();
});

test('her sekmede projeye ait dosyalar açılır ve doğru dosya kopyalanır', async ({ page }) => {
  await page.goto(yol + '#ornekler');
  const sekmeler = page.getByRole('tab');
  await expect(sekmeler).toHaveText(projeler);
  for (const [i, ad] of projeler.entries()) {
    await sekmeler.nth(i).click();
    const panel = page.getByRole('tabpanel');
    await expect(panel).toHaveCount(1);
    await expect(panel).toHaveAccessibleName(ad);
    await expect(sekmeler.nth(i)).toHaveAttribute('aria-selected', 'true');
    const bloklar = panel.locator('.blk');
    expect(await bloklar.count()).toBeGreaterThanOrEqual(3);
    for (const dosya of ['Dockerfile', 'compose.yaml']) {
      const blok = bloklar.filter({ has: page.getByText(dosya, { exact: true }) });
      await blok.locator('.cp').click();
      await expect(blok.locator('.cp')).toHaveText('Kopyalandı');
      const pano = await page.evaluate(() => navigator.clipboard.readText());
      expect(pano.replaceAll('\r\n', '\n')).toBe(await blok.locator('pre').textContent());
    }
  }
});

test('klavyeyle sekme değişir, arama gizli örneği bulur ve seçim korunur', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(yol + '#ornekler');
  const secili = page.getByRole('tab', { selected: true });
  await expect(secili).toHaveText(projeler[0]);
  for (const [tus, i] of [['ArrowLeft', 4], ['ArrowRight', 0], ['End', 4], ['Home', 0], ['ArrowRight', 1]]) {
    await secili.press(tus);
    await expect(secili).toHaveText(projeler[i]);
    await expect(secili).toBeFocused();
    await expect(secili).toBeInViewport();
  }
  await page.fill('#q', 'index.php');
  await expect(page.locator('#ornekler .blk:visible').first()).toContainText('index.php');
  await expect(page.locator('#ornekler')).not.toContainText('server.js', { useInnerText: true });
  await page.locator('#q').press('Escape');
  await expect(page.getByRole('tabpanel')).toHaveAccessibleName('JavaScript');
  await expect(secili).toHaveText('JavaScript');
  await page.fill('#q', 'C#');
  await expect(page.locator('#ornek-csharp .blk:visible')).toHaveCount(4);
  await expect(page.getByRole('button', { name: 'Kopyala: C# · Program.cs' })).toBeVisible();
  await page.fill('#q', 'JavaScript');
  await expect(page.locator('#ornek-js .blk:visible')).toHaveCount(3);
});

test('JavaScript kapalıyken beş projenin kodları da okunur', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto(yol);
    await expect(page.locator('#ornekler .proje:visible')).toHaveCount(projeler.length);
    await expect(page.locator('#ornekler .blk:visible pre').filter({ hasText: 'services:' })).toHaveCount(projeler.length);
  } finally {
    await page.close();
  }
});
