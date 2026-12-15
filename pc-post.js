/* Page scroll drives the text inside the laptop screen. */
(function () {
  var stage = document.querySelector('[data-pc-stage]');
  if (!stage) return;
  var pin = stage.querySelector('[data-pc-pin]');
  var device = stage.querySelector('[data-pc-device]');
  var photo = stage.querySelector('[data-pc-photo]');
  var screen = stage.querySelector('[data-pc-screen]');
  var flow = stage.querySelector('[data-pc-flow]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var extra = 0;
  var frame = 0;

  function fractions() {
    var style = getComputedStyle(device);
    var sx = parseFloat(style.getPropertyValue('--pc-sx'));
    var sy = parseFloat(style.getPropertyValue('--pc-sy'));
    var sw = parseFloat(style.getPropertyValue('--pc-sw'));
    var sh = parseFloat(style.getPropertyValue('--pc-sh'));
    if (![sx, sy, sw, sh].every(function (n) { return n > 0 && n < 1; })) {
      return { x: 0.088542, y: 0.142442, w: 0.820833, h: 0.710756 };
    }
    return { x: sx, y: sy, w: sw, h: sh };
  }

  function plain() {
    stage.classList.remove('is-linked');
    pin.style.cssText = '';
    photo.style.cssText = '';
    screen.style.cssText = '';
    flow.style.cssText = '';
    stage.style.cssText = '';
    document.documentElement.classList.add('pc-ready');
  }

  function place() {
    var dw = device.clientWidth;
    var dh = device.clientHeight;
    var iw = photo.naturalWidth;
    var ih = photo.naturalHeight;
    if (!dw || !dh || !iw || !ih) return false;
    var box = fractions();
    var mobile = dw < 760;
    var photoBox;
    var glass;
    if (!mobile) {
      var scale = Math.min(dw / iw, dh / ih);
      var fw = iw * scale;
      var fh = ih * scale;
      var left = (dw - fw) / 2;
      var top = (dh - fh) / 2;
      photoBox = { left: left, top: top, w: fw, h: fh };
      glass = {
        left: left + box.x * fw,
        top: top + box.y * fh,
        w: box.w * fw,
        h: box.h * fh
      };
    } else {
      var peekTop = 5;
      var peekBottom = 9;
      glass = {
        left: 0,
        top: peekTop,
        w: dw,
        h: Math.max(80, dh - peekTop - peekBottom)
      };
      var scaleH = glass.h / (box.h * ih);
      var fwM = iw * scaleH;
      var fhM = ih * scaleH;
      var screenW = box.w * fwM;
      photoBox = {
        left: (dw - screenW) / 2 - box.x * fwM,
        top: glass.top - box.y * fhM,
        w: fwM,
        h: fhM
      };
    }
    if (glass.w < 180 || glass.h < 140) return false;
    photo.style.left = photoBox.left + 'px';
    photo.style.top = photoBox.top + 'px';
    photo.style.width = photoBox.w + 'px';
    photo.style.height = photoBox.h + 'px';
    screen.style.left = glass.left + 'px';
    screen.style.top = glass.top + 'px';
    screen.style.width = glass.w + 'px';
    screen.style.height = glass.h + 'px';
    return true;
  }

  function sync() {
    if (!stage.classList.contains('is-linked')) return;
    var rect = stage.getBoundingClientRect();
    var view = window.innerHeight;
    var scrolled = Math.min(extra, Math.max(0, -rect.top));
    pin.style.height = view + 'px';
    pin.style.left = '0';
    pin.style.width = '100%';
    if (rect.top > 0) {
      pin.style.position = 'absolute';
      pin.style.top = '0';
      pin.style.bottom = 'auto';
    } else if (rect.bottom < view - 0.5) {
      pin.style.position = 'absolute';
      pin.style.top = 'auto';
      pin.style.bottom = '0';
    } else {
      pin.style.position = 'fixed';
      pin.style.top = '0';
      pin.style.bottom = 'auto';
    }
    flow.style.transform = 'translate3d(0,' + (-scrolled) + 'px,0)';
  }

  function measure() {
    if (reduce.matches) {
      plain();
      return;
    }
    stage.classList.add('is-linked');
    pin.style.position = 'absolute';
    pin.style.top = '0';
    pin.style.left = '0';
    pin.style.width = '100%';
    pin.style.height = window.innerHeight + 'px';
    stage.style.height = window.innerHeight + 'px';
    if (!place()) {
      plain();
      return;
    }
    extra = Math.max(0, Math.round(flow.scrollHeight - screen.clientHeight));
    stage.style.height = (window.innerHeight + extra) + 'px';
    document.documentElement.classList.add('pc-ready');
    sync();
  }

  function onScroll() {
    if (frame) return;
    frame = window.requestAnimationFrame(function () {
      frame = 0;
      sync();
    });
  }

  function reveal(el) {
    if (!el || !stage.classList.contains('is-linked') || !flow.contains(el)) return;
    var top = el.getBoundingClientRect().top - flow.getBoundingClientRect().top;
    var target = Math.max(0, Math.min(extra, top - screen.clientHeight * 0.22));
    var stageTop = stage.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, stageTop + target);
    sync();
  }

  flow.addEventListener('focusin', function (event) {
    reveal(event.target);
  });

  function fromHash() {
    if (!location.hash) return;
    var id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (err) { return; }
    reveal(document.getElementById(id));
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); }, { passive: true });
  window.addEventListener('hashchange', fromHash);
  if (reduce.addEventListener) reduce.addEventListener('change', measure);

  function start() {
    if (reduce.matches) {
      plain();
      return;
    }
    if (!photo.complete || !photo.naturalWidth) {
      photo.addEventListener('load', start, { once: true });
      photo.addEventListener('error', plain, { once: true });
      return;
    }
    measure();
    fromHash();
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (stage.classList.contains('is-linked')) measure();
    });
  }

  start();
})();
