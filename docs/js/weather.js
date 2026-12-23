// The air outside in Riyadh: the temperature on the display, the sky over the car, and the one line that helps the car today.
// Two public forecast addresses (Open-Meteo, CC BY 4.0, no key), asked for the middle of the city and nothing else, at most once an
// hour, never when you switched it off. Offline the last answer counts for three hours; after that the month's own averages speak.
const KEY = 'autolime.air', HOUR = 36e5;
const PLACE = 'latitude=24.71&longitude=46.68&timezone=Asia%2FRiyadh';
const URLS = [`https://api.open-meteo.com/v1/forecast?${PLACE}&current=temperature_2m,weather_code,cloud_cover,visibility&daily=temperature_2m_max,temperature_2m_min&forecast_days=1`, `https://air-quality-api.open-meteo.com/v1/air-quality?${PLACE}&current=dust`];
// Riyadh by month: [coolest, hottest] of an average day (climate normals, see SOURCES in carcare.js)
export const NORMAL = [[9.2, 20.1], [11.5, 23.6], [15.2, 27.8], [20.7, 33.6], [26.1, 39.4], [28.4, 42.7], [29.4, 43.4], [29.5, 43.6], [26.2, 40.4], [21.3, 35.2], [15.5, 27.5], [10.8, 22.2]];

/** Weather code, cloud and dust → the sky the stage paints. */
export function skyOf({ code = 0, cloud = 0, dust = 0, vis = null } = {}) {
  if (code >= 95) return 'storm'; if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (dust >= 400 || (vis !== null && vis < 3000 && dust >= 150)) return 'dust'; if (code === 45 || code === 48) return 'fog'; return cloud >= 55 ? 'cloud' : 'clear';
}
const num = (v) => Number.isFinite(+v) && v !== null && v !== '' ? +v : null;
/** The two answers → what is kept: { at, t, max, min, sky }. Null when the first one holds no temperature. */
export function read(fc, aq, at) { const c = fc?.current || {}, t = num(c.temperature_2m); if (t === null || t < -30 || t > 65) return null; return { at, t, max: num(fc.daily?.temperature_2m_max?.[0]), min: num(fc.daily?.temperature_2m_min?.[0]), sky: skyOf({ code: num(c.weather_code) || 0, cloud: num(c.cloud_cover) || 0, vis: num(c.visibility), dust: num(aq?.current?.dust) || 0 }) }; }

const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
/** The air now: { t, max, min, sky, real }. Without a fresh answer: no temperature, the month's averages, a clear sky. */
export function air(now = new Date()) { const w = saved(), age = w ? now - w.at : Infinity, [min, max] = NORMAL[now.getMonth()]; return w && age >= 0 && age < 3 * HOUR ? { ...w, max: w.max ?? max, min: w.min ?? min, real: true } : { t: null, max, min, sky: 'clear', real: false }; }
let asking = null;
/** Ask again when the last answer is over an hour old. Resolves true when something new came. */
export function refresh(now = new Date()) {
  const w = saved(); if (asking || (w && now - w.at >= 0 && now - w.at < HOUR) || (typeof navigator !== 'undefined' && navigator.onLine === false)) return asking || Promise.resolve(false);
  const get = async (u) => { const r = await fetch(u, { signal: AbortSignal.timeout?.(8000), credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(String(r.status)); return r.json(); };
  asking = (async () => { try { const [fc, aq] = await Promise.all([get(URLS[0]), get(URLS[1]).catch(() => null)]), out = read(fc, aq, now.getTime()); if (!out) return false; localStorage.setItem(KEY, JSON.stringify(out)); return true; } catch { return false; } finally { asking = null; } })();
  return asking;
}

/** One line for today: what this weather does to the car and what helps. { key, text } or null when there is nothing worth saying. */
export function tip(a, now = new Date(), { unwashed = false } = {}) {
  const t = a.t, hot = a.real ? Math.max(a.max ?? -99, t ?? -99) : null, m = now.getMonth(), hr = now.getHours();
  if (a.sky === 'rain' || a.sky === 'storm') return { key: 'rain', text: 'Rain on dusty roads is slippery: longer gaps, softer braking. Never drive into moving or deep water.' };
  if (a.sky === 'dust') return { key: 'wind', text: 'Dusty air: slow down, low beams on, AC on recirculate. Cannot see the road: pull well off it, stop, stay buckled.' };
  if (a.sky === 'fog') return { key: 'headlight', text: 'Fog: low beams on, never high beams, and leave more room.' };
  if (hot !== null && hot >= 43) return { key: 'thermometer', text: `${Math.round(hot)}° today: watch the temperature gauge, and park in shade for the battery.` };
  if (hot !== null && hot >= 38) return { key: 'sun', text: 'Heat ages the battery fastest. Shade helps more than anything.' };
  if (t !== null && t <= 9) return { key: 'snow', text: `${Math.round(t)}° outside: drive gently for the first few minutes, the oil is still thick.` };
  if (unwashed && [2, 3, 4].includes(m)) return { key: 'bubbles', text: 'Dust season: wash the paint before you wipe it, dry dust scratches.' };
  if ([10, 11, 0].includes(m) && hr < 10) return { key: 'gauge', text: 'Cool mornings lower tyre pressure. Check it before the first drive.' };
  return null;
}
