/* Typesetting for every page: balanced headings, no widows.
   CSS text-wrap handles browsers that support it; the non-breaking space
   between the last two words covers the rest and text rendered later. */
(function () {
  var css =
    "h1,h2,h3,h4,h5,h6,.lede,.lead,blockquote{text-wrap:balance}" +
    "p,li,dd,dt,figcaption,label,summary,small,td,th,caption{text-wrap:pretty}";
  var style = document.createElement("style");
  style.setAttribute("data-typeset", "");
  style.textContent = css;
  document.head.appendChild(style);

  var SEL = "h1,h2,h3,h4,h5,h6,p,li,dd,dt,figcaption,blockquote,summary,label,caption,td,th,small";
  var SKIP = "pre,code,textarea,script,style,svg,[data-no-widow]";
  var NBSP = " ";

  function lastText(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var node, last = null;
    while ((node = walker.nextNode())) {
      if (node.nodeValue.trim()) last = node;
    }
    return last;
  }

  function fix(el) {
    if (el.closest(SKIP)) return;
    var text = el.textContent.trim();
    var words = text.split(/\s+/);
    if (words.length < 4) return;
    if (words[words.length - 1].length + words[words.length - 2].length > 34) return;
    var node = lastText(el);
    if (!node) return;
    var v = node.nodeValue;
    var end = v.replace(/\s+$/, "").length;
    var i = end - 1;
    while (i >= 0 && !/\s/.test(v[i])) i--;
    if (i < 0) return; /* last text node is one word; the gap sits outside it */
    if (v[i] === NBSP) return; /* already set */
    node.nodeValue = v.slice(0, i) + NBSP + v.slice(i + 1);
  }

  /* links, buttons and spans count when they lay out as their own block of text */
  var BOXED = "a,button,span";
  function boxed(el) {
    if (el.querySelector(SEL)) return false;
    var d = getComputedStyle(el).display;
    return d !== "inline" && d !== "none" && d !== "contents";
  }

  function run(root) {
    var scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll(SEL).forEach(fix);
    scope.querySelectorAll(BOXED).forEach(function (el) {
      if (!el.closest(SEL) && boxed(el)) fix(el);
    });
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      run(document.body);
    });
  }

  function start() {
    run(document.body);
    new MutationObserver(function (list) {
      for (var k = 0; k < list.length; k++) {
        if (list[k].addedNodes.length) return schedule();
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
