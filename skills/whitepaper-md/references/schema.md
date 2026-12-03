# The JSON file

One report is one JSON file plus one Markdown file. The JSON Schema is in [../schema.json](../schema.json).

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 160 characters | The title on the cover. |
| `body` | yes | text | 260 characters | Path to the Markdown file, relative to the JSON file. |
| `subtitle` | no | text | 240 | One line under the title. |
| `kicker` | no | text | 60 | A label on the cover, such as "Policy brief". |
| `authors` | no | list of text | 8 items, 80 each | One line each: "Ada Rowe, Lead author". |
| `organisation` | no | text | 80 | Shown on the cover and in the footer. |
| `date` | no | text | 40 | Free text, such as "March 2027". |
| `version` | no | text | 24 | Such as "1.0". The word "Version" is added. |
| `abstract` | no | text | 4000 | The abstract or summary. Blank lines make paragraphs. Inline Markdown works. |
| `abstractTitle` | no | text | 40 | Replaces "Abstract", for example "Executive summary". |
| `highlights` | no | list | 4 items | `{ "value": "3.8 MW", "label": "..." }` tiles on the abstract page. |
| `keywords` | no | list of text | 10 items | Shown under the abstract. |
| `references` | no | list | 200 items | `{ "id", "text", "url" }`. Cite with `[@id]` in the text. |
| `theme` | no | `crisp`, `journal`, `editorial`, `lab`, `civic` | | Default `crisp`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | | Default `a4`. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `runningTitle` | no | text | 60 | Short title in the page header. Defaults to the title. |
| `numbered` | no | true or false | | Number the headings. Default true. |
| `toc` | no | true or false | | Print the contents. Default true. |
| `tocDepth` | no | 1, 2 or 3 | | Heading levels in the contents. Default 2. |
| `chapterBreak` | no | true or false | | Start each chapter on a new page. Default depends on the theme. |
| `lists` | no | true or false | | List figures and tables after the contents. Default true. |
| `disclaimer` | no | text | 600 | Small print on the cover. |
| `labels` | no | object | | Override printed words: `contents`, `abstract`, `figure`, `table`, `notes`, `references`, `page`, `of` and more. |

Any other field is an error. The labels come in English, Portuguese, Spanish, French, German, Russian, Arabic, Hebrew and Japanese. Pick one with `lang`.

## Example

```json
{
  "title": "Kerbs, Not Paint",
  "subtitle": "What a city cycling study tells Port Ainsley about safe streets",
  "authors": ["Dr Mei-Lin Castellan", "Rafael Dunmore"],
  "date": "June 2027",
  "version": "1",
  "abstract": "Streets with a kerb between bikes and traffic carried far more riders.",
  "highlights": [{ "value": "3x", "label": "riders on protected streets (sample)" }],
  "body": "paper.md",
  "theme": "editorial",
  "paper": "a4"
}
```
