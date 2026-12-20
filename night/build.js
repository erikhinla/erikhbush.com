// Night build pages: a faint fog drifts behind the page.
{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const m = document.createElement('div'); m.className = 'mist'; m.setAttribute('aria-hidden', 'true'); document.body.prepend(m);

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
