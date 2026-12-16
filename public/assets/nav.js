// Konu eklenince buraya da ekle (kurallar.md). yol: köke göre. kategoriler (klasör konular için): [{ ad, sayfalar: [{ ad, yol }] }]
const KONULAR = [
  { id: 'docker', ad: 'Docker', yol: 'docker.html' },
  { id: 'git', ad: 'Git ve GitHub', yol: 'git.html' },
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
  document.body.prepend(nav);
}
