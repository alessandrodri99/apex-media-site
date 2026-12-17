(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var motion = !reduce.matches && 'IntersectionObserver' in window;
  if (motion) root.classList.add('motion');

  /* ---------- Header: hairline after scrolling, mobile menu, active section ---------- */
  var header = document.querySelector('.header');
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? btn.dataset.close : btn.dataset.open;
  }
  btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
  });

  var navLinks = [].slice.call(nav.querySelectorAll('a[href*="#"]'));
  var spySections = navLinks.map(function (a) { return document.getElementById(a.getAttribute('href').split('#')[1]); });

  /* ---------- Entrance of the hero ---------- */
  if (motion) requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('loaded'); }); });

  /* ---------- Reveal on scroll ---------- */
  if (motion) {
    var auto = '.chapter h2, .chapter-num, .chapter-intro, .spread-body p, .chapter-cta, .service, .case-meta div, .case-body > h3, .case-body > p, .browser, .built li, .steps li, .contact h2, .contact .lede, .person, .reach a, .contact form, .footer-grid > *';
    [].forEach.call(document.querySelectorAll(auto), function (el) {
      if (el.closest('.hl-slide')) return;
      if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
    });
    // stagger siblings in lists
    [].forEach.call(document.querySelectorAll('.services, .built, .reach, .case-meta dl, .spread-body'), function (list) {
      [].forEach.call(list.children, function (c, i) { c.style.setProperty('--d', (i * 0.08) + 's'); });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    [].forEach.call(document.querySelectorAll('[data-reveal]'), function (el) { io.observe(el); });

    // Pull quote: words light up as it passes through the screen
    [].forEach.call(document.querySelectorAll('.pull p'), function (p) {
      p.classList.add('words');
      [].slice.call(p.childNodes).forEach(wrapWords);
    });
  }
  function wrapWords(node) {
    if (node.nodeType === 3) {
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
      });
      node.parentNode.replaceChild(frag, node);
    } else if (node.nodeType === 1) {
      [].slice.call(node.childNodes).forEach(wrapWords);
    }
  }

  /* ---------- Scroll-linked scenes (one rAF per scroll) ---------- */
  var heroImg = document.querySelector('.has-waves #waves') || document.querySelector('.hero-media .photo');
  var hero = document.querySelector('.hero');
  var heroInner = document.querySelector('.hero-inner');
  var shot = document.querySelector('.case .browser');
  var scrollshots = [].slice.call(document.querySelectorAll('[data-scrollshot]'));
  var touring = false;
  var steps = document.querySelector('.steps');
  var stepItems = steps ? [].slice.call(steps.children) : [];
  var pulls = [].slice.call(document.querySelectorAll('.pull')).map(function (el) { return { el: el, words: [].slice.call(el.querySelectorAll('.w')) }; });
  var ticking = false;
  function clamp(n) { return Math.max(0, Math.min(1, n)); }
  function frame() {
    ticking = false;
    var vh = window.innerHeight, y = window.scrollY;
    header.classList.toggle('scrolled', y > 8);
    // active nav link
    var cur = -1;
    spySections.forEach(function (sec, i) { if (sec && sec.getBoundingClientRect().top < vh * 0.4) cur = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('active', i === cur); if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (!motion) return;
    if (hero && heroImg) {
      var hr = hero.getBoundingClientRect();
      if (hr.bottom > 0) {
        var p = clamp(-hr.top / hr.height);
        heroImg.style.transform = 'scale(' + (1 + p * 0.55).toFixed(4) + ')';
        heroInner.style.opacity = (1 - p * 1.6).toFixed(3);
        heroInner.style.transform = 'translate3d(0,' + (p * -60).toFixed(1) + 'px,0)';
      }
    }
    if (shot) {
      var sr = shot.getBoundingClientRect();
      var sp = clamp((vh - sr.top) / (vh * 0.7));
      shot.style.setProperty('--s', (0.9 + sp * 0.1).toFixed(4));
    }
    if (!touring) scrollshots.forEach(function (sc) {
      var img = sc.querySelector('img'); if (!img) return;
      var fig = sc.closest('figure') || sc;
      var r = fig.getBoundingClientRect();
      var prog = clamp((vh * 0.9 - r.top) / (vh * 0.9 + r.height * 0.6));
      var travel = Math.max(0, img.offsetHeight - sc.clientHeight);
      img.style.transform = 'translate3d(0,' + (-travel * prog).toFixed(1) + 'px,0)';
    });
    if (steps) {
      var st = steps.getBoundingClientRect();
      var fill = clamp((vh * 0.6 - st.top) / st.height);
      steps.style.setProperty('--fill', fill.toFixed(4));
      stepItems.forEach(function (li) { li.classList.toggle('lit', li.getBoundingClientRect().top < vh * 0.65); });
    }
    pulls.forEach(function (pq) {
      if (!pq.words.length) return;
      var pr = pq.el.getBoundingClientRect();
      var wp = clamp((vh * 0.85 - pr.top) / (vh * 0.45));
      var on = Math.round(wp * pq.words.length);
      pq.words.forEach(function (w, i) { w.classList.toggle('on', i < on); });
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();

  /* ---------- Highlights carousel ---------- */
  var track = document.getElementById('hl-track');
  if (track) {
    var slides = [].slice.call(track.children);
    var dots = [].slice.call(document.querySelectorAll('.hl-dot'));
    var arrows = [].slice.call(document.querySelectorAll('.hl-arrow'));
    var playBtn = document.querySelector('.hl-play');
    var current = 0, playing = motion, start = 0, DURATION = 6000, raf = 0, inView = false, hovering = false;
    function setCurrent(i) {
      current = i;
      slides.forEach(function (s, k) { s.classList.toggle('current', k === i); });
      dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); d.style.removeProperty('--p'); });
      arrows[0].disabled = i === 0; arrows[1].disabled = i === slides.length - 1;
    }
    function go(i) {
      i = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: motion ? 'smooth' : 'auto' });
      setCurrent(i); start = performance.now();
    }
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting && en.intersectionRatio > 0.6) { var i = slides.indexOf(en.target); if (i !== current) { setCurrent(i); start = performance.now(); } } });
    }, { root: track, threshold: [0.6] });
    slides.forEach(function (s) { so.observe(s); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
    arrows.forEach(function (a) { a.addEventListener('click', function () { go(current + Number(a.dataset.dir)); }); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    });
    function setPlaying(on) {
      playing = on;
      playBtn.setAttribute('aria-pressed', String(!on));
      playBtn.setAttribute('aria-label', on ? playBtn.dataset.pause : playBtn.dataset.play);
      start = performance.now();
    }
    playBtn.addEventListener('click', function () { setPlaying(!playing); });
    track.addEventListener('pointerenter', function () { hovering = true; });
    track.addEventListener('pointerleave', function () { hovering = false; start = performance.now(); });
    track.addEventListener('focusin', function () { hovering = true; });
    track.addEventListener('focusout', function () { hovering = false; });
    new IntersectionObserver(function (e) { inView = e[0].isIntersecting; start = performance.now(); }, { threshold: 0.4 }).observe(track);
    function tick(now) {
      if (playing && inView && !hovering && !document.hidden) {
        var p = (now - start) / DURATION;
        dots[current].style.setProperty('--p', Math.min(1, p).toFixed(3));
        if (p >= 1) go(current + 1);
      } else { start = now - (parseFloat(dots[current].style.getPropertyValue('--p') || 0) * DURATION); }
      raf = requestAnimationFrame(tick);
    }
    setCurrent(0);
    if (!motion) { setPlaying(false); } else { raf = requestAnimationFrame(tick); }
  }

  /* ---------- Contact: one step at a time ---------- */
  var form = document.getElementById('contact-form');
  if (!form) return;
  var cfg = JSON.parse(form.dataset.config);
  var note = document.getElementById('form-note');
  var nowEl = document.getElementById('sf-now');
  var fill = document.getElementById('sf-fill');
  var step = 1, service = null;
  function stepEl(n) {
    if (n === 2) return form.querySelector('.sf-step[data-step="2"][data-for="' + service + '"]');
    return form.querySelector('.sf-step[data-step="' + n + '"]');
  }
  function show(n, focus) {
    [].forEach.call(form.querySelectorAll('.sf-step'), function (f) { f.hidden = true; f.classList.remove('enter'); });
    var el = stepEl(n);
    el.hidden = false;
    if (motion) { void el.offsetWidth; el.classList.add('enter'); }
    step = n;
    nowEl.textContent = n;
    fill.style.transform = 'scaleX(' + (n / 4) + ')';
    if (focus !== false) {
      var target = el.querySelector('input:checked') || el.querySelector('input');
      if (target) target.focus({ preventScroll: true });
    }
  }
  function check(input) {
    var ok = !input.required || (input.checkValidity() && input.value.trim() !== '');
    var box = input.closest('.fl');
    if (box) box.classList.toggle('invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    return ok;
  }
  function validStep(n) {
    var first = null;
    [].forEach.call(stepEl(n).querySelectorAll('.fl input[required]'), function (el) { if (!check(el) && !first) first = el; });
    if (first) { first.focus(); return false; }
    return true;
  }
  // Step 1 and 2: tapping an option moves on
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'service') { service = t.value; setTimeout(function () { show(2); }, motion ? 220 : 0); }
    else if (t.name && t.name.indexOf('detail-') === 0) { setTimeout(function () { show(3); }, motion ? 220 : 0); }
  });
  form.addEventListener('click', function (e) {
    if (e.target.closest('.sf-back')) { show(step - 1); }
    if (e.target.closest('.sf-next')) { if (validStep(step)) show(step + 1); }
  });
  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'radio' && step === 3) { e.preventDefault(); if (validStep(3)) show(4); }
  });
  [].forEach.call(form.querySelectorAll('.fl input[required]'), function (el) {
    el.addEventListener('blur', function () { if (el.value) check(el); });
    el.addEventListener('input', function () { if (el.closest('.fl').classList.contains('invalid')) check(el); });
  });
  var started = Date.now();
  var thanks = document.getElementById('sf-thanks');
  var sendBtn = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validStep(4)) return;
    var f = form.elements;
    var detail = form.querySelector('input[name="detail-' + service + '"]:checked');
    var payload = {
      service: cfg.services[service] || '', detail: detail ? detail.value : '',
      business: f.business.value, btype: f.btype.value, name: f.name.value, email: f.email.value, phone: f.phone.value,
      website: f.website ? f.website.value : '', elapsed: Date.now() - started, lang: cfg.lang
    };
    var label = sendBtn.innerHTML;
    sendBtn.disabled = true; sendBtn.textContent = cfg.sending; note.textContent = '';
    fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error('send'); }); })
      .then(function () {
        thanks.querySelector('h3').textContent = cfg.sent_h;
        thanks.querySelector('p').textContent = cfg.sent_p;
        form.hidden = true; thanks.hidden = false; thanks.focus();
      })
      .catch(function () {
        sendBtn.disabled = false; sendBtn.innerHTML = label; note.textContent = cfg.failed;
      });
  });
  show(1, false);

  /* Links that jump to the form with a service already picked */
  [].forEach.call(document.querySelectorAll('[data-pick]'), function (a) {
    a.addEventListener('click', function () {
      var r = document.querySelector('input[name="service"][value="' + a.getAttribute('data-pick') + '"]');
      if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    });
  });

  /* QTC tour: each tab moves the laptop and phone to that part of the site */
  var tabs = [].slice.call(document.querySelectorAll('.tour-tab'));
  var say = document.querySelector('.tour-say');
  function goStop(btn) {
    touring = true;
    tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t === btn)); });
    if (say) say.textContent = btn.getAttribute('data-say');
    scrollshots.forEach(function (sc) {
      var img = sc.querySelector('img'); if (!img) return;
      var frac = parseFloat(sc.closest('.handset') ? btn.getAttribute('data-p') : btn.getAttribute('data-d'));
      var travel = Math.max(0, img.offsetHeight - sc.clientHeight);
      img.style.transform = 'translate3d(0,' + (-Math.min(travel, frac * img.offsetHeight)).toFixed(1) + 'px,0)';
    });
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { goStop(t); }); });
  var devs = document.querySelector('.devices');
  if (devs) devs.classList.add('scrolling');
  tabs.forEach(function (t) { t.addEventListener('click', function () { devs && devs.classList.remove('scrolling'); }); });

  /* Glass menu: a dish expands from where you tap it and shows its ingredients */
  [].forEach.call(document.querySelectorAll('.phone.menu'), function (ph) {
    var last = null;
    ph.addEventListener('click', function (e) {
      var b = e.target.closest('.dish-btn');
      var c = e.target.closest('.dp-close');
      if (b) {
        var panel = ph.querySelector('.dish-panel[data-panel="' + b.getAttribute('data-dish') + '"]');
        var pr = ph.getBoundingClientRect(), br = b.getBoundingClientRect();
        panel.style.setProperty('--t', (br.top - pr.top) + 'px');
        panel.style.setProperty('--l', (br.left - pr.left) + 'px');
        panel.style.setProperty('--r', (pr.right - br.right) + 'px');
        panel.style.setProperty('--b', (pr.bottom - br.bottom) + 'px');
        panel.hidden = false; panel.classList.remove('open'); void panel.offsetWidth;
        panel.classList.add('open'); last = b;
        var cl = panel.querySelector('.dp-close'); if (cl) cl.focus({ preventScroll: true });
      } else if (c) {
        var p2 = c.closest('.dish-panel');
        p2.classList.remove('open');
        var done = function () { p2.hidden = true; p2.removeEventListener('transitionend', done); };
        if (motion) p2.addEventListener('transitionend', done); else done();
        if (last) last.focus({ preventScroll: true });
      }
    });
  });
})();
