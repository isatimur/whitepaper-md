// Prove the print layout: render every example in every theme on every paper, print each
// to PDF in Chromium, and require all of this:
//   1. the page script reports every sheet fits (data-fit="ok");
//   2. the PDF has exactly one page per sheet (data-pages);
//   3. every page number in the table of contents is right. The check measures each
//      target in print layout (its top edge divided by the sheet height), a second way
//      of finding the page that does not use the page script's own count.
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openReport, countPdfPages } from './load-playwright.mjs';
import { readReport } from '../skills/whitepaper-md/scripts/whitepaper-md.mjs';
import { renderDocument } from '../skills/whitepaper-md/scripts/lib/render.mjs';
import { PAPER_IDS } from '../skills/whitepaper-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/whitepaper-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

const exDir = path.join(root, 'examples');
const examples = readdirSync(exDir).filter((d) => existsSync(path.join(exDir, d, 'paper.json'))).sort();
if (!examples.length) throw new Error('no examples/*/paper.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
let tocChecked = 0;
for (const ex of examples) {
  const { meta, markdown, readAsset } = readReport(path.join(exDir, ex, 'paper.json'));
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const name = `${ex}-${theme}-${paper}`;
      const html = path.join(outDir, `${name}.html`);
      writeFileSync(html, renderDocument(meta, markdown, { theme, paper, readAsset }));
      await openReport(page, html);
      await page.emulateMedia({ media: 'print' });
      const state = await page.evaluate(() => {
        const sheets = [...document.querySelectorAll('.sheet')];
        const h = sheets[0].getBoundingClientRect().height;
        const bad = [];
        for (const pg of document.querySelectorAll('.pg[data-for]')) {
          const target = document.getElementById(pg.dataset.for);
          const measured = target ? Math.floor((target.getBoundingClientRect().top + window.scrollY + 1) / h) + 1 : -1;
          if (String(measured) !== pg.textContent.trim()) bad.push(`${pg.dataset.for}: contents say ${pg.textContent.trim()}, print layout says ${measured}`);
        }
        return {
          fit: document.documentElement.dataset.fit,
          sheets: Number(document.documentElement.dataset.pages),
          count: sheets.length,
          toc: document.querySelectorAll('.pg[data-for]').length,
          bad,
          clipped: sheets.filter((s) => s.querySelector('.sheet-body').scrollHeight > s.querySelector('.sheet-body').clientHeight + 1).length,
        };
      });
      const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      await page.emulateMedia({ media: 'screen' });
      const pages = countPdfPages(pdf);
      const ok = state.fit === 'ok' && pages === state.sheets && state.count === state.sheets && !state.bad.length && state.clipped === 0;
      total++;
      tocChecked += state.toc;
      if (!ok) failures++;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages} pages, ${state.sheets} sheets, fit=${state.fit}, contents ${state.toc - state.bad.length}/${state.toc} right${state.bad.length ? ' ' + state.bad.slice(0, 3).join('; ') : ''}`);
    }
  }
}
await browser.close();
console.log(
  failures
    ? `${failures} of ${total} layouts failed`
    : `all ${total} layouts print one PDF page per sheet, nothing clipped, and all ${tocChecked} contents page numbers match the print layout (PDFs in ${path.relative(root, outDir) || outDir})`,
);
process.exit(failures ? 1 : 0);
