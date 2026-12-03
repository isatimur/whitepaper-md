// Editorial: think-tank policy paper. A soft high-contrast display serif, a text serif,
// caps labels, huge pull quotes, a drop cap, and a vermilion cover.

export default {
  id: 'editorial',
  label: 'Think-tank editorial',
  mood: 'A policy paper with a magazine voice. Display serif headlines, drop caps, huge pull quotes, a vermilion cover.',
  fonts: [
    'Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,800;1,9..144,500',
    'Literata:ital,opsz,wght@0,7..72,400;0,7..72,700;1,7..72,400',
    'Libre+Franklin:wght@500;700',
  ],
  chapterBreak: true,
  css: `
.theme-editorial{--paper:#fff;--ink:#15130f;--muted:#6a645b;--rule:#15130f;--tint:#f3f0ea;--accent:#e8340f;--link:#c4290a;--ed-soft:#ffe7df;
  --c0:#15130f;--c1:#e8340f;--c2:#f4a28f;--c3:#2f6f6a;
  --f-head:"Fraunces","Georgia","Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP",serif;--f-body:"Literata","Georgia","Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP",serif;--f-lab:"Libre Franklin","Helvetica Neue",Arial,sans-serif;--f-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  --mt:30mm;--mb:26mm;--mx:24mm;--fs:9.9pt;--lh:1.58;--hy:12mm;--fy:11mm;--gap:.9em}
.theme-editorial .run-head{font-family:var(--f-lab);font-size:7.4pt;font-weight:700;letter-spacing:.16em;text-transform:uppercase;border-top:3px solid var(--ink);padding-top:2.4mm;top:11mm}
.theme-editorial .rh-r{color:var(--accent)}
.theme-editorial .run-foot{font-family:var(--f-lab);font-size:7.6pt;font-weight:500;letter-spacing:.08em;color:var(--muted);text-transform:uppercase}
.theme-editorial .rf-r b{color:var(--ink);font-weight:700}

.theme-editorial .cover{background:var(--accent);color:#15130f}
.theme-editorial .cover-art i{position:absolute;display:block}
.theme-editorial .cover-art i:nth-child(1){left:0;right:0;bottom:0;height:27%;background:#15130f}
.theme-editorial .cover-art i:nth-child(2){right:-14%;top:12%;width:62%;aspect-ratio:1;border-radius:50%;background:#ffd23f;mix-blend-mode:multiply;opacity:.9}
.theme-editorial .cover-art i:nth-child(3){right:6%;top:40%;width:26%;aspect-ratio:1;border-radius:50%;border:3px solid #15130f}
.theme-editorial .cover-in{padding:20mm 20mm 18mm}
.theme-editorial .cv-top{display:flex;justify-content:space-between;align-items:baseline;border-top:4px solid #15130f;padding-top:3mm}
.theme-editorial .cv-org,.theme-editorial .cv-kicker{font-family:var(--f-lab);font-size:8.4pt;font-weight:700;letter-spacing:.18em;text-transform:uppercase}
.theme-editorial .cv-mid{margin-top:auto;margin-bottom:50mm}
.theme-editorial .cv-title{font-family:var(--f-head);font-size:58pt;line-height:.96;font-weight:800;letter-spacing:-.035em;color:#15130f;font-variation-settings:"SOFT" 30,"opsz" 144}
.theme-editorial .cv-sub{margin-top:8mm;font-family:var(--f-head);font-size:16pt;line-height:1.25;font-style:italic;font-weight:500;max-width:128mm}
.theme-editorial .cv-bot{color:#fff;display:flex;flex-wrap:wrap;gap:4mm 14mm;align-items:flex-end;margin-bottom:0}
.theme-editorial .cv-label{display:block;font-family:var(--f-lab);font-size:7pt;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#ffb199;margin-bottom:1.5mm}
.theme-editorial .cv-authors span:not(.cv-label){display:block;font-family:var(--f-lab);font-size:10pt;font-weight:700;line-height:1.5}
.theme-editorial .cv-meta{display:flex;gap:10mm}
.theme-editorial .cv-meta dt{font-family:var(--f-lab);font-size:7pt;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#ffb199}
.theme-editorial .cv-meta dd{font-family:var(--f-lab);font-size:10pt;font-weight:700}
.theme-editorial .cv-disc{flex-basis:100%;font-family:var(--f-lab);font-size:7.2pt;line-height:1.5;color:#d9d4cb;max-width:150mm}

.theme-editorial .front-title{font-family:var(--f-head);font-size:34pt;line-height:1;font-weight:800;letter-spacing:-.03em;margin-bottom:.6em;padding-bottom:.3em;border-bottom:4px solid var(--ink)}
.theme-editorial h1.chap{font-family:var(--f-head);font-size:35pt;line-height:1;font-weight:800;letter-spacing:-.03em;margin:.2em 0 .7em;padding-bottom:.32em;border-bottom:4px solid var(--ink);font-variation-settings:"SOFT" 30,"opsz" 144}
.theme-editorial h1.chap .hn{display:block;font-family:var(--f-lab);font-size:8.6pt;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--accent);margin-bottom:3mm}
.theme-editorial h1.chap .hn::before{content:"Chapter\\00a0"}
.theme-editorial h2.sec{font-family:var(--f-head);font-size:17pt;line-height:1.15;font-weight:800;letter-spacing:-.018em;margin:1.5em 0 .45em}
.theme-editorial h2.sec .hn,.theme-editorial h3.sub .hn{font-family:var(--f-lab);font-size:.6em;font-weight:700;letter-spacing:.1em;color:var(--accent);margin-inline-end:.8em;vertical-align:.18em}
.theme-editorial h3.sub{font-family:var(--f-head);font-size:12.5pt;font-weight:600;font-style:italic;margin:1.2em 0 .35em}
.theme-editorial h4{font-family:var(--f-lab);font-size:7.6pt;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);margin:1.1em 0 .3em}
.theme-editorial h1.chap+p::first-letter{float:left;font-family:var(--f-head);font-weight:800;font-size:4.1em;line-height:.8;padding:.06em .1em 0 0;color:var(--accent)}

.theme-editorial p.abs{font-family:var(--f-head);font-size:14.5pt;line-height:1.42;font-weight:500;letter-spacing:-.005em}
.theme-editorial p.kw{font-family:var(--f-lab);font-size:8pt;color:var(--muted)}
.theme-editorial .kw-l{font-weight:700;letter-spacing:.16em;text-transform:uppercase;font-size:7pt;color:var(--accent);margin-inline-end:.7em}
.theme-editorial .highlights{margin-bottom:1.6em;gap:0;border-top:4px solid var(--ink);border-bottom:1px solid var(--ink)}
.theme-editorial .hl{padding:4mm 4mm 4mm 0;border-inline-end:1px solid var(--ink);padding-inline-start:4mm}
.theme-editorial .hl:first-child{padding-inline-start:0}
.theme-editorial .hl:last-child{border-inline-end:0}
.theme-editorial .hl-v{font-family:var(--f-head);font-size:30pt;font-weight:800;letter-spacing:-.03em;line-height:1;color:var(--accent)}
.theme-editorial .hl-l{font-family:var(--f-lab);font-size:8pt;line-height:1.3;margin-top:1mm}

.theme-editorial .toc-item{font-size:10.4pt;margin-bottom:.4em}
.theme-editorial .toc-item.l1{font-family:var(--f-head);font-size:13.5pt;font-weight:800;margin-top:.9em;letter-spacing:-.01em}
.theme-editorial .toc-item.l1 .tn{color:var(--accent);font-family:var(--f-lab);font-size:8pt;letter-spacing:.1em}
.theme-editorial .toc-item.l1 .tl{opacity:.8;border-bottom-style:solid;border-bottom-width:1px}
.theme-editorial .toc-item.l2 .tl{opacity:.4}
.theme-editorial .toc-item.lf{font-size:9.4pt}
.theme-editorial .toc-item.lf .tn{color:var(--accent);font-family:var(--f-lab);font-weight:700;font-size:7.8pt}
.theme-editorial .toc-sub{font-family:var(--f-head);font-size:16pt;font-weight:800;margin:1.5em 0 .6em}

.theme-editorial blockquote.pull{font-family:var(--f-head);font-size:25pt;line-height:1.12;font-weight:800;letter-spacing:-.025em;color:var(--accent);margin:1.5em 0;padding:5mm 0 4mm;border-top:4px solid var(--ink);border-bottom:1px solid var(--ink);font-variation-settings:"SOFT" 30,"opsz" 144}
.theme-editorial blockquote.pull footer{margin-top:3mm;font-family:var(--f-lab);font-size:8pt;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--ink)}
.theme-editorial blockquote.quote{font-family:var(--f-head);font-style:italic;font-size:1.1em;padding-inline-start:6mm;border-inline-start:4px solid var(--accent)}
.theme-editorial blockquote.quote footer{font-family:var(--f-lab);font-style:normal;font-size:.7em;font-weight:700;letter-spacing:.1em;text-transform:uppercase;margin-top:.5em}
.theme-editorial blockquote.quote footer::before{content:"\\2014\\00a0"}
.theme-editorial .callout{background:var(--tint);padding:4.5mm 5mm;margin-block:1.1em;border-top:4px solid var(--ink)}
.theme-editorial .callout>*+*{margin-top:.5em}
.theme-editorial .callout-title{font-family:var(--f-lab);font-size:7.6pt;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--accent)}
.theme-editorial .callout-key{background:#ffd23f;border-top-color:var(--ink)}
.theme-editorial .callout-key .callout-title{color:var(--ink)}
.theme-editorial .callout-warning{background:var(--ed-soft);border-top-color:var(--accent)}

.theme-editorial .tbl .cap,.theme-editorial .fig figcaption{font-family:var(--f-lab);font-size:8.2pt;line-height:1.4}
.theme-editorial .cap-n{font-weight:700;color:var(--accent);letter-spacing:.06em;text-transform:uppercase;font-size:.9em}
.theme-editorial .tbl table{font-family:var(--f-lab);font-size:8.6pt;border-top:3px solid var(--ink);border-bottom:1px solid var(--ink)}
.theme-editorial .tbl th{font-weight:700;font-size:7.6pt;letter-spacing:.1em;text-transform:uppercase;border-bottom:1px solid var(--ink);padding-block:.55em}
.theme-editorial .tbl td{border-bottom:1px solid #ddd8cf}
.theme-editorial .chart text{font-family:var(--f-lab)}
.theme-editorial .fig figcaption{border-top:1px solid var(--ink);padding-top:.5em}
.theme-editorial pre.code{background:var(--tint);border-inline-start:4px solid var(--accent)}
.theme-editorial .endnote,.theme-editorial .ref{display:flex;gap:.8em;font-size:8.8pt;line-height:1.45;margin-bottom:.5em}
.theme-editorial .en,.theme-editorial .rn{flex:none;min-width:2em;font-family:var(--f-lab);font-weight:700;color:var(--accent)}
`,
};
