// Engine tests: validation, Markdown, numbering, charts, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, FIELDS } from '../skills/whitepaper-md/scripts/lib/validate.mjs';
import { compile } from '../skills/whitepaper-md/scripts/lib/compile.mjs';
import { renderReport, renderPreview, renderDocument } from '../skills/whitepaper-md/scripts/lib/render.mjs';
import { textDir, langDir, esc, safeUrl, slugify } from '../skills/whitepaper-md/scripts/lib/text.mjs';
import { checkChart, chartSvg } from '../skills/whitepaper-md/scripts/lib/chart.mjs';
import { labelsFor, LABEL_KEYS } from '../skills/whitepaper-md/scripts/lib/labels.mjs';
import { PAPERS, PAPER_IDS } from '../skills/whitepaper-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/whitepaper-md/scripts/themes/index.mjs';
import { readReport } from '../skills/whitepaper-md/scripts/whitepaper-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exDir = path.join(root, 'examples');
const examples = fs.readdirSync(exDir).filter((d) => fs.existsSync(path.join(exDir, d, 'paper.json')));
const base = { title: 'Test report', body: 'paper.md' };
const md = (text, meta = {}, opts = {}) => compile({ ...base, ...meta }, text, opts);

test('there are at least five examples, and every example compiles without errors', () => {
  assert.ok(examples.length >= 5, `found ${examples.length}`);
  for (const ex of examples) {
    const { meta, markdown, readAsset } = readReport(path.join(exDir, ex, 'paper.json'));
    const c = compile(meta, markdown, { readAsset });
    assert.deepEqual(c.errors, [], ex);
  }
});

test('validate: required fields, unknown fields, limits, enums, lists', () => {
  assert.deepEqual(validate({ ...base, abstract: 'x' }), { errors: [], warnings: [] });
  assert.match(validate({ body: 'x.md' }).errors.join(), /"title" is required/);
  assert.match(validate({ title: 'x' }).errors.join(), /"body" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, title: 'x'.repeat(161) }).errors.join(), /161 characters; the limit is 160/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, tocDepth: 5 }).errors.join(), /tocDepth/);
  assert.match(validate({ ...base, toc: 'yes' }).errors.join(), /"toc" must be true or false/);
  assert.match(validate({ ...base, authors: 'Ada' }).errors.join(), /"authors" must be a list/);
  assert.match(validate({ ...base, highlights: [{ value: '1' }] }).errors.join(), /needs "value" and "label"/);
  assert.match(validate({ ...base, references: [{ id: 'a', text: 'T', url: 'javascript:alert(1)' }] }).errors.join(), /"url" must be/);
  assert.match(validate({ ...base, references: [{ id: 'a', text: 'T' }, { id: 'a', text: 'U' }] }).errors.join(), /used twice/);
  assert.match(validate({ ...base, labels: { bogus: 'x' } }).errors.join(), /unknown key "bogus"/);
  assert.match(validate({ ...base, body: 'https://example.com/x.md' }).errors.join(), /file path/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.equal(validate(base).warnings.length, 1, 'warns when there is no abstract');
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, kicker: '🌱'.repeat(60) }).errors, []);
  assert.equal(validate({ ...base, kicker: '🌱'.repeat(61) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/whitepaper-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/whitepaper-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/whitepaper-md.schema.json to skills/whitepaper-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.deepEqual(Object.keys(schema.properties), FIELDS);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
  assert.deepEqual(Object.keys(schema.properties.labels.properties), LABEL_KEYS);
});

test('markdown: numbered headings, ids, paragraphs, lists and inline marks', () => {
  const c = md('# One\n\nText with *em*, **strong**, `code` and a [link](https://example.com).\n\n## Two\n\n- a\n- b\n  - nested\n\n1. x\n2. y\n\n### Three\n\n#### Four');
  const html = c.items.join('\n');
  assert.match(html, /<h1 class="chap" id="one"[^>]*><span class="hn">1<\/span><span class="ht">One<\/span><\/h1>/);
  assert.match(html, /<span class="hn">1\.1<\/span>/);
  assert.match(html, /<span class="hn">1\.1\.1<\/span>/);
  assert.match(html, /<h4 id="four"/);
  assert.match(html, /<em>em<\/em>, <strong>strong<\/strong>, <code>code<\/code>/);
  assert.match(html, /<a href="https:\/\/example.com" class="ext">link<\/a>/);
  assert.match(html, /<ul class="md"><li>a<\/li><li>b<ul class="md"><li>nested<\/li><\/ul><\/li><\/ul>/);
  assert.match(html, /<ol class="md"><li>x<\/li><li>y<\/li><\/ol>/);
  assert.deepEqual(c.errors, []);
  assert.match(md('# A {-}\n\n# B').items.join(), /h1 class="chap unnum"/);
  assert.doesNotMatch(md('# A', { numbered: false }).items.join(), /class="hn"/);
  assert.match(md('# A {#custom}').items.join(), /id="custom"/);
});

test('markdown: tables with captions, alignment and numbering', () => {
  const c = md('Table: Sizes {#tbl-sizes}\n\n| Name | Count |\n|:--|--:|\n| A | 1 |\n| B | 2 |\n\nSee [[tbl-sizes]].');
  const html = c.items.join('\n');
  assert.match(html, /<p class="cap"><span class="cap-n">Table 1<\/span>/);
  assert.match(html, /<th class="al-l" scope="col" dir="auto">Name<\/th><th class="al-r"/);
  assert.match(html, /<a class="xref" href="#tbl-sizes">Table 1<\/a>/);
  assert.deepEqual(c.errors, []);
  assert.equal(c.stats.tables, 1);
  // A caption after the table works too.
  assert.match(md('| A |\n|---|\n| 1 |\n\nTable: After').items.join(), /Table 1/);
});

test('markdown: footnotes, citations and cross-references number in reading order', () => {
  const meta = { references: [{ id: 'b', text: 'Second' }, { id: 'a', text: 'First *Title*' }] };
  const c = md('Text[^n] cites [@a] and [@a; @b].\n\n[^n]: The note.', meta);
  const html = c.items.join('\n');
  assert.match(html, /<sup class="fn"><a href="#fn-1" id="fnref-1">1<\/a><\/sup>/);
  assert.match(html, /<span class="cite">\[<a href="#ref-1">1<\/a>\]<\/span>/);
  assert.match(html, /\[<a href="#ref-1">1<\/a>, <a href="#ref-2">2<\/a>\]/);
  assert.match(html, /<p class="endnote" id="fn-1"/);
  assert.match(html, /<span class="rn">\[1\]<\/span><span class="rt">First <em>Title<\/em>/);
  assert.deepEqual(c.errors, []);
});

test('markdown: problems are reported with a place and a fix', () => {
  assert.match(md('Text[^zz]').errors.join(), /footnote \[\^zz\] has no definition/);
  assert.match(md('Cite [@nobody]').errors.join(), /citation \[@nobody\] has no entry/);
  assert.match(md('See [[nowhere]]').errors.join(), /cross-reference \[\[nowhere\]\] has no target/);
  assert.match(md('# A\n\n#### Deep\n\n### Skip').warnings.join(), /jumps from level/);
  assert.match(md('![A figure](missing.png)').errors.join(), /cannot be read here/);
  assert.match(md('![A figure](x.exe)').errors.join(), /must be png, jpg/);
  assert.match(md('![A figure](javascript:alert)').errors.join(), /not allowed/);
  assert.match(md('```chart\n{ nope }\n```').errors.join(), /not valid JSON/);
  assert.match(md('text', { references: [{ id: 'u', text: 'Unused' }] }).warnings.join(), /never cited/);
  assert.match(md('# A {#dup}\n\n# B {#dup}').errors.join(), /the id "dup" is used twice/);
  assert.deepEqual(md('# A\n\n# A').errors, [], 'equal headings get numbered ids, not errors');
});

test('markdown: images embed local files and need a description', () => {
  const readAsset = (p) => (p === 'pic.svg' ? { base64: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>').toString('base64') } : { error: `image "${p}" was not found` });
  const c = md('![A tiny picture](pic.svg "Source: test"){#fig-pic}', {}, { readAsset });
  const html = c.items.join('\n');
  assert.match(html, /<img src="data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+" alt="A tiny picture">/);
  assert.match(html, /<figure class="fig" id="fig-pic">/);
  assert.match(html, /<span class="fig-src" dir="auto">Source: test<\/span>/);
  assert.match(md('![](pic.svg)', {}, { readAsset }).warnings.join(), /no description/);
  assert.match(md('![x](nope.png)', {}, { readAsset }).errors.join(), /was not found/);
});

test('markdown: call-outs, pull quotes, quotes, code and rules', () => {
  const html = md('> [!KEY] Big idea\n> Body.\n\n> [!PULL]\n> Quote text.\n> — Someone\n\n> Plain.\n\n```js\nlet a = "<b>";\n```\n\n---\n\n\\pagebreak').items.join('\n');
  assert.match(html, /<aside class="callout callout-key"[^>]*><p class="callout-title">Big idea<\/p><p dir="auto">Body.<\/p><\/aside>/);
  assert.match(html, /<blockquote class="pull"[^>]*><p dir="auto">Quote text.<\/p><footer>Someone<\/footer>/);
  assert.match(html, /<blockquote class="quote"/);
  assert.match(html, /<pre class="code" dir="ltr" data-lang="js"><code>let a = &quot;&lt;b&gt;&quot;;<\/code><\/pre>/);
  assert.match(html, /<hr class="rule">/);
  assert.match(html, /class="pagebreak" data-break="before"/);
});

test('smart typography for English only', () => {
  assert.match(md('She said "hello" and it\'s fine -- really... ok').items.join(), /“hello” and it’s fine – really… ok/);
  assert.match(md('"hola"', { lang: 'es' }).items.join(), /&quot;hola&quot;/);
});

test('charts: every type draws, bad data is refused', () => {
  const spec = { type: 'bar', labels: ['a', 'b'], series: [{ name: 'S', values: [1, 2] }], caption: 'C' };
  for (const type of ['bar', 'hbar', 'line', 'stacked']) {
    const svg = chartSvg({ ...spec, type, series: [{ name: 'S1', values: [1, 2] }, { name: 'S2', values: [3, 4] }] });
    assert.match(svg, /^<svg class="chart"/);
    assert.match(svg, /<title>C<\/title>/);
    assert.ok(svg.includes('s1'), type);
  }
  assert.deepEqual(checkChart(spec), []);
  assert.match(checkChart({ ...spec, type: 'pie' }).join(), /"type" must be one of/);
  assert.match(checkChart({ ...spec, series: [{ name: 'S', values: [1] }] }).join(), /one number/);
  assert.match(checkChart({ ...spec, series: [{ name: 'S', values: [1, -2] }] }).join(), /one number/);
  assert.match(checkChart({ ...spec, labels: [] }).join(), /"labels"/);
  assert.match(chartSvg({ ...spec, caption: '<script>x</script>' }), /&lt;script&gt;/);
});

test('links: only safe schemes pass', () => {
  assert.equal(safeUrl('https://example.com'), 'https://example.com');
  assert.equal(safeUrl('mailto:a@example.com'), 'mailto:a@example.com');
  assert.equal(safeUrl('#section'), '#section');
  assert.equal(safeUrl('docs/page.html'), 'docs/page.html');
  for (const bad of ['javascript:alert(1)', ' JaVa\tScRiPt:alert(1)', 'data:text/html,x', 'vbscript:x', 'file:///etc/passwd', '//evil.example', '']) {
    assert.equal(safeUrl(bad), null, bad);
  }
  assert.equal(slugify('Café: état 2'), 'café-état-2');
});

test('compile: front matter, contents with page placeholders, notes and references', () => {
  const meta = {
    ...base,
    subtitle: 'Sub',
    authors: ['Ada'],
    highlights: [{ value: '1', label: 'one' }],
    keywords: ['k'],
    abstract: 'Short summary.',
    references: [{ id: 'r', text: 'Ref', url: 'https://example.com/r' }],
  };
  const c = compile(meta, '# A\n\nText [@r][^1].\n\n## B\n\n[^1]: Note.', {});
  const html = c.items.join('\n');
  assert.match(html, /<section class="cover" data-kind="cover"/);
  assert.match(html, /<h1 class="front-title" id="abstract"/);
  assert.match(html, /<div class="highlights n1">/);
  assert.match(html, /<p class="abs" dir="auto">Short summary.<\/p>/);
  assert.match(html, /<a class="toc-item l1" href="#a">.*<span class="pg" data-for="a">00<\/span>/);
  assert.match(html, /<a class="toc-item l2" href="#b">/);
  assert.match(html, /id="notes"/);
  assert.match(html, /id="references"/);
  assert.match(html, /<a class="url" href="https:\/\/example.com\/r">/);
  assert.equal(compile({ ...meta, toc: false }, '# A', {}).items.some((h) => h.includes('toc-item')), false);
  assert.equal(compile({ ...meta, tocDepth: 1 }, '# A\n\n## B', {}).items.some((h) => h.includes('href="#b"')), false);
});

test('render: the right page size, theme class, page script and config for every theme and paper', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderDocument({ ...base, abstract: 'x' }, '# A\n\nText.', { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.match(html, new RegExp(`<body class="theme-${theme}">`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /id="wp-src"/);
      assert.match(html, /id="wp-cfg">\{"labels"/);
      assert.match(html, /<title>Test report<\/title>/);
    }
  }
});

test('render: options override the document; unknown theme throws; webfonts can be off', () => {
  const doc = { ...base, theme: 'lab' };
  assert.match(renderDocument(doc, '# A'), /theme-lab/);
  assert.match(renderDocument(doc, '# A', { theme: 'civic' }), /theme-civic/);
  assert.throws(() => renderDocument(doc, '# A', { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderDocument(doc, '# A', { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderDocument(doc, 'Text[^x]'), /footnote/);
  assert.doesNotMatch(renderDocument(doc, '# A', { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderDocument(doc, '# A'), /fonts\.googleapis/);
});

test('preview: one frame per theme, with labels', () => {
  const html = renderPreview({ ...base, abstract: 'x' }, '# A\n\nText.');
  assert.equal((html.match(/<figure class="pv">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`<b>${id}</b> <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview({ ...base }, '# A', { themes: ['lab'] }).match(/<iframe/g) || []).length, 1);
  assert.match(html, /srcdoc="&lt;!doctype html&gt;/);
  assert.match(html, /data-preview=&quot;1&quot;/);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const meta = { title: 'تقرير الطاقة المجتمعية', body: 'x.md', lang: 'ar', abstract: 'ملخص قصير.', authors: ['منى العلي'] };
  assert.deepEqual(validate(meta).errors, []);
  const html = renderDocument(meta, '# مقدمة\n\nنص عربي مع [^1] حاشية.\n\n[^1]: ملاحظة.', {});
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="front-title" id="abstract"[^>]*><span class="ht">الملخص<\/span>/);
  assert.match(html, /<span class="ht">المحتويات<\/span>/);
  assert.match(html, /"page":"صفحة"/);
  const jp = renderDocument({ title: '地域エネルギー報告', body: 'x.md' }, '# はじめに\n\n本文です。', {});
  assert.match(jp, /地域エネルギー報告/);
  assert.match(jp, /<html lang="en" dir="ltr"/);
  const ru = renderDocument({ title: 'Отчёт', body: 'x.md', lang: 'ru' }, '# Введение\n\nТекст.', {});
  assert.match(ru, /Содержание/);
});

test('labels: languages and overrides', () => {
  assert.equal(labelsFor('de').contents, 'Inhalt');
  assert.equal(labelsFor('xx').contents, 'Contents');
  assert.equal(labelsFor('en', { contents: 'Index', bogus: 'x' }).contents, 'Index');
  assert.equal(labelsFor('en', { bogus: 'x' }).bogus, undefined);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    assert.equal(typeof t.chapterBreak, 'boolean');
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
