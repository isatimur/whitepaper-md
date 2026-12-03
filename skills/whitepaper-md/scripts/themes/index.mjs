// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import crisp from './crisp.mjs';
import journal from './journal.mjs';
import editorial from './editorial.mjs';
import lab from './lab.mjs';
import civic from './civic.mjs';

export const THEMES = Object.fromEntries([crisp, journal, editorial, lab, civic].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'crisp';
