// Konu eklenince buraya da ekle (kurallar.md). yol: köke göre. kategoriler (klasör konular için): [{ ad, sayfalar: [{ ad, yol? }] }]; yol'u olmayan sayfa henüz yazılmadı, tıklanmaz görünür.
const KONULAR = [
  { id: 'docker', ad: 'Docker', yol: 'docker.html' },
  { id: 'git', ad: 'Git ve GitHub', yol: 'git.html' },
  { id: 'debian', ad: 'Debian kurulumları', yol: 'debian/', kategoriler: [
    { ad: 'Web sunucusu', sayfalar: [{ ad: 'Nginx', yol: 'debian/nginx.html' }, { ad: 'Apache', yol: 'debian/apache.html' }] },
    { ad: 'Veritabanı', sayfalar: [{ ad: 'MySQL', yol: 'debian/mysql.html' }, { ad: 'MariaDB', yol: 'debian/mariadb.html' }, { ad: 'PostgreSQL', yol: 'debian/postgresql.html' }, { ad: 'MongoDB', yol: 'debian/mongodb.html' }] },
    { ad: 'Programlama dili', sayfalar: [{ ad: 'PHP', yol: 'debian/php.html' }, { ad: 'Python', yol: 'debian/python.html' }, { ad: 'Node.js', yol: 'debian/nodejs.html' }] },
    { ad: 'Yardımcı paketler', sayfalar: [{ ad: 'Docker', yol: 'debian/docker.html' }, { ad: 'Git', yol: 'debian/git.html' }, { ad: 'RAR', yol: 'debian/rar.html' }] },
  ] },
  { id: 'claude', ad: 'Claude Code', yol: 'claude/' },
  { id: 'dokploy', ad: 'Dokploy', yol: 'dokploy.html' },
  { id: 'cloudflare', ad: 'Cloudflare', yol: 'cloudflare.html' },
];

{
  const kok = new URL('../', document.currentScript.src).href;
  const nav = document.createElement('nav');
  nav.className = 'site-nav';
  nav.setAttribute('aria-label', 'Konular');
  const ekle = (ad, yol, id) => {
    const a = document.createElement('a');
    a.href = kok + yol;
    a.textContent = ad;
    if (id) { a.dataset.id = id; if (id === document.body.dataset.konu) a.setAttribute('aria-current', 'page'); }
    nav.append(a);
    return a;
  };
  ekle('note.atabasch', 'index.html').className = 'site-home';
  for (const k of KONULAR) ekle(k.ad, k.yol, k.id);

  const GUNES = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const AY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const koyuMu = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
  const dugme = document.createElement('button');
  dugme.type = 'button';
  dugme.className = 'tema-dugme';
  const guncelle = () => { const k = koyuMu(); dugme.setAttribute('aria-label', k ? 'Açık temaya geç' : 'Koyu temaya geç'); dugme.innerHTML = k ? GUNES : AY; };
  dugme.addEventListener('click', () => {
    const yeni = koyuMu() ? 'light' : 'dark';
    document.documentElement.dataset.theme = yeni;
    try { localStorage.setItem('tema', yeni); } catch (e) {}
    guncelle();
  });
  guncelle();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', guncelle); // sistem teması sayfa açıkken değişirse ikon doğru kalsın
  nav.append(dugme);
  document.body.prepend(nav);

  const konu = KONULAR.find(k => k.id === document.body.dataset.konu);
  const kat = document.querySelector('.wrap > nav.kat');
  if (konu?.kategoriler && kat) {
    const duz = u => new URL(u, kok).pathname.replace(/index\.html$/, '');
    const simdi = duz(location.href);
    const link = (ad, yol) => {
      if (!yol) { const s = document.createElement('span'); s.textContent = ad; return s; }
      const a = document.createElement('a');
      a.href = kok + yol;
      a.textContent = ad;
      if (duz(a.href) === simdi) a.setAttribute('aria-current', 'page');
      return a;
    };
    kat.append(link('Genel bakış', konu.yol));
    for (const k of konu.kategoriler) {
      const p = document.createElement('p');
      p.className = 'kat-ad';
      p.textContent = k.ad;
      kat.append(p, ...k.sayfalar.map(s => link(s.ad, s.yol)));
    }
  }
}
