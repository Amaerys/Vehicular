// The car, drawn: an ordinary four-door saloon seen from the side, in flat printed tones of its own colour (own drawing, no maker's
// badge). Three layers: the body, the glass and lights, and what is inside it (the X-ray), where every part is a group that carries
// data-part and lights up by its state. Pure: strings of SVG in a 400 × 140 box, wheels on the ground at y = 132.

const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), [x, y] = [p(a), p(b)]; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
/** Seven printed tones from one paint colour, tinted by the light it stands in. */
export function paint(base = '#8ec5f2', { light = '#fff3dc', shade = '#1b2f55', dim = 0 } = {}) {
  const b = mix(base, shade, dim);
  return { hi: mix(b, light, .62), top: mix(b, light, .3), mid: b, low: mix(b, shade, .3), deep: mix(b, shade, .55), line: mix(b, shade, .74), sill: mix(shade, '#0b0a0c', .45) };
}
const BODY = 'M35 113.5C32 110 30.4 102 30.6 94C30.8 84 32 74 34.6 63C35.4 58.6 38 56.6 43 56.2L80 54.6C98 44.6 122 32.6 150 28.4C178 24.6 208 25 228 30.8C248 37 268 48 286 59.4C314 60.6 342 64.6 357.4 70.4C366 73.8 371 80 372.4 88C373.8 96 373.6 106 370 113L329.4 115.4A27.4 27.4 0 0 0 274.6 115.4L133.4 116.5A27.4 27.4 0 0 0 78.6 115.4Z';
const WELL = 'M133.4 117A27.4 27.4 0 0 0 78.6 117ZM329.4 116A27.4 27.4 0 0 0 274.6 116Z';
const GLASS = 'M101 58.5C115 47.5 133 38.6 154 35.4C176 32.4 204 33 221 38C238 43.4 252 51.6 264 61.4L104 59.6Z';
const wheel = (cx, id) => { const sp = Array.from({ length: 10 }, (_, i) => { const a = i * 36 * Math.PI / 180, b = a + .13, c = a - .13, p = (r, t) => `${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`; return `M${p(4, b)}L${p(14.6, a + .16)}L${p(14.6, a - .16)}L${p(4, c)}Z`; }).join('');
  return `<g transform="translate(${cx} 109)"><circle r="23" fill="#17161b"/><circle r="20.6" fill="none" stroke="#2c2a31" stroke-width="1.2"/><g class="cw" data-w="${id}"><circle r="16.6" fill="#3a3940"/><path d="${sp}" fill="#dfe3e8"/><circle r="16" fill="none" stroke="#eef1f4" stroke-width="1.8"/><circle r="4.6" fill="#eef1f4"/><circle r="2" fill="#8d939c"/></g></g>`; };

/** The outside. opts: { p: paint(), glass, night (lamps on), dust 0-1, doors } */
export function body({ p = paint(), glass = '#22384f', glassHi = '#5c7f9e', night = false, dust = 0 } = {}) {
  return `<g class="car-body"><path d="${WELL}" fill="#0d0c10"/><path d="${BODY}" fill="${p.mid}"/>
<path d="M34.6 63C35.4 58.6 38 56.6 43 56.2L80 54.6C98 44.6 122 32.6 150 28.4C178 24.6 208 25 228 30.8C248 37 268 48 286 59.4C314 60.6 342 64.6 357.4 70.4C363.6 72.8 368 76.8 370.4 82C344 72.6 302 67.6 262 66.4L100 63.6C74 63.4 52 65 33.4 68.6Z" fill="${p.top}"/>
<path d="M35.2 61C36.2 58 38.6 56.4 43 56.2L80 54.6C98 44.6 122 32.6 150 28.4C178 24.6 208 25 228 30.8C234 32.6 240 35 246 37.8C214 29.6 176 29 148 33.4C124 37.6 104 46.6 85 58.2L46 60Z" fill="${p.hi}"/>
<path d="M286 59.4C314 60.6 342 64.6 357.4 70.4L362 72.6C338 66.8 306 63.8 273 63.4Z" fill="${p.hi}"/>
<path d="M30.7 91C100 83 250 83 373 93.4C373.8 101 373 108 370 113L329.4 115.4A27.4 27.4 0 0 0 274.6 115.4L133.4 116.5A27.4 27.4 0 0 0 78.6 115.4L35 113.5C32 110 30.4 100 30.7 91Z" fill="${p.low}"/>
<path d="M136 101C180 97.6 236 98 271 100.6L274 108.6C250 105.6 170 105.6 134 108.6Z" fill="${p.deep}" opacity=".5"/>
<path d="M133 110.4L275 109.4L274.6 115.4L133.4 116.5Z" fill="${p.sill}"/><path d="M32.4 105.6L79.4 107L78.6 115.4L35 113.5C33.4 111.4 32.8 108.6 32.4 105.6ZM328.6 107.4L372.8 104C372.4 107.6 371.6 110.6 370 113L329.4 115.4Z" fill="${p.sill}"/>
<path d="M56 71.6C130 66.8 250 67.4 330 76.4" fill="none" stroke="${p.line}" stroke-width="1" opacity=".5"/>
<path d="${GLASS}" fill="${glass}"/>
<path d="M120 48.6C131 42.6 142 38 154 36.2C166 34.6 176 34.2 183 34.2L160 60L108 59.4Z" fill="${glassHi}" opacity=".5"/><path d="M196 34.2C205 34.6 214 36 221 38.2C227 40.2 233 42.6 238 45.2L222 60.8L176 60.2Z" fill="${glassHi}" opacity=".36"/>
<path d="M184 33L190 33L194 61L187.4 61ZM121 47.6L124.4 46L131 60L127.4 60Z" fill="${p.line}"/>
<path d="M271 61.6C262 52.6 246 42.4 229 36.4" fill="none" stroke="${p.line}" stroke-width="1.5"/><path d="M100 59.6L265 62" stroke="#e8ecef" stroke-width="1.3" opacity=".85"/>
<path d="M189 62C188 80 190 98 193 110M262 63C268 74 270 88 270 99M127 61C123 72 122 84 128 93" fill="none" stroke="${p.line}" stroke-width="1.1" opacity=".65"/><path d="M58 56.4C57 66 56 72 57 79L51 101" fill="none" stroke="${p.line}" stroke-width=".9" opacity=".45"/><path d="M326 107C330 96 334 90 334 84L330 73" fill="none" stroke="${p.line}" stroke-width=".9" opacity=".45"/>
<path d="M168 71.8H182Q184 71.8 184 73.4T182 74.8H168Q166 74.8 166 73.4T168 71.8ZM242 73H256Q258 73 258 74.6T256 76H242Q240 76 240 74.6T242 73Z" fill="${p.hi}"/>
<path d="M247 53C254 51.6 259 54 260 60.4L247.6 61C245.6 58.4 245.4 55.4 247 53Z" fill="${p.mid}"/><path d="M247 53C254 51.6 259 54 260 60.4L257.6 60.5C256.6 56 252.4 54 246.4 54.6Z" fill="${p.hi}"/>
<path d="M331.4 72.4C346 73 361 76.6 370.6 83L372.2 88.6C362 88.4 350.6 87.6 342 84.2C336.6 82 333.2 77.6 331.4 72.4Z" fill="${night ? '#fff6cf' : '#eef5f9'}"/><path d="M341 77.4C350 77.8 360 80.4 367.6 85.6C358 85.8 347 84.2 341 77.4Z" fill="${night ? '#fffef4' : '#93abbc'}"/>
<path d="M33.4 68L34.4 63.6C42 62.4 50 62 60 62.2C60.4 69 55 76.4 46.4 78.6L31.8 80.4Z" fill="${night ? '#ff3b2f' : '#c9302a'}"/><path d="M32.4 75L49 73C47 76.2 44 78.2 40.6 79.3L31.8 80.4Z" fill="${night ? '#ffb7a8' : '#8f1d1d'}"/>
<path d="M349 97.6L373.4 95.6C373.6 99 373.4 102 373 104L353 105.6C350.4 103.8 349 101 349 97.6Z" fill="#141319"/><path d="M351 100.4L373.4 98.8" stroke="${p.low}" stroke-width=".8"/><circle cx="356.6" cy="102.6" r="1.8" fill="${night ? '#fff6cf' : '#c9d3da'}"/>
${dust > 0 ? `<path d="M30.7 96C70 91 80 92 92 90C108 87 118 92 136 94C190 97 240 96 268 92C290 86 316 86 334 93C350 97 364 98 373.6 99C373.4 105 372.4 109.6 370 113L329.4 115.4A27.4 27.4 0 0 0 274.6 115.4L133.4 116.5A27.4 27.4 0 0 0 78.6 115.4L35 113.5C32 110 30.6 103 30.7 96Z" fill="#c9a063" opacity="${(dust * .42).toFixed(2)}"/><path d="M43 56.2L80 54.6L85 58.2L46 60ZM286 59.4C314 60.6 342 64.6 357.4 70.4L362 72.6C338 66.8 306 63.8 273 63.4Z" fill="#d9b77c" opacity="${(dust * .5).toFixed(2)}"/>` : ''}</g>${wheel(106, 'r')}${wheel(302, 'f')}`;
}
export const OUTLINE = BODY, WINDOWS = GLASS;

// ── what is inside: [id, care items it stands for, name, tap point (x, y), drawing]. The engine sits across the car, the gearbox on
// the far side of it (on the left of the car), so from the side they stand one behind the other; the places are right, the sizes are for a finger.
const spring = (x, y0, y1) => { let d = `M${x - 5} ${y0}`; const n = 5, s = (y1 - y0) / n; for (let i = 0; i < n; i++) d += `L${x + 5} ${(y0 + s * (i + .5)).toFixed(1)}L${x - 5} ${(y0 + s * (i + 1)).toFixed(1)}`; return d; };
export const INSIDE = [
  ['exhaust', ['noises'], 'Exhaust', [205, 116], 'S3:M318 108C306 116 296 116.6 284 116.6H150C140 116.6 134 115 128 113|F:M222 112H252Q255 112 255 115V118Q255 121 252 121H222Q219 121 219 118V115Q219 112 222 112Z|F:M48 103H74Q78 103 78 107V110Q78 114 74 114H48Q44 114 44 110V107Q44 103 48 103Z|S2.4:M128 113C120 100 92 100 78 108M44 109H34'],
  ['tank', ['fuel'], 'Fuel tank', [156, 106], 'F:M142 97H176Q181 97 181 102V107Q181 111 176 111H144Q139 111 138 107L137 102Q137 97 142 97Z|S1.6:M181 100C230 98 280 100 304 90'],
  ['cabin', ['cabinFilter', 'ac'], 'AC and cabin filter', [272, 70], 'F:M262 64H282Q285 64 285 67V80Q285 83 282 83H266Q262 83 261 79L259 68Q259 64 262 64Z|S1.4:M264 68H280M264 72H281M265 76H281'],
  ['engine', ['oil', 'plugs', 'mounts'], 'Engine', [326, 84], 'F:M312 74H338Q341 74 341 77V96Q341 99 338 99H336L334 105Q333 107 331 107H318Q316 107 315 105L313 99H312Q309 99 309 96V77Q309 74 312 74Z|D:M313 78H337V82H313ZM315 86H320V95H315ZM322.6 86H327.6V95H322.6ZM330 86H335V95H330Z|S1.8:M316 74V70.6M322.4 74V70.6M328.6 74V70.6M335 74V70.6'],
  ['gearbox', ['atf'], 'Gearbox', [297, 101], 'F:M288 89H304Q308 89 308 93V105Q308 111 302 111H292Q284 111 284 103V93Q284 89 288 89Z|D:M296 95A5 5 0 1 0 296 105A5 5 0 1 0 296 95Z'],
  ['air', ['airFilter'], 'Air filter', [303, 72], 'F:M293 67H306Q308 67 308 69V78Q308 80 306 80H293Q291 80 291 78V69Q291 67 293 67Z|D:M294 70H305V71.6H294ZM294 73H305V74.6H294ZM294 76H305V77.4H294Z'],
  ['battery', ['battery', 'batteryNew'], 'Battery', [350, 77], 'F:M345 74H356Q357.4 74 357.4 75.4V83Q357.4 84.4 356 84.4H345Q343.6 84.4 343.6 83V75.4Q343.6 74 345 74ZM346 71.6H349V74H346ZM352 71.6H355V74H352Z'],
  ['cooling', ['coolant', 'waterPump'], 'Radiator and coolant', [362, 94], 'F:M358.6 86H364.4Q365.6 86 365.6 87.2V104.8Q365.6 106 364.4 106H358.6Q357.4 106 357.4 104.8V87.2Q357.4 86 358.6 86Z|D:M359 89H364V90.2H359ZM359 92H364V93.2H359ZM359 95H364V96.2H359ZM359 98H364V99.2H359ZM359 101H364V102.2H359Z|S2.4:M357.4 89C350 88 346 86 341 87M357.4 103C350 104 345 103 340 100'],
  ['belt', ['belt'], 'Drive belt', [345, 95], 'S1.8:M344.6 88A3.4 3.4 0 0 1 350 91L348 101A3 3 0 0 1 342.4 100L341.6 91A3.4 3.4 0 0 1 344.6 88Z'],
  ['steer', ['alignment'], 'Steering', [246, 73], 'S2.6:M238.6 62L245.4 80M247 71L282 88L300 98'],
  ['frontsusp', ['shocks', 'arms'], 'Front suspension', [302, 88], `S2.4:${spring(302, 74, 93)}|S3:M302 93V104M285 113L302 109`],
  ['rearsusp', ['shocks', 'arms'], 'Rear suspension', [106, 86], `S2.4:${spring(106, 70, 92)}|S3:M106 92V104M124 113L106 109`],
  ['frontbrake', ['brakes', 'rotors', 'brakeFluid', 'cvBoots', 'bearings'], 'Front brakes', [302, 109], 'R:M302 97.4A11.6 11.6 0 1 0 302 120.6A11.6 11.6 0 1 0 302 97.4Z|F:M308.6 98.8A12.4 12.4 0 0 1 314 107L308.6 107.8A7 7 0 0 0 305.4 103Z|D:M302 105.4A3.6 3.6 0 1 0 302 112.6A3.6 3.6 0 1 0 302 105.4Z'],
  ['rearbrake', ['brakes', 'rotors', 'bearings'], 'Rear brakes', [106, 109], 'R:M106 98.4A10.6 10.6 0 1 0 106 119.6A10.6 10.6 0 1 0 106 98.4Z|F:M99.8 99.6A11.4 11.4 0 0 0 95 107L100 107.8A6.4 6.4 0 0 1 103 103.4Z|D:M106 105.4A3.6 3.6 0 1 0 106 112.6A3.6 3.6 0 1 0 106 105.4Z'],
  ['tyres', ['tyres', 'tyrePressure', 'rotate', 'balancing'], 'Tyres', [122, 125], 'T:M106 86.4A22.6 22.6 0 1 0 106 131.6A22.6 22.6 0 1 0 106 86.4ZM302 86.4A22.6 22.6 0 1 0 302 131.6A22.6 22.6 0 1 0 302 86.4Z'],
];
const layer = (s) => { const i = s.indexOf(':'), k = s[0], w = s.slice(1, i), d = s.slice(i + 1); return k === 'S' ? `<path class="xl" d="${d}" stroke-width="${w}"/>` : k === 'R' ? `<path class="xl" d="${d}" stroke-width="2.2"/>` : k === 'T' ? `<path class="xl" d="${d}" stroke-width="4"/>` : `<path class="${k === 'D' ? 'xd' : 'xf'}" d="${d}"/>`; };
/** The X-ray: the car as a ghost of itself with its parts lit by state. state(id, items) → 'ok' | 'soon' | 'late' | 'unknown'. */
export function xray(state = () => 'unknown', { line = '#8ec5f2' } = {}) {
  return `<g class="car-xray"><path d="${BODY}" fill="${line}" fill-opacity=".09" stroke="${line}" stroke-width="1.2" stroke-opacity=".85"/><path d="${GLASS}" fill="${line}" fill-opacity=".07" stroke="${line}" stroke-width=".9" stroke-opacity=".6"/><path d="M189 34C188 60 188 90 193 110M262 62C268 74 270 88 270 99M127 47C123 72 122 84 128 93" fill="none" stroke="${line}" stroke-width=".7" stroke-opacity=".35"/>
${INSIDE.map(([id, items, name, at, d]) => { const s = state(id, items); return `<g class="xp st-${s}" data-part="${id}">${d.split('|').map(layer).join('')}</g>`; }).join('')}</g>`;
}
