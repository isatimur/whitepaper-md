// Lab: technical report. A near-black cover with a measurement grid and concentric rings,
// mono labels, a geometric grotesque for headlines, a clean sans for text, dark code blocks.

export default {
  id: 'lab',
  label: 'Tech-lab dark cover',
  mood: 'A research-lab technical report. Near-black cover with a grid and rings, mono labels, acid-lime accent, dark code blocks.',
  fonts: [
    'Space+Grotesk:wght@400;500;700',
    'IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400',
    'IBM+Plex+Mono:wght@400;500',
  ],
  chapterBreak: true,
  css: `
.theme-lab{--paper:#fbfcfd;--ink:#10151c;--muted:#5d6876;--rule:#dde3ea;--tint:#eff2f6;--accent:#0a8f72;--link:#0a7f9c;--lime:#c6f432;--dark:#0a0d12;
  --c0:#10151c;--c1:#0a8f72;--c2:#2aa5d8;--c3:#e8a21c;
  --f-head:"Space Grotesk","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif;--f-body:"IBM Plex Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif;--f-mono:"IBM Plex Mono",ui-monospace,"SF Mono",Menlo,monospace;
  --mt:27mm;--mb:25mm;--mx:23mm;--fs:9.5pt;--lh:1.58;--hy:12mm;--fy:11mm;--gap:.85em}
.theme-lab .run-head,.theme-lab .run-foot{font-family:var(--f-mono);font-size:7pt;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.theme-lab .run-head{padding-bottom:2.4mm;border-bottom:1px solid var(--rule)}
.theme-lab .rh-l::before{content:"";display:inline-block;width:1.6mm;height:1.6mm;background:var(--accent);margin-inline-end:2mm;vertical-align:.1mm}
.theme-lab .rf-r b{color:var(--ink);font-weight:500}

.theme-lab .cover{background:var(--dark);color:#e9eef5}
.theme-lab .cover-art i{position:absolute;display:block}
.theme-lab .cover-art i:nth-child(1){inset:0;background-image:linear-gradient(rgba(198,244,50,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(198,244,50,.07) 1px,transparent 1px);background-size:10mm 10mm;background-position:5mm 5mm}
.theme-lab .cover-art i:nth-child(2){right:-22%;top:6%;width:92%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(198,244,50,.0) 0 18%,rgba(198,244,50,.5) 18.4%,rgba(198,244,50,0) 19.2%,rgba(42,165,216,0) 34%,rgba(42,165,216,.45) 34.4%,rgba(42,165,216,0) 35.2%,rgba(255,255,255,0) 50%,rgba(255,255,255,.22) 50.4%,rgba(255,255,255,0) 51.2%,rgba(255,255,255,0) 66%,rgba(255,255,255,.12) 66.4%,rgba(255,255,255,0) 67.2%)}
.theme-lab .cover-art i:nth-child(3){right:-22%;top:6%;width:92%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 36% 36%,rgba(198,244,50,.28),rgba(198,244,50,0) 38%)}
.theme-lab .cover-art i:nth-child(4){left:16mm;top:16mm;width:7mm;height:7mm;border-left:1.5px solid var(--lime);border-top:1.5px solid var(--lime)}
.theme-lab .cover-art i:nth-child(5){right:16mm;bottom:16mm;width:7mm;height:7mm;border-right:1.5px solid var(--lime);border-bottom:1.5px solid var(--lime)}
.theme-lab .cover-in{padding:26mm 22mm 24mm}
.theme-lab .cv-top{display:flex;justify-content:space-between;gap:6mm;font-family:var(--f-mono);font-size:8pt;letter-spacing:.14em;text-transform:uppercase}
.theme-lab .cv-org{color:#e9eef5}
.theme-lab .cv-kicker{color:var(--lime)}
.theme-lab .cv-mid{margin-top:auto;margin-bottom:30mm}
.theme-lab .cv-title{font-family:var(--f-head);font-size:48pt;line-height:1;font-weight:500;letter-spacing:-.035em;color:#fff;max-width:140mm}
.theme-lab .cv-title::after{content:"";display:block;width:22mm;height:2.4mm;background:var(--lime);margin-top:9mm}
.theme-lab .cv-sub{margin-top:8mm;font-size:13.5pt;line-height:1.4;color:#aab4c2;max-width:128mm;font-weight:400}
.theme-lab .cv-bot{display:flex;flex-wrap:wrap;gap:5mm 14mm;align-items:flex-end;font-family:var(--f-mono)}
.theme-lab .cv-label,.theme-lab .cv-meta dt{display:block;font-size:6.8pt;letter-spacing:.18em;text-transform:uppercase;color:var(--lime);margin-bottom:1.4mm}
.theme-lab .cv-authors span:not(.cv-label){display:block;font-size:9pt;line-height:1.55;color:#e9eef5}
.theme-lab .cv-meta{display:flex;gap:10mm}
.theme-lab .cv-meta dd{font-size:9pt;color:#e9eef5}
.theme-lab .cv-disc{flex-basis:100%;font-family:var(--f-body);font-size:7.4pt;line-height:1.5;color:#7f8b9b;max-width:150mm;border-top:1px solid rgba(255,255,255,.14);padding-top:3mm}

.theme-lab .front-title{font-family:var(--f-head);font-size:26pt;line-height:1.05;font-weight:500;letter-spacing:-.03em;margin-bottom:.7em}
.theme-lab .front-title::before{content:"//";display:block;font-family:var(--f-mono);font-size:9pt;letter-spacing:.1em;color:var(--accent);margin-bottom:3mm}
.theme-lab h1.chap{font-family:var(--f-head);font-size:28pt;line-height:1.05;font-weight:500;letter-spacing:-.035em;margin:1.2em 0 .6em;padding-bottom:.5em;border-bottom:1px solid var(--ink)}
.theme-lab h1.chap .hn{display:block;font-family:var(--f-mono);font-size:9pt;font-weight:500;letter-spacing:.1em;color:var(--accent);margin-bottom:4mm}
.theme-lab h1.chap .hn::before{content:"\\00a7\\00a0"}
.theme-lab h2.sec{font-family:var(--f-head);font-size:15pt;line-height:1.2;font-weight:500;letter-spacing:-.02em;margin:1.55em 0 .5em}
.theme-lab h2.sec .hn,.theme-lab h3.sub .hn{font-family:var(--f-mono);font-size:.62em;font-weight:500;color:var(--accent);margin-inline-end:.8em;vertical-align:.15em}
.theme-lab h3.sub{font-family:var(--f-head);font-size:11.5pt;font-weight:700;margin:1.3em 0 .4em}
.theme-lab h4{font-family:var(--f-mono);font-size:7.6pt;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin:1.2em 0 .3em}

.theme-lab p.abs{font-size:11.2pt;line-height:1.58}
.theme-lab p.kw{font-family:var(--f-mono);font-size:7.8pt;color:var(--muted)}
.theme-lab .kw-l{color:var(--accent);margin-inline-end:.8em;text-transform:uppercase;letter-spacing:.12em}
.theme-lab .highlights{margin-bottom:1.5em;gap:4mm}
.theme-lab .hl{padding:4mm;background:var(--dark);color:#e9eef5;border-radius:2px;border-top:2px solid var(--lime)}
.theme-lab .hl-v{font-family:var(--f-head);font-size:24pt;font-weight:500;letter-spacing:-.03em;line-height:1;color:var(--lime)}
.theme-lab .hl-l{font-family:var(--f-mono);font-size:7pt;line-height:1.4;color:#aab4c2;margin-top:1.5mm}

.theme-lab .toc-item{font-size:10pt;margin-bottom:.4em}
.theme-lab .toc-item.l1{font-family:var(--f-head);font-weight:500;font-size:11.4pt;margin-top:.95em}
.theme-lab .toc-item .tn{font-family:var(--f-mono);font-size:8.4pt;color:var(--accent)}
.theme-lab .toc-item .pg{font-family:var(--f-mono);font-size:8.6pt}
.theme-lab .toc-item.lf{font-size:9.2pt}
.theme-lab .toc-sub{font-family:var(--f-head);font-size:13pt;font-weight:500;margin:1.6em 0 .6em}

.theme-lab blockquote.pull{font-family:var(--f-head);font-size:19pt;line-height:1.2;font-weight:500;letter-spacing:-.025em;margin:1.4em 0;padding:5mm 6mm;background:var(--dark);color:#fff;border-inline-start:4px solid var(--lime)}
.theme-lab blockquote.pull footer{margin-top:3mm;font-family:var(--f-mono);font-size:7.6pt;letter-spacing:.12em;text-transform:uppercase;color:var(--lime);font-weight:400}
.theme-lab blockquote.quote{padding-inline-start:5mm;border-inline-start:2px solid var(--rule);color:var(--muted)}
.theme-lab blockquote.quote footer{font-family:var(--f-mono);font-size:.78em;margin-top:.3em}
.theme-lab blockquote.quote footer::before{content:"\\2014\\00a0"}
.theme-lab .callout{border:1px solid var(--ink);border-radius:2px;padding:4mm 5mm;margin-block:1.1em;background:#fff}
.theme-lab .callout>*+*{margin-top:.5em}
.theme-lab .callout-title{font-family:var(--f-mono);font-size:7.4pt;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}
.theme-lab .callout-title::before{content:"["}
.theme-lab .callout-title::after{content:"]"}
.theme-lab .callout-key{background:var(--dark);border-color:var(--dark);color:#e9eef5}
.theme-lab .callout-key .callout-title{color:var(--lime)}
.theme-lab .callout-key a{color:var(--lime)!important}
.theme-lab .callout-warning{border-color:#c47f00;background:#fff8e8}
.theme-lab .callout-warning .callout-title{color:#a86800}

.theme-lab .tbl .cap,.theme-lab .fig figcaption{font-size:8.4pt;line-height:1.4;color:var(--muted)}
.theme-lab .cap-n{font-family:var(--f-mono);font-weight:500;color:var(--accent);font-size:.92em;letter-spacing:.04em;text-transform:uppercase}
.theme-lab .tbl table{font-size:8.6pt;border:1px solid var(--ink)}
.theme-lab .tbl th{background:var(--ink);color:#fff;font-family:var(--f-mono);font-weight:500;font-size:7.2pt;letter-spacing:.08em;text-transform:uppercase}
.theme-lab .tbl td{border-top:1px solid var(--rule)}
.theme-lab .tbl tbody tr:nth-child(even) td{background:var(--tint)}
.theme-lab .chart text{font-family:var(--f-mono);font-size:10px}
.theme-lab pre.code{background:var(--dark);color:#d7e3f0;border-radius:2px;border-top:2px solid var(--lime);padding:1em 1.1em;font-size:.76em}
.theme-lab code{background:var(--tint);padding:.05em .3em;border-radius:2px}
.theme-lab pre.code code{background:none;padding:0}
.theme-lab .endnote,.theme-lab .ref{display:flex;gap:.8em;font-size:8.6pt;line-height:1.5;margin-bottom:.5em}
.theme-lab .en,.theme-lab .rn{flex:none;min-width:2.3em;font-family:var(--f-mono);color:var(--accent)}
`,
};
