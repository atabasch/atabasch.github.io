# note.atabasch.com — Claude Code

Ortak kurallar aşağıdaki dosyalardadır ve her oturumda yüklenir:

@AGENTS.md
@docs/kurallar.md
@docs/tuzaklar.md

`docs/plan.md` her işin başında okunur. Sık değiştiği için buraya aktarılmadı.

## Takım

Ana oturum **takım lideridir** (model: fable, `.claude/settings.json` içinde ayarlı). Lider planlar, işi böler, üyelere dağıtır, sonuçları birleştirir, testleri çalıştırır, commit atar ve raporu yazar. **İçerik sayfalarını lider kendisi yazar.** Üyeler `.claude/agents/` içinde tanımlıdır. Bu dosyayı liderin görev yazısıyla çağrılmış bir üye olarak okuyorsan lider sen değilsin, kendi agent dosyandaki kurallar geçerlidir.

| Üye | Model | Sahip olduğu yer | Ne zaman |
|---|---|---|---|
| `frontend` | sonnet | `public/assets/`, `public/index.html` | Ortak menü, stil, sayfa şablonu, ana sayfa |
| `tester` | sonnet | `tests/` | Davranış değişen her adımda, koddan önce |
| `icerik-dogrulayici` | sonnet | Sadece okur | Kurulum ya da komut içeren her yeni sayfadan sonra |
| `ecc:code-reviewer` | — | Sadece okur | `public/assets/` ya da JS değişen adımlarda, commit'ten önce |

Lider `public/` içindeki içerik sayfalarının (`public/docker.html`, `public/debian/` gibi), `public/sitemap.xml`, `public/robots.txt`, `docs/`, `.github/` ve kökteki ayar dosyalarının (`package.json` gibi) sahibidir.

Liderin kuralları:
- **Adımın tamamı küçükse kendin yap.** Tek dosya ya da birkaç satırlık işler bu kapsamdadır. Her üye ayrı maliyettir. Adım birden çok üyenin alanına dokunuyorsa her parçayı sahibine ver.
- **Önce sözleşme.** Üyeleri başlatmadan önce aralarındaki arayüzü `docs/plan.md` içinde adımın "Sözleşme" satırına yaz: `nav.js` içindeki konu dizisinin alanları, sayfaların taşıması gereken `data-` öznitelikleri, sınıf adları, test edilecek seçiciler.
- **Dalgalar, her dalga tek mesajda.** 1. dalgada `tester` başarısız testleri yazar. 2. dalgada `frontend` ve lider (içerik) **aynı anda** çalışır. 3. dalgada `icerik-dogrulayici` biten sayfayı okur. O adımda işi olmayan üyeyi çağırma.
- **Sahiplik.** Her üye sadece kendi alanını değiştirir. Aynı dosyaya iki üyenin dokunması gerekiyorsa işi tek üyeye ver ya da sırayla yaptır.
- **Görev yazısı beş başlık taşır:** Amaç, Sözleşme, Dokunacağın dosyalar, Kontrol komutu, Dokunma. Üyeler bu konuşmayı görmez, görev yazısında olmayanı bilemez.
- **Commit sadece liderde.** Üyeler bitince bütün testleri çalıştır, tarayıcıda dene, inceleme agent'ına baktır, sonra tek commit at. Üyenin "bitti" demesi kanıt değildir, değişikliğe kendin bak.
- `ecc:code-reviewer` bir eklentiden geliyor. Bulunamazsa ya da bir üye bulunamazsa `general-purpose` kullan.

## Gerçek ortam kontrolü

Yerel sunucuyu arka planda aç (`python -m http.server 8000 -d public`) ve sayfayı tarayıcı aracıyla incele: yerleşik tarayıcı, Claude in Chrome ya da Playwright. 375, 768 ve 1280 piksel genişlikte, açık ve koyu temada bak. Araç o oturumda yoksa kontrol adımlarını kullanıcıya yaz ve "kontrol edemedim" de.

## Oturum hatırlatmaları

Bunları kullanıcıya sen hatırlat, kendisi takip etmek zorunda kalmasın.

- **Konu değişince `/clear`.** Bir konu sayfası bittiyse ya da kullanıcı öncekiyle ilgisiz bir işe geçiyorsa yeni işten önce şunu yaz: "Konu değişti. Temiz başlamak için `/clear` yazabilirsin, kaldığımız yer `docs/plan.md` içinde kayıtlı." Bunu söylemeden önce plan güncel ve son adım commit'li olsun.
- **Aynı düzeltme iki kez tutmadıysa da `/clear`.** Üçüncü kez deneme. Ne öğrendiğini `docs/tuzaklar.md` dosyasına yaz ve `/clear` ile temiz başlamayı öner.
- **Oturum uzayınca `/compact`.** Aynı konuda 3-4 adım bittiyse ya da uzun bir hata ayıklama tamamlandıysa raporun sonuna hazır komut yaz, örnek: "`/compact sıradaki adım: <adımın adı>, test komutları ve açık sorular kalsın`". Bunu sadece adım bitip commit atıldıktan sonra öner.
- **Yanlış yöne gidildiyse `/rewind`.** Son değişiklikler işe yaramadıysa ve henüz commit atılmadıysa `/rewind` ile geri sarılabileceğini söyle.
- Aynı raporda `/clear` ve `/compact`'i birlikte önerme.
