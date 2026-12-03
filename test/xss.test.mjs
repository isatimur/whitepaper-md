// Every piece of user text must reach the page escaped. Three layers:
//   1. known attack strings in every JSON field and in the Markdown, in every theme and paper;
//   2. hostile links, images, code and charts;
//   3. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderDocument, renderPreview } from '../skills/whitepaper-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/whitepaper-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/whitepaper-md/scripts/lib/papers.mjs';
import { LIMITS } from '../skills/whitepaper-md/scripts/lib/validate.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '</script><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const TEXT_FIELDS = ['title', 'subtitle', 'kicker', 'organisation', 'date', 'version', 'abstract', 'abstractTitle', 'runningTitle', 'disclaimer'];

/** The page has two scripts (config JSON and the page script); no tag carries an on* handler or an injected element. */
function assertSafe(html, label, scripts = 2) {
  assert.equal((html.match(/<script\b/gi) || []).length, scripts, `${label}: ${scripts} scripts only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    // Look at the tag with its quoted values removed: values hold escaped text, which may mention "onerror".
    const bare = tag.replace(/"[^"]*"/g, '""');
    assert.doesNotMatch(bare, /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
    assert.doesNotMatch(bare, /^<(iframe|object|embed|form|input|base|frame|frameset|applet|meta http-equiv)\b/i, `${label}: injected element ${tag.slice(0, 60)}`);
    if (/^<img\b/i.test(tag)) assert.match(tag, /^<img src="(data:image\/|https:\/\/)/, `${label}: image source ${tag.slice(0, 60)}`);
    if (/^<(a|area)\b/i.test(tag)) assert.doesNotMatch(tag, /href="\s*(javascript|data|vbscript):/i, `${label}: unsafe link ${tag.slice(0, 60)}`);
  }
  assert.doesNotMatch(html, /alert\(1\)<\/script>/, `${label}: script text survived`);
}

const meta = (extra = {}) => ({
  title: 'T',
  body: 'x.md',
  authors: ['A'],
  highlights: [{ value: '1', label: 'one' }],
  keywords: ['k'],
  references: [{ id: 'r', text: 'Ref', url: 'https://example.com/r' }],
  ...extra,
});

test('attack strings in every text field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of TEXT_FIELDS) {
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) {
          const value = attack.slice(0, LIMITS[field]);
          assertSafe(renderDocument(meta({ [field]: value }), '# A\n\nText [@r].', { theme, paper }), `${field}/${theme}/${paper}: ${value}`);
        }
      }
    }
    for (const theme of THEME_IDS) {
      const short = attack.slice(0, 40);
      const m = meta({ authors: [attack], keywords: [short], highlights: [{ value: attack.slice(0, 16), label: attack }], references: [{ id: 'r', text: attack, url: 'https://example.com/?q="><script>' }], labels: { contents: short, page: short, figure: short } });
      assertSafe(renderDocument(m, '# A\n\nText [@r].', { theme }), `lists/${theme}: ${attack}`);
      assertSafe(renderDocument(meta(), `# ${attack}\n\n${attack}\n\n## ${attack} {#x}\n\n> [!NOTE] ${attack}\n> ${attack}\n\nTable: ${attack}\n\n| ${attack} | b |\n|---|---|\n| ${attack} | ${attack} |\n\n[^1]\n\n[^1]: ${attack}`, { theme }), `markdown/${theme}: ${attack}`);
    }
  }
});

test('hostile links, images, code blocks and charts stay inert', () => {
  const body = [
    '[a](javascript:alert(1)) [b](JaVaScRiPt:alert(1)) [c](data:text/html,<script>alert(1)</script>) [d](vbscript:x) [e](//evil.example)',
    '[f](https://example.com/"onmouseover="alert(1)) [g](<https://example.com/a b>) <https://example.com>',
    '```html\n<script>alert(1)</script><img src=x onerror=alert(1)>\n```',
    '`<img src=x onerror=alert(1)>`',
    '```chart\n{"type":"bar","caption":"<img src=x onerror=alert(1)>","unit":"<script>","labels":["<svg onload=alert(1)>"],"series":[{"name":"</text><script>alert(1)</script>","values":[1]}]}\n```',
    '![<img src=x onerror=alert(1)>](https://example.com/p.png "<script>alert(1)</script>")',
  ].join('\n\n');
  for (const theme of THEME_IDS) {
    const html = renderDocument(meta(), body, { theme });
    assertSafe(html, `hostile/${theme}`);
    assert.doesNotMatch(html, /href="javascript/i);
    assert.doesNotMatch(html, /href="data:/i);
    assert.doesNotMatch(html, /href="\/\/evil/i);
  }
});

test('images other than local files and https are refused', () => {
  for (const src of ['javascript:alert', 'data:image/svg+xml;base64,PHN2Zz4=', 'http://example.com/a.png', 'file:///etc/passwd', '//evil.example/a.png']) {
    assert.throws(() => renderDocument(meta(), `![A picture](${src})`, {}), /image|cannot be read/, src);
  }
  // A link-like source that is not a clean image reference stays plain text.
  assertSafe(renderDocument(meta(), '![A picture](data:text/html,<script>alert(1)</script>)', {}), 'image text');
});

test('the lang attribute cannot break out of its quotes', () => {
  assertSafe(renderDocument(meta({ lang: 'en' }), '# A', {}), 'lang');
  assert.throws(() => renderDocument(meta({ lang: 'en" onload="alert(1)' }), '# A', {}), /./, 'bad lang tags are refused before rendering');
});

test('preview escapes too', () => {
  assertSafe(
    renderPreview(meta({ title: ATTACKS[0], subtitle: ATTACKS[1], abstract: ATTACKS[2] }), `# ${ATTACKS[3]}\n\n${ATTACKS[4]}`, { themes: ['crisp', 'lab'] }).replace(/<iframe[\s\S]*?<\/iframe>/g, ''),
    'preview outer',
    0,
  );
  const preview = renderPreview(meta({ title: ATTACKS[0] }), '# A', { themes: ['crisp'] });
  assert.doesNotMatch(preview, /srcdoc="[^"]*<script/i, 'the framed page is escaped inside srcdoc');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', '[', ']', '(', ')', '*', '_', '`', '#', '|', '-', '!', '{', '}', '\\', '@', '^', '[^1]', '[@r]', '[[x]]', '](javascript:alert(1))', 'script', 'onerror', ' ', '\n', '\n\n', '- ', '> ', '| a | b |\n|---|---|\n', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 250;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const m = meta({ title: text(10), subtitle: text(6), abstract: text(30), authors: [text(4)], organisation: text(4) });
    const body = text(80);
    const theme = THEME_IDS[i % THEME_IDS.length];
    let html;
    try {
      html = renderDocument(m, body, { theme });
    } catch (e) {
      // A refused document (unknown note, bad chart) is fine; a crash that is not a clean message is not.
      assert.match(String(e.message), /^[\s\S]*$/);
      assert.ok(!(e instanceof TypeError || e instanceof RangeError), `case ${i} crashed: ${e.stack}\n(seed ${SEED}, body ${JSON.stringify(body)})`);
      continue;
    }
    try {
      assertSafe(html, `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, body ${JSON.stringify(body)})`;
      throw e;
    }
  }
});
