// Vehicular service worker: the app starts from this device, at once and whole. A release is fetched in the background, checked file by
// file against the list below, and takes over only when all of it is here: a start never mixes two releases (in the minute after a deploy
// Cloudflare may still answer with old files beside new ones; Sudachi once showed an empty screen for it).
const CACHE = 'autolime-50902b5dc2';
const FONTS = 'autolime-fonts-v1';   // kept across releases: font files are immutable, no need to fetch them again
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@500;600;700&family=Manrope:wght@500;600;700;800&family=Noto+Kufi+Arabic:wght@500;700&family=Pixelify+Sans:wght@500;700&display=swap';   // the same address as in index.html
// Every file of the app and the start of its SHA-256 (scripts-bump.sh writes this line). The page is ./ and never index.html: Cloudflare
// answers /index.html with a redirect (308) to /, and a cached redirect cannot open the app offline. It has no sum, because a proxy may add to it; it must carry the release's name instead.
const FILES = { './': 'has:content="50902b5dc2"', './css/app.css': 'd0ce426f53243e5b', './js/anatomy.js': '90c6d7f839458ef7', './js/app.js': '2ed398e38ff0d446', './js/backup-check.js': '81d58d8249f65fd0', './js/camry.js': 'c7526f2399e8e56a', './js/car-art.js': '29ab0aa8108772bc', './js/car.js': 'ef0e82c47e93285b', './js/carcare.js': '89e965c09460c5c8', './js/checkin.js': '1f1db397f2efb5b7', './js/citrus-in.js': 'ce96afd7f4fe3a1e', './js/cloudparts.js': 'fdaa961408f68e46', './js/custom.js': '9c2ad9a42accc7e8', './js/devstore.js': '5d6fad6995886fe7', './js/dials.js': '6ac5e0488cd10c5a', './js/extras.js': '4fd3c8a07f1f0ace', './js/feedback.js': '667c025658a58148', './js/garage.js': 'aa769236bd79087d', './js/google.js': '325993ba2b83dc59', './js/hub.js': '5464a8699926fdf2', './js/life.js': '0e8d7ead5dc95b3e', './js/lights.js': '06c45c23ff6e905e', './js/logoplay.js': '8b17dcb1bb363941', './js/migrate.js': '7432860ab8636920', './js/money.js': '373bc77b4a30aa1f', './js/noises.js': 'a3b763962292821c', './js/obd.js': '1a769716691afc37', './js/papers.js': '795282fa42ace80d', './js/pdftext.js': '20e7d1fbb01e3a66', './js/photos.js': '64668ee7abc9e9ba', './js/policy.js': '587c2286297e4310', './js/quiet.js': '25d0aa0385c4a6a0', './js/roster.js': 'e1ba322e9d2ddfba', './js/saudi.js': 'fd647df2547df9bf', './js/seventies.js': '179cf1232fa213bc', './js/stage.js': '6c8639470ed88fc4', './js/store-alerts.js': 'c66f9c1c1e4f9738', './js/store.js': '3606e898403219e3', './js/symbols.js': 'c5c1ff6d7666da5c', './js/syncsign.js': 'a80be6493abc0e82', './js/trip.js': '4d0d8b21f3c35228', './js/turn.js': '62ac75caaf7443a8', './js/typing.js': 'fca2cc5729bd3552', './js/ui-checkin.js': '5d5e50dbfd695376', './js/ui-dash.js': '5dd3ed9668063449', './js/ui-extras.js': '631d3a76f2a5f953', './js/ui-fuel.js': '15d6a2fdb9d0d122', './js/ui-garage.js': '4f71380f9d898b89', './js/ui-hero.js': 'f193bf34543eafb5', './js/ui-kit.js': 'f31883539d1221a7', './js/ui-know.js': '4638b0d6cf3bd32e', './js/ui-lights.js': 'f3fc8ece64f52cff', './js/ui-papers.js': '2371664fe5fa96b8', './js/ui-service.js': 'ef24f4d9b7af305b', './js/ui-sheets.js': 'ff772ce1736c4799', './js/ui-trip.js': '32a52edc2fc8d75c', './js/updates.js': 'e595e5adcbd13b09', './js/util.js': '183dadff5dd5cafe', './js/weather.js': '6d88ebaf55fe1efe', './icons/icon-192.png': 'd645e22630639d8c', './icons/icon-512-maskable.png': 'f19587bed50cff0e', './icons/icon-512.png': '372676596127f7ec', './icons/icon.svg': '8cba0294d072b7cb', './manifest.webmanifest': '7c51e73e4e603ae1' };
const TRIES = 6, PAUSE = 1500;
const here = new URL('./', self.location.href), keyOf = (url) => './' + new URL(url, here).pathname.slice(here.pathname.length);
const isApp = (u) => /^\.\/(index\.html)?$/.test(keyOf(u.href));
const isFont = (u) => u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
const sum = async (buf) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
// a sum, or 'has:…': words that must be in it (the page carries its release in a meta line)
const right = async (res, want) => !want || (want.startsWith('has:') ? (await res.clone().text()).includes(want.slice(4)) : (await sum(await res.clone().arrayBuffer())) === want);

/** One file of this release: from an older cache when it did not change, else from the network, again and again until it is the right one. */
async function get(url, want, old) {
  if (want) for (const c of old) { const r = await c.match(url); if (r && await right(r, want)) return r; }
  for (let i = 0; ; i++) {
    try { const r = await fetch(url, { cache: 'no-cache' }); if (r.ok && !r.redirected && await right(r, want)) return r; } catch {}
    if (i + 1 >= TRIES) throw new Error(`This release is not complete yet: ${url}`);
    await new Promise(res => setTimeout(res, PAUSE * (i + 1)));
  }
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const names = (await caches.keys()).filter(k => k.startsWith('autolime-') && k !== FONTS && k !== VENDOR && k !== CACHE), old = await Promise.all(names.map(k => caches.open(k)));
    const all = await Promise.all(Object.entries(FILES).map(async ([url, want]) => [url, await get(url, want, old)]));   // one that is missing: the install fails, the old release stays, and the next start tries again
    const c = await caches.open(CACHE); for (const [url, r] of all) await c.put(url, r);
    await cacheFonts();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('autolime-') && k !== CACHE && k !== FONTS && k !== VENDOR).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// The open page says when: it has finished starting and nothing is being typed (updates.js).
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });

// Fonts: fetch the stylesheet (Google returns the right formats for this browser), cache it, and precache the latin
// font files it names; other subsets are cached the first time a page needs them. Best effort: never fails the install.
async function cacheFonts() {
  try {
    const c = await caches.open(FONTS), res = await fetch(FONT_CSS, { mode: 'cors', credentials: 'omit' }); if (!res.ok) return;
    await c.put(FONT_CSS, res.clone()); const css = await res.text(), urls = [];
    for (const m of css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*{[^}]*?url\(([^)]+)\)/g)) if (m[1] === 'latin') urls.push(m[2].replace(/['"]/g, ''));
    if (!urls.length) for (const m of css.matchAll(/url\(([^)]+)\)/g)) urls.push(m[1].replace(/['"]/g, ''));   // no subset comments: take all
    await Promise.all([...new Set(urls)].map(async u => { if (!(await c.match(u))) { const r = await fetch(u, { mode: 'cors', credentials: 'omit' }); if (r.ok) await c.put(u, r); } }));
  } catch { /* offline at install time: fonts get cached on first online use instead */ }
}
// Fonts: cache first (they never change at a given URL); the stylesheet is refreshed in the background so a new font version arrives next time.
async function fontResponse(req) {
  const c = await caches.open(FONTS), hit = await c.match(req, { ignoreVary: true });
  const fromNet = () => fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; });
  if (hit) { if (new URL(req.url).hostname === 'fonts.googleapis.com') fromNet().catch(() => {}); return hit; }
  return fromNet().catch(() => Response.error());
}
// The app itself: this release's files from this device; the network only when one is gone. Whatever the address says (?do=…), the page is
// asked for without its query, so nothing in it reaches a server.
async function shellResponse(key) {
  const c = await caches.open(CACHE), hit = await c.match(key); if (hit) return hit;
  try { const r = await fetch(new Request(key)); if (r.ok && !r.redirected && await right(r, FILES[key])) await c.put(key, r.clone()); return r; } catch { return Response.error(); }
}
// The PDF reader (docs/vendor, 1.7 MB) is only for an insurance PDF: kept from the first time it is used, across releases (its files never change).
const VENDOR = 'autolime-vendor-v1';
async function vendorResponse(req) {
  const c = await caches.open(VENDOR), hit = await c.match(req); if (hit) return hit;
  const r = await fetch(req); if (r.ok && !r.redirected) await c.put(req, r.clone()); return r;
}
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url); if (req.method !== 'GET') return;
  if (isFont(url)) return e.respondWith(fontResponse(req));
  if (url.origin !== location.origin) return;   // Google APIs, sign-in: straight to the network
  if (keyOf(req.url).startsWith('./vendor/')) return e.respondWith(vendorResponse(req));
  const key = req.mode === 'navigate' && isApp(url) ? './' : keyOf(req.url); if (key in FILES) e.respondWith(shellResponse(key));
});
