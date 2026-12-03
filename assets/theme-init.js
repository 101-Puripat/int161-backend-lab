// Apply the saved/system theme before CSS paints the page.
(function () {
  var saved;
  try { saved = localStorage.getItem('int161-theme'); } catch (_) {}
  var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  var theme = saved === 'light' || saved === 'dark' ? saved : dark ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();
