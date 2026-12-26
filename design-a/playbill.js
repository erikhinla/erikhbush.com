(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const show = document.querySelector('.show');
  const stage = show.querySelector('.projection');
  const shots = [...show.querySelectorAll('.shot')];
  const pages = shots.map(shot => shot.parentElement);
  const beats = pages.map(page => page.parentElement);
  const scan = document.querySelector('#scan');
  const story = document.querySelector('#story');
  const opening = document.querySelector('#opening');
  const lobby = document.querySelector('#lobby');
  // Scroll drives the story playhead, so it never runs on its own.
  story.autoplay = false;
  story.loop = false;
  const slider = document.querySelector('.seek');
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = t => t * t * (3 - 2 * t);
  let frame = 0;

  // Blob URLs allow both the range control and the scroll playhead to seek
  // on a static host without HTTP byte ranges. Release both on motion changes.
  const downloads = new Map();
  async function attach(video, ready) {
    if (downloads.has(video)) return;
    const controller = new AbortController();
    downloads.set(video, controller);
    try {
      const response = await fetch(video.dataset.src, { signal: controller.signal });
      if (!response.ok) return;
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      video.preload = 'auto';
      video.src = URL.createObjectURL(blob);
      ready();
    } catch {
      // The matching poster remains visible offline or after an abort.
    }
  }

  // Ambient films run only while visible. User pauses survive a trip offscreen.
  const films = [...document.querySelectorAll('video:not(#story)')].map(video => {
    const card = video.closest('.card');
    const button = card ? null : document.querySelector('[aria-controls="' + video.id + '"]');
    const control = video === opening ? slider.parentElement : button;
    let visible = false, paused = false, wanted = false;
    function sync() {
      const preview = !card || card.matches(':focus-visible') ||
        (matchMedia('(hover: hover) and (pointer: fine)').matches && card.matches(':hover'));
      const play = visible && !reduced.matches && !document.hidden && !paused && preview;
      // The autoplay attribute can start a film offscreen; pause it here.
      if (play === wanted && play === !video.paused) return;
      wanted = play;
      if (!play) return video.pause();
      if (video === opening && !video.src) {
        attach(video, () => { wanted = false; sync(); update(); });
        return;
      }
      if (!video.src) video.src = video.dataset.src;
      video.muted = true;
      video.play().catch(update);
    }
    function update() {
      if (button) button.setAttribute('aria-label', video.paused ? 'Play film' : 'Pause film');
      if (control) control.hidden = reduced.matches || !!video.error || (video === opening && !video.src);
      if (card) video.classList.toggle('running', !video.paused && video.readyState >= 2);
    }
    for (const event of ['playing', 'pause', 'emptied', 'error']) video.addEventListener(event, update);
    video.addEventListener('play', sync);
    button?.addEventListener('click', () => {
      paused = !video.paused;
      wanted = paused;
      sync();
    });
    if (card) {
      for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
        card.addEventListener(event, sync);
      }
    }
    function display(on) {
      visible = on;
      sync();
    }
    if (!video.closest('.shot')) {
      new IntersectionObserver(([entry]) => display(entry.isIntersecting)).observe(video);
    }
    document.addEventListener('visibilitychange', sync);
    return { video, display, update, sync };
  });

  const scanFilm = films.find(film => film.video === lobby);
  // Load metadata for the lower films a screen ahead; paint() plays and pauses them.
  const ahead = new IntersectionObserver(items => {
    for (const item of items) {
      if (!item.isIntersecting || reduced.matches) continue;
      const video = lower.get(item.target);
      if (video && !video.src) video.src = video.dataset.src;
      ahead.unobserve(item.target);
    }
  }, { rootMargin: '100% 0px' });
  // Shots move into the shared stage, so map each chapter to its film by id.
  const lower = new Map([['#gap', '#office'], ['#cost', '#hall'], ['#scan', '#lobby']]
    .map(([beat, film]) => [document.querySelector(beat), document.querySelector(film)]));
  lower.forEach((video, beat) => ahead.observe(beat));

  opening.addEventListener('timeupdate', () => {
    slider.value = opening.currentTime / opening.duration || 0;
  });
  slider.addEventListener('input', () => {
    if (opening.duration) opening.currentTime = opening.duration * slider.value;
  });

  // Only the caption-free interval is projected. Keep the matching JPEG
  // on screen until the seek completes, including on hosts without ranges.
  let target = 2.5;
  const storyShot = story.parentElement;
  story.addEventListener('loadedmetadata', () => { story.currentTime = target; });
  story.addEventListener('seeked', () => {
    if (story.currentTime >= 2.49 && story.currentTime <= 5.51) storyShot.classList.remove('seeking');
    queue();
  });
  function seekStory(time) {
    target = time;
    if (story.readyState < 2 || story.seeking) return;
    const distance = target - story.currentTime;
    if (Math.abs(distance) < .02) return;
    story.currentTime = Math.abs(distance) < .08 ? target : story.currentTime + distance * .32;
  }

  function paint() {
    frame = 0;
    if (reduced.matches || document.hidden) return;
    const height = stage.offsetHeight;
    if (!height) return;
    const rects = beats.map(beat => beat.getBoundingClientRect());
    const last = scan.getBoundingClientRect();
    const [cover, desk, hall, builds] = rects;
    scan.classList.toggle('parked', last.top > innerHeight);
    const seam = rect => ease(clamp((.88 - rect.top / height) / .76));
    const deskIn = seam(desk);
    const hallIn = seam(hall);
    const door = seam(builds);
    const progress = clamp((height - builds.top) / builds.height);
    const reprise = clamp((height - last.top) / last.height);
    const scanIn = seam(last);
    const mobile = innerWidth <= 760 || innerWidth / height <= .8;

    // Hold each title against its image until the next one is ready.
    // The title travels only a few percent while its page crosses a viewport.
    pages.forEach((page, i) => {
      const {top, bottom} = rects[i];
      // Return distant chapters to their ordinary poster layout.
      const parked = top > innerHeight || bottom < 0;
      beats[i].classList.toggle('parked', parked);
      if (parked) {
        page.removeAttribute('style');
        return;
      }
      const offset = (Math.max(0, top) + Math.min(0, bottom - height)) / height;
      const opacity = 1 - ease(clamp((Math.abs(offset) - .19) / .13));
      page.style.transform = 'translateY(' + (-.94 * offset * height) + 'px)';
      page.style.opacity = opacity;
      page.style.pointerEvents = opacity < .8 ? 'none' : '';
    });

    // Keep the outgoing image opaque under its successor. The office grows
    // out of the street, then the corridor advances from the right.
    shots[0].style.setProperty('--zoom', 1 + .14 * clamp(-cover.top / height));
    shots[0].style.setProperty('--travel', (mobile ? 0 : -7) * clamp(-cover.top / height) + '%');
    shots[1].style.opacity = deskIn;
    shots[1].style.setProperty('--zoom', 1.14 - .14 * deskIn);
    shots[2].style.clipPath = 'inset(0 0 0 ' + (1 - hallIn) * 100 + '%)';
    shots[2].style.setProperty('--zoom', 1 + .24 * door);

    // Open from the hall's vanishing point. Hold the slit until it has
    // reached the floor and ceiling, then let its sides part.
    const shut = 1 - ease(clamp((door - .12) / .88));
    const x = mobile ? 50 : 35;
    const rail = 46 * (1 - ease(clamp(door / .55)));
    const side = shut * (1 - .04 * door);
    storyShot.style.clipPath = 'inset(' + rail + '% ' + (100 - x) * side + '% ' + rail + '% ' + x * side + '%)';
    storyShot.style.setProperty('--zoom', 1.22 - .22 * progress + .1 * reprise);
    // The scan rises out of the story from the floor up.
    shots[4].style.clipPath = 'inset(' + (1 - scanIn) * 100 + '% 0 0 0)';
    shots[4].style.setProperty('--zoom', 1.12 - .12 * scanIn);
    if (builds.top < 2 * height) attach(story, () => storyShot.classList.add('seeking'));
    if (builds.top < height && last.bottom > 0) seekStory(2.5 + 2.3 * progress + .7 * reprise);

    films[0].display(cover.bottom > 0 && deskIn < 1);
    films[1].display(desk.top < height && hallIn < 1);
    films[2].display(hall.top < height && door < 1);
    scanFilm.display(last.top < height && last.bottom > 0);
  }
  function queue() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(paint);
  }
  function configure() {
    const still = reduced.matches;
    show.classList.toggle('moving', !still);
    shots.forEach((shot, i) => {
      beats[i].style.setProperty('--poster', 'url("' + shot.firstElementChild.poster + '")');
      if (still) {
        pages[i].removeAttribute('style');
        shot.removeAttribute('style');
        pages[i].prepend(shot);
      } else stage.append(shot);
    });
    if (still) {
      downloads.forEach((controller, video) => {
        controller.abort();
        if (video.src) URL.revokeObjectURL(video.src);
      });
      downloads.clear();
      storyShot.classList.remove('seeking');
      for (const video of document.querySelectorAll('video[src]')) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
    }
    films.forEach(film => { film.sync(); film.update(); });
    queue();
  }
  const entries = new IntersectionObserver(items => {
    for (const item of items) {
      if (!item.isIntersecting) continue;
      if (!reduced.matches) item.target.classList.add('arrive');
      entries.unobserve(item.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.visual, #writing > div, #work > div').forEach(el => entries.observe(el));
  show.addEventListener('focusin', event => {
    const page = event.target.closest('.page');
    if (!page || reduced.matches || !event.target.matches(':focus-visible')) return;
    if (page.parentElement.getBoundingClientRect().top > 0 ||
        page.parentElement.getBoundingClientRect().bottom < stage.offsetHeight) {
      page.parentElement.scrollIntoView({ block: 'start' });
      queue();
    }
  });
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('pageshow', queue);
  document.addEventListener('visibilitychange', queue);
  reduced.addEventListener('change', configure);
  new ResizeObserver(queue).observe(show);
  configure();
})();
