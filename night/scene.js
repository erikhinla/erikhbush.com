// Voice Sales Assistant: one after-hours call plays out when the scene scrolls into view.
{
const st = document.getElementById('stage');
if (st) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ms = [...st.querySelectorAll('.msg')], rows = [...st.querySelectorAll('[data-k]')];
  const tm = st.querySelector('.tm'), again = st.parentElement.querySelector('.again');
  let timers = [];
  const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const show = n => {
    ms.forEach((m, i) => m.classList.toggle('in', i < n));
    rows.forEach(r => r.classList.toggle('in', +r.dataset.k <= n));
  };
  const finish = () => { show(ms.length); tm.textContent = fmt(96); st.classList.add('ring-on', 'done'); again.hidden = false; };
  const play = () => {
    timers.forEach(clearTimeout); timers = []; again.hidden = true;
    st.classList.remove('done'); show(0); tm.textContent = '00:00';
    if (RM) { finish(); return; }
    st.classList.add('ring-on');
    let t = 900, sec = 0;
    ms.forEach((m, i) => {
      const gap = 700 + m.textContent.length * 28;
      t += gap; sec += Math.round(gap / 90);
      const s = sec;
      timers.push(setTimeout(() => { show(i + 1); tm.textContent = fmt(s); }, t));
    });
    timers.push(setTimeout(finish, t + 1400));
  };
  again.addEventListener('click', play);
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); play(); } }, {threshold: .35}).observe(st);
}
}
