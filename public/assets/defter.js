for (const liste of document.querySelectorAll('.sekmeler')) {
  const paneller = [...liste.parentElement.querySelectorAll(':scope > div:has([data-sekme])')];
  liste.setAttribute('role', 'tablist');
  liste.setAttribute('aria-label', liste.dataset.ad);
  const sekmeler = paneller.map((panel, i) => {
    const dugme = document.createElement('button');
    dugme.type = 'button';
    dugme.id = 'sekme-' + panel.id;
    dugme.textContent = panel.querySelector('[data-sekme]').dataset.sekme;
    dugme.setAttribute('role', 'tab');
    dugme.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', dugme.id);
    panel.tabIndex = 0;
    dugme.addEventListener('click', () => sec(i));
    dugme.addEventListener('keydown', event => {
      const n = paneller.length;
      const hedef = { ArrowRight: (i+1)%n, ArrowLeft: (i+n-1)%n, Home: 0, End: n-1 }[event.key];
      if (hedef === undefined) return;
      event.preventDefault();
      sec(hedef);
      sekmeler[hedef].focus();
    });
    liste.append(dugme);
    return dugme;
  });
  function sec(sira) {
    sekmeler.forEach((dugme, i) => {
      dugme.setAttribute('aria-selected', String(i === sira));
      dugme.tabIndex = i === sira ? 0 : -1;
      // Arama sırasında diğer panellerdeki eşleşmeler de görünür.
      paneller[i].toggleAttribute('data-kapali', i !== sira);
    });
  }
  sec(0);
  liste.hidden = false;

  // Ortak betik kopyalama düğmelerini ekledikten sonra her dosyayı paneliyle eşleştir.
  paneller.forEach((panel, i) => {
    for (const baslik of panel.querySelectorAll('.bh')) {
      const dil = sekmeler[i].textContent;
      const dosya = baslik.querySelector('span').textContent;
      baslik.querySelector('.cp').setAttribute('aria-label', 'Kopyala: ' + dil + ' · ' + dosya);
      // Arama tüm kutuyu okur. Panoya sadece pre içindeki kod gider.
      const etiket = document.createElement('span');
      etiket.hidden = true;
      etiket.textContent = ' ' + dil + ' ';
      baslik.append(etiket);
    }
  });
}

// Bir bölüme geçerken arama yüzünden gizlenmiş içeriği geri getir.
document.addEventListener('click', event => {
  const arama = document.getElementById('q');
  if (arama.value && event.target.closest('a[href^="#"]')) {
    arama.value = '';
    arama.dispatchEvent(new Event('input'));
  }
});
