const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

// Sitemap'teki her sayfanın iç linkleri açılmalı, # hedefleri sayfada bulunmalı (2026-12-17).
const sitemap = fs.readFileSync(path.join(__dirname, '..', 'public', 'sitemap.xml'), 'utf8');
const SAYFALAR = [...sitemap.matchAll(/<loc>https:\/\/note\.atabasch\.com(\/[^<]*)<\/loc>/g)].map((m) => m[1]);

test('iç linkler kırık değil ve # hedefleri var', async ({ page, request }) => {
  test.setTimeout(120000);
  const idler = {};
  const sorunlar = [];
  for (const yol of SAYFALAR) {
    await page.goto(yol);
    const linkler = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.href));
    for (const l of linkler) {
      const u = new URL(l);
      if (u.host !== 'localhost:8000') continue;
      const hedef = u.pathname;
      if (!(hedef in idler)) {
        const res = await request.get(hedef);
        if (res.status() >= 400) { idler[hedef] = null; } else {
          const html = await res.text();
          idler[hedef] = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
        }
      }
      if (idler[hedef] === null) sorunlar.push(`${yol}: kırık link ${hedef}`);
      else if (u.hash.length > 1 && !idler[hedef].includes(decodeURIComponent(u.hash.slice(1)))) sorunlar.push(`${yol}: olmayan hedef ${hedef}${u.hash}`);
    }
  }
  expect(SAYFALAR.length).toBeGreaterThan(15);
  expect(sorunlar).toEqual([]);
});
