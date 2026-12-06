import { mountHarleySteering } from './harley-steering.js';

const root = document.documentElement;
const theme = document.querySelector('.site-footer').parentElement;
const picker = document.querySelector('.theme-picker');
const storageKey = 'vagle-mc-theme';

function applyMode(mode) {
  root.dataset.theme = mode;
  theme.dataset.theme = mode;
  picker.querySelector(`input[value="${mode}"]`).checked = true;
}

applyMode(root.dataset.theme === 'light' ? 'light' : 'dark');
picker.hidden = false;
picker.addEventListener('change', event => {
  const mode = event.target.value;
  applyMode(mode);
  try {
    localStorage.setItem(storageKey, mode);
  } catch {
    // The theme still works when the browser denies storage.
  }
});

mountHarleySteering(document.querySelector('.steering-stage'));
