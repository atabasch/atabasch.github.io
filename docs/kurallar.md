# Kurallar

Bu projede geçerli kararlar. Yeni kural eklerken sonuna kısa nedenini yaz ("— çünkü ...").

## Kod
- Sitede görünecek her dosya `public/` içinde durur. Proje dosyaları (`docs/`, `tests/`, `package.json`) dışarıda kalır — çünkü sadece `public/` yayınlanır.
- Dosya ve klasör adları küçük harfle, tireyle ve Türkçe karakter olmadan yazılır (`public/debian/postgresql.html`) — çünkü adresler (URL) bozulmasın.
- Ortak stil ve menü sadece `public/assets/` içinde durur. Sayfaya özel kısa CSS o sayfanın `<style>` etiketine yazılır — çünkü bir düzeltme tek yerde yapılsın.
- Ortak dosyalara göreli yolla bağlanılır (`assets/site.css`, `../assets/site.css`) — çünkü site yerelde ve yayında aynı çalışsın.
- Yeni konu eklenince üç yer güncellenir: `public/assets/nav.js` içindeki konu dizisi, `public/index.html` kartı ve `public/sitemap.xml` — çünkü biri eksik kalırsa sayfa bulunamaz.
- JS kütüphanesi ve framework eklenmez. Dışarıdan sadece Google Fonts yüklenir — çünkü JS çalışmasa bile içerik okunabilmeli.
- İstenmeyen özellik ya da "ileride lazım olur" kodu eklenmez — çünkü kapsam `docs/tasarim.md` ile sabit.

## İçerik
- Her yeni sayfa `public/assets/sablon.html` kopyalanarak başlar — çünkü menü, arama, Kopyala düğmesi ve meta etiketleri hazır gelir.
- Türkçe, kısa ve düz cümleler kurulur. Bir komut ve yanında tek cümlelik açıklama yazılır. Teknik terim ilk geçtiği yerde parantez içinde açıklanır.
- Sayfanın temel kavramları ilk geçtikleri yerde bir iki sade cümleyle anlatılır: ne oldukları ve ne işe yaradıkları. Örnek: Docker'da container ve image, Git'te repo ve commit, Debian'da Nginx'in ya da veritabanının ne yaptığı. Okurun bunları bilmediği varsayılır — çünkü site Google'dan gelen yeni başlayanlara da yazılıyor (kullanıcı kararı, 2026-12-17).
- Anlatım doğal ve yönlendiricidir: her bölüm ne yapılacağını ve nedenini tam cümleyle söyler. "Boş bir klasör, git ve doğru model." gibi başlık kılıklı kesik cümle kurulmaz. Örnek: "Proje için bilgisayarda boş bir klasör oluşturulur. Her adımda geri dönebilmek için projeye git eklenir." — çünkü ilk kez öğrenen biri neyi neden yaptığını anlamalı (kullanıcı kararı, 2026-12-17).
- Sırayla yapılacak komutların önüne `<p class="note">Aşağıdaki adımları sırayla uygula.</p>` yazılır, her adım numaralı bir `<h3>` olur ("1. Paket listesini yenile"), altında ne işe yaradığı ve neden yapıldığı anlatılır, sonra `.r` satırı gelir. Sırası olmayan komut listesinin başında "Bu komutlar sırayla değil, ihtiyaç olduğunda kullanılır." yazar — çünkü tablo görünümünden sıranın önemli olup olmadığı anlaşılmıyor (kullanıcı kararı, 2026-12-17).
- Metinde başka bir bölümde ya da sayfada anlatılan bir konu geçerse oraya link verilir ("80 portu açık olmalı" → güvenlik duvarı bölümü) — çünkü okur önkoşulu nerede bulacağını aramasın (kullanıcı kararı, 2026-12-17).
- Her komut kopyalanıp doğrudan çalıştırılabilir olmalı. `sudo` gerekiyorsa komuta yazılır. Bash ile PowerShell arasında fark varsa ikisi de verilir.
- Komutlar resmi belgeden alınır ve kaynak linki sayfanın sonuna eklenir — çünkü kurulum komutları sürümle değişir.
- Debian sayfalarının başında bir sürüm satırı bulunur: "Debian 13 (trixie) ve Debian 12 (bookworm) için yazıldı. Son kontrol: YYYY-AA-GG." Komut iki sürümde farklıysa ikisi de verilir ve başına sürüm yazılır — çünkü iki sürüm de kullanılıyor.
- Veri silen ya da geri alınamayan komutun yanında uyarı kutusu (`.note.warn`) bulunur.
- Örnek şifre ve adlar açıkça örnek olmalı (`gizli`, `kullanici`, `ornek.com`). Gerçek anahtar ve IP yazılmaz.
- Görseller sayfanın içine SVG olarak çizilir. Emoji ikon kullanılmaz.

## SEO
- Her sayfada `lang="tr"`, benzersiz bir `<title>`, en fazla 160 karakterlik bir `meta description`, `https://note.atabasch.com/...` adresiyle `canonical`, `og:title` ve `og:description` bulunur.
- `sitemap.xml` her yeni sayfada güncellenir.

## Test
- Testler `tests/` klasöründe durur: `npm test` önce html-validate'i, sonra Playwright'ı çalıştırır.
- Test koddan önce yazılır ve başarısız olduğu görülür — çünkü başarısız olduğu görülmeyen test bir şey ölçmüyor olabilir.
- Uçtan uca denenecekler: üst menü her sayfada görünüyor ve aktif konu işaretli; 375 piksel genişlikte yatay taşma yok; sayfa içi arama süzüyor; Kopyala düğmesi metni kopyalıyor; Debian sol menüsü kategorili.

## Arayüz
- Renkler `public/assets/site.css` içindeki değişkenlerden alınır: krem (#fffdf8) ya da koyu kahve-siyah (#1c1b18) zemin, kum rengi alanlar, yumuşak kömür yazı, tek vurgu rengi olarak bal sarısı (#ffd84d) — çünkü kullanıcı daha hafif ve tatlı bir görünüm istedi (2026-12-17).
- Ziyaretçi üst menüdeki düğmeyle açık ve koyu tema arasında geçer, seçim tarayıcıda saklanır. Her sayfanın `<head>`'inde `site.css` linkinden önce erken tema betiği bulunur (`sablon.html`'de hazır) — çünkü koyu tema seçen sayfa açılırken beyaz parlama görmesin.
- Açık ve koyu temada okunur olmalı. Tıklanabilir alanlar en az 44 piksel, odak çerçevesi görünür olur. `prefers-reduced-motion` açıksa hareket kapatılır.
