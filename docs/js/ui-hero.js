// The top of the Dash: your car in today's place and light, the panel under it, the warning lights, the four things you do most.
// The car rolls in when you open the app (or come back after a while), then everything stands still. "Look inside" turns it into an
// X-ray: every part in the colour of its state; tap one to know it.
import * as CZ from './custom.js';
import * as W from './weather.js';
import { h, keyOf, DAY_SHORT } from './util.js';
import * as L from './car.js';
import * as CC from './carcare.js';
import { stage, sceneOf, sceneName, phase, SCENE_IDS } from './stage.js';
import { INSIDE } from './car-art.js';
import { panel } from './dials.js';
import { asks, saveReading } from './ui-checkin.js';
import { ctx, S, dmy, kmT, plateBadge, colourName, colourOf, telltales, icon, art } from './ui-kit.js';
import { visitSheet, fuelSheet, workshopSheet, accidentSheet, carSheet, itemSheet, planSheet } from './ui-sheets.js';

const mem = { fresh: true, inside: false, part: '', scene: '', left: 0 };
document.addEventListener('visibilitychange', () => { if (document.hidden) mem.left = Date.now(); else if (mem.left && Date.now() - mem.left > 20 * 6e4) { mem.fresh = true; mem.scene = ''; if (ctx?.tab?.() === 'dash' && !document.querySelector('.sheet-bg')) ctx.render(); } });
const DARK = new Set(['sunrise', 'morning', 'noon', 'afternoon']);   // the hours whose sky needs dark letters
const RANK = { late: 3, soon: 2, unknown: 1, ok: 0 };
const calm = (st) => st.state === 'late' && st.def.light ? 'soon' : st.state;

/** What comes next: { late: n } or { days, label, open } (the planned day or the first part whose date is known), or null. */
export function nextUp(c, items, now) {
  const late = items.filter(x => CC.isLate(x)); if (late.length) return { late: late.length, label: late[0].def.label, id: late[0].id };
  const list = items.filter(x => (x.state === 'ok' || x.state === 'soon') && x.days !== null && x.days >= 0).map(x => ({ days: x.days, label: x.def.label, id: x.id }));
  const pd = c.plan?.date ? L.daysUntil(c.plan.date, now) : null; if (pd !== null && pd >= 0) list.push({ days: pd, label: 'Planned service', plan: true, n: c.plan.items?.length || 0 });
  return list.sort((a, b) => a.days - b.days)[0] || null;
}
function dials(c, items, now, odo, a) {
  const hp = CC.health(items), cost = CC.costs(c, now), l100 = cost.l100, nx = nextUp(c, items, now), d = nx?.days;
  const scale = d == null || d <= 30 ? [30, ['0', '5', '10', '15', '20', '25', '30'], 'DAYS'] : d <= 90 ? [90, ['0', '15', '30', '45', '60', '75', '90'], 'DAYS'] : [365, ['0', '2', '4', '6', '8', '10', '12'], 'MONTHS'];
  const left = !nx ? { off: true, labels: scale[1], red: [0, .1], read: '—', unit: 'NEXT' } : nx.late ? { frac: 0, labels: scale[1], red: [0, .1], read: nx.late, unit: 'OVERDUE', tone: 'bad' } : { frac: d / scale[0], labels: scale[1], red: [0, .1], read: scale[2] === 'MONTHS' ? (d / 30.4).toFixed(0) : d, unit: scale[2], tone: d <= 3 ? 'mid' : '' };
  const main = hp.pct === null ? { frac: hp.tracked / Math.max(1, hp.total), labels: ['0', '20', '40', '60', '80', '100'], read: `${hp.tracked}/${hp.total}`, unit: 'PARTS KNOWN' } : { frac: hp.pct / 100, labels: ['0', '20', '40', '60', '80', '100'], red: [0, .4], read: hp.pct, unit: 'HEALTH', tone: hp.pct >= 85 ? 'good' : hp.pct >= 60 ? 'mid' : 'bad' };
  const right = { off: !l100, frac: l100 ? (l100 - 5) / 10 : 0, labels: ['5', '7', '9', '11', '13', '15'], red: [.6, 1], read: l100 || '—', unit: 'L / 100 KM', tone: !l100 ? '' : l100 <= 8.5 ? 'good' : l100 <= 10.5 ? 'mid' : 'bad' };
  const say = { left: !nx ? 'Next service: nothing known yet' : nx.late ? `${nx.late} overdue, first ${nx.label}` : `Next: ${nx.label} in ${nx.days} days`, main: hp.pct === null ? `${hp.tracked} of ${hp.total} parts have a date; the health score starts at a third` : `Car health ${hp.pct}: ${hp.tracked - hp.late - hp.soon} on time, ${hp.soon} soon, ${hp.late} overdue`, right: l100 ? `Fuel use ${l100} litres per 100 km` : 'Fuel use: two full tanks give it', km: odo.km ? `Odometer ${odo.guessed ? 'about ' : ''}${kmT(odo.km)}. Change it` : 'No odometer reading yet. Type it' };
  const box = h('div', { class: 'bin' }), svg = h('div', { class: 'bin-svg' }); svg.innerHTML = panel({ left, main, right, display: { gear: 'P', temp: a.t, km: odo.km, guessed: odo.guessed, note: `${DAY_SHORT[now.getDay()]} ${now.getDate()}`.toUpperCase() } });
  box.append(svg, h('button', { class: 'bin-b l', 'aria-label': say.left, title: say.left, onClick: () => !nx ? ctx.go('service') : nx.plan ? planSheet(c) : itemSheet(c, nx.id) }), h('button', { class: 'bin-b r', 'aria-label': say.right, title: say.right, onClick: () => ctx.go('fuel') }), h('button', { class: 'bin-b m', 'aria-label': say.main, title: say.main, onClick: () => ctx.go('service') }), h('button', { class: 'bin-b k', 'aria-label': say.km, title: say.km, onClick: () => kmSheet(c) }));
  return { box, nx };
}
/** Type the kilometres: a big field, the last reading, a photo for later. */
export function kmSheet(c) {
  const now = new Date(), odo = CC.odoNow(c, now), kpd = CC.kmPerDay(c);
  const inp = h('input', { type: 'text', inputmode: 'numeric', maxlength: 9, class: 'ck-km', placeholder: odo.km ? String(Math.round(odo.km)) : '312 000', 'aria-label': `Odometer for ${c.name}` });
  const day = h('input', { type: 'date', value: keyOf(now), max: keyOf(now), 'aria-label': 'Read on' });
  const save = () => { const before = S(); saveReading(c, inp.value, day.value || keyOf(now)); if (S() !== before) close(); }; inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
  const { close } = ctx.sheet([h('h2', {}, 'Kilometres on the dash'), h('div', { class: 'small muted' }, odo.km ? `Last typed: ${kmT(odo.last || odo.km)}${odo.at ? ` on ${dmy(odo.at)}` : ''}.${kpd ? ` You drive about ${Math.round(kpd)} km a day.` : ' A second reading a week later gives your km a day.'}` : 'One number, and every part counts down by km too.'),
    h('div', { class: 'ck-row km', style: { marginTop: '12px' } }, inp, h('button', { class: 'btn primary ck-btn', onClick: save }, 'Save')), h('div', { class: 'field', style: { marginTop: '10px' } }, h('label', {}, 'Read on'), day),
    h('button', { class: 'btn', style: { width: '100%', marginTop: '10px' }, onClick: async () => { if (await ctx.takePhoto({ kind: 'odometer', car: c.id, note: 'Odometer' })) { close(); ctx.render(); } } }, art('camera'), 'Photo of the dash')]);
  setTimeout(() => inp.focus(), 60);
}

export function hero(c, items, now) {
  const odo = CC.odoNow(c, now), m = CC.MODELS[c.model], z = CZ.custom(S()), by = Object.fromEntries(items.map(x => [x.id, x])), wash = by.wash, a = z.look.air ? W.air(now) : { t: null, sky: 'clear', real: false, max: null, min: null };
  if (z.look.air) W.refresh(now).then(got => { if (got && ctx.tab?.() === 'dash' && !document.querySelector('.sheet-bg')) ctx.render(); });
  const papers = L.carAlerts(S(), now).filter(x => (x.car.id === c.id || x.driver) && !x.care), pstate = papers.some(x => x.days < 0) ? 'late' : papers.length ? 'soon' : 'ok';
  const onRoad = c.trip && !c.trip.closed && c.trip.date && Math.abs(L.daysUntil(c.trip.date, now)) <= 1, fresh = mem.fresh; mem.fresh = false;
  const scene = () => mem.scene || sceneOf(now, { trip: onRoad }), p = phase(now);
  const partState = (id, ids) => ids.map(i => by[i]).filter(Boolean).map(calm).sort((x, y) => RANK[y] - RANK[x])[0] || 'ok';
  const pic = h('div', { class: 'stage-pic' }), foot = h('div', { class: 'stage-foot' }), label = h('div', { class: 'xlabel' });
  const paint = colourOf(c.colour)?.[1] || (c.model === 'camry-2016' ? '#8ec5f2' : '#c7cbd1'), dust = !wash ? 0 : wash.state === 'unknown' ? 0 : Math.max(0, Math.min(1, (wash.used - .45) / .6));
  const draw = (cls = '') => {
    pic.innerHTML = stage({ now, scene: scene(), base: paint, dust, sky: a.sky, inside: mem.inside ? partState : null, uid: 'dash' }); pic.className = `stage-pic ${cls}`; view = [0, 0, 400, 264];
    const parts = INSIDE.filter(([, ids]) => ids.some(i => by[i])); if (mem.inside && !parts.some(x => x[0] === mem.part)) mem.part = [...parts].sort((x, y) => RANK[partState(y[0], y[1])] - RANK[partState(x[0], x[1])])[0]?.[0] || '';
    box.classList.toggle('inside', mem.inside); foot.replaceChildren(...(mem.inside ? [h('button', { class: 'st-b', 'aria-label': 'Close the look inside', onClick: () => { mem.inside = false; draw('swap'); } }, 'Close it up')] : [h('button', { class: 'st-b place', 'aria-label': `${sceneName(scene())}. Another place`, title: 'Another place', onClick: () => next(1) }, art('pin'), sceneName(scene())), h('button', { class: 'st-b look', onClick: () => { mem.inside = true; draw('swap'); } }, art('search'), 'Look inside')]));
    if (mem.inside) pick(mem.part, parts); label.hidden = !mem.inside; tipBox.hidden = mem.inside || !tipBox.dataset.has;
  };
  // the X-ray's camera: it glides to the part you picked
  let view = [0, 0, 400, 264], ride = 0; const still = () => !z.look.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const camera = ([px, py]) => {
    const svg = pic.firstElementChild; if (!svg) return; const w = 236, hg = w * .66, to = [Math.max(6, Math.min(394 - w, 20 + px * .9 - w / 2)), Math.max(40, Math.min(250 - hg, 95 + py * .9 - hg * .6)), w, hg], from = view; cancelAnimationFrame(ride);
    const put = (v) => { view = v; svg.setAttribute('viewBox', v.map(n => n.toFixed(1)).join(' ')); }; if (still() || typeof requestAnimationFrame !== 'function') return put(to);
    let t0 = 0; const step = (t) => { t0 ||= t; const k = Math.min(1, (t - t0) / 620), e = 1 - (1 - k) ** 3; put(from.map((n, i) => n + (to[i] - n) * e)); if (k < 1) ride = requestAnimationFrame(step); }; ride = requestAnimationFrame(step);
  };
  const next = (d) => { mem.scene = SCENE_IDS[(SCENE_IDS.indexOf(scene()) + d + SCENE_IDS.length) % SCENE_IDS.length]; draw('swap'); };
  const pick = (id, parts = INSIDE.filter(([, ids]) => ids.some(i => by[i]))) => {
    const i = Math.max(0, parts.findIndex(x => x[0] === id)), part = parts[i]; if (!part) return; mem.part = part[0];
    for (const g of pic.querySelectorAll('.xp')) g.classList.toggle('sel', g.dataset.part === part[0]);
    camera(part[3]);
    const sts = part[1].map(x => by[x]).filter(Boolean).sort((x, y) => RANK[calm(y)] - RANK[calm(x)]), go = (d) => pick(parts[(i + d + parts.length) % parts.length][0], parts);
    label.replaceChildren(h('button', { class: 'xl-n', 'aria-label': 'Part before', onClick: () => go(-1) }, '‹'), h('div', { class: 'xl-m', 'aria-live': 'polite' }, h('b', {}, part[2]), h('div', { class: 'xl-i' }, sts.slice(0, 4).map(st => h('button', { class: `xl-c ${calm(st)}`, onClick: () => itemSheet(c, st.id) }, h('i'), h('span', {}, st.def.label), h('small', {}, st.state === 'unknown' ? 'no date yet' : CC.dueText(st, dmy)))))), h('button', { class: 'xl-n', 'aria-label': 'Next part', onClick: () => go(1) }, '›'));
  };
  // tap the car to look inside; in the X-ray the nearest part answers; a swipe brings another place
  let x0 = null; pic.addEventListener('pointerdown', (e) => { x0 = [e.clientX, e.clientY]; }); pic.addEventListener('pointerup', (e) => {
    if (!x0) return; const dx = e.clientX - x0[0], dy = e.clientY - x0[1]; x0 = null; if (Math.abs(dx) > 44 && Math.abs(dx) > 1.6 * Math.abs(dy)) { if (!mem.inside) next(dx < 0 ? 1 : -1); return; } if (Math.hypot(dx, dy) > 10) return;
    const svg = pic.firstElementChild, ct = svg?.getScreenCTM?.(); if (!ct) return; const X = ((e.clientX - ct.e) / ct.a - 20) / .9, Y = ((e.clientY - ct.f) / ct.d - 95) / .9;
    if (!mem.inside) { if (X > 25 && X < 380 && Y > 15 && Y < 140) { mem.inside = true; draw('swap'); } return; }
    const near = INSIDE.filter(([, ids]) => ids.some(i => by[i])).map(q => [q[0], Math.hypot(q[3][0] - X, q[3][1] - Y)]).sort((q, w) => q[1] - w[1])[0]; if (near && near[1] < 60) pick(near[0]);
  });
  pic.style.touchAction = 'pan-y';
  const { box: bin, nx } = dials(c, items, now, odo, a), lights = telltales(c, items, pstate), t = W.tip(a, now, { unwashed: dust > .3 });
  const tipBox = h('div', { class: 'cl-tip' }, t ? [art(t.key), h('span', {}, t.text)] : null); if (t) tipBox.dataset.has = '1';
  const tt = (x) => h('button', { class: `tt ${x.state}`, title: x.papers ? 'Papers' : x.worst ? `${x.label}: ${CC.dueText(x.worst, dmy)}` : x.label, 'aria-label': `${x.label}: ${x.state === 'late' ? 'overdue' : x.state === 'soon' ? 'due soon' : x.state === 'ok' ? 'on time' : 'not tracked'}`, onClick: () => x.papers ? ctx.go('papers') : x.worst ? itemSheet(c, x.worst.id) : ctx.go('service') }, icon(x.id), h('span', {}, x.label), x.count > 1 ? h('sup', {}, x.count) : null);
  const act = (key, text, run, cls = '') => h('button', { class: `cl-act ${cls}`, onClick: run }, art(key, { size: 30 }), text);
  const sub = [c.year || '', c.model === 'camry-2016' ? '2.5 L' : '', c.plate ? '' : colourName(c.colour), m?.name && !c.year ? m.name : ''].filter(Boolean).join(' · ');
  const box = h('div', { class: `cluster hero ${fresh ? 'arrive' : ''}` },
    h('div', { class: `stage ph-${p} ${DARK.has(p) && !['dust', 'rain', 'storm'].includes(a.sky) ? 'day' : 'night'}` }, pic, h('div', { class: 'stage-top' }, h('div', { class: 'grow' }, h('div', { class: 'cl-name' }, c.name), h('div', { class: 'cl-sub' }, sub)), c.plate ? plateBadge(c) : null, h('button', { class: 'st-b dots', 'aria-label': `Edit ${c.name}`, onClick: () => carSheet(c) }, '⋯')), foot),
    h('div', { class: 'cl-low' }, label, tipBox, bin,
      h('div', { class: 'cl-next' }, nx ? (nx.late ? h('span', { class: 'late' }, `${nx.label} is overdue${nx.late > 1 ? `, and ${nx.late - 1} more` : ''}`) : `Next: ${nx.label.toLowerCase()}, ${nx.days === 0 ? 'today' : nx.days === 1 ? 'tomorrow' : dmy(keyOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() + nx.days)))}`) : odo.km ? 'Say when a part was last done and its countdown starts' : 'Tap the display and type your kilometres')),
    h('div', { class: 'cl-side2' }, h('div', { class: 'telltales', role: 'group', 'aria-label': 'Warning lights' }, lights.map(tt)),
      h('div', { class: 'cl-acts' }, act('wrench', 'Log service', () => visitSheet(c)), act('fuel', 'Fuel', () => fuelSheet(c)), act('receipt', 'Workshop list', () => workshopSheet(c)), act('police', 'Accident', () => accidentSheet(c), 'sos'))));
  draw(); return box;
}
