#!/usr/bin/env node
// whitepaper-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from './lib/compile.mjs';
import { renderReport, renderPreview } from './lib/render.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './lib/papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `whitepaper-md ${VERSION}: Markdown and a little JSON to a whitepaper that looks published

Usage:
  whitepaper-md validate <report.json> [--body report.md]
  whitepaper-md render   <report.json> [--theme <id>] [--paper a4|letter] [--body report.md] [--out report.html]
  whitepaper-md preview  <report.json> [--themes a,b,c] [--paper a4|letter] [--out previews.html]
  whitepaper-md pdf      <report.html> [--out report.pdf]      (needs Playwright)
  whitepaper-md themes [--json]
  whitepaper-md help | --version

The JSON holds the title, authors, abstract, references and a "body" path to the Markdown file.
Themes: ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:  ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER})
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);
const MAX_ASSET_BYTES = 6 * 1024 * 1024;

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readText(file, what) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${what} ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
}

/** Read the JSON and the Markdown it points to. Returns { meta, markdown, readAsset }. */
export function readReport(file, bodyOverride) {
  if (!file) throw new UsageError('Missing the report JSON file.');
  let text = readText(file, 'the file');
  let meta;
  try {
    meta = JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
  const bodyPath = typeof bodyOverride === 'string' ? bodyOverride : meta && typeof meta.body === 'string' ? path.resolve(path.dirname(file), meta.body) : null;
  if (!bodyPath) {
    // Let the validator name the missing "body" field.
    return { meta, markdown: '', readAsset: null, bodyPath: null };
  }
  const markdown = readText(bodyPath, 'the Markdown body');
  const root = path.dirname(path.resolve(bodyPath));
  const readAsset = (rel) => {
    const abs = path.resolve(root, rel);
    if (abs !== root && !abs.startsWith(root + path.sep)) return { error: `image "${rel}" is outside the folder of the Markdown file; move it next to the text` };
    let buf;
    try {
      buf = fs.readFileSync(abs);
    } catch {
      return { error: `image "${rel}" was not found next to ${path.basename(bodyPath)}` };
    }
    if (buf.length > MAX_ASSET_BYTES) return { error: `image "${rel}" is larger than ${MAX_ASSET_BYTES / 1024 / 1024} MB` };
    return { base64: buf.toString('base64') };
  };
  return { meta, markdown, readAsset, bodyPath };
}

/** Compile and print warnings; throw with every error listed. */
function checked(file, args, theme) {
  const { meta, markdown, readAsset } = readReport(file, args.body);
  const compiled = compile(meta, markdown, { theme, readAsset });
  for (const w of compiled.warnings) process.stderr.write(`warning: ${w}\n`);
  if (compiled.errors.length) {
    throw new Error(`${file}: ${compiled.errors.length} problem${compiled.errors.length > 1 ? 's' : ''}\n${compiled.errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return { meta, markdown, readAsset, compiled };
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: report.json -> report.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      const { compiled } = checked(file, args);
      const s = compiled.stats;
      process.stdout.write(
        `ok: ${file} is valid (${s.words} words, ${s.sections} sections, ${s.figures} figures, ${s.tables} tables, ${s.notes} notes, ${s.references} references)\n`,
      );
      return;
    }
    case 'render': {
      const theme = option(args.theme, THEME_IDS, 'theme');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const { meta, markdown, readAsset } = readReport(file, args.body);
      const useTheme = theme || (THEME_IDS.includes(meta?.theme) ? meta.theme : DEFAULT_THEME);
      const usePaper = paper || (PAPER_IDS.includes(meta?.paper) ? meta.paper : DEFAULT_PAPER);
      const compiled = compile(meta, markdown, { theme: useTheme, readAsset });
      for (const w of compiled.warnings) process.stderr.write(`warning: ${w}\n`);
      if (compiled.errors.length) {
        throw new Error(`${file}: ${compiled.errors.length} problem${compiled.errors.length > 1 ? 's' : ''}\n${compiled.errors.map((e) => `  - ${e}`).join('\n')}`);
      }
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '.html');
      write(out, renderReport(compiled, meta, { theme: useTheme, paper: usePaper, webfonts }));
      process.stdout.write(`wrote ${out}: theme ${useTheme}, paper ${PAPERS[usePaper].label}\n`);
      return;
    }
    case 'preview': {
      const { meta, markdown, readAsset } = checked(file, args);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : THEME_IDS;
      if (!themes.length) throw new UsageError('--themes needs a list such as crisp,journal,editorial');
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(meta, markdown, { themes, paper, webfonts, readAsset }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
