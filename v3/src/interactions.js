import { drawer } from '@lucasmarkes/hairline';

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

const toolDrawer = document.querySelector('.tool-drawer');
const showDrawer = matchMedia('(min-width: 44rem) and (prefers-reduced-motion: no-preference)');
let figure;

function syncDrawer() {
  if (showDrawer.matches && !figure) {
    figure = drawer(toolDrawer, { intensity: .35 });
  } else if (!showDrawer.matches && figure) {
    figure.destroy();
    figure = undefined;
  }
}

showDrawer.addEventListener('change', syncDrawer);
syncDrawer();
