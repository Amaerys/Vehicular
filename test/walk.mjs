// The whole app in jsdom with a made-up car: every tab, every row and every sheet opens without an error, and nothing saved is lost.
//   JSDOM_DIR=<folder with jsdom> node test/walk.mjs [seed] [time] [width]
import { boot, wait, $, $$, text, press, closeAll, ok, done } from './dom.mjs';
const kind = process.argv[2] || 'known', at = process.argv[3] || '2026-12-24T09:30:00+03:00', width = +(process.argv[4] || 390), { seed, shifts } = await import('./lab/seed.js'), S0 = seed(kind, new Date(at));
await boot({ time: at, width, store: { 'autolime.state.v1': S0, 'autolime.shifts': shifts() } });
const state = () => JSON.parse(localStorage.getItem('autolime.state.v1')), go = async (v) => { await press($(`nav.tabs button[data-view="${v}"]`)); await wait(40); };
const ODD = /hit a problem|could not be shown|undefined|\bNaN\b|\[object/, broken = (v) => ODD.exec(text(`#view-${v}`))?.[0];
// the owner wants drawn art, no emoji, on any screen (what he typed himself is his)
const EMOJI = /[\u{1F000}-\u{1FAFF}\u2600-\u2604\u2607-\u26FF\u2702-\u2712\u2716-\u27BF\u2B00-\u2BFF\u231A-\u23FF\uFE0F]/u, emoji = (el) => { const t = [el.textContent, ...[...el.querySelectorAll('[aria-label],[title],[placeholder]')].flatMap(x => ['aria-label', 'title', 'placeholder'].map(a => x.getAttribute(a) || ''))].join(' ').replace(/\uFE0E/g, ''), m = EMOJI.exec(t); return m && t.slice(Math.max(0, m.index - 20), m.index + 20); };
const SKIP = /Remove|Delete|Done|Not now|Not yet|It happened|Yes|Save|Photo|photo|Undo|dusty|Normal plan|Export|Print|PDF|Share|Copy|Use this order|Plan them|to the plan|Add them/;
for (const v of ['dash', 'service', 'fuel', 'papers', 'trip', 'garage', 'more']) { if (v === 'more') await press($('#btnMore')); else await go(v); ok(`${v} draws`, text(`#view-${v}`).length > (kind === 'new' ? 15 : 40) && !broken(v), broken(v) || text(`#view-${v}`).slice(0, 160)); ok(`${v}: no emoji`, !emoji($(`#view-${v}`)), emoji($(`#view-${v}`))); }
// every button that opens something, on every tab: it opens and closes again
let n = 0;
for (const v of ['dash', 'service', 'fuel', 'papers', 'trip', 'garage']) {
  await go(v); const count = $$(`#view-${v} button`).length;
  for (let i = 0; i < count; i++) {
    const b = $$(`#view-${v} button`)[i]; if (!b || b.disabled || SKIP.test(text(b) + (b.getAttribute('aria-label') || ''))) continue;
    const name = text(b).slice(0, 40) || b.getAttribute('aria-label'); try { await press(b, 5); n++; } catch (e) { ok(`${v}: ${name}`, false, e.message); }
    const sh = $('.sheet'); if (sh) ok(`${v}: ${name} opens clean`, !ODD.test(text(sh)), text(sh).slice(0, 200)); if (sh && emoji(sh)) ok(`${v}: ${name}: no emoji in the sheet`, false, emoji(sh));
    await closeAll(); if (!$(`#view-${v}.active`)) await go(v);
  }
}
ok('many buttons were pressed', n > (kind === 'new' ? 8 : 20), n);
const c0 = Object.values(S0.cars)[0], c1 = Object.values(state().cars)[0];
if (c0) { ok('the car is still whole', c1 && c1.name === c0.name && c1.log.length === c0.log.length && Object.keys(c1.care).length >= Object.keys(c0.care).length, JSON.stringify(c1?.care).slice(0, 200)); ok('the plan is as it was', JSON.stringify(c1.plan?.items) === JSON.stringify(c0.plan?.items) && c1.plan?.date === c0.plan?.date, JSON.stringify(c1.plan)); }
await closeAll(); done(`walk ${kind} ${width}`);
