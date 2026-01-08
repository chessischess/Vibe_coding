// Theme switcher: persist selection in localStorage
(function () {
  const storageKey = 'site-theme';
  const themes = ['default', 'dark', 'warm', 'teal', 'sunset', 'lavender', 'forest'];

  function applyTheme(name) {
    document.body.classList.remove(...themes.filter(t => t !== 'default').map(t => 'theme-' + t));
    if (name && name !== 'default') document.body.classList.add('theme-' + name);
    // update active buttons
    document.querySelectorAll('.theme-button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.theme === name);
    });
  }

  function handleButtonClick(e) {
    const btn = e.currentTarget;
    const v = btn.dataset.theme || 'default';
    localStorage.setItem(storageKey, v);
    // add temporary animation
    btn.classList.add('anim');
    setTimeout(() => btn.classList.remove('anim'), 600);
    applyTheme(v);
  }

  function initButtons() {
    const buttons = document.querySelectorAll('.theme-button');
    buttons.forEach(btn => {
      btn.addEventListener('click', handleButtonClick);
      btn.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); btn.click(); } });
    });
  }

  function initSelect() {
    const select = document.getElementById('themeSelect');
    if (!select) return;
    select.addEventListener('change', function () {
      const v = select.value;
      localStorage.setItem(storageKey, v);
      applyTheme(v);
    });
  }

  function init() {
    const saved = localStorage.getItem(storageKey) || 'default';
    applyTheme(saved);
    initButtons();
    initSelect();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
