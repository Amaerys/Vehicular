// The instrument panel: three dials and a small grey-gold display, laid out like the panel of the car itself (a large dial in the
// middle, two smaller ones behind it, light blue needles, the kilometres in segments). Pure: strings of SVG in a 380 × 196 box.
// The needles are turned by CSS (--a), so they can sweep once at the start and glide after that; colours come from app.css.

const R = Math.PI / 180, at = (cx, cy, r, a) => [cx + r * Math.sin(a * R), cy - r * Math.cos(a * R)], f1 = (n) => n.toFixed(1);
export const SWEEP = 118;   // degrees each side of twelve o'clock
export const angle = (frac) => -SWEEP + 2 * SWEEP * Math.max(0, Math.min(1, frac || 0));
const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = at(cx, cy, r, a0), [x1, y1] = at(cx, cy, r, a1); return `M${f1(x0)} ${f1(y0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f1(x1)} ${f1(y1)}`; };

/** One dial. o: { cx, cy, r, frac, labels: [..], small: ticks between labels, red: [from, to] in fractions, read, unit, off, tone } */
function dial({ cx, cy, r, frac = 0, labels = [], small = 4, red = null, read = '', unit = '', off = false, tone = '' }) {
  const n = labels.length - 1, all = n * (small + 1), big = r > 70, out = [];
  let thin = '', thick = '', warn = '';
  for (let i = 0; i <= all; i++) { const fr = i / all, a = angle(fr), main = i % (small + 1) === 0, w = main ? (big ? 2.1 : 1.7) : (big ? 1 : .8), r1 = r - 5, r0 = r - (main ? (big ? 17 : 13) : (big ? 11 : 9.5)); const p = [at(cx, cy, r1, a - w / r1 / R / 1.15), at(cx, cy, r1, a + w / r1 / R / 1.15), at(cx, cy, r0, a + w / r0 / R / 2.6), at(cx, cy, r0, a - w / r0 / R / 2.6)]; const d = `M${p.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}Z`; if (red && fr >= red[0] - 1e-6 && fr <= red[1] + 1e-6) warn += d; else if (main) thick += d; else thin += d; }
  labels.forEach((t, i) => { if (t === '') return; const [x, y] = at(cx, cy, r - (big ? 27 : 21), angle(i / n)); out.push(`<text class="dl-n" x="${f1(x)}" y="${f1(y + (big ? 4.4 : 3.2))}" font-size="${big ? 13.5 : 9.6}" text-anchor="middle">${t}</text>`); });
  const nl = r - (big ? 13 : 10);
  return `<g class="dl ${off ? 'off' : ''} ${tone}"><circle class="dl-rim" cx="${cx}" cy="${cy}" r="${r + 2.4}"/><circle class="dl-face" cx="${cx}" cy="${cy}" r="${r}"/><path class="dl-slick" d="${arc(cx, cy, r - 1.6, -SWEEP, SWEEP)}"/>${off ? '' : `<path class="dl-val" d="${arc(cx, cy, r - 1.6, -SWEEP, SWEEP)}" pathLength="100" stroke-dasharray="${f1(Math.max(0, Math.min(1, frac)) * 100)} 200"/>`}
<path class="dl-t" d="${thin}"/><path class="dl-T" d="${thick}"/><path class="dl-w" d="${warn}"/>${out.join('')}
${off ? '' : `<g class="dl-needle" style="--a:${f1(angle(frac))}deg;transform-origin:${cx}px ${cy}px"><path class="dl-glow" d="M${cx - 4} ${cy}L${cx - 1.4} ${cy - nl}H${cx + 1.4}L${cx + 4} ${cy}Z"/><path class="dl-hand" d="M${cx - 2.2} ${cy}L${cx - .7} ${cy - nl}H${cx + .7}L${cx + 2.2} ${cy}Z"/></g>`}
<circle class="dl-hub" cx="${cx}" cy="${cy}" r="${big ? 27 : 18.5}"/><text class="dl-read" x="${cx}" y="${cy + (big ? 5 : 3.6)}" font-size="${String(read).length > 4 ? (big ? 17 : 12) : big ? 25 : 16.5}" text-anchor="middle">${read}</text><text class="dl-unit" x="${cx}" y="${cy + (big ? 15.6 : 10.6)}" font-size="${big ? 7.4 : 5.6}" text-anchor="middle">${unit}</text></g>`;
}

// seven segments: a b c d e f g
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '' };
const P = { a: 'M1.6 0H8.4L7 1.7H3Z', b: 'M9 .7V7L7.4 6.2V2.2Z', c: 'M9 8V14.3L7.4 12.8V8.8Z', d: 'M1.6 15H8.4L7 13.3H3Z', e: 'M1 8V14.3L2.6 12.8V8.8Z', f: 'M1 .7V7L2.6 6.2V2.2Z', g: 'M1.8 7.5L3 6.6H7L8.2 7.5L7 8.4H3Z' };
/** Digits as the display draws them, the unlit segments faint behind. */
export function segments(text, x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s}) skewX(-5)">${[...String(text)].map((ch, i) => `<g transform="translate(${i * 11.4} 0)"><path class="lcd-off" d="${Object.values(P).join('')}"/><path class="lcd-on" d="${[...(SEG[ch] || '')].map(k => P[k]).join('')}"/></g>`).join('')}</g>`;
}
/** The display: gear letter, the temperature outside, the kilometres. */
function lcd({ gear = 'P', temp = null, km = 0, guessed = false, note = '' }) {
  const digits = km ? String(Math.min(999999, Math.round(km))).padStart(6, ' ') : '------';
  return `<g class="lcd"><rect class="lcd-box" x="124" y="140" width="132" height="45" rx="5"/><rect class="lcd-pane" x="126.5" y="142.5" width="127" height="40" rx="3"/><text class="lcd-g" x="138" y="171" font-size="22" text-anchor="middle">${gear}</text><path class="lcd-line" d="M150 156.4H249"/><text class="lcd-s" x="151" y="153" font-size="8">${note}</text>${temp == null ? '' : `<text class="lcd-s" x="249" y="153" font-size="8.6" text-anchor="end">${Math.round(temp)}°C</text>`}<text class="lcd-s" x="151" y="166" font-size="6.4">${guessed ? '≈ODO' : 'ODO'}</text>${segments(digits, 170, 161.4, .98)}<text class="lcd-s" x="251" y="179.4" font-size="6.4" text-anchor="end">km</text></g>`;
}
/** The whole panel. left / main / right: see dial(); display: see lcd(). */
export function panel({ left, main, right, display }) {
  return `<svg class="panel" viewBox="0 0 380 196" aria-hidden="true" focusable="false"><defs><linearGradient id="oilslick" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#7b5be0"/><stop offset=".22" stop-color="#2f8fd0"/><stop offset=".42" stop-color="#2fc6b0"/><stop offset=".6" stop-color="#b8d24a"/><stop offset=".76" stop-color="#f5b931"/><stop offset=".9" stop-color="#d0508e"/><stop offset="1" stop-color="#9a4fd8"/></linearGradient><radialGradient id="dface" cx=".5" cy=".42" r=".62"><stop offset="0" class="fs0"/><stop offset="1" class="fs1"/></radialGradient></defs>
${dial({ cx: 64, cy: 106, r: 56, small: 4, ...left })}${dial({ cx: 316, cy: 106, r: 56, small: 4, ...right })}${dial({ cx: 190, cy: 92, r: 86, small: 3, ...main })}${lcd(display)}</svg>`;
}
