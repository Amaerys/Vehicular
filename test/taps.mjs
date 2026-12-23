// 2.3, few taps: a fill-up from the keyboard alone (litres or money), "Renewed ✓" with the date worked out, sheets that stay above the
// keyboard, and a start on a weak signal. Made-up data only.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { chromium, serve, page, root, sleep, checker } from './helpers.mjs';
import { state, shifts } from './fixture.mjs';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const { server, url } = await serve(), browser = await chromium.launch(), { check, bad } = checker();

const S = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('autolime.state.v1'))), focus = (p) => p.evaluate(() => document.activeElement?.getAttribute('aria-label') || '');
const time = '2026-11-26T21:15:00+03:00';
console.log('at the pump');
{
  const { p, ctx, errors } = await page(browser, { width: 384, height: 832, time, seed: state, shifts }); await p.goto(url); await sleep(700);
  await p.click('.cl-act:has-text("Fuel")'); await sleep(300); check(await focus(p) === 'Litres', 'Fuel: the litres are ready to type');
  await p.keyboard.type('43'); await p.keyboard.press('Enter'); check(await focus(p) === 'Paid (SAR)', 'Enter goes to the money'); await p.keyboard.type('100.19'); await p.keyboard.press('Enter'); check(await focus(p) === 'Odometer (km)', 'then the odometer');
  await p.keyboard.type('49950'); await p.keyboard.press('Enter'); await sleep(400); let c = (await S(p)).cars.car1, f = c.fuel.at(-1);
  check(f.litres === 43 && f.cost === 100.19 && f.km === 49950 && f.full && c.odo === 49950 && !(await p.locator('.sheet').count()), 'and the last Enter saves it');
  await p.click('.cl-act:has-text("Fuel")'); await sleep(300); await p.fill('.sheet input[aria-label="Paid (SAR)"]', '50'); check(/≈ 21\.46/.test(await p.locator('.sheet input[aria-label=Litres]').getAttribute('placeholder')), 'only the money typed: the litres follow from the last price');
  await p.click('.sheet .btn.primary'); await sleep(400); f = (await S(p)).cars.car1.fuel.find(x => x.cost === 50); check(f?.litres === 21.46 && /about 21\.46 L/.test(await p.locator('.toast').last().innerText()), 'saved, and it says the litres are worked out');
  await p.click('.toast button:has-text("Undo")'); await sleep(400); check((await S(p)).cars.car1.fuel.length === state.cars.car1.fuel.length + 1, 'Undo takes it off');
  await p.click('.cl-act:has-text("Fuel")'); await sleep(300); await p.click('.sheet .btn.primary'); check(/How many litres/.test(await p.locator('.sheet .err').innerText()), 'nothing typed: it asks'); await p.keyboard.press('Escape'); await sleep(400);
  console.log('a paper renewed');
  await p.click('nav.tabs button[data-view=papers]'); await sleep(300); await p.click('#view-papers details:has-text("Renew: Fahas") button:has-text("Renewed ✓")'); await sleep(300);
  check(await p.inputValue('.sheet input[type=date]') === '2027-12-10' && /10\/12\/2027/.test(await p.locator('.sheet .btn.primary').innerText()), 'the fahas: a year on, and the button says the date');
  await p.click('.sheet .btn.primary'); await sleep(400); check((await S(p)).cars.car1.fahas === '2027-12-10' && !(await p.locator('#view-papers details:has-text("Renew: Fahas")').count()), 'saved: the renewal card is gone');
  await p.click('#view-papers details:has-text("Renew: Insurance") summary').catch(() => {}); await sleep(300); if (!(await p.locator('#view-papers details:has-text("Renew: Insurance") button:has-text("Renewed ✓")').isVisible())) await p.click('#view-papers details:has-text("Renew: Insurance") summary');
  await p.click('#view-papers details:has-text("Renew: Insurance") button:has-text("Renewed ✓")'); await sleep(300); await p.click('.sheet .btn.primary'); await sleep(400); c = (await S(p)).cars.car1;
  check(c.insurance === '2027-12-20' && c.ins.start === '2026-12-20' && c.ins.policy === state.cars.car1.ins.policy, 'the insurance: a new period, the policy kept');
  await p.click('#view-papers details:has-text("Renew: Driving licence") summary'); await sleep(300); await p.click('#view-papers details:has-text("Renew: Driving licence") button:has-text("Renewed ✓")'); await sleep(300);
  await p.click('.sheet .btn.primary'); check(/Until when/.test(await p.locator('.sheet .err').innerText()), 'the licence comes in several lengths: it never guesses');
  await p.click('.sheet .chip:has-text("5 years")'); await p.click('.sheet .btn.primary'); await sleep(400); let s = await S(p); check(s.settings.driver.licence === '2032-01-10' && s.settings.driver.issued === '2016-09-04', '5 years more, the rest of the licence kept');
  await p.click('.toast button:has-text("Undo")'); await sleep(400); check((await S(p)).settings.driver.licence === '2027-01-10', 'Undo puts the old date back');
  check(!errors.length, `no page errors ${errors.slice(0, 2).join(' | ')}`); await ctx.close();
}

console.log('the keyboard');
{
  const { p, ctx, errors } = await page(browser, { time, seed: state, shifts }); await p.goto(url); await sleep(600);
  check(/interactive-widget=resizes-content/.test(await p.locator('meta[name=viewport]').getAttribute('content')), 'the page gives the keyboard its room, so a sheet’s Save stays above it');
  await p.setViewportSize({ width: 390, height: 470 }); await sleep(200);
  check(!(await p.locator('nav.tabs').isVisible()), 'with the keyboard up the tabs step aside');
  await p.evaluate(() => [...document.querySelectorAll('.cl-act')].find(b => /Fuel/.test(b.textContent)).click()); await sleep(300);
  const see = await p.evaluate(() => { const b = document.querySelector('.sheet .btn.primary').getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; }); check(see, 'Save is in view above the keyboard');
  await p.keyboard.press('Escape'); await sleep(400);
  await p.setViewportSize({ width: 390, height: 844 }); await sleep(200); check(await p.locator('nav.tabs').isVisible(), 'and come back after it');
  check(!errors.length, `no page errors ${errors.slice(0, 2).join(' | ')}`); await ctx.close();
}

console.log('a weak signal: the start does not wait for every file in turn');
{
  let hang = false;
  const srv = http.createServer((q, r) => { if (hang) return; let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(fs.readFileSync(f)); }).listen(0);
  await new Promise(r => srv.on('listening', r)); const at = `http://localhost:${srv.address().port}/`, ctx = await browser.newContext({ timezoneId: 'Asia/Riyadh' }), p = await ctx.newPage();
  await ctx.route(/fonts\.(googleapis|gstatic)\.com|accounts\.google\.com/, r => r.fulfill({ status: 200, body: '' }));
  await p.goto(at); await p.evaluate(() => navigator.serviceWorker.ready); await sleep(1000); await p.goto(at); await sleep(1000);
  hang = true; const t0 = Date.now(); await p.goto(at, { waitUntil: 'commit' }); await p.waitForSelector('section.view.active h1', { state: 'attached', timeout: 60000 }); const ms = Date.now() - t0;
  check(ms < 6000, `the server hangs: the app is up from the saved copy after ${(ms / 1000).toFixed(1)} s (one wait, not one per import level)`);
  await ctx.close(); srv.closeAllConnections(); srv.close();
}
await browser.close(); server.close();
console.log(bad() ? `\n${bad()} FAILED` : '\nall passed'); process.exit(bad() ? 1 : 0);
