# whitepaper-md

[![CI](https://github.com/isatimur/whitepaper-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/whitepaper-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/whitepaper-md)](https://github.com/isatimur/whitepaper-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/whitepaper-md/)

Turn Markdown and a little JSON into a whitepaper that looks published.

![A whitepaper cover in the crisp theme: a bold navy title beside a navy block](site/shots/crisp-cover.jpg)

whitepaper-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/whitepaper-md/

## What it does

- Reads a Markdown file and a small JSON file. Writes one print-ready HTML file, A4 or US Letter.
- Builds a cover, an abstract with key figures, a table of contents with page numbers, numbered headings, and a running header and footer ("Page 4 of 12").
- Handles figures and charts, tables that split across pages, pull quotes, call-outs, notes, citations and a reference list.
- Ships five themes, each with its own type and cover: crisp, journal, editorial, lab and civic.
- Checks the page numbers. The print check compares every number in the contents with where the heading lands on the printed page.
- Escapes all text. Arabic and Hebrew run right to left. Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/whitepaper-md
/plugin install whitepaper-md@whitepaper-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/whitepaper-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/whitepaper-md render paper.json --out paper.html
```

## Ask your agent

> Turn my notes on the cycling study into a policy brief. Add a chart of riders per hour and a reference list.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file and a Markdown file next to your notes.
3. Validate them and fix every problem it finds.
4. Show your paper in three themes, so you can pick one.
5. Render the file and open it for you to print.

The skill never invents numbers, quotes or sources.

## Your two files

`paper.json` holds the details. `paper.md` holds the text.

```json
{
  "title": "Rooftops Together",
  "authors": ["Imani Okoro"],
  "date": "March 2027",
  "abstract": "One paragraph that says what the paper finds.",
  "body": "paper.md",
  "theme": "crisp"
}
```

```markdown
# Why rooftops, why now

A roof that already exists is the cheapest place to make power.[^roof] See [[fig-output]].

[^roof]: Roofs also protect the land.
```

Every field is in [skills/whitepaper-md/references/schema.md](skills/whitepaper-md/references/schema.md). The Markdown features are in [skills/whitepaper-md/references/markdown.md](skills/whitepaper-md/references/markdown.md).

## Themes

| | |
| --- | --- |
| **crisp** | Consulting report. Navy and cobalt, big chapter numerals, stat tiles. |
| **journal** | Academic working paper. Justified serif, small caps, booktabs tables. |
| **editorial** | Think-tank paper. Display serif, drop caps, huge pull quotes. |
| **lab** | Technical report. Dark cover, mono labels, dark code blocks. |
| **civic** | Government plain. One legible family, strong contrast, green rules. |

See them all on the [website](https://isatimur.github.io/whitepaper-md/#themes). More in [skills/whitepaper-md/references/themes.md](skills/whitepaper-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/whitepaper-md.mjs <command>`.

```text
whitepaper-md validate <paper.json> [--body paper.md]
whitepaper-md render   <paper.json> [--theme crisp|journal|editorial|lab|civic] [--paper a4|letter] [--out paper.html]
whitepaper-md preview  <paper.json> [--themes a,b,c] [--out previews.html]
whitepaper-md pdf      <paper.html> [--out paper.pdf]    # only when Playwright is installed
whitepaper-md themes
```

The five examples in [examples/](examples/) are fictional. Every organisation, person and number in them is invented sample data.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints one PDF page per sheet, contents numbers match (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
