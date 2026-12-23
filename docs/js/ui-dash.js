// Dash: the car on its stage and the panel (ui-hero.js), then what is due, the papers at a glance, the planned service, the trip and this month's money.
import * as EXU from './ui-extras.js';
import * as CZ from './custom.js';
import { h, toast, keyOf } from './util.js';
import * as L from './car.js';
import * as CC from './carcare.js';
import * as M from './money.js';
import * as PA from './papers.js';
import * as CI from './checkin.js';
import { stage, phase } from './stage.js';
import { checkinCard, citrusCard, asks } from './ui-checkin.js';
import { hero } from './ui-hero.js';
import { ctx, S, dmy, kmT, sar, putCar, currentCar, carChips, stat, tag, careRow, art, ic, pic } from './ui-kit.js';
import { visitSheet, workshopSheet, carSheet, insSheet, planSheet, itemSheet, driverSheet } from './ui-sheets.js';

export function renderDash() {
  const s = S(), now = new Date(), c = currentCar(s);
  if (!c) return welcome();
  if (!c.model) return [carChips(s), legacy(c)];
  const items = CC.plan(c, now), urgent = items.filter(x => x.state === 'late' || x.state === 'soon'), known = items.filter(x => x.state === 'ok'), late = urgent.filter(x => CC.isLate(x) || (x.state === 'soon' && !x.def.light)), blind = items.filter(x => x.state === 'unknown' && ['oil', 'brakes', 'battery'].includes(x.id) && !c.plan?.items?.includes(x.id) && !c.plan?.later?.includes(x.id)), unknown = items.filter(x => x.state === 'unknown');
  const planned = new Set(c.plan?.items || []), renew = PA.openRenewals(s, c, now);
  return [h('h1', { class: 'sr-only' }, 'Dash'), carChips(s), checkinCard(c, now), hero(c, items, now), citrusCard(c),
    h('div', { class: 'dash-grid' },
      h('div', {},
        urgent.length ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', { class: 'title' }, late.length ? `Due now · ${late.length}` : 'When it suits you'), h('button', { class: 'btn sm', onClick: () => planSheet(c) }, ic('calendar', c.plan ? 'Plan' : 'Plan them'))), h('div', { class: 'rows' }, urgent.filter(x => !planned.has(x.id)).slice(0, 4).map(st => careRow(c, st))), urgent.filter(x => !planned.has(x.id)).length > 4 ? h('button', { class: 'btn ghost', style: { width: '100%', marginTop: '6px' }, onClick: () => ctx.go('service', 'due') }, `${urgent.filter(x => !planned.has(x.id)).length - 4} more in Service →`) : null, urgent.some(x => planned.has(x.id)) ? h('div', { class: 'tiny dim', style: { marginTop: '6px' } }, `${urgent.filter(x => planned.has(x.id)).length} more are in your planned service.`) : null)
          : h('div', { class: 'card good' }, h('div', { class: 'small' }, unknown.length === items.length ? h('span', {}, h('b', {}, 'Start the countdowns. '), 'Say when each part was last done (Service), or tap one here.') : ic('spark', `Nothing due. Next: ${known[0] ? `${known[0].def.label} ${CC.dueText(known[0], dmy)}` : '—'}`)),
            unknown.length === items.length ? h('div', { class: 'rows', style: { marginTop: '8px' } }, items.filter(x => ['oil', 'brakes', 'battery', 'tyres', 'atf'].includes(x.id)).map(st => careRow(c, st))) : null),
        blind.length && unknown.length !== items.length ? h('div', { class: 'card' }, h('div', { class: 'title' }, 'Nobody knows when'), h('div', { class: 'small muted', style: { margin: '2px 0 8px' } }, 'The three that matter most have no date yet.'), h('div', { class: 'rows' }, blind.map(st => careRow(c, st)))) : null,
        ...EXU.tabTools('dash', c).filter(Boolean)),
      h('div', {}, c.plan && !asks(c, 'service', now) ? planCard(c, now) : null, CI.tripOver(c.trip, now) ? null : tripTeaser(c, now), CZ.on(s, 'moneyDash') ? moneyCard(c, now) : null, CZ.on(s, 'logbook') ? logbook(c) : null),
      h('div', {},
        paperTiles(c, now),
        renew.length ? h('button', { class: 'card cta warn', onClick: () => ctx.go('papers') }, h('span', { class: 'ic' }, pic(renew[0].icon)), h('span', { class: 'grow' }, h('b', {}, `Renew the ${renew[0].label.replace(/ \(.*\)$/, '').toLowerCase()}`), h('span', { class: 'tiny dim' }, ` · ${renew[0].days < 0 ? `expired ${-renew[0].days} d ago` : `${renew[0].days} d left`} · ${renew[0].done}/${renew[0].total} steps`)), h('span', { class: 'arrow' }, '→')) : null,
        known.length ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', { class: 'title' }, 'Coming up'), h('button', { class: 'btn sm ghost', onClick: () => ctx.go('service') }, 'All parts →')), h('div', { class: 'rows' }, known.slice(0, 4).map(st => careRow(c, st)))) : null,
        c.model === 'camry-2016' && CZ.on(s, 'noises') && !urgent.length && known.length > 8 ? h('button', { class: 'card cta', onClick: () => ctx.go('garage', 'noises') }, h('span', { class: 'ic' }, pic('ear')), h('span', { class: 'grow' }, h('b', {}, 'A new noise?'), h('span', { class: 'tiny dim' }, ' · the guided checks tell you what it probably is')), h('span', { class: 'arrow' }, '→')) : null)),
    EXU.toolsHint('dash'),
  ];
}
function welcome() {
  const scene = h('div', { class: 'stage-pic', 'aria-hidden': 'true' }), p = phase(new Date()); scene.innerHTML = stage({ uid: 'hello' });
  return [h('h1', { class: 'sr-only' }, 'Vehicular'),
    h('div', { class: 'cluster hero hello' }, h('div', { class: `stage ph-${p}` }, scene), h('div', { class: 'hello-b' }, h('div', { class: 'cl-name' }, 'Your car, looked after'), h('div', { class: 'cl-sub', style: { margin: '6px 0 12px', maxWidth: '520px' } }, 'Every part due by km or by date, what each light on the dash means, fair prices, and the Arabic for the workshop.'),
      h('div', { class: 'row wrap' }, h('button', { class: 'btn primary', onClick: () => carSheet(null, CC.fromModel('camry-2016')) }, ic('car', 'Toyota Camry 2016')), h('button', { class: 'btn', onClick: () => carSheet(null, CC.fromModel('generic')) }, 'Another car'), h('button', { class: 'btn', onClick: () => insSheet(null) }, ic('page', 'From my insurance PDF'))))),
    h('div', { class: 'card' }, h('div', { class: 'title' }, 'New phone?'), h('div', { class: 'small muted' }, ctx.signedIn() ? 'You are signed in. If your car is on Drive it appears here after the first sync.' : 'Sign in to Google and your car, its papers, history and photos come back from your Drive.'),
      h('div', { class: 'row wrap', style: { marginTop: '10px' } }, h('button', { class: 'btn primary', onClick: () => ctx.go('more') }, ctx.signedIn() ? 'Open Settings' : 'Sign in'), h('button', { class: 'btn ghost', onClick: () => ctx.migrateNow() }, 'Bring it from Broom'), h('button', { class: 'btn ghost', onClick: () => ctx.checkSetup?.() }, 'Look for a setup file'))),
    h('button', { class: 'card cta', onClick: driverSheet }, h('span', { class: 'ic' }, pic('id')), h('span', { class: 'grow' }, h('b', {}, 'Your licence'), h('span', { class: 'tiny dim' }, ' · reminded two months before it ends')), h('span', { class: 'arrow' }, '→'))];
}
function legacy(c) {
  return h('div', { class: 'card' }, h('div', { class: 'title' }, ic(c.icon, c.name)), h('div', { class: 'small', style: { margin: '8px 0' } }, 'Give it a care plan: oil, tyres, filters, battery and more, each by km or date.'),
    h('div', { class: 'row wrap' }, h('button', { class: 'btn primary', onClick: () => { putCar({ ...c, ...CC.fromModel('camry-2016'), name: c.name, icon: c.icon }); ctx.render(); } }, 'It’s a Camry 2016'), h('button', { class: 'btn', onClick: () => { putCar({ ...c, ...CC.fromModel('generic'), name: c.name, icon: c.icon }); ctx.render(); } }, 'Another car'), h('button', { class: 'btn ghost', onClick: () => carSheet(c) }, 'Edit')));
}

function paperTiles(c, now) {
  const d = L.driverOf(S());
  const tile = (sign, label, key, warn) => { const n = L.daysUntil(key, now); return h('button', { class: `tile ${n === null ? 'none' : n < 0 ? 'late' : n <= warn ? 'soon' : ''}`, onClick: () => ctx.go('papers'), 'aria-label': `${label}: ${n === null ? 'not set' : n < 0 ? 'expired' : `${n} days left`}` }, h('span', { class: 'ti' }, art(sign, { size: 24 })), h('b', {}, n === null ? '—' : n < 0 ? 'exp.' : n > 365 ? `${(n / 365).toFixed(1)}y` : `${n}d`), h('span', {}, label)); };
  return h('div', { class: 'tiles' }, tile('page', 'Istimara', c.istimara, 30), tile('gauge', 'Fahas', c.fahas, 30), tile('shield', 'Insurance', c.insurance, 21), tile('id', 'Licence', d.licence, L.LICENCE_WARN));
}
export function planCard(c, now) {
  const p = c.plan, days = L.daysUntil(p.date, now), added = new Set(p.added || []), shop = S().workshops?.[p.shop];
  return h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('span', { class: 'ic' }, pic('calendar')), h('div', { class: 'grow' }, h('div', { class: 'title', style: { margin: 0 } }, 'Planned service'), h('div', { class: 'tiny dim' }, [p.date ? `${dmy(p.date)}${days != null ? (days < 0 ? ` · ${-days} d ago` : days === 0 ? ' · today' : ` · in ${days} d`) : ''}` : 'no date yet', `${p.items.length} items`, shop ? shop.name : '', p.later?.length ? `${p.later.length} more after it` : '', p.eventId ? 'in your calendar' : ''].filter(Boolean).join(' · '))), h('button', { class: 'btn sm ghost', onClick: () => planSheet(c) }, 'Edit')),
    p.note ? h('div', { class: 'small', style: { margin: '0 0 8px' } }, p.note) : null,
    h('div', { class: 'chips' }, p.items.slice(0, 12).map(id => h('button', { class: 'chip', onClick: () => itemSheet(c, id) }, ic(CC.ITEMS[id].icon, CC.ITEMS[id].label), added.has(id) ? tag('sug', 'suggested') : null)), p.items.length > 12 ? h('span', { class: 'chip static' }, `+${p.items.length - 12}`) : null),
    h('div', { class: 'row wrap', style: { marginTop: '10px' } }, h('button', { class: 'btn primary', onClick: () => workshopSheet(c) }, ic('receipt', 'Show the workshop')), h('button', { class: 'btn', onClick: () => visitSheet(c, p.items) }, '✓ Done — log it'), h('button', { class: 'btn ghost', onClick: () => ctx.quoteSheet(c, null, p.items) }, ic('chat', 'Quote'))));
}
/** The latest things that happened to the car, newest first: services, fill-ups, odometer readings, photos. */
function logbook(c) {
  const s = S(), ev = [];
  for (const v of c.log || []) ev.push({ d: v.date, ic: 'wrench', t: (v.items || []).map(i => CC.ITEMS[i]?.label).filter(Boolean).slice(0, 3).join(', ') || 'Service', sub: [v.cost ? sar(v.cost) : '', s.workshops?.[v.shop]?.name || v.place].filter(Boolean).join(' · ') });
  for (const f of c.fuel || []) ev.push({ d: f.date, ic: 'fuel', t: `${f.litres} L${f.full ? '' : ' (part)'}`, sub: [f.cost ? sar(f.cost) : '', f.km ? kmT(f.km) : ''].filter(Boolean).join(' · ') });
  for (const p of Object.values(s.photos || {}).filter(p => p.car === c.id)) ev.push({ d: p.date, ic: 'camera', t: p.note || p.kind, sub: p.file ? 'on Drive' : 'on this phone' });
  const list = ev.sort((a, b) => b.d.localeCompare(a.d)).slice(0, 6); if (!list.length) return null;
  return h('div', { class: 'card' }, h('div', { class: 'title' }, 'Logbook'), h('div', { class: 'fills' }, list.map(e => h('div', { class: 'fill' }, h('span', { class: 'n' }, dmy(e.d)), h('span', { class: 'small' }, ic(e.ic, e.t), e.sub ? h('span', { class: 'tiny dim' }, ` · ${e.sub}`) : null), h('span')))));
}
function tripTeaser(c, now) {
  const t = c.trip; if (!t || t.closed) return h('button', { class: 'card cta', onClick: () => ctx.go('trip') }, h('span', { class: 'ic' }, pic('road')), h('span', { class: 'grow' }, h('b', {}, 'Road trip?'), h('span', { class: 'tiny dim' }, ' · legs, fuel, what falls due on the way, the checks')), h('span', { class: 'arrow' }, '→'));
  const days = L.daysUntil(t.date, now), due = L.dueByTrip(c, t, now), km = t.km || L.legsTotal(t).km, fu = km ? L.tripFuel(c, km, t.price) : null;
  return h('button', { class: 'card cta trip-hero', onClick: () => ctx.go('trip') }, h('span', { class: 'ic' }, pic('road')), h('span', { class: 'grow' }, h('b', {}, t.name || 'Road trip'), h('span', { class: 'tiny dim', style: { display: 'block' } }, [t.date ? (CI.tripOver(t, now) ? 'over' : days < 0 ? 'on the road' : days === 0 ? 'today' : `in ${days} days`) : '', km ? kmT(km) : '', fu?.sar ? `≈ ${sar(fu.sar)} fuel` : '', due.length && !CI.tripOver(t, now) ? `${due.length} to do first` : ''].filter(Boolean).join(' · '))), h('span', { class: 'arrow' }, '→'));
}
function moneyCard(c, now) {
  const sm = M.summary(c, now), tc = M.trueCost(c, now);
  if (!sm.year && !c.fuel?.length) return null;
  return h('button', { class: 'card cta', onClick: () => ctx.go('fuel'), style: { display: 'block' } }, h('div', { class: 'card-h' }, h('div', { class: 'title' }, 'Money'), h('span', { class: 'arrow' }, '→')),
    h('div', { class: 'stats' }, stat(sm.month.toLocaleString('en'), 'SAR this month', 'acc'), stat(sm.year.toLocaleString('en'), `SAR in ${now.getFullYear()}`), stat(tc.perKm ? tc.perKm.toFixed(2) : '—', 'SAR per km, all in')));
}
