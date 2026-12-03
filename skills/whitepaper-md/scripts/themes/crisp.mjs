// Crisp: consulting report. Navy and cobalt on white, a heavy grotesque, big chapter numerals,
// stat tiles on the summary page, a navy block on the cover.

export default {
  id: 'crisp',
  label: 'Consulting crisp',
  mood: 'A confident consulting report. Heavy grotesque type, navy and cobalt, big chapter numerals, stat tiles.',
  fonts: ['Hanken+Grotesk:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400'],
  chapterBreak: true,
  css: `
.theme-crisp{--paper:#fff;--ink:#14213d;--navy:#0a1f44;--muted:#5f6c85;--rule:#d9dfeb;--tint:#eef2fa;--accent:#0b57ff;--link:#0b57ff;
  --c0:#0a1f44;--c1:#0b57ff;--c2:#7aa6ff;--c3:#f2b01e;
  --f-head:"Hanken Grotesk","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif;--f-body:var(--f-head);--f-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  --mt:27mm;--mb:25mm;--mx:23mm;--fs:9.8pt;--lh:1.56;--hy:12mm;--fy:11mm;--gap:.85em}
.theme-crisp .sheet-body{hyphens:manual;-webkit-hyphens:manual}
.theme-crisp .run-head{font-size:7.4pt;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding-bottom:2.6mm;border-bottom:1px solid var(--rule);font-weight:500}
.theme-crisp .rh-l{font-weight:800;color:var(--navy)}
.theme-crisp .run-foot{font-size:8pt;color:var(--muted);font-weight:500}
.theme-crisp .rf-r b{color:var(--navy);font-weight:800}
.theme-crisp .rf-r .pl,.theme-crisp .rf-r .po{text-transform:lowercase}

.theme-crisp .cover{background:#fff;color:var(--navy)}
.theme-crisp .cover-art i{position:absolute;display:block}
.theme-crisp .cover-art i:nth-child(1){inset-inline-end:0;top:0;bottom:0;width:37%;background:var(--navy)}
.theme-crisp .cover-art i:nth-child(2){inset-inline-end:0;top:0;bottom:0;width:37%;background-image:linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px);background-size:10mm 10mm}
.theme-crisp .cover-art i:nth-child(3){inset-inline-end:37%;bottom:20%;width:12%;aspect-ratio:1;background:var(--accent);transform:translateX(50%)}
.theme-crisp .cover-art i:nth-child(4){inset-inline-end:9%;top:9%;width:19%;aspect-ratio:1;border:2px solid rgba(255,255,255,.38)}
.theme-crisp .cover-art i:nth-child(5){inset-inline-end:17%;top:17%;width:8%;aspect-ratio:1;background:#f2b01e}
.theme-crisp .cover-in{padding:22mm 0 20mm 22mm;padding-inline:22mm 0;display:flex;flex-direction:column;justify-content:space-between}
.theme-crisp .cv-top,.theme-crisp .cv-mid,.theme-crisp .cv-bot{max-width:55%}
.theme-crisp .cv-org{font-size:9.5pt;font-weight:800;letter-spacing:.16em;text-transform:uppercase}
.theme-crisp .cv-org:not(:empty)::before{content:"";display:inline-block;width:.72em;height:.72em;background:var(--accent);margin-inline-end:.7em}
.theme-crisp .cv-kicker{margin-top:5mm;font-size:8.6pt;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--accent)}
.theme-crisp .cv-title{font-size:41pt;line-height:1.02;font-weight:800;letter-spacing:-.028em;color:var(--navy)}
.theme-crisp .cv-sub{margin-top:7mm;font-size:14pt;line-height:1.32;color:var(--muted);font-weight:400;max-width:90%}
.theme-crisp .cv-label{display:block;font-size:7.2pt;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);font-weight:600;margin-bottom:1.6mm}
.theme-crisp .cv-authors span:not(.cv-label){display:block;font-size:10.5pt;font-weight:700;line-height:1.45}
.theme-crisp .cv-meta{display:flex;gap:11mm;margin-top:7mm}
.theme-crisp .cv-meta dt{font-size:7.2pt;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);font-weight:600}
.theme-crisp .cv-meta dd{font-size:10.5pt;font-weight:700;margin-top:.8mm}
.theme-crisp .cv-disc{margin-top:9mm;padding-top:3.2mm;border-top:1px solid var(--rule);font-size:7.4pt;line-height:1.45;color:var(--muted)}

.theme-crisp .front-title{font-size:27pt;line-height:1.05;font-weight:800;letter-spacing:-.025em;color:var(--navy);margin-bottom:.7em}
.theme-crisp .front-title::before{content:"";display:block;width:15mm;height:2.2mm;background:var(--accent);margin-bottom:6mm}
.theme-crisp h1.chap{font-size:27pt;line-height:1.06;font-weight:800;letter-spacing:-.025em;color:var(--navy);margin:1.3em 0 .6em;padding-bottom:.45em;border-bottom:1px solid var(--rule)}
.theme-crisp h1.chap .hn{display:block;font-size:64pt;line-height:.86;font-weight:800;color:var(--accent);letter-spacing:-.04em;margin-bottom:.16em}
.theme-crisp h2.sec{font-size:15pt;line-height:1.2;font-weight:800;color:var(--navy);letter-spacing:-.012em;margin:1.55em 0 .5em}
.theme-crisp h2.sec .hn,.theme-crisp h3.sub .hn{color:var(--accent);margin-inline-end:.55em}
.theme-crisp h3.sub{font-size:11.6pt;line-height:1.25;font-weight:700;color:var(--navy);margin:1.3em 0 .4em}
.theme-crisp h4{font-size:8pt;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin:1.2em 0 .35em}

.theme-crisp p.abs{font-size:11.4pt;line-height:1.55;color:var(--navy)}
.theme-crisp p.kw{font-size:8.6pt;color:var(--muted)}
.theme-crisp .kw-l{font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:7.4pt;margin-inline-end:.6em;color:var(--navy)}
.theme-crisp .highlights{margin-bottom:1.5em;gap:5mm}
.theme-crisp .hl{border-top:3px solid var(--accent);padding-top:3mm}
.theme-crisp .hl-v{font-size:27pt;font-weight:800;line-height:1;letter-spacing:-.03em;color:var(--navy)}
.theme-crisp .hl-l{font-size:8.6pt;line-height:1.3;color:var(--muted)}

.theme-crisp .toc-item{font-size:10.4pt}
.theme-crisp .toc-item.l1{margin-top:1em;font-weight:800;color:var(--navy)}
.theme-crisp .toc-item.l1 .tn{color:var(--accent)}
.theme-crisp .toc-item.l2{font-size:9.8pt;margin-bottom:.35em}
.theme-crisp .toc-item.lf{font-size:9.4pt;margin-bottom:.3em}
.theme-crisp .toc-item.lf .tn{color:var(--accent);font-weight:700}
.theme-crisp .toc-sub{font-size:13pt;font-weight:800;color:var(--navy);margin:1.6em 0 .6em;letter-spacing:-.01em}

.theme-crisp blockquote.pull{font-size:17.5pt;line-height:1.25;font-weight:800;letter-spacing:-.018em;color:var(--navy);padding:4mm 0 4mm 7mm;padding-inline:7mm 0;border-inline-start:3mm solid var(--accent);margin-block:1.4em}
.theme-crisp blockquote.pull footer{margin-top:3mm;font-size:8.6pt;letter-spacing:.04em;font-weight:600;color:var(--muted)}
.theme-crisp blockquote.pull footer::before{content:"\\2014\\00a0"}
.theme-crisp blockquote.quote{font-style:italic;color:var(--muted);padding-inline-start:5mm;border-inline-start:1px solid var(--rule)}
.theme-crisp blockquote.quote footer{font-style:normal;font-size:.88em;margin-top:.3em}
.theme-crisp blockquote.quote footer::before{content:"\\2014\\00a0"}
.theme-crisp .callout{background:#eef3ff;border-inline-start:3px solid var(--accent);padding:4mm 5mm 4.2mm;margin-block:1.1em}
.theme-crisp .callout>*+*{margin-top:.5em}
.theme-crisp .callout-title{font-size:7.4pt;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--accent)}
.theme-crisp .callout-key{background:var(--navy);color:#fff;border-inline-start-color:#f2b01e}
.theme-crisp .callout-key .callout-title{color:#f2b01e}
.theme-crisp .callout-key a{color:#fff!important}
.theme-crisp .callout-warning{background:#fff5da;border-inline-start-color:#f2b01e}
.theme-crisp .callout-warning .callout-title{color:#a76f00}
.theme-crisp .callout-tip{background:#e8f7f0;border-inline-start-color:#0f9d6e}
.theme-crisp .callout-tip .callout-title{color:#0b7a55}

.theme-crisp .tbl .cap{margin-bottom:.6em}
.theme-crisp .cap-n{color:var(--accent);font-weight:800}
.theme-crisp .tbl table{font-size:8.7pt;border-bottom:2px solid var(--navy)}
.theme-crisp .tbl th{background:var(--navy);color:#fff;font-weight:700;font-size:7.6pt;letter-spacing:.07em;text-transform:uppercase;padding-block:.55em}
.theme-crisp .tbl td{border-top:1px solid var(--rule)}
.theme-crisp .tbl tbody tr:nth-child(even) td{background:#f5f7fc}
.theme-crisp .fig figcaption{border-top:1px solid var(--rule);padding-top:.6em;margin-top:.7em}
.theme-crisp pre.code{border-inline-start:3px solid var(--accent);background:var(--tint);color:var(--navy)}
.theme-crisp .endnote,.theme-crisp .ref{display:flex;gap:.8em;font-size:8.8pt;line-height:1.45;margin-bottom:.55em}
.theme-crisp .en,.theme-crisp .rn{flex:none;min-width:2.1em;font-weight:800;color:var(--accent)}
.theme-crisp h1.chap.unnum{font-size:27pt}
`,
};
