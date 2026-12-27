(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 전체 페이지 스무스 스크롤 (동작 줄이기 설정이면 끔, 터치 기기는 기본 스크롤)
  let ln = null;
  if (!rm && window.Lenis) {
    const locked = () => document.documentElement.style.overflow === 'hidden' || document.body.style.overflow === 'hidden';
    ln = new Lenis({ lerp: .1, wheelMultiplier: 1, anchors: true, prevent: n => locked() || !!(n.closest && n.closest('.modal,.mnav')) });
    if (window.gsap && window.ScrollTrigger) {
      ln.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => ln.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    } else { const raf = t => { ln.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  const goTo = (el, block) => {
    if (!ln) return el.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block });
    ln.resize(); ln.scrollTo(el, { offset: block === 'center' ? -Math.max(0, (innerHeight - el.offsetHeight) / 2) : 0 });
  };

  // 뉴스 목록: 12건씩 + 검색
  const nl = document.querySelector('.nlist');
  if (nl) {
    const all = [...nl.children], pg = document.querySelector('.pager'), inp = document.querySelector('.srch input'), btn = document.querySelector('.srch button');
    const cnt = document.querySelector('.bbs-top b'), none = document.querySelector('.nnone'), N = 12;
    let hit = all, cur = 1;
    const draw = (move) => {
      const last = Math.max(1, Math.ceil(hit.length / N)); cur = Math.min(Math.max(1, cur), last);
      all.forEach(c => { c.hidden = true; });
      hit.slice((cur - 1) * N, cur * N).forEach(c => { c.hidden = false; });
      cnt.textContent = hit.length; none.hidden = hit.length > 0; pg.hidden = last < 2;
      pg.innerHTML = '';
      const add = (t, n, l, off) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', l); b.disabled = !!off; if (n === cur && t === String(n)) { b.className = 'on'; b.setAttribute('aria-current', 'page'); } b.onclick = () => { cur = n; draw(true); }; pg.append(b); };
      add('‹', cur - 1, '이전 페이지', cur === 1); for (let i = 1; i <= last; i++) add(String(i), i, i + '페이지'); add('›', cur + 1, '다음 페이지', cur === last);
      if (window.ScrollTrigger) ScrollTrigger.refresh();
      if (move) goTo(document.querySelector('.bbs-top'), 'start');
    };
    const find = () => { const q = inp.value.trim().toLowerCase(); hit = q ? all.filter(c => c.textContent.toLowerCase().includes(q)) : all; cur = 1; draw(); };
    btn.onclick = e => { e.preventDefault(); find(); };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); find(); } });
    inp.addEventListener('input', () => { if (!inp.value) find(); });
    draw();
  }

  // 뉴스 상세
  const nd = document.getElementById('ndata');
  if (nd) {
    const L = JSON.parse(nd.textContent), id = +new URLSearchParams(location.search).get('n');
    let i = L.findIndex(o => o.k === id); if (i < 0) i = 0;
    const o = L[i], $ = s => document.querySelector('.nview ' + s);
    document.title = o.t + ' | DewCell'; $('.ntit').textContent = o.t; $('.ndate').textContent = o.d;
    o.b.forEach(x => { const p = document.createElement('p'); p.textContent = x; $('.nbody').append(p); });
    if (o.m) { const f = $('.nfig'), g = f.querySelector('img'); g.width = o.w; g.height = o.h; g.alt = o.t; g.src = 'https://static.wixstatic.com/media/' + o.m; g.style.maxWidth = Math.min(o.w * 1.3, 960) + 'px'; f.hidden = false; }
    if (o.u) $('.nsrc a').href = o.u; else $('.nsrc').hidden = true;
    [['.pv', L[i - 1]], ['.nx', L[i + 1]]].forEach(([s, x]) => { const a = $(s); if (!x) { a.style.visibility = 'hidden'; return; } a.href = 'news-view.html?n=' + x.k; a.querySelector('b').textContent = x.t; });
  }

  // 메인 헤더: 맨 위에서는 투명, 내려가면 배경색
  const hd = document.querySelector('.home .hd');
  if (hd) {
    const hb = hd.querySelector('.hbg');
    const set = () => hd.classList.toggle('top', scrollY < 24 && !(hb && hb.getAttribute('aria-expanded') === 'true'));
    addEventListener('scroll', set, { passive: true });
    if (hb) new MutationObserver(set).observe(hb, { attributes: true, attributeFilter: ['aria-expanded'] });
    set();
  }

  // About: 이슬 + 세포 = 듀셀 모션 (화면에 들어올 때 시작)
  const trio = document.querySelector('.trio');
  if (trio && !rm && 'IntersectionObserver' in window) {
    trio.classList.add('mo');
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { trio.classList.add('go'); o.disconnect(); } }), { threshold: .45 }).observe(trio);
  }

  // 메인 히어로: 다음 섹션이 덮는 동안 영상이 천천히 물러남, 다 덮이면 숨김
  const hs = document.querySelector('.hs');
  const cl = v => Math.min(1, Math.max(0, v)), ez = v => v * v * (3 - 2 * v);
  if (hs && !rm) {
    let k = 0;
    const back = () => { k = 0; const o = cl(scrollY / innerHeight); hs.style.visibility = o >= 1 ? 'hidden' : ''; hs.querySelectorAll('.bgv').forEach(v => { v.style.scale = 1 + o * .08; }); };
    addEventListener('scroll', () => { if (!k) k = requestAnimationFrame(back); }, { passive: true }); back();
  }

  // 이슬(물방울) → 세포(원) → 화면 전체
  const dw = document.querySelector('.dws');
  if (dw) {
    const st = dw.querySelector('.stage'), vw = dw.querySelector('.dvw'), vd = vw.querySelector('video'), g = dw.querySelector('.dg'), sh = dw.querySelector('.dsh');
    const L = [...dw.querySelectorAll('.dl')], P = [...dw.querySelectorAll('.dgl path')];
    let W, H, R, seen = false, loop = 0, small = false;
    // 반지름 1 기준 윤곽. m=1 물방울, m=0 원
    const mix = (a, b, m) => a + (b - a) * m;
    const shape = (m, sx, sy, r, x, y) => {
      const f = (a, b) => (x + a * sx * r).toFixed(r > 2 ? 1 : 4) + ' ' + (y + b * sy * r).toFixed(r > 2 ? 1 : 4), k = .5523;
      const tp = mix(-1, -2.035, m), ax = mix(k, .16, m), ay = mix(-1, -1.5, m), bx = mix(1, .985, m), by = mix(-k, -.69, m);
      return `M${f(0, tp)}C${f(ax, ay)} ${f(bx, by)} ${f(1, 0)}C${f(1, k)} ${f(k, 1)} ${f(0, 1)}C${f(-k, 1)} ${f(-1, k)} ${f(-1, 0)}C${f(-bx, by)} ${f(-ax, ay)} ${f(0, tp)}Z`;
    };
    const draw = now => {
      const b = dw.getBoundingClientRect(), inn = cl(1 - b.top / innerHeight), p = cl(-b.top / (dw.offsetHeight - H));
      const born = ez(cl((inn - .3) / .7)), m = 1 - ez(cl((p - .1) / .2)), e = cl((p - .36) / .3), big = e * e * (2.2 - 1.2 * e);
      const full = Math.hypot(W, H) / 2 * 1.04, r = mix(R * mix(.35, 1, born), full, big), calm = 1 - cl(e * 3);
      const wob = Math.sin(now / 620) * .016 * calm + Math.sin((p - .1) * 60) * .05 * calm * cl((p - .1) / .06) * (1 - cl((p - .24) / .12));
      const sx = 1 + wob, sy = 1 - wob, x = W / 2, up = (1.035 * m) * r / 2, y = H / 2 + up;
      const top = (1 + 1.035 * m) * sy * r;
      vw.style.clipPath = e >= 1 ? 'none' : `path("${shape(m, sx, sy, r, x, y)}")`;
      // 물방울이 작을 때는 영상도 줄여 안에 세포가 비치게
      const hh = (top + sy * r) / 2, z = Math.min(1, 1.3 * Math.max(hh / (H / 2), sx * r / (W / 2)));
      vd.style.transform = z >= 1 ? 'none' : `scale(${z})`;
      const u = shape(m, sx, sy, 1, 0, 0); P.forEach(q => q.setAttribute('d', u));
      g.setAttribute('transform', `translate(${x} ${y}) scale(${r})`); g.style.opacity = 1 - ez(cl(e / .75));
      sh.style.transform = `translate(${x}px,${y + r * 1.42}px) scale(${r * 1.05},${r * .2})`; sh.style.opacity = born * (1 - cl(e * 4));
      const t = ez(cl((p - .64) / .16)); small = p < .37; dw.style.setProperty('--t', t);
      dw.querySelector('.dtx').style.visibility = t ? '' : 'hidden';
      const gone = 1 - cl(e * 3.4), a1 = ez(cl((inn - .7) / .3)) * mix(.22, 1, m) * gone, a2 = ez(cl((p - .16) / .14)) * gone;
      const off = R * 1.06 + (W > 820 ? W * .045 : 14) + (r - R) * (e > 0 ? 1 : 0);
      [[L[0], a1, -1], [L[1], a2, 1]].forEach(([n, a, d]) => { n.style.opacity = a; n.style.transform = `translateY(calc(-50% + ${(1 - Math.min(1, a / Math.max(gone, .01) + (d < 0 ? 1 : 0))) * 24}px))`; n.style.top = H / 2 + 'px'; n.style[d < 0 ? 'right' : 'left'] = W / 2 + off + 'px'; });
    };
    const run = t => { draw(t); loop = seen && small ? requestAnimationFrame(run) : 0; };
    const kick = () => { if (seen && !loop) loop = requestAnimationFrame(run); };
    const size = () => { dw.classList.toggle('mo', !rm && innerHeight >= 480); W = st.clientWidth; H = st.clientHeight; R = W > 820 ? Math.min(H * .2, W * .13) : Math.min(W * .185, H * .15); if (!rm && dw.classList.contains('mo')) draw(performance.now()); else { [vw, vd].forEach(n => n.removeAttribute('style')); dw.style.removeProperty('--t'); } };
    size();
    if (!rm) { addEventListener('resize', size); addEventListener('load', size); addEventListener('scroll', () => { if (dw.classList.contains('mo')) kick(); }, { passive: true }); }
    new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) { if (!rm) vd.play().catch(() => {}); if (dw.classList.contains('mo')) kick(); } else vd.pause(); }, { rootMargin: '15%' }).observe(dw);
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  // 플랫폼: 세포 영상 이어 재생 + 수치 올라감
  const pf = document.querySelector('.pfs');
  if (pf) {
    const V = [...pf.querySelectorAll('.pim video')]; let act = 0;
    V.forEach((v, i) => {
      v.playbackRate = v.defaultPlaybackRate = .8;
      v.addEventListener('timeupdate', () => {
        if (i !== act || !v.duration || v.duration - v.currentTime > 1.1) return;
        act = 1 - i; V[act].currentTime = 0; V[act].play().catch(() => {});
        V[act].classList.add('on'); v.classList.remove('on');
      });
    });
    if (!rm) {
      new IntersectionObserver(es => V.forEach((v, i) => { if (!es[0].isIntersecting) v.pause(); else if (i === act) v.play().catch(() => {}); }), { rootMargin: '20%' }).observe(pf);
      const N = [...pf.querySelectorAll('[data-n]')], put = q => N.forEach(s => { s.textContent = (+s.dataset.n * q).toFixed(+(s.dataset.d || 0)); });
      put(0);
      new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); const t0 = performance.now(); const f = t => { const q = cl((t - t0) / 1500); put(1 - Math.pow(1 - q, 3)); if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .4 }).observe(pf.querySelector('.pnum'));
    }
  }

  // 메인 파이프라인 캐러셀
  const car = document.querySelector('.pcar');
  if (car) {
    const C = [...car.querySelectorAll('.pcard')], D = [...car.querySelectorAll('.pdots button')], st = car.querySelector('.pstage'), n = C.length;
    let cur = 0, paused = rm, tm;
    const draw = () => {
      const w = C[0].offsetWidth, gap = innerWidth < 768 ? .9 : .84;
      C.forEach((c, i) => {
        let d = ((i - cur) % n + n) % n; if (d > n / 2) d -= n;
        const a = Math.abs(d);
        c.style.transform = `translateX(${d * w * gap - Math.sign(d) * (a > 1 ? w * .16 * (a - 1) : 0)}px) scale(${1 - a * .1}) rotateY(${-d * 9}deg)`;
        c.style.filter = a === 0 ? 'none' : a === 1 ? 'brightness(.6)' : 'brightness(.36)';
        c.style.zIndex = 5 - a;
        c.classList.toggle('on', !a);
        c.tabIndex = a ? -1 : 0;
        a ? c.setAttribute('aria-hidden', 'true') : c.removeAttribute('aria-hidden');
      });
      D.forEach((b, i) => { b.classList.toggle('on', i === cur); b.setAttribute('aria-current', i === cur); });
    };
    const arm = () => { clearInterval(tm); if (!paused) tm = setInterval(() => go(cur + 1), 4500); };
    const go = i => { cur = (i + n) % n; draw(); };
    car.querySelector('.prev').onclick = () => { go(cur - 1); arm(); };
    car.querySelector('.next').onclick = () => { go(cur + 1); arm(); };
    D.forEach((b, i) => b.onclick = () => { go(i); arm(); });
    const pp = car.querySelector('.pz');
    const setP = v => { paused = v; car.classList.toggle('paused', v); pp.setAttribute('aria-label', v ? '재생' : '일시정지'); arm(); };
    pp.onclick = () => setP(!paused);
    let x0 = null, moved = false;
    st.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
    addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { moved = true; go(cur + (dx < 0 ? 1 : -1)); arm(); } });
    st.addEventListener('pointercancel', () => { x0 = null; });
    C.forEach((c, i) => { c.draggable = false; c.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; return; } if (i !== cur) { e.preventDefault(); go(i); arm(); } }); });
    addEventListener('resize', draw);
    draw(); setP(paused);
  }

  // 플랫폼 설명 펼침
  const pop = document.querySelector('.pop');
  if (pop) {
    const T = [...pop.querySelectorAll('.ptabs button')], P = [...pop.querySelectorAll('.pp3')], tg = document.querySelector('.tgl');
    const refresh = () => setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 650);
    const tab = i => { T.forEach((t, k) => t.setAttribute('aria-selected', k === i)); P.forEach((p, k) => p.hidden = k !== i); refresh(); };
    const open = (o, i) => { if (i !== undefined) tab(i); pop.classList.toggle('open', o); tg.setAttribute('aria-expanded', o); refresh(); if (o) setTimeout(() => goTo(pop, 'start'), 120); };
    T.forEach((t, i) => t.onclick = () => tab(i));
    tg.onclick = () => open(!pop.classList.contains('open'));
    document.querySelectorAll('.ps3 button').forEach(b => b.onclick = () => open(true, +b.dataset.t));
    pop.querySelector('.x').onclick = () => { open(false); tg.focus({ preventScroll: true }); goTo(document.querySelector('.ps3'), 'center'); };
  }

  // 파이프라인 코드 클릭 → 설명
  const B = [...document.querySelectorAll('.cbtn')];
  B.forEach(b => b.onclick = () => {
    const r = b.closest('.row'), o = !r.classList.contains('open');
    B.forEach(x => { x.closest('.row').classList.remove('open'); x.setAttribute('aria-expanded', 'false'); });
    if (o) { r.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    window.ScrollTrigger && ScrollTrigger.refresh();
  });
})();
