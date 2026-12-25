/* ------------------------------------------------------------------
   Auliya Ulil - motion layer (behaviour)
   01 bloom from origin · 02 connected progress · 03 skeleton to content
   05 elastic overscroll · 07 hold to confirm · 08 selection toolbar
   09 particle burst. No dependencies, no layout change.
   idham.dev, December 2026.
------------------------------------------------------------------- */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(pointer: fine)').matches;

  /* ---------------- 03 · skeleton to content ---------------- */
  function host(img) {
    var p = img.parentElement;
    while (p && p !== document.body) {
      var c = ' ' + (p.className || '') + ' ';
      if (/ frame | art | strip | plate | gal | prof-card | hero-card | closing-card /.test(c)) return p;
      p = p.parentElement;
    }
    return img.parentElement;
  }
  function watch(img) {
    var h = host(img);
    if (img.complete && img.naturalWidth > 0) { img.classList.add('m-in'); return; }
    img.classList.add('m-fade');
    if (h) h.classList.add('m-skel');
    function done() {
      img.classList.add('m-in');
      img.classList.remove('m-fade');
      if (h) { h.classList.remove('m-skel'); }
    }
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
    if (img.loading === 'lazy' && img.getAttribute('decoding') === null) img.setAttribute('decoding', 'async');
  }
  Array.prototype.forEach.call(document.querySelectorAll('main img, .foot img'), watch);

  /* ---------------- 01 + 02 · steps: connector fill and bloom ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-steps]'), function (root) {
    root.classList.add('m-steps');
    var items = root.querySelectorAll('.step-list li');
    var btns = root.querySelectorAll('[role=tab]');
    var panels = root.querySelectorAll('.step-panel');
    var stage = root.querySelector('.step-panels') || root;

    function paint(n) {
      for (var i = 0; i < items.length; i++) items[i].classList.toggle('m-done', i < n);
    }

    function bloom(panel, x, y) {
      if (!panel || reduce) return;
      var r = panel.getBoundingClientRect();
      var bx = (typeof x === 'number' ? x : r.left + r.width / 2) - r.left;
      var by = (typeof y === 'number' ? y : r.top + r.height * 0.2) - r.top;
      /* the origin can sit outside the panel (the step row is in the left column),
         so the final radius is the distance to the farthest corner, not a percentage */
      var far = Math.max(
        Math.sqrt(bx * bx + by * by),
        Math.sqrt((r.width - bx) * (r.width - bx) + by * by),
        Math.sqrt(bx * bx + (r.height - by) * (r.height - by)),
        Math.sqrt((r.width - bx) * (r.width - bx) + (r.height - by) * (r.height - by))
      ) * 1.03;
      panel.style.setProperty('--bx', bx + 'px');
      panel.style.setProperty('--by', by + 'px');
      panel.style.setProperty('--br', Math.ceil(far) + 'px');
      panel.classList.remove('m-bloom');
      void panel.offsetWidth;
      panel.classList.add('m-bloom');
      if (!panel.getAttribute('data-bloom-bound')) {
        panel.setAttribute('data-bloom-bound', '1');
        panel.addEventListener('animationend', function (ev) {
          if (ev.animationName === 'm-bloom') panel.classList.remove('m-bloom');
        });
      }
    }

    function current() {
      for (var i = 0; i < btns.length; i++) if (btns[i].getAttribute('aria-selected') === 'true') return i;
      return 0;
    }

    function sync(x, y) {
      var n = current();
      paint(n);
      bloom(panels[n], x, y);
    }

    Array.prototype.forEach.call(btns, function (b, i) {
      b.addEventListener('click', function (e) {
        sync(e.clientX, e.clientY);
      });
      b.addEventListener('keydown', function (e) {
        var k = e.key;
        if (k === 'Enter' || k === ' ' || k === 'ArrowDown' || k === 'ArrowUp' || k === 'ArrowLeft' || k === 'ArrowRight') {
          var r = b.getBoundingClientRect();
          setTimeout(function () { sync(r.left + r.width / 2, r.top + r.height / 2); }, 0);
        }
      });
    });

    paint(current());
    if (stage) stage.setAttribute('data-motion', 'steps');
  });

  /* ---------------- 05 · elastic overscroll on the materials strip ---------------- */
  Array.prototype.forEach.call(document.querySelectorAll('.strip'), function (strip) {
    if (reduce) return;
    strip.classList.add('m-elastic');
    var startX = 0, startY = 0, dx = 0, live = false, axis = 0;
    var LIMIT = 96, RES = 0.34;

    function set(v) {
      dx = v;
      strip.style.setProperty('--m-drag', dx.toFixed(1) + 'px');
    }
    function down(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      live = true; axis = 0; startX = e.clientX; startY = e.clientY; dx = 0;
      strip.classList.remove('m-release');
      strip.classList.add('m-dragging');
    }
    function move(e) {
      if (!live) return;
      var ax = e.clientX - startX, ay = e.clientY - startY;
      if (!axis) {
        if (Math.abs(ax) < 6 && Math.abs(ay) < 6) return;
        axis = Math.abs(ax) > Math.abs(ay) ? 1 : 2;
        if (axis === 2) { live = false; strip.classList.remove('m-dragging'); return; }
      }
      e.preventDefault();
      var over = Math.sign(ax) * Math.min(LIMIT, Math.abs(ax)) * RES;
      set(over);
    }
    function up() {
      if (!live) return;
      live = false;
      strip.classList.remove('m-dragging');
      strip.classList.add('m-release');
      set(0);
      setTimeout(function () { strip.classList.remove('m-release'); }, 700);
    }
    strip.addEventListener('pointerdown', down);
    strip.addEventListener('pointermove', move, { passive: false });
    strip.addEventListener('pointerup', up);
    strip.addEventListener('pointercancel', up);
    strip.addEventListener('pointerleave', up);
  });

  /* ---------------- 07 + 09 · hold to confirm, then particle burst ---------------- */
  function burst(host) {
    if (reduce || !host) return;
    var b = document.createElement('span');
    b.className = 'm-burst';
    for (var i = 0; i < 10; i++) {
      var d = document.createElement('i');
      var a = (Math.PI * 2 * i) / 10 + Math.random() * 0.4;
      var r = 22 + Math.random() * 20;
      d.style.setProperty('--dx', (Math.cos(a) * r).toFixed(1) + 'px');
      d.style.setProperty('--dy', (Math.sin(a) * r - 6).toFixed(1) + 'px');
      d.style.animationDelay = (i * 8) + 'ms';
      b.appendChild(d);
    }
    host.appendChild(b);
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 620);
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-hold]'), function (el) {
    var href = el.getAttribute('href') || '';
    var HOLD = 1200;
    var fill = document.createElement('span');
    fill.className = 'm-hold-fill';
    el.insertBefore(fill, el.firstChild);
    var hint = document.createElement('span');
    hint.className = 'm-hold-hint';
    hint.textContent = el.getAttribute('data-hold-hint') || 'Tahan 1,2 detik';
    el.appendChild(hint);

    var label = el.querySelector('.m-hold-label') || el.querySelector('span:not(.m-hold-hint):not(.m-hold-fill)');
    var original = label ? label.innerHTML : null;
    var t0 = 0, raf = 0, done = false, armed = false;

    function frame() {
      var p = Math.min(1, (Date.now() - t0) / HOLD);
      el.style.setProperty('--m-p', p.toFixed(3));
      if (p < 1) { raf = requestAnimationFrame(frame); } else { complete(); }
    }
    function start() {
      if (done || reduce) return;
      armed = true;
      el.classList.remove('m-cancel', 'm-done');
      el.classList.add('m-holding', 'm-hint');
      t0 = Date.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }
    function cancel() {
      if (done || !armed) return;
      armed = false;
      cancelAnimationFrame(raf);
      el.classList.remove('m-holding');
      el.classList.add('m-cancel');
      el.style.setProperty('--m-p', '0');
      setTimeout(function () { el.classList.remove('m-cancel'); }, 340);
      setTimeout(function () { if (!done) el.classList.remove('m-hint'); }, 1400);
    }
    function complete() {
      done = true;
      armed = false;
      el.classList.remove('m-holding');
      el.classList.add('m-done');
      el.style.setProperty('--m-p', '1');
      if (label) label.innerHTML = el.getAttribute('data-hold-done') || 'Membuka WhatsApp';
      burst(el.parentElement);
      setTimeout(function () { if (href) window.location.href = href; }, 380);
    }

    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      start();
    });
    el.addEventListener('pointerup', cancel);
    el.addEventListener('pointerleave', cancel);
    el.addEventListener('pointercancel', cancel);
    el.addEventListener('click', function (e) {
      if (reduce) return;
      e.preventDefault();
      if (!done) { el.classList.add('m-hint'); setTimeout(function () { if (!armed) el.classList.remove('m-hint'); }, 1600); }
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { done = true; }
    });
    el.addEventListener('mouseenter', function () { if (!done) el.classList.add('m-hint'); });
    el.addEventListener('mouseleave', function () { if (!armed) el.classList.remove('m-hint'); });
    if (label) label.classList.add('m-hold-label');
    if (original === null) el.setAttribute('aria-label', 'Tahan 1,2 detik untuk membuka WhatsApp');
  });

  /* ---------------- 08 · selection-aware toolbar ---------------- */
  (function () {
    if (!fine || reduce) return;
    var bar = document.createElement('div');
    bar.className = 'm-selbar';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Aksi teks terpilih');
    bar.innerHTML = '<button type="button" data-act="copy">Salin</button><span class="m-sep"></span><button type="button" data-act="share">Bagikan</button>';
    document.body.appendChild(bar);
    var lastText = '';

    function hide() { bar.classList.remove('m-on'); }

    function place() {
      var s = window.getSelection();
      if (!s || s.isCollapsed || s.rangeCount === 0) { hide(); return; }
      var text = String(s).trim();
      if (text.length < 6) { hide(); return; }
      var node = s.anchorNode;
      var el = node && (node.nodeType === 1 ? node : node.parentElement);
      if (!el || !el.closest('main')) { hide(); return; }
      var r = s.getRangeAt(0).getBoundingClientRect();
      if (!r.width || !r.height) { hide(); return; }
      lastText = text;
      var left = Math.min(Math.max(r.left + r.width / 2, 96), window.innerWidth - 96);
      bar.classList.toggle('m-below', r.top < 76);
      bar.style.left = left + 'px';
      bar.style.top = (r.top < 76 ? r.bottom : r.top) + 'px';
      bar.classList.add('m-on');
    }

    bar.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'copy') {
        if (navigator.clipboard) navigator.clipboard.writeText(lastText);
        else { var t = document.createElement('textarea'); t.value = lastText; document.body.appendChild(t); t.select(); document.execCommand('copy'); document.body.removeChild(t); }
        b.textContent = 'Tersalin';
        setTimeout(function () { b.textContent = 'Salin'; hide(); }, 900);
      } else {
        if (navigator.share) navigator.share({ text: lastText }).catch(function () {});
        else {
          if (navigator.clipboard) navigator.clipboard.writeText(lastText);
          b.textContent = 'Tersalin';
          setTimeout(function () { b.textContent = 'Bagikan'; hide(); }, 900);
        }
      }
    });
    document.addEventListener('mouseup', function () { setTimeout(place, 10); });
    document.addEventListener('keyup', function (e) { if (e.shiftKey || e.key === 'Escape') setTimeout(place, 10); });
    document.addEventListener('scroll', hide, { passive: true });
    document.addEventListener('selectionchange', function () {
      var s = window.getSelection();
      if (!s || s.isCollapsed) hide();
    });
  })();
})();

/* ---------------- 12 · page to page: prefetch the next page ---------------- */
(function () {
  var seen = {};
  function prefetch(href) {
    if (!href || seen[href]) return;
    seen[href] = 1;
    var l = document.createElement('link');
    l.rel = 'prefetch';
    l.as = 'document';
    l.href = href;
    document.head.appendChild(l);
  }
  Array.prototype.forEach.call(document.querySelectorAll('a[href$=".html"], a[href*=".html#"]'), function (a) {
    var go = function () { prefetch(a.href); };
    a.addEventListener('pointerenter', go, { passive: true });
    a.addEventListener('focus', go, { passive: true });
    a.addEventListener('pointerdown', go, { passive: true });
  });
})();

/* ---------------- round 2 · scroll entry and parallax ---------------- */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  document.documentElement.classList.add("m-anim");
  var groups = [
    [".crumb", 0],
    [".page-head > *", 80],
    [".hero-copy > *", 95],
    [".hero-card", 0],
    [".head > *", 80],
    [".facts > div", 60],
    [".svc", 80],
    [".after > *", 70],
    [".step-left > *", 90],
    [".step-panels", 0],
    [".gal > *", 90],
    [".strip > li", 45],
    [".faq details", 55],
    [".dark-head > *", 80],
    [".prof > *", 90],
    [".prof dl > div", 45],
    [".plist .row", 70],
    [".contact > *", 90],
    [".cblock", 0],
    [".closing > .wrap > *", 80],
    [".closing-card", 0],
    [".closing-meta", 0],
    [".fcols > .fcol", 70],
    [".fmark", 0]
  ];
  var targets = [];
  groups.forEach(function (g) {
    var els = document.querySelectorAll(g[0]);
    Array.prototype.forEach.call(els, function (el, i) {
      if (el.classList.contains("m-rise")) return;
      el.classList.add("m-rise");
      if (i) el.style.setProperty("--m-d", Math.min(i * g[1], 420) + "ms");
      targets.push(el);
    });
  });
  if (!targets.length) return;
  if (!("IntersectionObserver" in window)) {
    targets.forEach(function (t) { t.classList.add("m-rise-in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("m-rise-in"); io.unobserve(e.target); }
    });
  /* threshold 0, not 0.1: the footer wordmark is taller than the viewport and could
     never reach a 10% ratio, so it stayed at opacity 0 on every page */
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
  requestAnimationFrame(function () {
    var vh = window.innerHeight || 800;
    targets.forEach(function (t) {
      if (t.getBoundingClientRect().top < vh * 0.94) t.classList.add("m-rise-in");
      else io.observe(t);
    });
  });
  /* safety sweep: the observer alone can leave an element hidden (the -6% bottom
     margin at the very end of a page, a document that grows as images load, a
     restored scroll position), so anything already on screen is revealed here */
  var sweeping = false;
  function sweep() {
    sweeping = false;
    var vh = window.innerHeight || 800;
    targets.forEach(function (t) {
      if (!t.classList.contains("m-rise-in") && t.getBoundingClientRect().top < vh * 0.96) {
        t.classList.add("m-rise-in");
        io.unobserve(t);
      }
    });
  }
  function queueSweep() {
    if (sweeping) return;
    sweeping = true;
    requestAnimationFrame(sweep);
  }
  addEventListener("scroll", queueSweep, { passive: true });
  addEventListener("resize", queueSweep);
  addEventListener("load", queueSweep);
  setTimeout(queueSweep, 2400);

  var shots = [].slice.call(document.querySelectorAll(".gal .frame img"));
  if (shots.length) {
    var tick = false;
    var run = function () {
      tick = false;
      var vh = window.innerHeight || 800;
      shots.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        var c = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.setProperty("--m-py", (Math.max(-1, Math.min(1, c)) * -10).toFixed(1) + "px");
      });
    };
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }
})();
