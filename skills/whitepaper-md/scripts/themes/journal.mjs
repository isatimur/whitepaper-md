// Journal: academic working paper. A text serif set justified with hyphens, small caps,
// booktabs tables, a centred title page with hairline rules and one oxblood accent.

export default {
  id: 'journal',
  label: 'Academic journal',
  mood: 'A working paper from a university press. Justified serif text, small caps, booktabs tables, one oxblood accent.',
  fonts: ['Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400;1,6..72,600', 'Source+Sans+3:wght@400;600'],
  chapterBreak: false,
  css: `
.theme-journal{--paper:#fff;--ink:#1c1b1a;--muted:#5f5b57;--rule:#cfcac3;--tint:#f4f2ef;--accent:#8c1d2f;--link:#8c1d2f;
  --c0:#1c1b1a;--c1:#8c1d2f;--c2:#a9a39a;--c3:#c98a3a;
  --f-body:"Newsreader","Iowan Old Style","Palatino Linotype",Georgia,"Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP",serif;--f-head:var(--f-body);--f-sans:"Source Sans 3","Helvetica Neue",Arial,sans-serif;--f-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  --mt:28mm;--mb:27mm;--mx:27mm;--fs:10.6pt;--lh:1.46;--hy:13mm;--fy:12mm;--gap:.72em}
.theme-journal .sheet-body p,.theme-journal .sheet-body li{text-align:justify;hyphens:auto;-webkit-hyphens:auto}
.theme-journal .run-head{font-size:8.6pt;font-style:italic;color:var(--muted)}
.theme-journal .rh-r{font-style:normal;font-variant:small-caps;letter-spacing:.06em}
.theme-journal .run-foot{font-size:9pt;color:var(--muted);justify-content:center}
.theme-journal .rf-l{display:none}
.theme-journal .rf-r b{font-weight:400;color:var(--ink)}
.theme-journal .rf-r .pl,.theme-journal .rf-r .po{font-variant:small-caps;letter-spacing:.05em}

.theme-journal .cover{background:#fff;color:var(--ink)}
.theme-journal .cover-art i{position:absolute;display:block}
.theme-journal .cover-art i:nth-child(1){left:22mm;right:22mm;top:22mm;height:0;border-top:3px double var(--ink)}
.theme-journal .cover-art i:nth-child(2){left:22mm;right:22mm;bottom:22mm;height:0;border-top:1px solid var(--ink)}
.theme-journal .cover-art i:nth-child(3){left:50%;width:14mm;margin-left:-7mm;top:96mm;height:2px;background:var(--accent)}
.theme-journal .cover-in{padding:30mm 30mm 28mm;text-align:center;align-items:stretch}
.theme-journal .cv-top{display:flex;flex-direction:column;gap:3mm;align-items:center}
.theme-journal .cv-org{font-family:var(--f-sans);font-size:8.6pt;letter-spacing:.2em;text-transform:uppercase;font-weight:600;color:var(--muted)}
.theme-journal .cv-kicker{font-variant:small-caps;letter-spacing:.14em;font-size:12pt;color:var(--accent);font-style:italic}
.theme-journal .cv-mid{margin-top:-6mm}
.theme-journal .cv-title{font-size:33pt;line-height:1.1;font-weight:400;letter-spacing:-.012em;text-wrap:balance}
.theme-journal .cv-sub{margin-top:10mm;font-size:14pt;line-height:1.35;font-style:italic;color:var(--muted);text-wrap:balance}
.theme-journal .cv-bot{display:flex;flex-direction:column;align-items:center;gap:5mm}
.theme-journal .cv-label{display:block;font-family:var(--f-sans);font-size:7.4pt;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);margin-bottom:2mm;font-weight:600}
.theme-journal .cv-authors span:not(.cv-label){display:block;font-size:12.5pt;line-height:1.5}
.theme-journal .cv-meta{display:flex;gap:10mm;justify-content:center}
.theme-journal .cv-meta div{display:flex;gap:2.5mm;align-items:baseline}
.theme-journal .cv-meta dt{font-variant:small-caps;letter-spacing:.1em;color:var(--muted);font-size:10pt}
.theme-journal .cv-meta dd{font-size:11pt}
.theme-journal .cv-disc{font-size:8.4pt;line-height:1.45;color:var(--muted);max-width:120mm;font-style:italic}

.theme-journal .front-title{font-variant:small-caps;letter-spacing:.12em;font-size:15pt;font-weight:600;text-align:center;margin-bottom:1.1em;padding-bottom:.55em;border-bottom:1px solid var(--rule)}
.theme-journal h1.chap{font-size:13.5pt;line-height:1.2;font-weight:600;font-variant:small-caps;letter-spacing:.1em;margin:1.9em 0 .7em;text-align:start}
.theme-journal h1.chap .hn{margin-inline-end:.8em;color:var(--accent);font-variant-numeric:oldstyle-nums}
.theme-journal h2.sec{font-size:11.6pt;font-weight:600;margin:1.5em 0 .45em}
.theme-journal h2.sec .hn,.theme-journal h3.sub .hn{margin-inline-end:.7em;color:var(--accent)}
.theme-journal h3.sub{font-size:10.6pt;font-style:italic;font-weight:400;margin:1.2em 0 .35em}
.theme-journal h4{font-style:italic;font-weight:600;font-size:10.6pt;margin:1em 0 .3em}
.theme-journal .sheet-body>h1.chap:first-child{margin-top:0}

.theme-journal p.abs{font-size:11pt;line-height:1.5;margin-inline:9mm}
.theme-journal p.abs:first-of-type::first-line{font-variant:small-caps;letter-spacing:.05em}
.theme-journal p.kw{margin-inline:9mm;font-size:9.6pt;text-align:start}
.theme-journal .kw-l{font-weight:600;font-style:italic;margin-inline-end:.5em}
.theme-journal .highlights{margin:0 9mm 1.4em;padding-block:3mm;border-block:1px solid var(--rule);gap:4mm}
.theme-journal .hl{text-align:center}
.theme-journal .hl-v{font-size:22pt;font-variant-numeric:oldstyle-nums;color:var(--accent);line-height:1.1}
.theme-journal .hl-l{font-family:var(--f-sans);font-size:7.8pt;color:var(--muted);line-height:1.3}

.theme-journal .toc-item{font-size:10.6pt;margin-bottom:.4em}
.theme-journal .toc-item.l1{margin-top:.85em;font-weight:600}
.theme-journal .toc-item.l2{font-weight:400}
.theme-journal .toc-item .tl{opacity:.55}
.theme-journal .toc-item.lf{font-size:9.8pt}
.theme-journal .toc-sub{font-variant:small-caps;letter-spacing:.1em;font-size:12pt;font-weight:600;margin:1.6em 0 .6em;text-align:start}

.theme-journal blockquote.pull{font-size:15pt;line-height:1.3;font-style:italic;text-align:center;margin:1.4em 10mm;padding-block:4mm;border-block:1px solid var(--ink)}
.theme-journal blockquote.pull footer{margin-top:2mm;font-size:9pt;font-style:normal;font-variant:small-caps;letter-spacing:.1em;color:var(--muted)}
.theme-journal blockquote.pull footer::before{content:"\\2014\\00a0"}
.theme-journal blockquote.quote{margin-inline:8mm;font-size:.95em;font-style:italic}
.theme-journal blockquote.quote footer{font-style:normal;font-size:.9em;margin-top:.3em}
.theme-journal blockquote.quote footer::before{content:"\\2014\\00a0"}
.theme-journal .callout{border-block:1px solid var(--ink);padding:3mm 4mm;margin-block:1em;background:var(--tint)}
.theme-journal .callout>*+*{margin-top:.4em}
.theme-journal .callout-title{font-family:var(--f-sans);font-size:7.8pt;letter-spacing:.16em;text-transform:uppercase;font-weight:600;color:var(--accent)}
.theme-journal .callout p{text-align:start}

.theme-journal .tbl .cap,.theme-journal .fig figcaption{font-family:var(--f-sans);font-size:8.6pt;line-height:1.35}
.theme-journal .tbl .cap{margin-bottom:.5em}
.theme-journal .cap-n{font-weight:600}
.theme-journal .cap-n::after{content:"."}
.theme-journal .tbl table{font-family:var(--f-sans);font-size:8.8pt;border-top:1.5px solid var(--ink);border-bottom:1.5px solid var(--ink)}
.theme-journal .tbl th{font-weight:600;border-bottom:.75px solid var(--ink);padding-block:.5em}
.theme-journal .tbl td{padding-block:.3em}
.theme-journal .fig figcaption{margin-top:.5em}
.theme-journal .fig-src{font-style:italic}
.theme-journal .chart text{font-family:var(--f-sans)}
.theme-journal pre.code{background:var(--tint);border-block:1px solid var(--rule);padding:.6em .8em}
.theme-journal .endnote,.theme-journal .ref{display:flex;gap:.7em;font-size:9.4pt;line-height:1.4;margin-bottom:.45em}
.theme-journal .ref{padding-inline-start:2.4em;text-indent:0}
.theme-journal .ref .rn{flex:none;margin-inline-start:-2.4em;min-width:2.4em;color:var(--muted)}
.theme-journal .en{flex:none;min-width:1.6em;color:var(--accent);font-weight:600}
`,
};
