// The help pages in jsdom with a made-up car: every dash light, every answer of "Something wrong", every page of Your Camry and the counter,
// and the long plan, which must never change the owner's list before he taps.   JSDOM_DIR=<folder with jsdom> node test/help.mjs
import { boot, wait, $, $$, text, press, closeAll, byText, ok, done } from './dom.mjs';
const at = '2026-12-24T09:30:00+03:00', { seed } = await import('./lab/seed.js'), S0 = seed('known', new Date(at));
await boot({ time: at, store: { 'autolime.state.v1': S0 } });
const LT = await import('../docs/js/lights.js'), NZ = await import('../docs/js/noises.js'), SY = await import('../docs/js/symbols.js'), L = await import('../docs/js/car.js'), CC = await import('../docs/js/carcare.js'), LF = await import('../docs/js/life.js');
const car = () => Object.values(JSON.parse(localStorage.getItem('autolime.state.v1')).cars)[0], go = async (v) => { await press($(`nav.tabs button[data-view="${v}"]`)); await wait(40); }, G = '#view-garage';
const ODD = /hit a problem|undefined|\bNaN\b|\[object/, tile = async (t) => press(byText(`${G} button`, t), 20), chip = async (t) => press($$(`${G} .chip`).find(x => text(x) === t), 20);
await go('garage');

// dash lights
ok('every light has its symbol', LT.LIGHTS.every(l => SY.SYMBOL_IDS.includes(l.sym) && LT.LEVELS[l.level] && l.now.length && l.src.every(i => LT.SRC[i])));
for (const id of ['brake', 'temp', 'oil', 'charge', 'flash']) ok(`${id}: stop now`, LT.LIGHTS.find(l => l.id === id).level === 'stop');
await tile('Dash lights');
ok('all lights are on the page', $$(`${G} .lamp`).length === LT.LIGHTS.length, $$(`${G} .lamp`).length);
const names = $$(`${G} .lamp b`).map(b => text(b));
for (let i = 0; i < names.length; i++) {
  await press($$(`${G} .lamp`)[i], 5);
  const t = text('.sheet'), l = LT.LIGHTS.find(x => x.name === names[i]);
  ok(`light ${names[i]} opens`, l && t.includes(l.means) && !ODD.test(t), t.slice(0, 120));
  await closeAll();
}
await press($$(`${G} .lamp`)[0], 5);
await press(byText('.sheet button', 'No'), 5);
ok('brake light with the parking brake off: tow', /Do not drive/.test(text('.sheet')));
await closeAll();

// something wrong: every symptom, every answer
for (const s of NZ.SYMPTOMS) {
  const keys = s.ask ? s.ask[0].options.map(o => o[0]) : ['*'];
  ok(`${s.id}: every answer is there`, keys.every(k => s.answers[k]) && Object.keys(s.answers).length === keys.length);
  ok(`${s.id}: care items exist`, Object.values(s.answers).every(a => a.care.every(c => CC.ITEMS[c]) && ['stop', 'soon', 'watch'].includes(a.level)));
}
await tile('Something wrong');
for (const s of NZ.SYMPTOMS) {
  const n = s.ask ? s.ask[0].options.length : 1;
  for (let i = 0; i < n; i++) {
    await press($$(`${G} .sym-grid button`).find(b => text(b) === s.title), 5);
    if (s.ask) await press(byText(`${G} button`, s.ask[0].options[i][1]), 5);
    const t = text(G);
    ok(`${s.id} ${i}`, t.includes('Most likely') && !ODD.test(t), t.slice(0, 160));
    await press(byText(`${G} button`, '← All'), 5);
  }
}

// what the second safety check settled stays settled
const OBD = await import('../docs/js/obd.js');
for (const c of ['P0217', 'P0520', 'P0524', 'P0562', 'P0301', 'P0353']) ok(`${c}: stop`, OBD.lookup(c).level === 'stop' && OBD.lookup(c).say);
ok('no stop level allows driving on', /Do not drive on/.test(OBD.LEVELS.stop.say) && !/slowly/.test(OBD.LEVELS.stop.say));
ok('an unknown brake code says when not to drive', /do not drive/.test(OBD.lookup('C1999').say));
const sym = (id, k = '*') => NZ.SYMPTOMS.find(s => s.id === id).answers[k];
for (const [id, k] of [['petrol'], ['spot', 'petrol'], ['spot', 'yellow'], ['steam'], ['hot'], ['smoke', 'white'], ['soft-pedal'], ['hard-pedal'], ['grind-brake'], ['heavy-steer', 'loose'], ['burning', 'rubber'], ['burning', 'plastic'], ['flat'], ['dim'], ['cel', 'flash']]) ok(`${id} ${k || ''}: stop`, sym(id, k)?.level === 'stop');
ok('petrol gives the emergency numbers', /998 or 911/.test(sym('petrol').check.join(' ')));

// your Camry and the counter
await tile('Your Camry');
for (const t of ['Figures', 'Weak points', 'Two opinions', 'Doesn’t need', 'Recalls']) { await chip(t); ok(`Camry: ${t}`, text(G).length > 900 && !ODD.test(text(G)), text(G).length); }
await tile('At the counter');
for (const t of ['Say it', 'Fair prices', 'Words', 'Tricks', 'Fahas']) { await chip(t); ok(`counter: ${t}`, text(G).length > 700 && !ODD.test(text(G)), text(G).length); }

// the long plan suggests, he decides
await go('service');
await press($$('#view-service [role=tab]').find(x => text(x) === 'For life'), 20);
const p0 = car().plan, use = byText('#view-service button', 'Use this order');
ok('a better order is offered', !!use);
ok('his list is untouched by looking', JSON.stringify(car().plan) === JSON.stringify(p0));
await press(use, 400);
const p1 = car().plan;
ok('nothing of his is dropped', p0.items.every(i => p1.items.includes(i)) && p1.date === p0.date && p1.items.length > p0.items.length, JSON.stringify(p1));
await press(byText('button', 'Undo'), 400);
ok('and Undo brings his list back', JSON.stringify(car().plan.items) === JSON.stringify(p0.items), JSON.stringify(car().plan.items));
await press($$('#view-service .life details button').find(x => text(x) === 'Fix it'), 400);
ok('a weak point can be marked', Object.values(car().x?.once || {}).some(x => x.s === 'fix'), JSON.stringify(car().x));
await closeAll();

// the fold on a card's corner
await go('service');
const foldBtn = () => $$('#view-service .fold-x').find(b => /Never/.test(b.getAttribute('aria-label'))), cardOf = () => foldBtn().parentNode;
ok('a card can be folded', !!foldBtn() && !cardOf().classList.contains('folded')); await press(foldBtn(), 20); ok('to its title', cardOf().classList.contains('folded') && foldBtn().getAttribute('aria-expanded') === 'false');
await go('fuel'); await go('service'); ok('and stays folded', cardOf().classList.contains('folded')); await press(cardOf(), 20); ok('a press opens it again', !cardOf().classList.contains('folded'));

// new fields survive a save, junk does not
const mine = { ...car(), id: 'car9', x: { sticker: 35, once: { waterpump: { s: 'ok', at: '2026-12-24' }, bad: { s: 'maybe' } } } };
const c = L.saveCar({ cars: {}, settings: {} }, mine).cars.car9;
ok('sticker and once-over are kept, junk is not', c.x.sticker === 35 && c.x.once.waterpump.s === 'ok' && !c.x.once.bad, JSON.stringify(c.x));
ok('the first visit starts with the engine', LF.FIRST[0][0] === 'oil' && LF.FIRST.slice(0, 5).some(x => x[0] === 'brakes'));
done('help');
