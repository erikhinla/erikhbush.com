(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 951px) and (min-height: 680px)');
  const catalogue = document.querySelector('.pieces');
  const dossier = document.querySelector('.dossier');
  const sample = document.querySelector('.sample');
  const chat = document.querySelector('.chat');

  if ('IntersectionObserver' in window) {
    const entrances = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        if (!reduced.matches && !target.matches(':focus-within')) target.classList.add('arrive');
        entrances.unobserve(target);
      }
    }, { rootMargin: '0px 0px -5% 0px' });
    document.querySelectorAll('[data-enter]').forEach(node => entrances.observe(node));
  }

  // Pause the demonstrations out of view, including when switching tabs.
  function watch(node, update) {
    let visible = true;
    const sync = () => update(visible && !document.hidden);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      }).observe(node);
    }
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  if (sample) {
    const toggle = sample.querySelector('.toggle');
    const seek = sample.querySelector('.seek');
    const lines = [...sample.querySelectorAll('#transcript button')];
    const starts = [0, 4, 10];
    let highlighted = 0;
    let running = false;
    let position = 0;
    let previous = 0;
    let frame;

    function display(seconds) {
      position = Math.min(seconds, Number(seek.max));
      seek.value = position;
      const active = starts.findLastIndex(time => position >= time);
      if (active === highlighted) return;
      lines[highlighted].removeAttribute('aria-current');
      lines[active].setAttribute('aria-current', 'true');
      highlighted = active;
    }
    function play(on) {
      cancelAnimationFrame(frame);
      running = on;
      toggle.setAttribute('aria-label', on ? 'Pause sample' : 'Play sample');
      if (!on) return;
      if (position >= Number(seek.max)) display(0);
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
    function tick(now) {
      display(position + Math.max(0, now - previous) / 1000);
      previous = now;
      if (position >= Number(seek.max)) play(false);
      else frame = requestAnimationFrame(tick);
    }
    toggle.hidden = seek.hidden = false;
    toggle.onclick = () => play(!running);
    seek.oninput = () => display(seek.valueAsNumber);
    lines.forEach((line, i) => line.onclick = () => display(starts[i]));
    watch(sample, visible => { if (!visible) play(false); });
    reduced.addEventListener('change', () => play(false));
  }

  if (catalogue || dossier) {
    const pieces = [...document.querySelectorAll('.piece')];
    const folder = dossier?.querySelector('.folder');
    const parts = dossier?.querySelector('.parts');
    const flip = catalogue?.querySelector('.flip');
    let pinned = false;
    let pending = false;

    function paint() {
      pending = false;
      if (!pinned) return;
      if (folder) {
        const bounds = parts.getBoundingClientRect();
        const fold = (bounds.bottom - innerHeight * .67) / bounds.height;
        folder.style.setProperty('--fold', Math.max(0, Math.min(1, fold)));
        return;
      }
      const index = pieces.findIndex(piece =>
        piece.querySelector('.description').getBoundingClientRect().bottom > innerHeight / 2);
      const current = index < 0 ? pieces.at(-1) : pieces[index];
      pieces.forEach(piece => piece.classList.toggle('current', piece === current));
    }
    function schedule() {
      if (!pinned || pending) return;
      pending = true;
      requestAnimationFrame(paint);
    }
    function layout() {
      pinned = wide.matches && !reduced.matches && 'IntersectionObserver' in window;
      document.body.classList.toggle('pinned', pinned);
      if (flip) {
        flip.classList.toggle('flippable', !reduced.matches);
        flip.disabled = reduced.matches;
      }
      if (!pinned && folder) folder.style.removeProperty('--fold');
      paint();
    }
    if (flip) {
      flip.onclick = () => flip.setAttribute('aria-pressed', flip.getAttribute('aria-pressed') !== 'true');
      catalogue.addEventListener('focusin', event => {
        const piece = event.target.closest('.piece');
        if (pinned && piece && !piece.classList.contains('current')) {
          piece.querySelector('.description').scrollIntoView({ block: 'center', behavior: 'instant' });
          paint();
        }
      });
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    document.fonts.ready.then(schedule);
    wide.addEventListener('change', layout);
    reduced.addEventListener('change', layout);
    layout();
  }

  if (chat) {
    const toggle = chat.querySelector('button');
    const items = [...chat.querySelectorAll('.exchange')];
    const prompts = items.map(item => item.querySelector('.prompt'));
    const words = prompts.map(prompt => prompt.textContent);
    // Reserve the entire line as it types, so the reply and caption never jump.
    const tails = prompts.map(prompt => {
      const tail = document.createElement('span');
      tail.className = 'remaining';
      prompt.append(tail);
      return tail;
    });
    let active = 0;
    let visible = false;
    let paused = false;
    let elapsed = 0;
    let last = 0;
    let frame;

    function tick(now) {
      elapsed += now - last;
      last = now;
      const text = words[active];
      const typed = Math.min(text.length, 1 + Math.floor(elapsed / 39));
      const delay = elapsed - text.length * 39;
      const item = items[active];
      const prefix = prompts[active].firstChild;
      if (prefix.length !== typed) {
        prefix.data = text.slice(0, typed);
        tails[active].textContent = text.slice(typed);
      }
      item.classList.toggle('current', delay <= 6350);
      item.classList.toggle('typing', delay >= 0 && delay < 700);
      item.classList.toggle('answered', delay >= 700);
      item.classList.toggle('marked', delay >= 1550);
      if (delay > 6350) {
        active = (active + 1) % items.length;
        items[active].className = 'exchange';
        elapsed = 0;
      }
      frame = requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(frame);
      toggle.hidden = reduced.matches;
      chat.classList.toggle('playable', !reduced.matches);
      toggle.setAttribute('aria-label', paused ? 'Play exchanges' : 'Pause exchanges');
      if (reduced.matches || paused) {
        items.forEach((item, i) => {
          prompts[i].firstChild.data = words[i];
          tails[i].textContent = '';
          item.className = 'exchange' + (i === active ? ' current answered marked' : '');
        });
        elapsed = words[active].length * 39 + 1550;
      } else if (visible) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    toggle.onclick = () => { paused = !paused; update(); };
    reduced.addEventListener('change', update);
    watch(chat, on => { visible = on; update(); });
  }
})();
