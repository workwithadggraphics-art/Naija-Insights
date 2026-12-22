// Site banners: edit this list to add, change or remove banners
const BANNER_SECONDS = 5; // how long each banner stays on screen

const SITE_BANNERS = [
  {
    img: '/banners/xmasbanner.jpeg',
    mobile: '',                 // optional mobile image, e.g. '/banners/promo1-mobile.jpg'
    link: 'index.html',    // optional
    alt: 'Merry Christmas',
    slot: 'both',               // 'home', 'article' or 'both'
    from: '2026-12-25',                   // optional start date, e.g. '2026-12-20'
    to: '2026-12-26'                      // optional end date, e.g. '2026-12-31'
  },
  {
    img: '/banners/design1.jpg',
    mobile: '',                 // optional mobile image, e.g. '/banners/promo1-mobile.jpg'
    link: 'index.html',    // optional
    alt: 'Stay Updated',
    slot: 'both',               // 'home', 'article' or 'both'
    from: '',                   // optional start date, e.g. '2026-12-20'
    to: ''                      // optional end date, e.g. '2026-12-31'
  },
  {
    img: '/banners/design2.jpg',
    mobile: '',
    link: 'article.html',
    alt: 'Read Latest News',
    slot: 'both',
    from: '',
    to: ''
  },
 {
    img: '/banners/design3.jpg',
    mobile: '',
    link: 'article.html',
    alt: 'Read Latest News',
    slot: 'both',
    from: '',
    to: ''
  }
];

(function () {
  var css = document.createElement('style');
  css.textContent =
    '#bannerHome1,#bannerArticle1{max-width:960px;}' +
    '.bn-wrap{position:relative;overflow:hidden;border-radius:10px;aspect-ratio:3/1;touch-action:pan-y;background:#e5e7eb;}' +
    '.bn-track{display:flex;height:100%;transition:transform .5s ease;}' +
    '.bn-slide{flex:0 0 100%;height:100%;display:block;}' +
    '.bn-wrap .bn-slide img{width:100%;height:100%;object-fit:cover;display:block;border-radius:0;}' +
    '.bn-dots{position:absolute;left:0;right:0;bottom:8px;display:flex;justify-content:center;gap:6px;}' +
    '.bn-dot{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.6);border:0;padding:0;cursor:pointer;box-shadow:0 0 3px rgba(0,0,0,.5);}' +
    '.bn-dot.on{background:#fff;width:18px;border-radius:4px;}';
  document.head.appendChild(css);

  var today = new Date().toISOString().slice(0, 10);
  var slots = { home: 'bannerHome1', article: 'bannerArticle1' };

  Object.keys(slots).forEach(function (page) {
    var el = document.getElementById(slots[page]);
    if (!el) return;

    var live = SITE_BANNERS.filter(function (b) {
      return (b.slot === 'both' || b.slot === page) &&
             (!b.from || today >= b.from) &&
             (!b.to || today <= b.to);
    });
    if (!live.length) return;

    var slides = live.map(function (b) {
      var pic = '<picture>' +
        (b.mobile ? '<source media="(max-width:600px)" srcset="' + b.mobile + '">' : '') +
        '<img src="' + b.img + '" alt="' + (b.alt || '') + '" draggable="false"></picture>';
      if (b.link) {
        var ext = /^https?:/.test(b.link);
        return '<a class="bn-slide" href="' + b.link + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + pic + '</a>';
      }
      return '<div class="bn-slide">' + pic + '</div>';
    }).join('');

    var many = live.length > 1;
    el.innerHTML = '<div class="bn-wrap"><div class="bn-track">' + slides + '</div>' +
      (many ? '<div class="bn-dots">' + live.map(function (_, n) {
        return '<button class="bn-dot' + (n === 0 ? ' on' : '') + '" aria-label="Banner ' + (n + 1) + '"></button>';
      }).join('') + '</div>' : '') + '</div>';
    if (!many) return;

    var wrap = el.querySelector('.bn-wrap');
    var track = el.querySelector('.bn-track');
    var dots = el.querySelectorAll('.bn-dot');
    var i = 0, timer = null, startX = 0, moved = false;

    function show(n) {
      i = (n + live.length) % live.length;
      track.style.transform = 'translateX(-' + (i * 100) + '%)';
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function play() {
      stop();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timer = setInterval(function () { show(i + 1); }, BANNER_SECONDS * 1000);
    }

    dots.forEach(function (d, k) {
      d.addEventListener('click', function () { show(k); play(); });
    });
    wrap.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX; moved = false; stop();
    }, { passive: true });
    wrap.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { moved = true; show(dx < 0 ? i + 1 : i - 1); }
      play();
    });
    wrap.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); moved = false; }
    });
    wrap.addEventListener('mouseenter', stop);
    wrap.addEventListener('mouseleave', play);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stop(); } else { play(); }
    });
    play();
  });
})();
