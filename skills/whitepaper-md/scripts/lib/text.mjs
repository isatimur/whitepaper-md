// Text helpers: HTML escaping, text direction, slugs and a few small checks.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

/** JSON that is safe inside a <script type="application/json"> block. */
export function safeJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(new RegExp(String.fromCharCode(0x2028), 'g'), '\\u2028')
    .replace(new RegExp(String.fromCharCode(0x2029), 'g'), '\\u2029');
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

/** The primary language subtag: "pt-BR" gives "pt". */
export const primaryLang = (lang) => String(lang ?? 'en').toLowerCase().split('-')[0] || 'en';

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

/** A URL-safe id from a heading: letters and digits in any script, joined by hyphens. */
export function slugify(text) {
  const s = String(text ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return s || 'section';
}

// Control characters, spaces and invisible marks a browser ignores inside a URL scheme.
const URL_NOISE = new RegExp('[' + String.fromCharCode(0) + '-' + String.fromCharCode(32) + String.fromCharCode(0x7f) + '-' + String.fromCharCode(0x9f) + String.fromCharCode(0x200b) + '-' + String.fromCharCode(0x200f) + String.fromCharCode(0x2028) + String.fromCharCode(0x2029) + String.fromCharCode(0x202f) + String.fromCharCode(0x205f) + String.fromCharCode(0x3000) + String.fromCharCode(0xfeff) + ']', 'g');

/**
 * Only these links reach the page: http, https, mailto, a #anchor, or a relative path.
 * Any other scheme (javascript:, data:, vbscript:, file:) returns null.
 */
export function safeUrl(url) {
  const raw = String(url ?? '').trim();
  if (!raw) return null;
  const flat = raw.replace(URL_NOISE, '');
  if (/^(https?:|mailto:)/i.test(flat)) return raw;
  if (flat.startsWith('//') || flat.startsWith('\\')) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(flat)) return null;
  return raw;
}

/** Count words in plain text, for a rough length report. */
export function wordCount(text) {
  const t = String(text ?? '').trim();
  return t ? t.split(/\s+/).length : 0;
}
