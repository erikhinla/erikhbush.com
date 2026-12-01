/* Home behaviour: the three-state fog story, theme toggle, haptics, rules, builds.
   Haptics: navigator.vibrate where it exists (Android). On iOS 18+ Safari a tap on
   a hidden switch control gives a system tick; that only works inside a real tap. */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = matchMedia('(pointer: coarse)').matches;
  var root = document.documentElement;

  // ---- haptics ----------------------------------------------------------
  var canVibrate = 'vibrate' in navigator, touched = false, last = 0, sw = null;
  if (!canVibrate && coarse) {
    var lab = document.createElement('label'), inp = document.createElement('input');
    lab.setAttribute('aria-hidden', 'true');
    lab.style.cssText = 'position:fixed;left:-9px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
    inp.type = 'checkbox'; inp.setAttribute('switch', ''); inp.tabIndex = -1;
    lab.appendChild(inp); document.body.appendChild(lab); sw = lab;
  }
  function tick(ms, inTap) {
    if (reduce || !coarse) return;
    var now = performance.now(); if (now - last < 80) return; last = now;
    if (canVibrate) { if (touched) try { navigator.vibrate(ms); } catch (e) {} }
    else if (sw && inTap) sw.click();
  }
  addEventListener('pointerdown', function (e) {
    touched = true;
    if (e.target.closest && e.target.closest('[data-haptic],a,button,summary')) tick(8, true);
  }, { passive: true });

  // ---- theme ------------------------------------------------------------
  var themeBtn = document.querySelector('.theme');
  function isDark() {
    var t = root.getAttribute('data-theme');
    return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function label() { themeBtn.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode'); }
  if (themeBtn) {
    label();
    themeBtn.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('ehb-theme', next); } catch (e) {}
      label();
    });
  }

  // ---- the fog: one act, three states ----------------------------------
  var fog = document.querySelector('[data-fog]');
  if (fog) {
    var tabs = fog.querySelectorAll('[data-go]');
    var count = fog.querySelector('[data-count]'), unit = fog.querySelector('[data-unit]');
    var cur = fog.querySelector('[data-current]'), foot = fog.querySelector('[data-foot]');
    var STATES = [
      { n: 4, unit: 'files', cur: 'Everything has a place', foot: 'Meaning kept with each file' },
      { n: 31, unit: 'files', cur: 'Storage almost full. Which resume is current?', foot: 'Meaning lost as copies multiply' },
      { n: 1, unit: 'folder', cur: 'Current: resume/v4, read by people and AI', foot: 'Read the folder first, write back after' }
    ];
    var phase = -1, shown = 4, raf = 0;
    function setPhase(i) {
      if (i === phase) return;
      var first = phase === -1;
      phase = i;
      fog.setAttribute('data-phase', i);
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      cur.textContent = STATES[i].cur; unit.textContent = STATES[i].unit; foot.textContent = STATES[i].foot;
      animateCount(STATES[i].n);
      if (!first) tick(i === 2 ? 14 : 9, false);
    }
    function animateCount(to) {
      var from = shown, t0 = performance.now(), d = reduce ? 1 : 700;
      (function step(t) {
        var k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3);
        shown = Math.round(from + (to - from) * e); count.textContent = shown;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }
    function progress() {
      var r = fog.getBoundingClientRect(), travel = Math.max(1, fog.offsetHeight - innerHeight);
      return Math.min(1, Math.max(0, -r.top / travel));
    }
    function frame() {
      raf = 0;
      var p = progress();
      setPhase(p < 0.3 ? 0 : p < 0.64 ? 1 : 2);
      // film: grey and still before AI, blurred fog in the middle, clear at the end
      var fogAmt = Math.max(0, 1 - Math.abs(p - 0.47) / 0.25);
      fog.style.setProperty('--blur', (reduce ? 0 : fogAmt * 6).toFixed(2) + 'px');
      fog.style.setProperty('--gray', (p < 0.3 ? 1 : 0.6).toString());
      fog.style.setProperty('--clear', Math.min(1, Math.max(0, (p - 0.6) / 0.15)).toFixed(3));
    }
    function req() { if (!raf) raf = requestAnimationFrame(frame); }
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); req();
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var i = +t.getAttribute('data-go'), travel = fog.offsetHeight - innerHeight;
        var at = [0.12, 0.47, 0.85][i];
        scrollTo({ top: fog.getBoundingClientRect().top + scrollY + travel * at, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }

  // ---- rules: tap the acronym to unfold it -----------------------------
  document.querySelectorAll('.rule .acro').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = b.closest('.rule'), open = !r.classList.contains('open');
      r.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
    });
  });
  // open each rule once as it scrolls in, so the words are visible without a tap
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('open'); e.target.querySelector('.acro').setAttribute('aria-expanded', 'true'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('.rule').forEach(function (r) { ro.observe(r); });
  }

  // ---- trailer ------------------------------------------------------------
  document.querySelectorAll('.film16').forEach(function (f) {
    var v = f.querySelector('video'), b = f.querySelector('.play');
    function play() { v.muted = true; v.play().then(function () { f.classList.add('playing'); }).catch(function () {}); }
    b.addEventListener('click', play);
    v.addEventListener('click', function () { if (v.paused) play(); else { v.pause(); f.classList.remove('playing'); } });
  });

  // ---- build demos: run while on screen, loop, stop when off screen -------
  function whileVisible(el, start, stop) {
    if (!el || !('IntersectionObserver' in window)) { if (el) start(); return; }
    new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }, { threshold: 0.35 }).observe(el);
  }
  function loop(steps, ms, onTick) {
    var t = null, i = 0;
    return {
      start: function () { if (t) return; if (reduce) { onTick(steps - 1, true); return; } i = 0; onTick(0); t = setInterval(function () { i = (i + 1) % steps; onTick(i); }, ms); },
      stop: function () { clearInterval(t); t = null; }
    };
  }

  // Production Hub: swap between two app screens
  var hubSw = document.querySelector('.swap');
  if (hubSw) { var l1 = loop(2, 3800, function (i) { hubSw.classList.toggle('b', i === 1); }); whileVisible(hubSw, l1.start, l1.stop); }

  // RevAnew: outputs fan out one by one
  var fan = document.querySelector('.fan');
  if (fan) {
    var outs = fan.querySelectorAll('.outs li');
    outs.forEach(function (o, k) { o.style.transitionDelay = (reduce ? 0 : k * 140) + 'ms'; });
    whileVisible(fan, function () { fan.classList.add('go'); }, function () { fan.classList.remove('go'); });
  }

  // ArVA: call lines appear, then outcomes light up, then repeat
  var call = document.querySelector('.call');
  if (call) {
    var ln = call.querySelectorAll('.lines li'), oc = call.querySelectorAll('.out li'), clock = call.querySelector('.t');
    var total = ln.length + oc.length + 2;
    var l3 = loop(total, 1300, function (i, all) {
      if (all) i = ln.length + oc.length;
      ln.forEach(function (x, k) { x.classList.toggle('on', k <= i); });
      oc.forEach(function (x, k) { x.classList.toggle('on', k <= i - ln.length); });
      if (clock) { var s = 14 + i * 9; clock.textContent = '02:' + (s < 10 ? '0' : '') + (s % 60); }
    });
    whileVisible(call, l3.start, l3.stop);
  }

  // Reddit Growth Kit: steps run in order, playbook sections fill in, repeat
  var kit = document.querySelector('.kit');
  if (kit) {
    var ps = kit.querySelectorAll('.pipe li'), secs = kit.querySelectorAll('.doc-sec');
    var l4 = loop(ps.length + 2, 1000, function (i, all) {
      if (all) i = ps.length;
      ps.forEach(function (x, k) { x.classList.toggle('on', k === i); x.classList.toggle('done', k < i); });
      secs.forEach(function (x, k) { x.classList.toggle('on', i >= 1 + k); });
    });
    whileVisible(kit, l4.start, l4.stop);
  }
})();
