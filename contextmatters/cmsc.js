/* Context Matters: the Reread signature. Scroll sets the reply number in one 328-message thread. */
(function () {
  var act = document.getElementById('reread');
  var dots = document.getElementById('dots'), out = document.getElementById('say-out');
  if (!act || !dots || !out) return;
  var N = 328, cells = [], last = -1;
  for (var i = 0; i < N; i++) { var c = document.createElement('i'); dots.appendChild(c); cells.push(c); }
  function draw(n) {
    if (n === last) return; last = n;
    for (var i = 0; i < N; i++) cells[i].className = i < n - 1 ? 'r' : (i === n - 1 ? 'n' : '');
    out.innerHTML = n === 1 ? 'Reply <em>1</em> has nothing to reread yet.' : 'Reply <em>' + n + '</em> rereads the <em>' + (n - 1) + '</em> before it.';
  }
  draw(N);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var live = false;
  function tick() {
    if (!live) return;
    var p = parseFloat(act.style.getPropertyValue('--sc-p')) || 0;
    var t = Math.min(1, Math.max(0, (p - 0.1) / 0.72));
    draw(1 + Math.round(t * (N - 1)));
    requestAnimationFrame(tick);
  }
  new IntersectionObserver(function (e) { live = e[0].isIntersecting; if (live) tick(); }, { rootMargin: '10% 0px' }).observe(act);
})();
