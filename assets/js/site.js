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
})();
