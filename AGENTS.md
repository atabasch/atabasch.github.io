# note.atabasch.com

note.atabasch.com adresinde GitHub Pages ile yayınlanan, herkese açık ve Türkçe bir yardım ve kopya kağıdı sitesi. Konular: Docker, Git/GitHub, Debian kurulumları, Dokploy ve Cloudflare. Ayrıntılar `docs/tasarim.md` dosyasında.

## Teknolojiler

| Katman | Seçim | Neden |
|---|---|---|
| Sayfalar | Düz HTML, CSS, JS. Sitede görünecek her şey `public/` içinde, ortak dosyalar `public/assets/` içinde. | Derleme yok, proje notları sitede görünmez |
| Yazı tipi | Google Fonts: Hanken Grotesk, JetBrains Mono | Docker sayfasıyla aynı görünüm |
| Test | html-validate ve Playwright (Chromium) | HTML hatası ile menü, arama ve görünüm kontrolü |
| Yayın | GitHub Actions (`.github/workflows/pages.yml`): `master` dalına push edilince testler çalışır, geçerse `public/` yayınlanır. Alan adı GitHub'da Settings → Pages ayarında. | Pages kendi başına sadece kök klasörü ya da `/docs` klasörünü yayınlayabiliyor |

Bu listede olmayan bir kütüphane, framework (Vue, Alpine gibi) ya da servis eklemeden önce kullanıcıya sor.

## Komutlar

| İş | Komut | Durum |
|---|---|---|
| Kurulum | `npm install`, `npx playwright install chromium`, ardından `git config core.hooksPath .githooks` | Denenemedi: `package.json` planın 1. adımında oluşturulacak |
| Çalıştır | `python -m http.server 8000 -d public` | Denenemedi: `public/` klasörü 1. adımda oluşturulacak (kökten çalıştırma denendi, `docker.html` açıldı) |
| Testlerin hepsi | `npm test` | Denenemedi: 1. adımda kurulacak |
| Tek test dosyası | `npx playwright test -c tests tests/<ad>.spec.js` | Denenemedi: 1. adımda kurulacak |
| HTML denetimi | `npx html-validate "public/**/*.html"` | Denenemedi: 1. adımda kurulacak |
| Build | Yok | Gerekmiyor |

## Kontrol ortamları

| Ortam | Adres | Not |
|---|---|---|
| Yerel | http://localhost:8000 | Dosyayı çift tıklayarak açma, göreli yollar ve menü için yerel sunucu kullan |
| Önizleme | Yok | |
| Canlı | https://note.atabasch.com | Push edilince birkaç dakika içinde yayına girer. Push'u sormadan yapma. |

## Çalışma döngüsü

Her iş bu sırayla ilerler. Sıra atlanmaz, çünkü her basamak bir sonrakinin hatasını ucuzlatır.

1. **Sıradaki adımı belirle.** `docs/plan.md` dosyasını oku ve "Sıradaki adım"ı bir cümleyle söyle. Plan dışı bir istek geldiyse önce plana ekle.
2. **Büyük işse önce plan, sonra kod.** Büyük iş şunlardır: yeni konu ya da bölüm, ortak dosyalarda (`public/assets/`) değişiklik, 3'ten fazla dosyaya dokunmak, yeni bir araç eklemek. Planı yaz: ne yapılacak, hangi parçalara bölünecek, kim çalışacak, nasıl kontrol edilecek. İş `docs/plan.md` içinde onaylanmış bir adımsa planı gösterip devam et. Plan dışı bir işse onay bekle.
3. **Küçük parçalara böl.** Her parça tek başına çalışır ve denenebilir olsun.
4. **Önce testi yaz, çalıştır, başarısız olduğunu gör.** Menü, arama, kopyalama gibi davranışlar için Playwright testi yazılır. Saf içerik ve görünüm işinde önce "hangi genişlikte ne görünmeli, hangi tıklama ne yapmalı" listesi yazılır, kontrol tarayıcıda bu listeye göre yapılır.
5. **Testi geçiren kodu ya da içeriği yaz.** Sadece bu parçayı. `docs/kurallar.md` ve `docs/tuzaklar.md` kuralları geçerli.
6. **Testlerin hepsini çalıştır.** Kırmızı test varsa kodu düzelt. Testi silerek, atlayarak ya da beklentiyi gevşeterek yeşile çevirme.
7. **Gerçek ortamda kontrol et.** Yerel sunucuyu aç ve sayfayı tarayıcıda 375, 768 ve 1280 piksel genişlikte, açık ve koyu temada incele. Menüye, aramaya ve Kopyala düğmesine tıkla.
8. **Gözden geçirt.** Değişikliğe onu yazmamış biri baksın: kod için inceleme agent'ı, kurulum komutları için içerik doğrulayıcı. Bulunan ciddi sorunları düzelt ve 6. basamağa dön.
9. **Planı güncelle, sonra commit at.** `docs/plan.md` içinde adımı işaretle ve yeni "Sıradaki adım"ı yaz. Plan değişikliği de aynı commit'e girsin.
10. **Rapor yaz.** Aşağıdaki biçimde.

**Kanıt kuralı:** "Bitti", "çalışıyor", "testler geçti" demeden önce komutu o adımda yeniden çalıştır ve sonucunu rapora yaz. "Çalışması lazım" kanıt değildir. Kontrol edemediğin şeye "kontrol edemedim" de ve kullanıcının elle deneyeceği adımları yaz.

Aynı sorunu iki denemede çözemediysen dur. Ne denediğini ve ne gördüğünü yaz, yön sor. Sorun çözülünce `docs/tuzaklar.md` dosyasına ekle.

## Commit ve geri dönüş

- Çalışan her adımdan sonra bir commit at. Commit kancası testleri çalıştırır, testler geçmezse commit'i durdurur. Kancayı atlatma (`--no-verify` kullanma). Kanca planın 1. adımı bitince açılır. Daha önce açma, çünkü test komutu henüz yok ve hiçbir commit atılamaz.
- Bir commit bir adımdır. Mesaj ne değiştiğini söyler, örnek: `feat: git sayfası eklendi`.
- Ortak dosyalarda büyük bir değişikliğe başlamadan önce çalışma alanı temiz olsun.
- Geri dönmek gerekirse hangi commit'e dönüleceğini ve nelerin kaybolacağını söyle, onay al, sonra geri al.
- Sitede görünmesi gereken her dosya `public/` içine konur. Dışarıdaki dosya yayınlanmaz.
- Alan adı ayarına (GitHub Settings → Pages → Custom domain) ve `public/CNAME` dosyasına sormadan dokunma.
- Push ve yayınlama sadece kullanıcı isteyince yapılır.

## Rapor biçimi

Her adım bittiğinde tam olarak bu başlıklarla yaz:

```
## Bu adımda ne yaptık
- ...

## Ne değişti
- Sitede: ...

## Kontrol
- Testler: (çalıştırılan komut ve sonucu)
- Tarayıcıda: (ne denendi, ne görüldü)

## Sırada ne var
- ...
```

Rapor kod bilmeyen birinin de anlayacağı şekilde yazılır:
- Dosya ve fonksiyon adını değil, ziyaretçinin göreceği sonucu yaz.
- Kısa ve düz cümleler kur. Teknik terim gerekiyorsa ilk geçtiği yerde parantez içinde açıkla.
- Yapılamayan, atlanan ya da denenemeyen her şeyi açıkça yaz.

Örnek:
- Kötü: "`nav.js` içinde `renderTopics` refactor edildi, `aria-current` eklendi."
- İyi: "Sitede: Üst menüde bulunduğun konu artık sarı görünüyor. Telefonda menü yana kaydırılabiliyor."

## Diğer dosyalar

- `docs/tasarim.md`: ne yapıyoruz, ne yapmıyoruz. Kapsam tartışmasında buna bak.
- `docs/plan.md`: nerede kaldık, sırada ne var. Her işin başında oku.
- `docs/kurallar.md`: kod ve içerik yazım kuralları.
- `docs/tuzaklar.md`: daha önce düşülen hatalar.
