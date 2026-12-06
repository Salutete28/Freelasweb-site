/* ==========================================================
   Freelash Web — script.js
   ========================================================== */
(function () {
  'use strict';

  /* ---------- CONFIGURAÇÃO (edite aqui) ---------- */
  const CONFIG = {
    phone: '244941686207',                       // WhatsApp com indicativo de Angola (+244)
    defaultMsg: 'Olá! Vim pelo site da Freelash Web e gostaria de fazer um pedido.',
    hatUntil: '2027-01-05T00:00:00+01:00',       // o chapéu de Natal desaparece a 5 de janeiro de 2027 (hora de Luanda)
    brand: 'Freelash Web'
  };

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.documentElement.classList.add('js');

  /* ---------- 1. Todos os botões → WhatsApp ---------- */
  function waLink(msg) {
    return 'https://wa.me/' + CONFIG.phone + '?text=' + encodeURIComponent(msg || CONFIG.defaultMsg);
  }
  $$('[data-wa]').forEach(function (a) {
    a.href = waLink(a.dataset.msg);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- 2. Chapéu de Natal com data limite ---------- */
  const hat = $('#santaHat');
  const hatEnd = new Date(CONFIG.hatUntil).getTime();
  function checkHat() {
    if (hat && Date.now() >= hatEnd) {
      hat.classList.add('is-gone');
      hat.remove();
      clearInterval(hatTimer);
    }
  }
  const hatTimer = setInterval(checkHat, 60 * 1000);
  checkHat();

  /* ---------- 3. Texto gigante do hero (letra a letra) ---------- */
  const word = $('.hero__word');
  if (word) {
    const text = CONFIG.brand;
    const letters = text.replace(/\s/g, '').length;
    let i = 0;
    text.split(' ').forEach(function (w, wi) {
      w.split('').forEach(function (c) {
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = c;
        s.style.setProperty('--i', i++);
        s.style.setProperty('--n', letters);
        word.appendChild(s);
      });
      if (wi < text.split(' ').length - 1) {
        const br = document.createElement('span'); br.className = 'br'; word.appendChild(br);
        const sp = document.createElement('span'); sp.className = 'sp'; word.appendChild(sp);
      }
    });
  }

  /* ---------- 4. Cabeçalho: tema claro/escuro conforme a secção ---------- */
  const header = $('.site-header');
  const sections = $$('main > section, .site-footer');
  const navLinks = $$('.main-nav .nav-link');
  const navMap = { home: 'home', 'quem-somos': 'quem-somos', servicos: 'quem-somos', crescer: 'quem-somos', info: 'info' };

  function onScroll() {
    const probe = window.scrollY + header.offsetHeight * 0.5;
    let current = sections[0];
    sections.forEach(function (s) { if (s.offsetTop <= probe) current = s; });
    header.dataset.theme = current.dataset.theme || 'dark';
    const key = navMap[current.id] || (current.id === 'rodape' ? 'info' : 'home');
    navLinks.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + key); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* menu mobile */
  const burger = $('.burger'), menu = $('#menu');
  burger.addEventListener('click', function () {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  $$('.nav-link').forEach(function (l) { l.addEventListener('click', function () {
    menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
  }); });

  /* ---------- 5. Revelar ao scroll ---------- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 6. Ripple nos botões ---------- */
  $$('.btn').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) {
      const r = b.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2;
      const s = document.createElement('span');
      s.className = 'rip';
      s.style.cssText = 'width:' + size + 'px;height:' + size + 'px;left:' + (e.clientX - r.left - size / 2) + 'px;top:' + (e.clientY - r.top - size / 2) + 'px';
      b.appendChild(s);
      setTimeout(function () { s.remove(); }, 750);
    });
  });

  /* ---------- 7. Parallax suave ao scroll ---------- */
  const para = $$('[data-parallax]');
  function parallax() {
    const vh = window.innerHeight;
    para.forEach(function (el) {
      const k = parseFloat(el.dataset.parallax) || 0.05;
      const r = el.getBoundingClientRect();
      const d = (r.top + r.height / 2 - vh / 2) * k;
      el.style.setProperty('--py', d.toFixed(1) + 'px');
    });
  }
  if (!reduceMotion) {
    window.addEventListener('scroll', parallax, { passive: true });
    parallax();
  }

  /* ---------- 8. Interatividade com o rato (só desktop) ---------- */
  if (finePointer && !reduceMotion) {
    document.body.classList.add('has-cursor');

    // cursor personalizado
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    }, { passive: true });
    (function loop() {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)' + (ring.classList.contains('is-down') ? ' scale(.85)' : '');
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', function (e) {
      ring.classList.toggle('is-link', !!e.target.closest('[data-wa]'));
    });
    document.addEventListener('pointerdown', function () { ring.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { ring.classList.remove('is-down'); });
    document.addEventListener('mouseleave', function () { dot.style.opacity = ring.style.opacity = 0; });
    document.addEventListener('mouseenter', function () { dot.style.opacity = ring.style.opacity = ''; });

    // botões magnéticos
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
        el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });

    // cards com inclinação 3D e brilho
    $$('.tilt').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--gx', (px * 100) + '%');
        el.style.setProperty('--gy', (py * 100) + '%');
        if (el.classList.contains('card')) {
          el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 8).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * 10).toFixed(2) + 'deg) translateY(-6px)';
        }
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });

    // hero: luz que segue o rato + parallax do fundo
    const hero = $('.hero');
    hero.addEventListener('pointermove', function (e) {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
      hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  }

  /* ---------- 9. Partículas no hero (reagem ao rato) ---------- */
  const canvas = $('.hero__canvas');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let W, H, pts = [], mouse = { x: -999, y: -999 }, running = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function size() {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(70, Math.floor(W * H / 16000));
      pts = Array.from({ length: n }, function () {
        return { x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.8 + .8 };
      });
    }
    size();
    window.addEventListener('resize', size);
    canvas.parentElement.addEventListener('pointermove', function (e) {
      const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });

    new IntersectionObserver(function (e) { running = e[0].isIntersecting; if (running) draw(); }).observe(canvas);

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, dm = Math.hypot(dx, dy);
        if (dm < 120) { p.x += dx / dm * 1.6; p.y += dy / dm * 1.6; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = 'rgba(230,120,255,.85)'; ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            ctx.strokeStyle = 'rgba(170,60,255,' + (0.35 * (1 - d / 120)) + ')';
            ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        if (dm < 180) {
          ctx.strokeStyle = 'rgba(255,100,240,' + (0.55 * (1 - dm / 180)) + ')';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- 10. Balão do WhatsApp + ano do rodapé ---------- */
  const tip = $('#waTip');
  if (tip) {
    setTimeout(function () { tip.classList.add('show'); }, 3500);
    setTimeout(function () { tip.classList.remove('show'); }, 10000);
    const wb = $('.wa-float__btn');
    wb.addEventListener('mouseenter', function () { tip.classList.add('show'); });
    wb.addEventListener('mouseleave', function () { tip.classList.remove('show'); });
  }
  const y = $('#ano'); if (y) y.textContent = new Date().getFullYear();
})();
