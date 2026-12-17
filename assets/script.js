/* Parallax backgrounds, autoplaying videos, and Wix-style expand-mode lightbox */
(function () {
  // ---------- Parallax ----------
  var layers = [];
  document.querySelectorAll('[data-parallax]').forEach(function (sec) {
    var bg = document.createElement('div');
    bg.className = 'pbg';
    var u = "url('" + sec.getAttribute('data-bg') + "')";
    bg.style.backgroundImage = sec.hasAttribute('data-bg-double') ? u + ',' + u : u;
    sec.insertBefore(bg, sec.firstChild);
    layers.push({ sec: sec, bg: bg });
  });
  var ticking = false;
  function update() {
    var vh = window.innerHeight;
    layers.forEach(function (l) {
      var r = l.sec.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      // progress -1..1 as the section passes through the viewport
      var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      l.bg.style.transform = 'translate3d(0,' + (p * r.height * 0.13).toFixed(1) + 'px,0)';
    });
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();

  // ---------- Videos: play when visible, pause when off screen ----------
  var vids = document.querySelectorAll('video[data-autoplay]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.35 });
    vids.forEach(function (v) { io.observe(v); });
  }
  // Wix video boxes show their controls only on hover
  document.querySelectorAll('video[data-hovercontrols]').forEach(function (v) {
    v.addEventListener('mouseenter', function () { v.controls = true; });
    v.addEventListener('mouseleave', function () { v.controls = false; });
  });

  // ---------- Lightbox ----------
  var lb = document.getElementById('lightbox');
  var lbImg = lb.querySelector('.lb-media img');
  var lbTitle = lb.querySelector('.lb-title');
  var items = [], idx = 0;

  function show(i) {
    idx = (i + items.length) % items.length;
    var it = items[idx];
    lbImg.style.opacity = 0;
    setTimeout(function () {
      lbImg.src = it.getAttribute('href');
      lbTitle.innerHTML = it.getAttribute('data-title') || '';
      lbImg.onload = function () { lbImg.style.opacity = 1; };
    }, items.length > 1 && lb.classList.contains('open') ? 180 : 0);
  }
  function open(list, i) {
    items = list; lb.classList.remove('fs');
    show(i);
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    document.documentElement.style.overflow = 'hidden';
  }
  function close() {
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
  }
  document.querySelectorAll('[data-gallery]').forEach(function (g) {
    var links = Array.prototype.slice.call(g.querySelectorAll('a[href]'));
    links.forEach(function (a, i) {
      a.addEventListener('click', function (ev) { ev.preventDefault(); open(links, i); });
    });
  });
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  lb.querySelector('.lb-expand').addEventListener('click', function () { lb.classList.toggle('fs'); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
  // swipe on touch screens
  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    sx = null;
  });
})();
