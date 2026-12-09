'use strict';
document.querySelectorAll('.r6-arrows button').forEach(function (b) {
  b.addEventListener('click', function () { var r = document.getElementById('r6-row'); r.scrollBy({ left: b.dataset.dir * 340, behavior: 'smooth' }); });
});

(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.getElementById('site-nav');
  var navIndicator = document.querySelector('.nav-indicator');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav .menu a[data-nav]'));
  var sections = ['career', 'stack', 'certs', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  /* 1. Fast hero entrance (h1 is already visible on frame 0) */
  if (reducedMotion) {
    document.body.classList.add('hero-ready');
  } else {
    requestAnimationFrame(function () {
      document.body.classList.add('hero-ready');
    });
  }

  /* 2. Step-by-step reveals: whatever enters together appears one after another (90ms apart) */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(
    '#main h2, .sub-group-h, .t-head, .did li, .stack-col, .cert-group, .contact-primary, .channel-link'));
  reveals.forEach(function (el) { el.classList.add('reveal'); });
  if (reducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealIO = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.style.transitionDelay = (k++ * 90) + 'ms';
        el.classList.add('in');
        /* drop the stagger once shown so hover and focus effects stay instant */
        el.addEventListener('transitionend', function () { el.style.transitionDelay = ''; }, { once: true });
        revealIO.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -10% 0px' });

    reveals.forEach(function (el) { revealIO.observe(el); });
  }

  /* 3. Nav active indicator positioning */
  var currentNavId = null;
  function updateNavIndicator(activeId) {
    currentNavId = activeId;
    var activeLink = null;
    navLinks.forEach(function (a) {
      var match = a.getAttribute('data-nav') === activeId;
      a.setAttribute('aria-current', match ? 'true' : 'false');
      if (match) activeLink = a;
    });

    if (!navIndicator) return;
    if (!activeLink) {
      navIndicator.style.opacity = '0';
      return;
    }
    var menuRect = activeLink.parentElement.getBoundingClientRect();
    var linkRect = activeLink.getBoundingClientRect();
    var inset = window.innerWidth <= 640 ? 7 : 11;
    var left = linkRect.left - menuRect.left + inset;
    var width = Math.max(8, linkRect.width - inset * 2);
    navIndicator.style.opacity = '1';
    navIndicator.style.transform = 'translateX(' + left.toFixed(1) + 'px) scaleX(' + width.toFixed(1) + ')';
  }

  /* 4. Stack 4-column spotlight focus (hover, keyboard, touch toggle) */
  var stackGrid = document.getElementById('stack-grid');
  var stackCols = stackGrid ? Array.prototype.slice.call(stackGrid.querySelectorAll('.stack-col')) : [];
  var lockedStackCol = null;

  function focusStackCol(col) {
    stackCols.forEach(function (c) { c.classList.toggle('is-focused', c === col); });
    if (stackGrid) stackGrid.classList.toggle('has-focus', Boolean(col));
  }

  stackCols.forEach(function (col) {
    col.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse' && !lockedStackCol) focusStackCol(col);
    });
    col.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse' && !lockedStackCol) focusStackCol(null);
    });
    col.addEventListener('focus', function () {
      focusStackCol(col);
    });
    col.addEventListener('blur', function () {
      if (!lockedStackCol) focusStackCol(null);
    });
    col.addEventListener('click', function () {
      if (lockedStackCol === col) {
        lockedStackCol = null;
        focusStackCol(null);
      } else {
        lockedStackCol = col;
        focusStackCol(col);
      }
    });
  });

  document.addEventListener('click', function (e) {
    if (lockedStackCol && stackGrid && !stackGrid.contains(e.target)) {
      lockedStackCol = null;
      focusStackCol(null);
    }
  });

  /* 5. Timeline progress rails */
  var timelines = Array.prototype.slice.call(document.querySelectorAll('[data-timeline]'));

  /* 6. Unified rAF scroll choreography (60/120fps on iPad Safari) */
  var ticking = false;
  function onScrollFrame() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    var vh = window.innerHeight;

    /* Subtle header border once scrolled */
    if (nav) nav.classList.toggle('on-light', y > 8);

    /* Timeline rail fill */
    if (!reducedMotion) {
      timelines.forEach(function (tl) {
        var fill = tl.querySelector('.timeline-fill');
        if (!fill) return;
        var rect = tl.getBoundingClientRect();
        var start = vh * 0.78;
        var progress = (start - rect.top) / Math.max(1, rect.height + vh * 0.14);
        progress = Math.min(1, Math.max(0, progress));
        fill.style.transform = 'scaleY(' + progress.toFixed(3) + ')';
      });
    }

    /* Main section scroll-spy */
    var activeSection = null;
    if (y + vh >= document.documentElement.scrollHeight - 24) {
      activeSection = sections.length ? sections[sections.length - 1].id : null;
    } else if (sections.length) {
      var trigger = vh * 0.36;
      for (var i = 0; i < sections.length; i++) {
        var r = sections[i].getBoundingClientRect();
        if (r.top <= trigger) activeSection = sections[i].id;
      }
    }
    if (activeSection !== currentNavId) {
      updateNavIndicator(activeSection);
    }
  }

  function requestTick() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', function () {
    requestTick();
    if (currentNavId) updateNavIndicator(currentNavId);
  }, { passive: true });

  onScrollFrame();

})();

/* Diagram cards run only while on screen; frozen mid-way for reduced motion. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = document.querySelectorAll('.r6-card');
  cards.forEach(function (c) { c.querySelector('svg').pauseAnimations(); c.classList.add('off'); });
  if (reduce) { cards.forEach(function (c) { c.querySelector('svg').setCurrentTime(6); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var svg = e.target.querySelector('svg');
      if (e.isIntersecting) { svg.unpauseAnimations(); e.target.classList.remove('off'); }
      else { svg.pauseAnimations(); e.target.classList.add('off'); }
    });
  });
  cards.forEach(function (c) { io.observe(c); });
})();
