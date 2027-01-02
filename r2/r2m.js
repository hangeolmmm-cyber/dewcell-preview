// DewCell 입장 효과(차분한 버전): 제목은 줄 단위로 올라오고, 사진은 둥근 창이 부드럽게 열리고, 카드는 차례로 떠오름
// site.js 보다 먼저 실행해 .rv/.hl 을 넘겨받음. 첫 화면(.hs)과 이슬 장면(.dws)은 제외
(function () {
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s, r = document) => [...r.querySelectorAll(s)], Q = [], E = 'power3.out';
  const mine = e => !e.closest('.hs,.dws,.sv');
  const R = $('.rv').filter(mine), T = [...new Set([...$('.hl').filter(mine), ...R.filter(e => e.matches('.h2'))])];
  R.forEach(e => e.classList.replace('rv', 'rx'));
  T.forEach(h => { h.classList.remove('hl'); h.classList.add('hx'); h.innerHTML = h.innerHTML.split(/<br[^>]*>/i).map(p => `<span class="ln"><span>${p.trim()}</span></span>`).join(''); });
  const line = () => gsap.timeline({ paused: true });
  const add = (el, tl) => { tl.pause(0); Q.push({ el, tl }); };
  const rise = (tl, els, at = 0, st = .1, y = 32) => {
    const L = gsap.utils.toArray(els); L.forEach(e => e.classList.add('mnow'));
    tl.fromTo(L, { y, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: E, stagger: st, clearProps: 'transform,opacity' }, at).add(() => L.forEach(e => e.classList.remove('mnow')));
  };
  const title = (tl, h, at) => tl.fromTo($('.ln>span', h), { yPercent: 105 }, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: .1, clearProps: 'transform' }, at);
  // 사진: 둥근 창이 가장자리까지 열림
  const open = (tl, el, at, im) => {
    tl.fromTo(el, { opacity: 0, clipPath: 'inset(7% 7% 7% 7% round 90px)' }, { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.3, ease: E, clearProps: 'opacity,clipPath' }, at);
    if (im) tl.fromTo(im, { scale: 1.08 }, { scale: 1, duration: 1.6, ease: E, clearProps: 'transform' }, at);
  };
  const G = new Map(); [...new Set([...R, ...T])].forEach(e => { const k = e.parentElement; G.has(k) || G.set(k, []); G.get(k).push(e); });
  G.forEach((els, box) => {
    els.sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
    // 카드 묶음: 같은 줄끼리 차례로
    if (box.matches('.ps3,.pgrid,.ncards,.lgrid')) {
      const rows = new Map(); els.forEach(e => { const y = e.offsetTop; rows.has(y) || rows.set(y, []); rows.get(y).push(e); });
      rows.forEach(r => { const t = line(); if (box.matches('.lgrid')) r.forEach((li, i) => { open(t, li.querySelector('.lpic'), i * .09, li.querySelector('img')); rise(t, $('.role,.nm', li), i * .09 + .25, .06, 18); }); else rise(t, r, 0, .12, 44); add(r[0], t); });
      return;
    }
    const tl = line(); let at = box.matches('.head') && !els.some(e => e.matches('.kick')) ? .3 : 0, top = null;
    els.forEach(e => {
      const t = line();
      if (e.matches('.hx')) { title(tl, e, at); at += .18; }
      else if (e.matches('figure')) { open(t, e, 0, e.querySelector('img')); return add(e, t); }
      else if (e.matches('.sth')) { rise(t, [e.querySelector('i'), ...$('h2,p', e)]); return add(e, t); }
      else if (e.matches('.yr')) { rise(t, [e.querySelector('.y'), ...$('li', e)], 0, .06, 22); return add(e, t); }
      else if (e.matches('.pcar')) { rise(t, e, 0, 0, 44); return add(e, t); }
      else if (e.matches('.grp')) {
        rise(t, e.querySelector('.cat')); add(e, t);
        return $('.row', e).forEach(w => { const q = line(); rise(q, w, 0, 0, 24); q.fromTo($('.bar2 i', w), { clipPath: 'inset(-22px 100% -22px 0)' }, { clipPath: 'inset(-22px 0% -22px 0)', duration: 1.3, ease: 'power2.inOut', clearProps: 'clipPath' }, .15); add(w, q); });
      } else if (e.matches('.stp .wrap>div')) {
        return $('.sd3,.sdl,.sdr>div', e).forEach(r => {
          const F = $('figure', r), q = line(), row = F.length < 2 || Math.abs(F[0].getBoundingClientRect().top - F[1].getBoundingClientRect().top) < 20;
          rise(q, $('.tx', r), .1); if (row) F.forEach((f, i) => open(q, f, i * .1, f.querySelector('img'))); else F.forEach(f => { const z = line(); open(z, f, 0, f.querySelector('img')); add(f, z); });
          add(r, q);
        });
      } else { rise(tl, e, at, 0, e.matches('.kick') ? 16 : 28); at += .1; }
      top = top || e;
    });
    if (top) add(top, tl);
  });
  // 메인 플랫폼 영상
  const fm = document.querySelector('.fst .fmd');
  if (fm) { const t = line(), s = fm.querySelector('.fsm'); open(t, fm.querySelector('.fbig'), 0); t.fromTo(s, { scale: .85, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: E, clearProps: 'transform,opacity' }, .45); rise(t, $('.fst .fsl'), .45); add(fm, t); }
  const wb = document.querySelector('.why2 .wbg');
  if (wb) { const t = line(); t.fromTo(wb, { opacity: 0 }, { opacity: 1, duration: 1.3, ease: 'power1.out', clearProps: 'opacity' }, 0); add(wb, t); }

  let tick = 0;
  const check = () => {
    tick = 0; const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    for (let i = Q.length; i--;) if (Q[i].el.getBoundingClientRect().top < innerHeight * (end ? 1 : .86)) { Q[i].tl.play(); Q.splice(i, 1); }
    if (!Q.length) { removeEventListener('scroll', req); removeEventListener('resize', req); }
  };
  const req = () => { if (!tick) tick = requestAnimationFrame(check); };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); addEventListener('load', req); req();
  addEventListener('beforeprint', () => Q.splice(0).forEach(q => q.tl.progress(1)));
})();
