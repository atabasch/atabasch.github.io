const { test, expect } = require('@playwright/test');

const SAYFALAR = ['/debian/', '/debian/nginx.html', '/debian/apache.html'];

for (const yol of SAYFALAR) {
  test(`${yol} içindekiler: aside.toc başlığı ve bölüm başına bir link`, async ({ page }) => {
    await page.goto(yol);
    const toc = page.locator('.wrap > aside.toc');
    await expect(toc).toHaveCount(1);
    await expect(toc).toHaveAttribute('aria-label', 'Bu sayfada');
    await expect(toc.locator('.toc-ad')).toHaveText('Bu sayfada');
    const bolumler = await page.locator('main section[id]').evaluateAll((s) =>
      s.map((x) => ({ id: x.id, ad: x.querySelector('h2').textContent.trim() })));
    expect(bolumler.length).toBeGreaterThan(0);
    const linkler = await toc.locator('a').evaluateAll((a) =>
      a.map((x) => ({ href: x.getAttribute('href'), ad: x.textContent.trim() })));
    expect(linkler).toEqual(bolumler.map((b) => ({ href: '#' + b.id, ad: b.ad })));
  });

  test(`${yol} okunan bölümün toc linki aria-current alır`, async ({ page }) => {
    await page.goto(yol);
    const son = page.locator('main section[id]').last();
    const id = await son.getAttribute('id');
    await son.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const aktif = page.locator('aside.toc a[aria-current="true"]');
    await expect(aktif).toHaveCount(1);
    await expect(aktif).toHaveAttribute('href', '#' + id);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(aktif).not.toHaveAttribute('href', '#' + id);
  });

  test(`${yol} 1280 pikselde aside.toc içeriğin sağında`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(yol);
    await expect(page.locator('aside.toc')).toBeVisible();
    const aside = await page.locator('aside.toc').boundingBox();
    const main = await page.locator('main').boundingBox();
    expect(aside.x).toBeGreaterThanOrEqual(main.x + main.width);
  });

  test(`${yol} 375 pikselde aside.toc görünür, yatay taşma yok`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(yol);
    await expect(page.locator('aside.toc')).toBeVisible();
    const tasma = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    expect(tasma).toBe(true);
  });
}

for (const yol of ['/docker.html', '/git.html', '/claude/']) {
  test(`${yol} kendi menüsü var, aside.toc yok`, async ({ page }) => {
    await page.goto(yol);
    await expect(page.locator('.site-nav')).toBeVisible();
    await expect(page.locator('aside.toc')).toHaveCount(0);
  });
}

test('/debian/nginx.html #kurulum numaralı h3 taşır ve "sırayla" notu ilk numaralı h3 önünde', async ({ page }) => {
  await page.goto('/debian/nginx.html');
  const sonuc = await page.evaluate(() => {
    const k = document.querySelector('#kurulum');
    const h3 = [...k.querySelectorAll('h3')].find((h) => /^1\./.test(h.textContent.trim()));
    const not = [...k.querySelectorAll('.note')].find((n) => n.textContent.includes('sırayla'));
    return {
      h3: !!h3,
      not: !!not,
      once: !!(h3 && not && (not.compareDocumentPosition(h3) & Node.DOCUMENT_POSITION_FOLLOWING)),
    };
  });
  expect(sonuc).toEqual({ h3: true, not: true, once: true });
});

// Yeni anlatım düzeni (2026-12-17): en az bir bölümde "sırayla" notu ve ardından numaralı adımlar var.
const ADIMLI = ['apache', 'mysql', 'mariadb', 'postgresql', 'mongodb', 'php', 'python', 'nodejs', 'docker', 'git', 'rar']
  .map((ad) => `/debian/${ad}.html`)
  .concat(['/claude/', '/claude/eklentiler.html', '/docker.html', '/git.html', '/dokploy.html', '/cloudflare.html']);
for (const yol of ADIMLI) {
  test(`${yol} bir bölümde "sırayla" notu ve ardından "1." ile başlayan h3 var`, async ({ page }) => {
    await page.goto(yol);
    const var_mi = await page.evaluate(() => [...document.querySelectorAll('main section')].some((k) => {
      const h3 = [...k.querySelectorAll('h3')].find((h) => /^1\./.test(h.textContent.trim()));
      const not = [...k.querySelectorAll('.note')].find((n) => n.textContent.includes('sırayla'));
      return !!(h3 && not && (not.compareDocumentPosition(h3) & Node.DOCUMENT_POSITION_FOLLOWING));
    }));
    expect(var_mi).toBe(true);
  });
}
