// Civic: government plain. One highly legible family, left-aligned, strong contrast,
// a dark-green rule and a yellow bar, a summary table on the cover, no ornament.

export default {
  id: 'civic',
  label: 'Government plain',
  mood: 'A public-sector report built to be read. One legible family, strong contrast, left-aligned text, green rules and a yellow bar.',
  fonts: ['Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400;1,700'],
  chapterBreak: false,
  css: `
.theme-civic{--paper:#fff;--ink:#0b0c0c;--muted:#454a4f;--rule:#b1b4b6;--tint:#f3f2f1;--accent:#00573c;--link:#003f8a;--yel:#ffdd00;
  --c0:#00573c;--c1:#1d70b8;--c2:#b58840;--c3:#6f3c8a;
  --f-head:"Atkinson Hyperlegible","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif;--f-body:var(--f-head);--f-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  --mt:27mm;--mb:25mm;--mx:23mm;--fs:11pt;--lh:1.55;--hy:12mm;--fy:11mm;--gap:.95em}
.theme-civic .sheet-body{hyphens:manual;-webkit-hyphens:manual}
.theme-civic .run-head{font-size:8.6pt;color:var(--muted);padding-bottom:2.4mm;border-bottom:2px solid var(--ink)}
.theme-civic .rh-l{font-weight:700;color:var(--ink)}
.theme-civic .run-foot{font-size:9pt;color:var(--ink);padding-top:2.4mm;border-top:2px solid var(--ink)}
.theme-civic .rf-r{font-weight:700}
.theme-civic .rf-r b{font-weight:700}

.theme-civic .cover{background:#fff;color:var(--ink)}
.theme-civic .cover-art i{position:absolute;display:block}
.theme-civic .cover-art i:nth-child(1){left:0;right:0;top:0;height:30mm;background:var(--ink)}
.theme-civic .cover-art i:nth-child(2){left:0;right:0;top:30mm;height:3.6mm;background:var(--yel)}
.theme-civic .cover-art i:nth-child(3){left:22mm;width:34mm;top:86mm;height:3.4mm;background:var(--accent)}
.theme-civic .cover-in{padding:0 22mm 22mm}
.theme-civic .cv-top{height:30mm;display:flex;flex-direction:column;justify-content:center;color:#fff}
.theme-civic .cv-org{font-size:13pt;font-weight:700}
.theme-civic .cv-kicker{font-size:9.6pt;color:var(--yel);margin-top:1mm;font-weight:700}
.theme-civic .cv-mid{margin-top:auto;margin-bottom:auto;padding-top:46mm}
.theme-civic .cv-title{font-size:38pt;line-height:1.08;font-weight:700;letter-spacing:-.01em}
.theme-civic .cv-sub{margin-top:8mm;font-size:16pt;line-height:1.35;color:var(--muted)}
.theme-civic .cv-bot{display:flex;flex-direction:column;gap:6mm}
.theme-civic .cv-label{display:block;font-size:9.6pt;font-weight:700;margin-bottom:1mm}
.theme-civic .cv-authors span:not(.cv-label){display:block;font-size:11.5pt;line-height:1.5}
.theme-civic .cv-meta{display:flex;flex-direction:column;border-top:2px solid var(--ink)}
.theme-civic .cv-meta div{display:flex;gap:6mm;padding-block:2.2mm;border-bottom:1px solid var(--rule)}
.theme-civic .cv-meta dt{width:30mm;font-weight:700;font-size:10.5pt}
.theme-civic .cv-meta dd{font-size:10.5pt}
.theme-civic .cv-disc{font-size:9.2pt;line-height:1.5;color:var(--muted);border-inline-start:4mm solid var(--yel);padding:2mm 0 2mm 4mm}

.theme-civic .front-title{font-size:26pt;line-height:1.12;font-weight:700;margin-bottom:.7em;padding-top:.5em;border-top:6px solid var(--accent)}
.theme-civic h1.chap{font-size:25pt;line-height:1.12;font-weight:700;margin:1.7em 0 .6em;padding-top:.5em;border-top:6px solid var(--accent)}
.theme-civic h1.chap .hn{margin-inline-end:.45em}
.theme-civic h1.chap .hn::after{content:"."}
.theme-civic h2.sec{font-size:17pt;line-height:1.2;font-weight:700;margin:1.55em 0 .5em}
.theme-civic h2.sec .hn,.theme-civic h3.sub .hn{margin-inline-end:.5em}
.theme-civic h3.sub{font-size:13pt;font-weight:700;margin:1.3em 0 .4em}
.theme-civic h4{font-size:11pt;font-weight:700;margin:1.1em 0 .3em;color:var(--muted)}
.theme-civic .sheet-body>h1.chap:first-child{margin-top:0}

.theme-civic p.abs{font-size:13pt;line-height:1.5}
.theme-civic p.kw{font-size:10pt}
.theme-civic .kw-l{font-weight:700;margin-inline-end:.7em}
.theme-civic .highlights{margin-bottom:1.5em;gap:5mm}
.theme-civic .hl{border-inline-start:6px solid var(--accent);padding:1mm 0 1mm 4mm}
.theme-civic .hl-v{font-size:26pt;font-weight:700;line-height:1.05;color:var(--accent)}
.theme-civic .hl-l{font-size:10pt;line-height:1.3}

.theme-civic .toc-item{font-size:11.2pt;margin-bottom:.45em}
.theme-civic .toc-item.l1{font-weight:700;margin-top:.9em}
.theme-civic .toc-item.l2{font-size:10.6pt}
.theme-civic .toc-item .tl{opacity:.6}
.theme-civic .toc-item.lf{font-size:10.2pt}
.theme-civic .toc-sub{font-size:15pt;font-weight:700;margin:1.6em 0 .6em}

.theme-civic blockquote.pull{font-size:17pt;line-height:1.3;font-weight:700;padding:3mm 0 3mm 6mm;border-inline-start:6mm solid var(--accent);margin-block:1.3em}
.theme-civic blockquote.pull footer{font-size:10pt;font-weight:400;margin-top:2mm;color:var(--muted)}
.theme-civic blockquote.pull footer::before{content:"\\2014\\00a0"}
.theme-civic blockquote.quote{padding-inline-start:6mm;border-inline-start:5mm solid var(--rule)}
.theme-civic blockquote.quote footer{font-size:.9em;color:var(--muted);margin-top:.3em}
.theme-civic blockquote.quote footer::before{content:"\\2014\\00a0"}
.theme-civic .callout{border-inline-start:6mm solid var(--rule);padding:1mm 0 1mm 5mm;margin-block:1.1em}
.theme-civic .callout>*+*{margin-top:.5em}
.theme-civic .callout-title{font-weight:700;font-size:11.5pt}
.theme-civic .callout-note{border-inline-start-color:#1d70b8}
.theme-civic .callout-tip{border-inline-start-color:var(--accent)}
.theme-civic .callout-key{border:5px solid var(--accent);padding:4mm 5mm}
.theme-civic .callout-warning{border:5px solid var(--ink);background:var(--yel);padding:4mm 5mm}

.theme-civic .tbl .cap,.theme-civic .fig figcaption{font-size:10pt;line-height:1.4}
.theme-civic .cap-n{font-weight:700}
.theme-civic .cap-n::after{content:":"}
.theme-civic .tbl table{font-size:10pt;border-top:2px solid var(--ink)}
.theme-civic .tbl th{font-weight:700;border-bottom:2px solid var(--ink);padding-block:.5em;vertical-align:bottom}
.theme-civic .tbl td{border-bottom:1px solid var(--rule);padding-block:.5em}
.theme-civic .fig figcaption{margin-top:.6em}
.theme-civic pre.code{background:var(--tint);border:1px solid var(--rule);font-size:.8em}
.theme-civic .endnote,.theme-civic .ref{display:flex;gap:.8em;font-size:10pt;line-height:1.5;margin-bottom:.5em}
.theme-civic .en,.theme-civic .rn{flex:none;min-width:2.3em;font-weight:700}
`,
};
