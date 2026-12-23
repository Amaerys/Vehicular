// The logo and the name at the top: the name goes to the Dash from every tab, the logo stays where it is, and nothing saved changes.
//   JSDOM_DIR=<folder with jsdom> node test/logo.mjs
import { boot, wait, $, $$, press, ok, done } from './dom.mjs';
const { seed, shifts } = await import('./lab/seed.js'), at = '2026-12-24T09:30:00+03:00', S0 = seed('known', new Date(at));
await boot({ time: at, width: 412, store: { 'autolime.state.v1': S0, 'autolime.shifts': shifts() } });
const view = () => document.documentElement.dataset.view, saved = () => localStorage.getItem('autolime.state.v1');
for (const where of ['.topbar', '.rail-brand']) {
  const logo = $(`${where} [data-lp="logo"]`), name = $(`${where} [data-lp="name"]`);
  ok(`${where}: both are buttons with a name`, logo?.type === 'button' && name?.type === 'button' && logo.getAttribute('aria-label') && name.getAttribute('aria-label'));
  ok(`${where}: the parts the act moves are in the logo`, ['.tyre', '.tread', '.well', '.slick', '.cap'].every(s => logo.querySelector(s)) && logo.querySelectorAll('.lug').length === 5);
  for (const v of ['service', 'fuel', 'papers', 'trip', 'garage']) {
    await press($(`nav.tabs button[data-view="${v}"]`)); await wait(20); const was = saved();
    await press(logo); await press(logo); ok(`${where}: the logo stays on ${v}`, view() === v, view());
    await press(name); await wait(20); ok(`${where}: the name goes home from ${v}`, view() === 'dash' && $('#view-dash.active') && $$('section.view.active').length === 1, view());
    ok(`${where}: nothing saved changed on ${v}`, saved() === was);
  }
  await press(name); ok(`${where}: on the Dash the name stays there`, view() === 'dash');
}
ok('no drawing is left behind', !document.documentElement.hasAttribute('data-lp-on'));
done('logo');
