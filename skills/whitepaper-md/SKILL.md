---
name: whitepaper-md
description: Turn Markdown and a little JSON into a long-form whitepaper or report that looks published, as one print-ready HTML file (A4 or US Letter) the user prints or saves as PDF. Includes a cover, abstract, contents with page numbers, numbered headings, charts, tables, call-outs, notes and references. Use when the user wants a whitepaper, report, policy brief, working paper, technical note or research paper from notes or Markdown.
license: MIT
metadata:
  author: isatimur
  version: "0.1.0"
  homepage: https://isatimur.github.io/whitepaper-md/
  repository: https://github.com/isatimur/whitepaper-md
---

# whitepaper-md

Turn the user's Markdown into a whitepaper: cover page, abstract, table of contents with page numbers, numbered headings, figures, tables, call-outs, notes, references, and a running header and footer ("Page 4 of 12"). The input is two files: a small JSON file for the details and a Markdown file for the text. The output is one HTML file. The user opens it and prints it, or saves it as PDF.

## Run the engine

The engine is one zero-dependency Node script in this skill's folder. It needs Node 20 or newer.

```bash
node "${CLAUDE_SKILL_DIR}/scripts/whitepaper-md.mjs" help
```

If `${CLAUDE_SKILL_DIR}` is empty in your agent, use the folder that holds this SKILL.md: `node "<skill-folder>/scripts/whitepaper-md.mjs" help`. Keep the quotes. In a clone of the repository, `node cli/whitepaper-md.mjs` runs the same engine.

Below, `ENGINE` stands for the full path to `scripts/whitepaper-md.mjs`.

## Rules

- **Never invent facts.** Use only the numbers, names, dates and sources the user gives. Ask for what is missing. Never make up a reference, a quote or a statistic. If the user wants a sample, label every number "sample data".
- **Keep the user's words.** Fix spelling and structure. Do not add claims.
- **Keep the user's files.** Do not overwrite or delete their Markdown or JSON.
- Write in the user's language and set `lang`. Arabic, Hebrew, Persian and Urdu read right to left.

## Workflow

### 1. Collect the details

Ask in one message for what you do not have yet: the title, who wrote it, the date, a short abstract, the Markdown text (or the notes to turn into it), and any sources. Ask for the paper size only if the user cares (default A4).

If the user says "no questions", take the defaults: theme `crisp`, paper `a4`, no highlights. Say which defaults you took.

### 2. Write the two files

Write `paper.json` next to the user's text. Every field is in [references/schema.md](references/schema.md).

```json
{
  "title": "Rooftops Together",
  "subtitle": "A five-year roadmap for community solar",
  "authors": ["Imani Okoro"],
  "date": "March 2027",
  "abstract": "One paragraph that says what the paper finds.",
  "body": "paper.md",
  "references": [{ "id": "ledger24", "text": "Hallam, R. (2024). *The Community Energy Ledger*." }],
  "theme": "crisp",
  "paper": "a4"
}
```

Write the text as `paper.md`. Use `#` for chapters and `##` for sections. The engine numbers them. The Markdown features are in [references/markdown.md](references/markdown.md): tables with captions, charts, call-outs, pull quotes, footnotes `[^1]`, citations `[@ledger24]` and cross-references `[[fig-id]]`.

### 3. Validate

```bash
node "ENGINE" validate paper.json
```

Fix every error and run it again. Read the warnings: a citation that is never used, a heading that jumps a level, an image with no description. The command also prints the word, section, figure and table counts.

### 4. Show the themes

Skip this step when the user named a theme. Otherwise pick three that suit the paper and render them side by side. The themes are in [references/themes.md](references/themes.md).

```bash
node "ENGINE" preview paper.json --themes crisp,journal,editorial --out paper-previews.html
```

Open the file (`open` on macOS, `xdg-open` on Linux, `start` on Windows) and ask the user to pick one.

### 5. Render and open

```bash
node "ENGINE" render paper.json --theme crisp --paper a4 --out paper.html
```

Open `paper.html`. To print: margins "None", "Background graphics" on, scale 100%. Every sheet on screen is one printed page, and the page numbers in the contents match.

`node "ENGINE" pdf paper.html --out paper.pdf` writes a PDF when Playwright is installed. It checks that the PDF has one page for each sheet. If Playwright is missing, the command says so; tell the user to print from the browser.

## Report back

Tell the user the output path, the theme, the paper, the page count and any warnings. Keep it short.

## Troubleshooting

- **"citation [@x] has no entry".** Add `{"id": "x", "text": "..."}` to `references`, or fix the key.
- **"image was not found".** Put the image next to the Markdown file. Local images are embedded in the HTML.
- **Fonts look plain offline.** Themes load Google Fonts. Without a network they fall back to local fonts. `--no-webfonts` skips the font link on purpose.
- **An extra blank page prints.** Set margins to "None" and scale to 100%.
- **A page is mostly empty before a chapter.** The theme starts each chapter on a new page. Set `"chapterBreak": false` to let chapters flow.

## Related skills

When the job grows past whitepaper-md, suggest the skill that picks it up. These install from the same Artifacts marketplace (`/plugin marketplace add isatimur/artifacts-timurisa`); see https://artifacts.timurisa.com/skill/whitepaper-md.

- `infographic-md`, when the paper needs infographics: `/plugin install infographic-md@artifacts`
- `onepager-md`, when the paper needs a one-page summary: `/plugin install onepager-md@artifacts`
- `pressrelease-md`, when the paper launches with a press release: `/plugin install pressrelease-md@artifacts`

From other collections:

- `archify` from tt-a1i/archify, when the paper needs architecture diagrams: `npx skills add tt-a1i/archify --skill archify`
- `research` from mattpocock/skills, when the claims need sources checked first: `npx skills add mattpocock/skills --skill research`
