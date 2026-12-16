{const f=()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}};f();new MutationObserver(f).observe(document,{childList:true,subtree:true})}
{
  const q = document.getElementById('q'), msg = document.getElementById('msg');
  const mk = () => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cp'; b.textContent = 'Kopyala'; return b; };
  for (const r of document.querySelectorAll('.r')) { const b = mk(); b.setAttribute('aria-label', 'Kopyala: ' + (r.querySelector('code')?.textContent || '')); r.append(b); }
  for (const k of document.querySelectorAll('.blk .bh')) k.append(mk());

  const copy = async t => {
    try { await navigator.clipboard.writeText(t); return true; }
    catch { // file:// açılışında clipboard API engellenirse eski yol
      const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); return ok;
    }
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest('.cp'); if (!b) return;
    const src = b.closest('.r') ? b.closest('.r').querySelector('code') : b.closest('.blk')?.querySelector('pre');
    if (!src) return;
    b.textContent = await copy(src.textContent) ? 'Kopyalandı' : 'Kopyalanamadı';
    setTimeout(() => b.textContent = 'Kopyala', 1500);
  });

  const items = [...document.querySelectorAll('main :is(.r,.blk,.it)')];
  const low = s => s.toLocaleLowerCase('tr');
  const run = () => {
    const v = low(q.value.trim());
    document.body.classList.toggle('searching', !!v);
    let n = 0;
    for (const it of items) { const m = !v || low(it.textContent).includes(v); it.hidden = !m; if (m) n++; }
    msg.textContent = v ? (n ? n + ' sonuç' : 'Sonuç yok') : '';
    const w = document.querySelector('.wrap'); if (v && w) scrollTo({top: w.offsetTop - 60});
  };
  if (q && msg) {
    q.addEventListener('input', run);
    q.addEventListener('keydown', e => { if (e.key === 'Escape') { q.value = ''; run(); } });
    document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); } });
  }

  const links = new Map([...document.querySelectorAll('.wrap > nav a[href^="#"]')].map(a => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) {
      for (const a of links.values()) a.removeAttribute('aria-current');
      const a = links.get(e.target.id); if (a) { a.setAttribute('aria-current', 'true'); if (innerWidth <= 900) a.scrollIntoView({block: 'nearest', inline: 'nearest'}); }
    }
  }, {rootMargin: '-30% 0px -60% 0px'});
  for (const s of document.querySelectorAll('main section')) spy.observe(s);
}
