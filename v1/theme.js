(() => {
  const storageKey = 'vagle-mc-theme';
  const root = document.documentElement;

  try {
    if (localStorage.getItem(storageKey) === 'light') root.dataset.mode = 'light';
  } catch {
    // Theme still works for this visit when storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-button');
    const updateButton = () => {
      const isLight = root.dataset.mode === 'light';
      button.setAttribute('aria-pressed', String(isLight));
      button.title = isLight ? 'Bytt til mørkt tema' : 'Bytt til lyst tema';
    };

    button.addEventListener('click', () => {
      root.dataset.mode = root.dataset.mode === 'light' ? 'dark' : 'light';
      updateButton();

      try {
        localStorage.setItem(storageKey, root.dataset.mode);
      } catch {
        // The current selection is already applied.
      }
    });

    updateButton();
    button.hidden = false;
  });
})();
