(() => {
  const bh = document.querySelector('.bh'), bm = document.querySelector('.bm'), nv = document.querySelector('.bnav'), f = document.querySelector('.bsv figure img'), rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ly = 0;
  const at = s => [...document.querySelectorAll(s)].some(n => { const r = n.getBoundingClientRect(); return r.top <= 44 && r.bottom > 44; });
  const tone = () => { const y = scrollY; if (Math.abs(y - ly) > 6) { bh.classList.toggle('hid', y > ly && y > 200 && nv.hidden); ly = y; } bh.classList.toggle('inv', nv.hidden && at('.bf')); bh.classList.toggle('amb', !nv.hidden || at('.nbs,.sec.peach')); if (f && !rm) { const r = f.parentNode.getBoundingClientRect(); f.style.setProperty('--y', -20 + 20 * Math.min(1, Math.max(0, r.bottom / (innerHeight + r.height))) + '%'); } };
  const menu = o => { bm.setAttribute('aria-expanded', o); bm.querySelector('span').textContent = o ? 'Close' : 'Menu'; nv.hidden = !o; document.documentElement.style.overflow = o ? 'hidden' : ''; tone(); };
  bm.onclick = () => menu(nv.hidden); nv.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !nv.hidden) { menu(false); bm.focus(); } });
  addEventListener('scroll', tone, { passive: true }); tone();
})();
