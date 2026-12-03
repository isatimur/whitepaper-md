# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `whitepaper-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file and a Markdown file, validates them, shows theme previews and renders the report.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `render`, `preview`, `pdf` and `themes`.
- A safe Markdown parser: headings, lists, emphasis, links, code, tables with captions, images, block quotes, call-outs, pull quotes, footnotes, citations, cross-references and charts. No raw HTML.
- A page script that lays the report out on sheets of paper: cover, abstract with key figures, contents with page numbers, numbered headings, tables that split across pages, running header and "Page x of y".
- Print for A4 and US Letter. The print check proves one PDF page per sheet and compares every contents page number with the print layout.
- Five themes: `crisp`, `journal`, `editorial`, `lab` and `civic`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu, and printed words in nine languages. All user text is escaped.
- Five fictional examples and a website built from real engine output.

[Unreleased]: https://github.com/isatimur/whitepaper-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/whitepaper-md/releases/tag/v0.1.0
