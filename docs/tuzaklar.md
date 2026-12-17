# Tuzaklar

Bu projede düşülen ya da düşülmesi kolay hatalar. Amaç aynı hataya ikinci kez zaman harcamamak.

Ne zaman eklenir: bir sorun iki ya da daha fazla denemede çözüldüyse, kullanıcı bir yaklaşımı düzelttiyse, ya da bir araç veya ortam beklenmedik davrandıysa.

Her madde tek satırdır: `- **Belirti** → ne yapılmalı`. Bu projede karşılaşılanların sonuna tarih eklenir: `(YYYY-AA-GG)`. Geçerliliğini yitiren madde silinir. Dosya 30 satırı geçerse benzer maddeler birleştirilir.

## Düz HTML ve GitHub Pages için bilinenler

- **Dosyayı çift tıklayınca menü ya da stil gelmiyor** → `file://` ile açma, `python -m http.server 8000 -d public` ile yerel sunucuda aç
- **Alt klasördeki sayfada (`debian/`) stil ya da menü yok** → yol köke göre değil, sayfaya göre göreli yazılmalı (`../assets/`)
- **Dosya yerelde var ama sitede 404** → dosya `public/` dışında kalmış, içine taşı
- **Push ettim ama site güncellenmedi** → GitHub'da Actions sekmesine bak, testler kırmızıysa yayın yapılmaz
- **Alan adı açılmıyor** → GitHub Settings → Pages → Custom domain ayarına bak (Actions ile yayında `CNAME` dosyası dikkate alınmaz)
- **Push ettim ama sitede eski hali görünüyor** → Pages birkaç dakikada yayınlar, tarayıcı önbelleğini atlatmak için Ctrl+F5'e bas
- **Sadece geniş ekranda denendi** → 375, 768 ve 1280 piksel genişlikte bak

## Bu projede karşılaşılanlar

- **Aramada uyarının kutusu görünüyor ama yazısı kayboluyor** → Ortak arama kutunun içindeki paragrafları da gizler. Silme komutuyla birlikte uyarının gerçek metnini `useInnerText: true` ile denetle (2026-12-17).

- **Playwright "Timed out waiting from config.webServer"** → `webServer` içinde `url` değil `port` kullan, kökte `index.html` yokken `/` 404 döner ve sunucu hazır sayılmaz (2026-12-16)
- **Testler Actions'ta sunucuyu açamıyor** → Linux'ta `python` değil `python3` var, config komutu platforma göre seçiyor (2026-12-16)
- **Kaynak "GitHub Actions" yapılınca alan adı "Site not found" veriyor** → Settings → Pages → Custom domain kutusuna `note.atabasch.com` yazıp kaydet, `CNAME` dosyası bu yöntemde okunmaz (2026-12-16)
- **deploy-pages "No artifacts named github-pages were found"** → paketleme (`upload-pages-artifact`) ve yayın (`deploy-pages`) ayrı işlerde olsun, yayın işi `needs: build` ile beklesin (2026-12-16)
- **`npm test` ara sıra bir dosyanın ilk testinde düşüyor (`ERR_CONNECTION_REFUSED` ya da `.site-nav` yok), tekrar çalıştırınca geçiyor** → `python -m http.server` en fazla 5 bekleyen bağlantı kabul ediyor, Windows'ta 6 paralel test bunu aşınca bağlantı reddediliyor. `tests/playwright.config.js` içinde `workers: 2` ile çözüldü, artırma (2026-12-16)
- **Telefonda sayfa aşağı kaydırılamıyor, hep aynı yere geri çekiliyor** → yatay menüde aktif linki göstermek için `scrollIntoView` kullanma, sayfayı da kaydırır. Sadece menünün `scrollLeft` değerini değiştir. Yerleşik tarayıcının telefon görünümünde kod ile kaydırma çalışmıyor, Playwright `mouse.wheel` ile dene (2026-12-17)
- **Git Bash'te node betiğine verilen `/claude/` gibi argüman `C:/Program Files/Git/claude/` oluyor** → Git Bash `/` ile başlayan argümanları Windows yoluna çevirir. Adresi başında `/` olmadan ver ya da betikte ekle (2026-12-17)
