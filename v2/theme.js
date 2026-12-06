(() => {
  const storageKey = 'vagle-mc-theme';
  const root = document.documentElement;

  try {
    if (localStorage.getItem(storageKey) === 'light') root.dataset.mode = 'light';
  } catch {
    // Theme still works for this visit when storage is unavailable.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const picker = document.querySelector('.theme-picker');
    const selected = picker.querySelector(`input[value="${root.dataset.mode}"]`);
    selected.checked = true;

    picker.addEventListener('change', event => {
      root.dataset.mode = event.target.value;

      try {
        localStorage.setItem(storageKey, root.dataset.mode);
      } catch {
        // The current selection is already applied.
      }
    });

    picker.hidden = false;
  });
})();
