(function () {
  var lang = document.documentElement.lang, path = location.pathname, saved = null;
  try { saved = localStorage.getItem('bg_lang'); } catch (e) {}
  var hasId = document.querySelector('link[hreflang="id"]');
  if (lang === 'en' && hasId && !saved && /^id\b/i.test(navigator.language || '')) {
    location.replace(hasId.getAttribute('href') + location.hash);
    return;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-lang]');
    if (a) { try { localStorage.setItem('bg_lang', a.getAttribute('data-lang')); } catch (x) {} }
  });

  /* ---------- launch-news signup: stay on the page, show a designed message ----------
     The form still posts to Brevo (double opt-in). Without this script it falls back to
     Brevo's plain reply in a new tab. */
  var ID = (lang || '').indexOf('id') === 0;
  var T = ID ? {
    sending: 'Mengirim…',
    title: 'Hampir selesai!',
    body: 'Kami mengirim tautan konfirmasi ke ',
    tip: 'Ketuk tautan itu untuk bergabung. Tidak ada? Cek folder Spam atau Promosi.',
    again: 'Pakai email lain',
    fail: 'Gagal terkirim. Cek koneksi kamu lalu coba lagi.'
  } : {
    sending: 'Sending…',
    title: 'Almost done!',
    body: 'We sent a confirmation link to ',
    tip: 'Tap it to join the list. Can’t find it? Check Spam or Promotions.',
    again: 'Use a different email',
    fail: 'That didn’t go through. Check your connection and try again.'
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !/sibforms\.com/.test(form.action || '') || !window.fetch || !window.FormData) return;
    e.preventDefault();
    if (form.classList.contains('nl-busy')) return;
    var email = (form.querySelector('input[name="EMAIL"]') || {}).value || '';
    var btn = form.querySelector('button[type="submit"]');
    var label = btn ? btn.textContent : '';
    var err = form.querySelector('.nl-error');
    if (err) err.remove();
    form.classList.add('nl-busy');
    if (btn) { btn.textContent = T.sending; btn.disabled = true; }

    /* Brevo's reply can't be read cross-site, so we send it as a simple form post
       (one request, no double sign-ups) and treat a delivered request as success. */
    fetch(form.action, { method: 'POST', mode: 'no-cors', body: new FormData(form) })
      .then(function () {
        var panel = document.createElement('div');
        panel.className = 'nl-done';
        panel.setAttribute('role', 'status');
        panel.setAttribute('tabindex', '-1');
        panel.innerHTML =
          '<svg class="nl-seed" viewBox="0 0 64 64" aria-hidden="true">' +
            '<circle class="nl-ring" cx="32" cy="32" r="29"/>' +
            '<path class="nl-stem" d="M32 46V26"/>' +
            '<path class="nl-leaf nl-l1" d="M32 28C32 20 39 16 47 17C46 25 40 29 32 28Z"/>' +
            '<path class="nl-leaf nl-l2" d="M32 34C27 29 21 29 17 31C20 37 27 38 32 34Z"/>' +
            '<ellipse class="nl-bean" cx="32" cy="47" rx="5" ry="3.4"/>' +
          '</svg>' +
          '<div class="nl-text">' +
            '<p class="nl-title">' + T.title + '</p>' +
            '<p class="nl-body">' + T.body + '<strong>' + esc(email) + '</strong>.</p>' +
            '<p class="nl-tip">' + T.tip + '</p>' +
            '<button type="button" class="nl-again">' + T.again + '</button>' +
          '</div>';
        var keep = [];
        Array.prototype.forEach.call(form.children, function (c) { keep.push([c, c.style.display]); c.style.display = 'none'; });
        form.appendChild(panel);
        form.classList.remove('nl-busy');
        if (btn) { btn.textContent = label; btn.disabled = false; }
        panel.focus({ preventScroll: true });
        panel.querySelector('.nl-again').addEventListener('click', function () {
          panel.remove();
          keep.forEach(function (k) { k[0].style.display = k[1]; });
          var input = form.querySelector('input[name="EMAIL"]');
          if (input) { input.value = ''; input.focus(); }
        });
      })
      .catch(function () {
        form.classList.remove('nl-busy');
        if (btn) { btn.textContent = label; btn.disabled = false; }
        var p = document.createElement('p');
        p.className = 'nl-error'; p.setAttribute('role', 'alert'); p.textContent = T.fail;
        form.appendChild(p);
      });
  });
})();
