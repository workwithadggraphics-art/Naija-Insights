// Popup flyers: edit this list to add, change or remove popups
const SITE_POPUPS = [
  {
    id: 'new year',          // unique name, used to remember who has seen it
    img: '/popups/ninewyearpp.jpeg',
    link: '',                   // optional: where the flyer goes when tapped
    alt: 'Happy new year from Naijainsights',
    from: '2027-01-01',              // 'MM-DD' repeats every year, 'YYYY-MM-DD' is one time
    to: '2027-01-03',
    show: 'always',              // 'daily', 'once' (once per year) or 'always'
    delay: 2,                   // seconds before it appears
    pages: ['home']             // 'home' and/or 'article'
  }
];

(function () {
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var now = new Date();
  var today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
  var page = location.pathname.indexOf('article') > -1 ? 'article' : 'home';

  function inRange(p) {
    var yearly = (p.from && p.from.length === 5) || (p.to && p.to.length === 5);
    var d = yearly ? today.slice(5) : today;
    return (!p.from || d >= p.from) && (!p.to || d <= p.to);
  }
  function seen(p) {
    try {
      var v = localStorage.getItem('pop_' + p.id);
      if (!v || p.show === 'always') return false;
      return p.show === 'once' ? v === today.slice(0, 4) : v === today;
    } catch (e) { return false; }
  }
  function mark(p) {
    try { localStorage.setItem('pop_' + p.id, p.show === 'once' ? today.slice(0, 4) : today); } catch (e) {}
  }

  var force = new URLSearchParams(location.search).get('popup');
  var list = force
    ? SITE_POPUPS.filter(function (p) { return p.id === force; })
    : SITE_POPUPS.filter(function (p) {
        return (p.pages || ['home']).indexOf(page) > -1 && inRange(p) && !seen(p);
      });
  if (!list.length) return;
  var p = list[0];

  var css = document.createElement('style');
  css.textContent =
    '.pf-overlay{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.72);opacity:0;transition:opacity .3s;}' +
    '.pf-overlay.pf-on{opacity:1;}' +
    '.pf-box{display:flex;flex-direction:column;align-items:center;gap:18px;transform:scale(.88) translateY(14px);transition:transform .35s cubic-bezier(.2,1.2,.4,1);}' +
    '.pf-on .pf-box{transform:none;}' +
    '.pf-card{display:block;border-radius:22px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.5);line-height:0;}' +
    '.pf-card img{display:block;width:auto;height:auto;max-width:min(88vw,420px);max-height:calc(100vh - 150px);}' +
    '.pf-close{width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,255,255,.9);background:rgba(0,0,0,.35);color:#fff;font-size:1.2rem;cursor:pointer;display:flex;align-items:center;justify-content:center;}' +
    '@media (prefers-reduced-motion:reduce){.pf-overlay,.pf-box{transition:none;}}';
  document.head.appendChild(css);

  var pre = new Image();
  pre.onload = function () {
    setTimeout(function () {
      var ext = /^https?:/.test(p.link || '');
      var img = '<img src="' + p.img + '" alt="' + (p.alt || '') + '">';
      var card = p.link
        ? '<a class="pf-card" href="' + p.link + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + img + '</a>'
        : '<div class="pf-card">' + img + '</div>';
      var ov = document.createElement('div');
      ov.className = 'pf-overlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', p.alt || 'Announcement');
      ov.innerHTML = '<div class="pf-box">' + card + '<button class="pf-close" aria-label="Close">✕</button></div>';
      document.body.appendChild(ov);
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(function () { ov.classList.add('pf-on'); });
      mark(p);

      function close() {
        ov.classList.remove('pf-on');
        document.body.style.overflow = '';
        document.removeEventListener('keydown', onKey);
        setTimeout(function () { ov.remove(); }, 300);
      }
      function onKey(e) { if (e.key === 'Escape') close(); }
      ov.querySelector('.pf-close').addEventListener('click', close);
      ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
      document.addEventListener('keydown', onKey);
    }, (p.delay || 2) * 1000);
  };
  pre.src = p.img; // if the image is missing, no empty popup shows
})();