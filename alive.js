/* Aliveness layer: progress rail, relative build time, haptic ticks.
   Haptics: navigator.vibrate where it exists (Android Chrome). On iOS Safari 18+
   a tap on a hidden switch control gives a system tick; that only works inside
   a real tap, so iOS gets ticks on taps and Android also on chapter changes.
   Off under prefers-reduced-motion. */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = matchMedia('(pointer: coarse)').matches;

  // ---- haptics ----------------------------------------------------------
  var canVibrate = 'vibrate' in navigator;
  var activated = false, last = 0, iosSwitch = null;
  if (!canVibrate && coarse) {
    var lab = document.createElement('label');
    lab.setAttribute('aria-hidden', 'true');
    lab.style.cssText = 'position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;left:-9px;top:0';
    var inp = document.createElement('input');
    inp.type = 'checkbox'; inp.setAttribute('switch', ''); inp.tabIndex = -1;
    lab.appendChild(inp); document.body.appendChild(lab); iosSwitch = lab;
  }
  function tick(ms, inGesture) {
    if (reduce || !coarse) return;
    var now = performance.now();
    if (now - last < 90) return;
    last = now;
    if (canVibrate) { if (activated) try { navigator.vibrate(ms); } catch (e) {} }
    else if (iosSwitch && inGesture) iosSwitch.click();
  }
  addEventListener('pointerdown', function (e) {
    activated = true;
    if (e.target.closest && e.target.closest('a,button')) tick(8, true);
  }, { passive: true });

  // ---- progress rail ----------------------------------------------------
  var rail = document.querySelector('.rail');
  var acts = Array.prototype.slice.call(document.querySelectorAll('[data-sc-label]'));
  if (rail && acts.length) {
    var ticks = rail.querySelector('.rail-ticks'), label = rail.querySelector('.rail-label');
    var lis = acts.map(function () { var li = document.createElement('li'); ticks.appendChild(li); return li; });
    var marks = [], here = -1, raf = 0;
    function measure() {
      var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      marks = acts.map(function (a) { return Math.min(1, (a.getBoundingClientRect().top + scrollY) / max); });
      lis.forEach(function (li, i) { li.style.top = (marks[i] * 100) + '%'; });
    }
    function frame() {
      raf = 0;
      var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      var p = Math.min(1, Math.max(0, scrollY / max));
      rail.style.setProperty('--p', p.toFixed(4));
      rail.classList.toggle('on', scrollY > innerHeight * 0.35);
      var mid = scrollY + innerHeight * 0.5, idx = 0;
      for (var i = 0; i < acts.length; i++) if (acts[i].getBoundingClientRect().top + scrollY <= mid) idx = i;
      lis.forEach(function (li, i) { li.classList.toggle('past', i < idx); li.classList.toggle('here', i === idx); });
      if (idx !== here) {
        if (here !== -1) tick(idx > here ? 10 : 6, false);
        here = idx;
        label.textContent = acts[idx].getAttribute('data-sc-label');
        label.classList.remove('swap'); void label.offsetWidth; label.classList.add('swap');
      }
    }
    function req() { if (!raf) raf = requestAnimationFrame(frame); }
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', function () { measure(); req(); });
    addEventListener('load', function () { measure(); req(); });
    setTimeout(function () { measure(); req(); }, 400);
    measure(); req();
  }

  // ---- live build time ---------------------------------------------------
  var ago = document.querySelectorAll('time[data-ago]');
  function rel(t) {
    var s = (Date.now() - t) / 1000;
    if (s < 0 || isNaN(s)) return 'today';
    if (s < 3600) return Math.max(1, Math.round(s / 60)) + ' min ago';
    if (s < 86400) return Math.round(s / 3600) + ' h ago';
    var d = Math.round(s / 86400);
    return d === 1 ? 'yesterday' : d + ' days ago';
  }
  function paint() { Array.prototype.forEach.call(ago, function (el) { el.textContent = 'updated ' + rel(Date.parse(el.getAttribute('datetime'))); }); }
  paint(); setInterval(paint, 60000);

  // smooth in-page jump to the log, with a tick
  var toLog = document.querySelector('a[href="#log"]');
  if (toLog) toLog.addEventListener('click', function (e) {
    var t = document.getElementById('log'); if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });
})();
