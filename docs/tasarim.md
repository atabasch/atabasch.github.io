# note.atabasch.com — Tasarım

Onay: 2026-12-16, kullanıcı onayladı

## Ne yapıyoruz
note.atabasch.com adresinde, GitHub Pages üzerinde yayınlanan Türkçe bir yardım ve kopya kağıdı sitesi. Üstteki menüden bir konu seçilir (Docker, Git, Debian…) ve o konunun sade cümleli, komut odaklı yardım sayfası açılır. W3Schools'taki gibi üstte konular, solda o konunun bölümleri yer alır. Unutulan komutu birkaç saniyede bulmak için yapılıyor.

## Kim kullanacak
- Site sahibi: unuttuğu komutu hızla bulup kopyalamak istiyor.
- Herkese açık ziyaretçiler: Google'dan gelip Türkçe ve adım adım bir kurulum ya da komut arıyor.

## İlk sürümde olacaklar
- Ziyaretçi note.atabasch.com'u açınca konuların kartlar halinde listelendiği bir ana sayfa görür.
- Her sayfanın üstünde aynı konu menüsü bulunur ve bulunulan konu işaretlidir. Telefonda menü yana kaydırılır.
- Docker sayfası (mevcut docker.html) ortak menü ve ortak stile taşınmış halde çalışır, adresi değişmez.
- Git ve GitHub sayfası: kurulum, ilk ayarlar, günlük iş akışı, dallar, uzak repo, geri alma ve GitHub kullanımı.
- Debian bölümü: her kurulum ayrı bir sayfa olur. Solda kategorili bir menü bulunur:
  - Web sunucusu: nginx, apache
  - Veritabanı: mysql, mariadb, postgresql, mongodb
  - Programlama dili: php, python, nodejs
  - Yardımcı paketler: docker, git, rar
- Dokploy sayfası: Debian ve Ubuntu'da kurulum ve temel kullanım (proje, uygulama, alan adı, veritabanı, yedek).
- Claude Code bölümü (2026-12-16'da eklendi): üst menüde Debian'dan sonra tek link, iki sayfa. `claude/` Claude Code ile baştan sona proje geliştirme rehberi (ilk konuşma, plan, .md dosyaları, takım lideri ve agent'lar, token tasarrufu, kod sürekliliği, üç örnek proje). `claude/eklentiler.html` en bilinen plugin ve skill'ler ve masaüstü uygulamasında kullanımı.
- Cloudflare sayfası: DNS, proxy/CDN, SSL/HTTPS modları, önbellek, yönlendirme kuralları ve R2 (S3 alternatifi).
- Her konu sayfasında sayfa içi arama, her komutun yanında Kopyala düğmesi ve gerekirse basit SVG şemalar bulunur.
- Her sayfada Google için başlık, açıklama ve paylaşım etiketleri olur. Sitede `sitemap.xml` ve `robots.txt` bulunur.
- Sayfalar açık ve koyu temada okunur, 375, 768 ve 1280 piksel genişlikte düzgün görünür.

## Şimdilik yapılmayacaklar
- Bütün sitede tek kutudan arama (her sayfanın kendi araması var)
- İngilizce ya da başka bir dil
- Yorum, üyelik, ziyaretçi sayacı, analiz ya da çerez kullanan herhangi bir şey
- Vue, Alpine, React ya da derleme (build) gerektiren bir araç
- Yapay zekâyla üretilmiş fotoğraf (Canva kredisi varsa kapak görseli olarak ileride eklenebilir)

## Kararlar

| Konu | Karar | Neden | Kimin kararı |
|---|---|---|---|
| Teknoloji | Düz HTML, CSS ve JS. Ortak dosyalar: `public/assets/site.css`, `public/assets/nav.js` | Derleme yok, GitHub Pages doğrudan yayınlar | Claude'un kararı |
| Menü | Konu listesi `nav.js` içinde tek bir dizide tutulur. Menüyü her sayfaya bu dosya ekler. | Yeni konu eklemek tek satır sürer | Claude'un kararı |
| Yayınlanan klasör | Sitede sadece `public/` klasörü yayınlanır. Proje dosyaları (`docs/`, `tests/`, `CLAUDE.md` gibi) bu klasörün dışında durur. | Proje notları sitede görünmesin | Kullanıcı |
| Yayın yöntemi | GitHub Actions (`.github/workflows/pages.yml`): `master` dalına push edilince testler çalışır, testler geçerse `public/` yayınlanır. Pages ayarında kaynak "GitHub Actions" seçili olmalı. | "Deploy from a branch" sadece kök klasörü ya da `/docs` klasörünü yayınlayabiliyor, `public/` desteklenmiyor | Claude'un kararı |
| Sayfa yapısı | Küçük konular `public/` içinde tek sayfa olur (`public/docker.html`). Büyük konular klasör olur (`public/debian/nginx.html`). | Sayfalar kısa kalır, her kurulum Google'da ayrı bulunur | Kullanıcı |
| Adresler | Site adresleri değişmez: `public/docker.html` dosyası yine `note.atabasch.com/docker.html` adresinden açılır | Yayındaki link bozulmasın | Claude'un kararı |
| Yollar | Ortak dosyalara göreli yolla bağlanılır (`assets/…`, `../assets/…`) | Yerel sunucuda ve yayında aynı çalışır | Claude'un kararı |
| Görseller | Şemalar sayfanın içine SVG olarak çizilir | Net görünür, ek dosya ve para gerektirmez | Claude'un kararı |
| Görünüm | 2026-12-17'de yenilendi: krem zemin, yumuşak kömür yazı, kum rengi alanlar, bal sarısı (#ffd84d) vurgu, yuvarlak köşeler, 17 piksel yazı ve geniş içerik alanı. Yazı tipleri Hanken Grotesk ve JetBrains Mono. Üst menüde açık/koyu tema düğmesi. | Kullanıcı daha hafif, rahat okunan, tatlı renkli bir görünüm ve tema geçişi istedi | Kullanıcı |
| Test | `npm test`: html-validate ile HTML denetimi ve Playwright ile tarayıcıda menü, arama, kopyalama ve telefon genişliği kontrolü | Düz HTML'de en çok bozulan şey menü ve görünüm | Claude'un kararı |
| Takım | Lider: ana oturum (Fable). Üyeler (Sonnet): frontend, tester, içerik doğrulayıcı (sadece okur) | Kullanıcı tam takım istedi | Kullanıcı |
| Sahiplik | Lider: içerik sayfaları (`public/*.html`, `public/debian/`), `public/sitemap.xml`, `public/robots.txt`, `docs/`, `.github/` ve kök ayar dosyaları. Frontend: `public/assets/`, `public/index.html`. Tester: `tests/`. Doğrulayıcı hiçbir dosyaya yazmaz. | İki üye aynı dosyaya yazmasın | Claude'un kararı |
| Push | Push'u kullanıcı yapar | Yayın kullanıcının kararı | Kullanıcı |
| Debian sürümü | Sayfalar Debian 13 (trixie) ve Debian 12 (bookworm) için yazılır | 12'yi hâlâ kullananlar var | Kullanıcı |
| İki sürümün gösterimi | Her paket tek sayfadır. Komut iki sürümde aynıysa bir kez yazılır, farklıysa iki satır ya da iki kutu olur ve başında sürüm yazar ("Debian 13:", "Debian 12:"). | Komutların çoğu aynı; iki ayrı sayfa aynı içeriği tekrarlar ve Google'da birbirine rakip olur | Claude'un kararı |
| Claude Code bölümü | Tek konu, iki sayfa (`claude/`, `claude/eklentiler.html`), sol menüde sayfanın kendi bölümleri, sayfalar birbirine link verir | Rehber uzun, bölüm menüsü gerekiyor; üst menü kalabalıklaşmasın | Kullanıcı |
| Debian sol menüsü | `nav.js` içindeki `kategoriler` listesinden çizilir. Henüz yazılmamış sayfa menüde soluk yazı olarak görünür, link olmaz. | Menü tek yerden güncellenir, kırık link olmaz | Claude'un kararı |

## Kısıtlar
- Sunucu yok, sadece statik dosyalar. Veritabanı ya da form işleme yapılamaz.
- Alan adı note.atabasch.com. Actions ile yayında alan adı GitHub'da Settings → Pages → Custom domain ayarından gelir, `CNAME` dosyası dikkate alınmaz. Dosya yine de bilgi için `public/CNAME` olarak tutulur.
- Pages kaynağı "GitHub Actions" yapılmadan push edilirse site eski yöntemle kökten yayınlanır ve `public/` içindeki sayfalar açılmaz. Önce ayar, sonra push.

## Riskler
- Yanlış ya da eskimiş kurulum komutu. İlk işareti: komut Debian'ın güncel sürümünde hata verir. Önlem: her sayfayı içerik doğrulayıcı resmi belgelerle karşılaştırır ve sayfada hangi sürüm için yazıldığı belirtilir.
- Ortak menü JS'e bağlı olduğu için JS hata verirse menü kaybolur. Önlem: sayfa içeriği menü olmadan da okunur, ayrıca Playwright testi var.

## Açık sorular
- Dokploy ve Cloudflare'de senin kullandığın özel bir senaryo var mı? Bu sayfalardan önce cevaplanmalı.
