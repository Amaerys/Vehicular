// What the app knows about this car, on screen: the long plan (Service › For life), the Camry's figures, weak points and disputes
// (Garage › Your Camry), and the counter (Garage › At the counter: what to say in Arabic, fair prices, the tricks). Text only when you ask
// for it: everything folds.
import { h, keyOf } from './util.js';
import * as CC from './carcare.js';
import * as K from './camry.js';
import * as SA from './saudi.js';
import * as LF from './life.js';
import { ctx, S, dmy, putCar, undoToast, art, ic, pic, copyBtn } from './ui-kit.js';
import { planSheet, workshopSheet, itemSheet } from './ui-sheets.js';

const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const from = (SRC, ids, label = 'Where from') => ids?.length ? h('details', { class: 'src' }, h('summary', {}, label), h('ul', {}, ids.map(i => h('li', {}, h('a', { href: SRC[i][1], target: '_blank', rel: 'noopener' }, SRC[i][0]))))) : h('div', { class: 'src tiny dim' }, 'Common workshop practice, not from a page of Toyota.');
/** A row that folds open. */
export const fold = (key, title, sub, right, ...body) => h('details', { class: 'item fold' }, h('summary', {}, key ? h('span', { class: 'ii' }, pic(key)) : null, h('span', { class: 'im' }, h('span', { class: 'in' }, title), sub ? h('span', { class: 'id' }, sub) : null), right || null), h('div', { class: 'fold-b' }, ...body));
const card = (title, ...kids) => h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', { class: 'title' }, title)), ...kids);
const URG = { stop: ['stop', 'Stop if you see it'], soon: ['soon', 'Soon'], watch: ['watch', 'Watch it'] };
export const urg = (u) => h('span', { class: `lvl ${URG[u][0]}` }, URG[u][1]);
const partName = (id) => CC.ITEMS[id]?.label || id;
const job = (c, id, why) => h('button', { class: 'job', onClick: () => itemSheet(c, id) }, h('span', { class: 'ii' }, pic(CC.ITEMS[id].icon)), h('span', {}, h('b', {}, partName(id)), h('small', {}, why)));

// ───────────────────────── Service › For life
export function lifeView(c, items, now) {
  const p = c.plan, b = LF.better(c, items), vs = LF.visits(c, items, now), oil = LF.oilAdvice(c), first = Object.fromEntries(LF.FIRST), done = items.filter(x => x.state !== 'unknown').length, km = CC.odoNow(c, now).km;
  const once = LF.onceOver(c), bad = once.filter(w => w.found === 'fix' || w.found === 'watch'), seen = once.filter(w => w.found).length;
  const apply = () => { const before = S(); putCar(LF.withBetter(c, items)); ctx.render(); undoToast('Your plan has the new order', before); };
  return [h('div', { class: 'life' },
    h('div', { class: 'card life-now' }, h('div', { class: 'title' }, p?.date ? `Next: ${dmy(p.date)}` : 'The next visit'), h('div', { class: 'small muted', style: { marginBottom: '8px' } }, 'In the order that protects the engine and the brakes first.'),
      h('div', { class: 'jobs' }, (p?.items || []).length ? b.order.filter(id => p.items.includes(id)).map(id => job(c, id, first[id] || CC.ITEMS[id].why)) : LF.FIRST.map(([id, why]) => job(c, id, why))),
      b.add.length && p?.items?.length ? h('div', { class: 'note suggest' }, h('b', {}, `I would add ${b.add.length === 1 ? 'one job' : `${b.add.length} jobs`}`), h('div', { class: 'jobs' }, b.add.map(([id, why]) => job(c, id, why))), h('div', { class: 'row wrap', style: { marginTop: '10px' } }, h('button', { class: 'btn primary', onClick: apply }, 'Use this order'), h('span', { class: 'tiny dim grow' }, 'Your list stays as it is until you tap. Undo is there.'))) : null,
      h('div', { class: 'row wrap', style: { marginTop: '10px' } }, h('button', { class: 'btn', onClick: () => planSheet(c) }, ic('calendar', p ? 'Edit the plan' : 'Plan it')), p?.items?.length ? h('button', { class: 'btn', onClick: () => workshopSheet(c) }, ic('receipt', 'Show the workshop')) : null)),
    oil ? h('div', { class: 'card' }, h('div', { class: 'title' }, 'Oil: a shorter count'), h('div', { class: 'small' }, `The app counts ${oil.now.toLocaleString('en')} km. Toyota in the Gulf asks for 5,000 km or 6 months on dusty roads, short trips and long idling, which is Riyadh.`), h('div', { class: 'row wrap', style: { marginTop: '10px' } }, h('button', { class: 'btn primary', onClick: () => { const before = S(); putCar(CC.setInterval(c, 'oil', { km: oil.km, months: oil.months })); ctx.render(); undoToast('Oil every 5,000 km or 6 months', before); } }, 'Count 5,000 km')), from(K.SRC, K.SCHEDULE[0][4])) : null,
    vs.length ? card('After that', h('div', { class: 'rows' }, vs.map(v => fold(null, v.title, `${MONTH[+v.month.slice(5) - 1]} ${v.month.slice(0, 4)} · ${v.open.length} ${v.open.length === 1 ? 'job' : 'jobs'}`, null, h('div', { class: 'small muted' }, v.why), h('div', { class: 'jobs' }, v.open.map(([id, why]) => job(c, id, why))))))) : null,
    h('div', { class: 'card' }, h('div', { class: 'title' }, 'Never'), h('div', { class: 'rows' }, LF.NEVER.map(([key, rule, why]) => fold(key, rule, '', null, h('div', { class: 'small' }, why))))),
    card('Between visits', h('div', { class: 'rows' }, LF.HABITS.map(([when, key, list]) => fold(key, when, list.map(x => x[0]).join(', '), null, h('dl', { class: 'dl' }, list.flatMap(([a, t]) => [h('dt', {}, a), h('dd', {}, t)])))))),
    c.model === 'camry-2016' ? h('div', { class: 'card' }, h('div', { class: 'title' }, 'The once-over'), h('div', { class: 'small muted' }, km >= 200000 ? `Past ${Math.floor(km / 100000) * 100},000 km, every weak point of this car deserves one look. Mark what you or the workshop find.` : 'Every weak point of this car, one look each. Mark what you or the workshop find.'), h('div', { class: 'prog' }, h('i', { style: { width: `${Math.round(seen / once.length * 100)}%` } })), h('div', { class: 'tiny dim' }, `${seen} of ${once.length} looked at${bad.length ? `, ${bad.length} to deal with` : ''}`),
      h('div', { class: 'rows', style: { marginTop: '10px' } }, once.map(w => weakRow(c, w)))) : null,
    h('div', { class: 'tiny dim' }, `${done} of ${items.length} parts have a date. Each visit you log makes the countdowns real.`))];
}
function weakRow(c, w) {
  const set = (s) => { const before = S(), once = { ...(c.x?.once || {}) }; if (once[w.id]?.s === s) delete once[w.id]; else once[w.id] = { s, at: keyOf(new Date()) }; putCar({ ...c, x: { ...(c.x || {}), once } }); openWeak = w.id; ctx.render(); undoToast(`${w.title}: noted`, before); };
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'What you found' }, [['ok', 'Fine'], ['watch', 'Watch'], ['fix', 'Fix it']].map(([k, l]) => h('button', { class: w.found === k ? 'active' : '', 'aria-pressed': String(w.found === k), onClick: () => set(k) }, l)));
  const planned = w.care.filter(id => CC.ITEMS[id] && !c.plan?.items?.includes(id)), row = fold(null, w.title, w.found ? `${w.found === 'ok' ? 'Fine' : w.found === 'watch' ? 'Watch it' : 'To fix'} · ${dmy(w.at)}` : w.sys, w.found ? h('i', { class: `dot ${w.found}` }) : w.urgency === 'stop' ? h('span', { class: 'tag sug' }, 'look first') : null, w.found === 'fix' && w.urgency === 'stop' ? h('div', { class: 'verdict stop' }, h('b', {}, 'Do not drive until this is fixed')) : null, ...weakBody(w), h('div', { class: 'row wrap', style: { marginTop: '10px' } }, seg, w.found === 'fix' && planned.length ? h('button', { class: 'btn sm', onClick: () => { const before = S(), p = c.plan || { date: '', items: [], added: [], note: '' }; putCar({ ...c, plan: { ...p, items: [...p.items, ...planned], later: (p.later || []).filter(i => !planned.includes(i)) } }); ctx.render(); undoToast('Added to the plan', before); } }, '+ To the plan') : null));
  if (openWeak === w.id) row.open = true; return row;
}
let openWeak = '';
const weakBody = (w) => [h('dl', { class: 'dl' }, h('dt', {}, 'What you notice'), h('dd', {}, w.signs), h('dt', {}, 'How to check'), h('dd', {}, w.check), h('dt', {}, 'What fixes it'), h('dd', {}, w.fix), h('dt', {}, 'When it shows up'), h('dd', {}, w.age)), h('div', { class: 'tiny dim' }, 'Anything with a wheel lifted or the engine running is for the workshop. Keep hands, sleeves and hair away from belts and fans.'), w.sure !== 'sure' ? h('div', { class: 'tiny dim' }, w.sure === 'market' ? 'Differs by country.' : 'Thin evidence: treat it as something to look at, not a known fault.') : null, from(K.SRC, w.src)];

// ───────────────────────── Garage › Your Camry
let tab = 'figures', q = '';
const chips = (list, cur, pick) => h('div', { class: 'chips', role: 'tablist', style: { margin: '0 0 10px' } }, list.map(([id, l]) => h('button', { class: `chip ${cur === id ? 'sel' : ''}`, role: 'tab', 'aria-selected': String(cur === id), onClick: () => { pick(id); ctx.render(); } }, l)));
export const knowTab = (t, word = '') => { tab = t; q = word; };
export function knowView(c) {
  if (c?.model !== 'camry-2016') return [h('div', { class: 'card' }, h('div', { class: 'small' }, 'This page knows the 2016 Camry 2.5 only. Your other cars keep their parts, papers and countdowns.'))];
  const box = h('div'), hit = (...t) => t.join(' ').toLowerCase().includes(q.toLowerCase().trim());
  const SURE = { market: 'check on the car', unsure: 'one source' };
  const draw = () => {
    if (tab === 'figures') { const groups = [...new Set(K.SPECS.map(s => s[1]))]; box.replaceChildren(...groups.map(g => { const rows = K.SPECS.filter(s => s[1] === g && hit(s[2], s[3], g)); return rows.length ? card(g, h('div', { class: 'rows' }, rows.map(([, , name, val, sure, note, src]) => h('details', { class: 'item fold spec' }, h('summary', {}, h('span', { class: 'im' }, h('span', { class: 'id' }, name), h('span', { class: 'val2' }, val)), SURE[sure] ? h('span', { class: 'tag sug' }, SURE[sure]) : null), h('div', { class: 'fold-b' }, note ? h('div', { class: 'small' }, note) : null, h('div', { class: 'row' }, copyBtn(val, name)), from(K.SRC, src)))))) : null; }).filter(Boolean)); if (!box.childElementCount) box.append(h('div', { class: 'card small muted' }, 'Nothing under that word.')); }
    if (tab === 'weak') { const sys = [...new Set(K.WEAK.map(w => w.sys))]; box.replaceChildren(...sys.map(g => { const rows = K.WEAK.filter(w => w.sys === g && hit(w.title, w.signs, g)); return rows.length ? card(g, h('div', { class: 'rows' }, rows.map(w => fold(null, w.title, w.signs, urg(w.urgency), ...weakBody(w))))) : null; }).filter(Boolean)); }
    if (tab === 'opinions') box.replaceChildren(...K.DEBATES.map(d => h('div', { class: 'card debate' }, h('div', { class: 'title' }, d.q), h('div', { class: 'safer' }, h('b', {}, 'The safer way'), h('span', {}, d.safer)), h('details', { class: 'adv' }, h('summary', {}, 'Both sides, and why'), h('div', { class: 'sides' }, h('div', {}, h('b', {}, d.a[0]), h('span', {}, d.a[1])), h('div', {}, h('b', {}, d.b[0]), h('span', {}, d.b[1]))), h('div', { class: 'small' }, d.why), from(K.SRC, d.src)))));
    if (tab === 'not') box.replaceChildren(card('It does not have, or does not need', h('div', { class: 'small muted', style: { marginBottom: '8px' } }, 'If one of these is on a bill, ask why.'), h('div', { class: 'rows' }, K.NOT_NEEDED.map(([t, why, src]) => fold(null, t, why, null, from(K.SRC, src))))), card('The same job in other countries', h('div', { class: 'rows' }, [...new Set(K.SCHEDULE.map(s => s[0]))].map(j => fold(null, j, '', null, h('dl', { class: 'dl' }, K.SCHEDULE.filter(s => s[0] === j).flatMap(([, m, n, hard]) => [h('dt', {}, m), h('dd', {}, n, /^(Not found|Same|Not confirmed|Not applicable)$/.test(hard) ? null : h('span', { class: 'dim' }, ` · hard use: ${hard}`))])), from(K.SRC, [...new Set(K.SCHEDULE.filter(s => s[0] === j).flatMap(s => s[4]))]))))));
    if (tab === 'recalls') box.replaceChildren(card('Check yours first', h('div', { class: 'small' }, K.RECALLS[0][3]), h('div', { class: 'row wrap', style: { marginTop: '10px' } }, h('a', { class: 'btn primary', href: 'https://recalls.sa', target: '_blank', rel: 'noopener' }, 'Open recalls.sa'), c.vin ? copyBtn(c.vin, 'VIN') : null), from(K.SRC, K.RECALLS[0][4])), card('Others you may read about', h('div', { class: 'rows' }, K.RECALLS.slice(1).map(([t, who, ap, note, src]) => fold(null, t, who, h('span', { class: `tag ${ap === 'no' ? 'ok' : 'sug'}` }, ap === 'no' ? 'not this car' : 'the VIN tells'), h('div', { class: 'small' }, note), from(K.SRC, src))))));
  };
  draw();
  const find = h('input', { type: 'search', value: q, placeholder: tab === 'weak' ? 'rattle, smell, brake…' : 'oil, torque, bulb…', 'aria-label': 'Find', onInput: (e) => { q = e.target.value; draw(); } });
  return [chips([['figures', 'Figures'], ['weak', 'Weak points'], ['opinions', 'Two opinions'], ['not', 'Doesn’t need'], ['recalls', 'Recalls']], tab, (t) => { tab = t; q = ''; }), ['figures', 'weak'].includes(tab) ? h('div', { class: 'card tight' }, find) : null, box, h('div', { class: 'tiny dim' }, 'Read in December 2026. The Gulf handbook of 2016 was not online, so where countries differ the car’s own sticker, stamp or handbook wins.')];
}

/** The known weak points that touch one care item, for its sheet. */
export const weakFor = (c, ids, max = 9) => c?.model === 'camry-2016' ? K.WEAK.filter(w => w.care.some(id => ids.includes(id))).slice(0, max).map(w => fold(null, w.title, w.signs, urg(w.urgency), ...weakBody(w))) : [];
export const toCounter = (t) => { ctab = t; };

// ───────────────────────── Garage › At the counter
let ctab = 'say', wq = '';
export const bigSay = (en, ar, how) => { const { box, close } = ctx.sheet([h('div', { class: 'say-big', lang: 'ar', dir: 'rtl' }, ar), h('div', { class: 'small muted', style: { textAlign: 'center' } }, how), h('div', { class: 'small', style: { textAlign: 'center', marginTop: '6px' } }, en), h('div', { class: 'row wrap sh-foot' }, h('button', { class: 'btn primary grow', onClick: () => close() }, 'Close'), copyBtn(ar, 'Arabic'))]); box.classList.add('say-sheet'); };
const KIND = { genuine: 'genuine part', aftermarket: 'commercial part', package: 'done, all in', labour: 'labour only' };
export const money = (lo, hi) => Math.round(lo) === Math.round(hi) ? `${Math.round(lo)}` : `${Math.round(lo)} to ${Math.round(hi)}`;
/** Fair prices for one part of the plan: ["commercial part 70 to 115", …] */
export function fair(item) { const by = {}; for (const p of SA.PRICES) if (p[5] === item) { const k = by[p[4]] ||= [Infinity, 0]; k[0] = Math.min(k[0], p[2]); k[1] = Math.max(k[1], p[3]); } return by; }
export const fairText = (item) => Object.entries(fair(item)).map(([k, [a, b]]) => `${KIND[k]} ${money(a, b)}`).join(' · ');
export function counterView() {
  const box = h('div');
  const draw = () => {
    if (ctab === 'say') box.replaceChildren(card('Tap a line and show the screen', h('div', { class: 'rows' }, SA.SAY.map(([when, ar, how, en]) => h('button', { class: 'item say', onClick: () => bigSay(en, ar, how) }, h('span', { class: 'im' }, h('span', { class: 'id' }, when), h('span', { class: 'in ar', lang: 'ar', dir: 'rtl' }, ar), h('span', { class: 'id' }, en)))))), h('div', { class: 'tiny dim' }, 'Written for this app; no Saudi speaker has checked the wording yet. If a line sounds odd, tell me and it gets fixed.'));
    if (ctab === 'price') { const gs = [...new Set(SA.PRICES.map(p => p[1]))]; box.replaceChildren(h('div', { class: 'card tight small muted' }, 'What shops, chains and guides showed in SAR, December 2026. A yardstick for a quote, not an offer.'), ...gs.map(g => card(g, h('div', { class: 'rows' }, SA.PRICES.filter(p => p[1] === g).map(([name, , lo, hi, kind, , note, date, src]) => fold(null, name, KIND[kind], h('b', { class: 'val' }, money(lo, hi)), h('div', { class: 'small' }, note), h('div', { class: 'tiny dim' }, date), from(SA.SRC, src))))))); }
    if (ctab === 'words') { const list = SA.WORDS.filter(w => w.join(' ').toLowerCase().includes(wq.toLowerCase().trim())); box.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'words' }, list.map(([en, ar, formal, how, unsure]) => h('button', { class: 'word', onClick: () => bigSay(en, ar, how) }, h('span', {}, en, h('small', {}, how)), h('b', { lang: 'ar', dir: 'rtl' }, ar, unsure ? h('small', {}, ' ؟') : null)))), list.length ? null : h('div', { class: 'small muted' }, 'No such word yet.')), h('div', { class: 'tiny dim' }, 'A question mark means no page confirmed that word.')); }
    if (ctab === 'tricks') box.replaceChildren(card('How to spot it, what to say', h('div', { class: 'rows' }, SA.TRICKS.map(([t, look, say, ar]) => fold(null, t, look, null, h('button', { class: 'item say', onClick: () => bigSay(say, ar, '') }, h('span', { class: 'im' }, h('span', { class: 'in ar', lang: 'ar', dir: 'rtl' }, ar), h('span', { class: 'id' }, say))))))), card('Photograph these', h('ul', { class: 'small' }, ['The old part beside the new one, with the box and its number', 'The oil and fluid cans, opened in front of you', 'The odometer and the date', 'The fault codes before anyone clears them', 'The pads with the number they measured', 'Any leak, before and after cleaning', 'The invoice with part, brand, km and warranty'].map(x => h('li', {}, x)))), card('Your rights', h('ul', { class: 'small' }, SA.RIGHTS.map(x => h('li', {}, x)))));
    if (ctab === 'fahas') box.replaceChildren(card('Before the fahas', h('ul', { class: 'small checks' }, SA.FAHAS.checks.map(x => h('li', {}, x))), h('div', { class: 'small', style: { marginTop: '8px' } }, h('b', {}, 'It often fails on: '), SA.FAHAS.fails.join(', ').toLowerCase(), '.')), card('What it costs', h('div', { class: 'small' }, SA.FAHAS.fee), h('div', { class: 'small', style: { marginTop: '6px' } }, SA.FAHAS.retest), from(SA.SRC, SA.FAHAS.src)));
  };
  draw();
  return [chips([['say', 'Say it'], ['price', 'Fair prices'], ['words', 'Words'], ['tricks', 'Tricks'], ['fahas', 'Fahas']], ctab, (t) => { ctab = t; }), ctab === 'words' ? h('div', { class: 'card tight' }, h('input', { type: 'search', value: wq, placeholder: 'brake, سير, leak…', 'aria-label': 'Find a word', onInput: (e) => { wq = e.target.value; draw(); } })) : null, box];
}
