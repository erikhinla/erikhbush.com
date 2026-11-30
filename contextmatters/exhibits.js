(function () {
  var R = window.CM_EX || {};
  var lb = document.getElementById('lb'), img = document.getElementById('lb-img'), vid = document.getElementById('lb-vid');
  var cap = document.getElementById('lb-cap'), pos = document.getElementById('lb-pos'), note = document.getElementById('lb-note');
  var nav = document.getElementById('lb-nav'), pdf = document.getElementById('lb-pdf'), zoom = document.getElementById('lb-zoom');
  var stage = document.getElementById('lb-stage');
  var cur = null, curId = '', page = 1, last = null;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function src(d, i) { return d.base + pad(i) + d.ext; }
  function media(f) { return (window.REVIEW_MEDIA && window.REVIEW_MEDIA[f]) || '/assets/' + f; }
  function setHash(h) { history.replaceState(null, '', h ? '#' + h : location.pathname + location.search); }
  function show() {
    var d = cur;
    img.onerror = function () { pos.textContent = 'Page unavailable'; };
    img.src = src(d, page);
    img.alt = d.title + ', page ' + page + ' of ' + d.n;
    pos.textContent = pad(page) + ' / ' + pad(d.n);
    note.textContent = d.notes[page] || d.note || '';
    document.getElementById('lb-prev').disabled = page === 1;
    document.getElementById('lb-next').disabled = page === d.n;
    stage.scrollTo(0, 0);
    setHash('hang-' + curId + (page > 1 ? '-p' + page : ''));
    if (page < d.n) { var pre = new Image(); pre.src = src(d, page + 1); }
  }
  function setZoom(on) { stage.classList.toggle('zoomed', on); zoom.setAttribute('aria-pressed', String(on)); zoom.textContent = on ? 'Fit' : 'Zoom'; }
  function open(id, p, from) {
    var d = R[id]; if (!d) return;
    last = from || document.activeElement; cur = d; curId = id; page = 1;
    lb.hidden = false; lb.classList.add('on'); document.body.style.overflow = 'hidden';
    setZoom(false);
    if (d.kind === 'film') {
      cap.textContent = d.title + ' · ' + d.claim;
      img.hidden = true; vid.hidden = false; nav.hidden = true; zoom.hidden = true; pdf.hidden = true; note.hidden = true;
      vid.src = media(d.file); vid.play().catch(function () {});
      setHash('hang-' + id);
    } else {
      cap.textContent = d.title;
      vid.pause(); vid.removeAttribute('src'); vid.hidden = true; img.hidden = false; nav.hidden = false; zoom.hidden = false; note.hidden = false;
      if (d.pdf) { pdf.hidden = false; pdf.href = d.pdf.href; pdf.textContent = 'PDF · ' + d.pdf.size; } else { pdf.hidden = true; }
      page = Math.min(Math.max(p || 1, 1), d.n);
      show();
    }
    document.getElementById('lb-close').focus();
  }
  function close() {
    lb.classList.remove('on'); lb.hidden = true; document.body.style.overflow = '';
    vid.pause(); vid.removeAttribute('src'); vid.load();
    setHash('exhibits');
    if (last && last.focus) last.focus();
    cur = null;
  }
  function step(n) { if (!cur || cur.kind !== 'deck') return; page = Math.min(Math.max(page + n, 1), cur.n); show(); }
  function parse(h) {
    var m = /^#hang-(.+?)(?:-p(\d+))?$/.exec(h || '');
    if (!m) return null;
    var id = m[1];
    if (!R[id] && /-p\d+$/.test(h)) return null;
    return R[id] ? { id: id, p: m[2] ? +m[2] : 1 } : null;
  }
  document.querySelectorAll('.tile').forEach(function (b) { b.addEventListener('click', function () { open(b.dataset.id, 1, b); }); });
  document.querySelectorAll('[data-open]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); var p = parse('#hang-' + a.dataset.open); if (p) open(p.id, p.p, a); });
  });
  document.getElementById('lb-close').addEventListener('click', close);
  document.getElementById('lb-prev').addEventListener('click', function () { step(-1); });
  document.getElementById('lb-next').addEventListener('click', function () { step(1); });
  zoom.addEventListener('click', function () { setZoom(!stage.classList.contains('zoomed')); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target === stage) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(lb.querySelectorAll('button,a[href],video[controls]'), function (x) { return !x.hidden && !x.disabled && x.offsetParent !== null; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  function fromHash() {
    var p = parse(location.hash);
    if (!p) {
      if (/^#hang-/.test(location.hash)) { var s = document.getElementById('exhibits'); if (s) s.scrollIntoView(); }
      return;
    }
    var t = document.getElementById('hang-' + p.id);
    if (t) t.scrollIntoView({ block: 'center' });
    open(p.id, p.p, t);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
