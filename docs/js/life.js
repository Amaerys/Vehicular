// The long plan for one car: what to do at the next service and in which order, the visits after it, the checks that keep it alive between
// visits, and what must never be skipped. Suggestions only: nothing here changes the owner's plan, he taps for that. Pure data + helpers.
import * as CC from './carcare.js';
import { WEAK } from './camry.js';

/** The first visit when nobody knows the history, in the order of what saves the engine and the brakes. [care item, why in one line] */
export const FIRST = [
  ['oil', 'The engine and its timing chain live on clean oil, and nobody knows how old this oil is.'],
  ['waterPump', 'A leaking pump or a tired hose ends in overheating, and overheating ends the engine.'],
  ['coolant', 'One change resets the clock, and the pump, hoses and radiator are seen in the same hour.'],
  ['brakes', 'Measure every pad, inner and outer. On this car the rear calipers are the ones known to stick.'],
  ['brakeFluid', 'It draws in water over the years, and old fluid can boil when the brakes work hard.'],
  ['battery', 'Heat ages it quietly. A two-minute test tells you before it strands you.'],
  ['belt', 'It turns the water pump, the alternator and the AC. A look costs nothing.'],
  ['airFilter', 'Dust that gets past it wears the engine. Five minutes, no tools.'],
];
/** The visits after it: { id, title, when(planDate) , why, items } */
export const NEXT = [
  { id: 'gearbox', title: 'The gearbox visit', months: 1, why: 'First a drive to see how it shifts, then the fluid, with Toyota WS only and no machine.', items: [
    ['atf', 'If it shifts well: drain and refill, look at what comes out, and repeat once or twice after 5,000 to 10,000 km. If it already slips or bangs, have it diagnosed first and leave the fluid.'],
    ['plugs', 'A worn plug can cause a misfire, and a misfire can ruin the catalytic converter.'],
    ['cabinFilter', 'Cleaner air and a stronger AC. It sits behind the glovebox.']] },
  { id: 'ride', title: 'The ride and steering visit', months: 3, before: 4, why: 'On a lift, before the heat. Rubber and joints age by years, not only by km.', items: [
    ['shocks', 'Oil on the body or a second bounce means they are done.'], ['arms', 'Torn bushes and loose joints make it wander and eat the tyres.'], ['bearings', 'A hum that rises with speed is one of them.'],
    ['cvBoots', 'A torn boot is cheap. The shaft behind it is not.'], ['mounts', 'A workshop checks how far the engine moves between D and R. Nobody stands in front of or behind the car meanwhile.'], ['rotors', 'Thickness against the number stamped on the disc.'], ['alignment', 'Last, after anything on the suspension was changed.']] },
  { id: 'summer', title: 'Ready for summer', months: 4, before: 5, why: 'Heat finds every weak part at once.', items: [
    ['ac', 'Both radiator fans must run with the AC on. A leak test before any new gas.'], ['rotate', 'So the four wear the same.'], ['balancing', 'With the rotation.'], ['wipers', 'The sun hardens the rubber.']] },
];
/** What must never be skipped or done. [picture, rule, why] */
export const NEVER = [
  ['thermometer', 'Never drive on when the temperature climbs or its red light is on.', 'Stop when it is safe and switch the engine off. Let it cool, never open the cap hot, and have it towed. A few minutes of driving hot can ruin the engine.'],
  ['oil', 'Never drive with the red oil can lit.', 'Stop and switch off at once. Without oil pressure an engine is finished within minutes.'],
  ['pedal', 'Never drive with a soft or sinking brake pedal.', 'The same goes for a red brake light that stays on after the parking brake is fully released. Have it towed.'],
  ['checkengine', 'Never push on while the engine light flashes.', 'It means a misfire that is overheating the catalytic converter. Ease off, stop when it is safe, and have it seen before you drive further.'],
  ['tyre', 'Never let air out of a hot tyre, and never trust an old one.', 'Set the pressure cold, to the driver’s door sticker. A bulge, a crack or cords showing means change it before the next drive.'],
  ['fuel', 'Never ignore a smell of petrol.', 'Driving: pull over and switch off. Everyone out and well away. Do not start it, no flame, no switches, do not crawl under it. Petrol dripping or a strong smell: call 998 or 911. Have it towed.'],
  ['fluid', 'Never any gearbox fluid but Toyota WS, and no machine flush.', 'There is no dipstick: the level is set warm through its own plug, by someone who knows how.'],
  ['coolant', 'Never mix coolants, and no tap water.', 'Toyota pink, ready mixed. Tap water only in an emergency with a cold engine, then have the coolant changed.'],
  ['calendar', 'Never stretch the oil because the car feels fine.', 'It feels fine until the day it doesn’t. In dust and city traffic: every 5,000 km or 6 months.'],
];
/** The habits between visits. [when, picture, [[what, how]]] */
export const HABITS = [
  ['Every week, three minutes', 'clock', [['Oil on the dipstick', 'Level ground, engine off for more than five minutes. Between the two marks. Write it down when it drops.'], ['Coolant in the bottle', 'Engine cold, never open anything hot. Between the two lines. If it keeps dropping there is a leak.'], ['A walk round the tyres', 'Bulges, cuts, a nail, one lower than the others.'], ['The spot where it was parked', 'Pink is coolant, brown is oil, red is gearbox fluid. Clear water under the AC is normal.']]],
  ['Every two weeks', 'gauge', [['Tyre pressure, cold', 'Parked for three hours. To the driver’s door sticker. The spare too: a small temporary one needs 420 kPa (60 psi), a full size one the same as the others.'], ['A wash', 'Rinse the dust off before you wipe, or it scratches.']]],
  ['After a dust storm', 'wind', [['Look at the air filter', 'Tap it out or change it. Never blow it hard from the dirty side.'], ['Rinse the radiator front gently', 'Dust between the fins makes the engine and the AC run hot. Low pressure, engine cold.']]],
  ['Every start and stop', 'key', [['Drive gently for the first five minutes', 'Cold oil is thick. No high revs until it is warm.'], ['Listen to the first second', 'A short rattle after a night’s rest is known on this engine. One that lasts longer needs a workshop.'], ['Watch the lights go out', 'All of them light up with the key and go out after the start. One that stays on is talking to you.']]],
];

const unknownOrDue = (st) => st && st.state !== 'ok';
/** A better first visit: what to add to the owner's list and why, in the best order; [] when his list already has it all. */
export function better(c, items) {
  const by = Object.fromEntries(items.map(x => [x.id, x])), mine = new Set(c.plan?.items || []);
  const add = FIRST.filter(([id]) => !mine.has(id) && unknownOrDue(by[id])), order = [...FIRST.map(x => x[0]).filter(id => mine.has(id) || add.some(a => a[0] === id)), ...[...mine].filter(id => !FIRST.some(x => x[0] === id))];
  return { add, order };
}
/** His plan with the suggestion in it. Nothing of his is dropped; what moves in leaves the "later" list. */
export function withBetter(c, items) { const b = better(c, items), p = c.plan || { date: '', items: [], added: [], note: '' }; return { ...c, plan: { ...p, items: b.order, added: [...new Set([...(p.added || []), ...b.add.map(x => x[0])])], later: (p.later || []).filter(id => !b.order.includes(id)) } }; }
/** The visits after the next one, with only what is still open: { …visit, month: 'yyyy-mm', open: [[id, why]] }. */
export function visits(c, items, now = new Date()) {
  const by = Object.fromEntries(items.map(x => [x.id, x])), mine = new Set(c.plan?.items || []), p = /^(\d{4})-(\d\d)/.exec(c.plan?.date || ''), y = p ? +p[1] : now.getFullYear(), m = p ? +p[2] - 1 : now.getMonth(), from = new Date(Math.max(+new Date(y, m, 1), +new Date(now.getFullYear(), now.getMonth(), 1)));
  return NEXT.map(v => { const d = new Date(from.getFullYear(), from.getMonth() + v.months, 1); return { ...v, month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, open: v.items.filter(([id]) => !mine.has(id) && unknownOrDue(by[id])) }; }).filter(v => v.open.length);
}
/** The once-over: every weak point of a 2016 car with what was found (c.x.once), worst first. */
export function onceOver(c) {
  const seen = c.x?.once || {}, rank = { fix: 0, watch: 1, '': 2, ok: 3 }, u = { stop: 0, soon: 1, watch: 2 };
  return WEAK.filter(w => w.id !== 'fans').map(w => ({ ...w, found: seen[w.id]?.s || '', at: seen[w.id]?.at || '' })).sort((a, b) => rank[a.found] - rank[b.found] || u[a.urgency] - u[b.urgency]);
}
/** The interval in the app against what Toyota says for dust and city use in the Gulf: { now, better: 5000 } or null. */
export function oilAdvice(c) { const iv = CC.interval(c, 'oil'); return c.care?.oil?.km == null && iv.km > 5000 ? { now: iv.km, km: 5000, months: 6 } : null; }
