// Optional PDF export. Uses Playwright only when it is already installed;
// the engine never depends on it.

import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** Find Playwright: PLAYWRIGHT_PATH, a local install, or a global one. Null when absent. */
export function findPlaywright() {
  const require = createRequire(path.join(process.cwd(), 'noop.js'));
  const globalModules = path.join(path.dirname(path.dirname(process.execPath)), 'lib', 'node_modules');
  const candidates = [
    process.env.PLAYWRIGHT_PATH,
    'playwright',
    path.join(globalModules, 'playwright'),
    path.join(globalModules, '@playwright/cli/node_modules/playwright'),
  ].filter(Boolean);
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch {
      /* try the next one */
    }
  }
  return null;
}

/** Count pages in a PDF buffer. */
export function countPdfPages(buf) {
  return (buf.toString('latin1').match(/\/Type\s*\/Page(?![a-z])/g) || []).length;
}

/**
 * Print an HTML report to PDF at the page size from its @page rule.
 * Waits for the page script, checks that every sheet fits, and checks that the PDF
 * has exactly one page per sheet, so the page numbers in the contents are right.
 */
export async function htmlToPdf(htmlFile, pdfFile) {
  const pw = findPlaywright();
  if (!pw) {
    throw new Error(
      'PDF export needs Playwright, which is not installed. Open the HTML file in a browser and print to PDF ' +
        '(margins: none, background graphics: on), or run: npm i -D playwright && npx playwright install chromium',
    );
  }
  const browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.resolve(htmlFile)).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.documentElement.dataset.fit !== 'pending');
    const state = await page.evaluate(() => ({ fit: document.documentElement.dataset.fit, sheets: Number(document.documentElement.dataset.pages || 0) }));
    if (state.fit !== 'ok') throw new Error(`${htmlFile}: the page script reported "${state.fit}"; a figure or code block is taller than a page`);
    await page.emulateMedia({ media: 'print' });
    const buf = await page.pdf({ path: pdfFile, preferCSSPageSize: true, printBackground: true });
    const pages = countPdfPages(buf);
    if (pages !== state.sheets) throw new Error(`the PDF has ${pages} pages but the report has ${state.sheets} sheets; the page numbers in the contents would be wrong`);
    return { pages };
  } finally {
    await browser.close();
  }
}
