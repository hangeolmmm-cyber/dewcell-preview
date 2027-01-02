// DewCell 입장 효과: 이슬이 떨어져 글이 열리고, 사진은 물방울이 퍼지며 드러나고, 카드는 세포가 분열하듯 갈라짐
// site.js 보다 먼저 실행해 .rv/.hl 을 넘겨받음. 첫 화면(.hs)과 이슬 장면(.dws)은 제외
(function () {
  if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s, r = document) => [...r.querySelectorAll(s)], Q = [], PC = innerWidth > 767;
  const mine = e => !e.closest('.hs,.dws,.sv');
  const R = $('.rv').filter(mine), T = [...new Set([...$('.hl').filter(mine), ...R.filter(e => e.matches('.h2'))])];
  R.forEach(e => e.classList.replace('rv', 'rx'));
  T.forEach(h => { h.classList.remove('hl'); h.classList.add('hx'); h.innerHTML = h.innerHTML.split(/<br[^>]*>/i).map(p => `<span class="ln"><span>${p.trim()}</span></span>`).join(''); });
  const add = (el, tl) => { tl.pause(0); Q.push({ el, tl }); };
  const line = () => gsap.timeline({ paused: true });
  const clean = 'transform,opacity,filter,willChange';

  // 이슬 한 방울: 글자 위로 떨어져 잔물결
  const drip = (tl, host, x, y, h, at) => {
    const d = document.createElement('i'), w = document.createElement('i');
    d.className = 'mdrop'; w.className = 'mrip'; d.ariaHidden = w.ariaHidden = 'true';
    d.style.cssText = w.style.cssText = `left:${x}px;top:${y}px`; host.append(d, w);
    tl.fromTo(d, { y: -h, scale: .3, opacity: 0 }, { scale: 1, opacity: 1, duration: .22, ease: 'power2.out' }, at)
      .to(d, { y: 0, duration: .36, ease: 'power2.in' }, at + .16)
      .to(d, { scaleX: 2.4, scaleY: .15, opacity: 0, duration: .18, ease: 'power2.out' }, at + .52)
      .fromTo(w, { scale: .15, opacity: 0 }, { scale: 1, opacity: 0, duration: .95, ease: 'power2.out', keyframes: { opacity: [0, .9, 0] } }, at + .5)
      .add(() => { d.remove(); w.remove(); });
  };
  // 물방울 모양 클립: k 가 클수록 꼭지가 뾰족, 0 이면 원
  const shape = (x, y, r, k) => { let s = ''; for (let i = 0; i < 56; i++) { const t = i / 56 * Math.PI * 2, c = Math.cos(t); s += (i ? ',' : '') + (x + r * Math.sin(t) * Math.sin(t / 2) ** k).toFixed(1) + 'px ' + (y - r * c * (c > 0 ? 1 + k * .3 : 1)).toFixed(1) + 'px'; } return `polygon(${s})`; };
  const bloom = (tl, el, at, im) => {
    const o = { a: 0, b: 0 }, put = () => {
      const w = el.offsetWidth, h = el.offsetHeight, r0 = Math.min(w, h) * .13, r1 = Math.hypot(w, h) * .53;
      el.style.clipPath = shape(w / 2, h * (.14 + .36 * o.a), r0 * Math.min(1, o.a * 3 + .15) + (r1 - r0) * o.b, 1.3 * (1 - Math.min(1, o.b * 2.2)));
    };
    el.style.clipPath = 'circle(0px)';
    tl.to(o, { a: 1, duration: .44, ease: 'power2.in', onUpdate: put }, at).to(o, { b: 1, duration: 1, ease: 'power3.inOut', onUpdate: put }, at + .36).add(() => { el.style.clipPath = ''; }, at + 1.37);
    if (im) tl.fromTo(im, { scale: 1.3 }, { scale: 1, duration: 1.5, ease: 'power3.out', clearProps: 'transform' }, at + .3);
  };
  const rise = (tl, els, at, st = .09) => tl.fromTo(els, { y: 44, opacity: 0, filter: 'blur(7px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'power3.out', stagger: st, clearProps: clean }, at);
  const title = (tl, h, at) => tl.fromTo($('.ln>span', h), { yPercent: 112, opacity: 0, filter: 'blur(9px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, ease: 'power4.out', stagger: .13, clearProps: clean }, at);
  // 세포 분열: 가운데 한 덩어리 → 제자리로 갈라짐
  const split = (box, els, sh) => {
    const mid = b => b.left + b.width / 2, one = els.length < 2 || Math.abs(els[0].getBoundingClientRect().top - els[1].getBoundingClientRect().top) > 20;
    const go = (L, el) => {
      const c = mid(box.getBoundingClientRect()), tl = line(), X = L.map(e => one ? 0 : (c - mid(e.getBoundingClientRect())) * .9), S = L.map(sh), W = L.flatMap(e => $('.c,.ptx3,:scope>:not(.nth):not(figure):not(a)', e));
      box.classList.add('mcell'); L.forEach(e => e.classList.add('mnow'));
      tl.fromTo(L, { opacity: 0 }, { opacity: 1, duration: .25, ease: 'none' }, 0)
        .fromTo(L, { x: i => X[i], y: one ? 50 : 0, scale: one ? .7 : .5 }, { x: 0, y: 0, scale: 1, duration: one ? 1 : 1.25, ease: one ? 'power3.out' : 'power3.inOut' }, one ? 0 : .12)
        .fromTo(S, { borderRadius: '50%' }, { borderRadius: (i, e) => getComputedStyle(e).getPropertyValue('--br') || '24px', duration: one ? .9 : 1.2, ease: 'power2.inOut' }, one ? .05 : .25)
        .fromTo(W, { opacity: 0 }, { opacity: 1, duration: .6, ease: 'power1.out', clearProps: 'opacity' }, one ? .45 : .95)
        .add(() => { gsap.set(L, { clearProps: 'transform,opacity' }); gsap.set(S, { clearProps: 'borderRadius' }); L.forEach(e => e.classList.remove('mnow')); box.classList.remove('mcell'); });
      add(el, tl);
    };
    one ? els.forEach(e => go([e], e)) : go(els, box);
  };

  const G = new Map(); [...new Set([...R, ...T])].forEach(e => { const k = e.parentElement; G.has(k) || G.set(k, []); G.get(k).push(e); });
  G.forEach((els, box) => {
    els.sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
    if (box.matches('.ps3')) return split(box, els, e => e.querySelector('a'));
    if (box.matches('.pgrid,.ncards')) return split(box, els, e => e);
    if (box.matches('.lgrid')) return els.forEach((li, i) => { const tl = line(), at = innerWidth > 1100 ? i * .1 : (i % 2) * .1; bloom(tl, li.querySelector('.lpic'), at, li.querySelector('img')); rise(tl, $('.role,.nm', li), at + .75); add(li, tl); });
    const tl = line(); let at = box.matches('.head') && !els.some(e => e.matches('.kick')) ? .7 : 0;
    els.forEach(e => {
      if (e.matches('.kick')) {
        const g = document.createRange(); g.selectNodeContents(e); const a = g.getBoundingClientRect(), b = e.getBoundingClientRect();
        const s = document.createElement('span'); s.className = 'mk'; s.append(...e.childNodes); e.append(s); e.classList.add('mkk');
        drip(tl, e, a.left - b.left + 7, b.height / 2, 64, 0);
        tl.fromTo(s, { clipPath: 'inset(-4px 100% -4px 0)', x: -6 }, { clipPath: 'inset(-4px 0% -4px 0)', x: 0, duration: .7, ease: 'power3.out', clearProps: 'all' }, .55); at = .5;
      } else if (e.matches('.hx')) { title(tl, e, at); at += .35; }
      else if (e.matches('.pcar')) {
        const t = line(); e.classList.add('mgather'); gsap.set(e, { opacity: 0 });
        t.to(e, { opacity: 1, duration: .5, ease: 'none' }, .1).add(() => { e.classList.add('mopen'); e.classList.remove('mgather'); }, .45).add(() => e.classList.remove('mopen'), 1.9).set(e, { clearProps: 'opacity' }); add(e, t); return;
      } else if (e.matches('figure')) { const t = line(); bloom(t, e, 0, e.querySelector('img')); add(e, t); return; }
      else if (e.matches('.sth')) {
        const t = line(); t.fromTo(e.querySelector('i'), { y: -70, opacity: 0, scaleY: 1.25, transformOrigin: '50% 100%' }, { y: 0, opacity: 1, duration: .5, ease: 'power2.in' }, 0)
          .to(e.querySelector('i'), { keyframes: [{ scaleY: .78, scaleX: 1.1, duration: .1 }, { scaleY: 1.06, scaleX: .97, duration: .16 }, { scaleY: 1, scaleX: 1, duration: .2 }], clearProps: clean }, .5);
        rise(t, $('h2,p', e), .5, .12); add(e, t); return;
      } else if (e.matches('.yr')) {
        const t = line(), y = e.querySelector('.y'), d = PC && e.matches('.l') ? -1 : 1;
        t.fromTo(y, { y: -46, opacity: 0, scale: .6 }, { y: 0, opacity: 1, scale: 1, duration: .8, ease: 'back.out(1.8)', clearProps: clean }, 0)
          .fromTo($('li', e), { x: -48 * d, opacity: 0, filter: 'blur(6px)' }, { x: 0, opacity: 1, filter: 'blur(0px)', duration: .9, ease: 'power3.out', stagger: .08, clearProps: clean }, .3); add(e, t); return;
      } else if (e.matches('.grp')) {
        const c = e.querySelector('.cat'), W = $('.row', e), t0 = line(); rise(t0, c, 0); add(e, t0);
        W.forEach(w => { const t = line(); rise(t, w, .1); t.fromTo($('.bar2 i', w), { clipPath: 'inset(-22px 100% -22px 0)' }, { clipPath: 'inset(-22px 0% -22px 0)', duration: 1.5, ease: 'power3.inOut', clearProps: 'clipPath' }, .35); add(w, t); }); return;
      } else if (e.matches('table.bbs')) {
        gsap.set(e, { opacity: 0 }); const t = line(); t.add(() => { const r = $('tr', e).slice(0, 14); gsap.set(e, { clearProps: 'opacity' }); gsap.fromTo(r, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .75, ease: 'power3.out', stagger: .05, clearProps: clean }); }, .15); add(e, t); return;
      } else if (e.matches('.stp .wrap>div')) {
        $('.sd3,.sdl,.sdr>div', e).forEach(r => { const t = line(), F = $('figure', r); F.forEach((f, i) => { if (PC || F.length < 2) bloom(t, f, i * .14, f.querySelector('img')); }); rise(t, $('.tx', r), F.length && r.matches('.sd3') ? .8 : .15, .14); if (PC || F.length < 2) add(r, t); else { add(r, t); F.forEach(f => { const q = line(); bloom(q, f, 0, f.querySelector('img')); add(f, q); }); } }); return;
      } else { rise(tl, e, at); at += .12; }
    });
    if (tl.getChildren().length) add(els.find(e => e.matches('.kick,.hx')) || els[0], tl);
  });
  // 메인 플랫폼: 영상은 물방울로 열리고 작은 원은 거기서 떨어져 나옴
  const fm = document.querySelector('.fst .fmd');
  if (fm) { const t = line(), s = fm.querySelector('.fsm'); bloom(t, fm.querySelector('.fbig'), 0); t.fromTo(s, { xPercent: -95, yPercent: -75, scale: .2, opacity: 0 }, { opacity: 1, duration: .2, ease: 'none' }, .95).to(s, { xPercent: 0, yPercent: 0, scale: 1, duration: 1.05, ease: 'back.out(1.5)', clearProps: clean }, .95); rise(t, $('.fst .fsl'), .9); add(fm, t); }
  const wb = document.querySelector('.why2 .wbg');
  if (wb) { const t = line(); t.fromTo(wb, { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 1.6, ease: 'power3.out', clearProps: clean }, .1); add(wb, t); }

  let tick = 0;
  const check = () => {
    tick = 0; const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    for (let i = Q.length; i--;) { const b = Q[i].el.getBoundingClientRect(); if (b.top < innerHeight * (end ? 1 : .84)) { Q[i].tl.play(); Q.splice(i, 1); } }
    if (!Q.length) { removeEventListener('scroll', req); removeEventListener('resize', req); }
  };
  const req = () => { if (!tick) tick = requestAnimationFrame(check); };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); addEventListener('load', req); req();
  addEventListener('beforeprint', () => Q.splice(0).forEach(q => q.tl.progress(1)));
})();
