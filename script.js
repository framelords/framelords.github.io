(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // nav background on scroll
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // reveal with a small stagger inside each group
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const sibs = $$('.reveal', e.target.parentElement);
      const i = Math.max(0, sibs.indexOf(e.target));
      e.target.style.transitionDelay = Math.min(i * 70, 420) + 'ms';
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  // hero phones: start float + mouse parallax
  const stack = $('#stack');
  if (stack) {
    setTimeout(() => stack.classList.add('is-in'), 1200);
    const fine = matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (fine) {
      let tx = 0, ty = 0, x = 0, y = 0;
      addEventListener('mousemove', (e) => {
        tx = (e.clientX / innerWidth - 0.5) * 2;
        ty = (e.clientY / innerHeight - 0.5) * 2;
      });
      const tick = () => {
        x += (tx - x) * 0.06; y += (ty - y) * 0.06;
        stack.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 5}deg)`;
        requestAnimationFrame(tick);
      };
      tick();
    }
  }

  // grid cards: play muted preview only while visible
  const cards = $$('.card');
  const vio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const v = $('video', e.target);
      if (!v) return;
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); }
      else v.pause();
    });
  }, { threshold: 0.35 });
  cards.forEach((c) => vio.observe(c));

  // lightbox with sound
  const lb = $('#lb'), lbv = $('#lb-video');
  const list = $$('.reel .card').slice(0, 8).map((c) => $('video', c).getAttribute('src'));
  let cur = -1;
  const open = (src, idx) => {
    cur = idx;
    lbv.src = src;
    lbv.muted = false;
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lbv.play().catch(() => {});
  };
  const close = () => {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lbv.pause();
    setTimeout(() => { if (!lb.classList.contains('is-open')) lbv.removeAttribute('src'); }, 400);
  };
  const step = (d) => {
    if (cur < 0) return;
    cur = (cur + d + list.length) % list.length;
    lbv.src = list[cur];
    lbv.play().catch(() => {});
  };
  cards.forEach((c) => c.addEventListener('click', () => {
    const src = $('video', c).getAttribute('src');
    const idx = c.dataset.i === 'ba' ? -1 : +c.dataset.i;
    open(src, idx);
  }));
  $('#lb-close').addEventListener('click', close);
  $('#lb-prev').addEventListener('click', () => step(-1));
  $('#lb-next').addEventListener('click', () => step(1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  // works reel: cursor steers direction & speed, fisheye on the sides
  const reel = $('#rail');
  if (reel) {
    const track = $('.reel__track', reel);
    const rc = $$('.card', track);
    const reduceM = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let dir = 1, x = 0, v = 0, target = 0.35, hover = false, dragging = false, lastX = 0, moved = 0;
    const AUTO = reduceM ? 0 : 0.35;      // px per frame when idle (slow)
    const MAX = 4.5;                        // px per frame at the very edge
    reel.addEventListener('mousemove', (e) => {
      const r = reel.getBoundingClientRect();
      let k = (e.clientX - r.left) / r.width * 2 - 1;          // -1 .. 1
      const dead = 0.2;
      k = Math.abs(k) < dead ? 0 : (k - Math.sign(k) * dead) / (1 - dead);
      target = Math.sign(k) * Math.pow(Math.abs(k), 2) * MAX;
      if (target !== 0) dir = Math.sign(target);
      hover = true;
    });
    reel.addEventListener('mouseleave', () => { hover = false; });
    // touch / pen drag
    reel.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; dragging = true; lastX = e.clientX; moved = 0; });
    addEventListener('pointermove', (e) => { if (!dragging) return; const d = e.clientX - lastX; lastX = e.clientX; x += d; moved += Math.abs(d); v = -d; if (d) dir = -Math.sign(d); });
    addEventListener('pointerup', () => { dragging = false; });
    reel.addEventListener('click', (e) => { if (moved > 8) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);

    const loop = () => {
      const half = track.scrollWidth / 2;
      if (!dragging) {
        v += ((hover ? target : AUTO * dir) - v) * 0.035;
        x -= v;
      }
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // nav "Написать": scroll to bottom
  document.querySelectorAll('a[href="#contact"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
  }));

  // zen mode: hide everything, show only the background
  const zen = document.getElementById('zen');
  if (zen) {
    zen.addEventListener('click', () => document.body.classList.toggle('is-zen'));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') document.body.classList.remove('is-zen'); });
  }

  // 3D tilt following the cursor
  if (matchMedia('(hover:hover)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    document.querySelectorAll('.tilt').forEach((el) => {
      const max = el.classList.contains('cta__pill') ? 10 : 7;
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transition = 'transform .12s ease-out';
        el.style.transform = 'perspective(900px) rotateY(' + ((x - .5) * 2 * max).toFixed(2) + 'deg) rotateX(' + ((.5 - y) * 2 * max).toFixed(2) + 'deg) scale(1.02)';
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)';
        el.style.transform = '';
      });
    });
  }

  // nav progress fill
  const navLinks = $('.nav__links');
  if (navLinks) {
    const upd = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      navLinks.style.setProperty('--p', (max > 0 ? Math.min(100, scrollY / max * 100) : 0).toFixed(2) + '%');
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  // currency switch
  const curBtns = $$('.cur__btn');
  const setCur = (k) => {
    curBtns.forEach((b) => b.classList.toggle('is-on', b.dataset.cur === k));
    $$('[data-' + k + ']').forEach((el) => {
      el.textContent = el.dataset[k];
      el.classList.remove('is-swap'); void el.offsetWidth; el.classList.add('is-swap');
    });
    try { localStorage.setItem('cur', k); } catch (e) {}
  };
  curBtns.forEach((b) => b.addEventListener('click', () => setCur(b.dataset.cur)));
  let saved = null; try { saved = localStorage.getItem('cur'); } catch (e) {}
  if (saved && saved !== 'rub') setCur(saved);
})();
