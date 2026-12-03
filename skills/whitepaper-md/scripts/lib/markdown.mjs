// A small, safe Markdown parser for reports.
//
// Supported: headings (# to ####), paragraphs, bullet and numbered lists (nested),
// *emphasis*, **strong**, `code`, fenced code, links, images, tables with captions,
// blockquotes, call-outs (> [!NOTE]), pull quotes (> [!PULL]), footnotes ([^id]),
// citations ([@key]), cross-references ([[id]]), charts (```chart), rules and \pagebreak.
//
// Safety: there is no raw HTML. Every piece of text goes through esc(); every link goes
// through safeUrl(); every id is built from letters, digits, "-" and "_".
//
// The parser works in two steps. parseBlocks() turns text into blocks. numberBlocks()
// numbers headings, figures and tables. renderBlocks() then writes the HTML, one string
// per top-level block, so the page layout can break between them.

import { esc, slugify, safeUrl, primaryLang, wordCount } from './text.mjs';
import { checkChart, chartSvg } from './chart.mjs';

const ID = /^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u;
const RESERVED = ['abstract', 'toc', 'contents', 'notes', 'references', 'cover', 'wp-src', 'wp-pages', 'wp-cfg'];
const IMAGE_TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' };
const CALLOUTS = { NOTE: 'note', TIP: 'tip', KEY: 'key', WARNING: 'warning', PULL: 'pull' };

/** Shared state for one document: numbering, notes, citations and problems. */
export function createContext(opts = {}) {
  const lang = opts.lang || 'en';
  return {
    lang,
    smart: primaryLang(lang) === 'en',
    numbered: opts.numbered !== false,
    chapterBreak: opts.chapterBreak !== false,
    labels: opts.labels || {},
    readAsset: opts.readAsset || null,
    refs: new Map((opts.references || []).map((r) => [r.id, r])),
    errors: [],
    warnings: [],
    headings: [],
    figures: [],
    tables: [],
    anchors: new Map(),
    ids: new Set(RESERVED),
    fnDefs: new Map(),
    fnOrder: [],
    citeOrder: [],
    scope: 'body',
    where: '',
  };
}

const place = (ctx) => [ctx.scope, ctx.where].filter(Boolean).join(' ');
const err = (ctx, msg) => ctx.errors.push(place(ctx) ? `${place(ctx)}: ${msg}` : msg);
const warn = (ctx, msg) => ctx.warnings.push(place(ctx) ? `${place(ctx)}: ${msg}` : msg);

// ---------------------------------------------------------------- inline text

const PUNCT = '\\`*_{}[]()#+-.!|~<>"\'$@^&:;,/=?%';

/** Dashes, ellipses and (for English) curly quotes. Text only; never code. */
function typography(s, ctx, st) {
  let t = s.replace(/\.\.\./g, '…').replace(/---/g, '—').replace(/(^|\s)--(?=\s|$)/g, '$1–').replace(/(\d)--(\d)/g, '$1–$2');
  if (!ctx.smart) return t;
  let out = '';
  for (let k = 0; k < t.length; k++) {
    const c = t[k];
    const prev = k ? t[k - 1] : st.prev;
    if (c === '"') out += !prev || /[\s([{—–‘]/.test(prev) ? '“' : '”';
    else if (c === "'") out += /[\p{L}\p{N}.,!?)]/u.test(prev) ? '’' : '‘';
    else out += c;
  }
  return out;
}

/** Index of the "]" that matches the "[" at i, or -1. Skips escapes and code spans. */
function matchBracket(src, i) {
  let depth = 0;
  for (let k = i; k < src.length; k++) {
    const c = src[k];
    if (c === '\\') k++;
    else if (c === '`') {
      const m = /^`+/.exec(src.slice(k));
      const close = src.indexOf(m[0], k + m[0].length);
      if (close !== -1) k = close + m[0].length - 1;
      else k += m[0].length - 1;
    } else if (c === '[') depth++;
    else if (c === ']' && --depth === 0) return k;
  }
  return -1;
}

/** Read "(url "title")" after a link text. Returns { url, title, end } or null. */
function readTarget(src, i) {
  if (src[i] !== '(') return null;
  let depth = 0;
  let k = i;
  for (; k < src.length; k++) {
    if (src[k] === '\\') k++;
    else if (src[k] === '(') depth++;
    else if (src[k] === ')' && --depth === 0) break;
  }
  if (k >= src.length) return null;
  const inner = src.slice(i + 1, k).trim();
  const m = /^(<[^>]*>|\S+)(?:\s+"([^"]*)")?$/.exec(inner);
  if (!m) return null;
  return { url: m[1].replace(/^<|>$/g, ''), title: m[2], end: k + 1 };
}

/** Find the closing run of `len` marker characters, skipping code spans and escapes. */
function findClose(src, from, ch, len) {
  for (let k = from; k < src.length; k++) {
    const c = src[k];
    if (c === '\\') k++;
    else if (c === '`') {
      const m = /^`+/.exec(src.slice(k));
      const close = src.indexOf(m[0], k + m[0].length);
      k = close !== -1 ? close + m[0].length - 1 : k + m[0].length - 1;
    } else if (c === ch) {
      let run = 1;
      while (src[k + run] === ch) run++;
      const before = src[k - 1] || ' ';
      const after = src[k + run] || ' ';
      const ok = run === len && !/\s/.test(before) && (ch === '*' || !/[\p{L}\p{N}]/u.test(after));
      if (ok) return k;
      k += run - 1;
    }
  }
  return -1;
}

function citeHtml(keys, ctx) {
  const nums = [];
  for (const key of keys) {
    if (!ctx.refs.has(key)) {
      err(ctx, `citation [@${key}] has no entry in "references"`);
      continue;
    }
    if (!ctx.citeOrder.includes(key)) ctx.citeOrder.push(key);
    nums.push(ctx.citeOrder.indexOf(key) + 1);
  }
  if (!nums.length) return '';
  nums.sort((a, b) => a - b);
  return `<span class="cite">[${nums.map((n) => `<a href="#ref-${n}">${n}</a>`).join(', ')}]</span>`;
}

function footnoteHtml(id, ctx) {
  if (!ctx.fnDefs.has(id)) {
    err(ctx, `footnote [^${id}] has no definition (add a line "[^${id}]: text")`);
    return '';
  }
  let n = ctx.fnOrder.indexOf(id) + 1;
  const first = n === 0;
  if (first) {
    ctx.fnOrder.push(id);
    n = ctx.fnOrder.length;
  }
  return `<sup class="fn"><a href="#fn-${n}"${first ? ` id="fnref-${n}"` : ''}>${n}</a></sup>`;
}

function xrefHtml(id, ctx) {
  const a = ctx.anchors.get(id);
  if (!a) {
    err(ctx, `cross-reference [[${id}]] has no target (give a heading, figure or table that id)`);
    return '';
  }
  return `<a class="xref" href="#${esc(id)}">${esc(a.label)}</a>`;
}

/**
 * Render inline Markdown. With plain = true the result is escaped text only:
 * no tags, no notes, no links. Used for ids, alt text and the table of contents.
 */
export function inline(src, ctx, plain = false, st = { prev: ' ' }) {
  let out = '';
  let buf = '';
  const flush = () => {
    if (!buf) return;
    const t = typography(buf, ctx, st);
    out += esc(t);
    st.prev = t.slice(-1) || st.prev;
    buf = '';
  };
  const emit = (html, open = false) => {
    flush();
    out += html;
    if (open) st.prev = ' ';
  };
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '\\') {
      if (src[i + 1] === '\n') {
        emit(plain ? ' ' : '<br>');
        i += 2;
      } else if (i + 1 < n && PUNCT.includes(src[i + 1])) {
        flush();
        out += esc(src[i + 1]);
        st.prev = src[i + 1];
        i += 2;
      } else {
        buf += c;
        i++;
      }
    } else if (c === '\n') {
      if (/ {2,}$/.test(buf) && !plain) {
        buf = buf.replace(/ +$/, '');
        emit('<br>');
      } else buf = buf.replace(/ +$/, '') + ' ';
      i++;
    } else if (c === '`') {
      const run = /^`+/.exec(src.slice(i))[0];
      const close = src.indexOf(run, i + run.length);
      if (close === -1 || src[close + run.length] === '`') {
        buf += run;
        i += run.length;
      } else {
        const code = src.slice(i + run.length, close).replace(/\n/g, ' ').replace(/^ (.*\S.*) $/, '$1');
        emit(plain ? esc(code) : `<code>${esc(code)}</code>`);
        st.prev = 'x';
        i = close + run.length;
      }
    } else if (c === '[') {
      const end = matchBracket(src, i);
      const rest = end === -1 ? '' : src.slice(i, end + 1);
      let m;
      if (end !== -1 && (m = /^\[\^([^\]\s]+)\]$/.exec(rest))) {
        emit(plain ? '' : footnoteHtml(m[1], ctx));
        i = end + 1;
      } else if (end !== -1 && (m = /^\[(@[^\]@;\s]+(?:\s*;\s*@[^\]@;\s]+)*)\]$/.exec(rest))) {
        emit(plain ? '' : citeHtml(m[1].split(';').map((k) => k.trim().slice(1)), ctx));
        i = end + 1;
      } else if (end !== -1 && (m = /^\[\[([\p{L}\p{N}_-]+)\]\]$/u.exec(rest))) {
        const a = ctx.anchors.get(m[1]);
        emit(plain ? esc(a ? a.label : m[1]) : xrefHtml(m[1], ctx));
        i = end + 1;
      } else if (end !== -1 && src[end + 1] === '(' && (m = readTarget(src, end + 1))) {
        const url = safeUrl(m.url);
        flush();
        const inner = inline(src.slice(i + 1, end), ctx, plain, st);
        if (plain) out += inner;
        else if (url === null) {
          warn(ctx, `link "${m.url.slice(0, 40)}" is not allowed (use http, https, mailto or a relative path); its text stays`);
          out += inner;
        } else out += `<a href="${esc(url)}"${/^https?:/i.test(url) ? ' class="ext"' : ''}>${inner}</a>`;
        i = m.end;
      } else {
        buf += c;
        i++;
      }
    } else if (c === '!' && src[i + 1] === '[') {
      // An image inside a line of text keeps only its description.
      const end = matchBracket(src, i + 1);
      const m = end !== -1 ? readTarget(src, end + 1) : null;
      if (m) {
        buf += src.slice(i + 2, end);
        i = m.end;
      } else {
        buf += c;
        i++;
      }
    } else if (c === '*' || c === '_') {
      let run = 1;
      while (src[i + run] === c && run < 3) run++;
      const before = src[i - 1] || ' ';
      const after = src[i + run] || ' ';
      const canOpen = !/\s/.test(after) && (c === '*' || !/[\p{L}\p{N}]/u.test(before));
      const close = canOpen ? findClose(src, i + run, c, run) : -1;
      if (close === -1) {
        buf += c.repeat(run);
        i += run;
      } else {
        flush();
        const inner = inline(src.slice(i + run, close), ctx, plain, st);
        const tags = run === 1 ? ['em'] : run === 2 ? ['strong'] : ['em', 'strong'];
        out += plain ? inner : tags.map((t) => `<${t}>`).join('') + inner + tags.reverse().map((t) => `</${t}>`).join('');
        i = close + run;
      }
    } else if (c === '~' && src[i + 1] === '~') {
      const close = src.indexOf('~~', i + 2);
      if (close > i + 2) {
        flush();
        const inner = inline(src.slice(i + 2, close), ctx, plain, st);
        out += plain ? inner : `<del>${inner}</del>`;
        i = close + 2;
      } else {
        buf += c;
        i++;
      }
    } else {
      buf += c;
      i++;
    }
  }
  flush();
  return out;
}

export const inlineHtml = (text, ctx) => inline(String(text ?? ''), ctx, false);
export const inlinePlain = (text, ctx) => inline(String(text ?? ''), ctx, true).replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- block parser

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*)\s*(.*)$/;
const HEADING = /^ {0,3}(#{1,4})[ \t]+(.+?)[ \t]*#*[ \t]*$/;
const HR = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const LIST = /^( {0,3})([-*+]|\d{1,9}[.)])([ \t]+|$)(.*)$/;
const FNDEF = /^\[\^([^\]\s]+)\]:[ \t]*(.*)$/;
const SEPARATOR = /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/;
const IMAGE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)(?:\{([^{}]*)\})?$/;

const isBlank = (l) => !l.trim();
const indentOf = (l) => /^ */.exec(l)[0].length;

function parseAttrs(text) {
  const out = {};
  for (const tok of text.split(/\s+/).filter(Boolean)) {
    if (tok.startsWith('#') && ID.test(tok.slice(1))) out.id = tok.slice(1);
    else if (tok === '-' || tok === '.unnumbered') out.unnum = true;
    else return null;
  }
  return out;
}

/** Split a table row into cells. Handles \| and pipes inside `code`. */
function splitRow(line) {
  const s = line.trim().replace(/^\|/, '');
  const cells = [];
  let cur = '';
  for (let k = 0; k < s.length; k++) {
    const c = s[k];
    if (c === '\\' && s[k + 1] === '|') {
      cur += '|';
      k++;
    } else if (c === '`') {
      const m = /^`+/.exec(s.slice(k))[0];
      const close = s.indexOf(m, k + m.length);
      const stop = close === -1 ? k + m.length : close + m.length;
      cur += s.slice(k, stop);
      k = stop - 1;
    } else if (c === '|') {
      cells.push(cur.trim());
      cur = '';
    } else cur += c;
  }
  if (cur.trim() || !/\|\s*$/.test(line)) cells.push(cur.trim());
  return cells;
}

const startsBlock = (l) => FENCE.test(l) || HEADING.test(l) || HR.test(l) || /^ {0,3}>/.test(l) || FNDEF.test(l) || /^\\pagebreak\s*$/.test(l);

/** Parse lines into blocks. `base` is the line number of lines[0], for messages. */
export function parseBlocks(lines, ctx, base = 1) {
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const here = base + i;
    if (isBlank(line)) {
      i++;
      continue;
    }
    let m;
    if ((m = FENCE.exec(line))) {
      const fence = m[1];
      const lang = m[2].toLowerCase();
      const body = [];
      let k = i + 1;
      while (k < lines.length && !new RegExp(`^ {0,3}${fence[0]}{${fence.length},}\\s*$`).test(lines[k])) body.push(lines[k++]);
      if (k >= lines.length) {
        ctx.where = `line ${here}`;
        warn(ctx, 'a code block is never closed; it runs to the end');
      }
      blocks.push({ t: lang === 'chart' ? 'chart' : 'pre', lang, text: body.join('\n'), line: here });
      i = k + 1;
    } else if ((m = HEADING.exec(line))) {
      let text = m[2];
      let attrs = {};
      const a = /\s*\{([^{}]*)\}\s*$/.exec(text);
      if (a) {
        const parsed = parseAttrs(a[1]);
        if (parsed) {
          attrs = parsed;
          text = text.slice(0, a.index);
        }
      }
      blocks.push({ t: 'h', level: m[1].length, text, ...attrs, line: here });
      i++;
    } else if (HR.test(line)) {
      blocks.push({ t: 'hr', line: here });
      i++;
    } else if (/^\\pagebreak\s*$/.test(line)) {
      blocks.push({ t: 'pb', line: here });
      i++;
    } else if (/^ {0,3}>/.test(line)) {
      const inner = [];
      let k = i;
      while (k < lines.length && /^ {0,3}>/.test(lines[k])) inner.push(lines[k++].replace(/^ {0,3}> ?/, ''));
      let kind = null;
      let title = '';
      const tag = /^\[!(\w+)\][ \t]*(.*)$/.exec(inner[0]);
      if (tag && CALLOUTS[tag[1].toUpperCase()]) {
        kind = CALLOUTS[tag[1].toUpperCase()];
        title = tag[2].trim();
        inner.shift();
      } else if (tag) {
        ctx.where = `line ${here}`;
        warn(ctx, `unknown call-out [!${tag[1]}]; use NOTE, TIP, KEY, WARNING or PULL`);
      }
      const kids = parseBlocks(inner, ctx, here);
      let cite = '';
      const last = kids[kids.length - 1];
      if (last && last.t === 'p') {
        const parts = last.text.split('\n');
        const am = /^(?:—|--|―)\s*(.+)$/.exec(parts[parts.length - 1]);
        if (am) {
          cite = am[1];
          parts.pop();
          if (parts.length) last.text = parts.join('\n');
          else kids.pop();
        }
      }
      blocks.push({ t: 'quote', kind, title, cite, kids, line: here });
      i = k;
    } else if ((m = FNDEF.exec(line))) {
      const text = [m[2]];
      let k = i + 1;
      while (k < lines.length && (/^ {2,}\S/.test(lines[k]) || (isBlank(lines[k]) && /^ {2,}\S/.test(lines[k + 1] || '')))) {
        text.push(lines[k].trim());
        k++;
      }
      if (ctx.fnDefs.has(m[1])) {
        ctx.where = `line ${here}`;
        err(ctx, `footnote [^${m[1]}] is defined twice`);
      }
      ctx.fnDefs.set(m[1], text.filter(Boolean).join(' '));
      i = k;
    } else if (line.includes('|') && i + 1 < lines.length && lines[i + 1].includes('|') && SEPARATOR.test(lines[i + 1]) && /-/.test(lines[i + 1])) {
      const head = splitRow(line);
      const align = splitRow(lines[i + 1]).map((c) => (/^:-+:$/.test(c) ? 'c' : /-:$/.test(c) ? 'r' : /^:-/.test(c) ? 'l' : ''));
      const rows = [];
      let k = i + 2;
      while (k < lines.length && !isBlank(lines[k]) && lines[k].includes('|')) rows.push(splitRow(lines[k++]));
      if (head.length !== align.length) {
        ctx.where = `line ${here}`;
        warn(ctx, `the table header has ${head.length} columns but the separator row has ${align.length}`);
      }
      blocks.push({ t: 'table', head, align, rows: rows.map((r) => Array.from({ length: head.length }, (_, c) => r[c] ?? '')), line: here });
      i = k;
    } else if ((m = LIST.exec(line))) {
      const base0 = m[1].length;
      const ordered = /\d/.test(m[2]);
      const start = ordered ? parseInt(m[2], 10) : 1;
      const items = [];
      let k = i;
      while (k < lines.length) {
        const lm = LIST.exec(lines[k]);
        if (!lm || lm[1].length > base0 + 1 || /\d/.test(lm[2]) !== ordered) break;
        const content = lm[1].length + lm[2].length + (lm[3].length > 4 || !lm[3] ? 1 : lm[3].length);
        const itemLines = [lm[4]];
        const itemStart = base + k;
        k++;
        while (k < lines.length) {
          const l = lines[k];
          if (isBlank(l)) {
            let j = k;
            while (j < lines.length && isBlank(lines[j])) j++;
            if (j < lines.length && indentOf(lines[j]) >= content) {
              for (; k < j; k++) itemLines.push('');
              continue;
            }
            break;
          }
          if (indentOf(l) >= content) itemLines.push(l.slice(content));
          else if (!isBlank(lines[k - 1]) && !LIST.test(l) && !startsBlock(l)) itemLines.push(l.trim());
          else break;
          k++;
        }
        items.push(parseBlocks(itemLines, ctx, itemStart));
        let j = k;
        while (j < lines.length && isBlank(lines[j])) j++;
        if (j < lines.length && LIST.test(lines[j])) k = j;
        else break;
      }
      blocks.push({ t: ordered ? 'ol' : 'ul', start, items, line: here });
      i = k;
    } else {
      const text = [line.trim()];
      let k = i + 1;
      while (k < lines.length && !isBlank(lines[k]) && !startsBlock(lines[k]) && !(LIST.test(lines[k]) && /^ {0,3}([-*+]|1[.)])[ \t]/.test(lines[k]))) {
        text.push(lines[k].replace(/^\s+/, ''));
        k++;
      }
      const joined = text.join('\n').trimEnd();
      const im = IMAGE.exec(joined);
      if (im) {
        const attrs = im[4] ? parseAttrs(im[4]) : {};
        if (im[4] && !attrs) {
          ctx.where = `line ${here}`;
          warn(ctx, `unknown image attributes {${im[4]}}; use {#id}`);
        }
        blocks.push({ t: 'fig', alt: im[1], src: im[2], title: im[3] || '', id: attrs?.id, line: here });
      } else blocks.push({ t: 'p', text: joined, line: here });
      i = k;
    }
  }
  return blocks;
}

/** Table captions: a "Table: text" paragraph just before or just after a table. */
function attachCaptions(blocks) {
  const CAP = /^Table:\s*(.+?)(?:\s*\{#([\p{L}\p{N}_-]+)\})?$/su;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.t !== 'p' || b.text.includes('\n')) continue;
    const m = CAP.exec(b.text);
    if (!m) continue;
    const next = blocks[i + 1];
    const prev = blocks[i - 1];
    const target = next && next.t === 'table' && !next.caption ? next : prev && prev.t === 'table' && !prev.caption ? prev : null;
    if (target) {
      target.caption = m[1];
      target.id = m[2];
      blocks.splice(i, 1);
      i--;
    }
  }
  for (const b of blocks) {
    if (b.t === 'quote') attachCaptions(b.kids);
  }
}

/** Parse a Markdown string. Returns the blocks. */
export function parseMarkdown(src, ctx, where = 'body') {
  const lines = String(src ?? '').replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '').replace(/\t/g, '    ').split('\n');
  ctx.scope = where;
  ctx.where = '';
  const blocks = parseBlocks(lines, ctx);
  attachCaptions(blocks);
  return blocks;
}

// ---------------------------------------------------------------- numbering

function uniqueId(ctx, base) {
  let id = base;
  for (let k = 2; ctx.ids.has(id); k++) id = `${base}-${k}`;
  ctx.ids.add(id);
  return id;
}

function claimId(ctx, wanted, line) {
  if (ctx.ids.has(wanted)) {
    ctx.where = `line ${line}`;
    err(ctx, `the id "${wanted}" is used twice`);
    return uniqueId(ctx, wanted);
  }
  ctx.ids.add(wanted);
  return wanted;
}

/** Parse the JSON in a ```chart block once, so numbering and rendering agree. */
function loadChart(b, ctx) {
  if (b.spec !== undefined) return;
  ctx.where = `line ${b.line}`;
  try {
    b.spec = JSON.parse(b.text);
  } catch (e) {
    b.spec = null;
    err(ctx, `the chart is not valid JSON (${e.message})`);
    return;
  }
  const problems = checkChart(b.spec);
  if (problems.length) {
    for (const p of problems) err(ctx, p);
    b.spec = null;
  }
}

/**
 * Number headings, figures and tables, and record every anchor for cross-references.
 * Mutates the blocks (id, num, label).
 */
export function numberBlocks(blocks, ctx) {
  const counters = [0, 0, 0];
  let figN = 0;
  let tblN = 0;
  let prevLevel = 0;
  const walk = (list) => {
    for (const b of list) {
      ctx.where = `line ${b.line}`;
      if (b.t === 'h') {
        const plain = inlinePlain(b.text, ctx);
        b.plain = plain;
        if (b.level <= 3 && !b.unnum && ctx.numbered) {
          counters[b.level - 1]++;
          for (let k = b.level; k < 3; k++) counters[k] = 0;
          b.num = counters.slice(0, b.level).join('.');
        }
        if (b.level > prevLevel + 1 && prevLevel > 0) warn(ctx, `the heading "${plain}" jumps from level ${prevLevel} to ${b.level}`);
        prevLevel = b.level;
        b.id = b.id ? claimId(ctx, b.id, b.line) : uniqueId(ctx, slugify(plain));
        const label = b.num ? `${ctx.labels.section || 'Section'} ${b.num}` : plain;
        ctx.anchors.set(b.id, { kind: 'section', label });
        ctx.headings.push({ level: b.level, id: b.id, num: b.num || '', text: plain, unnum: !b.num });
      } else if (b.t === 'fig' || b.t === 'chart') {
        if (b.t === 'chart') {
          loadChart(b, ctx);
          b.alt = b.spec?.caption || '';
          b.id = b.spec?.id;
          b.title = b.spec?.source || '';
          if (b.spec && !b.alt) warn(ctx, 'a chart has no "caption"; it will not be numbered');
        }
        if (b.t === 'fig' && !b.alt.trim()) warn(ctx, 'an image has no description; add text inside ![ ] for the caption and alt text');
        if (b.alt.trim()) {
          b.n = ++figN;
          b.id = b.id ? claimId(ctx, b.id, b.line) : uniqueId(ctx, `fig-${figN}`);
          b.label = `${ctx.labels.figure || 'Figure'} ${figN}`;
          ctx.anchors.set(b.id, { kind: 'figure', label: b.label });
          ctx.figures.push({ id: b.id, label: b.label, text: inlinePlain(b.alt, ctx) });
        }
      } else if (b.t === 'table') {
        if (b.caption) {
          b.n = ++tblN;
          b.id = b.id ? claimId(ctx, b.id, b.line) : uniqueId(ctx, `tbl-${tblN}`);
          b.label = `${ctx.labels.table || 'Table'} ${tblN}`;
          ctx.anchors.set(b.id, { kind: 'table', label: b.label });
          ctx.tables.push({ id: b.id, label: b.label, text: inlinePlain(b.caption, ctx) });
        }
      } else if (b.t === 'quote') walk(b.kids);
      else if (b.t === 'ul' || b.t === 'ol') b.items.forEach(walk);
    }
  };
  walk(blocks);
}

// ---------------------------------------------------------------- rendering

function renderAsset(b, ctx) {
  const src = b.src;
  if (/^https:\/\//i.test(src)) return { url: src, remote: true };
  if (/^[a-z][a-z0-9+.-]*:/i.test(src) || src.startsWith('//')) {
    err(ctx, `image "${src.slice(0, 50)}" is not allowed; use a local file or an https address`);
    return null;
  }
  const ext = /\.([a-z0-9]+)$/i.exec(src)?.[1]?.toLowerCase();
  if (!IMAGE_TYPES[ext]) {
    err(ctx, `image "${src}" must be png, jpg, gif, webp or svg`);
    return null;
  }
  if (!ctx.readAsset) {
    err(ctx, `image "${src}" cannot be read here`);
    return null;
  }
  const asset = ctx.readAsset(src);
  if (!asset || asset.error) {
    err(ctx, asset?.error || `image "${src}" was not found`);
    return null;
  }
  return { url: `data:${IMAGE_TYPES[ext]};base64,${asset.base64}`, remote: false };
}

function listHtml(b, ctx) {
  const tag = b.t;
  const li = b.items
    .map((kids) => {
      const [first, ...rest] = kids;
      const head = first && first.t === 'p' ? inlineHtml(first.text, ctx) : '';
      const tail = (first && first.t === 'p' ? rest : kids).map((k) => renderBlock(k, ctx)).join('');
      return `<li>${head}${tail}</li>`;
    })
    .join('');
  return `<${tag} class="md"${tag === 'ol' && b.start !== 1 ? ` start="${b.start}"` : ''}>${li}</${tag}>`;
}

/** Render one block to an HTML string. */
export function renderBlock(b, ctx, top = false) {
  ctx.where = `line ${b.line}`;
  switch (b.t) {
    case 'h': {
      const title = inlineHtml(b.text, ctx);
      const num = b.num ? `<span class="hn">${esc(b.num)}</span>` : '';
      const attrs = ` id="${esc(b.id)}" data-keep="1"${b.level === 1 ? ` data-run="${esc(b.plain)}"` : ''}${b.level === 1 && ctx.chapterBreak && top ? ' data-break="before"' : ''}`;
      if (b.level === 4) return `<h4${attrs}>${title}</h4>`;
      return `<h${b.level} class="${b.level === 1 ? 'chap' : b.level === 2 ? 'sec' : 'sub'}${b.num ? '' : ' unnum'}"${attrs}>${num}<span class="ht">${title}</span></h${b.level}>`;
    }
    case 'p':
      return `<p dir="auto">${inlineHtml(b.text, ctx)}</p>`;
    case 'ul':
    case 'ol':
      return listHtml(b, ctx);
    case 'pre':
      return `<pre class="code" dir="ltr"${b.lang ? ` data-lang="${esc(b.lang)}"` : ''}><code>${esc(b.text)}</code></pre>`;
    case 'hr':
      return '<hr class="rule">';
    case 'pb':
      return '<div class="pagebreak" data-break="before"></div>';
    case 'quote': {
      const kids = b.kids.map((k) => renderBlock(k, ctx)).join('');
      if (b.kind === 'pull') {
        return `<blockquote class="pull" dir="auto">${kids}${b.cite ? `<footer>${inlineHtml(b.cite, ctx)}</footer>` : ''}</blockquote>`;
      }
      if (b.kind) {
        const title = b.title ? inlineHtml(b.title, ctx) : esc(ctx.labels[b.kind] || b.kind);
        return `<aside class="callout callout-${b.kind}" dir="auto"><p class="callout-title">${title}</p>${kids}</aside>`;
      }
      return `<blockquote class="quote" dir="auto">${kids}${b.cite ? `<footer>${inlineHtml(b.cite, ctx)}</footer>` : ''}</blockquote>`;
    }
    case 'table': {
      const cell = (c, tag, k) => `<${tag}${b.align[k] ? ` class="al-${b.align[k]}"` : ''}${tag === 'th' ? ' scope="col"' : ''} dir="auto">${inlineHtml(c, ctx)}</${tag}>`;
      const cap = b.caption
        ? `<p class="cap"><span class="cap-n">${esc(b.label)}</span><span class="cap-t" dir="auto">${inlineHtml(b.caption, ctx)}</span></p>`
        : '';
      return `<div class="tbl"${b.id ? ` id="${esc(b.id)}"` : ''}>${cap}<table><thead><tr>${b.head.map((c, k) => cell(c, 'th', k)).join('')}</tr></thead><tbody>${b.rows
        .map((r) => `<tr>${r.map((c, k) => cell(c, 'td', k)).join('')}</tr>`)
        .join('')}</tbody></table></div>`;
    }
    case 'chart': {
      if (!b.spec) return '';
      const svg = chartSvg(b.spec, { lang: ctx.lang });
      return figureHtml(b, `<div class="fig-img">${svg}</div>`, ctx);
    }
    case 'fig': {
      const asset = renderAsset(b, ctx);
      if (!asset) return '';
      const alt = inlinePlain(b.alt, ctx);
      return figureHtml(b, `<div class="fig-img"><img src="${esc(asset.url)}" alt="${esc(alt)}"${asset.remote ? ' loading="eager" referrerpolicy="no-referrer"' : ''}></div>`, ctx);
    }
    default:
      return '';
  }
}

function figureHtml(b, inner, ctx) {
  if (!b.n) return `<figure class="fig">${inner}</figure>`;
  const src = b.title ? `<span class="fig-src" dir="auto">${inlineHtml(b.title, ctx)}</span>` : '';
  return `<figure class="fig" id="${esc(b.id)}">${inner}<figcaption><span class="cap-n">${esc(b.label)}</span><span class="cap-t" dir="auto">${inlineHtml(b.alt, ctx)}</span>${src}</figcaption></figure>`;
}

/** Render a list of top-level blocks to one HTML string each. */
export function renderBlocks(blocks, ctx) {
  return blocks.map((b) => renderBlock(b, ctx, true)).filter(Boolean);
}

/** Plain text of every paragraph, for the word count. */
export function countWords(blocks, ctx) {
  let words = 0;
  const walk = (list) => {
    for (const b of list) {
      if (b.t === 'p' || b.t === 'h') words += wordCount(inlinePlain(b.text, ctx));
      else if (b.t === 'quote') walk(b.kids);
      else if (b.t === 'ul' || b.t === 'ol') b.items.forEach(walk);
    }
  };
  walk(blocks);
  return words;
}
