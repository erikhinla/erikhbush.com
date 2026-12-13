// How I work with AI, cinematic cut. Plays footage only while on screen; reveals title cards; drives the reel rail and progress hairline.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reels = [...document.querySelectorAll('[data-reel]')];
  const rail = [...document.querySelectorAll('.rail li')];
  const vids = [...document.querySelectorAll('video[data-src]')];
  const load = v => { if (!v.src) { v.src = v.dataset.src; } };
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      const el = e.target;
      if (el.matches('[data-reel]')) {
        if (e.isIntersecting) el.classList.add('on');
        if (e.intersectionRatio > .5) rail.forEach(li => li.classList.toggle('cur', li.dataset.for === el.id));
      } else if (el.tagName === 'VIDEO' || el.classList.contains('lens')) {
        const v = el.tagName === 'VIDEO' ? el : el.querySelector('video');
        if (!v || reduce) return;
        if (e.isIntersecting) { load(v); v.play().catch(() => {}); } else v.pause();
      }
    });
  }, { threshold: [0, .15, .5, .51] });
  reels.forEach(r => io.observe(r));
  vids.forEach(v => io.observe(v));
  // progress hairline on each reel's bottom bar + simple timecode on the open
  const tc = document.querySelector('[data-tc]');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const vh = innerHeight;
    reels.forEach(r => {
      const b = r.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh - b.top) / (b.height + vh)));
      r.style.setProperty('--prog', (p * 100).toFixed(1) + '%');
    });
    if (tc) {
      const s = Math.floor(scrollY / 6);
      const f = n => String(n).padStart(2, '0');
      tc.textContent = `${f(Math.floor(s / 3600))}:${f(Math.floor(s / 60) % 60)}:${f(s % 60)}`;
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  // open reel starts on load
  const first = document.querySelector('.open video');
  if (first && !reduce) { load(first); first.play().catch(() => {}); }
  document.querySelector('.open')?.classList.add('on');
})();
