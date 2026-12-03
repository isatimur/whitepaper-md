// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/whitepaper-md/scripts/whitepaper-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'whitepaper-md.mjs');
const ENGINE = path.join(root, 'skills', 'whitepaper-md', 'scripts', 'whitepaper-md.mjs');
const example = path.join(root, 'examples', 'cooperative-energy', 'paper.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'whitepaper-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0 and counts; bad input exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid \(\d+ words, \d+ sections, 2 figures, 2 tables, 3 notes, 3 references\)/);
  write('x.md', '# A\n\nText.');
  const bad = run(['validate', write('bad.json', { title: '', body: 'x.md', theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  assert.match(run(['validate', write('broken.json', '{ "title": ')]).stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  write('nobody.json', { title: 'T', body: 'gone.md' });
  assert.match(run(['validate', 'nobody.json']).stderr, /Markdown body .*no such file/);
  write('refs.md', '# A\n\nCite [@nope] and see [[nowhere]].\n\nNote[^q]');
  const refs = run(['validate', write('refs.json', { title: 'T', body: 'refs.md' })]);
  assert.equal(refs.status, 1);
  assert.match(refs.stderr, /3 problems/);
  assert.match(refs.stderr, /body line 3: citation \[@nope\]/);
  assert.equal(run(['validate', write('bom.json', String.fromCharCode(0xfeff) + '{"title":"T","body":"refs.md"}')]).status, 1);
});

test('render writes the HTML file; theme and paper flags apply; --body overrides', () => {
  const out = path.join(tmp, 'out', 'paper.html');
  const r = run(['render', example, '--theme', 'lab', '--paper', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme lab, paper US Letter/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /<body class="theme-lab">/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
  assert.match(html, /Rooftops Together/);
  write('other.md', '# Other\n\nText.');
  assert.equal(run(['render', write('o.json', { title: 'T', body: 'refs.md' }), '--body', 'other.md', '--out', 'o.html']).status, 0);
  assert.match(fs.readFileSync(path.join(tmp, 'o.html'), 'utf8'), /id="other"/);
});

test('render embeds local images and refuses paths outside the Markdown folder', () => {
  fs.mkdirSync(path.join(tmp, 'img'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'img', 'p.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><rect width="4" height="4"/></svg>');
  fs.writeFileSync(path.join(tmp, 'img', 'a.md'), '![A square](p.svg)\n');
  assert.equal(run(['render', write('img/a.json', { title: 'T', body: 'a.md' }), '--out', 'img/a.html']).status, 0);
  assert.match(fs.readFileSync(path.join(tmp, 'img', 'a.html'), 'utf8'), /src="data:image\/svg\+xml;base64,/);
  fs.writeFileSync(path.join(tmp, 'img', 'b.md'), '![Secret](../p.svg)\n');
  const r = run(['render', write('img/b.json', { title: 'T', body: 'b.md' }), '--out', 'img/b.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /outside the folder/);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', { title: 'T', body: 'refs.md' });
  write('refs.md', '# A\n\nText.');
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'crisp,journal,editorial', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="pv">/g) || []).length, 3);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper', 'a3']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'crisp,neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
