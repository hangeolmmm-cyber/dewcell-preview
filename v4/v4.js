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
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting && !trio.closest('.abx.mo')) { trio.classList.add('go'); o.disconnect(); } }), { threshold: .45 }).observe(trio);
  }

  // 메인 히어로: 다음 섹션이 덮는 동안 영상이 천천히 물러남, 다 덮이면 숨김
  const hs = document.querySelector('.hs');
  const cl = v => Math.min(1, Math.max(0, v));
  // 겹쳐 이어지는 반복 영상: 보일 때만 재생
  const xf = [...document.querySelectorAll('.xf')].map(b => {
    const V = [...b.querySelectorAll('video')], o = { b, act: 0, on: false };
    V.forEach((v, i) => v.addEventListener('timeupdate', () => {
      if (i !== o.act || !v.duration || v.duration - v.currentTime > 1.05) return;
      o.act = 1 - i; const n = V[o.act]; n.currentTime = 0; n.play().catch(() => {}); n.classList.add('on'); v.classList.remove('on');
    }));
    o.set = f => { if (f === o.on) return; o.on = f; V.forEach((v, i) => { if (!f) v.pause(); else if (i === o.act && !rm) v.play().catch(() => {}); }); };
    return o;
  });
  let fill = null;
  const ax = document.querySelector('.abx'), fs = document.querySelector('.fst');
  if (ax) {
    // 영상 속 방울이 DewCell 심볼 바로 아래로 떨어지도록 영상 가운데를 맞춤
    const pn = ax.querySelector('.pnl'), sy = ax.querySelector('.dc .mv'), vb = ax.querySelector('.xf'), tr = ax.querySelector('.trio');
    let W, H, cx, hd;
    const fit = () => {
      ax.classList.remove('mo'); const tall = pn.offsetHeight > innerHeight + 1;
      ax.classList.toggle('mo', !rm && !tall && innerHeight >= 560);
      const b = pn.getBoundingClientRect(), r = sy.getBoundingClientRect(), h = document.querySelector('.hd');
      W = b.width; H = b.height; cx = Math.max(W / 2, r.left + r.width / 2 - b.left); hd = h ? h.offsetHeight : 0;
      ax.style.setProperty('--vw', 2 * cx + 'px'); fill(); if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    // 가운데 작은 카드로 시작해 스크롤에 맞춰 화면을 채우고, 다 채워지면 글이 나타남
    fill = () => {
      if (!ax.classList.contains('mo')) { pn.style.clipPath = vb.style.transform = ''; return; }
      const top = ax.getBoundingClientRect().top, p = cl(-top / (ax.offsetHeight - H)), inn = cl(1 - top / H);
      const u = cl(p / .55), e = u * u * (3 - 2 * u), t = cl((p - .5) / .2), s = .86 + .14 * inn, m = W <= 820;
      const w = W * (m ? .74 : .46) * s, h = H * (m ? .46 : .54) * s, k = 1 - e, y0 = (H - hd - h) / 2 + hd, x0 = (W - w) / 2;
      pn.style.clipPath = e >= 1 ? 'none' : `inset(${y0 * k}px ${x0 * k}px ${(H - y0 - h) * k}px round ${(m ? 28 : 44) * Math.min(1, k * 2)}px)`;
      vb.style.transform = `translateX(${(W / 2 - cx) * k}px)`;
      ax.style.setProperty('--e', e); ax.style.setProperty('--t', t * t * (3 - 2 * t)); ax.style.setProperty('--y', p);
      if (t > .25) tr.classList.add('go');
    };
    fit(); addEventListener('resize', fit); addEventListener('load', fit); if (document.fonts) document.fonts.ready.then(fit);
  }
  if (ax) new IntersectionObserver(e => xf.find(o => ax.contains(o.b)).set(e[0].isIntersecting), { rootMargin: '10%' }).observe(ax);

  // 생산 3단계: PC는 스크롤, 모바일은 자동으로 넘어감
  let step = null;
  if (fs) {
    const I = [...fs.querySelectorAll('.fsl li')], M = [...fs.querySelectorAll('.fl')], S = [...fs.querySelectorAll('.fsm img')], n = I.length;
    let cur = 0, seen = false, tm = 0, t0 = 0;
    const play = () => M.forEach((m, i) => { const o = xf.find(x => m.contains(x.b)); if (o) o.set(seen && i === cur); });
    const go = i => {
      if (i !== cur) { cur = i; [I, M, S].forEach(L => L.forEach((x, k) => x.classList.toggle('on', k === i))); I.forEach((x, k) => { const b = x.querySelector('button'); k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }); }
      play();
    };
    const bar = (i, q) => I.forEach((x, k) => x.style.setProperty('--p', k < i ? 1 : k === i ? q : 0));
    const sticky = () => fs.classList.contains('mo');
    const auto = t => { tm = 0; if (!seen || sticky() || rm) return; if (!t0) t0 = t; const q = (t - t0) / 5000; if (q >= 1) { t0 = t; go((cur + 1) % n); } else bar(cur, q); tm = requestAnimationFrame(auto); };
    const mode = () => { fs.classList.toggle('mo', !rm && innerWidth > 1024 && innerHeight >= 680); if (window.ScrollTrigger) ScrollTrigger.refresh(); if (sticky()) step(); else if (!tm && !rm) { t0 = 0; tm = requestAnimationFrame(auto); } if (rm) bar(cur, 1); };
    step = () => { if (!sticky()) return; const p = cl(-fs.getBoundingClientRect().top / (fs.offsetHeight - innerHeight)) * n, i = Math.min(n - 1, Math.floor(p)); if (i !== cur) go(i); bar(i, p - i); };
    I.forEach((x, i) => x.querySelector('button').addEventListener('click', () => {
      if (sticky()) { const y = fs.getBoundingClientRect().top + scrollY + (fs.offsetHeight - innerHeight) * (i + .35) / n; ln ? ln.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' }); }
      else { t0 = 0; go(i); bar(i, rm ? 1 : 0); }
    }));
    new IntersectionObserver(e => { seen = e[0].isIntersecting; play(); if (seen && !tm && !sticky() && !rm) { t0 = 0; tm = requestAnimationFrame(auto); } }, { rootMargin: '5%' }).observe(fs);
    mode(); let w = innerWidth, h = innerHeight; addEventListener('resize', () => { if (innerWidth === w && Math.abs(innerHeight - h) < 120) return; w = innerWidth; h = innerHeight; mode(); });
  }
  if ((hs || fs) && !rm) {
    let tick = 0;
    const draw = () => {
      tick = 0; const vh = innerHeight;
      if (hs) {
        const o = cl(scrollY / vh); hs.style.visibility = o >= 1 ? 'hidden' : '';
        hs.querySelectorAll('.bgv').forEach(v => { v.style.scale = 1 + o * .08; });
      }
      if (fill) fill();
      if (step) step();
    };
    const req = () => { if (!tick) tick = requestAnimationFrame(draw); };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); draw();
  }

  // 회사소개 숫자: 보이면 영상 재생 + 숫자 올라감
  const nb = document.querySelector('.nbs');
  if (nb && !rm) {
    const v = nb.querySelector('.nbv'), N = [...nb.querySelectorAll('[data-n]')], put = q => N.forEach(s => { const n = +s.dataset.n, f = n > 1000 ? n - 21 : 0; s.textContent = (f + (n - f) * q).toFixed(+s.dataset.d); });
    new IntersectionObserver(e => { e[0].isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { rootMargin: '15%' }).observe(nb);
    put(0);
    new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); let t0 = 0; const f = t => { t0 = t0 || t; const q = cl((t - t0) / 1500); put(1 - (1 - q) ** 3); if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .3 }).observe(nb.querySelector('.nbl'));
  }

  // 경영진: 사진을 누르거나 마우스를 올리면 다른 포즈
  document.querySelectorAll('.lph').forEach(b => {
    const set = v => b.setAttribute('aria-pressed', v), hov = matchMedia('(hover:hover) and (pointer:fine)').matches;
    if (hov) { b.addEventListener('pointerenter', () => set(true)); b.addEventListener('pointerleave', () => set(false)); }
    b.addEventListener('click', () => set(b.getAttribute('aria-pressed') !== 'true'));
  });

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

  // 플랫폼: 버튼 → 대량생산 설명(#pop), 단계 카드 → 단계별 상세(#spop)
  const pops = [...document.querySelectorAll('.pop')];
  if (pops.length) {
    const tg = document.querySelector('.tgl'), cards = [...document.querySelectorAll('.ps3 button')];
    const refresh = () => setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 650);
    const P = pops.map(el => {
      const T = [...el.querySelectorAll('.ptabs button')], S = [...el.querySelectorAll('.pp3')], o = { el, cur: 0 };
      o.tab = i => { o.cur = i; T.forEach((t, k) => t.setAttribute('aria-selected', k === i)); S.forEach((x, k) => { x.hidden = k !== i; }); mark(); refresh(); };
      T.forEach((t, i) => { t.onclick = () => o.tab(i); });
      return o;
    });
    const main = P.find(o => o.el.id === 'pop'), step = P.find(o => o.el.id === 'spop'), isO = o => o.el.classList.contains('open');
    function mark() { if (!step) return; cards.forEach((c, i) => c.setAttribute('aria-expanded', isO(step) && step.cur === i)); tg.setAttribute('aria-expanded', isO(main)); }
    const show = (o, on) => { P.forEach(q => q.el.classList.toggle('open', q === o && on)); mark(); refresh(); if (on) setTimeout(() => goTo(o.el, 'start'), 640); };
    tg.onclick = () => show(main, !isO(main));
    cards.forEach((c, i) => { c.onclick = () => { if (isO(step) && step.cur === i) return show(step, false); step.tab(i); show(step, true); }; });
    main.el.querySelector('.x').onclick = () => { show(main, false); tg.focus({ preventScroll: true }); goTo(document.querySelector('.ps3'), 'center'); };
    step.el.querySelector('.x').onclick = () => { show(step, false); cards[step.cur].focus({ preventScroll: true }); goTo(document.querySelector('.ps3'), 'center'); };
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
