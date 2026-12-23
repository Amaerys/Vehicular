// The card at the top of the Dash after a while away: one question at a time (the service day, the trip, the odometer), each
// answered in a tap or two, "Not now" until tomorrow. Nothing here is red, and every answer has Undo.
import { h, toast, keyOf, fromKey, addDays, DAY_SHORT } from './util.js';
import * as L from './car.js';
import * as CC from './carcare.js';
import * as CI from './checkin.js';
import * as PH from './photos.js';
import * as IN from './citrus-in.js';
import { ctx, S, field, dmy, kmT, putCar, undoToast, ic, pic } from './ui-kit.js';

const SKIP = 'autolime.ask.skip', SEEN = 'autolime.opened';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const skipped = (id, now) => read(SKIP)?.[id] === keyOf(now);
const skip = (id) => { write(SKIP, { ...(read(SKIP) || {}), [id]: keyOf(new Date()) }); ctx.render(); };
// how long since the app was last open on this device (worked out once per start, before today overwrites it)
let away = null;
function awayDays(now) { if (away === null) { const at = read(SEEN), t = Date.parse(at || '') || 0; away = t ? Math.floor((now - t) / 864e5) : 0; write(SEEN, now.toISOString()); } return away; }

const ask = (c, now) => CI.questions(c, now).filter(q => !skipped(q.id, now));
/** Is this still to be asked on top? (The cluster then leaves its own odometer box out.) */
export const asks = (c, kind, now = new Date()) => ask(c, now).some(q => q.kind === kind);

/** The card, or null. `only`: just this kind (the Trip tab shows the trip's question). */
export function checkinCard(c, now = new Date(), only = '') {
  const gone = awayDays(now), list = only ? CI.questions(c, now).filter(q => q.kind === only) : ask(c, now); if (!list.length) return null;
  const q = list[0], head = [gone >= 21 ? 'Welcome back' : '', !only && list.length > 1 ? `1 of ${list.length}` : ''].filter(Boolean).join(' · ');
  const body = q.kind === 'service' ? askService(c, now) : q.kind === 'trip' ? askTrip(c) : askKm(c, now);
  return h('div', { class: `card checkin ${q.kind}` }, h('div', { class: 'ck-top' }, h('span', { class: 'ck-kick' }, head || (q.kind === 'km' ? 'Start here' : 'Quick question')), only ? null : h('button', { class: 'btn sm ghost', onClick: () => skip(q.id) }, 'Not now')), ...body);
}
const big = (label, cls, onClick) => h('button', { class: `btn ck-btn ${cls}`, onClick }, label);

function askService(c, now) {
  const p = c.plan, n = p.items.length;
  return [h('div', { class: 'ck-q' }, 'Did the service day happen?'), h('div', { class: 'small muted' }, `${dmy(p.date)} · ${n === 1 ? CC.ITEMS[p.items[0]].label : `${n} jobs on the list`}`),
    h('div', { class: 'ck-row' }, big('Yes', 'primary', () => doneSheet(c)), big('Not yet', '', () => notYetSheet(c, now)), big('Drop it', 'ghost', () => { const before = S(); putCar({ ...c, plan: null }); ctx.render(); undoToast('Plan dropped', before); }))];
}
function askTrip(c) {
  const t = c.trip, km = t.km || L.legsTotal(t).km;
  return [h('div', { class: 'ck-q' }, 'How was the trip?'), h('div', { class: 'small muted' }, [t.name || 'Road trip', `${dmy(t.date).slice(0, 5)} to ${dmy(CI.tripEnd(t)).slice(0, 5)}`, km ? kmT(km) : ''].filter(Boolean).join(' · ')),
    h('div', { class: 'ck-row' }, big('We went', 'primary', () => tripSheet(c)), big('Another time', '', () => { const before = S(); putCar(CI.tripLater(c)); ctx.render(); undoToast('Kept, with no date', before); }), big('Didn’t go', 'ghost', () => { const before = S(); putCar({ ...c, trip: null }); ctx.render(); undoToast('Trip cleared', before); }))];
}
/** The newest dash photo that has no reading yet. */
const dashPhoto = (c) => { const p = PH.photoList(S(), { car: c.id, kind: 'odometer' })[0], last = (c.odoLog || []).slice(-1)[0]; return p && (!last || p.date > last.date) ? p : null; };
function askKm(c, now) {
  const p = dashPhoto(c), date = p?.date || keyOf(now);
  const inp = h('input', { type: 'text', inputmode: 'numeric', maxlength: 9, class: 'ck-km', placeholder: '312 000', 'aria-label': 'Odometer (km)', 'data-nofocus': '' });
  const save = () => saveReading(c, inp.value, date); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
  const pic = p ? h('img', { class: 'ck-pic', alt: 'Your photo of the dash' }) : null; if (p) ctx.photoUrl(p).then(u => { if (u) pic.src = u; else pic.remove(); }).catch(() => pic.remove());
  return [h('div', { class: 'ck-q' }, 'What does the odometer say?'), h('div', { class: 'small muted' }, p ? `From your photo of ${dmy(p.date)}: type the number you see.` : 'One number, and every part counts down by km. In the car later? Take a photo and type it at home.'), pic,
    h('div', { class: 'ck-row km' }, inp, h('button', { class: 'btn primary ck-btn', onClick: save }, 'Save')),
    p ? null : h('button', { class: 'btn', style: { width: '100%', marginTop: '8px' }, onClick: async () => { if (await ctx.takePhoto({ kind: 'odometer', car: c.id, note: 'Odometer' })) ctx.render(); } }, ic('camera', 'Photo of the dash'))];
}
/** One item typed in Citrus, filled in, for him to look at and save. */
export function citrusSheet(c, it) {
  const d = it.data, num = (v, label, ph) => h('input', { type: 'number', min: 0, step: 'any', inputmode: 'decimal', value: v || '', placeholder: ph || '', 'aria-label': label });
  const date = h('input', { type: 'date', value: it.date, max: keyOf(new Date()) }), km = num(d.km, 'Odometer (km)', 'km'), sar = num(d.sar, 'Paid (SAR)', 'SAR'), litres = num(d.litres, 'Litres', d.sar ? `≈ ${Math.round(d.sar / IN.litrePrice(c))}` : 'litres'), title = h('input', { maxlength: 80, value: d.title || '', 'aria-label': 'What was done' }), place = h('input', { maxlength: 60, value: d.place || '', placeholder: 'workshop', 'aria-label': 'Where' }), err = h('div', { class: 'err', role: 'alert' }, IN.ledger(c)[it.id]?.why || '');
  const save = () => {
    const item = IN.clean({ id: it.id, to: IN.APP, type: it.type, date: date.value, data: { ...d, km: +km.value, sar: +sar.value, litres: +litres.value, title: title.value, place: place.value } }); if (!item) { err.textContent = it.type === 'odo' ? 'Type the km on the dash' : it.type === 'fuel' ? 'Type the money or the litres' : 'What was done?'; return; }
    const before = S(), r = IN.take(c, item, { sure: true }); if (r.s !== 'done') { err.textContent = r.say || 'Already saved'; return; }
    putCar(r.car); close(); ctx.render(); ctx.publishSoon?.(); toast(`Saved: ${r.say}`, 'ok', { action: { label: 'Undo', run: () => { const was = before.cars[c.id]; putCar(IN.refuse(was, it.id, 'Undone in Vehicular')); ctx.render(); toast('Undone'); } } });
  };
  const { close } = ctx.sheet([h('h2', {}, ic(it.type === 'fuel' ? 'fuel' : it.type === 'service' ? 'wrench' : 'gauge', 'From Citrus')), it.type === 'service' ? field('What was done', title) : null,
    it.type === 'odo' ? null : h('div', { class: 'grid2' }, field('Paid (SAR)', sar), it.type === 'fuel' ? field('Litres', litres) : field('Where', place)), h('div', { class: 'grid2' }, field('Odometer (km)', km), field('Date', date)), err,
    h('div', { class: 'row wrap sh-foot' }, h('button', { class: 'btn primary grow', onClick: save }, 'Save'), h('button', { class: 'btn ghost', onClick: () => { putCar(IN.refuse(c, it.id)); close(); ctx.render(); } }, 'Not needed'))]);
}
/** What came from Citrus and did not fit by itself: a line each, one tap to look. */
export function citrusCard(c) {
  const list = IN.asking(c); if (!list.length) return null;
  return h('div', { class: 'card' }, h('div', { class: 'title' }, 'From Citrus'), h('div', { class: 'rows' }, list.map(x => h('button', { class: 'item', onClick: () => citrusSheet(c, x.item) }, h('span', { class: 'im' }, h('span', { class: 'in' }, x.item.data.title || (x.item.type === 'fuel' ? 'Fuel' : `${x.item.data.km.toLocaleString('en')} km`)), h('span', { class: 'id' }, x.why)), h('span', { class: 'arrow' }, '→')))));
}
/** Save a typed reading; when it looks wrong, say so and offer the way out (a typo last time must not block today's). */
export function saveReading(c, value, date = keyOf(new Date())) {
  const v = String(value || '').replace(/[٠-٩]/g, (x) => String(x.charCodeAt(0) - 0x660)).replace(/[^\d]/g, ''), bad = CI.readingIssue(c, v, date), before = S();
  const put = (nc) => { if (!nc) return toast('That reading could not be saved', 'err'); putCar(nc); ctx.render(); undoToast(`${kmT(+v)} saved`, before); };
  if (!bad) return put(CC.addReading(c, v, date));
  toast(bad.msg, 'err', bad.fix ? { action: { label: bad.fix === 'replace' ? 'This one is right' : 'It is right', run: () => put(bad.fix === 'replace' ? CI.replaceReading(c, v, date) : CC.addReading(c, v, date)) }, ms: 9000 } : {});
}

/** "Yes": everything on the list is ticked; untick what wasn't done. Km and price are optional. */
function doneSheet(c) {
  const p = c.plan, pick = new Set(p.items), chips = h('div', { class: 'chips' }), today = keyOf(new Date());
  const d = h('input', { type: 'date', value: p.date, max: today }), k = h('input', { type: 'number', min: 0, inputmode: 'numeric', placeholder: 'if you know it' }), sar = h('input', { type: 'number', min: 0, step: 'any', inputmode: 'decimal', placeholder: 'optional' });
  const go = h('button', { class: 'btn primary grow' });
  const paint = () => { chips.replaceChildren(...p.items.map(id => h('button', { class: `chip ${pick.has(id) ? 'sel' : ''}`, 'aria-pressed': String(pick.has(id)), onClick: () => { pick.has(id) ? pick.delete(id) : pick.add(id); paint(); } }, `${pick.has(id) ? '✓ ' : ''}${CC.ITEMS[id].label.replace(/ \(check\)$/, '')}`))); go.textContent = pick.size === p.items.length ? 'All of it was done' : `Save ${pick.size} done`; go.disabled = !pick.size; };
  const none = h('button', { class: 'btn sm ghost', onClick: () => { pick.size ? pick.clear() : p.items.forEach(i => pick.add(i)); paint(); } }, 'Tick / untick all'); paint();
  go.addEventListener('click', () => {
    const before = S(), items = [...pick], left = p.items.filter(i => !pick.has(i));
    let nc = L.afterVisit(CC.logVisit(c, { date: d.value || p.date, km: k.value, items, cost: sar.value, shop: p.shop || '', place: S().workshops?.[p.shop]?.name || '' }), items);
    if (left.length && nc.plan) nc = CI.notYet(nc);
    putCar(nc); box.close(); ctx.render(); ctx.cheer?.(); undoToast(left.length ? `${items.length} logged, ${left.length} still to do` : 'Logged. The countdowns start from that day', before);
  });
  const box = ctx.sheet([h('h2', {}, 'What was done?'), h('div', { class: 'row small muted' }, h('span', { class: 'grow' }, 'Untick anything the workshop didn’t do.'), none), chips,
    h('div', { style: { marginTop: '12px' } }, field('Date', d)), h('div', { class: 'grid2' }, field('Km that day', k), field('Paid (SAR)', sar)), h('div', { class: 'row wrap sh-foot' }, go, h('button', { class: 'btn ghost', onClick: () => box.close() }, 'Cancel'))]);
}
/** "Not yet": a smaller first visit, and a real day off to do it on. */
function notYetSheet(c, now) {
  const p = c.plan, first = CI.essentials(p.items), off = ctx.daysOff ? ctx.daysOff(addDays(now, 1), addDays(now, 35)).slice(0, 6) : [], end = ctx.rotaEnd?.();
  let small = first.length > 0, day = '';
  const wrap = h('div'), go = h('button', { class: 'btn primary grow' });
  const opt = (on, title, sub, set) => h('button', { class: `item ck-opt ${on ? 'on' : ''}`, 'aria-pressed': String(on), onClick: () => { set(); paint(); } }, h('span', { class: 'ii' }, pic(on ? '●' : '○')), h('span', { class: 'im' }, h('span', { class: 'in' }, title), h('span', { class: 'id' }, sub)));
  const paint = () => {
    wrap.replaceChildren(...[
      first.length ? h('div', { class: 'rows' }, opt(small, `Start with ${first.length} jobs`, `${first.map(i => CC.ITEMS[i].label.replace(/ \(check\)$/, '')).join(', ')}. These save the engine, the brakes and a tow. The other ${p.items.length - first.length} wait for a second visit.`, () => { small = true; }), opt(!small, `All ${p.items.length} together`, 'Leave the car for a day or two; ask for the price first.', () => { small = false; })) : null,
      h('div', { class: 'small', style: { margin: '14px 0 6px', fontWeight: 700 } }, off.length ? 'On a day off?' : 'Which day?'),
      off.length ? h('div', { class: 'chips' }, off.map(k => h('button', { class: `chip ${day === k ? 'sel' : ''}`, 'aria-pressed': String(day === k), onClick: () => { day = day === k ? '' : k; paint(); } }, `${DAY_SHORT[fromKey(k).getDay()]} ${dmy(k).slice(0, 5)}`))) : null,
      h('div', { class: 'tiny dim', style: { marginTop: '6px' } }, [off.some(k => fromKey(k).getDay() === 5) ? 'On Fridays most workshops open only in the afternoon.' : '', end ? `The rota is loaded until ${dmy(keyOf(end))}.` : 'Opus’s rota is not loaded here.', 'No day yet is fine too.'].filter(Boolean).join(' ')),
      field('Another day', h('input', { type: 'date', value: day && !off.includes(day) ? day : '', min: keyOf(now), onChange: (e) => { day = e.target.value; paint(); } })),
    ].filter(Boolean));
    go.textContent = day ? `Plan it for ${DAY_SHORT[fromKey(day).getDay()]} ${dmy(day).slice(0, 5)}` : 'Keep it, no day yet';
  }; paint();
  go.addEventListener('click', () => { const before = S(), nc = CI.notYet(c, { date: day, small }); putCar(nc); box.close(); ctx.render(); undoToast(day ? `Service on ${dmy(day)}` : 'Kept, with no date', before); if (day && ctx.signedIn()) ctx.calendarForPlan(c.id, nc.plan, null).catch(e => toast(`Calendar: ${e.message}`, 'err')); });
  const box = ctx.sheet([h('h2', {}, first.length ? `${p.items.length} jobs is a lot for one day` : 'When suits you?'), wrap, h('div', { class: 'row wrap sh-foot' }, go, h('button', { class: 'btn ghost', onClick: () => box.close() }, 'Cancel'))]);
}
/** "We went": saved at once if you like; the cost, the odometer and anything the car did are optional. */
function tripSheet(c) {
  const cost = h('input', { type: 'number', min: 0, step: 'any', inputmode: 'decimal', placeholder: 'roughly' }), km = h('input', { type: 'text', inputmode: 'numeric', maxlength: 9, placeholder: 'on the dash' }), note = h('input', { maxlength: 140, placeholder: 'e.g. Madinah was the best part' });
  const save = (odd) => { const before = S(), t = keyOf(new Date()), v = km.value.replace(/[^\d]/g, ''), bad = v ? CI.readingIssue(c, v, t) : null; if (bad) return toast(bad.msg, 'err');
    let nc = CI.tripDone(c, { cost: cost.value, note: note.value }); if (v) nc = CC.addReading(nc, v, t) || nc;
    putCar(nc); box.close(); if (odd) ctx.go('garage', 'noises'); else { ctx.render(); ctx.cheer?.(); } undoToast('Kept in Past trips', before); };
  const box = ctx.sheet([h('h2', {}, 'Welcome home'), h('div', { class: 'small muted', style: { marginBottom: '8px' } }, 'All of this is optional.'), h('div', { class: 'grid2' }, field('What it cost (SAR)', cost), field('Km now', km)), field('One line to remember it', note),
    h('div', { class: 'small', style: { margin: '6px 0' } }, 'Did the car do anything odd on the way: a noise, a light, a smell?'),
    h('div', { class: 'row wrap sh-foot' }, h('button', { class: 'btn primary grow', onClick: () => save(false) }, 'No, all good. Save'), h('button', { class: 'btn', onClick: () => save(true) }, 'Yes, look it up'))]);
}
