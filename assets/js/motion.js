/* Bijeh Games — motion layer for the studio home and the Solitaire page.
   Progressive: if this file fails to load, the pages still show everything. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var id = (root.lang || 'en').indexOf('id') === 0;
  root.classList.add('m-on');

  function onReady(fn) {
    if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn);
  }

  onReady(function () {
    var isSolitaire = !!document.getElementById('dealers');

    /* ---------- scroll reveal ---------- */
    var targets = [];
    function addReveal(list) { for (var i = 0; i < list.length; i++) { list[i].classList.add('m-reveal'); targets.push(list[i]); } }

    if (isSolitaire) {
      addReveal(document.querySelectorAll('#run li'));
      addReveal(document.querySelectorAll('#dealers figure'));
      var dealerFigs = [];
      document.querySelectorAll('figure img[src*="dealer-"]').forEach(function (im) {
        var f = im.closest('figure'); if (f && !f.closest('#dealers')) dealerFigs.push(f);
      });
      addReveal(dealerFigs);
    } else {
      var stats = document.querySelector('section > div[style*="gap: 1px"]');
      if (stats) addReveal(stats.children);
      addReveal(document.querySelectorAll('#games ol > li'));
      var sol = document.querySelector('#solitaire > div > div[style*="border: 2px solid #C9A66B"]');
      if (sol) addReveal([sol]);
    }
    if (reduce || !('IntersectionObserver' in window)) {
      targets.forEach(function (t) { t.classList.add('m-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            var el = e.target, sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
            el.style.transitionDelay = Math.min(sib, 5) * 90 + 'ms';
            el.classList.add('m-in'); io.unobserve(el);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      targets.forEach(function (t) { io.observe(t); });
    }

    if (isSolitaire) solitaire(); else studio();

    /* ---------- studio home ---------- */
    function studio() {
      var hand = document.querySelector('div[role="img"]');
      if (hand) {
        var cards = [];
        Array.prototype.forEach.call(hand.children, function (c) {
          var m = /rotate\((-?[\d.]+)deg\)/.exec(c.getAttribute('style') || '');
          if (m && c.tagName === 'DIV') cards.push({ el: c, r: parseFloat(m[1]) });
        });
        var spread = [-26, 0, 26];
        cards.forEach(function (c, i) {
          c.el.classList.add('m-card');
          c.el.style.setProperty('--r', c.r + 'deg');
          c.el.style.setProperty('--fx', (spread[i] || 0) + 'px');
          c.el.style.transform = '';
          c.el.style.transitionDelay = reduce ? '0ms' : (i * 120) + 'ms';
        });
        hand.classList.add('m-hand');
        if (!reduce) {
          hand.classList.add('m-dealing');
          requestAnimationFrame(function () { requestAnimationFrame(function () { hand.classList.remove('m-dealing'); }); });
          setTimeout(function () { cards.forEach(function (c) { c.el.style.transitionDelay = '0ms'; }); }, 900);
        }
        function fan(on) { hand.classList.toggle('m-fan', on); if (!on) cards.forEach(function (c) { c.el.classList.remove('m-lift'); }); }
        hand.addEventListener('mouseenter', function () { fan(true); });
        hand.addEventListener('mouseleave', function () { fan(false); });
        hand.addEventListener('click', function () { fan(!hand.classList.contains('m-fan')); });
        cards.forEach(function (c) {
          c.el.addEventListener('mouseenter', function () { cards.forEach(function (o) { o.el.classList.toggle('m-lift', o === c); }); });
        });
        /* gentle parallax on the hand */
        if (!reduce) {
          var ticking = false;
          window.addEventListener('scroll', function () {
            if (ticking) return; ticking = true;
            requestAnimationFrame(function () {
              var y = Math.min(window.scrollY, 600);
              hand.style.transform = 'translateY(' + (y * 0.12).toFixed(1) + 'px)';
              ticking = false;
            });
          }, { passive: true });
        }
      }
      document.querySelectorAll('[aria-hidden="true"]').forEach(function (d) {
        if ((d.getAttribute('style') || '').indexOf('155,227,106') > -1) d.classList.add('m-spark');
      });
      document.querySelectorAll('#games div[style*="border-radius: 20px"]').forEach(function (c) {
        if (c.querySelector('div[aria-hidden="true"][style*="border-radius: 50%"]')) c.classList.add('m-ring-card');
      });
    }

    /* ---------- Solitaire ---------- */
    function solitaire() {
      /* boss cards: face-down, tap to flip */
      var backSrc = '/assets/img/card-back.webp';
      var head = document.querySelector('#dealers h2');
      if (head && head.parentElement) {
        var hint = document.createElement('p');
        hint.className = 'm-hint';
        hint.textContent = id ? 'Ketuk kartu untuk melihat bandar dan aturan mejanya.' : 'Tap a card to meet the dealer and their house rule.';
        head.parentElement.parentElement.insertBefore(hint, head.parentElement.nextSibling);
      }
      document.querySelectorAll('#dealers figure').forEach(function (fig, i) {
        var frame = fig.firstElementChild, img = frame && frame.querySelector('img');
        var cap = fig.querySelector('figcaption');
        if (!img || !cap) return;
        var rule = cap.querySelectorAll('p')[1]; if (rule) rule.classList.add('m-rule');
        var name = (cap.querySelector('p') || {}).textContent || '';
        var flip = document.createElement('div'); flip.className = 'm-flip';
        var front = document.createElement('div'); front.className = 'm-face m-front';
        var fimg = document.createElement('img'); fimg.src = backSrc; fimg.alt = ''; front.appendChild(fimg);
        var back = document.createElement('div'); back.className = 'm-face m-back';
        img.parentNode.removeChild(img); back.appendChild(img);
        flip.appendChild(front); flip.appendChild(back);
        frame.appendChild(flip);
        frame.classList.add('m-flipwrap');
        frame.setAttribute('role', 'button');
        frame.setAttribute('tabindex', '0');
        frame.setAttribute('aria-pressed', 'false');
        frame.setAttribute('aria-label', (id ? 'Balik kartu: ' : 'Flip card: ') + name);
        function toggle() {
          var open = !frame.classList.contains('m-open');
          frame.classList.toggle('m-open', open);
          frame.setAttribute('aria-pressed', open ? 'true' : 'false');
        }
        frame.addEventListener('click', toggle);
        frame.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
        if (reduce) { frame.classList.add('m-open'); frame.setAttribute('aria-pressed', 'true'); }
      });

      /* Charms and special cards tilt toward the pointer */
      var anchor = document.querySelector('img[src*="charm-twin"]');
      if (anchor && !reduce) {
        Array.prototype.forEach.call(anchor.parentElement.querySelectorAll('img'), function (im) {
          im.classList.add('m-tilt');
          im.addEventListener('pointermove', function (e) {
            var r = im.getBoundingClientRect();
            var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
            im.style.setProperty('--ry', (x * 18).toFixed(1) + 'deg');
            im.style.setProperty('--rx', (-y * 14).toFixed(1) + 'deg');
          });
          im.addEventListener('pointerleave', function () { im.style.setProperty('--ry', '0deg'); im.style.setProperty('--rx', '0deg'); });
        });
      }

      if (reduce) return;

      /* hero parallax */
      var heroImg = document.querySelector('#top > img');
      if (heroImg) {
        heroImg.style.transformOrigin = 'center bottom';
        var tick = false;
        window.addEventListener('scroll', function () {
          if (tick) return; tick = true;
          requestAnimationFrame(function () {
            var y = Math.min(window.scrollY, 700);
            heroImg.style.transform = 'translateY(' + (y * 0.3).toFixed(1) + 'px) scale(1.06)';
            tick = false;
          });
        }, { passive: true });
      }

      /* lantern motes: sparse warm embers drifting up in the hero and the last section */
      ['top', 'get'].forEach(function (sid) {
        var sec = document.getElementById(sid);
        if (!sec) return;
        var cv = document.createElement('canvas');
        cv.className = 'm-motes'; cv.setAttribute('aria-hidden', 'true');
        var bg = sec.querySelector(':scope > img');
        if (bg && bg.nextSibling) sec.insertBefore(cv, bg.nextSibling); else sec.insertBefore(cv, sec.firstChild);
        var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), w, h, motes = [], running = false;
        function size() { w = sec.clientWidth; h = sec.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
        function spawn(m, fresh) {
          m.x = Math.random() * w; m.y = fresh ? Math.random() * h : h + 10;
          m.r = 1 + Math.random() * 2.2; m.vy = 0.15 + Math.random() * 0.35; m.vx = (Math.random() - 0.5) * 0.15;
          m.a = 0.25 + Math.random() * 0.5; m.t = Math.random() * 6.28;
        }
        size(); for (var i = 0; i < 16; i++) { var m = {}; spawn(m, true); motes.push(m); }
        window.addEventListener('resize', size);
        function frame() {
          if (!running) return;
          ctx.clearRect(0, 0, w, h);
          motes.forEach(function (m) {
            m.y -= m.vy; m.x += m.vx + Math.sin(m.t += 0.02) * 0.12;
            if (m.y < -10) spawn(m, false);
            var flick = m.a * (0.75 + 0.25 * Math.sin(m.t * 3));
            var g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
            g.addColorStop(0, 'rgba(255,215,122,' + flick + ')'); g.addColorStop(1, 'rgba(255,170,60,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 4, 0, 6.283); ctx.fill();
          });
          requestAnimationFrame(frame);
        }
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(function (es) {
            es.forEach(function (e) { var was = running; running = e.isIntersecting; if (running && !was) requestAnimationFrame(frame); });
          }).observe(sec);
        } else { running = true; requestAnimationFrame(frame); }
      });
    }
  });
})();
