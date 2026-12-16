# Tuzaklar

Bu projede düşülen ya da düşülmesi kolay hatalar. Amaç aynı hataya ikinci kez zaman harcamamak.

Ne zaman eklenir: bir sorun iki ya da daha fazla denemede çözüldüyse, kullanıcı bir yaklaşımı düzelttiyse, ya da bir araç veya ortam beklenmedik davrandıysa.

Her madde tek satırdır: `- **Belirti** → ne yapılmalı`. Bu projede karşılaşılanların sonuna tarih eklenir: `(YYYY-AA-GG)`. Geçerliliğini yitiren madde silinir. Dosya 30 satırı geçerse benzer maddeler birleştirilir.

## Düz HTML ve GitHub Pages için bilinenler

- **Dosyayı çift tıklayınca menü ya da stil gelmiyor** → `file://` ile açma, `python -m http.server 8000` ile yerel sunucuda aç
- **Alt klasördeki sayfada (`debian/`) stil ya da menü yok** → yol köke göre değil, sayfaya göre göreli yazılmalı (`../assets/`)
- **`docs/` ya da `.md` dosyaları sitede sayfa olarak görünüyor** → GitHub Pages Jekyll çalıştırır, bu dosyaları `_config.yml` içindeki `exclude` listesine ekle
- **Alan adı açılmıyor** → `CNAME` dosyası silinmiş ya da değişmiş, geri getir
- **Push ettim ama sitede eski hali görünüyor** → Pages birkaç dakikada yayınlar, tarayıcı önbelleğini atlatmak için Ctrl+F5'e bas
- **Sadece geniş ekranda denendi** → 375, 768 ve 1280 piksel genişlikte bak

## Bu projede karşılaşılanlar

Henüz yok.
