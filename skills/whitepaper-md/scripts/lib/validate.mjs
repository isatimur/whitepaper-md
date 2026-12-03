// Validate the report's JSON file. Zero dependencies: this mirrors schema/whitepaper-md.schema.json,
// and test/engine.test.mjs keeps the two in step. The Markdown body is checked by compile.mjs.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount, safeUrl } from './text.mjs';
import { LABEL_KEYS } from './labels.mjs';

export const LIMITS = {
  title: 160,
  subtitle: 240,
  kicker: 60,
  organisation: 80,
  date: 40,
  version: 24,
  abstract: 4000,
  abstractTitle: 40,
  runningTitle: 60,
  disclaimer: 600,
  body: 260,
};
export const ITEM_LIMITS = { author: 80, keyword: 40, highlightValue: 16, highlightLabel: 60, refText: 600, refUrl: 300, refId: 40, label: 40 };
export const MAX_ITEMS = { authors: 8, keywords: 10, highlights: 4, references: 200 };
export const REQUIRED = ['title', 'body'];
export const FIELDS = [
  '$schema', 'title', 'subtitle', 'kicker', 'authors', 'organisation', 'date', 'version', 'abstract', 'abstractTitle', 'highlights',
  'keywords', 'body', 'references', 'theme', 'paper', 'lang', 'runningTitle', 'numbered', 'toc', 'tocDepth', 'chapterBreak', 'lists',
  'disclaimer', 'labels',
];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const REF_ID = /^[\p{L}\p{N}][\p{L}\p{N}_:.-]*$/u;
const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Check the JSON. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObject(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  for (const key of REQUIRED) {
    if (typeof doc[key] !== 'string' || doc[key].trim() === '') errors.push(`"${key}" is required and must be non-empty text`);
  }
  for (const key of ['$schema', 'subtitle', 'kicker', 'organisation', 'date', 'version', 'abstract', 'abstractTitle', 'runningTitle', 'disclaimer', 'theme', 'paper', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }
  for (const key of ['numbered', 'toc', 'chapterBreak', 'lists']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'boolean') errors.push(`"${key}" must be true or false`);
  }
  if (doc.tocDepth !== undefined && ![1, 2, 3].includes(doc.tocDepth)) errors.push('"tocDepth" must be 1, 2 or 3');
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);

  const list = (key, max, each) => {
    if (doc[key] === undefined) return;
    if (!Array.isArray(doc[key])) return void errors.push(`"${key}" must be a list`);
    if (doc[key].length > max) errors.push(`"${key}" has ${doc[key].length} items; the limit is ${max}`);
    doc[key].forEach((item, i) => each(item, `"${key}" item ${i + 1}`));
  };
  list('authors', MAX_ITEMS.authors, (a, at) => {
    if (typeof a !== 'string' || !a.trim()) errors.push(`${at} must be non-empty text`);
    else if (charCount(a) > ITEM_LIMITS.author) errors.push(`${at} is longer than ${ITEM_LIMITS.author} characters`);
  });
  list('keywords', MAX_ITEMS.keywords, (k, at) => {
    if (typeof k !== 'string' || !k.trim()) errors.push(`${at} must be non-empty text`);
    else if (charCount(k) > ITEM_LIMITS.keyword) errors.push(`${at} is longer than ${ITEM_LIMITS.keyword} characters`);
  });
  list('highlights', MAX_ITEMS.highlights, (h, at) => {
    if (!isObject(h) || typeof h.value !== 'string' || typeof h.label !== 'string' || !h.value.trim() || !h.label.trim()) {
      errors.push(`${at} needs "value" and "label" as text, such as {"value": "42%", "label": "of homes"}`);
      return;
    }
    for (const k of Object.keys(h)) if (!['value', 'label'].includes(k)) errors.push(`${at} has an unknown field "${k}"`);
    if (charCount(h.value) > ITEM_LIMITS.highlightValue) errors.push(`${at}: "value" is longer than ${ITEM_LIMITS.highlightValue} characters`);
    if (charCount(h.label) > ITEM_LIMITS.highlightLabel) errors.push(`${at}: "label" is longer than ${ITEM_LIMITS.highlightLabel} characters`);
  });
  const seen = new Set();
  list('references', MAX_ITEMS.references, (r, at) => {
    if (!isObject(r) || typeof r.id !== 'string' || typeof r.text !== 'string' || !r.text.trim()) {
      errors.push(`${at} needs "id" and "text", such as {"id": "smith24", "text": "Smith (2024). *Title*. Publisher."}`);
      return;
    }
    for (const k of Object.keys(r)) if (!['id', 'text', 'url'].includes(k)) errors.push(`${at} has an unknown field "${k}"`);
    if (!REF_ID.test(r.id) || charCount(r.id) > ITEM_LIMITS.refId) errors.push(`${at}: "id" may hold letters, digits and - _ : . (up to ${ITEM_LIMITS.refId})`);
    if (seen.has(r.id)) errors.push(`${at}: the id "${r.id}" is used twice`);
    seen.add(r.id);
    if (charCount(r.text) > ITEM_LIMITS.refText) errors.push(`${at}: "text" is longer than ${ITEM_LIMITS.refText} characters`);
    if (r.url !== undefined) {
      if (typeof r.url !== 'string' || safeUrl(r.url) === null) errors.push(`${at}: "url" must be an http, https or mailto address`);
      else if (charCount(r.url) > ITEM_LIMITS.refUrl) errors.push(`${at}: "url" is longer than ${ITEM_LIMITS.refUrl} characters`);
    }
  });
  if (doc.labels !== undefined) {
    if (!isObject(doc.labels)) errors.push('"labels" must be an object, such as {"contents": "Index"}');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) errors.push(`"labels" has an unknown key "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string' || charCount(v) > ITEM_LIMITS.label) errors.push(`"labels.${k}" must be text of at most ${ITEM_LIMITS.label} characters`);
      }
    }
  }
  if (typeof doc.body === 'string' && /^[a-z][a-z0-9+.-]*:/i.test(doc.body.trim())) errors.push('"body" must be a file path, such as "report.md"');
  if (!doc.abstract && !errors.length) warnings.push('there is no "abstract"; a short summary on page 2 helps readers decide to read on');
  return { errors, warnings };
}
