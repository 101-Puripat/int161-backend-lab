export function resolveTheme(saved, prefersDark = false) {
  return saved === 'light' || saved === 'dark' ? saved : prefersDark ? 'dark' : 'light';
}

export function setupTheme({doc = document, storage, media = window.matchMedia('(prefers-color-scheme: dark)')} = {}) {
  const button = doc.querySelector('#theme-toggle');
  let preference;
  try { storage ??= window.localStorage; preference = storage.getItem('int161-theme'); } catch {}
  let theme = resolveTheme(preference, media.matches);
  function apply() {
    doc.documentElement.dataset.theme = theme;
    doc.documentElement.style.colorScheme = theme;
    doc.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#101b2d' : '#182a49';
    button.textContent = theme === 'dark' ? '☀️' : '🌙';
    button.setAttribute('aria-label', theme === 'dark' ? 'เปลี่ยนเป็นธีม Light' : 'เปลี่ยนเป็นธีม Dark');
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    button.setAttribute('title',theme==='dark'?'เปลี่ยนเป็นโหมดสว่าง':'เปลี่ยนเป็นโหมดมืด');
  }
  button.onclick = () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    preference = theme;
    try { storage.setItem('int161-theme',theme); } catch {}
    apply();
  };
  media.addEventListener('change', event => {
    if (preference === 'light' || preference === 'dark') return;
    theme = resolveTheme(null,event.matches);apply();
  });
  apply();
}
