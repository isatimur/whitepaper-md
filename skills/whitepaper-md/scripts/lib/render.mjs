// Render a compiled report to one self-contained HTML file.
// The file holds the flat list of items (#wp-src), the theme CSS, and the page script.
// The script lays the items out on sheets of paper, so the HTML you open on screen is
// the same pages you print. @page matches the paper, so "Save as PDF" gives one PDF page per sheet.

import { esc, langDir, safeJson } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { compile } from './compile.mjs';
import { paginateClient } from './paginate.mjs';

const MM = 96 / 25.4;

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%;background:#cfd3d9}
body{background:#cfd3d9;min-height:100vh}
a{color:inherit}
#wp-pages{display:flex;flex-direction:column;align-items:center;gap:16px;padding:24px 0 56px}
.nojs{max-width:40em;margin:2rem auto;padding:1rem;font:16px/1.5 system-ui,sans-serif;background:#fff}
.sheet{position:relative;flex:none;width:var(--pw);height:var(--ph);overflow:hidden;background:var(--paper,#fff);color:var(--ink,#111);
  box-shadow:0 1px 2px rgba(15,20,30,.12),0 14px 38px rgba(15,20,30,.18)}
.sheet-body{position:absolute;top:var(--mt);bottom:var(--mb);left:var(--mx);right:var(--mx);overflow:hidden;
  font-family:var(--f-body);font-size:var(--fs);line-height:var(--lh);color:var(--ink);font-kerning:normal;
  font-variant-ligatures:common-ligatures;text-rendering:optimizeLegibility;hyphens:auto;-webkit-hyphens:auto;overflow-wrap:break-word;
  display:flow-root}
.sheet--cover .sheet-body{inset:0;overflow:hidden}
.sheet-body>*{margin-bottom:var(--gap,.8em)}
.sheet-body>:last-child{margin-bottom:0}
.sheet-body>:first-child{margin-top:0!important}
.sheet-body p{orphans:2;widows:2}
.sheet-body a{color:inherit}
.run-head,.run-foot{font-family:var(--f-body);position:absolute;left:var(--mx);right:var(--mx);display:flex;justify-content:space-between;align-items:baseline;gap:1.2em;white-space:nowrap}
.run-head{top:var(--hy,11mm)}
.run-foot{bottom:var(--fy,10mm)}
.run-head span,.run-foot>span{overflow:hidden;text-overflow:ellipsis;min-width:0}
.rf-r{flex:none}
.rf-r b{font-weight:inherit;font-variant-numeric:tabular-nums}

/* Cover: themes draw it; these are the mechanics */
.cover{position:absolute;inset:0;overflow:hidden}
.cover-art{position:absolute;inset:0}
.cover-in{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between}

/* Links, notes, citations */
.sheet-body a.ext,.sheet-body a.xref,.sheet-body .cite a,.sheet-body a.url{color:var(--link,var(--accent));text-decoration:underline;text-decoration-thickness:.05em;text-underline-offset:.16em;text-decoration-color:color-mix(in srgb,currentColor 40%,transparent)}
.sheet-body a.url{overflow-wrap:anywhere;font-size:.92em}
.sheet-body .cite a{text-decoration:none}
sup.fn{font-size:.7em;line-height:0;vertical-align:super;font-weight:600;margin-inline-start:.08em}
sup.fn a{text-decoration:none;color:var(--accent)}
del{opacity:.6}
code{font-family:var(--f-mono);font-size:.88em;letter-spacing:-.01em}
.sheet-body hr.rule{border:0;height:1px;background:var(--rule);margin-block:1.2em}

/* Lists */
ul.md{list-style:none}
ul.md li{position:relative;padding-inline-start:1.4em}
ul.md li::before{content:"";position:absolute;inset-inline-start:.25em;top:.62em;width:.32em;height:.32em;background:var(--accent);border-radius:50%}
ol.md{padding-inline-start:1.7em}
ol.md li{padding-inline-start:.25em}
ol.md li::marker{color:var(--accent);font-weight:700;font-variant-numeric:tabular-nums}
ul.md li+li,ol.md li+li{margin-top:.28em}
li>ul.md,li>ol.md{margin-top:.28em}

/* Tables, figures, captions */
.tbl{break-inside:avoid}
.tbl table{width:100%;border-collapse:collapse;font-size:.88em;line-height:1.35}
.tbl th,.tbl td{padding:.42em .6em;text-align:start;vertical-align:top}
.tbl .al-r{text-align:end;font-variant-numeric:tabular-nums}
.tbl .al-c{text-align:center}
.cap,.sheet-body figcaption{font-size:.88em;line-height:1.35}
.cap{margin-bottom:.55em}
.cap-n{font-weight:700;margin-inline-end:.6em}
.cap-t{display:inline}
.fig{break-inside:avoid}
.fig-img img{display:block;max-width:100%;height:auto;max-height:150mm;margin-inline:auto}
.fig-img svg{display:block;width:100%;height:auto}
.fig figcaption{margin-top:.6em}
.fig-src{display:block;margin-top:.15em;color:var(--muted);font-size:.92em}
.chart text{font-family:var(--f-body);fill:var(--muted);font-size:11px}
.chart .val{fill:var(--ink);font-weight:600;font-size:11px}
.chart .unit{font-style:italic}
.chart .lab{fill:var(--ink)}
.chart .grid{stroke:var(--rule);stroke-width:1}
.chart .axis{stroke:var(--ink);stroke-width:1.2}
.chart .bar.s0,.chart .sw.s0,.chart .dot.s0{fill:var(--c0)}
.chart .bar.s1,.chart .sw.s1,.chart .dot.s1{fill:var(--c1)}
.chart .bar.s2,.chart .sw.s2,.chart .dot.s2{fill:var(--c2)}
.chart .bar.s3,.chart .sw.s3,.chart .dot.s3{fill:var(--c3)}
.chart .line{fill:none;stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}
.chart .line.s0{stroke:var(--c0)}.chart .line.s1{stroke:var(--c1)}.chart .line.s2{stroke:var(--c2)}.chart .line.s3{stroke:var(--c3)}
.chart .dot{stroke:var(--paper,#fff);stroke-width:1.5}
pre.code{font-family:var(--f-mono);font-size:.78em;line-height:1.5;padding:.8em 1em;background:var(--tint);white-space:pre-wrap;overflow-wrap:anywhere;direction:ltr;text-align:left;hyphens:none}
pre.code code{font-size:1em;letter-spacing:0}
.pagebreak{height:0;margin:0!important}

/* Contents */
.toc-item{display:flex;align-items:baseline;gap:.55em;text-decoration:none;color:inherit;margin-bottom:.5em}
.toc-item .tn{flex:none;min-width:2.3em}
.toc-item .tt{flex:0 1 auto;min-width:0}
.toc-item .tl{flex:1 1 1.5em;min-width:1em;border-bottom:1px dotted currentColor;opacity:.38;transform:translateY(-.28em)}
.toc-item .pg{flex:none;min-width:1.8em;text-align:end;font-variant-numeric:tabular-nums}
.toc-item.l2{padding-inline-start:2.3em}
.toc-item.l3{padding-inline-start:4.6em}
.toc-item.lf .tn{min-width:5.2em}

/* Highlights, keywords */
.highlights{display:grid;grid-template-columns:repeat(var(--hn,3),1fr);gap:.9em}
.highlights.n1{--hn:1}.highlights.n2{--hn:2}.highlights.n3{--hn:3}.highlights.n4{--hn:4}
.hl{display:flex;flex-direction:column;gap:.25em}
.hl-v{display:block;overflow-wrap:anywhere}

/* Back links are for screens */
a.back{text-decoration:none;color:var(--accent);font-size:.9em}

/* Screen: a page fitted to a narrow window is scaled by the script; here only the preview row */
html[data-preview] body{background:#e7e9ee}
html[data-preview] #wp-pages{flex-direction:row;align-items:flex-start;gap:16px;padding:12px;justify-content:flex-start}

@media print{
  html,body{width:var(--pw);background:none!important;min-height:0}
  #wp-pages{display:block!important;padding:0!important;gap:0;zoom:1!important}
  .sheet{box-shadow:none;break-after:page;page-break-after:always;break-inside:avoid}
  .sheet:last-child{break-after:auto;page-break-after:auto}
  a.back{display:none}
  html[data-preview] #wp-pages{display:flex!important}
}
`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const BOOT = `(function(){var run=${paginateClient.toString()};
var go=function(){try{run()}catch(e){document.documentElement.setAttribute('data-fit','error');console.error(e)}};
go();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(go);
window.addEventListener('load',go);})();`;

/**
 * Render a compiled report as a full HTML page.
 * @param {object} compiled the result of compile()
 * @param {object} meta     the JSON meta
 */
export function renderReport(compiled, meta, { theme, paper, webfonts = true, preview = false } = {}) {
  const t = pickTheme(theme || meta.theme || DEFAULT_THEME);
  const p = pickPaper(paper || meta.paper || DEFAULT_PAPER);
  const lang = meta.lang || 'en';
  const cfg = {
    labels: { page: compiled.labels.page, of: compiled.labels.of, continued: compiled.labels.continued },
    runningTitle: meta.runningTitle || meta.title,
    footer: [meta.organisation, meta.version ? `${compiled.labels.version} ${meta.version}` : ''].filter(Boolean).join(' · '),
    preview: Boolean(preview),
  };
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending"${preview ? ' data-preview="1"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="generator" content="whitepaper-md">
${webfonts ? fontLink([t]) : ''}
<style>
@page{size:${p.w}mm ${p.h}mm;margin:0}
:root{--pw:${p.w}mm;--ph:${p.h}mm}
${BASE_CSS}
${t.css}
</style>
</head>
<body class="theme-${t.id}">
<noscript><p class="nojs">This report lays out its pages with a small script. Turn on JavaScript to see the pages, then print or save as PDF.</p></noscript>
<div id="wp-src">
${compiled.items.join('\n')}
</div>
<div id="wp-pages" aria-label="${esc(meta.title)}"></div>
<script type="application/json" id="wp-cfg">${safeJson(cfg)}</script>
<script>${BOOT}</script>
</body>
</html>
`;
}

/** Compile and render one report. Throws with every problem listed when the body is bad. */
export function renderDocument(meta, markdown, opts = {}) {
  const theme = opts.theme || meta.theme || DEFAULT_THEME;
  pickTheme(theme);
  const compiled = compile(meta, markdown, { theme, readAsset: opts.readAsset });
  if (compiled.errors.length) throw new Error(compiled.errors.map((e) => `  - ${e}`).join('\n'));
  return renderReport(compiled, meta, { ...opts, theme });
}

/** Render the same report in several themes side by side (cover and first chapter page), for the user to pick one. */
export function renderPreview(meta, markdown, { themes = THEME_IDS, paper, webfonts = true, readAsset } = {}) {
  const p = pickPaper(paper || meta.paper || DEFAULT_PAPER);
  const scale = 0.4;
  const w = Math.round((2 * p.w * MM + 16 + 24));
  const h = Math.round(p.h * MM + 24);
  const figures = themes.map((id) => {
    const t = pickTheme(id);
    const html = renderDocument(meta, markdown, { theme: id, paper: paper || meta.paper, webfonts, preview: true, readAsset });
    return `<figure class="pv"><div class="pv-frame" style="width:${Math.round(w * scale)}px;height:${Math.round(h * scale)}px"><iframe title="${esc(t.label)}" loading="eager" style="width:${w}px;height:${h}px;transform:scale(${scale})" srcdoc="${esc(html)}"></iframe></div><figcaption><b>${esc(t.id)}</b> <span>· ${esc(t.label)}</span><small>${esc(t.mood)}</small></figcaption></figure>`;
  });
  const lang = meta.lang || 'en';
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Theme previews: ${esc(meta.title)}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#e7e9ee;font:15px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1b1f27;padding:28px 24px 48px}
h1{font-size:18px;font-weight:600;margin-bottom:4px}
.lead{color:#5b6372;margin-bottom:22px}
.grid{display:flex;flex-wrap:wrap;gap:30px 28px;align-items:flex-start}
.pv{display:flex;flex-direction:column;gap:10px}
.pv-frame{overflow:hidden;border-radius:4px;background:#fff;box-shadow:0 1px 2px rgba(15,20,30,.12),0 12px 30px rgba(15,20,30,.14)}
iframe{border:0;transform-origin:0 0;display:block}
figcaption{font-size:14px}
figcaption span{color:#5b6372}
figcaption small{display:block;color:#5b6372;max-width:46ch;margin-top:2px;font-size:13px}
</style>
</head>
<body>
<h1>Pick a theme for “${esc(meta.title)}”</h1>
<p class="lead">${themes.length} themes, ${esc(PAPERS[paper || meta.paper || DEFAULT_PAPER].label)}. Each shows the cover and the first chapter page. Language: ${esc(lang)}.</p>
<div class="grid">
${figures.join('\n')}
</div>
</body>
</html>
`;
}
