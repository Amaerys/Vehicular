// Ready for Cloudflare Pages (vehicular.citrusgrove.dev): the files Pages needs, no old github.io addresses, and the app
// working behind a server that behaves like Pages (/index.html → 308 to /, query kept), including offline from the service worker.
import { chromium, sleep, root } from './helpers.mjs';
import { checker } from './helpers-node.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const { check, bad } = checker();

console.log('the files');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const man = JSON.parse(read('manifest.webmanifest'));
check(man.start_url === './' && man.scope === './' && man.shortcuts.every(s => s.url.startsWith('./?do=')), 'manifest: start and shortcuts open "./" (Pages redirects /index.html)');
check(!/'\.\/index\.html'/.test(read('sw.js')) && /!r\.redirected/.test(read('sw.js')), 'service worker: no index.html in the shell, never caches a redirect');
const hdr = read('_headers'); check(/^\/sw\.js\n\s+Cache-Control: no-cache/m.test(hdr) && /^\/\n\s+Cache-Control: no-cache/m.test(hdr), '_headers: the page and the worker are revalidated on every load');
check(!/Content-Security-Policy|Cross-Origin-Opener-Policy/.test(hdr), '_headers: nothing that would block Google sign-in popups');
const all = []; const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== 'vendor') walk(p); } else if (/\.(js|html|css|webmanifest)$/.test(f)) all.push(p); } }; walk(root);
const old = all.filter(f => /github\.io/.test(fs.readFileSync(f, 'utf8'))).map(f => path.relative(root, f));
check(!old.length, `no github.io addresses left (${old.join(', ')})`);
check(/SITE_URL = 'https:\/\/vehicular\.citrusgrove\.dev\/'/.test(read('js/hub.js')), 'status.json links to vehicular.citrusgrove.dev');
check(/CITRUS_URL = 'https:\/\/citrus\.citrusgrove\.dev\/'/.test(read('js/app.js')) && /https:\/\/broom\.citrusgrove\.dev\//.test(read('js/app.js')), 'links to Citrus and Broom use the new addresses');
const big = []; const sizes = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) sizes(p); else if (fs.statSync(p).size > 25 * 1024 * 1024) big.push(f); } }; sizes(root);
check(!big.length, `every file under Pages' 25 MiB limit (${big.join(', ')})`);

console.log('behind a Pages-like server');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mjs': 'text/javascript' };
let up = true, hits = 0;
const server = http.createServer((req, res) => {
  if (!up) { req.socket.destroy(); return; }
  hits++;
  const [p0, q] = req.url.split('?');
  if (p0 === '/index.html') { res.writeHead(308, { Location: '/' + (q ? '?' + q : '') }); return res.end(); }   // what Pages does
  let p = path.join(root, decodeURIComponent(p0)); if (p.endsWith('/')) p += 'index.html';
  if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': mime[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(p).pipe(res);
});
server.listen(0); await new Promise(r => server.on('listening', r));
const base = `http://localhost:${server.address().port}`;
const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Riyadh' });
const p = await ctx.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message));
await p.goto(base + '/index.html?do=fuel'); await sleep(800);
check(new URL(p.url()).pathname === '/', 'an old /index.html?do= link lands on / (the app then tidies the address)');
check(await p.locator('#view-fuel.active').count() === 1, 'and still opens the Fuel tab (the query survived the redirect)');
const ctl = await p.evaluate(async () => { const r = await navigator.serviceWorker.ready; for (let i = 0; i < 40 && !navigator.serviceWorker.controller; i++) await new Promise(x => setTimeout(x, 100)); return !!r.active && !!navigator.serviceWorker.controller; });
check(ctl, 'the service worker installs and takes over');
await p.goto(base + '/'); await sleep(600);
up = false; await ctx.setOffline(true);
await p.goto(base + '/').catch(() => {}); await sleep(3500);
check(/Vehicular/.test(await p.title()) && await p.locator('nav.tabs').count() === 1, 'offline: the app still opens from the worker');
await p.goto(base + '/?do=papers').catch(() => {}); await sleep(3500);
check(await p.locator('#view-papers.active').count() === 1, 'offline: a ?do= link (home-screen shortcut) still works');
check(!errors.length, `no page errors (${errors.slice(0, 2).join(' | ')})`);
await browser.close(); server.close();
console.log(bad() ? `✗ pages: ${bad()} failed` : '✓ pages: ready for Cloudflare Pages');
process.exit(bad() ? 1 : 0);
