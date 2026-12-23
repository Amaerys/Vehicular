// Coming back after a while: a planned service or a trip whose date passed gets one calm question ("Did it happen?"), never a
// red badge, and the odometer (the one number every countdown needs) is asked for once. Also: how to make a big "do it all"
// day smaller, and what is wrong with a typed reading. Pure (no DOM).
import { keyOf, fromKey, addDays } from './util.js';
import * as CC from './carcare.js';

/** The trip's last day: its end date, or the start + 7 days. */
export const tripEnd = (t) => t?.end || (t?.date ? keyOf(addDays(fromKey(t.date), 7)) : '');
/** The trip is over and nobody said how it went. */
export const tripOver = (t, now = new Date()) => !!(t && !t.closed && t.date && tripEnd(t) < keyOf(now));
/** The planned service day has passed (or it is that evening) and it is still a plan. */
export const planPassed = (p, now = new Date()) => !!(p?.date && p.items?.length && (p.date < keyOf(now) || (p.date === keyOf(now) && now.getHours() >= 18)));
/** What to ask, in order: [{ kind: 'service'|'trip'|'km', id, date }]. The id changes with the date, so "not now" is about this one. */
export function questions(car, now = new Date()) {
  const out = []; if (!car?.model) return out;
  if (planPassed(car.plan, now)) out.push({ kind: 'service', id: `service-${car.plan.date}`, date: car.plan.date });
  if (tripOver(car.trip, now)) out.push({ kind: 'trip', id: `trip-${car.trip.date}`, date: car.trip.date });
  if (!(car.odoLog || []).length) out.push({ kind: 'km', id: 'km', date: '' });
  return out;
}

/** When the whole list is too much for one day: the jobs that can wreck the engine, fail the brakes or strand you go first. */
export const FIRST = ['oil', 'brakes', 'waterPump', 'belt', 'battery'];
export function essentials(items) { const f = FIRST.filter(i => (items || []).includes(i)); return items?.length >= 8 && f.length >= 3 ? f : []; }
/** "Not yet": the plan loses its old date (so it stops being late); with `small` only the first jobs stay and the rest wait in `later`. */
export function notYet(car, { date = '', small = false } = {}) {
  const p = car.plan; if (!p) return car; const { eventId, calendarId, ...rest } = p;
  const first = small ? essentials(p.items) : []; const items = first.length ? CC.ITEM_ORDER.filter(i => first.includes(i)) : p.items;
  return { ...car, plan: { ...rest, date, items, added: (p.added || []).filter(i => items.includes(i)), later: [...new Set([...(first.length ? p.items.filter(i => !first.includes(i)) : []), ...(p.later || [])])] } };
}
/** The trip happened: its legs are driven, and it moves to Past trips with what you said about it. */
export function tripDone(car, { cost = 0, note = '', now = new Date() } = {}) {
  const t = car.trip; if (!t) return car; const today = keyOf(now), end = tripEnd(t) || today;
  const log = +cost > 0 ? [...(t.log || []), { date: end < today ? end : today, kind: 'other', sar: +cost, litres: 0, note: 'The whole trip, roughly', at: now.getTime() }] : t.log || [];
  return { ...car, trip: null, trips: [...(car.trips || []), { ...t, legs: (t.legs || []).map(l => ({ ...l, done: true })), log, ...(note ? { note } : {}), closed: true }].slice(-12) };
}
/** The trip is still on, some other time: the route stays, the dates go. */
export const tripLater = (car) => car.trip ? { ...car, trip: { ...car.trip, date: '', end: '', legs: (car.trip.legs || []).map(l => ({ ...l, day: '', done: false })), daily: {} } } : car;

/** What is odd about a typed odometer reading: null when fine, or { msg, fix: 'replace'|'keep' } — fix says what "yes, it is right" does. */
export function readingIssue(car, km, date) {
  const k = Math.round(+km || 0); if (!(k > 0)) return { msg: 'Type the km on the dash' };
  if (k > 999999) return { msg: 'That is 7 digits. The odometer shows 6 (a small last digit is tenths)' };
  const log = (car.odoLog || []).filter(r => r.date <= date).sort((a, b) => a.date.localeCompare(b.date)), last = log.filter(r => r.date < date).pop();
  if (!last) return null;
  if (k < last.km) return { msg: `Less than the last reading (${last.km.toLocaleString('en')} km)`, fix: 'replace', last };
  const days = Math.max(1, Math.round((fromKey(date) - fromKey(last.date)) / 864e5));
  if (k - last.km > 1500 * days + 1000) return { msg: `${(k - last.km).toLocaleString('en')} km in ${days} day${days === 1 ? '' : 's'}: a digit too many?`, fix: 'keep', last };
  return null;
}
/** The new reading is right and the older, higher ones were typos: they go. */
export function replaceReading(car, km, date) { const k = Math.round(+km || 0); return CC.addReading({ ...car, odoLog: (car.odoLog || []).filter(r => r.km <= k) }, k, date); }
