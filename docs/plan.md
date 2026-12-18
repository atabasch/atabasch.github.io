# Plan

Ne yapıyoruz ve ne yapmıyoruz: `docs/tasarim.md`. Bu dosya sadece adımları ve nerede kaldığımızı tutar.

## Sıradaki adım
**Yayın sonrası geri bildirimleri değerlendir.** Kullanıcı Git ve Docker rehberlerinin son sürümlerini master dalına göndermeyi onayladı.

## Açık kalanlar
- `claude/eklentiler.html`: "WSL oturumlarında plugin kullanılamaz" cümlesi son turda resmi belgede bulunamadı.
- `dokploy.html`: hosting bölümündeki compose örneği gerçek bir Dokploy'da denenmedi.
- `cloudflare.html`: panel menü yolları belgelerden alındı, canlı panelde tek tek tıklanmadı.
- 18. adımdaki dört sayfa sonradan doğrulayıcıdan geçti (2026-12-17). Kesin yanlış yok. Belgede bulunamayanlar yumuşatıldı. Dokploy S3 form alanları ve Docker Desktop'ın "Engine running" göstergesi canlı arayüzde denenmedi.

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
- [x] 5. Debian bölümü iskeleti: `public/debian/index.html` ve sol kategorili menü
  - Karar: Debian 13 ve 12 birlikte, her paket tek sayfa (`docs/tasarim.md`).
  - Önce yazılacak test: debian sayfalarında sol menü 4 kategoriyle görünüyor, aktif sayfa işaretli ve aşağı kaydırınca işaret kaybolmuyor, menüdeki her link 200 dönüyor, `../assets/` yolları çalışıyor, 375 pikselde taşma yok, ana sayfa kartı ve sitemap kaydı var.
  - Sözleşme:
    - `nav.js` `KONULAR` dizisine: `{ id: 'debian', ad: 'Debian kurulumları', yol: 'debian/', kategoriler: [...] }`. Kategoriler sırayla: `Web sunucusu` (Nginx, Apache), `Veritabanı` (MySQL, MariaDB, PostgreSQL, MongoDB), `Programlama dili` (PHP, Python, Node.js), `Yardımcı paketler` (Docker, Git, RAR). Sayfa öğesi `{ ad, yol? }`, `yol` köke göre (`debian/nginx.html`). `yol` yoksa sayfa henüz yazılmamıştır.
    - Debian sayfaları: `<body data-konu="debian">`, `.wrap` içindeki ilk öğe boş bir `<nav class="kat" aria-label="Debian kurulumları"></nav>`. `nav.js` bunu doldurur: önce `Genel bakış` linki (`debian/`), sonra her kategori için `<p class="kat-ad">` ve sayfaları. `yol` olan sayfa `<a>`, olmayan `<span>` olur. Bulunulan sayfanın linki `aria-current="page"` taşır (`index.html` ile klasör adresi aynı sayılır).
    - `sayfa.js`: bölüm takibi sadece `#` ile başlayan linklere bakar (`.wrap > nav a[href^="#"]`), kategori linklerinin işaretini silmez.
    - `site.css`: `.kat-ad` (küçük, soluk kategori başlığı), `nav.kat span` (soluk, tıklanmaz). 900 pikselin altında menü yana kayar.
    - `public/index.html`: `a.kart[data-id="debian"][href="debian/"]`, "Yakında" listesinden Debian çıkar.
    - `public/sitemap.xml`: `https://note.atabasch.com/debian/`. Canonical da bu adres.
  - Takım: 1. dalgada tester ve frontend aynı anda (`nav.js`, `site.css`, `sayfa.js`, `index.html`), lider `public/debian/index.html` ve sitemap'i yazar. 2. dalgada icerik-dogrulayici sürüm tablosunu, `ecc:code-reviewer` JS değişikliğini okur.
- [x] 6. Debian, web sunucusu: `debian/nginx.html`, `debian/apache.html` (lider yazar, doğrulayıcı kontrol eder)
  - Önce yazılacak test: iki sayfa 200 döner; üst menüde Debian, sol menüde kendi linki işaretli; canonical doğru, `noindex` yok; yüklenirken yerel 4xx yok; 375 pikselde taşma yok; `reload` araması süzer; `/debian/` sayfasında ve sol menüde iki sayfa link olur; sitemap'te iki adres var.
  - Sözleşme:
    - Sayfalar: `<body data-konu="debian">`, `.wrap` içindeki ilk öğe boş `<nav class="kat" aria-label="Debian kurulumları"></nav>`, canonical `https://note.atabasch.com/debian/nginx.html` (apache için `apache.html`), hero içinde `p.surum` sürüm satırı, ortak dosyalar `../assets/`. Her sayfada `sudo systemctl reload nginx` / `sudo systemctl reload apache2` satırı `.r` olarak bulunur.
    - `nav.js`: Nginx'e `yol: 'debian/nginx.html'`, Apache'ye `yol: 'debian/apache.html'`.
    - `public/debian/index.html` `#paketler` bölümünde `<a href="nginx.html">` ve `<a href="apache.html">`.
    - `sitemap.xml`: `https://note.atabasch.com/debian/nginx.html` ve `.../debian/apache.html`.
  - Takım: 1. dalgada tester ve frontend (`nav.js`) aynı anda, lider iki sayfayı, index listesini ve sitemap'i yazar. 2. dalgada icerik-dogrulayici iki sayfayı, `ecc:code-reviewer` `nav.js` değişikliğini okur.
- [x] 7. Claude Code konusu ve proje geliştirme rehberi (`public/claude/index.html`)
  - Karar (kullanıcı, 2026-12-16): tek konu, iki sayfa. Üst menüde tek "Claude Code" linki Debian'dan sonra gelir. Rehber `claude/`, plugin ve skill sayfası `claude/eklentiler.html` (8. adım). İki sayfanın solunda kendi bölüm menüsü olur.
  - İçerik: hazırlık, ilk konuşma (Claude'un bize soru sorması), tasarım ve plan, hangi .md dosyası ne işe yarar (README, CLAUDE.md, AGENTS.md, docs/), takım lideri (Fable) ve agent'lar (hangisi ne zaman, nasıl yazılır), skill ve hook'a kısa giriş, çalışma döngüsü, token tasarrufu, kod sürekliliği (bir ay sonra var olan kodu kullanmak), planı bozmamak. Üç örnek: kişisel blog sitesi, yapılacaklar listesi, kitap okuma mobil uygulaması (kullanıcının seçimi).
  - Kaynak: code.claude.com/docs (memory, sub-agents, skills, hooks, best-practices, model-config, permission-modes).
  - Önce yazılacak test: `/claude/` 200 döner; üst menüde `Claude Code` linki Debian'dan hemen sonra gelir ve bu sayfada işaretlidir; canonical doğru, `noindex` yok; yüklenirken yerel 4xx yok; 375 pikselde taşma yok; sol bölüm menüsündeki her `#` linkin hedefi sayfada var; `compact` araması süzer; ana sayfa kartı ve sitemap kaydı var.
  - Sözleşme:
    - `nav.js` `KONULAR` dizisinde Debian'dan sonra: `{ id: 'claude', ad: 'Claude Code', yol: 'claude/' }` (kategori yok).
    - `public/index.html`: Debian kartından sonra `<a class="kart" data-id="claude" href="claude/">`, başlık "Claude Code", kısa açıklama.
    - `public/claude/index.html`: `<body data-konu="claude">`, canonical `https://note.atabasch.com/claude/`, `.wrap` içinde `<nav aria-label="Bölümler">` ve `#` linkleri, hero içinde `p.surum`, ortak dosyalar `../assets/`. `/compact` komutu en az bir `.r` satırında geçer.
    - `public/sitemap.xml`: `https://note.atabasch.com/claude/`.
  - Takım: 1. dalgada tester (`tests/claude.spec.js`) ve frontend (`nav.js`, `index.html`) aynı anda, lider rehberi, sitemap'i, `docs/tasarim.md` ve `AGENTS.md` konu listesini yazar. 2. dalgada icerik-dogrulayici rehberi resmi Claude Code belgesiyle karşılaştırır, `ecc:code-reviewer` `nav.js` ve `index.html` değişikliğini okur.
- [x] 8. Claude Code, plugin ve skill sayfası (`public/claude/eklentiler.html`): plugin, skill ve MCP farkı, kurma ve yönetme, resmi marketplace'teki bilinen plugin'ler, Anthropic skill deposu, masaüstü uygulamasında kullanım, güvenlik uyarısı. Rehberle karşılıklı link.
  - Önce yazılacak test: `/claude/eklentiler.html` 200 döner; üst menüde Claude Code işaretli; canonical doğru, `noindex` yok; yüklenirken yerel 4xx yok; 375 pikselde taşma yok; bölüm menüsündeki her `#` linkin hedefi var; `install` araması süzer; iki sayfa birbirine link verir; sitemap kaydı var.
  - Sözleşme: `<body data-konu="claude">`, canonical `https://note.atabasch.com/claude/eklentiler.html`, hero içinde `p.surum`, `.wrap > nav` içinde `#` linkleri ve rehbere `<a href="./">`. Rehberin `.wrap > nav` menüsünde `<a href="eklentiler.html">`. `/plugin install` satırları `.r` olarak. Sitemap'te `https://note.atabasch.com/claude/eklentiler.html`.
  - Takım: 1. dalgada tester (`tests/claude-eklentiler.spec.js`) ve icerik-dogrulayici aynı anda (sayfa taslağı hazır), lider linkleri ve sitemap'i ekler. `public/assets/` değişmediği için kod incelemesi yok.
- [x] 9. Debian, veritabanı 1: `debian/mysql.html`, `debian/mariadb.html`
  - Önce yazılacak test: 6. adımdaki sayfa testleri tek dosyada (`tests/debian-sayfalar.spec.js`) bir sayfa listesiyle çalışır, sonraki Debian adımları listeye bir satır ekler. Yeni iki sayfa için aynı kontroller, arama kelimesi `restart`.
  - Sözleşme:
    - Sayfalar: 6. adımla aynı yapı (`data-konu="debian"`, boş `nav.kat`, `p.surum`, canonical `https://note.atabasch.com/debian/mysql.html` ve `.../mariadb.html`). `sudo systemctl restart mysql` ve `sudo systemctl restart mariadb` satırları `.r` olarak bulunur.
    - `nav.js`: MySQL'e `yol: 'debian/mysql.html'`, MariaDB'ye `yol: 'debian/mariadb.html'`.
    - `public/debian/index.html` `#paketler`: `<a href="mysql.html">` ve `<a href="mariadb.html">`.
    - `sitemap.xml`: iki adres.
  - İçerik kararı: Debian deposunda MySQL yok. MySQL sayfası resmi MySQL APT deposunu ve Docker'ı anlatır, MariaDB'nin Debian'daki varsayılan olduğunu söyler. MariaDB sayfası Debian deposunu, Debian 12 için de MariaDB'nin resmi deposunu anlatır.
  - Takım: 1. dalgada tester ve frontend (`nav.js`) aynı anda, lider iki sayfayı, index listesini ve sitemap'i yazar. 2. dalgada icerik-dogrulayici iki sayfayı, `ecc:code-reviewer` `nav.js` değişikliğini okur.
- [x] 10. Debian, veritabanı 2: `debian/postgresql.html`, `debian/mongodb.html`
  - Önce yazılacak test: `tests/debian-sayfalar.spec.js` listesine iki satır, arama kelimesi `restart`.
  - Sözleşme:
    - Sayfalar: 6. adımla aynı yapı (`data-konu="debian"`, boş `nav.kat`, `p.surum`, canonical `https://note.atabasch.com/debian/postgresql.html` ve `.../mongodb.html`). `sudo systemctl restart postgresql` ve `sudo systemctl restart mongod` satırları `.r` olarak bulunur.
    - `nav.js`: PostgreSQL'e `yol: 'debian/postgresql.html'`, MongoDB'ye `yol: 'debian/mongodb.html'`.
    - `public/debian/index.html` `#paketler`: `<a href="postgresql.html">` ve `<a href="mongodb.html">`.
    - `sitemap.xml`: iki adres.
  - İçerik: yeni kural geçerli, sayfanın başında veritabanının, PostgreSQL'in ve MongoDB'nin ne olduğu sade dille anlatılır. Debian deposunda MongoDB yok, sayfa MongoDB'nin kendi deposunu anlatır.
  - Takım: 1. dalgada tester ve frontend (`nav.js`) aynı anda, lider iki sayfayı, index listesini ve sitemap'i yazar. 2. dalgada icerik-dogrulayici iki sayfayı, `ecc:code-reviewer` `nav.js` değişikliğini okur.
- [x] 10a. Yeni içerik kuralı MySQL ve MariaDB sayfalarına uygulanır (kullanıcı isteği, 2026-12-17)
  - İçerik: hero'da veritabanının ne olduğu, sayfa başında "Temel kavramlar" kutusu (tablo, SQL, kullanıcı ve root, istemci, servis, port; MariaDB'de unix_socket root maddesinin içinde, çünkü kutu 3 sütunlu ve 7 madde boş hücre bırakıyor), açıklanmamış terimler (depo, Docker image ve volume, utf8mb4, ufw, log, DBeaver).
  - Test değişmez: davranış aynı, mevcut `tests/debian-sayfalar.spec.js` kontrolleri geçmeye devam eder. Kontrol tarayıcıda: 375 pikselde kavram kutusu taşmıyor, açık ve koyu temada okunuyor.
  - Takım: lider yazar. Komut değişmediği için doğrulayıcı ve kod incelemesi yok.
- [x] 11. Debian, programlama dilleri: `debian/php.html`, `debian/python.html`, `debian/nodejs.html`
  - Önce yazılacak test: `tests/debian-sayfalar.spec.js` listesine üç satır. Arama kelimeleri: PHP `restart`, Python `venv`, Node.js `npm`.
  - Sözleşme:
    - Sayfalar: 6. adımla aynı yapı (`data-konu="debian"`, boş `nav.kat`, `p.surum`, canonical `https://note.atabasch.com/debian/php.html`, `.../python.html`, `.../nodejs.html`). `.r` satırları: PHP'de `sudo systemctl restart php8.4-fpm`, Python'da `python3 -m venv .venv`, Node.js'te `npm install`.
    - `nav.js`: PHP'ye `yol: 'debian/php.html'`, Python'a `yol: 'debian/python.html'`, Node.js'e `yol: 'debian/nodejs.html'`.
    - `public/debian/index.html` `#paketler`: `<a href="php.html">`, `<a href="python.html">`, `<a href="nodejs.html">`.
    - `sitemap.xml`: üç adres.
  - İçerik: dilin ve paket yöneticisinin (Composer, pip, npm) ne olduğu sayfa başında sade dille anlatılır. Debian deposundaki sürüm yanında daha yeni sürüm yolu: PHP için Sury deposu, Node.js için NodeSource ya da nvm, Python için uv.
  - Takım: 1. dalgada tester ve frontend (`nav.js`) aynı anda, lider üç sayfayı, index listesini ve sitemap'i yazar. 2. dalgada icerik-dogrulayici üç sayfayı, `ecc:code-reviewer` `nav.js` değişikliğini okur.
- [x] 11b. Tema yenileme ve açık/koyu geçiş düğmesi (kullanıcı isteği, 2026-12-17)
  - İstek: daha kullanışlı, başlıkları belli, rahat okunan, daha hafif ve geniş bir görünüm, daha tatlı renkler; ziyaretçi açık ve koyu tema arasında geçiş yapabilsin.
  - Yön: sarı kimlik kalır ama yumuşar (bal sarısı), siyah yerine yumuşak kömür, beyaz yerine krem zemin. Yazı 17 piksel ve ferah satır aralığı, yuvarlak köşeler, daha geniş içerik alanı, üst menü siyah şerit yerine açık zemin.
  - Önce yazılacak test (`tests/tema.spec.js`): üst menüde tema düğmesi var ve en az 44 piksel; tıklanınca `html[data-theme]` değişir, sayfa zemin rengi değişir ve düğmenin `aria-label`'ı tersine döner; sayfa yenilenince seçim kalır; ikinci tıklamada geri döner; alt klasördeki sayfada (`/debian/`) da çalışır; 375 pikselde taşma yok.
  - Sözleşme:
    - `nav.js`: `.site-nav`'ın son öğesi olarak `<button type="button" class="tema-dugme">`, içinde SVG ikon (emoji yok). `aria-label`: koyu temadaysa "Açık temaya geç", değilse "Koyu temaya geç". Tıklanınca o anki görünen temanın (`data-theme` yoksa `prefers-color-scheme`) tersi `document.documentElement.dataset.theme`'e yazılır ve `localStorage` içinde `tema` anahtarıyla saklanır (`light` ya da `dark`). `localStorage` hata verirse sessizce geçilir.
    - Her sayfanın `<head>`'inde, `site.css` linkinden hemen önce: `<script>try{const t=localStorage.getItem('tema');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>`. Amaç: koyu tema seçen ziyaretçi sayfa açılırken beyaz parlama görmesin.
    - `site.css`: renkler değişken olarak kalır (`--bg`, `--ink`, `--mut`, `--pl`, `--code`, `--line`, `--y`), sınıf adları değişmez. `:root[data-theme=light|dark]` kuralları korunur.
  - Takım: 1. dalgada tester `tests/tema.spec.js`'i yazar; lider head satırını kendi sayfalarına ekler. 2. dalgada frontend `site.css`, `nav.js`, `sablon.html`, `index.html`. Sonra `ecc:code-reviewer`.
  - Kontrol: bütün sayfalar 375, 768 ve 1280 pikselde, açık ve koyu temada.
- [x] 12. Debian, yardımcı paketler: `debian/docker.html`, `debian/git.html`, `debian/rar.html`
  - Önce yazılacak test: `tests/debian-sayfalar.spec.js` listesine üç satır. Arama kelimeleri: Docker `hello-world`, Git `config`, RAR `unrar`.
  - Sözleşme:
    - Sayfalar: 6. adımla aynı yapı (`data-konu="debian"`, boş `nav.kat`, `p.surum`, canonical `https://note.atabasch.com/debian/docker.html`, `.../git.html`, `.../rar.html`). `.r` satırları: Docker'da `sudo docker run hello-world`, Git'te `git config --global user.name "Ad Soyad"`, RAR'da `sudo apt install unrar`.
    - `nav.js`: Docker'a `yol: 'debian/docker.html'`, Git'e `yol: 'debian/git.html'`, RAR'a `yol: 'debian/rar.html'`.
    - `public/debian/index.html` `#paketler`: `<a href="docker.html">`, `<a href="git.html">`, `<a href="rar.html">`.
    - `sitemap.xml`: üç adres.
  - İçerik: Docker sayfası resmi Docker deposundan Docker Engine ve Compose kurulumu, `docker` grubu ve güvenlik uyarısı; kullanım için `../docker.html`'e link. Git sayfası Debian deposundan kurulum, ilk ayarlar, SSH anahtarı; kullanım için `../git.html`'e link. RAR sayfası `non-free` deposunu açma (Debian 13 yeni biçim, Debian 12 eski biçim), `unrar`, `rar`, açık kaynak seçenekler (`7z`, `unar`).
  - Takım: 1. dalgada tester ve frontend (`nav.js`) aynı anda, lider üç sayfayı, index listesini ve sitemap'i yazar. 2. dalgada icerik-dogrulayici üç sayfayı, `ecc:code-reviewer` `nav.js` değişikliğini okur.
- [x] 13. Dokploy sayfası (`public/dokploy.html`): Debian ve Ubuntu'da kurulum ve temel kullanım
  - Kullanıcının senaryosu (2026-12-17): Laravel ve Node.js siteleri, Docker ile çalışan projeler, veritabanı açmak, alan adı bağlamak, GitHub'da belli bir dala push edilince otomatik güncelleme. Ayrıca sorduğu: Dokploy paylaşımlı hosting gibi (proje + veritabanı + FTP ile dosya atılan bir yer) kullanılabilir mi; Remote Servers, Users, DNS Providers, S3 Destinations, Certificates, Schedules ve SSH Keys ne işe yarar, nasıl kullanılır, 5 farklı site ve SaaS için örnek kullanım.
  - Dil: doğal, sohbet eder gibi Türkçe. İlk kez Dokploy'a bakan 1-2 yıllık yazılımcı da anlamalı, 10-15 yıllık biri de işine yarayanı bulmalı.
  - Önce yazılacak test (`tests/dokploy.spec.js`): sayfa açılır, menüde Dokploy işaretli, canonical doğru, `noindex` yok, `.hero p.surum` var; üst menü sırası docker, git, debian, claude, dokploy; sol bölüm menüsünde en az 8 bağlantı ve hedefleri sayfada var; arama `curl` süzer; 375 pikselde taşma yok; yerel sunucudan 400+ dönmez; ana sayfada kart var, Yakında listesinde Dokploy yok; sitemap kaydı var.
  - Sözleşme:
    - Sayfa: `public/dokploy.html`, `<body data-konu="dokploy">`, canonical `https://note.atabasch.com/dokploy.html`, sol menü `.wrap > nav` içinde `#` bağlantıları. En az bir `.r` satırında `curl -sSL https://dokploy.com/install.sh | sh`.
    - `nav.js`: `KONULAR` sonuna `{ id: 'dokploy', ad: 'Dokploy', yol: 'dokploy.html' }`.
    - `public/index.html`: `.kartlar` sonuna `<a class="kart" data-id="dokploy" href="dokploy.html">`, `.yakinda` listesinden Dokploy satırı çıkar.
    - `sitemap.xml`: `https://note.atabasch.com/dokploy.html`.
  - Takım: 1. dalgada tester ve frontend aynı anda, lider resmi belgeden bilgileri toplar ve sayfayı, sitemap'i yazar. 2. dalgada icerik-dogrulayici sayfayı, `ecc:code-reviewer` `nav.js` ve `index.html` değişikliğini okur.
  - Açık kalan: hosting bölümündeki compose örneği (`dockerfile_inline` ile build, Raw modda) gerçek bir Dokploy'da denenmedi; resmi belgede Raw modda build anlatılmıyor. Kullanıcı denerse sonucu sayfaya yansıt.
- [x] 14. Cloudflare sayfası (`public/cloudflare.html`): DNS, proxy/CDN, SSL modları, önbellek, kurallar, R2
  - Kullanıcının cevabı (2026-12-17): özel senaryo yok, genel anlatılsın. Dokploy sayfasıyla aynı dil: Cloudflare'i hiç bilmeyen ve ilk kez kullanacak biri de anlamalı, deneyimli biri de işine yarayanı bulmalı. Örnek kullanımlar (farklı site türleri ve SaaS) olsun.
  - İçerik: Cloudflare nedir, alan adını eklemek ve nameserver değiştirmek, DNS kayıtları ve turuncu/gri bulut, SSL/TLS modları ve Origin sertifikası, ziyaretçinin gerçek IP'si, önbellek ve temizleme, kurallar (yönlendirme, önbellek, yapılandırma), güvenlik (WAF, bot, Under Attack, rate limit, Turnstile), Tunnel, R2, ücretsiz planda neler var, örnek kurulumlar, sık hatalar (525/526, yönlendirme döngüsü), Dokploy sayfasına karşılıklı link.
  - Önce yazılacak test (`tests/cloudflare.spec.js`): sayfa açılır, menüde Cloudflare işaretli, canonical doğru, `noindex` yok, `.hero p.surum` var; üst menü sırası docker, git, debian, claude, dokploy, cloudflare; sol menüde en az 8 bağlantı ve hedefleri var; arama `dig` süzer ve eşleşmeyen satırı gizler; 375 pikselde taşma yok; yerel sunucudan 400+ dönmez; ana sayfada kart var ve "Yakında" bölümü artık yok; sitemap kaydı var.
  - Sözleşme:
    - Sayfa: `public/cloudflare.html`, `<body data-konu="cloudflare">`, canonical `https://note.atabasch.com/cloudflare.html`, sol menü `.wrap > nav`. En az bir `.r` satırında `dig +short ornek.com` ve `dig` geçmeyen en az bir `.r` satırı (`curl -sI https://ornek.com`).
    - `nav.js`: `KONULAR` sonuna `{ id: 'cloudflare', ad: 'Cloudflare', yol: 'cloudflare.html' }`.
    - `public/index.html`: `.kartlar` sonuna `<a class="kart" data-id="cloudflare" href="cloudflare.html">`. Liste boşalacağı için `<section id="yakinda">` tamamen çıkar. `.yakinda` CSS kuralları `site.css`'te kalabilir.
    - `sitemap.xml`: `https://note.atabasch.com/cloudflare.html`.
  - Takım: 1. dalgada tester ve frontend aynı anda, lider resmi belgeden bilgileri toplar, sayfayı, sitemap'i ve Dokploy sayfasından gelen linki yazar. 2. dalgada icerik-dogrulayici sayfayı, `ecc:code-reviewer` değişikliği okur.
  - Açık kalan: menü yolları belgelerden alındı, canlı Cloudflare panelinde tek tek tıklanarak denenmedi. Cloudflare arayüzü sık değişiyor; kullanıcı farklı bir ad görürse sayfa güncellenir.
- [x] 15. Yeni anlatım düzeni, sağda "Bu sayfada" listesi, Debian giriş sayfası ve örnek sayfa olarak Nginx (kullanıcı geri bildirimi, 2026-12-17)
  - İstek: (1) Debian giriş sayfasında Debian nedir, ne için kullanılır; paket listesi nedir, ne işe yarar; sudo nedir. (2) Komut satırları sırayla mı uygulanacak belli değil: önce "Aşağıdaki adımları sırayla uygula." notu, sonra numaralı alt başlıklar ("1. Paket listesini yenile", "2. Nginx'i kur") ve her birinin altında ne işe yaradığı ve neden yapıldığı. (3) Başka bölümde ya da sayfada anlatılan konu geçince oraya link ("80 portu açık olmalı" → güvenlik duvarı bölümü). (4) Debian sayfalarında sağda içindekiler listesi. (5) Doğal, insan gibi, yönlendirici dil (kullanıcının örneği Claude rehberinin Hazırlık bölümü).
  - Yeni kural `docs/kurallar.md` İçerik bölümüne yazılır: sıralı işlem numaralı `h3` ile; sırası olmayan komut listesinin önünde "Bu komutlar sırayla değil, ihtiyaç olduğunda kullanılır."; her bölüm ne yapılacağını ve nedenini tam cümleyle söyler, başlık gibi kesik cümle kurulmaz; başka yerde anlatılan konuya link verilir.
  - Önce yazılacak test (`tests/icindekiler.spec.js`): Debian kurulum sayfasında `aside.toc` var, içindeki her link sayfadaki bir `main section > h2`'nin bölümüne gider ve sayısı bölüm sayısına eşit; 1280 pikselde liste içeriğin sağında görünür; 375 pikselde taşma yok; Docker gibi kendi bölüm menüsü olan sayfada `aside.toc` yok. Nginx için: `#kurulum` içinde "1." ile başlayan `h3` var ve önünde "sırayla" geçen `.note` var.
  - Sözleşme:
    - `sayfa.js`: sayfada `nav.kat` varsa `main`'in yanına `<aside class="toc" aria-label="Bu sayfada">` ekler: başlık "Bu sayfada", her `main section[id]` için `<a href="#id">` ve `h2` metni. Okunan bölümün linki `aria-current="true"` taşır (var olan bölüm takibi kullanılır). Debian giriş sayfası da dahil.
    - `site.css`: 1200 piksel ve üstünde `.wrap` üç sütun (sol menü, içerik, 220 piksellik sağ liste), liste yapışkan (sticky). 1200 altında liste içeriğin üstünde kum renkli küçük bir kutu olur. Yeni sınıflar: `.toc`, `.toc-ad`.
    - Sayfalar: sıralı adım `<h3>1. …</h3>`, altında açıklama `<p>`, sonra `.r` satırı. Not: `<p class="note">Aşağıdaki adımları sırayla uygula.</p>`.
  - İçerik (lider): `debian/index.html`'e "Debian nedir?", "Paket, depo ve paket listesi", "sudo nedir?" bölümleri; "Başlamadan önce" yeni düzende. `debian/nginx.html` baştan yeni düzende, güvenlik duvarı ve HTTPS arasında karşılıklı link.
  - Takım: 1. dalgada tester. 2. dalgada frontend (`sayfa.js`, `site.css`) ve lider (iki sayfa, kurallar) aynı anda. 3. dalgada `ecc:code-reviewer` JS'e bakar. Komutlar değişmediği için doğrulayıcı yok.
  - Kullanıcı örnek sayfayı görüp onaylayınca 16–18 aynı düzenle yazılır.
  - Kullanıcı kararı (2026-12-17): liste sağda ayrı sütun; önce Nginx örneği, onaydan sonra diğer sayfalar.
  - Ek düzeltme: telefonda (900 piksel altı) bölüm menüsü olan sayfalar (Docker, Git, Claude, Dokploy, Cloudflare) aşağı kaydırılamıyordu, sayfa sürekli menüye geri çekiliyordu. Test `tests/ortak.spec.js` içinde.
  - Açık kalan: 1200 piksel altında liste içeriğin üstünde yan yana dizili kutu; 375 pikselde yaklaşık 430 piksel yer kaplıyor. Kullanıcı isterse telefonda kapalı açılan kutuya çevrilir.
- [x] 16. Kalan Debian sayfaları yeni düzende: Apache, MySQL, MariaDB, PostgreSQL, MongoDB, PHP, Python, Node.js, Docker, Git, RAR
  - Test: `tests/icindekiler.spec.js` her sayfada en az bir bölümde "sırayla" notu ve ardından "1." ile başlayan `h3` arar. Önce 11 sayfada kırmızı görüldü.
  - Tek commit: commit kancası kırmızı testle commit'e izin vermediği için üç commit yerine bir commit atıldı.
  - İçerik doğrulayıcı yeni açıklamalardaki 12 iddiayı okudu: MongoDB 9.0 belgesi resmi destek listesinde Debian 12'yi saymıyor (depoda paket var, sayfaya not ve 8.0 yolu eklendi), Apache'de "reload yetmez" yumuşatıldı, Laravel `mariadb` için sürüm notu eklendi.
- [x] 17. Claude Code rehberi ve eklentiler sayfası doğal, yönlendirici dille baştan yazılır
  - Hazırlık bölümü kullanıcının örnek cümleleriyle başlar. Hazırlık, ilk konuşma, plan, agent dosyası, skill yazma, örnek blog, plugin kurma, Anthropic skill deposu, masaüstünde plugin ekleme ve güvenlik kontrolü numaralı adımlarla.
  - Test: `ADIMLI` listesine `/claude/` ve `/claude/eklentiler.html` eklendi, önce kırmızı görüldü.
  - İçerik doğrulayıcı: `/rewind` uyarısı fazla kesindi (Claude'un düzenlediği dosyalarda Bash değişikliği de geri alınır), eklentiler sayfasında doğrulanamayan kurulum sayısı çelişki yaratıyordu, `/reload-plugins` her kurulumda gerekmiyor. Düzeltildi. Masaüstündeki üçüncü kapsam, `AGENTS.md` için üst klasörler ve `/plugin install` için 2.1.339 sürüm notu eklendi.
  - Açık kalan: "WSL oturumlarında plugin kullanılamaz" cümlesi bu turda doğrulanamadı (8. adımda yazılmıştı).
- [x] 18. Docker, Git, Dokploy ve Cloudflare sayfaları yeni düzende
  - Docker: kurulum, kendi image'ını Docker Hub'a gönderme, Dockerfile'dan image ve Compose ile başlatma numaralı adımlarla; giriş paragrafı Docker'ın ne olduğunu anlatıyor. Git: kurulum, ilk ayarlar, günlük kayıt döngüsü, dal açıp birleştirme, ilk kez GitHub'a gönderme, SSH anahtarı ve pull request adımlı. Dokploy: kurulum, uygulama açma, Laravel, otomatik deploy, alan adı, veritabanı, Compose ve S3 yedek adımlı. Cloudflare: alan adını ekleme, www yönlendirmesi, Tunnel, R2 ve e-posta yönlendirme adımlı.
  - Komutlar değişmedi, yeni bilgi az; içerik doğrulayıcı bu adımda çalıştırılmadı.
- [x] 19. Son kontrol
  - Playwright taraması: 20 sayfa, 375/768/1280 piksel, açık ve koyu tema (120 kombinasyon). Yatay taşma, konsol hatası, yerel 4xx, kırık iç link ve olmayan `#` hedefi yok (587 link).
  - Kalıcı test eklendi: `tests/linkler.spec.js` sitemap'teki her sayfanın iç linklerini ve `#` hedeflerini dener. Bilerek bozulan link ile kırmızı görüldü.
  - Sitemap'te 20 adres, sitedeki sayfalarla birebir aynı. Bugün değişen sayfaların `lastmod` tarihi 2026-12-17 yapıldı. Yayında 404 sayfası 404 ve `noindex` dönüyor, `robots.txt` ve `sitemap.xml` açılıyor.
  - Google Search Console'a sitemap ekleme adımları kullanıcıya yazıldı (bunu kullanıcı yapar).

6 ve 9–14. adımların her biri için (Debian sayfaları `public/debian/` içine yazılır): sayfa `public/assets/sablon.html`'den başlar; Debian sayfasında `<body data-konu="debian">` ve `.wrap` içinde boş `<nav class="kat" aria-label="Debian kurulumları"></nav>` bulunur. nav.js içinde o sayfaya `yol` verilir (Debian) ya da konu eklenir (frontend), `public/debian/index.html` listesinde sayfa adı linke çevrilir (lider), index kartı (frontend) ve sitemap (lider) güncellenir; icerik-dogrulayici kontrol eder; tarayıcıda sayfa içi arama ve Kopyala denenir.

- [x] 20. Docker notları, karşılaştırma için ayrı sayfa (`public/docker-notlari.html`)
  - Kullanıcı onayı ve örneği (2026-12-17): Roger Dudler'ın Türkçe Git rehberi gibi kısa, iş odaklı notlar. Sık kullanılan komutlar üstte, ilk denemeye ve container silmeye tek tıkla ulaşılır. Önizleme 8999, Nginx örneği 8081 portunda.
  - Lider mevcut sayfanın akışını inceler. Yeni sayfada önce Nginx ile yerel bir site açılır. Image, container ve port bu örnekle anlatılır. Günlük komutlara, hatalara ve Compose'a en baştan ulaşılır. Dosya değişikliği, veri saklama, ağ, Dockerfile, güncelleme ve temizleme örnekleri aynı anlatımı sürdürür.
  - Mevcut Docker sayfası ve ortak tasarım korunur. Şemalar sayfanın içinde çizilir. Deneme sürümü doğrudan adresinden açılır, arama motorlarına, menüye ve site haritasına eklenmez.
  - Önce Playwright testi ve görünüm listesi, ardından içerik. 375 pikselde şema ve komutlar taşmaz, 768 pikselde bölüm menüsü kayar, 1280 pikselde solda görünür. İki temada menü hedefleri, arama, kopyalama ve örneklerin okunurluğu kontrol edilir.
  - Lider tüm testleri ve tarayıcı kontrolünü yapar. Ayrı bir kod inceleyici ile içerik doğrulayıcı değişikliği ve resmi Docker belgelerini kontrol eder. Düzeltmeler tekrar denenir. Yerel commit atılır, push yapılmaz.

- [x] 21. Docker notları, kavramlar ve sekmeli proje örnekleri (2026-12-18)
  - Lider, sık kullanılan komutları ve silme kısayolunu korur. Sol menüden temel kavramlara, imajlara ve Docker Hub’a, container yönetimine, Dockerfile komutlarına, Compose anahtarlarına ve proje örneklerine doğrudan ulaşılır.
  - Sayfa içinde çizilen şema bir Dockerfile’dan imaj hazırlamayı, Docker Hub’a gönderip indirmeyi ve aynı imajdan iki container çalıştırmayı gösterir. Compose’un rolü aynı örnekle anlatılır.
  - Her Dockerfile komutunun ve Compose anahtarının yanına kısa açıklama ve kullanım örneği yazılır. HTML/Nginx, JavaScript/Node.js, PHP, Java ve C# sekmeleri her proje için küçük bir site, Dockerfile ve compose.yaml dosyalarını, çalıştırma komutunu ve beklenen sonucu birlikte gösterir. Siteye yeni bağımlılık eklenmez.
  - Önce Playwright testi yazılır ve kırmızı görülür. Sekmeler fareyle ve klavyeyle değişmeli, seçili örnek kopyalanabilmeli, arama diğer sekmelerdeki kodu da bulmalı. JavaScript kapalıyken tüm örnekler okunmalı.
  - Lider resmi belgelerden çalışır. Örnekleri Docker ile dener, npm test çalıştırır. 375 ve 768 pikselde menü ve sekmeler taşmadan kullanılmalı, 1280 pikselde sol menü erişilebilir olmalı. Açık ve koyu temada çizim, menü, arama ve kopyalama kontrol edilir. Bağımsız kod inceleyici ile içerik doğrulayıcı kontrol eder. Düzeltmeler tekrar denenir. Yerel kayıt alınır, yayın yapılmaz.

- [x] 22. Kullanıcının seçtiği Docker notlarını `docker.html` adresine taşı (2026-12-18)
  - Lider önce testleri ana adrese bağlar. Yeni menü, çizimler ve örneklerin yanında eski bölüm bağlantılarını, aramayı, kopyalamayı ve arama motoru etiketlerini doğrular. Eski önizleme adresi yeni konuma gider. Eski rehbere bağlı Docker Hub anlatımı ve temizlik bilgisi ana sayfada kalır.
  - 375 ve 768 pikselde menü kaymalı, 1280 pikselde solda görünmeli. İki temada arama, kopyalama ve örnek sekmeleri denenir. Tüm testler, bağımsız kod ve içerik incelemesi, yerel commit.
- [x] 23. Git ve GitHub rehberini aynı not defteri düzenine getir
- [x] 24. Yerel önizlemeyi kullanıcıyla değerlendir ve yayın onayını kaydet.
  - Git ve Docker rehberlerini birlikte gönder. GitHub Pages yayını sonrası iki adresi de yerel sürümle karşılaştır.
  - Docker ve Git aynı sekme davranışını ve ortak not defteri stillerini kullanır. İki rehberin menüsü, araması ve kopyalama düğmeleri birlikte sınanır.
  - Lider `git.html` üzerinde çalışır. Sık komutlar başta, günlük işler menüde gruplu olur. Git ve GitHub farkı, dosyayı seçme, kaydetme ve gönderme çizimle anlatılır. Tek bir proje üzerinden ilk kayıt, dallar, birleştirme ve GitHub’a gönderme gösterilir. Geri alma örnekleri duruma göre sekmelerde verilir. Kurulum, SSH, pull request, hatalar ve eski bölüm bağlantıları korunur.
  - Önce Playwright testi. Sekmeler klavye ve tıklamayla değişmeli, aramada tüm seçenekler ve ilgili veri kaybı uyarıları görünmeli. Örnekler geçici yerel Git depolarında denenir. 375, 768 ve 1280 pikselde iki tema, menü, çizim ve kopyalama kontrol edilir. Tüm testler ve bağımsız kod ve içerik incelemesinin ardından yerel commit.

## Yapılanlar
| Tarih | Adım | Not |
|---|---|---|
| 2026-12-16 | Docker sayfası | Ayrı bir oturumda yazıldı, `docker.html` olarak yayında |
| 2026-12-16 | Proje çalışma düzeni | AGENTS.md, CLAUDE.md, docs/ ve takım kuruldu |
| 2026-12-16 | 1. public/, test ve yayın iskeleti | Testler yeşil, kanca açık, Actions yayını çalıştı. Alan adı Pages ayarından yeniden girildi. |
| 2026-12-16 | 2. Ortak menü, stil, şablon | Üst menüdeki site adı linki `index.html`'e gidiyor, ana sayfa 3. adıma kadar 404. Şablon `noindex` taşıyor. |
| 2026-12-16 | 3. Ana sayfa ve SEO temeli | Ana sayfa, sitemap, robots, 404 hazır. Google Search Console'a sitemap ekleme 13. adımda. |
| 2026-12-16 | 4. Git ve GitHub sayfası | İçerik doğrulayıcı `git restore` açıklamasındaki hatayı ve eksik uyarı kutularını buldu, düzeltildi. |
| 2026-12-16 | 5. Debian bölümü iskeleti | Debian 13 ve 12 birlikte yazılıyor (kullanıcı kararı). Sol kategorili menü `nav.js`'ten çiziliyor, yazılmamış sayfalar soluk. İnceleme 3 stil sorunu buldu, düzeltildi. |
| 2026-12-16 | 6. Nginx ve Apache sayfaları | İçerik doğrulayıcı nginx.org depo adresinin `https` olması gerektiğini buldu, düzeltildi. Kullanıcı Claude Code için iki yeni adım istedi (7, 8), sonraki adımlar ikişer kaydı. |
| 2026-12-16 | 7. Claude Code konusu ve rehber | Örnekler kullanıcının seçimi: blog, yapılacaklar listesi, kitap okuma mobil uygulaması. İçerik doğrulayıcı 6 hata buldu (`/model` seçimi kalıcı kaydeder, Accept edits `rm`'yi de sormadan çalıştırır, `/rewind` uyarısı eksikti gibi), düzeltildi. |
| 2026-12-16 | 8. Plugin ve skill sayfası | Resmi dizin kurulum sıralaması göstermediği için "en çok kullanılan" yerine "resmi marketplace'te en bilinenler" yazıldı. İçerik doğrulayıcı güvenlik bölümünde ve `--prune` açıklamasında hata buldu, düzeltildi. |
| 2026-12-17 | 9. MySQL ve MariaDB sayfaları | Debian 12/13 deposunda MySQL yok: sayfa MySQL'in kendi deposunu (8.4 ya da 9.7 LTS) ve Docker'ı anlatıyor. İçerik doğrulayıcı `lsb-release` eksiğini ve şifresiz root girişinin anlatılmadığını buldu, düzeltildi. Debian sayfa testleri tek listede toplandı. Push'u artık lider yapıyor (kullanıcı isteği). |
| 2026-12-17 | Yeni içerik kuralı | Temel kavramlar ilk geçtikleri yerde sade dille anlatılır (kullanıcı isteği, `docs/kurallar.md`). |
| 2026-12-17 | 10. PostgreSQL ve MongoDB sayfaları | MongoDB Debian deposunda yok, MongoDB'nin kendi deposu (9.0) anlatılıyor, iki Debian sürümünde de var. İçerik doğrulayıcılar komut hatası bulmadı; eksik açıklamalar (ufw, scram-sha-256, şifrede özel karakter, `pg_dropcluster` uyarısı) eklendi. |
| 2026-12-17 | 10a. Kural MySQL ve MariaDB'ye uygulandı | İki sayfaya veritabanı tanımı, 6 kavramlık kutu ve açıklamalar (depo, Docker image ve volume, utf8mb4, ufw, log) eklendi. Komutlar değişmedi. |
| 2026-12-17 | 11. PHP, Python ve Node.js sayfaları | Debian 13'teki Node.js 20 ve Debian 12'deki 18'i Node.js ekibi artık güncellemiyor: sayfa NodeSource ile 26 LTS'i öneriyor. PHP için Sury deposu (8.6), Python için uv (3.15) anlatıldı. İçerik doğrulayıcılar komut hatası bulmadı; yanlış bir cümle (Node.js indirme sayfası NodeSource'u göstermiyor), PHP 8.4 destek türü, eksik uyarı kutuları ve açıklamalar düzeltildi. |
| 2026-12-17 | 11b. Tema yenileme | Krem ve bal sarısı palet, ferah yazı, yuvarlak köşeler, üst menüde açık/koyu düğmesi (seçim saklanıyor). Telefonda düğme kayan menünün sağında sabit duruyor. İnceleme arama kutusu odağını, koyu temada bir bölümün soluk yazısını ve kartlardaki fazla çizgiyi buldu, düzeltildi. |
| 2026-12-17 | 12. Docker, Git ve RAR sayfaları (Debian) | Docker resmi deposundan (Debian'ın docker.io paketi eski), Git Debian deposundan, RAR için non-free deposu. İçerik doğrulayıcılar komut hatası bulmadı; rar'ın 40 günlük deneme olduğu, 7zip-rar (sadece Debian 13), eksik uyarılar ve açıklamalar düzeltildi, açılmayan iki kılavuz linki değiştirildi. GitHub belgesi artık ecdsa anahtarı gösterdiği için kökteki Git sayfası da ecdsa'ya geçti. |
| 2026-12-17 | 15. Yeni anlatım düzeni ve sağda içindekiler | Debian giriş sayfasına Debian, paket listesi ve sudo anlatımı; Nginx sayfası numaralı adımlarla. İnceleme, telefonda bölüm menüsü olan sayfaların aşağı kaydırılamadığını buldu (yayında da vardı), düzeltildi ve teste bağlandı. |
| 2026-12-17 | 16. Kalan Debian sayfaları yeni düzende | 11 sayfa numaralı adımlarla. Doğrulayıcı MongoDB 9.0'ın Debian 12'yi resmi desteklemediğini buldu, sayfaya not eklendi. |
| 2026-12-17 | 17. Claude Code sayfaları yeni dille | Kullanıcının Hazırlık örneği esas alındı. Doğrulayıcı `/rewind` uyarısında ve plugin kurulumunda düzeltme buldu, uygulandı. |
| 2026-12-17 | 18. Docker, Git, Dokploy, Cloudflare yeni düzende | Bütün içerik sayfaları artık numaralı adımlı. Test `ADIMLI` listesi 17 sayfayı kapsıyor. |
| 2026-12-17 | 19. Son kontrol | Bütün sayfalar temiz çıktı. Link testi eklendi, sitemap tarihleri güncellendi. |
| 2026-12-17 | 18. adım sonrası doğrulama | Docker Desktop göstergesi, winget notu, Dokploy Test Connection, Cloudflare hesap kimliği ve süre çelişkisi düzeltildi, kaynak linkleri eklendi. |
| 2026-12-17 | 20. Docker notları | Ayrı sayfada ilk site, günlük komutlar, silme kısayolu ve iki şema. Nginx, Compose ve Dockerfile örnekleri 8081–8083 üzerinde Docker Desktop ile denendi. İncelemede arama sırasında kaybolan uyarı ve silinmiş container’a gönderme düzeltildi. 375, 768 ve 1280 pikselde iki tema kontrol edildi. Yayınlanmadı. |
| 2026-12-18 | 21. Kavramlar ve proje sekmeleri | Çizim, 15 bölüm, Dockerfile ve Compose açıklamaları eklendi. HTML, JavaScript, PHP, Java ve C# örnekleri sayfadaki dosyalardan çalıştırıldı. 8091–8095 üzerinde beklenen yanıtlar görüldü, deneme ortamları kaldırıldı. Aramada dil adı ve PHP ayar değişikliği düzeltildi. İki temada üç genişlik ve klavyeyle kullanım kontrol edildi. |
| 2026-12-18 | 22. Ana Docker rehberi | Onaylanan sürüm docker.html adresine geçti. Önizleme adresi yönleniyor. Eski bölüm bağlantıları korundu. Docker Hub ve temizlik adımları doğrulandı. Yerel testler ve üç genişlikte iki tema kontrol edildi. |
| 2026-12-18 | 23. Git ve GitHub notları | Sık komutlar başa alındı. İki çizim, tek not defteri örneği ve beş geri alma sekmesi eklendi. Docker ve Git aynı sekme kodunu kullanıyor. İnceleme sonrası aramadaki yanlış geri alma başlığı, SSH anahtarı ve çakışma adımları düzeltildi. 199 test geçti. İki tema ve üç genişlik kontrol edildi. Gönderme ve geri alma geçici yerel depolarda denendi. Canlı GitHub ve SSH bağlantısı denenmedi. |
