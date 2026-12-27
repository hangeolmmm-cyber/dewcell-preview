(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cl = v => Math.min(1, Math.max(0, v)), ez = v => v * v * (3 - 2 * v);
  let ln = null;
  if (!rm && window.Lenis) { ln = new Lenis({ lerp: .1, anchors: true, prevent: n => !!(n.closest && n.closest('.bnav')) }); const f = t => { ln.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }

  // 전체 메뉴
  const bh = $('.bh'), bm = $('.bm'), nv = $('.bnav');
  const menu = o => { bm.setAttribute('aria-expanded', o); $('span', bm).textContent = o ? 'Close' : 'Menu'; nv.hidden = !o; document.documentElement.style.overflow = o ? 'hidden' : ''; if (ln) o ? ln.stop() : ln.start(); tone(); };
  bm.onclick = () => menu(nv.hidden); $$('a', nv).forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !nv.hidden) { menu(false); bm.focus(); } });
  let opFull = false;
  const D = $$('[data-dark]');
  const M = $$('.pl'); let ly = 0;
  const tone = () => { const y = 44, sy = scrollY; if (Math.abs(sy - ly) > 6) { bh.classList.toggle('hid', sy > ly && sy > innerHeight * .9 && nv.hidden); ly = sy; } bh.classList.toggle('amb', !nv.hidden || M.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; })); bh.classList.toggle('inv', nv.hidden && (opFull || D.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; }))); };

  // 겹쳐 이어지는 영상: 보일 때만 재생
  $$('.xf').forEach(b => {
    const V = $$('video', b); let act = 0;
    V.forEach((v, i) => v.addEventListener('timeupdate', () => { if (i !== act || !v.duration || v.duration - v.currentTime > 1.05) return; act = 1 - i; const n = V[act]; n.currentTime = 0; n.play().catch(() => {}); n.classList.add('on'); v.classList.remove('on'); }));
    if (!rm) new IntersectionObserver(e => V.forEach((v, i) => { if (!e[0].isIntersecting) v.pause(); else if (i === act) v.play().catch(() => {}); }), { rootMargin: '10%' }).observe(b.closest('figure,.dvw'));
  });
  const cv = $('.cl video'); if (cv && !rm) new IntersectionObserver(e => e[0].isIntersecting ? cv.play().catch(() => {}) : cv.pause(), { rootMargin: '20%' }).observe(cv);

  // 1. 물방울이 떨어져 Dew와 Cell 사이에 맺히고 → 세포 → 화면 전체
  const op = $('.op'); let opDraw = null;
  if (op) {
    const st = $('.stage', op), vw = $('.dvw', op), vd = $('.xf', vw), g = $('.dg', op), sh = $('.dsh', op), G = $$('.gw', op), P = $$('.dgl path', op);
    let W, H, R, off = 0, cy = .5, t0 = 0, loop = 0, seen = true;
    const mix = (a, b, m) => a + (b - a) * m;
    const shape = (m, sx, sy, r, x, y) => {
      const n = r > 2 ? 1 : 4, f = (a, b) => (x + a * sx * r).toFixed(n) + ' ' + (y + b * sy * r).toFixed(n), k = .5523, tp = mix(-1, -2.035, m), ax = mix(k, .16, m), ay = mix(-1, -1.5, m), bx = mix(1, .985, m), by = mix(-k, -.69, m);
      return `M${f(0, tp)}C${f(ax, ay)} ${f(bx, by)} ${f(1, 0)}C${f(1, k)} ${f(k, 1)} ${f(0, 1)}C${f(-k, 1)} ${f(-1, k)} ${f(-1, 0)}C${f(-bx, by)} ${f(-ax, ay)} ${f(0, tp)}Z`;
    };
    const draw = now => {
      const top = op.getBoundingClientRect().top, p = cl(-top / (op.offsetHeight - H)), s = t0 ? (now - t0) / 1000 : 0;
      const fall = cl((s - .25) / .62), land = Math.max(0, s - .87), bounce = land > 0 ? Math.exp(-land * 3.4) * Math.sin(land * 15) * .2 : 0;
      const m = 1 - ez(cl((p - .05) / .2)), e = cl((p - .27) / .33), big = e * e * (2.2 - 1.2 * e), calm = 1 - cl(e * 3);
      const r = mix(R, Math.hypot(W, H) / 2 * 1.04, big);
      const wob = Math.sin(now / 620) * .014 * calm + bounce + Math.sin((p - .05) * 60) * .05 * calm * cl((p - .05) / .06) * (1 - cl((p - .19) / .1));
      const sx = 1 + wob, sy = 1 - wob, x = W / 2 + off * (1 - big), y = H * mix(cy, .5, big) + 1.035 * m * r / 2 - (1 - fall * fall) * H * 1.1, hi = (1 + 1.035 * m) * sy * r;
      vw.style.clipPath = e >= 1 ? 'none' : `path("${shape(m, sx, sy, r, x, y)}")`;
      const z = Math.min(1, 1.3 * Math.max((hi + sy * r) / H, 2 * sx * r / W)); vd.style.transform = z >= 1 ? 'none' : `translate(${x - W / 2}px,${y - H / 2 - 1.035 * m * r / 2}px) scale(${z})`;
      const u = shape(m, sx, sy, 1, 0, 0); P.forEach(q => q.setAttribute('d', u));
      g.setAttribute('transform', `translate(${x} ${y}) scale(${r})`); g.style.opacity = 1 - ez(cl(e / .75));
      sh.style.transform = `translate(${x}px,${H * cy + 1.035 * m * r / 2 + r * 1.34}px) scale(${r * 1.05},${r * .16})`; sh.style.opacity = fall * fall * (1 - cl(e * 4));
      const inn = i => 1 - Math.pow(1 - cl((s - .75 - i * .1) / .9), 4), push = (r - R) * 1.02, mb = W <= 820;
      G.forEach((n, i) => { const d = i ? 1 : -1; n.style.transform = mb ? `translate(${d * push}px,-50%)` : `translate(${off + d * push + (1 - inn(i)) * -d * W * .08}px,-54%)`; n.style.opacity = rm ? 1 : inn(i); });
      const t = ez(cl((p - .62) / .14)); op.style.setProperty('--t', t); op.style.setProperty('--o', cl(p / .14)); opFull = e > .93 && top + op.offsetHeight > 44;
    };
    const run = t => { if (!t0) t0 = t; draw(t); loop = seen ? requestAnimationFrame(run) : 0; };
    const size = () => { op.classList.toggle('mo', !rm && innerHeight >= 480); W = st.clientWidth; H = st.clientHeight; const mb = W <= 820; R = mb ? Math.min(W * .19, H * .115) : Math.min(W * .098, H * .21); cy = mb ? .43 : .48; off = mb ? 0 : (G[0].offsetWidth - G[1].offsetWidth) / 2; };
    size(); addEventListener('resize', size);
    if (document.fonts) document.fonts.ready.then(size);
    if (op.classList.contains('mo')) { if (scrollY > 80) t0 = -1e5; requestAnimationFrame(run); new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && !loop) loop = requestAnimationFrame(run); if (!seen) { opFull = false; tone(); } }).observe(op); }
  }

  // 2~6. 스크롤 연출
  const say = $('.stm'), sw = $$('.say span'), hz = $('.hz'), tk = $('.trk'), pr = $('.prg b'), ce = $('.cl'); let far = 0;
  const size2 = () => {
    if (hz) { const on = !rm && innerWidth > 1024 && innerHeight >= 560; hz.classList.toggle('mo', on); hz.style.height = ''; if (on) { far = tk.scrollWidth - innerWidth; hz.style.height = far + innerHeight + 'px'; } else tk.style.transform = ''; }
    if (ce) ce.classList.toggle('mo', !rm);
    if (ln) ln.resize();
  };
  let tick = 0;
  const draw2 = () => {
    tick = 0; const H = innerHeight;
    if (say && !rm) { const r = $('.say').getBoundingClientRect(), q = cl((H * .82 - r.top) / (r.height + H * .3)) * (sw.length + 3); sw.forEach((n, i) => n.style.setProperty('--a', .13 + .87 * cl((q - i) / 3))); }
    if (hz && hz.classList.contains('mo')) { const q = cl(-hz.getBoundingClientRect().top / far); tk.style.transform = `translate3d(${-q * far}px,0,0)`; pr.style.setProperty('--q', q); }
    if (ce && !rm) { const r = ce.getBoundingClientRect(); ce.style.setProperty('--v', ez(cl((H - r.top) / (H * 1.7)))); }
    tone();
  };
  const req = () => { if (!tick) tick = requestAnimationFrame(draw2); };
  size2(); draw2(); addEventListener('scroll', req, { passive: true }); addEventListener('resize', () => { size2(); req(); }); addEventListener('load', () => { size2(); req(); }); if (document.fonts) document.fonts.ready.then(() => { size2(); req(); });

  // 4. 파이프라인: 마우스를 따라오는 사진
  const fl = $('.flt');
  if (fl && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const I = $$('img', fl); let x = 0, y = 0, tx = 0, ty = 0, on = false, id = 0;
    const mv = () => { x += (tx - x) * .14; y += (ty - y) * .14; fl.style.transform = `translate(${x}px,${y}px)`; id = on || Math.abs(tx - x) > .5 ? requestAnimationFrame(mv) : 0; };
    $$('.pl li a').forEach(a => { a.addEventListener('pointerenter', e => { if (!on) { x = e.clientX + innerWidth * .15; y = e.clientY; } on = true; fl.classList.add('on'); I.forEach((n, k) => n.classList.toggle('on', k === +a.dataset.k)); if (!id) id = requestAnimationFrame(mv); }); });
    $('.pl ul').addEventListener('pointermove', e => { tx = Math.min(innerWidth * .87, e.clientX + innerWidth * .15); ty = e.clientY; });
    const off = () => { on = false; fl.classList.remove('on'); }; $('.pl ul').addEventListener('pointerleave', off); addEventListener('scroll', () => { if (on && !$('.pl ul:hover')) off(); }, { passive: true });
  }
})();
