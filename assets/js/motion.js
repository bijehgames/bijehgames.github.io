/* Bijeh Games — motion layer v2 for the studio home and the Solitaire page.
   Progressive: if this file fails to load, the pages still show everything. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
  var id = (root.lang || 'en').indexOf('id') === 0;
  root.classList.add('m-on');

  function onReady(fn) {
    if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn);
  }
  function each(list, fn) { Array.prototype.forEach.call(list || [], fn); }

  onReady(function () {
    var isSolitaire = !!document.getElementById('dealers');
    if (isSolitaire) root.classList.add('m-gold');

    /* ---------- logo intro: once per visit ---------- */
    var seen = false;
    try { seen = sessionStorage.getItem('bg_intro') === '1'; sessionStorage.setItem('bg_intro', '1'); } catch (e) {}
    if (!reduce && !seen) {
      var logo = document.querySelector('header .bg-logo');
      if (logo) { logo.classList.add('m-intro'); setTimeout(function () { logo.classList.remove('m-intro'); }, 3600); }
    }

    /* ---------- section settle ----------
       A soft magnet, not a hard snap. Only when you stop scrolling just short of (or just past)
       a section's start, in the direction you were going, the page eases the last bit of the way.
       Any touch, wheel or key during the glide hands control straight back to you. */
    var secs = Array.prototype.filter.call(document.querySelectorAll('section'), function (s) {
      return !s.parentElement.closest('section');
    });
    var foot = document.querySelector('footer');
    function snapPoints() {
      var pts = [0];
      each(secs.slice(1), function (s) { pts.push(Math.round(s.getBoundingClientRect().top + window.scrollY)); });
      if (foot) pts.push(document.documentElement.scrollHeight - window.innerHeight);
      return pts;
    }
    if (!reduce) {
      var lastY = window.scrollY, dir = 0, idle = null, gliding = 0, hold = 0, fingers = false;
      function stopGlide() { if (gliding) { cancelAnimationFrame(gliding); gliding = 0; } }
      function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }  /* soft start, soft landing */
      function glide(to) {
        var from = window.scrollY, dist = to - from, start = null;
        var dur = Math.max(520, Math.min(950, 420 + Math.abs(dist) * 1.1));
        function step(now) {
          if (start === null) start = now;
          var t = Math.min(1, (now - start) / dur);
          window.scrollTo(0, from + dist * ease(t));
          if (t < 1) gliding = requestAnimationFrame(step); else { gliding = 0; lastY = window.scrollY; }
        }
        gliding = requestAnimationFrame(step);
      }
      function settle() {
        if (gliding || fingers || Date.now() < hold || !dir) return;
        var y = window.scrollY, vh = window.innerHeight, best = null;
        snapPoints().forEach(function (p) {
          var d = p - y;
          /* ahead of you: up to a fifth of the screen; behind you: a small overshoot */
          var ok = dir > 0 ? (d >= -0.1 * vh && d <= 0.2 * vh) : (d >= -0.2 * vh && d <= 0.1 * vh);
          if (ok && Math.abs(d) > 3 && (best === null || Math.abs(d) < Math.abs(best - y))) best = p;
        });
        dir = 0;
        if (best !== null) glide(best);
      }
      window.addEventListener('scroll', function () {
        if (gliding) return;
        var y = window.scrollY;
        if (y !== lastY) dir = y > lastY ? 1 : -1;
        lastY = y;
        clearTimeout(idle); idle = setTimeout(settle, 240);
      }, { passive: true });
      ['wheel', 'pointerdown', 'keydown'].forEach(function (ev) {
        window.addEventListener(ev, stopGlide, { passive: true });
      });
      window.addEventListener('keydown', function () { hold = Date.now() + 700; });
      window.addEventListener('touchstart', function () { fingers = true; stopGlide(); }, { passive: true });
      window.addEventListener('touchend', function () { fingers = false; clearTimeout(idle); idle = setTimeout(settle, 320); }, { passive: true });
      /* in-page links (#games, #dealers ...) go exactly where they point */
      document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#"]');
        if (a) hold = Date.now() + 1500;
      });
    }

    /* ---------- hero text arrives on load ---------- */
    var heroText = isSolitaire
      ? document.querySelector('#top > div > div')
      : document.querySelector('header + section > div > div');
    if (heroText && !reduce) {
      each(heroText.children, function (c, i) { c.classList.add('m-load'); c.style.animationDelay = (0.15 + i * 0.12) + 's'; });
    }

    /* ---------- scroll reveal ---------- */
    var targets = [];
    function addReveal(list) { each(list, function (el) { el.classList.add('m-reveal'); targets.push(el); }); }
    function addLift(list) { each(list, function (el) { el.classList.add('m-lift-card'); }); }

    if (isSolitaire) {
      addReveal(document.querySelectorAll('#run li'));
      addLift(document.querySelectorAll('#run li'));
      addReveal(document.querySelectorAll('#dealers figure'));
      var dealerFigs = [];
      each(document.querySelectorAll('figure img[src*="dealer-"]'), function (im) {
        var f = im.closest('figure'); if (f && !f.closest('#dealers')) dealerFigs.push(f);
      });
      addReveal(dealerFigs); addLift(dealerFigs);
      var heroArch = document.querySelector('#top img[src*="dealer-cardsharp"]');
      if (heroArch && heroArch.parentElement) heroArch.parentElement.classList.add('m-lantern');
    } else {
      var stats = document.querySelector('section > div[style*="gap: 1px"]');
      if (stats) addReveal(stats.children);
      addReveal(document.querySelectorAll('#games ol > li'));
      var sol = document.querySelector('#solitaire > div > div[style*="border: 2px solid #C9A66B"]');
      if (sol) { addReveal([sol]); var solImg = sol.querySelector('img'); if (solImg && solImg.parentElement) solImg.parentElement.classList.add('m-lantern'); }
    }
    if (reduce || !('IntersectionObserver' in window)) {
      targets.forEach(function (t) { t.classList.add('m-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            var el = e.target, i = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
            el.style.transitionDelay = Math.min(i, 5) * 90 + 'ms';
            el.classList.add('m-in'); io.unobserve(el);
            setTimeout(function () { el.style.transitionDelay = ''; }, 1400);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
      targets.forEach(function (t) { io.observe(t); });
    }

    if (isSolitaire) solitaire(); else studio();

    /* ---------- studio home ---------- */
    function studio() {
      var hand = document.querySelector('div[role="img"]');
      if (hand) {
        var cards = [];
        each(hand.children, function (c) {
          var m = /rotate\((-?[\d.]+)deg\)/.exec(c.getAttribute('style') || '');
          if (m && c.tagName === 'DIV') cards.push({ el: c, r: parseFloat(m[1]) });
        });
        var spread = window.innerWidth < 700 ? [-10, 0, 10] : [-26, 0, 26];
        cards.forEach(function (c, i) {
          c.el.classList.add('m-card');
          c.el.style.setProperty('--r', c.r + 'deg');
          c.el.style.setProperty('--fx', (spread[i] || 0) + 'px');
          c.el.style.transform = '';
          c.el.style.transitionDelay = reduce ? '0ms' : (i * 140) + 'ms';
        });
        hand.classList.add('m-hand');
        hand.setAttribute('tabindex', '0');
        function fan(on) {
          hand.classList.toggle('m-fan', on);
          if (!on) cards.forEach(function (c) { c.el.classList.remove('m-lift'); });
        }
        if (!reduce) {
          hand.classList.add('m-dealing');
          setTimeout(function () { hand.classList.remove('m-dealing'); }, 250);
          setTimeout(function () { cards.forEach(function (c) { c.el.style.transitionDelay = '0ms'; }); }, 1100);
          /* on phones there is no hover, so the hand fans itself once after the deal */
          if (touch) setTimeout(function () { fan(true); }, 1500);
        }
        var lastType = 'mouse';
        hand.addEventListener('pointerdown', function (e) { lastType = e.pointerType; });
        hand.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') fan(true); });
        hand.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') fan(false); });
        hand.addEventListener('click', function () {
          if (lastType === 'mouse') return;
          var lifted = cards.filter(function (c) { return c.el.classList.contains('m-lift'); })[0];
          var next = cards[(cards.indexOf(lifted) + 1) % cards.length];
          fan(true);
          cards.forEach(function (o) { o.el.classList.toggle('m-lift', o === next); });
        });
        hand.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fan(!hand.classList.contains('m-fan')); } });
        cards.forEach(function (c) {
          c.el.addEventListener('pointerenter', function (e) {
            if (e.pointerType !== 'mouse') return;
            cards.forEach(function (o) { o.el.classList.toggle('m-lift', o === c); });
          });
        });
        if (!reduce) {
          var ticking = false;
          window.addEventListener('scroll', function () {
            if (ticking) return; ticking = true;
            requestAnimationFrame(function () {
              hand.style.transform = 'translateY(' + (Math.min(window.scrollY, 600) * 0.12).toFixed(1) + 'px)';
              ticking = false;
            });
          }, { passive: true });
        }
      }
      each(document.querySelectorAll('[aria-hidden="true"]'), function (d) {
        if ((d.getAttribute('style') || '').indexOf('155,227,106') > -1) d.classList.add('m-spark');
      });
      each(document.querySelectorAll('#games div[style*="border-radius: 20px"]'), function (c) {
        if (c.querySelector('div[aria-hidden="true"][style*="border-radius: 50%"]')) c.classList.add('m-ring-card');
      });
    }

    /* ---------- Solitaire ---------- */
    function solitaire() {
      var h2 = document.querySelector('#dealers h2');
      if (h2 && h2.parentElement) {
        var hint = document.createElement('p');
        hint.className = 'm-hint';
        hint.textContent = id ? 'Ketuk kartu untuk melihat bandar dan aturan mejanya.' : 'Tap a card to meet the dealer and their house rule.';
        h2.parentElement.parentElement.insertBefore(hint, h2.parentElement.nextSibling);
      }
      each(document.querySelectorAll('#dealers figure'), function (fig) {
        var frame = fig.firstElementChild, img = frame && frame.querySelector('img');
        var cap = fig.querySelector('figcaption');
        if (!img || !cap) return;
        var rule = cap.querySelectorAll('p')[1]; if (rule) rule.classList.add('m-rule');
        var name = (cap.querySelector('p') || {}).textContent || '';
        var flip = document.createElement('div'); flip.className = 'm-flip';
        var front = document.createElement('div'); front.className = 'm-face m-front';
        var fimg = document.createElement('img'); fimg.src = '/assets/img/card-back.webp'; fimg.alt = ''; front.appendChild(fimg);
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

      var anchor = document.querySelector('img[src*="charm-twin"]');
      if (anchor) {
        each(anchor.parentElement.querySelectorAll('img'), function (im) {
          im.classList.add('m-tilt');
          im.addEventListener('pointermove', function (e) {
            if (e.pointerType !== 'mouse') return;
            var r = im.getBoundingClientRect();
            var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
            im.style.setProperty('--ry', (x * 18).toFixed(1) + 'deg');
            im.style.setProperty('--rx', (-y * 14).toFixed(1) + 'deg');
          });
          im.addEventListener('pointerleave', function () { im.style.setProperty('--ry', '0deg'); im.style.setProperty('--rx', '0deg'); });
          im.addEventListener('pointerdown', function () { im.classList.add('m-pop'); setTimeout(function () { im.classList.remove('m-pop'); }, 260); });
        });
      }

      if (reduce) return;

      var heroImg = document.querySelector('#top > img');
      if (heroImg) {
        heroImg.style.transformOrigin = 'center bottom'; heroImg.style.willChange = 'transform';
        var tick = false;
        window.addEventListener('scroll', function () {
          if (tick) return; tick = true;
          requestAnimationFrame(function () {
            heroImg.style.transform = 'translateY(' + (Math.min(window.scrollY, 700) * 0.3).toFixed(1) + 'px) scale(1.06)';
            tick = false;
          });
        }, { passive: true });
      }

      ['top', 'dealers', 'get'].forEach(function (sid) {
        var sec = document.getElementById(sid);
        if (!sec) return;
        var cv = document.createElement('canvas');
        cv.className = 'm-motes'; cv.setAttribute('aria-hidden', 'true');
        var bg = sec.querySelector(':scope > img');
        if (bg && bg.nextSibling) sec.insertBefore(cv, bg.nextSibling); else sec.insertBefore(cv, sec.firstChild);
        var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), w = 0, h = 0, motes = [], running = false;
        var count = window.innerWidth < 700 ? 10 : 18;
        function size() { w = sec.clientWidth; h = sec.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
        function spawn(m, fresh) {
          m.x = Math.random() * w; m.y = fresh ? Math.random() * h : h + 10;
          m.r = 1 + Math.random() * 2.2; m.vy = 0.2 + Math.random() * 0.4; m.vx = (Math.random() - 0.5) * 0.15;
          m.a = 0.3 + Math.random() * 0.5; m.t = Math.random() * 6.28;
        }
        size(); for (var i = 0; i < count; i++) { var m = {}; spawn(m, true); motes.push(m); }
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
            es.forEach(function (e) { var was = running; running = e.isIntersecting; if (running && !was) { size(); requestAnimationFrame(frame); } });
          }).observe(sec);
        } else { running = true; requestAnimationFrame(frame); }
      });
    }
  });
})();
