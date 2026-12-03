# The Markdown text

The parser is small and safe. It has no raw HTML: any `<tag>` in the text shows as text.

## What it reads

| You write | You get |
| --- | --- |
| `# Title`, `## Section`, `### Part`, `#### Minor` | Numbered headings: 1, 1.1, 1.1.1. The fourth level has no number. |
| `# Title {-}` | A heading with no number. |
| `## Section {#my-id}` | A heading with an id you can link to. |
| `*em*`, `**strong**`, `` `code` `` | Emphasis, strong text, inline code. |
| `[text](https://example.com)` | A link. Only http, https, mailto and relative paths work. |
| `- item`, `1. item` | Lists. Indent two spaces to nest. |
| ```` ```js ```` fenced block | A code block. |
| `> quote` | A block quote. End with `> — Name` for an attribution. |
| `> [!NOTE] Title` | A call-out. Also `[!TIP]`, `[!KEY]`, `[!WARNING]`. |
| `> [!PULL]` | A pull quote, set large. |
| `---` | A rule. |
| `\pagebreak` on its own line | A new page. |

## Tables and captions

```markdown
Table: Portfolio at the start of the plan {#tbl-portfolio}

| Site type | Sites | Capacity (kW) |
|:--|--:|--:|
| Schools | 4 | 310 |
```

The caption line goes just before or just after the table. A table with a caption is numbered ("Table 1") and listed after the contents. Colons in the separator row set alignment. A long table splits across pages and repeats its header.

## Figures

```markdown
![A caption that doubles as alt text](chart.png "Source: your source"){#fig-chart}
```

The image file must sit next to the Markdown file (png, jpg, gif, webp or svg, up to 6 MB). It is embedded in the HTML, so the output is one file. An https address also works.

## Charts

A fenced block named `chart` holds a small JSON object and draws a chart in the theme's colours:

````markdown
```chart
{
  "type": "bar",
  "id": "fig-output",
  "caption": "Yearly output in megawatt-hours",
  "unit": "MWh",
  "labels": ["2024", "2025", "2026"],
  "series": [{ "name": "Output", "values": [640, 700, 735] }],
  "source": "Source: your source"
}
```
````

Types: `bar`, `hbar`, `line`, `stacked`. Up to 4 series and 40 labels. Values are numbers, 0 or more.

## Notes, citations and cross-references

- `Text[^1]` and a line `[^1]: The note.` make a note. Notes print together under "Notes", numbered in reading order.
- `[@key]` or `[@a; @b]` cites an entry of `references` in the JSON. References are numbered in order of first citation.
- `[[fig-output]]` writes "Figure 1" as a link. It works for any heading, figure or table that has an id.

## Typography

In English, straight quotes become curly, `--` becomes an en dash, `---` an em dash and `...` an ellipsis.
