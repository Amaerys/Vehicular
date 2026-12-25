# Vehicular (was Autolime): repair guide

## 1. What it is
The owner's car app: parts due by km or date with the Arabic workshop words, visits and quotes, papers and renewals, fuel and money, road trips, engine codes, noises, and an accident card. Live at https://vehicular.citrusgrove.dev/ (repo Amaerys/Vehicular). Split out of Broom's car tab on 25/11/2026, renamed on 26/11/2026. The old id `autolime` stays in the storage keys, the Drive tag and `status.json` (`app: autolime`), because the owner's data is found by it. In the code Mandarin = Opus, Calamansi = Broom, Sudachi = MyLibrary, Orange = SinSet.

## 2. Map of the code
Plain ES modules in `docs/`, no build step, no dependencies (`docs/vendor/pdfjs` is a kept copy).
- `docs/index.html` (shell, look before first paint, `interactive-widget` keeps sheets above the keyboard), `docs/css/app.css`.
- `docs/js/app.js`: start, tabs, sheets, search, sync loop, calendar, backups, Settings, deep links (`?do=`), `VERSION`.
- Rules without a screen: `carcare.js` (parts, intervals, due dates, fill-ups, `economy`), `car.js` (cars, papers, driver), `papers.js` (renewal steps), `money.js`, `trip.js`, `garage.js` (workshops, quotes), `checkin.js` (questions after a gap), `extras.js` (toolbox), `policy.js` with `pdftext.js` (insurance PDF), `obd.js`, `noises.js`, `anatomy.js`.
- Screens: `ui-dash.js`, `ui-service.js`, `ui-fuel.js`, `ui-papers.js`, `ui-trip.js`, `ui-garage.js`, `ui-checkin.js`, `ui-extras.js`; `ui-sheets.js` holds every sheet (`visitSheet`, `fuelSheet`, `renewSheet`, `carSheet`, `accidentSheet`…); `ui-kit.js` the shared pieces.
- `store.js` (state, clean-up, merge), `devstore.js` (IndexedDB, two slots), `cloudparts.js` (the split on Drive), `google.js` (sign-in and Drive), `photos.js`, `hub.js` (what Citrus reads), `migrate.js` (once, from Broom), `roster.js` (shifts from Opus).
- `docs/sw.js`: offline copy. `tools/icons.mjs` redraws the PNG icons from `docs/icons/icon.svg`. `design/`: logo candidates.
- `docs/js/feedback.js` (24/12/2026, shared by all the apps, the same file everywhere): "Needs a fix or an idea", the last thing in Settings and a row in the hold menus. It keeps a line (and a picture) here and sends it to the owner's own Drive, tag `citrusFeedback`; Claude reads it only when the owner asks. The apps never call Claude. Its key is `autolime.feedback`.

## 3. Run, test, release
- Look at it: `cd docs && python3 -m http.server 8080`, open http://localhost:8080/.
- Test: `bash test/all.sh`. It must pass before every release. Browser tests need Playwright (path at the top of `test/helpers.mjs`), pin the clock and run in Asia/Riyadh. `test/taps.mjs` guards the short paths, `test/cloud.mjs` is the bar for sync, `tools/check-imports.mjs` must stay green.
- No browser on the machine: `JSDOM_DIR=<folder with jsdom> bash test/all.sh` runs the node tests, `test/sw.mjs`, `test/updates.mjs` and the whole app in jsdom (`test/walk.mjs`). To see it in a real browser before a release: push a branch and open https://vehicular.citrusgrove.dev/lab?ref=<commit>&w=390&h=800&seed=known (seeds in `test/lab/seed.js`, made-up cars, its own storage; it cannot touch real data).
- Release: raise `VERSION` in `docs/js/app.js` and `version` in `package.json`, run `sh scripts-bump.sh` (the sum of every file and the cache name in `docs/sw.js`, the release in `docs/index.html`; run it after the last edit, or no device takes the release), commit, push to main. Cloudflare Workers Builds deploys every push to main (Worker `vehicular`, `wrangler.jsonc`; its custom domain is set in the Cloudflare dashboard, not in the file).
- Check: on GitHub open the latest commit and look for the "Workers Builds" check; then Settings in the app shows the version.
- Go back: Cloudflare > the Worker > Deployments > Rollback, or `git revert` and push.
- Seminal upgrades also go in the App Building Master Log (skill: app-master-log). Project docs: `claude/autolime-handoff.md`, `claude/owner-profile.md`, `claude/cloud-model.md`, `claude/drive-layout.md`.

## 4. Data
- Device: localStorage `autolime.state.v1` (`autolime.state.inIdb` set means it lives only in IndexedDB), `autolime.state.v1.bak`, `autolime.state.corrupt.<time>`, `autolime.preRestore`. IndexedDB `autolime` (two slots) and `autolime.photos` (pictures). Others: `autolime.drive.dirty` (waiting to send), `autolime.shifts`, `autolime.hub`, `autolime.ui`, `autolime.ask.skip`, `autolime.google*` and `autolime.drive.*`.
- Drive: the folder tagged `appProperties.citrusApp = autolime`, made once inside the area tagged `citrusArea = life` as "Car - Vehicular" and tagged at once (older ones are "Car - Autolime"; Citrus may move or rename it). In it: `state.json` (core), `records-0.json` to `records-7.json`, `status.json`, `backups/` (newest 14 days and copies before risky steps), `setup.json` (proposals from Claude, applied only on a tap), `photos/<kind>/`. Each file carries `rev` and `h`; only changed parts travel.
- Records: `cars` {name, model, istimara, fahas, insurance (end dates), identity, ins, care {part: {last, lastKm}}, odoLog, fuel [{date, litres, cost, km, full, station}], log (visits with `lines`), plan, trip, trips, tyre, renew, at}, `workshops`, `quotes`, `photos` (the record; the picture is a file), `settings.driver` {licence, issued, type, blood, ice}. `at` is the edit time that decides merges.
- One owner per kind: cars, driver, workshops, quotes and photo records here. Read, never written: Opus `shifts.json` (days off, trip leave) and once Broom's `state.json` (cars and driver, with a backup before and Undo).
- Citrus reads `status.json` (HUB.md contract 2, `drive.byTag`): summary, next, inbox, asks, metrics, `dates` (`hub.js buildDates`), `extra` {car, plan, trip, papers}; with "Tell my other apps" on also supplies, tripPlan, money. Broom shows a card from it. Never the plate, VIN or names.

## 5. Never change
- The id `autolime` anywhere, the storage keys, the folder tags, `PARTS` = 8 and its hash, the contract field names, the Google client id in `store.js`, and the return address (`https://vehicular.citrusgrove.dev/`, listed at Google as an origin and as a redirect address).
- Folders are found by tag, never by path. Never write into another app's folder.
- The repo is public: no plate, VIN, policy number, names or phone numbers. Tests use `test/fixture.mjs` and `test/policy-sample.*` (made up). Real data arrives only through the owner's tap (migration, setup link, setup file).
- Undo everywhere: `ctx.undoTo(before)`.
- No emoji on any screen, in titles, lists or `status.json` (owner, 23/12/2026). Icons in data modules are names from `seventies.js`; an emoji saved in his data is shown through its map and never rewritten.
- Simple by default: an optional feature is a toolbox tool (`extras.js TOOLS`), off unless switched on; never put a new one straight on a main screen.
- UI: plain English, dd/mm/yyyy, metric, SAR, Arabic workshop words beside every part.
- Look, "the garage dashboard" in motor-oil colours, no citrus orange (owner, 26/11/2026). Clean = "the sump" (used-oil black, faint sheen, oil-gold #f5b931 instruments; default), Paper = the workshop manual (cream, grid, oil-brown ink #5a3208), Arcade = 8-bit. Warning lights: soon = violet #a98bff, late = red, OK = green, never the gold. Saira Condensed for numbers, Manrope for text, Noto Kufi Arabic for Arabic. Logo "5A Refined": tyre with tread blocks, oil-slick ring, gold hub with five lug nuts (`design/logos5/A-refined.svg`). Corner fold, fitted peel under titles and pip in oil gold.

## 6. Known traps
- `saveCar` in `car.js` (with `cleanCare` in `carcare.js`) rebuilds a car from known fields: a new field not added there is silently lost.
- Safety wording lives in `lights.js`, `noises.js`, `obd.js`, `life.js`, `camry.js` (WEAK), `carcare.js`, `weather.js`, `extras.js`, `policy.js`. Two files must never give two answers to one situation. Every change to brakes, steering, tyres, heat, fuel, airbags or a level is read by a second, independent reviewer before release; `test/help.mjs` pins what was settled in 3.1. An accident with injuries is 997/911 and 993, not Najm. Don't soften it.
- Coming back after a while: a passed service day and a passed trip are one question each, never red; the odometer is asked for once (a dash photo, kind `odometer`, can be typed later). A long plan can be split (`plan.later`).
- `ITEMS[...].light` jobs (balancing, wipers, wash) never show red and never reach Citrus as alerts.
- Dates worked out from km sit on that week's Sunday in `status.json`, so the calendar is not rewritten every day.
- Fill-ups are sorted by date, then km: a fill-up without km sorts first on its day; its litres count for the stretch its date falls in (since 3.2). Litres may be worked out from the money and the last price (`fuelSheet`).
- `renewSheet` fills in a year for the fahas and the insurance only; the istimara and the licence come in several lengths and are never guessed.
- Photos are shrunk, kept in IndexedDB first and uploaded on the next sync. Only the device that took one can upload it.
- A mass delete from another device (any car, or at least 10 records and a fifth) leaves a copy on Drive and asks at once: bring them back, or keep them removed.
- Cloudflare redirects /index.html to /: the worker, manifest and shortcuts use `./` only, and a redirect is never cached (`test/pages.mjs`). `docs/_headers` must not get a policy that blocks Google's popup.
- The app starts from the device (`docs/sw.js`): a new release is fetched in the background, every file checked against its sum, and it takes over only when nothing is open or being typed (`updates.js`). So a start never waits for the network and never mixes two releases.
- A sheet opened by a tap does not focus a field on touch screens; `fuelSheet` calls `focus()` itself, inside the tap.
- Shared with the family, the same in every app (change it everywhere or nowhere): `docs/js/quiet.js` and the one-line script at the top of `index.html` that hands Google's answer to it. Without that line Vehicular would start a second time inside the hidden frame. `test/quiet.mjs`.
- The one backup in Citrus: `checkBackup` takes Vehicular's part out of a file of `kind: 'family-backup'`, and `?do=restore&file=<Drive id>` opens the usual preview with it. Citrus's `test/family.mjs` runs that against this repo. A collection added to `RECORD_MAPS` in `store.js` must also be in `MAPS` in `backup-check.js`, or a restore loses it.

## 7. If X breaks, look at Y
- Won't sync: Settings > Your data says why; then the sync loop in `app.js` and `loadRemoteState` in `google.js`. Retries after 30 s, 2, 5, 15 min; one tab at a time (lock `autolime-drive`).
- Asks for Google again: `quiet.js` (its first lines say how it works) renews the hour's key by itself; the button at the top says Sign in when only a tap helps. Tokens last an hour and renew on the next tap (`renewOnTap`); installed apps go to Google and back (`redirectMode`). While the shared Google project is in Testing mode, Google itself may end a sign-in after 7 days.
- Shows an old version: was `scripts-bump.sh` run, did the Workers build pass? Then close and reopen the app.
- A release is not taken: the sums in `docs/sw.js` (`FILES`) must match every file; run `scripts-bump.sh` last.
- White screen: a broken screen shows a card with the error; a fully white page is a module that failed to load (`node tools/check-imports.mjs`).
- Lost data: Settings > Daily backups (Drive), Undo restore, `autolime.state.v1.bak`, `autolime.state.corrupt.*`.
- Nothing in Citrus or Broom: `publish()` in `app.js`, `hub.js`; is the folder tagged?
- Photo missing: `photos.js flush`; the record without `file` is still waiting on the phone that took it.

## Changes
- 3.6.0 (25/12/2026): the tablet (Galaxy Tab S8 Ultra, 1480 x 924 CSS px sideways, 924 x 1480 upright, 735 or 985 in split screen): the last block of `app.css`, mostly 900 to 1399 px, so the phone and the monitor keep their page; `turn.js` (the same file as in Citrus, Opus, Sudachi, Broom and MyLibrary) keeps the card in view on turning. Look before a release: `citrus.citrusgrove.dev/lab?app=Vehicular&seed=busy&ref=<pushed commit>`, `against=<commit>` compares.
- 3.4 (23/12/2026): the logo plays (`logoplay.js`, made together with the other apps' logos: do not edit it here), the name goes to the Dash, or to its top when it is open. Two buttons, `data-lp`, in the top bar and in `.rail-brand` on a wide screen. Less motion (Settings > Look, or the phone's own) only dims the logo. The act copies the logo's svg from the page: keep it inline, with its classes. `test/logo.mjs`.
- 3.3 (23/12/2026): the paper fold on a card's corner shrinks it to its title (`foldable` in `app.js`, as in Opus), remembered per device in `autolime.folded`; the fold shows only where it works.
- 3.2 (23/12/2026): takes fuel, services and the odometer typed in Citrus (`citrus-in.js`: contract 1 of `outbox.json`, read only). Each item once: record id `cx-<id>`, ledger `car.x.cx` (also for undone ones, so Undo never lets it come back). What does not fit asks on the Dash; by link (`?do=take`) it is shown filled in and waits for a tap. `?do=open&id=` opens a part, a paper, a fill-up or a visit. The usual amounts save a fill-up in one tap. A fill-up without the odometer now counts in L/100 km (`economy`). New: `test/citrus-in.mjs`.
- 3.1 also takes points 9 and 10 of the family's update rules: opened by a link it never restarts by itself, and a waiting release is let in only when the page is still hidden after 1.2 s.
- 3.1 (23/12/2026): the app knows the car. Service > For life (`life.js`, `ui-know.js`): the next visit in the best order (a suggestion, his list changes only on his tap, with Undo), the visits after it, never, habits, and the once-over of every weak point (`car.x.once`). Garage: dash lights (`lights.js`, own symbols in `symbols.js`), "Something wrong" with leaks, smoke, no start and a flat tyre (`noises.js`), Your Camry (`camry.js`: figures, weak points, two opinions, recalls), At the counter (`saudi.js`: Arabic lines, fair prices with date and source, words, tricks, fahas). Each part's sheet shows its fair price and weak points. `car.x.sticker` is the pressure on his own door sticker. New: `test/help.mjs`.
- 3.0 (23/12/2026): the new look. `ui-hero.js` puts the car on a stage (`stage.js`: seven Saudi places, one a day, in the light of the hour from the real sun and moon; `weather.js`: Open-Meteo for the middle of Riyadh, a switch in Settings > Look), a look inside it (`car-art.js`, parts lit by their state), and a panel laid out like the car's own (`dials.js`). Every emoji is gone: `art()`, `ic()`, `pic()` in `ui-kit.js` draw from `seventies.js` (one source for all apps, never edited here). `test/walk.mjs` fails on an emoji on any screen.
- 2.4 (23/12/2026): sign in from the top button, one sign-in for the family (`quiet.js`), a release is taken whole or not at all (`sw.js`, `updates.js`), the lab page.
- 2.3 (23/12/2026): Fuel opens ready to type, the keyboard's own key walks litres, money, odometer, saved; either number is enough; "Renewed ✓" on each renewal; sheets stay above the keyboard; faster start on a weak signal. `test/taps.mjs`.
- 2.2 (23/12/2026): the calm return (`checkin.js`, `ui-checkin.js`), light jobs, dates for Citrus. `test/checkin.mjs`.

`docs/js/typing.js` is the same file in seven apps (Citrus tests it for all: `../citrus-maxima/test/typing.mjs`): a redraw goes between `holdTyping(el)` and its answer, and every new sheet calls `giveBack(box)`. Change it in all of them or in none.

`docs/js/syncsign.js` (the same file in seven apps, test: `../citrus-maxima/test/sign.mjs`): the sync sign is green only when Drive has everything; a ring means not sent yet, red means the last try failed.
