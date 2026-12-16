# Plan

Ne yapıyoruz ve ne yapmıyoruz: `docs/tasarim.md`. Bu dosya sadece adımları ve nerede kaldığımızı tutar.

## Sıradaki adım
**5. Debian bölümü iskeleti.** `public/debian/index.html` ve sol kategorili menü. Önce açık soru: Debian 13 mü, 12 mi?

## Adımlar

Her adım tek başına çalışan bir şey bırakır. Biten adım işaretlenir, hangi commit olduğu `git log` içinde görülür.

- [x] 1. `public/` klasörü, test ve yayın iskeleti
  - **Kullanıcı, push'tan önce:** GitHub'da Settings → Pages → Build and deployment → Source: "GitHub Actions" seçer. Custom domain kutusunda `note.atabasch.com` yazdığını kontrol eder. Bu yapılmadan push edilirse `public/` içindeki sayfalar açılmaz.
  - Lider: `git mv docker.html public/docker.html`, `git mv CNAME public/CNAME`, `_config.yml` silinir (Actions ile Jekyll çalışmaz, gerek kalmadı).
  - Lider: `package.json` (devDependencies: `html-validate`, `@playwright/test`; `test` betiği önce `html-validate "public/**/*.html"`, sonra `playwright test -c tests`), `.htmlvalidate.json`, `.gitignore` dosyasına `node_modules/`, `test-results/`, `playwright-report/` satırları.
  - Lider: `.github/workflows/pages.yml`. `master` dalına push edilince ve elle başlatılınca çalışır. Önce `npm ci`, `npx playwright install --with-deps chromium`, `npm test` çalışır. Geçerse `actions/upload-pages-artifact` ile `path: public` yüklenir ve `actions/deploy-pages` ile yayınlanır. Action sürümleri yazılırken güncel sürümler resmi sayfalarından kontrol edilir.
  - Tester: `tests/playwright.config.js` (yerel sunucuyu `webServer` ile `python -m http.server 8000 -d public` olarak açar) ve `tests/docker.spec.js` (`/docker.html` açılıyor, başlık doğru, 375 pikselde yatay taşma yok).
  - Kancayı aç: `git config core.hooksPath .githooks`. Kanca dosyası `.githooks/pre-commit` içinde hazır ve `npm test` çalıştırıyor.
  - `AGENTS.md` içindeki Komutlar tablosunun "Durum" sütununu gerçek sonuçlarla güncelle.
  - Kontrol: `npm test` yeşil. Bilerek bozulan testle commit duruyor, test geri alınınca commit geçiyor. Kullanıcı push edince Actions sekmesinde iş yeşil oluyor ve `note.atabasch.com/docker.html` açılıyor.
- [x] 2. Ortak menü, stil ve sayfa şablonu
  - Önce yazılacak test: her sayfada `.site-nav` var; `body[data-konu]` değerine göre ilgili link `aria-current="page"` taşıyor; 375 pikselde menü yana kayıyor ve sayfa taşmıyor; docker sayfasında arama ve Kopyala çalışmaya devam ediyor.
  - Sözleşme:
    - `public/assets/nav.js`: `KONULAR` dizisi, her öğe `{ id, ad, yol, kategoriler? }`; `yol` köke göre (`docker.html`); `kategoriler` = `[{ ad, sayfalar: [{ ad, yol }] }]`, sadece klasör konularda. Dizide sadece var olan sayfalar bulunur (şimdilik `docker`). Kök yolunu kendi `src` adresinden hesaplar.
    - `nav.js`, `<body>`'nin en başına `<nav class="site-nav" aria-label="Konular">` ekler: ilk link ana sayfaya (`class="site-home"`), sonra her konu için `<a data-id="<id>">`. `body[data-konu]` ile aynı `data-id`'li link `aria-current="page"` taşır.
    - `public/assets/sayfa.js`: sayfa içi arama (`#q`, `#msg`), Kopyala düğmeleri (`.r` satırlarına ve `.blk .bh` başlıklarına `button.cp` ekler; tıklanınca metni panoya kopyalar ve düğme metni `Kopyalandı` olur), sol menüde bölüm takibi (`.wrap > nav a`, `aria-current`), `.stack` tablo etiketleri, `/` kısayolu.
    - `public/assets/site.css`: docker.html'deki ortak stiller (renk değişkenleri, gövde, `header .bar`, `#q`, `.hero`, `.wrap` ve sol menü, `section`, `.r`, `.cp`, `.blk`, `.note`, `.warn`, `dl.terms`, `figure` ve `.fig` SVG sınıfları, `.it`, `table` ve `.stack`, `.links`, `footer`, `body.searching` kuralları) ve yeni `.site-nav`. Sayfaya özel kalanlar: `.anat`, `.layers`, `.upd`, `ol.steps` ve hero çizimi.
    - Sayfa yükleme: `<link rel="stylesheet" href="assets/site.css">`, gövdenin sonunda `<script src="assets/nav.js" defer>` ve `<script src="assets/sayfa.js" defer>`.
    - `public/assets/sablon.html`: yeni konu sayfası şablonu (meta etiketleri, header ve arama, kısa hero, sol menü, iki örnek bölüm, `.r` satırı, `.blk` kutusu, `.note.warn`, kaynaklar, footer). html-validate'ten geçer.
  - Takım: 1. dalgada tester. 2. dalgada frontend (`public/assets/site.css`, `public/assets/nav.js`, `public/assets/sablon.html`), ardından lider `public/docker.html`'i ortak dosyalara bağlar. Tester ve frontend aynı anda çalışabilir: docker.html bağlanana kadar testler zaten başarısız. Son olarak `ecc:code-reviewer`.
  - Kontrol: docker.html 3 genişlikte, açık ve koyu temada tarayıcıda incelenir.
- [x] 3. Ana sayfa ve SEO temeli
  - Önce yazılacak test: `public/index.html` konu kartlarını listeliyor ve her kart var olan bir sayfaya gidiyor; `sitemap.xml` içindeki her adres 200 dönüyor; `404.html` açılıyor.
  - Takım: tester ve frontend aynı anda (`public/index.html`). Lider `public/` içine `sitemap.xml`, `robots.txt`, `404.html` dosyalarını yazar ve docker.html'e canonical ile og etiketlerini ekler.
  - Sözleşme:
    - `public/index.html`: `<body data-konu="ana">`; `assets/site.css`, `assets/nav.js`, `assets/sayfa.js` yükler. Konu kartları statik HTML'dir (JS'siz de görünür): `<div class="kartlar">` içinde her var olan konu için `<a class="kart" data-id="<id>" href="<yol>">`, sıra `KONULAR` ile aynı. Henüz yazılmamış konular `<ul class="yakinda">` içinde link olmadan listelenir (Git ve GitHub, Debian kurulumları, Dokploy, Cloudflare). Meta: `<title>`, `description`, `canonical` `https://note.atabasch.com/`, `og:title`, `og:description`.
    - `public/sitemap.xml`: yayındaki her sayfanın `https://note.atabasch.com/...` adresi (şablon hariç). `public/robots.txt`: herkese açık, `Sitemap:` satırı.
    - `public/404.html`: GitHub Pages her derinlikte gösterdiği için ortak dosyalara mutlak yolla bağlanır (`/assets/site.css`), ana sayfaya link verir, `noindex` taşır.
    - Testlerde sitemap adresleri `https://note.atabasch.com` yerine yerel sunucuya çevrilip denenir.
  - Kontrol: ana sayfa tarayıcıda 3 genişlikte incelenir.
- [x] 4. Git ve GitHub sayfası (`public/git.html`)
  - Takım: lider yazar, ardından icerik-dogrulayici kontrol eder. nav.js, index ve sitemap'e eklenir.
  - Kontrol: sayfa içi arama, Kopyala ve menü tarayıcıda denenir.
- [ ] 5. Debian bölümü iskeleti: `public/debian/index.html` ve sol kategorili menü
  - Açık soru, bu adımdan önce cevaplanmalı: Debian 13 mü, 12 mi?
  - Önce yazılacak test: debian sayfalarında sol menü 4 kategoriyle görünüyor, aktif sayfa işaretli, `../assets/` yolları çalışıyor.
  - Takım: tester, ardından frontend (sol menü nav.js içinde `kategoriler`'den çizilir), ardından lider `public/debian/index.html`'i yazar.
- [ ] 6. Debian, web sunucusu: `debian/nginx.html`, `debian/apache.html` (lider yazar, doğrulayıcı kontrol eder)
- [ ] 7. Debian, veritabanı 1: `debian/mysql.html`, `debian/mariadb.html`
- [ ] 8. Debian, veritabanı 2: `debian/postgresql.html`, `debian/mongodb.html`
- [ ] 9. Debian, programlama dilleri: `debian/php.html`, `debian/python.html`, `debian/nodejs.html`
- [ ] 10. Debian, yardımcı paketler: `debian/docker.html`, `debian/git.html`, `debian/rar.html`
- [ ] 11. Dokploy sayfası (`public/dokploy.html`): Debian ve Ubuntu'da kurulum ve temel kullanım
  - Açık soru, bu adımdan önce cevaplanmalı: kullanıcının özel bir senaryosu var mı?
- [ ] 12. Cloudflare sayfası (`public/cloudflare.html`): DNS, proxy/CDN, SSL modları, önbellek, kurallar, R2
  - Açık soru, bu adımdan önce cevaplanmalı: kullanıcının özel bir senaryosu var mı?
- [ ] 13. Son kontrol
  - Bütün sayfalar 3 genişlikte, açık ve koyu temada incelenir. `sitemap.xml` tam mı diye bakılır.
  - Kullanıcıya Google Search Console'a sitemap ekleme adımları yazılır (bunu kullanıcı yapar).

6–12. adımların her biri için (Debian sayfaları `public/debian/` içine yazılır): sayfa `public/assets/sablon.html`'den başlar; nav.js dizisi (frontend), index kartı (frontend) ve sitemap (lider) güncellenir; icerik-dogrulayici kontrol eder; tarayıcıda sayfa içi arama ve Kopyala denenir.

## Yapılanlar
| Tarih | Adım | Not |
|---|---|---|
| 2026-12-16 | Docker sayfası | Ayrı bir oturumda yazıldı, `docker.html` olarak yayında |
| 2026-12-16 | Proje çalışma düzeni | AGENTS.md, CLAUDE.md, docs/ ve takım kuruldu |
| 2026-12-16 | 1. public/, test ve yayın iskeleti | Testler yeşil, kanca açık, Actions yayını çalıştı. Alan adı Pages ayarından yeniden girildi. |
| 2026-12-16 | 2. Ortak menü, stil, şablon | Üst menüdeki site adı linki `index.html`'e gidiyor, ana sayfa 3. adıma kadar 404. Şablon `noindex` taşıyor. |
| 2026-12-16 | 3. Ana sayfa ve SEO temeli | Ana sayfa, sitemap, robots, 404 hazır. Google Search Console'a sitemap ekleme 13. adımda. |
| 2026-12-16 | 4. Git ve GitHub sayfası | İçerik doğrulayıcı `git restore` açıklamasındaki hatayı ve eksik uyarı kutularını buldu, düzeltildi. |
