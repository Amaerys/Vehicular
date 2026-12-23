// Made-up cars for the lab page and the jsdom walks. Never a real plate, VIN, policy, name or reading.
import { state, shifts as rota } from '../fixture.mjs';
const pad = (n) => String(n).padStart(2, '0'), key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const plus = (now, n) => { const d = new Date(now); d.setDate(d.getDate() + n); return key(d); };
/** 'bare': an old high-mileage car nobody has records for, a service day planned, no odometer yet. 'known': the same with a reading. 'kept': a car looked after for a year. */
export function seed(kind, now = new Date()) {
  if (kind === 'busy') return state;
  if (kind === 'new') return { app: 'autolime', version: 1, updatedAt: +now, cars: {}, workshops: {}, quotes: {}, photos: {}, deleted: {}, stamps: {}, settings: { driver: {} } };
  const at = +now - 864e5, car = { id: 'car1', name: 'Camry', icon: '🚗', model: 'camry-2016', severe: true, plate: 'ر س ط 4821', year: 2016, colour: 'ازرق فاتح', seats: 5,
    istimara: plus(now, 530), fahas: plus(now, 113), insurance: plus(now, 114), odo: 0, odoAt: '', odoLog: [], fuel: [], care: { tyres: { last: plus(now, -194) }, balancing: { last: plus(now, -194) }, rotate: { last: plus(now, -194) } },
    log: [{ date: plus(now, -194), km: 0, items: ['tyres', 'balancing'], cost: 1700, place: 'Online order + workshop', note: '', what: 'care' }], tyre: { brand: 'Test Tyre 2', size: '215/60R16 99V', dot: '2025', warranty: 5, fitted: plus(now, -194), qty: 4, cost: 1700, where: 'Test tyres' },
    ins: { company: 'Test Takaful', policy: 'P0000-TEST-0001', kind: 'third', premium: 1200, deductible: 0, phone: '800 000 0000', start: plus(now, -250), perks: ['Towing up to 150 km'] },
    plan: { date: plus(now, 13), items: ['oil', 'brakes', 'battery', 'waterPump', 'belt'], added: ['battery', 'waterPump'], note: 'History unknown: do it once, then the countdowns are real.', shop: '', later: ['rotate', 'rotors', 'airFilter', 'cabinFilter', 'alignment', 'brakeFluid', 'atf', 'coolant', 'plugs', 'shocks', 'arms', 'cvBoots', 'bearings', 'mounts'] }, trip: null, at };
  if (kind === 'known' || kind === 'kept') { car.odoLog = [{ date: plus(now, -1), km: 287640 }]; car.odo = 287640; car.odoAt = plus(now, -1); }
  if (kind === 'kept') {
    car.odoLog = [{ date: plus(now, -200), km: 277100 }, { date: plus(now, -90), km: 282900 }, { date: plus(now, -1), km: 287640 }]; car.plan = null;
    const did = (days, km) => ({ last: plus(now, -days), lastKm: km, count: 1 });
    Object.assign(car.care, { oil: did(150, 279800), brakes: did(150, 279800), rotate: did(20, 286500), airFilter: did(150, 279800), cabinFilter: did(300, 271000), brakeFluid: did(150, 279800), coolant: did(150, 279800), atf: did(100, 282000), plugs: did(400, 266000), battery: did(170, 278600), batteryNew: did(400, 266000), belt: did(400, 266000), waterPump: did(150, 279800), ac: did(260, 274000), wipers: did(60, 284500), shocks: did(150, 279800), arms: did(150, 279800), cvBoots: did(150, 279800), bearings: did(150, 279800), mounts: did(150, 279800), rotors: did(150, 279800), tyrePressure: did(9, 287200), wash: did(4, 287400) });
    car.fuel = [[60, 284600, 52, 113.4], [45, 285300, 55.4, 120.8], [30, 286020, 57, 124.3], [16, 286700, 54.1, 117.9], [3, 287420, 56.6, 123.4]].map(([d, km, litres, cost]) => ({ date: plus(now, -d), km, litres, cost, full: true }));
    car.log.push({ date: plus(now, -150), km: 279800, items: ['oil', 'brakes', 'airFilter', 'coolant'], cost: 940, place: 'Test workshop', shop: 'w1', note: '', what: 'care', lines: [{ item: 'oil', price: 210, part: 'Test 0W-20' }] });
  }
  return { app: 'autolime', version: 1, updatedAt: at, cars: { car1: car }, workshops: kind === 'kept' ? { w1: { ...state.workshops.w1, at } } : {}, quotes: {}, photos: {}, deleted: {}, stamps: {}, migrated: { from: 'calamansi', at, counts: { cars: 1 } }, settings: { driver: { licence: plus(now, 1200), issued: '2016-09-04', type: 'Private', blood: 'O+', ice: '' } } };
}
export const shifts = () => rota;
