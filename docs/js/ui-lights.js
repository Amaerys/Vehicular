// Garage › Dash lights: the panel's own symbols, red first. One tap: what it asks, what to do now, and the sentence for the garage.
import { h } from './util.js';
import { ctx, copyBtn } from './ui-kit.js';
import { LIGHTS, LEVELS, SRC, symbol } from './lights.js';
import { from } from './ui-know.js';

const TONE = [['red', 'Red', 'Stop when it is safe, then read.'], ['amber', 'Amber', 'Something needs a garage.'], ['green', 'Green and blue', 'Only information.']];
const sym = (l, size) => { const s = h('span', { class: `sym-w ${l.tone} ${l.flash ? 'flash' : ''}` }); s.innerHTML = symbol(l.sym, size); return s; };
export function lightsView() {
  return [h('div', { class: 'lamps wide' }, TONE.map(([t, name, say]) => h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('div', { class: 'title' }, name), h('span', { class: 'tiny dim' }, say)),
    h('div', { class: 'lamp-grid' }, LIGHTS.filter(l => l.tone === t || (t === 'green' && l.tone === 'blue')).map(l => h('button', { class: 'lamp', onClick: () => lightSheet(l.id) }, sym(l, 40), h('b', {}, l.name), h('small', { class: `lv-${l.level}` }, LEVELS[l.level][0]))))))),
    h('div', { class: 'card tight small muted wide' }, 'All of them light up for a moment when you turn the car on. One that never lights up then has a dead bulb or a fault, and that matters for the red ones.')];
}
export function lightSheet(id) {
  const l = LIGHTS.find(x => x.id === id); if (!l) return;
  const verdict = (level) => h('div', { class: `verdict ${level}` }, h('b', {}, LEVELS[level][0]), h('span', {}, LEVELS[level][1]));
  const out = h('div'), body = h('div', {}, verdict(l.level), h('div', { class: 'small', style: { margin: '10px 0' } }, l.means), h('ol', { class: 'steps' }, l.now.map(x => h('li', {}, x))));
  const { box, close } = ctx.sheet([h('h2', { class: 'lamp-h' }, sym(l, 46), l.name),
    l.ask ? h('div', { class: 'ask-1' }, h('b', {}, l.ask.q), h('div', { class: 'row', style: { marginTop: '8px' } }, [['yes', 'Yes'], ['no', 'No']].map(([k, t]) => h('button', { class: 'btn grow', onClick: (e) => { for (const b of e.currentTarget.parentNode.children) b.classList.toggle('primary', b === e.currentTarget); const a = l.ask[k]; out.replaceChildren(verdict(a.level), h('div', { class: 'small', style: { marginTop: '8px' } }, a.text)); body.hidden = k === 'yes'; } }, t))), out) : null,
    body, l.ar ? h('div', { class: 'say-box' }, h('div', { class: 'ar', lang: 'ar', dir: 'rtl' }, l.ar), copyBtn(l.ar, 'Arabic')) : null, from(SRC, l.src),
    h('div', { class: 'row wrap sh-foot' }, l.level === 'info' ? null : h('button', { class: 'btn', onClick: () => { close(); ctx.go('garage', 'codes'); } }, 'Look up a code'), h('button', { class: 'btn primary grow', onClick: () => close() }, 'Close'))]);
  box.classList.add('lamp-sheet');
}
