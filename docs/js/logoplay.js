// logoplay.js for vehicular: made by the logo task from one source. Do not edit it here; ask there for changes.
// Vehicular, the car: the wheel spins on the spot in its smoke, shoots off to the right and comes back in from the left.
const SCENE = { below: 1.4, play({ m, E, an, pin, group, add, back, box, zoom, press }) {
  const T = 2050, wheel = group([...m.children].filter((x) => x.tagName !== 'defs')), ride = group(wheel), out = Math.min(box.r + 20, 560), inn = box.l - 36, turn = 360 / (Math.PI * 30.8);
  pin(wheel, 16, 16);
  if (press % 4 === 3) {   // now and then: a pit stop. Five nuts off, the old tyre drops away, a new one falls in, five nuts on
    const P = 2100, lugs = [...m.querySelectorAll('.lug')], tyre = group(...['.tyre', '.tread', '.well'].map((x) => m.querySelector(x))), rim = group(...['.slick', '.cap'].map((x) => m.querySelector(x))); zoom(ride, 1.4, P);
    lugs.forEach((l, i) => { const a = (i * 72 - 90) * Math.PI / 180, far = `translate(${(19 * Math.cos(a)).toFixed(1)}px,${(19 * Math.sin(a)).toFixed(1)}px) scale(1.9)`, o = .03 + i * .035, b = .66 + i * .05; l.style.transformBox = 'fill-box'; l.style.transformOrigin = 'center'; l.style.fill = '#f5b931'; group(l); an(l, [{ transform: 'none', opacity: 1, offset: 0 }, { transform: 'none', opacity: 1, offset: o, easing: E.out }, { transform: far, opacity: 1, offset: o + .12 }, { transform: far, opacity: 1, offset: b, easing: E.in }, { transform: 'none', opacity: 1, offset: b + .08 }, { transform: 'none', opacity: 1, offset: 1 }], P, 0, E.line); });
    pin(tyre, 16, 16); an(tyre, [{ transform: 'none', opacity: 1, offset: 0 }, { transform: 'none', opacity: 1, offset: .3, easing: E.in }, { transform: 'translate(3px,52px) rotate(30deg)', opacity: 0, offset: .45 }, { transform: 'translateY(-40px)', opacity: 0, offset: .451 }, { transform: 'translateY(-36px)', opacity: 1, offset: .46, easing: E.in }, { transform: 'none', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1, offset: 1 }], P, 0, E.line);
    pin(rim, 16, 16); an(rim, [{ transform: 'none', offset: 0 }, { transform: 'none', offset: .28, easing: E.out }, { transform: 'scale(.86)', offset: .36 }, { transform: 'scale(.86)', offset: .57, easing: E.out }, { transform: 'scale(1.08)', offset: .63 }, { transform: 'none', offset: .7 }, { transform: 'none', offset: 1 }], P, 0, E.line);
    an(wheel, [{ transform: 'none', offset: 0 }, { transform: 'none', offset: .6 }, { transform: 'translateY(2px)', offset: .64 }, { transform: 'none', offset: .7 }, { transform: 'none', offset: 1 }], P); return P;
  }
  an(ride, [{ transform: 'none', opacity: 1, offset: 0 }, { transform: 'translateX(-2px)', opacity: 1, offset: .27, easing: E.in }, { transform: `translateX(${(out * .8).toFixed(0)}px)`, opacity: 1, offset: .547, easing: E.line }, { transform: `translateX(${out}px)`, opacity: 0, offset: .58 }, { transform: `translateX(${inn}px)`, opacity: 0, offset: .581 }, { transform: `translateX(${inn + 1}px)`, opacity: 1, offset: .585, easing: E.out }, { transform: 'translateX(5px)', opacity: 1, offset: .84, easing: E.io }, { transform: 'none', opacity: 1, offset: 1 }], T, 0, E.line);
  an(wheel, [{ transform: 'rotate(0deg)', offset: 0, easing: E.in }, { transform: 'rotate(1080deg)', offset: .27, easing: E.in }, { transform: `rotate(${1080 + out * turn}deg)`, offset: .58 }, { transform: `rotate(${Math.round(inn * turn)}deg)`, offset: .581, easing: E.out }, { transform: 'rotate(19deg)', offset: .84, easing: E.io }, { transform: 'rotate(0deg)', offset: 1 }], T, 0, E.line);
  for (let i = 0; i < 7; i++) { const x = 9 - i % 3 * 3, s = add(`<circle cx="${x}" cy="29" r="${3 + i % 3}" fill="${i % 2 ? '#8d8a84' : '#b9b4aa'}"/>`, back); pin(s, x, 29); an(s, [{ transform: 'scale(.4)', opacity: 0 }, { transform: `translate(${-3 - i}px,${-3 - i % 3 * 2}px) scale(1.2)`, opacity: .75, offset: .3 }, { transform: `translate(${-6 - i * 2}px,${-9 - i % 3 * 5}px) scale(2.3)`, opacity: 0 }], 760, 60 + i * 80, E.out); }
  // the track it leaves
  const len = out - 14, tr = add(`<path d="M14 31.2H${out.toFixed(0)}" pathLength="100" fill="none" stroke="#7d6546" stroke-width="2.4" stroke-dasharray="100"/>`, back).firstChild; tr.style.strokeDasharray = '100'; tr.style.strokeDashoffset = '100';
  an(tr, [{ strokeDashoffset: 100, opacity: .9, offset: 0, easing: E.in }, { strokeDashoffset: 0, opacity: .9, offset: .454, easing: E.out }, { strokeDashoffset: 0, opacity: 0, offset: 1 }], 1400, T * .27, E.line);
  return T;
} };

// The moving logo and the way home. One drawing layer over the page: it takes no taps, moves nothing on the page and is gone when it ends.
// In the page: <button data-lp="logo"> round the logo's <svg>, <button data-lp="name"> round the app's name. See README.md.
const EASE = { out: 'cubic-bezier(.2,.8,.2,1)', in: 'cubic-bezier(.6,0,.9,.4)', io: 'cubic-bezier(.45,0,.4,1)', back: 'cubic-bezier(.3,1.5,.5,1)', line: 'linear' };
const NS = 'http://www.w3.org/2000/svg';
const COPY = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'display', 'shape-rendering'];
let opt = {}, now = null, presses = 0;

const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.right > 0 ? r : null; };
const markOf = (b) => [...b.querySelectorAll('svg')].find((s) => visible(s)) || null;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || (({ motion, effects }) => motion === 'off' || effects === 'off')(document.documentElement.dataset) || document.documentElement.classList.contains('nomotion') || !!opt.still?.();
const el = (name, at = {}) => { const e = document.createElementNS(NS, name); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); return e; };

/** A copy of the logo that keeps today's colours, whatever theme gave them. */
function copyOf(svg) {
  const g = el('g'); for (const c of svg.childNodes) if (c.nodeType === 1) g.append(c.cloneNode(true));
  const from = [...svg.querySelectorAll('*')], to = [...g.querySelectorAll('*')];
  from.forEach((f, i) => {
    const s = getComputedStyle(f), t = to[i].style, busy = f.getAnimations().length > 0;
    for (const p of COPY) t.setProperty(p, s.getPropertyValue(p));
    if (!busy) { t.opacity = s.opacity; t.strokeDasharray = s.strokeDasharray; }
    t.setProperty('animation', 'none', 'important'); t.setProperty('transition', 'none', 'important');
  });
  return g;
}

export function stopLogo() {
  if (!now) return; const n = now; now = null;
  clearTimeout(n.timer); for (const a of n.anims) { try { a.cancel(); } catch { /* gone */ } }
  n.stage.remove(); delete document.documentElement.dataset.lpOn;
}
/** Where the logo stands now; the layer goes with it. False when it is no longer there or something lies over it. */
function place(first) {
  if (!now) return false; const n = now;
  let b = n.button; if (!b.isConnected) b = n.button = [...document.querySelectorAll('[data-lp="logo"]')].find(visible) || b;
  const svg = b.isConnected && markOf(b), r = svg && svg.getBoundingClientRect(); if (!r) return false;
  const over = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!first && !(over && b.contains(over))) return false;
  n.cam.setAttribute('transform', `translate(${r.left} ${r.top}) scale(${n.k}) translate(${-n.vb.x} ${-n.vb.y})`); return true;
}

/** While it plays: it follows the bar, and stops when the page is hidden, turned, or something opens over the logo. */
let watching = false;
function watch() {
  if (watching) return; watching = true; const check = () => { if (now && !place()) stopLogo(); };
  addEventListener('scroll', check, { passive: true, capture: true }); addEventListener('click', () => { if (now) requestAnimationFrame(check); }, true);
  addEventListener('resize', stopLogo); addEventListener('pagehide', stopLogo); document.addEventListener('visibilitychange', () => { if (document.hidden) stopLogo(); });
}
/** Plays the logo in this button from its start. A second press starts it again. */
export function playLogo(button = [...document.querySelectorAll('[data-lp="logo"]')].find(visible)) {
  watch(); stopLogo(); const svg = button && markOf(button); if (!svg || document.hidden || !svg.animate) return false;
  if (calm()) { svg.animate({ opacity: [1, 0.55, 1] }, { duration: 260 }); return true; }   // no movement: one short dim says that the press landed
  const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, vb = v && v.width ? { x: v.x, y: v.y, w: v.width, h: v.height } : { x: 0, y: 0, w: r.width, h: r.height };
  const k = r.width / vb.w, W = document.documentElement.clientWidth, H = Math.min(innerHeight, Math.round(r.bottom + (SCENE.below ?? 2.4) * r.height));
  const stage = el('svg', { width: W, height: H, 'aria-hidden': 'true', focusable: 'false' });
  stage.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden;pointer-events:none;z-index:9999;margin:0;contain:strict;display:block`;
  const cam = el('g'), back = el('g'), m = copyOf(svg), front = el('g'); cam.append(back, m, front); stage.append(cam);
  document.documentElement.append(stage); document.documentElement.dataset.lpOn = '';
  const n = now = { button, stage, cam, k, vb, anims: [], timer: 0 }; place(true);
  const nameEl = [...document.querySelectorAll('[data-lp="name"]')].find(visible), nr = nameEl?.getBoundingClientRect();
  const X = (px) => (px - r.left) / k + vb.x, Y = (px) => (px - r.top) / k + vb.y, hour = new Date().getHours();
  const kit = {
    m, E: EASE, vb, k, press: presses++, hour, night: hour >= 18 || hour < 5,
    box: { l: X(0), t: Y(0), r: X(W), b: Y(H) }, name: nr ? { l: X(nr.left), r: X(nr.right), t: Y(nr.top), b: Y(nr.bottom) } : null,
    $: (s) => m.querySelector(s), $$: (s) => [...m.querySelectorAll(s)],
    /** One movement: one per element and property. at and ms in milliseconds. The easing is for each step between two frames, never for the whole, so an offset is a real moment. */
    an(e, frames, ms, at = 0, ease = EASE.io, more) { const f = Array.isArray(frames) ? frames.map((x) => ({ easing: ease, ...x })) : { easing: ease, ...frames }, a = e.animate(f, { duration: ms, delay: at, fill: 'both', ...more }); n.anims.push(a); return a; },
    pin(e, x, y) { e.style.transformBox = 'view-box'; e.style.transformOrigin = `${x}px ${y}px`; return e; },
    /** A group round these parts, in their place, so that they can move together. */
    group(...parts) { const g = el('g'); parts = parts.flat().filter(Boolean); parts[0].before(g); g.append(...parts); return g; },
    add(html, where = front) { const g = el('g'); g.innerHTML = html; where.append(g); return g; }, back, front,
    /** The logo comes closer and goes back. It stays inside the screen. */
    zoom(e, s, ms, inAt = 0.14, outAt = 0.84) {
      const cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2, dx = Math.max(0, X(3) - (cx - vb.w / 2 * s)), dy = Math.max(0, Y(3) - (cy - vb.h / 2 * s)), far = `translate(${dx}px,${dy}px) scale(${s})`;
      kit.pin(e, cx, cy); return kit.an(e, [{ transform: 'none', easing: EASE.out }, { transform: far, offset: inAt }, { transform: far, offset: outAt, easing: EASE.io }, { transform: 'none' }], ms, 0, EASE.line);
    },
  };
  let ms = 0; try { ms = SCENE.play(kit); } catch (err) { console.warn('logo', err); stopLogo(); return false; }   // a drawing that changed never costs the logo
  n.timer = setTimeout(stopLogo, ms + 20); return true;
}

// ---- a quick box on a page (keep: a selector for boxes that stand once on their page, never one that belongs to a card, a person or a question) ----
const typed = new Map(); let held = [], asked = 0;
const sign = (f) => [f.id, f.className, f.placeholder, f.getAttribute('aria-label')].join('|');
function holdTyped() {
  document.activeElement?.blur?.();   // a field that saves when you leave it saves now
  if (opt.keep) for (const [f, v] of typed) if (f.isConnected && f.value === v && v && f.getClientRects().length) held = [...held.filter((x) => x.s !== sign(f)), { s: sign(f), v }];
  typed.clear();
}
function giveBack() {
  if (held.length) for (const f of document.querySelectorAll(opt.keep)) { if (f.value || !f.getClientRects().length) continue; const i = held.findIndex((x) => x.s === sign(f)); if (i < 0) continue; f.value = held.splice(i, 1)[0].v; f.dispatchEvent(new Event('input', { bubbles: true })); }
}

function press(e) {
  const b = e.target.closest?.('[data-lp]');
  if (!b) { if (held.length) setTimeout(giveBack, 80); return; }
  if (b.dataset.lp === 'logo') { playLogo(b); return; }
  if (b.dataset.lp !== 'name') return;
  e.preventDefault(); if (now) stopLogo();
  if (opt.atHome?.()) { (opt.top || (() => scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' })))(); return; }
  const open = Date.now() - asked > 6000 && opt.unsaved?.(); if (open) { asked = Date.now(); e.stopImmediatePropagation(); opt.tell?.(open); return; }   // words that only live on this page: say so, a second press leaves
  holdTyped(); opt.home?.();
}
/** home: opens the app's home page. unsaved: a sentence when something typed here would be lost, shown by tell. atHome: true when it is open (then the name goes to its top). still: true when the app's own motion switch is off. */
export function startLogoPlay(o = {}) {
  const again = !!opt.home; opt = o; if (again) return;
  document.addEventListener('click', press, true);
  document.addEventListener('input', (e) => { if (e.isTrusted && opt.keep && e.target.matches?.(opt.keep)) typed.set(e.target, e.target.value); }, true);
  addEventListener('popstate', () => setTimeout(giveBack, 80));
}
