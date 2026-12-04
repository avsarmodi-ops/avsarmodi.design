(() => {
  const button = document.querySelector('[data-home-theme-toggle]');
  if (!button) return;
  const root = document.documentElement;
  const apply = (theme) => {
    const dark = theme === 'dark';
    root.dataset.homeTheme = dark ? 'dark' : 'light';
    button.setAttribute('aria-checked', String(dark));
  };
  apply(root.dataset.homeTheme);
  button.addEventListener('click', () => {
    apply(root.dataset.homeTheme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem('portfolio-home-theme', root.dataset.homeTheme); } catch (_) {}
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'portfolio-home-theme') apply(event.newValue);
  });
})();
