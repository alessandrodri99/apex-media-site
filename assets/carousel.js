/* Circular (cylinder) photo carousel, vanilla JS. Built for Apex Media to match these settings:
   preset cylinder, intro rise, cardWidth 220, aspectRatio 1, speed 14, captions off, gap 25, tilt -5,
   curve 1, perspective 2500, autoplay drift, direction left, momentum 0.6, snap, pauseOnHover,
   focusOnClick, draggable, parallax 0.3, stretch 0.5, depthFade 0.55, innerShade 0.6, cornerRadius 12. */
(function () {
  var stage = document.querySelector('.cc-stage');
  if (!stage) return;
  var O = { cardWidth: 220, gap: 25, tilt: -5, curve: 1, perspective: 2500, speed: 14, dir: -1, momentum: 0.6,
            parallax: 0.3, stretch: 0.5, depthFade: 0.55, innerShade: 0.6 };
  var ring = stage.querySelector('.cc-ring');
  var cards = [].slice.call(ring.children);
  var n = cards.length, step = 360 / n;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var angle = 0, vel = 0, dragging = false, hover = false, lastX = 0, lastT = 0, moved = 0, target = null, visible = false, R = 0, cw = 0;

  function layout() {
    cw = window.innerWidth < 600 ? 150 : O.cardWidth;
    var gap = window.innerWidth < 600 ? 16 : O.gap;
    R = ((cw + gap) * n) / (2 * Math.PI) * O.curve;
    stage.style.perspective = O.perspective + 'px';
    stage.style.setProperty('--cw', cw + 'px');
    cards.forEach(function (c, i) { c.dataset.base = i * step; });
  }
  function render() {
    ring.style.transform = 'rotateX(' + O.tilt + 'deg) rotateY(' + angle + 'deg)';
    cards.forEach(function (c) {
      var a = Number(c.dataset.base);
      c.style.transform = 'rotateY(' + a + 'deg) translateZ(' + R + 'px)';
      var rel = ((a + angle) % 360 + 540) % 360 - 180;          // -180..180, 0 = front
      var cos = Math.cos(rel * Math.PI / 180), sin = Math.sin(rel * Math.PI / 180);
      var back = cos < 0;
      var fade = O.depthFade * (1 - cos) / 2;                    // farther = more fade
      var shade = back ? O.innerShade * -cos : 0;                // inside of the cylinder
      c.style.setProperty('--fade', Math.min(0.82, fade + shade * 0.5).toFixed(3));
      c.style.setProperty('--px', (-sin * O.parallax * 30).toFixed(2) + '%');
      c.style.setProperty('--sx', (1 + O.stretch * 0.12 * (1 - Math.abs(cos))).toFixed(3));
      c.style.zIndex = Math.round((cos + 1) * 100);
      c.classList.toggle('front', Math.abs(rel) < step / 2);
    });
  }
  function nearest(a) { return Math.round(a / step) * step; }
  var prev = performance.now();
  function tick(now) {
    var dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    if (!dragging) {
      if (target !== null) {
        var d = target - angle; angle += d * Math.min(1, dt * 7);
        if (Math.abs(d) < 0.05) { angle = target; target = null; }
      } else if (Math.abs(vel) > 2) {
        angle += vel * dt; vel *= Math.pow(1 - O.momentum, dt * 3);
        if (Math.abs(vel) <= 2) { target = nearest(angle); vel = 0; }   // snap when it slows down
      } else if (!reduce && !hover && visible && !document.hidden) {
        angle += O.dir * O.speed * dt;                            // drift
      }
    }
    render();
    requestAnimationFrame(tick);
  }
  // Dragging with momentum
  stage.addEventListener('pointerdown', function (e) {
    dragging = true; moved = 0; target = null; vel = 0; lastX = e.clientX; lastT = performance.now();
    stage.setPointerCapture(e.pointerId); stage.classList.add('grabbing');
  });
  stage.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var now = performance.now(), dx = e.clientX - lastX, dt = Math.max(1, now - lastT) / 1000;
    var dA = dx * (180 / (Math.PI * R));
    angle += dA; moved += Math.abs(dx); vel = dA / dt; lastX = e.clientX; lastT = now;
  });
  function release() { if (!dragging) return; dragging = false; stage.classList.remove('grabbing'); if (Math.abs(vel) <= 2) target = nearest(angle); }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  // Focus on click: bring the tapped photo to the front
  stage.addEventListener('click', function (e) {
    if (moved > 6) return;
    var c = e.target.closest('.cc-card'); if (!c) return;
    var a = -Number(c.dataset.base), cur = angle;
    target = cur + ((((a - cur) % 360) + 540) % 360 - 180);
  });
  // Pause on hover, keyboard arrows
  stage.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
  stage.addEventListener('pointerleave', function () { hover = false; });
  stage.addEventListener('focusin', function () { hover = true; });
  stage.addEventListener('focusout', function () { hover = false; });
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); target = nearest((target !== null ? target : angle) + step); }
    if (e.key === 'ArrowRight') { e.preventDefault(); target = nearest((target !== null ? target : angle) - step); }
  });
  // Intro: cards rise into place the first time the ring is seen
  new IntersectionObserver(function (en) {
    visible = en[0].isIntersecting;
    if (visible) stage.classList.add('risen');
  }, { threshold: 0.25 }).observe(stage);
  window.addEventListener('resize', function () { layout(); });
  layout(); render(); requestAnimationFrame(tick);
})();
