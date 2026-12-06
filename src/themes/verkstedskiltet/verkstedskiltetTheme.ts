import { defineTheme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';

const displayFont = 'Roboto Slab, Rockwell, Georgia, serif';

export const verkstedskiltetTheme = defineTheme({
  name: 'verkstedskiltet',
  extends: neutralTheme,
  tokens: {
    '--color-background-body': ['#f2e9d6', '#1c1c18'],
    '--color-background-surface': ['#e8dbc1', '#292822'],
    '--color-text-primary': ['#282019', '#f3e7cc'],
    '--color-text-secondary': ['#594638', '#d4c2a5'],
    '--color-border': ['#8a7056', '#978466'],
    '--color-accent': ['#743628', '#e9b982'],
    '--color-on-accent': ['#fff2d7', '#291d14'],
    '--color-focus-ring': ['#743628', '#ecc092'],
    '--font-family-heading': displayFont,
  },
  localTokens: {
    '--vagle-display': displayFont,
    '--sign-paint': '#783d2c',
    '--sign-ink': '#fff0ca',
    '--sign-rule': '#e9c787',
    '--sign-action-ink': '#37271d',
    '--sign-action-hover': '#ffefce',
    '--page-width': '68rem',
    '--sign-title-size': 'clamp(3rem, 9vw, 6rem)',
    '--section-title-size': 'clamp(2rem, 4vw, 3rem)',
    '--page-gutter': 'clamp(1rem, 4vw, 3rem)',
    '--page-gap': 'clamp(2.5rem, 6vw, 5rem)',
    '--column-gap': 'clamp(1.25rem, 4vw, 3rem)',
    '--theme-cell': '3rem',
    '--theme-motion': '220ms',
    '--theme-ease': 'cubic-bezier(.22, 1, .36, 1)',
  },
});
