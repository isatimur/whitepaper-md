// Charts as inline SVG. A ```chart block in the Markdown holds a small JSON object:
//   { "type": "bar" | "hbar" | "line" | "stacked", "caption": "...", "unit": "GWh",
//     "labels": ["2024", "2025"], "series": [{ "name": "Solar", "values": [3, 5] }],
//     "source": "Sample data", "id": "fig-output" }
// Colours come from the theme (CSS classes .s0 to .s3), so every theme draws its own chart.
// All text goes through esc(); numbers are checked to be finite.

import { esc } from './text.mjs';

export const CHART_TYPES = ['bar', 'hbar', 'line', 'stacked'];
const MAX_LABELS = 40;
const MAX_SERIES = 4;
const W = 640;

const FORMAT_LANGS = new Set(['en', 'de', 'fr', 'es', 'pt', 'it', 'ru']);

function numberFormat(lang) {
  const base = String(lang || 'en').toLowerCase();
  const tag = FORMAT_LANGS.has(base.split('-')[0]) ? base : 'en';
  try {
    return new Intl.NumberFormat(tag, { maximumFractionDigits: 2 });
  } catch {
    return new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
  }
}

/** Round an axis maximum up to a tidy number and pick the tick step. */
function niceScale(max, ticks = 4) {
  if (!(max > 0)) return { max: 1, step: 0.25 };
  const raw = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
  return { max: Math.ceil(max / step - 1e-9) * step, step };
}

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const r1 = (x) => Math.round(x * 10) / 10;

/** Check a parsed chart spec. Returns a list of problems; an empty list means it is safe to draw. */
export function checkChart(spec) {
  const errors = [];
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) return ['a chart must be a JSON object'];
  if (!CHART_TYPES.includes(spec.type)) errors.push(`chart "type" must be one of: ${CHART_TYPES.join(', ')}`);
  if (!Array.isArray(spec.labels) || spec.labels.length < 1 || spec.labels.length > MAX_LABELS || spec.labels.some((l) => typeof l !== 'string' && typeof l !== 'number')) {
    errors.push(`chart "labels" must be a list of 1 to ${MAX_LABELS} labels`);
  }
  if (!Array.isArray(spec.series) || spec.series.length < 1 || spec.series.length > MAX_SERIES) {
    errors.push(`chart "series" must be a list of 1 to ${MAX_SERIES} series`);
  } else {
    spec.series.forEach((s, i) => {
      if (!s || typeof s.name !== 'string' || !s.name) errors.push(`chart series ${i + 1} needs a "name"`);
      const ok = Array.isArray(s?.values) && s.values.length === (spec.labels || []).length && s.values.every((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0);
      if (!ok) errors.push(`chart series ${i + 1} needs one number (0 or more) for every label`);
    });
  }
  for (const key of ['caption', 'unit', 'source', 'id', 'alt']) {
    if (spec[key] !== undefined && typeof spec[key] !== 'string') errors.push(`chart "${key}" must be text`);
  }
  if (spec.id !== undefined && typeof spec.id === 'string' && !/^[\p{L}\p{N}][\p{L}\p{N}_-]*$/u.test(spec.id)) errors.push('chart "id" may hold letters, digits, "-" and "_"');
  return errors;
}

/** Draw a checked chart. Returns the SVG as a string. */
export function chartSvg(spec, { lang = 'en' } = {}) {
  const fmt = numberFormat(lang);
  const labels = spec.labels.map(String);
  const series = spec.series;
  const multi = series.length > 1;
  const type = spec.type;
  const unit = spec.unit ? String(spec.unit) : '';
  const stacked = type === 'stacked';
  const totals = labels.map((_, i) => series.reduce((a, s) => a + s.values[i], 0));
  const maxVal = stacked ? Math.max(...totals) : Math.max(...series.flatMap((s) => s.values));
  const scale = niceScale(maxVal * 1.04);
  const ticks = [];
  for (let v = 0; v <= scale.max + scale.step / 2; v += scale.step) ticks.push(Math.round(v * 1e6) / 1e6);
  const legendH = multi ? 26 : 0;
  const title = spec.alt || spec.caption || 'Chart';
  const parts = [];
  let H;

  const legend = multi
    ? `<g class="legend">${series
        .map((s, i) => {
          const x = 8 + series.slice(0, i).reduce((a, p) => a + 34 + clip(p.name, 22).length * 6.2, 0);
          return `<rect class="sw s${i}" x="${r1(x)}" y="6" width="11" height="11" rx="2"/><text class="ax" x="${r1(x + 16)}" y="15.5">${esc(clip(s.name, 22))}</text>`;
        })
        .join('')}</g>`
    : '';

  if (type === 'hbar') {
    const rowH = multi ? 14 * series.length + 10 : 26;
    const padL = Math.min(170, 24 + Math.max(...labels.map((l) => clip(l, 26).length)) * 6.3);
    const padR = 54;
    const top = (unit ? 18 : 8) + legendH;
    const plotW = W - padL - padR;
    H = top + labels.length * rowH + 30;
    for (const t of ticks) {
      const x = padL + (t / scale.max) * plotW;
      parts.push(`<line class="grid" x1="${r1(x)}" y1="${top}" x2="${r1(x)}" y2="${H - 26}"/><text class="ax" x="${r1(x)}" y="${H - 10}" text-anchor="middle">${esc(fmt.format(t))}</text>`);
    }
    labels.forEach((l, i) => {
      const y0 = top + i * rowH + 4;
      parts.push(`<text class="ax lab" x="${padL - 8}" y="${r1(y0 + (rowH - 8) / 2 + 4)}" text-anchor="end">${esc(clip(l, 26))}</text>`);
      series.forEach((s, k) => {
        const bh = multi ? 11 : 16;
        const y = y0 + k * (bh + 3);
        const w = (s.values[i] / scale.max) * plotW;
        parts.push(`<rect class="bar s${k}" x="${padL}" y="${r1(y)}" width="${r1(Math.max(w, 0.5))}" height="${bh}" rx="1.5"/>`);
        parts.push(`<text class="val" x="${r1(padL + w + 5)}" y="${r1(y + bh - 3.5)}">${esc(fmt.format(s.values[i]))}</text>`);
      });
    });
  } else {
    const padL = 46;
    const padR = 12;
    const top = 14 + legendH;
    const bottom = 34;
    H = 300;
    const plotW = W - padL - padR;
    const plotH = H - top - bottom;
    const y = (v) => top + plotH - (v / scale.max) * plotH;
    for (const t of ticks) {
      parts.push(`<line class="grid" x1="${padL}" y1="${r1(y(t))}" x2="${W - padR}" y2="${r1(y(t))}"/><text class="ax" x="${padL - 7}" y="${r1(y(t) + 3.8)}" text-anchor="end">${esc(fmt.format(t))}</text>`);
    }
    if (unit) parts.push(`<text class="ax unit" x="${padL}" y="${top - 5}">${esc(unit)}</text>`);
    const band = plotW / labels.length;
    const every = Math.ceil(labels.length / Math.floor(plotW / 54));
    labels.forEach((l, i) => {
      if (i % every === 0 || type === 'line') {
        if (type !== 'line' || i % every === 0) {
          parts.push(`<text class="ax" x="${r1(padL + band * (i + 0.5))}" y="${H - 14}" text-anchor="middle">${esc(clip(l, Math.max(6, Math.floor(band / 5.6))))}</text>`);
        }
      }
    });
    if (type === 'line') {
      series.forEach((s, k) => {
        const pts = s.values.map((v, i) => `${r1(padL + band * (i + 0.5))},${r1(y(v))}`);
        parts.push(`<polyline class="line s${k}" points="${pts.join(' ')}"/>`);
        s.values.forEach((v, i) => {
          parts.push(`<circle class="dot s${k}" cx="${r1(padL + band * (i + 0.5))}" cy="${r1(y(v))}" r="3.4"/>`);
        });
      });
      if (!multi && labels.length <= 14) {
        series[0].values.forEach((v, i) => {
          parts.push(`<text class="val" x="${r1(padL + band * (i + 0.5))}" y="${r1(y(v) - 9)}" text-anchor="middle">${esc(fmt.format(v))}</text>`);
        });
      }
    } else if (stacked) {
      const bw = Math.min(band * 0.62, 56);
      labels.forEach((_, i) => {
        let acc = 0;
        series.forEach((s, k) => {
          const h = (s.values[i] / scale.max) * plotH;
          parts.push(`<rect class="bar s${k}" x="${r1(padL + band * (i + 0.5) - bw / 2)}" y="${r1(y(acc + s.values[i]))}" width="${r1(bw)}" height="${r1(Math.max(h, 0))}"/>`);
          acc += s.values[i];
        });
        if (labels.length <= 12) parts.push(`<text class="val" x="${r1(padL + band * (i + 0.5))}" y="${r1(y(acc) - 6)}" text-anchor="middle">${esc(fmt.format(acc))}</text>`);
      });
    } else {
      const group = Math.min(band * 0.74, 84 * series.length);
      const bw = group / series.length;
      labels.forEach((_, i) => {
        series.forEach((s, k) => {
          const h = (s.values[i] / scale.max) * plotH;
          const x = padL + band * (i + 0.5) - group / 2 + k * bw;
          parts.push(`<rect class="bar s${k}" x="${r1(x + (multi ? 0.6 : 0))}" y="${r1(y(s.values[i]))}" width="${r1(bw - (multi ? 1.2 : 0))}" height="${r1(Math.max(h, 0))}" rx="1.5"/>`);
          if (!multi && labels.length <= 12) {
            parts.push(`<text class="val" x="${r1(x + bw / 2)}" y="${r1(y(s.values[i]) - 6)}" text-anchor="middle">${esc(fmt.format(s.values[i]))}</text>`);
          }
        });
      });
    }
    parts.push(`<line class="axis" x1="${padL}" y1="${r1(y(0))}" x2="${W - padR}" y2="${r1(y(0))}"/>`);
  }
  if (type === 'hbar' && unit) parts.push(`<text class="ax unit" x="${W - 4}" y="${legendH ? 15 : 7}" text-anchor="end">${esc(unit)}</text>`);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg"><title>${esc(title)}</title>${legend}${parts.join('')}</svg>`;
}
