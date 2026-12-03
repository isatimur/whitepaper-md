// Compile one report: the JSON meta plus the Markdown body become a flat list of HTML
// items (cover, abstract, contents, chapters, notes, references). The page script
// (paginate.mjs) places those items on sheets of paper, one after another.

import { esc, slugify } from './text.mjs';
import { labelsFor } from './labels.mjs';
import { validate } from './validate.mjs';
import { THEMES, DEFAULT_THEME } from '../themes/index.mjs';
import {
  createContext, parseMarkdown, numberBlocks, renderBlock, renderBlocks, inlineHtml, inlinePlain, countWords,
} from './markdown.mjs';

const MAX_ASSET_BYTES = 6 * 1024 * 1024;

/**
 * Compile a report.
 * @param {object} meta     the parsed JSON file
 * @param {string} markdown the Markdown body
 * @param {object} opts     { theme, readAsset(path) -> { base64 } | { error } }
 * @returns {{ items: string[], toc: object[], title: string, errors: string[], warnings: string[], stats: object, labels: object, chapterBreak: boolean }}
 */
export function compile(meta, markdown, opts = {}) {
  const check = validate(meta);
  const errors = [...check.errors];
  const warnings = [...check.warnings];
  if (check.errors.length) return { items: [], toc: [], title: '', errors, warnings, stats: {}, labels: {}, chapterBreak: true };

  const theme = THEMES[opts.theme || meta.theme || DEFAULT_THEME];
  const lang = meta.lang || 'en';
  const labels = labelsFor(lang, meta.labels);
  const chapterBreak = meta.chapterBreak ?? theme?.chapterBreak ?? true;
  const ctx = createContext({
    lang,
    labels,
    numbered: meta.numbered !== false,
    chapterBreak,
    references: meta.references || [],
    readAsset: opts.readAsset,
  });

  // Parse, number, then render. The abstract goes first so citations number in reading order.
  const abstractBlocks = meta.abstract ? parseMarkdown(meta.abstract, ctx, 'abstract') : [];
  const bodyBlocks = parseMarkdown(markdown, ctx, 'body');
  if (!bodyBlocks.length) ctx.errors.push('the Markdown body is empty');
  const bodyScope = 'body';
  ctx.scope = bodyScope;
  ctx.where = '';
  numberBlocks(bodyBlocks, ctx);

  ctx.scope = 'abstract';
  const abstractKept = abstractBlocks.filter((b) => {
    if (['h', 'fig', 'chart', 'table'].includes(b.t)) {
      ctx.where = `line ${b.line}`;
      ctx.warnings.push(`abstract line ${b.line}: headings, figures and tables are skipped in the abstract`);
      return false;
    }
    return true;
  });
  const abstractHtml = renderBlocks(abstractKept, ctx).map((h) => (h.startsWith('<p dir="auto">') ? h.replace('<p dir="auto">', '<p class="abs" dir="auto">') : h));
  ctx.scope = bodyScope;
  const body = renderBlocks(bodyBlocks, ctx);

  // Notes (footnotes shown at the end) in the order they were first cited.
  const noteBlocks = ctx.fnOrder.map((id, k) => {
    const n = k + 1;
    return `<p class="endnote" id="fn-${n}" dir="auto"><span class="en">${n}</span><span class="et">${inlineHtml(ctx.fnDefs.get(id), ctx)} <a class="back" href="#fnref-${n}" aria-label="Back to the text">↩</a></span></p>`;
  });
  for (const id of ctx.fnDefs.keys()) if (!ctx.fnOrder.includes(id)) warnings.push(`footnote [^${id}] is defined but never used`);

  // References: cited ones first, in order of citation; the rest after, with a warning.
  const refs = meta.references || [];
  const cited = ctx.citeOrder.map((id) => refs.find((r) => r.id === id));
  const uncited = refs.filter((r) => !ctx.citeOrder.includes(r.id));
  for (const r of uncited) warnings.push(`reference "${r.id}" is never cited; cite it with [@${r.id}] or remove it`);
  const refBlocks = [...cited, ...uncited].map((r, k) => {
    const link = r.url ? ` <a class="url" href="${esc(r.url)}">${esc(r.url)}</a>` : '';
    return `<p class="ref" id="ref-${k + 1}" dir="auto"><span class="rn">[${k + 1}]</span><span class="rt">${inlineHtml(r.text, ctx)}${link}</span></p>`;
  });

  const heading = (id, text, extra = '') =>
    `<h1 class="chap unnum" id="${id}" data-keep="1" data-run="${esc(text)}"${chapterBreak ? ' data-break="before"' : ''}${extra}><span class="ht">${esc(text)}</span></h1>`;
  const front = (id, text) => `<h1 class="front-title" id="${id}" data-keep="1" data-break="before" data-run="${esc(text)}"><span class="ht">${esc(text)}</span></h1>`;

  // Table of contents.
  const depth = meta.tocDepth || 2;
  const toc = ctx.headings.filter((h) => h.level <= depth);
  const extra = [];
  if (noteBlocks.length) extra.push({ level: 1, id: 'notes', num: '', text: labels.notes, unnum: true });
  if (refBlocks.length) extra.push({ level: 1, id: 'references', num: '', text: labels.references, unnum: true });
  const tocEntries = [...toc, ...extra];
  const tocHtml = [];
  if (meta.toc !== false && tocEntries.length) {
    tocHtml.push(front('toc', labels.contents));
    for (const h of tocEntries) {
      tocHtml.push(
        `<a class="toc-item l${h.level}" href="#${esc(h.id)}"><span class="tn">${esc(h.num)}</span><span class="tt" dir="auto">${esc(h.text)}</span><span class="tl" aria-hidden="true"></span><span class="pg" data-for="${esc(h.id)}">00</span></a>`,
      );
    }
    if (meta.lists !== false) {
      for (const [list, label] of [[ctx.figures, labels.figures], [ctx.tables, labels.tables]]) {
        if (!list.length) continue;
        tocHtml.push(`<h2 class="toc-sub" data-keep="1">${esc(label)}</h2>`);
        for (const f of list) {
          tocHtml.push(
            `<a class="toc-item lf" href="#${esc(f.id)}"><span class="tn">${esc(f.label)}</span><span class="tt" dir="auto">${esc(f.text)}</span><span class="tl" aria-hidden="true"></span><span class="pg" data-for="${esc(f.id)}">00</span></a>`,
          );
        }
      }
    }
  }

  // Front matter.
  const items = [coverHtml(meta, labels)];
  const absTitle = meta.abstractTitle || labels.abstract;
  if (abstractHtml.length || meta.highlights?.length) {
    items.push(front('abstract', absTitle));
    if (meta.highlights?.length) {
      items.push(
        `<div class="highlights n${meta.highlights.length}">${meta.highlights
          .map((h) => `<div class="hl"><span class="hl-v" dir="auto">${esc(h.value)}</span><span class="hl-l" dir="auto">${esc(h.label)}</span></div>`)
          .join('')}</div>`,
      );
    }
    items.push(...abstractHtml);
    if (meta.keywords?.length) {
      items.push(`<p class="kw" dir="auto"><span class="kw-l">${esc(labels.keywords)}</span> ${meta.keywords.map(esc).join('<span class="kw-s"> · </span>')}</p>`);
    }
  }
  items.push(...tocHtml);
  items.push('<div class="pagebreak" data-break="before"></div>');
  items.push(...body);
  if (noteBlocks.length) items.push(heading('notes', labels.notes), ...noteBlocks);
  if (refBlocks.length) items.push(heading('references', labels.references), ...refBlocks);

  const words = countWords(abstractKept, ctx) + countWords(bodyBlocks, ctx);
  const stats = {
    words,
    sections: ctx.headings.length,
    figures: ctx.figures.length,
    tables: ctx.tables.length,
    references: refs.length,
    notes: noteBlocks.length,
  };
  return {
    items,
    toc: tocEntries,
    title: meta.title,
    errors: [...errors, ...ctx.errors],
    warnings: [...warnings, ...ctx.warnings],
    stats,
    labels,
    chapterBreak,
  };
}

function coverHtml(meta, labels) {
  const authors = (meta.authors || []).map((a) => `<span dir="auto">${esc(a)}</span>`).join('');
  const facts = [
    meta.date ? [labels.date, meta.date] : null,
    meta.version ? [labels.version, meta.version] : null,
  ].filter(Boolean);
  return `<section class="cover" data-kind="cover" aria-label="${esc(meta.title)}">
<div class="cover-art" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
<div class="cover-in">
<div class="cv-top">${meta.organisation ? `<p class="cv-org" dir="auto">${esc(meta.organisation)}</p>` : '<p class="cv-org"></p>'}${meta.kicker ? `<p class="cv-kicker" dir="auto">${esc(meta.kicker)}</p>` : ''}</div>
<div class="cv-mid"><h1 class="cv-title" dir="auto">${esc(meta.title)}</h1>${meta.subtitle ? `<p class="cv-sub" dir="auto">${esc(meta.subtitle)}</p>` : ''}</div>
<div class="cv-bot">${authors ? `<div class="cv-authors"><span class="cv-label">${esc(labels.by)}</span>${authors}</div>` : ''}${
    facts.length ? `<dl class="cv-meta">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd dir="auto">${esc(v)}</dd></div>`).join('')}</dl>` : ''
  }${meta.disclaimer ? `<p class="cv-disc" dir="auto">${esc(meta.disclaimer)}</p>` : ''}</div>
</div>
</section>`;
}

// Re-exported so callers need one import for the Markdown pieces they use.
export { inlinePlain, renderBlock, slugify };
