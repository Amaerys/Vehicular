// What comes in from Citrus (docs/js/citrus-in.js, the hand-over contract): the rules on their own, then the link in the real app (jsdom).
//   JSDOM_DIR=<folder with jsdom> node test/citrus-in.mjs
import { boot, wait, $, $$, text, press, byText, ok, done } from './dom.mjs';
const at = '2026-12-24T09:30:00+03:00', { seed } = await import('./lab/seed.js'), S0 = seed('known', new Date(at));
const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'), item = (id, type, data, more = {}) => ({ id, to: 'autolime', type, date: '2026-12-23', at, data, raw: 'typed', ...more });
await boot({ time: at, store: { 'autolime.state.v1': S0 }, hash: `?do=take&from=citrus#item=${enc(item('link1', 'fuel', { sar: 80 }))}` });
await wait(500);
const IN = await import('../docs/js/citrus-in.js'), L = await import('../docs/js/car.js'), CC = await import('../docs/js/carcare.js'), HUB = await import('../docs/js/hub.js');
const car = () => Object.values(JSON.parse(localStorage.getItem('autolime.state.v1')).cars)[0], now = new Date(at), c0 = Object.values(S0.cars)[0], box = (...items) => ({ app: 'citrus', kind: 'outbox', contract: 1, items });

// by link: filled in, saved only on his tap, once
const n0 = (c0.fuel || []).length;
ok('a link shows the item filled in', text('.sheet').includes('From Citrus') && $('.sheet input[aria-label="Paid (SAR)"]')?.value === '80', text('.sheet'));
ok('and saves nothing by itself', (car().fuel || []).length === n0);
ok('the address is clean again', !/item=|do=/.test(location.href), location.href);
await press(byText('.sheet button', 'Save'), 400);
ok('one tap saves it', car().fuel.length === n0 + 1 && car().fuel.some(f => f.id === 'cx-link1' && f.cost === 80), JSON.stringify(car().fuel));
ok('and remembers the id', car().x.cx.link1.s === 'done');

// the rules
const all = IN.takeAll(c0, box(item('a1', 'fuel', { sar: 93.5, km: 0 }), item('a2', 'service', { title: 'Oil change and air filter', sar: 230 }), item('a3', 'fuel', { sar: 'lots' }), item('a4', 'taxi', { sar: 5 }), { ...item('a5', 'fuel', { sar: 40 }), to: 'zest' }), now);
ok('known items are taken, the rest left alone', all.ids.join() === 'a1,a2' && all.asks === 0, JSON.stringify(all.ids));
ok('money without litres gives the litres', all.car.fuel.find(f => f.id === 'cx-a1').litres > 30 && all.car.fuel.find(f => f.id === 'cx-a1').cost === 93.5);
ok('an oil change starts the oil countdown', all.car.care.oil.last === '2026-12-23' && all.car.care.airFilter.last === '2026-12-23' && all.car.log.some(v => v.id === 'cx-a2' && v.cost === 230));
const twice = IN.takeAll(all.car, box(item('a1', 'fuel', { sar: 93.5 }), item('a2', 'service', { title: 'Oil change' })), now);
ok('the same file again changes nothing', twice.car === all.car && !twice.ids.length);
const saved = L.saveCar({ cars: {}, settings: {} }, all.car).cars[c0.id];
ok('ids survive a save', saved.x.cx.a1.s === 'done' && saved.fuel.some(f => f.id === 'cx-a1') && saved.log.some(v => v.id === 'cx-a2'));
const undone = IN.refuse({ ...c0, x: { ...(c0.x || {}), cx: IN.ledger(all.car) } }, 'a1', 'Undone in Vehicular');
ok('undone once, it never comes back', IN.takeAll(undone, box(item('a1', 'fuel', { sar: 93.5 })), now).car === undone);
const brakes = IN.takeAll(c0, box(item('b1', 'service', { title: 'Brakes', sar: 400 })), now).car;
ok('"Brakes" could be pads, discs or fluid: a note, no countdown', !brakes.care.brakes?.last && brakes.log.some(v => v.note === 'Brakes' && v.cost === 400));
for (const [t, want] of [['Gearbox oil', 'atf'], ['brake oil', 'brakeFluid'], ['front brake pads', 'brakes'], ['check the oil', ''], ['oil leak looked at', ''], ['cabin filter, coolant', 'cabinFilter,coolant'], ['غيار زيت', 'oil'], ['car wash', 'wash'], ['tyre repair', ''], ['4 tyres', 'tyres'], ['oil filter', 'oil'], ['new tyre valve', '']]) ok(`"${t}" is ${want || 'a note'}`, IN.itemsIn(t).join() === want, IN.itemsIn(t).join());
const withKm = CC.addReading(c0, 100000, '2026-12-20') || c0, low = IN.takeAll(withKm, box(item('k1', 'odo', { km: 90000 }), item('k2', 'fuel', { sar: 60, km: 90000 })), now);
ok('a reading below the last one asks', low.asks === 1 && IN.asking(low.car)[0].id === 'k1' && low.car.odo === withKm.odo, JSON.stringify(low.car.x));
ok('but the money of a fill-up is kept without it', low.car.fuel.some(f => f.id === 'cx-k2' && f.km === 0));
const looked = IN.take(low.car, IN.asking(low.car)[0].item, { now, sure: true });
ok('looked at and saved: the older typo goes', looked.s === 'done' && looked.car.odo === 90000 && !IN.asking(looked.car).length, JSON.stringify([looked.s, looked.car.odo]));
ok('a good reading goes straight in', IN.takeAll(withKm, box(item('k3', 'odo', { km: 100200 })), now).car.odo === 100200);
ok('a far date asks', IN.takeAll(c0, box(item('d1', 'fuel', { sar: 50 }, { date: '2020-01-01' })), now).asks === 1);
ok('a broken link is nothing', IN.fromHash('#item=zzzz') === null && IN.fromHash(`#item=${enc({ to: 'autolime', type: 'fuel', id: '../x', data: { sar: 5 } })}`) === null);
ok('odd text is cleaned', IN.clean(item('x1', 'service', { title: '<b>Oil</b>\u0000 change' }), now).data.title === 'b Oil /b change');

// what Citrus is told
const st = HUB.buildStatus({ ...S0, cars: { [c0.id]: low.car } }, now), ob = st.extra.outbox;
ok('status says what it understands and what became of each', ob.contract === 1 && ob.accepts.join() === 'fuel,service,odo' && ob.taken.k1.s === 'ask' && ob.taken.k1.why && ob.taken.k2.url.endsWith('?do=open&id=cx-k2'), JSON.stringify(ob));
ok('also with no car', HUB.buildStatus({ ...S0, cars: {} }, now).extra.outbox.accepts.length === 3);

// a fill-up without the odometer still counts in the consumption
let e = { fuel: [] }; e = CC.addFuel(e, { date: '2026-10-01', litres: 50, cost: 109, km: 1000 }); e = CC.addFuel(e, { date: '2026-10-08', litres: 20, cost: 44, km: 0, full: false }); e = CC.addFuel(e, { date: '2026-10-15', litres: 40, cost: 87, km: 1700 });
ok('60 litres over 700 km', CC.economy(e)[0].l100 === 8.6, JSON.stringify(CC.economy(e)));

// fuel in one tap
await press($$('nav.tabs button').find(b => b.dataset.view === 'fuel'), 60); await press(byText('#view-fuel button', 'Fill-up'), 60);
const chip = $('.sheet .quick .chip'), many = car().fuel.length; ok('the usual amounts are offered', $$('.sheet .quick .chip').length === 3); await press(chip, 400);
ok('one tap saves the fill-up', car().fuel.length === many + 1 && !$('.sheet'), car().fuel.length);
done('citrus-in');
