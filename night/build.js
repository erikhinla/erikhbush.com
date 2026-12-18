// Night fog build pages: fog over the opening film clears as the pointer or a finger moves.
{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const open = document.querySelector('.open'), cv = open && open.querySelector('canvas');
if (cv) {
  const cx = cv.getContext('2d');
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const BL = Array.from({length: 48}, () => ({x: rnd() * 1.4 - .2, y: rnd() * 1.4 - .2, r: rnd() * .35 + .12, a: rnd() * .3 + .12, v: rnd() * .6 + .2}));
  let W = 0, H = 0, tex, last = null, visible = true;
  const draw = (c, t, alpha) => {
    c.save(); c.globalAlpha = alpha; c.fillStyle = 'rgba(92,111,136,.42)'; c.fillRect(0, 0, W, H);
    BL.forEach(b => {
      const x = (b.x + Math.sin(t * .07 * b.v + b.r * 9) * .06) * W, y = (b.y + Math.cos(t * .05 * b.v + b.a * 7) * .04) * H, r = b.r * Math.max(W, H);
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(178,194,213,${b.a})`); g.addColorStop(1, 'rgba(178,194,213,0)');
      c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    });
    c.restore();
  };
  const erase = (x, y, r, s = 1) => {
    cx.save(); cx.globalCompositeOperation = 'destination-out';
    const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(0,0,0,${.9 * s})`); g.addColorStop(.6, `rgba(0,0,0,${.45 * s})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = g; cx.fillRect(x - r, y - r, 2 * r, 2 * r); cx.restore();
  };
  const size = () => {
    const b = open.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    W = b.width; H = b.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    tex = document.createElement('canvas'); tex.width = W; tex.height = H; draw(tex.getContext('2d'), 0, 1);
    cx.clearRect(0, 0, W, H); draw(cx, 0, RM ? .3 : .72);
  };
  const at = e => { const b = cv.getBoundingClientRect(); return {x: e.clientX - b.left, y: e.clientY - b.top}; };
  open.addEventListener('pointermove', e => {
    const p = at(e), r = Math.min(W, H) * .16;
    if (last) { const dx = p.x - last.x, dy = p.y - last.y, n = Math.ceil(Math.hypot(dx, dy) / (r * .25)); for (let i = 1; i <= n; i++) erase(last.x + dx * i / n, last.y + dy * i / n, r, .8); }
    else erase(p.x, p.y, r);
    last = p;
  });
  open.addEventListener('pointerleave', () => last = null);
  open.addEventListener('touchmove', e => { const t = e.touches[0], p = at(t); erase(p.x, p.y, Math.min(W, H) * .22, .9); }, {passive: true});
  new IntersectionObserver(es => visible = es[0].isIntersecting).observe(open);
  const loop = () => { if (visible && !RM) { cx.save(); cx.globalAlpha = .004; cx.drawImage(tex, 0, 0, W, H); cx.restore(); } requestAnimationFrame(loop); };
  addEventListener('resize', size);
  document.fonts.ready.then(() => { size(); loop(); });
  const v = open.querySelector('video');
  if (v && RM) { v.removeAttribute('autoplay'); v.pause(); }
}

// app screens trade places every few seconds
document.querySelectorAll('.swap').forEach(s => { if (!RM) setInterval(() => s.classList.toggle('b'), 4200); });

// call lines appear one at a time once the call scrolls into view
document.querySelectorAll('.call').forEach(c => {
  const ms = [...c.querySelectorAll('.msg')];
  if (RM) { ms.forEach(m => m.classList.add('in')); return; }
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return; o.disconnect();
    ms.forEach((m, i) => setTimeout(() => m.classList.add('in'), 400 + i * 900));
  }, {threshold: .35}).observe(c);
});
}
