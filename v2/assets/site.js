// DewCell 시안 v2 — 공통 스크립트
// 모션: GSAP 3.12.5 + ScrollTrigger (규칙: 한 번만 재생 + sweep 안전장치, power3/4.out, reduced-motion 시 끔)
// Wix Studio 2 이전 시에는 Wix 인터랙션(등장·스크롤 효과)으로 같은 순서·느낌을 재현
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = window.gsap && window.ScrollTrigger;

  // ---- 제목 줄 나누기 (<br> 기준) ----
  document.querySelectorAll('.hl').forEach(h => {
    const parts = h.innerHTML.split(/<br[^>]*>/i);
    h.innerHTML = parts.map(p => `<span class="ln"><span>${p.trim()}</span></span>`).join('');
  });

  // ---- 숫자 카운트 ----
  function countUp(el) {
    const to = parseFloat(el.dataset.to), dec = (el.dataset.to.split('.')[1] || '').length;
    if (!hasGsap || reduce) { el.textContent = to.toFixed(dec); return; }
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: () => el.textContent = o.v.toFixed(dec) });
  }

  // ---- 파이프라인 막대 ----
  const barOn = b => b.classList.add('go');

  if (!hasGsap || reduce) {
    document.querySelectorAll('.bar').forEach(barOn);
    document.querySelectorAll('.num').forEach(countUp);
  } else {
    gsap.registerPlugin(ScrollTrigger);
    const queue = [];
    function bind(el, tl, start = 'top 85%') {
      tl.pause(0);
      const it = { el, tl, done: false };
      queue.push(it);
      ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => { if (!it.done) { it.done = true; tl.play(); } } });
    }
    function sweep() {
      queue.forEach(it => { if (!it.done && it.el.getBoundingClientRect().top < innerHeight * 0.92) { it.done = true; it.tl.play(); } });
    }
    let t; addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(sweep, 120); }, { passive: true });
    addEventListener('load', () => { ScrollTrigger.refresh(); sweep(); });
    addEventListener('resize', () => ScrollTrigger.refresh());
    addEventListener('pageshow', e => { if (!e.persisted) return; queue.forEach(it => { it.done = false; it.tl.pause(0); }); sweep(); ScrollTrigger.refresh(); });

    // 히어로 입장 (메인)
    const hero = document.querySelector('.hero');
    if (hero) {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.fromTo(hero.querySelector('.hv'), { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 2, ease: 'power3.out' })
        .fromTo('.hd', { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out' }, .3)
        .fromTo(hero.querySelector('.hk'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out' }, .4)
        .fromTo(hero.querySelectorAll('.hl .ln>span'), { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: .1 }, .5)
        .fromTo(hero.querySelector('.en'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'power3.out' }, .8)
        .fromTo(hero.querySelector('.scroll'), { opacity: 0 }, { opacity: 1, duration: .8 }, 1.2);
    }
    // 서브 히어로 입장
    const sv = document.querySelector('.sv');
    if (sv) {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(sv.querySelector('.ph'), { clipPath: 'inset(0 0 0 100%)', scale: 1.15 }, { clipPath: 'inset(0 0 0 0%)', scale: 1, duration: 1.3, ease: 'power4.inOut' })
        .fromTo(sv.querySelector('.crumb'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .8 }, .5)
        .fromTo(sv.querySelector('h1'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .9 }, .6);
    }

    // 섹션 제목: 줄 마스크
    document.querySelectorAll('.hl').forEach(h => {
      if (h.closest('.hero')) return;
      bind(h, gsap.timeline().fromTo(h.querySelectorAll('.ln>span'), { yPercent: 110 }, { yPercent: 0, duration: 1.05, ease: 'power4.out', stagger: .1, immediateRender: false }));
    });
    // 일반 요소: 묶음(부모) 단위로 차례로
    const groups = new Map();
    document.querySelectorAll('.rv').forEach(el => {
      const k = el.parentElement; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(el);
    });
    gsap.set('.rv', { opacity: 0, y: 24 });
    groups.forEach((els, parent) => {
      bind(parent, gsap.timeline().to(els, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .08 }));
    });
    // 숫자
    document.querySelectorAll('.stats, .dots').forEach(s => {
      bind(s, gsap.timeline({ onStart: () => s.querySelectorAll('.num').forEach(countUp) }).to({}, { duration: .01 }), 'top 80%');
    });
    // 막대
    document.querySelectorAll('.bar').forEach(b => bind(b, gsap.timeline({ onStart: () => barOn(b) }).to({}, { duration: .01 }), 'top 90%'));
    // 마일스톤 진행선
    document.querySelectorAll('.mile').forEach(m => {
      bind(m, gsap.timeline().fromTo(m, { '--p': 0 }, { '--p': 1, duration: 1.6, ease: 'power2.inOut', immediateRender: false }), 'top 80%');
    });
    // 메인 Vision 이미지: 스크롤 따라 살짝 움직임
    document.querySelectorAll('.hvbg img').forEach(im => {
      gsap.fromTo(im, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: im.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  // ---- 파이프라인 + 펼침 (DCB 101 · 103 · 301 만) ----
  document.querySelectorAll('.row[data-det] .pm').forEach(b => b.addEventListener('click', () => {
    const r = b.closest('.row'); const o = !r.classList.contains('open');
    document.querySelectorAll('.row.open').forEach(x => x.classList.remove('open'));
    if (o) r.classList.add('open');
  }));
  // ---- 모바일 메뉴 ----
  const hb = document.querySelector('.hbg'), mn = document.getElementById('mnav');
  if (hb && mn) {
    mn.querySelectorAll('.mg').forEach((g, i) => g.style.animationDelay = (120 + i * 45) + 'ms');
    const setOpen = o => {
      hb.setAttribute('aria-expanded', o); hb.setAttribute('aria-label', o ? '메뉴 닫기' : '메뉴 열기');
      document.documentElement.style.overflow = o ? 'hidden' : '';
      if (o) { mn.hidden = false; mn.classList.remove('closing'); mn.classList.add('open'); }
      else { mn.classList.remove('open'); mn.classList.add('closing'); setTimeout(() => { if (!mn.classList.contains('open')) { mn.hidden = true; mn.classList.remove('closing'); } }, reduce ? 0 : 300); }
    };
    hb.addEventListener('click', () => setOpen(hb.getAttribute('aria-expanded') !== 'true'));
    mn.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && hb.getAttribute('aria-expanded') === 'true') setOpen(false); });
    matchMedia('(min-width:1025px)').addEventListener('change', e => { if (e.matches) setOpen(false); });
  }
  // ---- 문의하기 폼 (시안: 입력 확인만. Wix 이전 시 Wix Forms로 실제 전송) ----
  const fm = document.querySelector('.inq-f');
  if (fm) fm.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    fm.querySelectorAll('[required]').forEach(f => {
      const bad = f.type === 'checkbox' ? !f.checked : !f.value.trim() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value));
      (f.type === 'checkbox' ? f.closest('.agree') : f).classList.toggle('bad', bad);
      if (bad) ok = false;
    });
    const m = fm.querySelector('.msg'); m.hidden = false; m.classList.toggle('err', !ok);
    m.textContent = ok ? '입력 내용을 확인했습니다.' : '필수 항목(*)을 확인해 주세요.';
  });
  // ---- 경영진 모달 ----
  const md = document.getElementById('modal');
  if (md) {
    document.querySelectorAll('.lp').forEach(c => c.addEventListener('click', () => {
      const d = JSON.parse(c.dataset.p);
      md.querySelector('.mph').style.backgroundImage = d.img ? `url(${d.img})` : '';
      md.querySelector('.mtx').innerHTML = `<div class="role">${d.role}</div><h3>${d.nm}<small>${d.ti}</small></h3>` + d.bio.map(p => `<p>${p}</p>`).join('');
      md.classList.add('open'); document.body.style.overflow = 'hidden';
    }));
    const close = () => { md.classList.remove('open'); document.body.style.overflow = ''; };
    md.querySelector('.mclose').onclick = close; md.onclick = e => { if (e.target === md) close(); };
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }
})();
