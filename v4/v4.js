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
  // 메인 생산 시설: 스크롤에 맞춰 사진이 오른쪽으로 열리고, 안쪽 사진은 천천히 움직임
  const fg = document.querySelector('.fac figure');
  if ((hs || fg) && !rm) {
    let tick = 0;
    const cl = v => Math.min(1, Math.max(0, v));
    const draw = () => {
      tick = 0; const vh = innerHeight;
      if (hs) {
        const o = cl(scrollY / vh); hs.style.visibility = o >= 1 ? 'hidden' : '';
        hs.querySelectorAll('.bgv').forEach(v => { v.style.scale = 1 + o * .08; });
      }
      if (fg) {
        const r = fg.getBoundingClientRect(); if (r.top > vh * 1.1 || r.bottom < -vh * .1) return;
        const a = cl((vh - r.top) / (vh * .75)), e = 1 - (1 - a) ** 3, q = cl((vh - r.top) / (vh + r.height));
        fg.style.setProperty('--x', (1 - e) * 46); fg.style.setProperty('--y', (q - .5) * 13);
      }
    };
    const req = () => { if (!tick) tick = requestAnimationFrame(draw); };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); draw();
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
