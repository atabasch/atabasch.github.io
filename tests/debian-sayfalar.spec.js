const { test, expect } = require('@playwright/test');

const SAYFALAR = [
  { ad: 'nginx', yol: '/debian/nginx.html', ara: 'reload' },
  { ad: 'apache', yol: '/debian/apache.html', ara: 'reload' },
  { ad: 'mysql', yol: '/debian/mysql.html', ara: 'restart' },
  { ad: 'mariadb', yol: '/debian/mariadb.html', ara: 'restart' },
  { ad: 'postgresql', yol: '/debian/postgresql.html', ara: 'restart' },
  { ad: 'mongodb', yol: '/debian/mongodb.html', ara: 'restart' },
  { ad: 'php', yol: '/debian/php.html', ara: 'restart' },
  { ad: 'python', yol: '/debian/python.html', ara: 'venv' },
  { ad: 'nodejs', yol: '/debian/nodejs.html', ara: 'npm' },
  { ad: 'docker', yol: '/debian/docker.html', ara: 'hello-world' },
  { ad: 'git', yol: '/debian/git.html', ara: 'config' },
  { ad: 'rar', yol: '/debian/rar.html', ara: 'unrar' },
];

for (const s of SAYFALAR) {
  test.describe(s.ad, () => {
    test('200 döner, konu, üst menü, canonical ve robots doğru', async ({ page }) => {
      const res = await page.goto(s.yol);
      expect(res.status()).toBe(200);
      await expect(page.locator('body[data-konu="debian"]')).toHaveCount(1);
      await expect(page.locator('.site-nav a[data-id="debian"]')).toHaveAttribute('aria-current', 'page');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://note.atabasch.com${s.yol}`);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page.locator('.hero p.surum')).toHaveCount(1);
    });

    test('sol menüde sayfa işaretli kalır, kaydırınca kaybolmaz', async ({ page }) => {
      await page.goto(s.yol);
      const aktif = page.locator('nav.kat a[aria-current="page"]');
      await expect(aktif).toHaveCount(1);
      await expect(aktif).toHaveAttribute('href', new RegExp(`debian/${s.ad}\\.html$`));
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(300);
      await expect(page.locator('nav.kat a[aria-current="page"]')).toHaveCount(1);
    });

    test('yüklenirken yerel sunucudan 400 ve üstü dönmez', async ({ page }) => {
      const hatalar = [];
      page.on('response', (r) => {
        if (new URL(r.url()).host === 'localhost:8000' && r.status() >= 400) hatalar.push(`${r.status()} ${r.url()}`);
      });
      await page.goto(s.yol, { waitUntil: 'networkidle' });
      expect(hatalar).toEqual([]);
    });

    test('375 pikselde yatay taşmaz', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      const res = await page.goto(s.yol);
      expect(res.status()).toBe(200);
      const tasma = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(tasma).toBe(false);
    });

    test('sayfa içi arama süzer', async ({ page }) => {
      await page.goto(s.yol);
      await page.fill('#q', s.ara);
      const gorunen = page.locator('.r:not([hidden])');
      expect(await gorunen.count()).toBeGreaterThan(0);
      for (const t of await gorunen.allTextContents()) expect(t.toLowerCase()).toContain(s.ara);
    });

    test('/debian/ sayfasında paket linki ve sol menü kaydı var', async ({ page }) => {
      await page.goto('/debian/');
      await expect(page.locator(`#paketler a[href="${s.ad}.html"]`)).toHaveCount(1);
      await expect(page.locator(`nav.kat a[href$="debian/${s.ad}.html"]`)).toHaveCount(1);
    });

    test('sitemap kaydı var', async ({ request }) => {
      const xml = await (await request.get('/sitemap.xml')).text();
      expect(xml).toContain(`<loc>https://note.atabasch.com${s.yol}</loc>`);
    });
  });
}
