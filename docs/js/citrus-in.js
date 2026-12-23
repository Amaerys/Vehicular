// What the owner typed in Citrus and what belongs to the car ("fuel 80", "oil change 230", "odo 312000"): the hand-over contract 1
// (outbox.json in Citrus's folder, read only). Each item is taken once: the record carries the id cx-<item id> and car.x.cx remembers
// every id, also of the ones undone, so a second device, a second sync or the same item by link never saves it twice. Pure (no DOM).
import { keyOf, fromKey, addDays } from './util.js';
import * as CC from './carcare.js';
import * as CI from './checkin.js';
import * as L from './car.js';
import { PETROL } from './saudi.js';

export const APP = 'autolime', ACCEPTS = ['fuel', 'service', 'odo'], OPENS = ['part', 'paper', 'fuel', 'visit'], KEEP_DAYS = 60;
const isKey = (d) => /^\d{4}-\d\d-\d\d$/.test(d || '') && !isNaN(fromKey(d)), txt = (s, n) => typeof s === 'string' ? s.replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
const pos = (v, max) => { const n = typeof v === 'number' ? v : typeof v === 'string' && /^\d+(\.\d+)?$/.test(v) ? +v : 0; return n > 0 && n <= max ? n : 0; };
const n0 = (n) => Math.round(n).toLocaleString('en');

/** One item, checked: only known types, lengths and numbers. null when it is not for this app or not whole. */
export function clean(it, now = new Date()) {
  if (!it || typeof it !== 'object' || it.to !== APP || !ACCEPTS.includes(it.type) || !/^[\w-]{1,40}$/.test(it.id || '')) return null;
  const d = it.data && typeof it.data === 'object' ? it.data : {}, date = isKey(it.date) ? it.date : keyOf(now);
  const data = it.type === 'fuel' ? { sar: pos(d.sar, 2000), litres: pos(d.litres, 200), km: Math.round(pos(d.km, 999999)), full: d.full === true, station: txt(d.station, 40) }
    : it.type === 'service' ? { title: txt(d.title, 80), sar: pos(d.sar, 1e5), km: Math.round(pos(d.km, 999999)), place: txt(d.place, 60) } : { km: Math.round(pos(d.km, 999999)) };
  if (it.type === 'fuel' ? !(data.sar || data.litres) : it.type === 'service' ? !data.title : !data.km) return null;
  return { id: it.id, type: it.type, date, data };
}
/** An item from a link: #item=<base64url of its JSON>. */
export function fromHash(hash, now = new Date()) {
  const m = /(?:^#|&)item=([A-Za-z0-9_-]{4,4000})/.exec(hash || ''); if (!m) return null;
  try { return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))), now); } catch { return null; }
}

// A title counts for a part only when it plainly says that this part was done. "Brakes" alone could be pads, discs or fluid: that stays a note.
const NOT = /\b(check|look|quote|price|ask|leak|noise|book|inspect|buy|need|repair|puncture|patch)/i;
const PART = [
  ['atf', /\b(gear ?box|transmission|atf)\b.*\b(oil|fluid)|\batf\b|زيت (ال)?قير/i], ['brakeFluid', /\bbrake (fluid|oil)\b|زيت (ال)?فرامل/i], ['brakes', /\b(brake )?pads?\b|فحمات/i], ['rotors', /\b(brake )?(discs?|rotors?)\b|هوبات/i],
  ['cabinFilter', /\b(cabin|ac|a\/c) filter|فلتر (ال)?مكيف/i], ['airFilter', /\bair filter|فلتر (ال)?هواء/i], ['oil', /\boil\b|زيت (ال)?مكينة|غيار زيت/i], ['coolant', /\bcoolant\b|ماء (ال)?رديتر/i], ['plugs', /\bspark plugs?\b|بواجي/i],
  ['batteryNew', /\bnew battery\b|\bbattery (change|replace)|بطارية جديدة/i], ['belt', /\b(drive )?belt\b|سير/i], ['balancing', /\bbalanc|ترصيص/i], ['alignment', /\balignment\b|وزن اذرعة|وزن أذرعة/i], ['rotate', /\brotat/i], ['wipers', /\bwipers?\b|مساحات/i], ['wash', /\bwash|غسيل/i], ['tyres', /\bnew t[yi]res\b|\b(4|four) t[yi]res\b|كفرات جديدة/i],
];
/** The care items a title names. */
export function itemsIn(title) {
  if (NOT.test(title)) return []; const out = new Set();
  for (const part of String(title).split(/[,+&]| and | و /i)) { const hit = PART.find(([, re]) => re.test(part)); if (hit && !(hit[0] === 'oil' && /steering|دركسون/i.test(part))) out.add(hit[0]); }
  return [...out];
}

export const ledger = (c) => c?.x?.cx || {};
const mark = (c, id, v) => ({ ...c, x: { ...(c.x || {}), cx: { ...ledger(c), [id]: v } } });
export const litrePrice = (c) => { const f = (c.fuel || []).filter(x => x.cost > 0 && x.litres > 0).slice(-1)[0]; return f ? f.cost / f.litres : PETROL.p91; };

/** Take one clean item into the car. → { car, s: done | ask | seen, say } . `sure`: he looked at it and tapped Save. */
export function take(c, it, { now = new Date(), sure = false } = {}) {
  const was = ledger(c)[it.id]; if (was && !(sure && was.s === 'ask')) return { car: c, s: 'seen', say: '' };
  const d = it.data, rid = `cx-${it.id}`, today = keyOf(now), entry = (s, extra = {}) => ({ s, t: it.type, d: today, ...extra });
  const ask = (why) => ({ car: mark(c, it.id, entry('ask', { why, item: it })), s: 'ask', say: why });
  if (it.date > keyOf(addDays(now, 1)) || it.date < keyOf(addDays(now, -400))) return ask('The date looks wrong');
  const odd = d.km ? CI.readingIssue(c, d.km, it.date) : null;
  if (it.type === 'odo') {
    if (odd && !(sure && odd.fix)) return ask(odd.msg);
    const nc = odd?.fix === 'replace' ? CI.replaceReading(c, d.km, it.date) : CC.addReading(c, d.km, it.date);
    return nc ? { car: mark(nc, it.id, entry('done')), s: 'done', say: `${n0(d.km)} km` } : ask('That reading does not fit');
  }
  const km = odd ? 0 : d.km;   // a number that does not fit is left out, the money still counts
  if (it.type === 'fuel') {
    const p = litrePrice(c), litres = d.litres || Math.round(d.sar / p * 100) / 100, cost = d.sar || Math.round(d.litres * p * 100) / 100;
    const nc = CC.addFuel(c, { date: it.date, litres, cost, km, full: d.full, station: d.station, id: rid }); if (nc === c) return ask('Type the litres or the money');
    return { car: mark(nc, it.id, entry('done')), s: 'done', say: `${n0(cost)} SAR of fuel${d.litres ? '' : `, about ${Math.round(litres)} L`}` };
  }
  const items = itemsIn(d.title), nc = L.afterVisit(CC.logVisit(c, { date: it.date, km, items, cost: d.sar, place: d.place, note: d.title, id: rid }), items);
  return { car: mark(nc, it.id, entry('done')), s: 'done', say: `${d.title}${items.length ? '' : ' (as a note)'}` };
}
/** "Not needed", or Undone: the id stays known, so it never comes back. */
export const refuse = (c, id, why = 'Not needed') => mark(c, id, { ...(ledger(c)[id] || { t: 'odo', d: keyOf(new Date()) }), s: 'no', why, item: undefined });
/** Items waiting for a look. */
export const asking = (c) => Object.entries(ledger(c)).filter(([, v]) => v.s === 'ask' && v.item).map(([id, v]) => ({ id, why: v.why, item: v.item }));

/** Everything in the outbox file for this car. → { car, said: [text], ids: [taken now], asks: n } */
export function takeAll(c, file, now = new Date()) {
  let car = c; const said = [], ids = []; let asks = 0;
  if (file?.kind === 'outbox') for (const raw of (Array.isArray(file.items) ? file.items : []).slice(0, 200)) { const it = clean(raw, now); if (!it) continue; const r = take(car, it, { now }); car = r.car; if (r.s === 'done') { said.push(r.say); ids.push(it.id); } if (r.s === 'ask') asks++; }
  return { car, said, ids, asks };
}
export const idsIn = (file) => file?.kind === 'outbox' && Array.isArray(file.items) ? file.items.filter(x => x?.to === APP).map(x => String(x.id)).slice(0, 200) : [];

/** What status.json tells Citrus: what this version understands, and what became of each item. */
export function report(cars, base, now = new Date()) {
  const from = keyOf(addDays(now, -KEEP_DAYS)), taken = {};
  for (const c of cars) for (const [id, v] of Object.entries(ledger(c))) if (v.d >= from) taken[id] = { s: v.s, ...(v.s === 'done' && v.t !== 'odo' ? { url: `${base}?do=open&id=cx-${id}` } : {}), ...(v.s !== 'done' && v.why ? { why: v.why } : {}) };
  return { contract: 1, accepts: ACCEPTS, taken };
}
/** The ledger, checked (from storage or another device). Old ids go after 100 days: by then Citrus has dropped them. */
export function cleanLedger(cx, now = new Date()) {
  const from = keyOf(addDays(now, -100)), out = {};
  for (const [id, v] of Object.entries(cx && typeof cx === 'object' ? cx : {})) if (/^[\w-]{1,40}$/.test(id) && ['done', 'ask', 'no'].includes(v?.s) && isKey(v.d) && v.d >= from) { const item = v.s === 'ask' ? clean({ ...v.item, to: APP }, now) : null; out[id] = { s: v.s, t: ACCEPTS.includes(v.t) ? v.t : 'odo', d: v.d, ...(txt(v.why, 80) ? { why: txt(v.why, 80) } : {}), ...(item ? { item } : {}) }; }
  return out;
}
