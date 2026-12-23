// "What does this noise / feeling mean?": guided checks. Pick what you notice, answer one or two questions, and get the
// likely causes in order, how urgent it is, what to check yourself and the Arabic words for the workshop. Each answer links
// to the care items it touches, so "probably the pads" opens the pads. Pure data + helpers (no DOM).

/** A symptom: { id, icon, title, ar (what to tell the workshop), group, ask: [{ q, options: [[id, label]] }], answers: { optionId | '*': result } }
 *  result: { level: stop|soon|watch, causes: [text], check: [text], care: [ids] } */
export const GROUPS = [['brakes', 'Braking', 'stop'], ['ride', 'Bumps, turns and the steering', 'tyre'], ['engine', 'Engine and gearbox', 'wrench'], ['heat', 'Heat, smells and the AC', 'thermometer'], ['start', 'Starting and electrics', 'battery']];

export const SYMPTOMS = [
  { id: 'squeal-brake', group: 'brakes', icon: 'speaker', title: 'Squeal when braking', ar: 'صوت صفير عند الفرامل',
    ask: [{ q: 'Does it squeal on every stop, or only the first ones of the morning?', options: [['always', 'Every stop'], ['morning', 'Only the first few, then it stops']] }],
    answers: {
      always: { level: 'soon', causes: ['The pads’ wear tabs are touching the discs: pads nearly finished (about 3 mm left)', 'Glazed pads or discs'], check: ['Look through the wheel spokes at the pad: less than 3 mm of material means replace.'], care: ['brakes', 'rotors'] },
      morning: { level: 'watch', causes: ['Surface rust on the discs overnight (normal, wears off in a few stops)', 'Dust between pad and disc'], check: ['If it is gone after 3–4 stops, it is nothing.'], care: ['brakes'] } } },
  { id: 'grind-brake', group: 'brakes', icon: 'brakepad', title: 'Grinding or scraping when braking', ar: 'صوت حك عند الفرامل',
    answers: { '*': { level: 'stop', causes: ['Pads worn to the metal: metal on metal, cutting into the discs', 'A stone caught between the disc and its shield'], check: ['Only if the pedal still feels firm: drive slowly, straight to the nearest workshop. If the pedal is soft or the car pulls, don’t drive it, get it towed.', 'The discs usually need replacing too by now.'], care: ['brakes', 'rotors'] } } },
  { id: 'shake-brake', group: 'brakes', icon: 'disc_brake', title: 'Steering wheel shakes when braking', ar: 'رجة في الدركسون عند الفرامل',
    answers: { '*': { level: 'soon', causes: ['Warped or unevenly worn front discs (common after hard braking from high speed)', 'Worn control-arm bushings make it worse'], check: ['Worse when braking from 100+ km/h on the highway than in town = discs.'], care: ['rotors', 'brakes', 'arms'] } } },
  { id: 'soft-pedal', group: 'brakes', icon: 'pedal', title: 'Brake pedal feels soft or goes down further', ar: 'دعسة الفرامل نازلة',
    answers: { '*': { level: 'stop', causes: ['Low brake fluid (a leak, or pads very worn)', 'Air or water in the brake fluid (old fluid boils when hot)', 'Master cylinder'], check: ['Don’t drive it: brakes can fail without more warning. Have it towed.', 'If it happens while driving: pump the pedal, shift down, then ease the parking brake on and pull over.', 'Look at the brake fluid reservoir: below MIN means a leak or worn pads.'], care: ['brakeFluid', 'brakes'] } } },
  { id: 'clunk', group: 'ride', icon: 'hammer', title: 'Clunk or knock over bumps', ar: 'طقطقة عند المطبات',
    ask: [{ q: 'Where does it seem to come from?', options: [['front', 'The front'], ['rear', 'The back'], ['unsure', 'Not sure']] }],
    answers: {
      front: { level: 'soon', causes: ['Sway-bar (stabiliser) links — the most common, and cheap', 'Lower control-arm bushings or ball joints', 'Shock top mounts'], check: ['Over speed bumps slowly: a dull knock = links or bushings; a rattle = links.'], care: ['arms', 'shocks'] },
      rear: { level: 'soon', causes: ['Rear sway-bar links', 'Rear shocks or their mounts', 'Something loose in the boot (spare wheel, jack)'], check: ['Empty the boot and tighten the spare-wheel bolt first.'], care: ['shocks'] },
      unsure: { level: 'soon', causes: ['Sway-bar links', 'Control-arm bushings', 'Shock mounts'], check: ['Ask the workshop to check “the front end” on a lift: links, bushings, ball joints, tie-rod ends.'], care: ['arms', 'shocks'] } } },
  { id: 'bounce', group: 'ride', icon: 'float', title: 'Floats, bounces or dives under braking', ar: 'السيارة تتمايل وتنط',
    answers: { '*': { level: 'soon', causes: ['Worn shock absorbers'], check: ['Push down hard on each corner: more than one bounce, or an oily shock body, means they are done.'], care: ['shocks', 'alignment'] } } },
  { id: 'hum', group: 'ride', icon: 'music', title: 'Humming or droning that rises with speed', ar: 'صوت هدير يزيد مع السرعة',
    ask: [{ q: 'Does it change when you weave gently left and right on an empty road?', options: [['changes', 'Yes, louder one way'], ['same', 'No, it stays the same']] }],
    answers: {
      changes: { level: 'soon', causes: ['A wheel bearing (louder when turning away from the bad side: worse turning right = left bearing)'], check: ['Find it before a long trip: a bearing gets louder over weeks.'], care: ['bearings'] },
      same: { level: 'watch', causes: ['Tyre noise: uneven (cupped) wear from tired shocks or no rotation', 'Road surface'], check: ['Run your hand over the tread: a saw-tooth feel means cupping.'], care: ['rotate', 'shocks', 'tyres'] } } },
  { id: 'click-turn', group: 'ride', icon: 'repeat', title: 'Clicking on full-lock turns', ar: 'طقطقة عند اللف الكامل',
    answers: { '*': { level: 'soon', causes: ['An outer CV joint, usually after its rubber boot tore and let sand in'], check: ['Look behind the front wheels for grease thrown around. A torn boot alone is cheap; a clicking joint means a new axle.'], care: ['cvBoots'] } } },
  { id: 'vibe-speed', group: 'ride', icon: 'balance', title: 'Vibration through the wheel at 100–120 km/h', ar: 'رجة في الدركسون على السرعة',
    answers: { '*': { level: 'soon', causes: ['Wheel balance (a weight fell off)', 'A bent rim or a tyre with a bulge', 'Worn control-arm bushings'], check: ['Before the next highway drive, look at all four tyres. A bulge or a split means change it now: it can burst at speed.', 'Tyres fine? Balance first: it is cheap and fixes most of these.'], care: ['balancing', 'tyres', 'arms'] } } },
  { id: 'pull', group: 'ride', icon: 'pull', title: 'Pulls to one side, or the wheel sits crooked', ar: 'السيارة تسحب على جنب',
    answers: { '*': { level: 'watch', causes: ['Wheel alignment out (after a pothole or kerb)', 'One tyre low', 'A sticking brake calliper (that wheel is hotter than the others after a drive)'], check: ['Check the pressures first, then an alignment with the before/after printout.'], care: ['alignment', 'tyrePressure', 'brakes'] } } },
  { id: 'heavy-steer', group: 'ride', icon: 'tyre', title: 'Steering heavy, loose, or has play', ar: 'الدركسون ثقيل أو فيه خلوص',
    ask: [{ q: 'Which is it?', options: [['loose', 'Loose: it turns before the wheels do'], ['heavy', 'Heavy']] }],
    answers: {
      loose: { level: 'stop', causes: ['Worn tie-rod ends or ball joints', 'Worn steering rack'], check: ['A ball joint that lets go drops the wheel. Don’t take it on the highway: slowly to the nearest workshop, or towed.'], care: ['arms', 'alignment'] },
      heavy: { level: 'soon', causes: ['The electric power steering has cut out (look for its light)', 'Weak battery or alternator', 'Low front tyres'], check: ['Check the front tyre pressures. The car still steers, but it takes both hands at low speed.'], care: ['battery', 'tyrePressure'] } } },
  { id: 'shudder', group: 'engine', icon: 'gear', title: 'Shudder like a rumble strip at 40–70 km/h', ar: 'رجفة خفيفة على سرعة ٤٠–٧٠',
    answers: { '*': { level: 'watch', causes: ['Torque-converter lock-up shudder, known on this Camry’s 6-speed (Toyota bulletins for 2012–2014)', 'Old ATF'], check: ['Light throttle on a flat road brings it on. A drain-and-fill with Toyota ATF WS often helps.'], care: ['atf'] } } },
  { id: 'squeal-start', group: 'engine', icon: 'megaphone', title: 'Squeal from the engine at a cold start or with the AC on', ar: 'صوت صفير من المكينة عند التشغيل',
    answers: { '*': { level: 'soon', causes: ['The drive belt is glazed or loose, or its tensioner is weak'], check: ['Look for cracks across the belt’s ribs. If the belt breaks, the alternator, AC and water pump all stop.'], care: ['belt'] } } },
  { id: 'rattle-cold', group: 'engine', icon: 'chain', title: 'Rattle for a few seconds at a cold start', ar: 'صوت رزرزة عند التشغيل البارد',
    answers: { '*': { level: 'soon', causes: ['Timing-chain tensioner bleeding down (oil drains overnight)', 'Old or low oil', 'A worn timing chain on a high-mileage engine'], check: ['Check the oil level. If it lasts longer than 2–3 seconds or comes back warm, see a workshop.'], care: ['oil'] } } },
  { id: 'rough-idle', group: 'engine', icon: 'engine', title: 'Shaking at idle (worse with the AC on, in Drive)', ar: 'رجة في المكينة وهي واقفة',
    answers: { '*': { level: 'soon', causes: ['Engine mounts worn (the right-side one first)', 'Dirty throttle body', 'A weak spark plug or ignition coil'], check: ['If it shakes much more in Drive than in Park, it is the mounts.'], care: ['mounts', 'plugs'] } } },
  { id: 'rattle-under', group: 'engine', icon: 'exhaust', title: 'Tinny rattle from under the car', ar: 'صوت خشخشة تحت السيارة',
    answers: { '*': { level: 'watch', causes: ['A loose exhaust heat shield (very common)', 'A broken exhaust hanger'], check: ['A workshop fixes it with a clamp in minutes.'], care: [] } } },
  { id: 'hot', group: 'heat', icon: 'thermometer', title: 'Temperature needle climbing', ar: 'حرارة المكينة ترتفع',
    answers: { '*': { level: 'stop', causes: ['Low coolant (a leak: the water pump seeps on this engine)', 'Radiator fan not running', 'Radiator clogged with sand'], check: ['AC off, heater on full, pull over and switch off. Wait at least 30 minutes; never open the radiator cap hot.', 'If it climbs again after a top-up, don’t drive on: an overheated engine is finished in minutes. Have it towed.'], care: ['coolant', 'waterPump'] } } },
  { id: 'sweet', group: 'heat', icon: 'candy', title: 'A sweet smell after driving', ar: 'ريحة حلوة بعد المشوار',
    answers: { '*': { level: 'soon', causes: ['Coolant leaking onto hot parts (water pump, a hose, the radiator)'], check: ['Look for pink crust and a level that drops week to week.'], care: ['coolant', 'waterPump'] } } },
  { id: 'burning', group: 'heat', icon: 'fire', title: 'A burning smell', ar: 'ريحة احتراق',
    ask: [{ q: 'What does it smell like?', options: [['oil', 'Hot oil'], ['rubber', 'Rubber or a hot brake'], ['plastic', 'Electrical / plastic']] }],
    answers: {
      oil: { level: 'soon', causes: ['Oil seeping onto the exhaust (valve-cover gasket, timing cover)', 'Spilled oil from the last change'], check: ['Look for oil spots where you park.'], care: ['oil'] },
      rubber: { level: 'soon', causes: ['A sticking brake (one wheel hot)', 'The handbrake left on', 'A slipping belt'], check: ['Carefully feel near each wheel (not the disc) after a drive: one much hotter = a sticking calliper. Don’t drive on with a smoking wheel.'], care: ['brakes', 'belt'] },
      plastic: { level: 'stop', causes: ['An electrical short'], check: ['Pull over, switch off, everyone out. Don’t drive until it is checked.', 'Smoke or flames: move well away, don’t open the bonnet, call 998 or 911.'], care: [] } } },
  { id: 'petrol', group: 'heat', icon: 'fuel', title: 'Smell of petrol', ar: 'ريحة بنزين',
    answers: { '*': { level: 'stop', causes: ['A fuel leak (hose, injector seal, tank)', 'The fuel cap left loose after filling up'], check: ['Just filled up? Tighten the cap; the smell should go within minutes.', 'Otherwise: don’t start it, no smoking, look for drips under the car, and have it towed. Petrol near a hot exhaust burns.'], care: [] } } },
  { id: 'ac-warm', group: 'heat', icon: 'snow', title: 'AC not cold enough', ar: 'المكيف ما يبرد',
    ask: [{ q: 'When is it worst?', options: [['stopped', 'Stopped in traffic, colder when moving'], ['always', 'All the time'], ['weak', 'Cold but weak airflow']] }],
    answers: {
      stopped: { level: 'soon', causes: ['The condenser is clogged with sand and bugs', 'A radiator fan not working'], check: ['Look through the grille at the condenser fins; a gentle rinse from behind helps.'], care: ['ac'] },
      always: { level: 'soon', causes: ['Low refrigerant: there is a leak', 'Compressor or its clutch'], check: ['Ask for a leak test, not just a top-up.'], care: ['ac'] },
      weak: { level: 'watch', causes: ['A clogged cabin filter'], check: ['Behind the glovebox, five minutes, no tools.'], care: ['cabinFilter'] } } },
  { id: 'slow-crank', group: 'start', icon: 'turtle', title: 'Slow to start, or clicks', ar: 'السيارة ثقيلة في التشغيل',
    answers: { '*': { level: 'soon', causes: ['A tired battery (2–3 years is normal in Saudi heat)', 'Corroded terminals', 'A weak starter'], check: ['A free load test at a battery shop settles it. Clean white-blue crust off the terminals.'], care: ['battery', 'batteryNew'] } } },
  { id: 'dim', group: 'start', icon: 'bulb', title: 'Lights flicker or dim, battery light on while driving', ar: 'الأنوار تضعف ولمبة البطارية',
    answers: { '*': { level: 'soon', causes: ['The alternator isn’t charging', 'The drive belt is slipping or broken'], check: ['Turn off the AC and radio and go straight to a workshop: the battery is running everything now. When it is empty the engine stops and the steering turns heavy.', 'Temperature climbing too? The belt is gone: stop, it drives the water pump.'], care: ['belt', 'battery'] } } },
  { id: 'cel', group: 'start', icon: 'checkengine', title: 'Check-engine light', ar: 'لمبة المكينة',
    ask: [{ q: 'Is the light steady or flashing?', options: [['steady', 'Steady'], ['flash', 'Flashing']] }],
    answers: { flash: { level: 'stop', causes: ['A bad misfire: unburnt fuel is overheating the catalytic converter'], check: ['Ease off and pull over when it is safe. If it keeps flashing, have it towed; a short, slow drive is the most it should do.', 'Then read the code (usually P0300–P0304) and look it up in Codes.'], care: ['plugs'] }, steady: { level: 'soon', causes: ['Anything from a loose fuel cap to a misfire: read the code'], check: ['Tighten the fuel cap until it clicks. Then read the code with any OBD reader and look it up in Codes.'], care: [] } } },
];
export const symptom = (id) => SYMPTOMS.find(s => s.id === id) || null;
/** The result for a symptom with the answers given (or the only one there is). */
export function answer(sym, picks = []) {
  if (!sym) return null;
  return sym.answers[picks[0]] || sym.answers['*'] || null;
}
