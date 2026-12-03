// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in its own theme, and the first example in every theme
//   site/shots/<theme>-cover|toc|page.jpg  sheets of the first example in every theme
//   site/shots/ex-<example>.jpg            the cover of every example in its own theme
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readReport } from '../skills/whitepaper-md/scripts/whitepaper-md.mjs';
import { renderDocument } from '../skills/whitepaper-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/whitepaper-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/whitepaper-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const srcDir = path.join(root, 'examples');
const examples = readdirSync(srcDir).filter((d) => existsSync(path.join(srcDir, d, 'paper.json'))).sort();
const first = 'cooperative-energy';
if (!examples.includes(first)) throw new Error(`examples/${first} is missing`);

const pages = [];
for (const ex of examples) {
  const { meta, markdown, readAsset } = readReport(path.join(srcDir, ex, 'paper.json'));
  const themes = ex === first ? THEME_IDS : [meta.theme];
  for (const theme of themes) {
    const out = path.join(exDir, `${ex}-${theme}.html`);
    writeFileSync(out, renderDocument(meta, markdown, { theme, readAsset }));
    pages.push({ out, ex, theme, own: theme === meta.theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(path.join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openReport } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1300 }, deviceScaleFactor: 1.6 });
  const shoot = async (sheet, file) => {
    await sheet.screenshot({ path: path.join(shotDir, file), type: 'jpeg', quality: 88 });
    console.log(`shot site/shots/${file}`);
  };
  for (const p of pages) {
    await openReport(page, p.out);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${p.out}: the page script reports "${fit}"`);
    const sheets = await page.$$('.sheet');
    if (p.ex === first) {
      const figIdx = await page.evaluate(() => [...document.querySelectorAll('.sheet')].findIndex((s) => s.querySelector('.fig, .tbl')));
      await shoot(sheets[0], `${p.theme}-cover.jpg`);
      await shoot(sheets[2], `${p.theme}-toc.jpg`);
      await shoot(sheets[Math.max(figIdx, 3)], `${p.theme}-page.jpg`);
    }
    if (p.own) await shoot(sheets[0], `ex-${p.ex}.jpg`);
  }
  await browser.close();
}
