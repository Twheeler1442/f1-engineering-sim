{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f = (v, d = 0) => Number.isFinite(v) ? v.toFixed(d) : 'n/a';
const clone = o => JSON.parse(JSON.stringify(o));
const G = AF.G;
const TABS = [
  ['garage', 'Garage', '<path d="M3 11l9-7 9 7v9H3z"/><path d="M7 20v-6h10v6"/>'],
  ['build', 'Build', '<path d="M14 6l4 4-9 9H5v-4z"/><path d="M12 8l4 4"/>'],
  ['setup', 'Setup', '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'],
  ['tires', 'Tires', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'],
  ['lab', 'Test lab', '<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M7 15h10"/>'],
  ['track', 'Track', '<path d="M4 17c0-6 4-11 9-11s7 3 7 6-3 4-6 4-4 3-4 4H6c-1 0-2-1-2-3z"/>'],
  ['livery', 'Livery', '<path d="M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-2 0-3 3 0 4-1 3-2 3-5c0-4-4-7-9-7z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16" cy="10" r="1"/>'],
  ['rules', 'Rules', '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12l2 2 4-4"/>'],
  ['archive', 'Archive', '<path d="M4 4h16v4H4zM5 8v12h14V8"/><path d="M10 12h4"/>']
];
const PRESET_LIV = [
  { name: 'Jade signal', primary: '#0e7c66', secondary: '#f3f1ea', accent: '#ff5a1f', rim: '#1a1d22', numColor: '#ffffff' },
  { name: 'Cobalt frost', primary: '#1b4fd8', secondary: '#e9eef6', accent: '#ffd23f', rim: '#d9dde3', numColor: '#ffffff' },
  { name: 'Oxide', primary: '#7b2d26', secondary: '#e8d9b8', accent: '#1f1f1f', rim: '#2b2b2b', numColor: '#e8d9b8' },
  { name: 'Ultraviolet', primary: '#2b1d4f', secondary: '#c8f560', accent: '#ff3d81', rim: '#121212', numColor: '#c8f560' },
  { name: 'Heritage green', primary: '#0b4d2c', secondary: '#f2efe6', accent: '#d4a514', rim: '#c9ced4', numColor: '#f2efe6' },
  { name: 'Signal red', primary: '#c4161c', secondary: '#f5f5f0', accent: '#141414', rim: '#d9dde3', numColor: '#f5f5f0' },
  { name: 'Bare metal', primary: '#9aa3ab', secondary: '#1b1e22', accent: '#ff5a1f', rim: '#1b1e22', numColor: '#1b1e22' },
  { name: 'Glacier', primary: '#e8f1f7', secondary: '#1a5fb4', accent: '#ff2e7e', rim: '#1a1d22', numColor: '#1a5fb4' }
];
const CARS = [
  { name: 'Arrowfield 72', era: 'wing', liv: 'Heritage green', scheme: 'stripes', blurb: 'Cigar body, exposed V8 stacks, wing on tall struts.', build: { chassis: 'tube', pu: 'v8', fw: 'fw_period', rw: 'rw_period', floor: 'flat', cooling: 'med', brakes: 'steel', tires: 'period' }, setup: { fwA: 10, rwA: 12, hF: 60, hR: 75, kF: 90, kR: 90, zeta: 0.4, rsf: 0.5, camF: -1.8, camR: -1.2, pF: 20, pR: 18, bias: 58, fuel: 60, ballast: 0, ballastX: 0.4 } },
  { name: 'Venturi GX-79', era: 'ge', liv: 'Signal red', scheme: 'split', blurb: 'Wing-car sidepods, sliding skirts and a V12.', build: { chassis: 'alloy', pu: 'v12', fw: 'fw_multi', rw: 'rw_high', floor: 'skirt', cooling: 'med', brakes: 'steel', tires: 'period' }, setup: { fwA: 8, rwA: 10, hF: 45, hR: 55, kF: 280, kR: 280, zeta: 0.45, rsf: 0.5, camF: -1.8, camR: -1.2, pF: 20, pR: 18, bias: 60, fuel: 60, ballast: 0, ballastX: 0.4 } },
  { name: 'Inferno TC-86', era: 'ge', liv: 'Bare metal', scheme: 'sash', blurb: 'Composite tub, flat floor and a turbo four on big boost.', build: { chassis: 'comp', pu: 't15', fw: 'fw_multi', rw: 'rw_high', floor: 'flat', cooling: 'high', brakes: 'carbon', tires: 'period' }, setup: { fwA: 10, rwA: 14, hF: 40, hR: 60, kF: 220, kR: 200, zeta: 0.45, rsf: 0.48, camF: -1.8, camR: -1.2, pF: 20, pR: 18, bias: 58, fuel: 90, ballast: 0, ballastX: 0.4 } },
  { name: 'Tempest V10-04', era: 'hr', liv: 'Glacier', scheme: 'fade', blurb: 'High-revving V10, intricate wings, flat floor.', build: { chassis: 'comp', pu: 'v10', fw: 'fw_multi', rw: 'rw_high', floor: 'flat', cooling: 'med', brakes: 'carbon', tires: 'period' }, setup: { fwA: 12, rwA: 14, hF: 30, hR: 55, kF: 250, kR: 230, zeta: 0.45, rsf: 0.48, camF: -1.8, camR: -1.2, pF: 20, pR: 18, bias: 58, fuel: 70, ballast: 20, ballastX: 0.4 } },
  { name: 'MF-01 Valkyr', era: 'ur', liv: 'Jade signal', scheme: 'split', blurb: 'Venturi tunnels and a turbo-hybrid V6.', build: AF.defaultDef().build, setup: AF.defaultDef().setup },
  { name: 'Helix A-26', era: 'aa', liv: 'Cobalt frost', scheme: 'tipped', blurb: 'Two-mode active wings and a high-electric hybrid.', build: { chassis: 'compS', pu: 'hy26', fw: 'fw_active', rw: 'rw_active', floor: 'tunnel', cooling: 'med', brakes: 'carbon', tires: 'mod18' }, setup: { ballast: 10, fuel: 40 } },
  { name: 'Leviathan X', era: 'outlaw', liv: 'Ultraviolet', scheme: 'reverse', blurb: 'Fan car with skirts and a V10. Rules do not apply.', build: { chassis: 'comp', pu: 'v10', fw: 'fw_active', rw: 'rw_active', floor: 'skirt', cooling: 'high', brakes: 'carbon', tires: 'mod18', fan: true }, setup: { hF: 40, hR: 60, kF: 300, kR: 280, ballast: 0, fuel: 60 } },
  { name: 'Volta E-30', era: 'outlaw', liv: 'Glacier', scheme: 'sash', blurb: 'Twin-motor electric prototype on tunnels.', build: { chassis: 'compS', pu: 'ev', fw: 'fw_active', rw: 'rw_active', floor: 'tunnel', cooling: 'med', brakes: 'carbon', tires: 'mod18' }, setup: { ballast: 0 } }
];
const ERA_PRESET = {
  wing: { build: { chassis: 'tube', pu: 'v8', fw: 'fw_period', rw: 'rw_period', floor: 'flat', cooling: 'med', brakes: 'steel', tires: 'period', fan: false, six: false }, setup: { fwA: 10, rwA: 12, hF: 60, hR: 75, kF: 90, kR: 90, zeta: 0.4, rsf: 0.5, camF: -1.8, camR: -1.2, pF: 20, pR: 18, bias: 58, fuel: 60, ballast: 0, ballastX: 0.4 } },
  ge: { build: { chassis: 'alloy', pu: 'v8', fw: 'fw_multi', rw: 'rw_high', floor: 'skirt', cooling: 'med', brakes: 'steel', tires: 'period', fan: false, six: false }, setup: { fwA: 8, rwA: 10, hF: 45, hR: 55, kF: 260, kR: 260, zeta: 0.4, rsf: 0.5, camF: -1.8, camR: -1.2, pF: 20, pR: 18, bias: 60, fuel: 60, ballast: 0, ballastX: 0.4 } },
  ur: { build: AF.defaultDef().build, setup: AF.defaultDef().setup },
  aa: { build: { chassis: 'compS', pu: 'hy26', fw: 'fw_active', rw: 'rw_active', floor: 'tunnel', cooling: 'med', brakes: 'carbon', tires: 'mod18', fan: false, six: false }, setup: { ballast: 10, fuel: 40 } },
  hr: { build: { chassis: 'comp', pu: 'v10', fw: 'fw_multi', rw: 'rw_high', floor: 'flat', cooling: 'med', brakes: 'carbon', tires: 'period', fan: false, six: false }, setup: { fwA: 12, rwA: 14, hF: 30, hR: 55, kF: 250, kR: 230, camF: -1.8, camR: -1.2, pF: 20, pR: 18, fuel: 70, ballast: 20 } },
  outlaw: { build: { chassis: 'comp', pu: 'v10', fw: 'fw_active', rw: 'rw_active', floor: 'skirt', cooling: 'high', brakes: 'carbon', tires: 'mod18', fan: true, six: false }, setup: { hF: 40, hR: 60, kF: 300, kR: 280, ballast: 0, fuel: 60 } }
};
const PART_INFO = {
  tub: { mat: 'Composite or metallic structure per chassis family', fn: 'Mount points for every assembly. Sets wheelbase, track and the torsional stiffness factor used in the mechanical grip model.', fail: 'Not modeled as a failure in this release. Stiffness is a template-derived grip factor.', edit: 'Build: chassis' },
  nose: { mat: 'Composite crash structure', fn: 'Carries the front wing. Its mass sits ahead of the front axle and shifts weight distribution forward.', fail: 'Crash damage not modeled.', edit: 'Fixed in this release' },
  halo: { mat: 'Titanium or steel', fn: 'Head protection. Adds mass high on the car, raising the centre of gravity slightly.', fail: 'None modeled.', edit: 'Set by chassis family' },
  driver: { mat: 'Fixed 80 kg assumption including seat', fn: 'Largest single mass near the centre of gravity.', fail: 'Driver error is not modeled; the reference driver is deterministic.', edit: 'Fixed' },
  controls: { mat: 'Electronics, wiring, steering', fn: 'Mass only in this release. Mass grows with hybrid and electric systems.', fail: 'Not modeled.', edit: 'Follows power unit' },
  fuel: { mat: 'Fuel bladder', fn: 'Running mass and balance. Consumption follows the power-unit efficiency map in the lap solver.', fail: 'Running dry is not modeled; fuel cannot go negative.', edit: 'Setup: fuel load' },
  ers: { mat: 'Cells, inverter, motor-generator', fn: 'Deploys and recovers energy under the pack limits. State of charge is conserved: no deployment without stored energy.', fail: 'Low cooling raises a warning. Empty store stops deployment.', edit: 'Setup: deployment strategy' },
  pu: { mat: 'Alloy block, steel internals', fn: 'Torque map gives wheel force through the gear ratios. Waste heat feeds the coolant node.', fail: 'Coolant above 130 °C derates power linearly to 50% at 150 °C.', edit: 'Build: power unit' },
  gearbox: { mat: 'Composite or alloy casing', fn: 'Ratios map engine speed to road speed. Best gear is selected at each point; top gear sets rev-limited top speed.', fail: 'Shift failures not modeled.', edit: 'Setup: final drive' },
  rad: { mat: 'Aluminium cores', fn: 'Heat rejection (hA) versus cooling drag (CdA) and mass.', fail: 'Undersized radiators cause derating in long runs.', edit: 'Build: cooling package' },
  pod: { mat: 'Painted composite', fn: 'Packages radiators. Drag is part of the body drag term for the chassis family.', fail: 'None.', edit: 'Livery only (shape fixed)' },
  cover: { mat: 'Painted composite', fn: 'Airbox and engine cover. Included in body drag.', fail: 'None.', edit: 'Livery only (shape fixed)' },
  floor: { mat: 'Carbon with skid plank', fn: 'Ride-height-dependent downforce map. Tunnel floors can stall below a critical height and reattach above a higher one.', fail: 'Stall, porpoising, bottoming on the plank.', edit: 'Build: floor. Setup: ride heights, springs' },
  fw: { mat: 'Carbon elements', fn: 'Front downforce and induced drag from a coefficient map of incidence. Stalls past the element limit.', fail: 'Stall above the calibrated angle.', edit: 'Setup: front wing incidence' },
  rw: { mat: 'Carbon elements', fn: 'Rear downforce and drag. Active packages switch to a low-drag mode on straights.', fail: 'Stall above the calibrated angle.', edit: 'Setup: rear wing incidence' },
  tire: { mat: 'Slick compound on alloy rim', fn: 'Load-sensitive friction, combined-slip ellipse, wear and compound temperature window, modeled per axle.', fail: 'Wear above 70% drops grip faster.', edit: 'Setup: compound, pressure, camber' },
  brake: { mat: 'Steel or carbon disc', fn: 'Lumped thermal node per front axle. Capacity drops when cold or fading. Disc glow shows modeled temperature in replay.', fail: 'Fade above the material limit.', edit: 'Setup: bias, ducts' },
  upr: { mat: 'Machined alloy', fn: 'Unsprung mass contribution.', fail: 'None.', edit: 'Fixed' },
  sus: { mat: 'Carbon wishbones, steel pushrod', fn: 'Visual kinematics only. Wheel rate, damping and roll stiffness split are the modeled parameters.', fail: 'Bump-stop contact appears in the heave rig.', edit: 'Setup: wheel rates, damping, roll split' },
  ballast: { mat: 'Tungsten', fn: 'Reaches minimum mass and moves the centre of gravity along the wheelbase.', fail: 'None.', edit: 'Setup: ballast mass and position' },
  fan: { mat: 'Fan, duct and drive', fn: 'Suction force largely independent of speed, sensitive to floor height. Draws engine power and adds coolant heat.', fail: 'Needs a sealed floor; prohibited in most packs.', edit: 'Build: experimental' },
  six: { mat: 'Visual assembly', fn: 'No dynamics adapter exists for a second steered axle. The design is blocked from tests rather than given invented results.', fail: 'Unevaluated.', edit: 'Build: experimental' }
};
const infoKey = id => id.replace(/^(FL|FR|RL|RR)_/, '').replace(/L$|R$/, '') in PART_INFO ? id.replace(/^(FL|FR|RL|RR)_/, '').replace(/L$|R$/, '') : id.replace(/^(FL|FR|RL|RR)_/, '');

/* ---------------- state ---------------- */
const S = {
  team: 'Meridian Forge', car: 'MF-01 Valkyr', level: 'engineer', tab: 'garage', def: AF.defaultDef(),
  livery: Object.assign({ team: 'Meridian Forge', number: '27', finish: 'gloss', scheme: 'split', sp1: 'VOLTARC', sp2: 'HALCYON', sp3: 'NORTHWAKE' }, PRESET_LIV[0]),
  env: { track: 'kestrel', rho: 1.225, Tamb: 25, Ttrack: 35, wet: 'dry' },
  versions: [], tests: [], seqV: 0, seqT: 0, baseVer: null, trackSetups: {},
  ui: { explode: 0, xray: false, section: false, secVal: 1.2, labels: false, sel: null, labSub: 'tunnel', tun: { v: 250, yaw: 0, dh: 0, mode: 'HD' }, rig: { v: 300 }, teleA: 'thr', teleB: 'tb', cursor: 0, curRun: null, cmpRun: null, sweepVar: 'rwA', view3d: false, proposal: null, preview: null }
};
const hist = { u: [], r: [] };
let est = null, provEst = null;

/* ---------------- persistence ---------------- */
const KEY = 'apexforge.v1';
function saveObj() {
  const keep = new Set(S.tests.filter(t => t.kind === 'lap').slice(0, 6).map(t => t.id));
  const tests = S.tests.slice(0, 80).map(t => (t.kind === 'lap' && !keep.has(t.id)) ? Object.assign({}, t, { res: Object.assign({}, t.res, { ch: null }) }) : t);
  return { v: 1, trackSetups: S.trackSetups, hideUI: S.ui.hideUI, envL: S.ui.env, refl: S.ui.refl, team: S.team, car: S.car, level: S.level, def: S.def, livery: S.livery, env: S.env, versions: S.versions, tests, seqV: S.seqV, seqT: S.seqT, baseVer: S.baseVer, cur: S.ui.curRun, cmp: S.ui.cmpRun };
}
let persistT = null;
function persist() { clearTimeout(persistT); persistT = setTimeout(persistNow, 400); }
function persistNow() { try { localStorage.setItem(KEY, JSON.stringify(saveObj())); } catch (e) { /* storage unavailable: session continues in memory */ } }
function validDef(d) { try { const b = d.build, s = d.setup; return AF.CHASSIS[b.chassis] && AF.PU[b.pu] && AF.WINGS[b.fw] && AF.WINGS[b.rw] && AF.FLOORS[b.floor] && AF.TIRES[b.tires] && AF.BRAKES[b.brakes] && AF.COOLING[b.cooling] && AF.ERAS[b.era] && AF.SETUP_SPEC.every(x => typeof s[x.k] === 'number'); } catch (e) { return false; } }
function load(o) {
  if (!o || o.v !== 1 || !validDef(o.def)) return false;
  Object.assign(S, { team: String(o.team || S.team).slice(0, 40), car: String(o.car || S.car).slice(0, 40), level: ['guided', 'engineer', 'research'].includes(o.level) ? o.level : 'engineer', def: o.def, env: Object.assign(S.env, o.env || {}),
    versions: (o.versions || []).filter(v => validDef(v.def)), tests: o.tests || [], seqV: o.seqV | 0, seqT: o.seqT | 0, baseVer: o.baseVer || null });
  Object.assign(S.livery, o.livery || {}); if (!S.def.build.mods) S.def.build.mods = {}; S.trackSetups = o.trackSetups || {}; if (!AF.TRACKS[S.env.track]) S.env.track = 'kestrel';
  S.ui.curRun = o.cur || null; S.ui.cmpRun = o.cmp || null; S.ui.hideUI = !!o.hideUI; S.ui.env = o.envL || null; S.ui.refl = o.refl;
  return true;
}

/* ---------------- versions and tests ---------------- */
const hashDef = () => AF.hash(S.def);
const curVer = () => S.versions.find(v => v.hash === hashDef());
function commit(label) {
  const h = hashDef(), ex = S.versions.find(v => v.hash === h);
  if (ex) { S.baseVer = ex.id; return ex; }
  const v = { id: 'v' + (++S.seqV), hash: h, def: clone(S.def), parent: S.baseVer, label: label || 'Auto-frozen for test', at: new Date().toLocaleString() };
  S.versions.unshift(v); S.baseVer = v.id; return v;
}
function runTest(kind, cond, fn) {
  const chk = AF.checks(S.def);
  if (chk.blocked) { toast('Blocked: ' + chk.list.filter(c => c.kind === 'eng' && (c.st === 'fail' || c.st === 'unsupported')).map(c => c.label).join(', ') + '. Open Rules for details.'); return null; }
  const ver = commit(); const t0 = performance.now(); const res = fn();
  const t = { id: 'T-' + String(++S.seqT).padStart(4, '0'), kind, ver: ver.id, env: clone(S.env), cond: cond || {}, res, at: new Date().toLocaleString(), ms: Math.round(performance.now() - t0), legal: chk.status };
  S.tests.unshift(t); persist(); return t;
}
const testById = id => S.tests.find(t => t.id === id);
const kindName = { opt: 'Setup optimizer', tirecmp: 'Compound comparison', tunnel: 'Wind tunnel', sweep: 'Ride-height sweep', rig: 'Heave rig', dyno: 'Dyno', proving: 'Proving ground', lap: 'Lap', stint: 'Stint', exp: 'Lap sweep' };

/* ---------------- history ---------------- */
function snap() { return JSON.stringify({ def: S.def, livery: S.livery }); }
function pushHist() { hist.u.push(snap()); if (hist.u.length > 120) hist.u.shift(); hist.r.length = 0; }
function restore(sn, rebuild) { const o = JSON.parse(sn); const rb = JSON.stringify(o.def.build) !== JSON.stringify(S.def.build); S.def = o.def; S.livery = o.livery; afterChange(rb || rebuild, true); }
function undo() { if (!hist.u.length) return; hist.r.push(snap()); restore(hist.u.pop()); }
function redo() { if (!hist.r.length) return; hist.u.push(snap()); restore(hist.r.pop()); }

/* ---------------- estimates ---------------- */
let provT = null;
function recompute() {
  const mp = AF.massProps(S.def), t = AF.tunnel(S.def, S.env, { v: 250 / 3.6 }), dy = AF.dyno(S.def, S.env), chk = AF.checks(S.def);
  est = { mp, t, dy, chk };
  clearTimeout(provT); provT = setTimeout(() => { provEst = AF.proving(S.def, S.env); renderStrip(); }, 140);
}
function afterChange(rebuild, full) {
  recompute(); syncPU();
  if (V3ok) { if (rebuild) { V3.buildCar(S.def, AF, S.livery); V3.setExplode(S.ui.explode); V3.setXray(S.ui.xray); V3.setSection(S.ui.section, S.ui.secVal); if (S.ui.sel) V3.select(S.ui.sel); } else { V3.applySetup(S.def); V3.applyLivery(S.livery); } }
  renderHeader(); renderStrip(); if (full !== false) renderPanel(); syncStage(); persist();
}

/* ---------------- header and strip ---------------- */
function statusChip(st) { return st === 'legal' ? 'ok' : st === 'legal, warnings' ? 'warn' : st === 'unrestricted' ? 'info' : 'bad'; }
function renderHeader() {
  const v = curVer(), base = S.versions.find(x => x.id === S.baseVer);
  $('#verChip').textContent = v ? v.id + ' saved' : 'draft' + (base ? ' from ' + base.id : '');
  $('#verChip').className = 'chip ' + (v ? 'ok' : 'warn');
  $('#ruleChip').textContent = est.chk.status; $('#ruleChip').className = 'chip ' + statusChip(est.chk.status);
  $('#eraSel').value = S.def.build.era;
  document.querySelectorAll('#levelSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === S.level));
  document.body.dataset.level = S.level;
  $('#undoBtn').disabled = !hist.u.length; $('#redoBtn').disabled = !hist.r.length;
}
function lapForCurrent() { const v = curVer(); return v && S.tests.find(t => t.kind === 'lap' && t.ver === v.id && t.env.track === S.env.track); }
function renderStrip() {
  if (!est) return; const { mp, t, dy, chk } = est, pu = AF.PU[S.def.build.pu];
  const lap = lapForCurrent();
  const k = [
    ['Running mass', f(mp.M, 1) + ' kg', 'dry ' + f(mp.dry, 1) + ' kg, estimate'],
    ['Front weight', f(mp.wf * 100, 1) + '%', 'static, estimate'],
    ['CoG height', f(mp.z * 1000, 0) + ' mm', 'from components'],
    ['Downforce', f(t.DF / 1000, 2) + ' kN', 'at 250 km/h, estimate'],
    ['Drag', f(t.D / 1000, 2) + ' kN', 'at 250 km/h, estimate'],
    ['Efficiency L/D', f(t.LD, 2), 'at 250 km/h'],
    ['Aero balance', f(t.bal * 100, 1) + '% F', 'floor ' + t.floorState],
    ['Peak power', f((dy.peakP + (dy.ers || 0)) / 1000, 0) + ' kW', pu.ers ? 'ICE ' + f(dy.peakP / 1000, 0) + ' + ERS ' + f(dy.ers / 1000, 0) : 'map peak'],
    ['Top speed', provEst ? f(provEst.vtop * 3.6, 0) + ' km/h' : '...', 'proving model, estimate'],
    ['Lap ' + AF.TRACKS[S.env.track].name, lap ? fmtLap(lap.res.lapTime) : 'not tested', lap ? 'tested ' + lap.id : 'run on Track tab', lap ? 't' : 'n'],
  ];
  $('#strip').innerHTML = k.map(x => `<div class="kpi"><span>${esc(x[0])}</span><b>${esc(x[1])}</b><i class="${x[3] || ''}">${esc(x[2])}</i></div>`).join('') +
    `<div class="kpi"><span>Rules</span><b style="font-size:16px;padding-top:4px" class="">${esc(chk.status)}</b><i>${esc(AF.ERAS[S.def.build.era].name)}</i></div>`;
}
const fmtLap = t => { const m = Math.floor(t / 60), s = t - m * 60; return (m ? m + ':' : '') + (m ? s.toFixed(3).padStart(6, '0') : s.toFixed(3)); };

/* ---------------- nav ---------------- */
function renderNav() {
  $('#nav').innerHTML = TABS.map(([id, n, ic]) => `<button data-tab="${id}" ${S.tab === id ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24">${ic}</svg>${n}</button>`).join('');
}
function setTab(t) { S.tab = t; renderNav(); renderPanel(); syncStage(); try { if (location.hash.slice(1) !== t) history.replaceState(null, '', '#' + t); } catch (e) {} }

/* ---------------- stage ---------------- */
function syncStage() {
  const tele = S.tab === 'track' && !S.ui.view3d;
  $('#tele').style.display = tele ? 'grid' : 'none';
  $('#c3d').style.visibility = tele ? 'hidden' : 'visible';
  $('#strip').style.display = tele ? 'none' : 'flex';
  $('#cams').style.display = tele ? 'none' : 'flex';
  $('#tools').style.display = tele ? 'none' : 'flex';
  if (V3ok) {
    V3.setMode(S.tab === 'lab' && S.ui.labSub === 'tunnel' ? 'tunnel' : 'garage');
    const inTun = S.tab === 'lab' && S.ui.labSub === 'tunnel'; if (inTun && !syncStage.wasTun) V3.goCam('tunnel'); syncStage.wasTun = inTun;
    if (S.tab === 'lab' && S.ui.labSub === 'tunnel') { const t = AF.tunnel(S.def, S.env, { v: S.ui.tun.v / 3.6, yaw: S.ui.tun.yaw, dh: S.ui.tun.dh, mode: S.ui.tun.mode }); V3.setArrows(t); V3.setViz({ speed: S.ui.tun.v / 3.6, hF: t.hF, hR: t.hR }); }
    else if (!(S.tab === 'track' && S.ui.view3d)) { V3.setViz({ speed: 0, spin: 0, tb: 30, hF: S.def.setup.hF, hR: S.def.setup.hR }); if (S.tab !== 'lab' || S.ui.labSub !== 'dyno') V3.setViz({ rpm: 0 }); }
  }
  renderTools(); if (tele) renderTele(); else if (S.tab === 'track') applyReplay();
}
function applyUIHidden() { document.body.classList.toggle('hideui', !!S.ui.hideUI); const b = $('#uiShow'); if (b) b.style.display = S.ui.hideUI ? 'block' : 'none'; if (!S.ui.hideUI && V3ok) V3.setPhoto(false); persist(); }
function renderTools() {
  const tl = $('#tools'), cams = $('#cams'), note = $('#stageNote');
  if (!V3ok) { tl.innerHTML = ''; cams.innerHTML = ''; return; }
  cams.innerHTML = `<button class="btn sm" data-act="hideui" title="Hide every control on the stage">Hide controls</button>` + [['showroom', 'Showroom'], ['side', 'Side'], ['top', 'Top'], ['front', 'Front'], ['rear', 'Rear'], ['under', 'Under'], ['engine', 'Engine bay'], ['corner', 'Corner'], ['cockpit', 'Cockpit'], ['driver', 'Driver']].map(([k, n]) => `<button class="btn sm" data-cam="${k}">${n}</button>`).join('');
  if (S.tab === 'track') { tl.innerHTML = `<div class="glass row"><button class="btn sm" data-act="tele">Back to telemetry</button><span class="note">3D replay at the telemetry cursor: ride height, wheel speed and brake glow come from the recorded run.</span></div>`; note.textContent = ''; return; }
  if (S.tab === 'lab' && S.ui.labSub === 'tunnel') { tl.innerHTML = `<div class="glass"><b>Wind tunnel</b><div class="note">Arrows: computed downforce front and rear (cyan), drag (amber), centre of pressure (green). Smoke streaks ride over the car's real surfaces from a height map; they are illustrative, not a flow solution. Amber streaks are hugging bodywork; white spirals are wing-tip vortices.</div></div>`; note.textContent = 'Reduced-order aero model ' + AF.MODEL_VERSION + '. Not CFD.'; return; }
  const narrow = matchMedia('(max-width:600px)').matches, open = !narrow || S.ui.toolsOpen;
  tl.innerHTML = `<details class="glass tooldet" ${open ? 'open' : ''}><summary>${narrow ? 'Tools' : 'Inspection tools'}</summary><div class="row"><b style="flex:1">Explode</b><span class="num" id="exVal">${Math.round(S.ui.explode * 100)}%</span></div>
    <input type="range" id="exSl" min="0" max="100" value="${Math.round(S.ui.explode * 100)}" style="--v:${S.ui.explode * 100}%" aria-label="Explode vehicle">
    <div class="row" style="margin-bottom:6px"><button class="btn sm pri" id="revBtn" style="touch-action:none;user-select:none" title="Hold, or hold the space bar">Hold to rev</button><span class="num" id="tach" style="min-width:6.5em">${f(rev.rpm, 0)} rpm</span></div>
    <div class="row"><button class="btn sm" data-act="xray" aria-pressed="${S.ui.xray}">${S.ui.xray ? 'X-ray on' : 'X-ray'}</button><button class="btn sm" data-act="section">${S.ui.section ? 'Section on' : 'Section cut'}</button><button class="btn sm" data-act="labels">${S.ui.labels ? 'Labels on' : 'Labels'}</button><button class="btn sm" data-act="exAnim">Explode</button><button class="btn sm" data-act="photo">Photo mode</button>${V3.hasPost ? `<button class="btn sm" data-act="quality">${V3.quality === 'cinematic' ? 'Cinematic' : 'Fast render'}</button>` : ''}</div>
    ${S.ui.section ? `<input type="range" id="secSl" min="-300" max="300" value="${Math.round(S.ui.secVal * 100)}" style="--v:${(S.ui.secVal * 100 + 300) / 6}%" aria-label="Section plane position">` : ''}</details>`;
  const dt = tl.querySelector('details'); if (dt) dt.addEventListener('toggle', () => { S.ui.toolsOpen = dt.open; });
  note.textContent = 'Inspection transforms never change the physical model.';
}
/* labels for selected part, or all parts when Labels is on */
function onFrame() {
  const box = $('#lbls'); if (!V3ok) return;
  const ids = S.ui.labels ? V3.parts.filter(p => !p.hidden && !p.sub && !p.parentId && !/_(upr|sus|brake)$/.test(p.id)).map(p => p.id) : (S.ui.sel ? [S.ui.sel] : []);
  let h = '';
  for (const id of ids) { const c = V3.partCenter(id); if (!c) continue; const p = V3.project(c); if (!p.vis) continue; const part = V3.parts.find(q => q.id === id);
    h += `<div class="lbl3 ${id === S.ui.sel ? '' : 'f'}" style="left:${p.x}px;top:${p.y}px">${esc(part.name.replace(/ \(.*\)/, ''))}</div>`; }
  if (S.tab === 'lab' && S.ui.labSub === 'tunnel' && est) {
    const t = AF.tunnel(S.def, S.env, { v: S.ui.tun.v / 3.6, yaw: S.ui.tun.yaw, dh: S.ui.tun.dh, mode: S.ui.tun.mode });
    const an = V3.arrowAnchors(); const txt = ['Front ' + f(t.DFf / 1000, 2) + ' kN', 'Rear ' + f(t.DFr / 1000, 2) + ' kN', 'Drag ' + f(t.D / 1000, 2) + ' kN', 'CoP ' + f(t.bal * 100, 1) + '% F'];
    an.forEach((a, i) => { const p = V3.project(a); if (p.vis) h += `<div class="lbl3" style="left:${p.x}px;top:${p.y}px">${txt[i]}</div>`; });
  }
  box.innerHTML = h;
}

/* ---------------- charts ---------------- */
const charts = new Map();
const chartRO = new ResizeObserver(es => { for (const e of es) { const svg = e.target.querySelector('svg'); if (svg && charts.has(svg)) drawChart(svg, charts.get(svg)); } });
function nice(a, b, n) { const span = b - a || 1, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0)), r = step0 / mag, st = (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * mag; const out = []; for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) out.push(+v.toFixed(10)); return out; }
function chart(host, cfg) {
  let svg = host.querySelector('svg'); if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); host.appendChild(svg); chartRO.observe(host); }
  charts.set(svg, cfg); drawChart(svg, cfg); return svg;
}
function drawChart(svg, c) {
  const W = svg.clientWidth || svg.parentElement.clientWidth, H = svg.clientHeight || svg.parentElement.clientHeight; if (!W || !H) return;
  const m = { l: 46, r: 12, t: 10, b: 24 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
  let xs = [], ys = []; for (const s of c.series) { xs = xs.concat(s.x); ys = ys.concat(s.y.filter(Number.isFinite)); }
  if (!xs.length) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle">${esc(c.empty || 'No data yet')}</text>`; return; }
  const x0 = c.xr ? c.xr[0] : Math.min(...xs), x1 = c.xr ? c.xr[1] : Math.max(...xs);
  let y0 = c.yr ? c.yr[0] : Math.min(...ys), y1 = c.yr ? c.yr[1] : Math.max(...ys); if (y1 - y0 < 1e-9) { y0 -= 1; y1 += 1; } const pad = (y1 - y0) * 0.06; if (!c.yr) { y0 -= pad; y1 += pad; }
  const sx = v => m.l + (v - x0) / (x1 - x0 || 1) * iw, sy = v => m.t + ih - (v - y0) / (y1 - y0) * ih;
  let h = '';
  const yt = nice(y0, y1, H < 170 ? 3 : 5), xt = nice(x0, x1, W < 520 ? 4 : 7);
  for (const v of yt) h += `<line x1="${m.l}" x2="${W - m.r}" y1="${sy(v)}" y2="${sy(v)}" stroke="#222c38"/><text x="${m.l - 6}" y="${sy(v) + 4}" text-anchor="end">${esc((c.yf || (x => +x.toFixed(2)))(v))}</text>`;
  for (const v of xt) h += `<text x="${sx(v)}" y="${H - 6}" text-anchor="middle">${esc((c.xf || (x => +x.toFixed(2)))(v))}</text>`;
  if (c.bands) for (const b of c.bands) h += `<rect x="${sx(Math.max(b[0], x0))}" y="${m.t}" width="${Math.max(0, sx(Math.min(b[1], x1)) - sx(Math.max(b[0], x0)))}" height="${ih}" fill="${b[2]}"/>`;
  if (c.hl) for (const v of c.hl) if (v[0] >= y0 && v[0] <= y1) h += `<line x1="${m.l}" x2="${W - m.r}" y1="${sy(v[0])}" y2="${sy(v[0])}" stroke="${v[1]}" stroke-dasharray="4 4"/><text x="${W - m.r - 2}" y="${sy(v[0]) - 4}" text-anchor="end" fill="${v[1]}">${esc(v[2])}</text>`;
  for (const s of c.series) {
    const step = Math.max(1, Math.floor(s.x.length / (iw * 1.5)));
    let d = ''; for (let i = 0; i < s.x.length; i += step) { if (!Number.isFinite(s.y[i])) continue; d += (d ? 'L' : 'M') + sx(s.x[i]).toFixed(1) + ' ' + sy(s.y[i]).toFixed(1); }
    if (s.pts) { s.x.forEach((xv, i) => { h += `<circle cx="${sx(xv)}" cy="${sy(s.y[i])}" r="${s.r || 4}" fill="${s.c}"/>`; }); }
    else h += `<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w || 1.6}" ${s.dash ? 'stroke-dasharray="5 4"' : ''} stroke-linejoin="round"/>`;
  }
  if (c.lab) for (const l of c.lab) h += `<text class="v" x="${sx(l[0]) + 6}" y="${sy(l[1]) - 6}">${esc(l[2])}</text>`;
  if (c.cursor != null && c.cursor >= x0 && c.cursor <= x1) h += `<line x1="${sx(c.cursor)}" x2="${sx(c.cursor)}" y1="${m.t}" y2="${m.t + ih}" stroke="#e8eef4" stroke-width="1"/>`;
  if (c.yl) h += `<text x="${m.l}" y="${m.t + 12}" class="v" dx="6">${esc(c.yl)}</text>`;
  if (c.xl && H > 150) h += `<text x="${W - m.r}" y="${m.t + ih - 6}" text-anchor="end">${esc(c.xl)}</text>`;
  svg.innerHTML = h;
  if (c.onX) { svg.onpointermove = e => { const r = svg.getBoundingClientRect(); const v = x0 + (e.clientX - r.left - m.l) / iw * (x1 - x0); c.onX(Math.max(x0, Math.min(x1, v))); }; svg.onpointerdown = svg.onpointermove; }
}

/* ---------------- panel ---------------- */
function renderPanel() {
  const P = $('#panel');
  for (const svg of [...charts.keys()]) if (!document.body.contains(svg) || P.contains(svg)) charts.delete(svg);
  const r = { garage: pGarage, build: pBuild, setup: pSetup, tires: pTires, lab: pLab, track: pTrack, livery: pLivery, rules: pRules, archive: pArchive }[S.tab];
  P.innerHTML = r(); if (r.after) r.after();
}
function bars(rows, total, unit) { return rows.map(([n, v, c]) => `<div style="display:grid;grid-template-columns:7.5em minmax(0,1fr) 5.5em;gap:8px;align-items:center;font-size:13px;margin:3px 0"><span>${esc(n)}</span><div style="height:10px;background:#1b2430;border-radius:3px"><div style="width:${Math.max(1, v / total * 100)}%;height:100%;background:${c || 'var(--cy)'};border-radius:3px"></div></div><span class="num" style="text-align:right">${f(v, 1)} ${unit}</span></div>`).join(''); }

/* Garage */
function pGarage() {
  const mp = est.mp, inv = V3ok ? V3.invariant() : 0, sys = Object.entries(mp.bySys).sort((a, b) => b[1] - a[1]);
  const sel = S.ui.sel && V3ok ? V3.parts.find(p => p.id === S.ui.sel) : null;
  const groups = {}, kids = {}; if (V3ok) for (const p of V3.parts) { if (p.parentId) (kids[p.parentId] = kids[p.parentId] || []).push(p); else (groups[p.sys] = groups[p.sys] || []).push(p); }
  const row = (p, d) => `<li><div class="it ${p.id === S.ui.sel ? 'sel' : ''}" data-pick="${p.id}" style="padding-left:${4 + d * 16}px"><button class="eye" data-hide="${p.id}" aria-label="${p.hidden ? 'Show' : 'Hide'} ${esc(p.name)}">${p.hidden ? 'off' : 'on'}</button><span class="nm">${d ? '└ ' : ''}${esc(p.name)}</span></div></li>` + (kids[p.id] || []).map(k => row(k, d + 1)).join('');
  return `<h2>${esc(S.car)}</h2><p class="sub">${esc(AF.CHASSIS[S.def.build.chassis].name)}, ${esc(AF.PU[S.def.build.pu].name)}. Tap any part in 3D or in the tree to open its passport.</p>
  ${sel ? passport(sel) : `<div class="box note">No part selected. Explode the car from the stage controls, then tap a component.</div>`}
  ${V3ok ? `<h3>Lighting and render</h3><div class="box"><label class="fld"><span>Environment lighting</span><select id="envSel">${[['studio', 'Photo studio (HDRI)'], ['workshop', 'Workshop (HDRI)'], ['bay', 'Procedural garage bay']].map(([k, n]) => `<option value="${k}" ${V3.env === k ? 'selected' : ''} ${k !== 'bay' && !V3.hdri ? 'disabled' : ''}>${n}</option>`).join('')}</select></label>
  <label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox" id="reflChk" ${S.ui.refl !== false ? 'checked' : ''} style="width:20px;height:20px"> Floor reflections (Cinematic render)</label>
  <p class="note">HDRI maps are CC0 captures from Poly Haven. Photo mode adds depth of field and hides every control.</p></div>` : ''}
  <h3>Inspection invariant</h3><div class="box"><div class="pp"><dt>Model mass</dt><dd class="num">${f(mp.M, 1)} kg, CoG ${f(mp.x, 3)} m behind front axle</dd><dt>Explode state</dt><dd>${Math.round(S.ui.explode * 100)}%, mass and CoG unchanged</dd><dt>Restore error</dt><dd class="num">${f(inv * 1000, 3)} mm after reset to 0%</dd></div><p class="note">Mass comes from the component list, never from mesh positions, so exploded, hidden or sectioned parts cannot change it.</p></div>
  <h3>Mass by system</h3><div class="box">${bars(sys.map(([n, v]) => [n, v]), sys[0][1], 'kg')}<p class="note">Accounting: driver fixed at 80 kg with seat; fuel at current setup load; decorative subparts (pistons, spokes, decals) carry no mass of their own.</p></div>
  <h3>Assembly tree</h3><div class="box"><div class="row" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px"><button class="btn sm" data-act="showall">Show all</button>${sel ? `<button class="btn sm" data-act="isolate">Isolate selected</button>` : ''}</div>
  <ul class="tree">${Object.entries(groups).map(([g, ps]) => `<li class="grp">${esc(g)} <span class="note">(${ps.length + ps.reduce((a, p) => a + countKids(kids, p.id), 0)})</span></li>` + ps.map(p => row(p, 0)).join('')).join('')}</ul><p class="note">${V3ok ? V3.parts.length : 0} selectable assemblies and subassemblies. Subassemblies explode relative to their parent.</p></div>`;
}
function countKids(k, id) { return (k[id] || []).reduce((a, c) => a + 1 + countKids(k, c.id), 0); }
function passport(p) {
  const comp = est.mp.list.find(c => c.key === p.key), info = Object.assign({}, PART_INFO[infoKey(p.id)] || {}), par = p.parentId && V3.parts.find(q => q.id === p.parentId);
  if (p.desc) info.fn = p.desc;
  const sysTest = { Aero: 'tunnel', Powertrain: 'dyno', Cooling: 'dyno', Corners: 'proving', Chassis: 'proving' }[p.sys] || 'lap';
  const ev = S.tests.find(t => t.kind === sysTest), cv = curVer();
  return `<div class="box" style="border-color:var(--cy2)"><h3 style="margin-top:0">${esc(p.name)}</h3><dl class="pp">
  <dt>Part ID</dt><dd class="mono">${esc(p.id)}</dd><dt>System</dt><dd>${esc(p.sys)}</dd>${par ? `<dt>Subassembly of</dt><dd><button class="btn sm" data-pick="${par.id}">${esc(par.name)}</button></dd>` : ''}<dt>Design version</dt><dd>${cv ? cv.id : 'draft'}</dd>
  <dt>Modeled mass</dt><dd class="num">${p.sub ? (comp ? 'counted in ' + esc(comp.name) + ' (' + f(comp.m, 1) + ' kg); visual subassembly' : 'visual subassembly') : comp ? f(comp.m, 1) + ' kg (' + f(comp.m / est.mp.M * 100, 1) + '% of total)' : 'container; see subassemblies'}</dd>
  <dt>Position</dt><dd class="num">${comp ? 'x ' + f(comp.x, 2) + ' m from front axle, z ' + f(comp.z, 2) + ' m' : 'n/a'}</dd>
  <dt>Material</dt><dd>${esc(info.mat || 'n/a')}</dd><dt>Function</dt><dd>${esc(info.fn || 'n/a')}</dd><dt>Failure modes</dt><dd>${esc(info.fail || 'n/a')}</dd><dt>Edit via</dt><dd>${esc(info.edit || 'n/a')}</dd>
  <dt>Evidence</dt><dd>${ev ? `${ev.id} ${kindName[ev.kind]} on ${ev.ver}${cv && ev.ver === cv.id ? '' : ' (outdated for current design)'}` : 'not tested'}</dd></dl>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" data-act="isolate">Isolate</button><button class="btn sm" data-hide="${p.id}">${p.hidden ? 'Show' : 'Hide'}</button><button class="btn sm" data-act="showall">Show all</button><button class="btn sm" data-act="desel">Close</button></div></div>`;
}

/* Build */
const SLOTS = [['chassis', 'Chassis', AF.CHASSIS], ['pu', 'Power unit', AF.PU], ['fw', 'Front wing', Object.fromEntries(Object.entries(AF.WINGS).filter(([, w]) => w.pos === 'F'))], ['rw', 'Rear wing', Object.fromEntries(Object.entries(AF.WINGS).filter(([, w]) => w.pos === 'R'))],
  ['floor', 'Floor package', AF.FLOORS], ['cooling', 'Cooling', AF.COOLING], ['brakes', 'Brakes', AF.BRAKES], ['tires', 'Tire family', AF.TIRES]];
function pBuild() {
  const b = S.def.build, era = AF.ERAS[b.era];
  const allowed = (slot, k) => era.open || (era[slot] ? era[slot].includes(k) : true);
  const eng = est.chk.list.filter(c => c.kind === 'eng');
  const md = AF.mods(S.def), mg = {}; for (const sp of AF.MODS_SPEC) (mg[sp.g] = mg[sp.g] || []).push(sp);
  return `<h2>Build</h2><p class="sub">Pick a car to start from, then change any component. Hardware changes rebuild the 3D assembly and the model together.</p>
  <h3>Car gallery</h3><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${CARS.map((c, i) => { const d = carDef(c), pk = AF.dyno(d, S.env), m = AF.massProps(d).dry; return `<button class="box" data-car="${i}" style="text-align:left;cursor:pointer;margin:0;${S.car === c.name ? 'border-color:var(--cy)' : ''}"><b>${esc(c.name)}</b><div class="note">${esc(AF.ERAS[c.era].name)}</div><div style="font-size:13px;margin-top:4px">${esc(c.blurb)}</div><div class="note num" style="margin-top:4px">${f((pk.peakP + (pk.ers || 0)) / 1000, 0)} kW, ${f(m, 0)} kg</div></button>`; }).join('')}</div>
  <p class="note">Original fictional cars, one per technology era. Not replicas of real cars.</p>
  <div class="box"><b>${esc(era.name)}</b> <span class="note">${esc(era.insp)}</span><div class="note">${esc(era.note)}</div>
  <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" data-act="eraPreset">Load the reference car for this pack</button>${era.open ? '' : '<button class="btn sm" data-act="mixEra">Mix any era (Outlaw rules)</button>'}</div><p class="note">Any part fits any car. Parts from other eras show as illegal under this pack; Outlaw keeps every part and turns rules into information.</p></div>
  ${SLOTS.map(([k, n, cat]) => `<label class="fld"><span>${n}</span><select data-build="${k}">${Object.entries(cat).map(([id, o]) => `<option value="${id}" ${b[k] === id ? 'selected' : ''}>${esc(o.name)}${allowed(k, id) ? '' : ' (not in pack)'}</option>`).join('')}</select>
    <span class="note">${esc(buildNote(k, b[k]))}</span></label>`).join('')}
  <h3>Prototype vault</h3>
  <label class="box" style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" data-buildx="fan" ${b.fan ? 'checked' : ''} style="width:20px;height:20px;margin-top:2px"><span><b>Fan-assisted downforce</b><br><span class="note">Suction force about ${AF.FAN.F / 1000} kN, mostly speed-independent, decays with floor height. Costs ${AF.FAN.P / 1000} kW of engine power, ${AF.FAN.m} kg and extra coolant heat. Needs a sealed floor.</span></span></label>
  <label class="box" style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" data-buildx="six" ${b.six ? 'checked' : ''} style="width:20px;height:20px;margin-top:2px"><span><b>Six-wheel layout</b><br><span class="note">Visual concept only. No multi-axle dynamics adapter exists yet, so the design is blocked from tests instead of receiving invented results.</span></span></label>
  <h3>Component workshop</h3><p class="note">Every parameter here changes both the 3D part and the engineering model. The 3D assembly rebuilds when you release a slider.</p>
  ${Object.entries(mg).map(([g, list]) => `<div class="box"><b>${esc(g)}</b>${list.map(sp => sp.u === 'bool' ? `<label class="sl" style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-mod="${sp.k}" ${md[sp.k] ? 'checked' : ''} style="width:20px;height:20px"><span><b>${esc(sp.l)}</b><br><span class="why">${esc(sp.why)}</span></span></label>` : `<div class="sl ${md[sp.k] !== sp.d ? 'chg' : ''}"><div class="top"><span>${esc(sp.l)}</span><b data-mout="${sp.k}">${fmtMod(sp, md[sp.k])}</b></div><input type="range" data-mod="${sp.k}" min="${sp.min}" max="${sp.max}" step="${sp.st}" value="${md[sp.k]}" style="--v:${(md[sp.k] - sp.min) / (sp.max - sp.min) * 100}%" aria-label="${esc(sp.l)}"><div class="why">${esc(sp.why)}</div></div>`).join('')}</div>`).join('')}
  <button class="btn sm" data-act="resetMods">Reset workshop parameters</button>
  <h3>Styling and era features</h3><div class="box"><p class="note" style="margin-top:0">Put any era's bodywork, nose, sidepods, airbox, head protection and wheels on any chassis. Each choice states its effect on the model.</p>
  ${AF.STYLE_SPEC.map(sp => { const sv = AF.style(S.def)[sp.k]; return `<label class="fld"><span>${esc(sp.l)}</span><select data-style="${sp.k}">${sp.opts.map(([k, n]) => `<option value="${k}" ${sv === k ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select><span class="note">${esc(sp.why)}</span></label>`; }).join('')}</div>
  <h3>Engineering compatibility</h3><div class="box"><table>${eng.map(c => `<tr><td><span class="st ${c.st}">${c.st}</span></td><td>${esc(c.label)}<div class="note">${esc(c.detail)}</div></td></tr>`).join('')}</table></div>`;
}
function fmtMod(sp, v) { if (sp.u === 'x') return f(v, 2) + '×'; if (sp.u === 'm') return (v >= 0 ? '+' : '') + f(v, 2) + ' m'; if (sp.u === 'rpm') return (v >= 0 ? '+' : '') + f(v, 0) + ' rpm'; if (sp.k === 'gears') return v ? String(v) : 'unit default'; return String(v); }
function carDef(c) { const b = Object.assign({}, AF.defaultDef().build, { fan: false, six: false }, c.build, { era: c.era, mods: {} }); return { build: b, setup: Object.assign({}, AF.defaultDef().setup, c.setup) }; }
function loadCar(i) { const c = CARS[i]; pushHist(); S.def = carDef(c); S.car = c.name; $('#carName').value = c.name; const lp = PRESET_LIV.find(p => p.name === c.liv); if (lp) Object.assign(S.livery, lp); S.livery.scheme = c.scheme; afterChange(true); toast('Loaded ' + c.name + ' (' + AF.ERAS[c.era].name + ')'); }
function buildNote(k, id) {
  if (k === 'chassis') { const c = AF.CHASSIS[id], g = AF.geom({ build: Object.assign({}, S.def.build, { chassis: id }) }); return `${c.m} kg, wheelbase ${f(g.L, 2)} m, track ${f(g.T, 2)} m (with workshop adjustments), stiffness factor ${c.stiff}. ${c.desc}`; }
  if (k === 'pu') { const p = AF.PU[id]; const pk = AF.dyno({ build: Object.assign({}, S.def.build, { pu: id }), setup: S.def.setup }, S.env).peakP; return `${p.fam}. ${p.m} kg, ${p.len} m long, ${p.gears} gears, peak ${f(pk / 1000, 0)} kW${p.ers ? ' + ' + p.ers.kw / 1000 + ' kW ERS' : ''}, thermal efficiency ${Math.round(p.eff * 100)}%.`; }
  if (k === 'fw' || k === 'rw') { const w = AF.WINGS[id]; return `${w.m} kg. CL·A ${w.cla0} + ${w.sl}/deg to ${w.ast} deg stall${w.active ? '. Low-drag mode on straights' : ''}.`; }
  if (k === 'floor') { const fl = AF.FLOORS[id]; return `${fl.m} kg. Floor CL·A ${fl.c0} at ${fl.href * 1000} mm${fl.hs ? `, stalls below ${fl.hs * 1000} mm, reattaches above ${fl.hr * 1000} mm` : ', no stall in map'}.`; }
  if (k === 'cooling') { const c = AF.COOLING[id]; return `${c.m} kg, heat rejection ${c.hA} W/K at 50 m/s, cooling drag CdA ${c.cda}.`; }
  if (k === 'brakes') { const br = AF.BRAKES[id]; return `${br.m} kg per corner, capacity ${br.cap} g, window ${br.opt[0]} to ${br.opt[1]} °C, fade above ${br.fade} °C.`; }
  if (k === 'tires') { const t = AF.TIRES[id]; return `Radius ${t.r} m, medium compound friction ${t.mu.medium}, load sensitivity ${t.ks}.`; }
  return '';
}

/* Setup */
const GOALS = {
  'More downforce': [['fwA', 2], ['rwA', 3]], 'Less drag': [['rwA', -4], ['fwA', -1.5]], 'High-speed stability': [['rwA', 2], ['hF', 2], ['kF', 20], ['kR', 20]],
  'Fix understeer': [['rsf', -0.04], ['fwA', 1.5]], 'Fix oversteer': [['rsf', 0.04], ['rwA', 1.5]], 'Stop the floor bouncing': [['hF', 3], ['hR', 3], ['zeta', 0.1]]
};
function pSetup() {
  const s = S.def.setup, base = S.versions.find(v => v.id === S.baseVer), bs = base ? base.def.setup : AF.defaultDef().setup;
  const groups = {}; for (const sp of AF.SETUP_SPEC) (groups[sp.g] = groups[sp.g] || []).push(sp);
  const pr = S.ui.proposal;
  return `<h2>Setup</h2><p class="sub">Tunable parameters on the current hardware. Values compare against ${base ? base.id : 'the default'}; changed rows glow.</p>
  <div class="gd"><div class="box"><b>Plain-language goals</b><p class="note">Each goal proposes exact changes you can inspect before applying.</p><div style="display:flex;flex-wrap:wrap;gap:6px">${Object.keys(GOALS).map(g => `<button class="btn sm" data-goal="${esc(g)}">${esc(g)}</button>`).join('')}</div>
  ${pr ? `<div class="rec"><b>${esc(pr.g)}</b><table>${pr.ch.map(c => `<tr><td>${esc(c.l)}</td><td class="r">${fmtSet(c.k, c.from)} to ${fmtSet(c.k, c.to)}</td></tr>`).join('')}</table><button class="btn sm pri" data-act="applyProp">Apply</button> <button class="btn sm" data-act="clearProp">Dismiss</button></div>` : ''}</div></div>
  ${Object.entries(groups).map(([g, list]) => `<h3>${g}</h3>` + list.map(sp => slider(sp, s[sp.k], bs[sp.k])).join('')).join('')}
  <h3>Choices</h3><div class="grid2">
  <label class="fld"><span>Compound</span><select data-setc="compound">${AF.SETUP_CHOICES.compound.map(c => `<option ${s.compound === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
  <label class="fld"><span>Brake ducts</span><select data-setc="duct">${AF.SETUP_CHOICES.duct.map(c => `<option ${s.duct === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
  <label class="fld"><span>ERS deployment</span><select data-setc="deploy" ${AF.PU[S.def.build.pu].ers ? '' : 'disabled'}>${AF.SETUP_CHOICES.deploy.map(c => `<option ${s.deploy === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>
  <div class="res"><h3>Model notes</h3><div class="eq">Wheel rate per axle   k_ax = 2 · k_corner
Aero compression      h_dyn = h_static − DF_axle / k_ax
Lateral load transfer ΔFz = M · a_y · h_cg / track, split by roll stiffness share
Tire friction         μ(Fz) = μ0 · (1 − k_s · (Fz/Fz0 − 1))
Camber, pressure      template-derived quadratic grip factor around an optimum</div></div>`;
}
const fmtSet = (k, v) => { const sp = AF.SETUP_SPEC.find(x => x.k === k); return sp.pct ? f(v * 100, 0) + '%' : f(v, sp.st < 0.1 ? 2 : sp.st < 1 ? 1 : 0) + ' ' + sp.u; };
function slider(sp, v, bv) {
  const pct = (v - sp.min) / (sp.max - sp.min) * 100;
  return `<div class="sl ${Math.abs(v - bv) > 1e-9 ? 'chg' : ''}" id="row-${sp.k}"><div class="top"><span>${esc(sp.l)}</span><b data-out="${sp.k}">${fmtSet(sp.k, v)}</b></div>
  <input type="range" data-set="${sp.k}" min="${sp.min}" max="${sp.max}" step="${sp.st}" value="${v}" style="--v:${pct}%" aria-label="${esc(sp.l)}">
  <div class="top"><span class="why">${esc(sp.why)}</span><em>base ${fmtSet(sp.k, bv)}</em></div></div>`;
}

/* Lab */
function pLab() {
  pLab.after = null;
  const sub = S.ui.labSub, act = (AF.WINGS[S.def.build.fw].active || AF.WINGS[S.def.build.rw].active);
  const head = `<h2>Test lab</h2><p class="sub">Each run freezes the current design as a version and stores a test record with its conditions and model.</p>
  <div class="tabs2">${[['tunnel', 'Wind tunnel'], ['sweep', 'Ride-height sweep'], ['rig', 'Heave rig'], ['dyno', 'Dyno'], ['proving', 'Proving ground']].map(([k, n]) => `<button data-lab="${k}" aria-pressed="${sub === k}">${n}</button>`).join('')}</div>`;
  const cv = curVer(), latest = k => S.tests.find(t => t.kind === k);
  if (sub === 'tunnel') {
    const u = S.ui.tun, t = latest('tunnel'), prev = t && S.tests.find(x => x.kind === 'tunnel' && x.id !== t.id && x.cond.v === t.cond.v && x.cond.yaw === t.cond.yaw && x.cond.dh === t.cond.dh && x.cond.mode === t.cond.mode && x.ver !== t.ver);
    const all = S.tests.filter(x => x.kind === 'tunnel').slice(0, 12);
    pLab.after = () => chart($('#polar'), { series: [{ x: all.map(x => x.res.cda), y: all.map(x => x.res.cla), c: '#45d6e6', pts: 1 }], lab: all.slice(0, 4).map(x => [x.res.cda, x.res.cla, x.id]), xl: 'CdA (m²)', yl: 'ClA (m²)', empty: 'Run the tunnel to build a polar' });
    return head + `<div class="box">${rng('tunV', 'Wind speed', u.v, 80, 340, 5, 'km/h')}${rng('tunYaw', 'Yaw', u.yaw, -10, 10, 0.5, 'deg')}${rng('tunDh', 'Ride height offset', u.dh, -20, 20, 1, 'mm')}
      ${act ? `<label class="fld"><span>Aero mode</span><select id="tunMode"><option value="HD" ${u.mode === 'HD' ? 'selected' : ''}>High downforce</option><option value="LD" ${u.mode === 'LD' ? 'selected' : ''}>Low drag</option></select></label>` : ''}
      <button class="btn pri" data-run="tunnel">Run tunnel test</button></div>
      ${t ? `<div class="box"><div class="note">${t.id} on ${t.ver}${cv && t.ver === cv.id ? '' : ' (outdated for current design)'}, ${t.cond.v} km/h, yaw ${t.cond.yaw}°, offset ${t.cond.dh} mm. ${esc(t.res.model)}</div>
      <div class="grid2" style="margin:8px 0"><div><div class="note">Downforce</div><div class="big">${f(t.res.DF / 1000, 2)} kN</div>${prev ? delta(t.res.DF - prev.res.DF, 1000, ' kN', 2, true, prev.id) : ''}</div><div><div class="note">Drag</div><div class="big">${f(t.res.D / 1000, 2)} kN</div>${prev ? delta(t.res.D - prev.res.D, 1000, ' kN', 2, false, prev.id) : ''}</div>
      <div><div class="note">L/D</div><div class="big">${f(t.res.LD, 2)}</div></div><div><div class="note">Balance</div><div class="big">${f(t.res.bal * 100, 1)}%</div></div></div>
      <table><tr><th>Component</th><th class="r">Downforce</th><th class="r">Drag</th></tr>${Object.entries(t.res.parts).filter(([, v]) => v[0] || v[1]).map(([k, v]) => `<tr><td>${{ fw: 'Front wing', rw: 'Rear wing', floor: 'Floor and diffuser', body: 'Body, cooling, ducts', fan: 'Fan suction' }[k]}</td><td class="r">${f(v[0] / 1000, 2)} kN</td><td class="r">${f(v[1] / 1000, 2)} kN</td></tr>`).join('')}</table>
      <p class="note">Floor ${t.res.floorState}; dynamic ride height ${f(t.res.hF, 1)} mm front, ${f(t.res.hR, 1)} mm rear under load.${t.res.stallW ? ' A wing is past its stall angle.' : ''}</p></div>` : '<div class="box note">No tunnel run yet.</div>'}
      <h3>Aero polar</h3><div class="cfig" id="polar"></div>
      <div class="res"><div class="eq">q = ½ ρ v²
Downforce = q · ClA,  Drag = q · CdA,  L/D = ClA / CdA
Wing: ClA = c0 + slope · α  (stall beyond α_stall),  CdA = cd0 + k_i · ClA²
Floor: ClA = c0 · (h_ref / h)^n · rake factor, attached above h_stall</div></div>`;
  }
  if (sub === 'sweep') {
    const t = latest('sweep');
    pLab.after = () => { if (!t) return chart($('#swc'), { series: [], empty: 'Run a sweep' }); const st = t.res.rows.filter(r => r.st !== 'attached'); chart($('#swc'), { series: [{ x: t.res.rows.map(r => r.h), y: t.res.rows.map(r => r.DF / 1000), c: '#45d6e6', w: 2 }, { x: t.res.rows.map(r => r.h), y: t.res.rows.map(r => r.D / 1000), c: '#ffb020' }], bands: st.length ? [[Math.min(...st.map(r => r.h)), Math.max(...st.map(r => r.h)), 'rgba(255,82,98,.12)']] : [], xl: 'mean static ride height (mm)', yl: 'kN', cursor: (S.def.setup.hF + S.def.setup.hR) / 2 }); };
    return head + `<div class="box">${rng('swV', 'Test speed', S.ui.tun.v, 120, 340, 5, 'km/h')}<button class="btn pri" data-run="sweep">Sweep ride height</button><p class="note">Sweeps the static ride height offset from −25 to +40 mm at fixed speed. Red band: floor stalled or cycling.</p></div>
      ${t ? `<div class="note">${t.id} on ${t.ver}, ${t.cond.v} km/h</div>` : ''}<div class="cfig" id="swc" style="height:230px"></div><div class="legend"><span><i style="background:#45d6e6"></i>Downforce</span><span><i style="background:#ffb020"></i>Drag</span><span>White line: current setup</span></div>`;
  }
  if (sub === 'rig') {
    const t = latest('rig');
    pLab.after = () => { if (!t) return chart($('#rigc'), { series: [], empty: 'Run the rig' }); const fl = AF.FLOORS[S.versions.find(v => v.id === t.ver).def.build.floor]; chart($('#rigc'), { series: [{ x: t.res.series.map(p => p.t), y: t.res.series.map(p => p.h), c: '#45d6e6', w: 1.6 }], hl: fl.hs ? [[fl.hs * 1000, '#ff5262', 'stall'], [fl.hr * 1000, '#3ddc84', 'reattach']] : [], xl: 'time (s)', yl: 'floor height (mm)' });
      chart($('#rigd'), { series: [{ x: t.res.series.map(p => p.t), y: t.res.series.map(p => p.DF / 1000), c: '#ffb020' }], xl: 'time (s)', yl: 'downforce (kN)' }); };
    return head + `<div class="box">${rng('rigV', 'Test speed', S.ui.rig.v, 150, 360, 5, 'km/h')}<button class="btn pri" data-run="rig">Run heave rig</button>
      <p class="note">Speed ramps up over 1.5 s, a kerb strike hits at 2.2 s. The floor's attachment lags its height by 40 ms with stall/reattach hysteresis. Oscillation, if any, comes from the coupled dynamics, not a script.</p></div>
      ${t ? `<div class="box"><div class="note">${t.id} on ${t.ver}, ${t.cond.v} km/h. ${esc(t.res.model)}</div><div class="big" style="color:${t.res.verdict === 'porpoising' ? 'var(--rd)' : t.res.verdict === 'stable' ? 'var(--gn)' : 'var(--am)'}">${esc(t.res.verdict)}</div>
      <div class="pp" style="margin-top:6px"><dt>Amplitude</dt><dd class="num">${f(t.res.amp, 2)} mm</dd><dt>Frequency</dt><dd class="num">${t.res.freq ? f(t.res.freq, 1) + ' Hz' : 'n/a'}</dd><dt>Mean height</dt><dd class="num">${f(t.res.mean, 1)} mm</dd><dt>Bottomed</dt><dd>${t.res.bottomed ? 'yes, plank contact' : 'no'}</dd></div></div>` : ''}
      <div class="cfig" id="rigc"></div><div class="cfig" id="rigd" style="height:150px"></div>`;
  }
  if (sub === 'dyno') {
    const t = latest('dyno');
    pLab.after = () => { if (!t) return chart($('#dyc'), { series: [], empty: 'Run the dyno' }); const r = t.res.rows;
      chart($('#dyc'), { series: [{ x: r.map(x => x.rpm), y: r.map(x => x.P / 1000), c: '#45d6e6', w: 2 }, { x: r.map(x => x.rpm), y: r.map(x => x.T), c: '#ffb020' }], xl: 'rpm', yl: 'kW (cyan) / N·m (amber)', xf: v => v >= 1000 ? (v / 1000) + 'k' : v });
      chart($('#dys'), { series: [{ x: t.res.soak.map(p => p.t), y: t.res.soak.map(p => p.tc), c: '#ff5262' }], hl: [[130, '#ffb020', 'derate starts']], xl: 'seconds at full load', yl: 'coolant °C' }); };
    return head + `<div class="box"><button class="btn pri" data-run="dyno">Run dyno sweep</button><p class="note">Sweeps the parameterized torque map and holds peak power for 180 s at 50 m/s cooling airflow. Internals in the 3D view animate from the swept RPM at 1/150 speed.</p></div>
      ${t ? `<div class="box"><div class="note">${t.id} on ${t.ver}. ${esc(t.res.model)}</div><div class="grid2"><div><div class="note">Peak power</div><div class="big">${f(t.res.peakP / 1000, 0)} kW</div><div class="note">at ${f(t.res.peakRpm, 0)} rpm${t.res.ers ? ', plus ' + t.res.ers / 1000 + ' kW ERS' : ''}</div></div><div><div class="note">Peak torque</div><div class="big">${f(t.res.peakT, 0)} N·m</div></div></div>
      <p class="note">${t.res.soak.at(-1).der < 1 ? `Thermal derate reached ${f((1 - t.res.soak.at(-1).der) * 100, 0)}% after sustained full load. Track use cycles load and airflow, so this is a worst case.` : 'No derate within 180 s at full load.'}</p></div>` : ''}
      <div class="cfig" id="dyc"></div><div class="cfig" id="dys" style="height:150px"></div><div class="res"><div class="eq">P = T · ω,  ω = rpm · 2π / 60
Wheel force = T · gear ratio · η / r_wheel
Coolant: C · dT/dt = Q_fuel · c_f − hA · (v/50)^0.8 · (T − T_amb)</div></div>`;
  }
  const t = latest('proving');
  return head + `<div class="box"><button class="btn pri" data-run="proving">Run proving ground</button><p class="note">Standing acceleration, top speed, straight-line braking from 200 km/h and steady skidpad at 100 and 250 km/h, all on the current snapshot.</p></div>
    ${t ? `<div class="box"><div class="note">${t.id} on ${t.ver}. ${esc(t.res.model)}</div><table>
    <tr><td>0 to 100 km/h</td><td class="r">${f(t.res.t100, 2)} s</td></tr><tr><td>0 to 200 km/h</td><td class="r">${f(t.res.t200, 2)} s</td></tr><tr><td>Top speed</td><td class="r">${f(t.res.vtop * 3.6, 0)} km/h</td></tr>
    <tr><td>200 to 0 km/h</td><td class="r">${f(t.res.brake200, 1)} m</td></tr><tr><td>Skidpad 100 km/h</td><td class="r">${f(t.res.sk100, 2)} g, ${t.res.sk100lim} axle limits</td></tr><tr><td>Skidpad 250 km/h</td><td class="r">${f(t.res.sk250, 2)} g, ${t.res.sk250lim} axle limits</td></tr>
    <tr><td>Brake bias at 250 km/h</td><td class="r">set ${f(t.res.bias * 100, 1)}%, ideal ${f(t.res.idealBias * 100, 1)}%</td></tr><tr><td>Braking limited by</td><td class="r">${esc(t.res.brakeLim)}</td></tr></table></div>` : ''}`;
}
function rng(id, l, v, a, b, st, u) { return `<div class="sl"><div class="top"><span>${l}</span><b id="${id}O">${v} ${u}</b></div><input type="range" id="${id}" min="${a}" max="${b}" step="${st}" value="${v}" style="--v:${(v - a) / (b - a) * 100}%"></div>`; }
function delta(d, sc, u, dp, upGood, ref) { const good = upGood ? d > 0 : d < 0; return `<div class="note" style="color:${Math.abs(d) < 1e-9 ? 'var(--mute)' : good ? 'var(--gn)' : 'var(--rd)'}">${d >= 0 ? '+' : ''}${f(d / sc, dp)}${u} vs ${ref}</div>`; }

/* Track */
function pTrack() {
  const run = S.ui.curRun && testById(S.ui.curRun), cmp = S.ui.cmpRun && testById(S.ui.cmpRun);
  const runs = S.tests.filter(t => t.kind === 'lap' && t.env.track === S.env.track);
  const recs = run && run.res.ch ? advise(run) : [];
  const ex = S.tests.find(t => t.kind === 'exp' && t.env.track === S.env.track);
  const st = S.tests.find(t => t.kind === 'stint' && t.env.track === S.env.track);
  pTrack.after = () => { if (ex) { const r = ex.res.rows; chart($('#expc'), { series: [{ x: r.map(x => x.v), y: r.map(x => x.t), c: '#45d6e6', w: 2 }, { x: r.map(x => x.v), y: r.map(x => x.t), c: '#45d6e6', pts: 1, r: 3 }], xl: ex.res.label, yl: 'lap (s)', cursor: S.def.setup[ex.res.k], yf: v => v.toFixed(2) }); } };
  const tr = AF.TRACKS[S.env.track], trk = AF.buildTrack(S.env.track);
  return `<h2>Track</h2><p class="sub">Fast lap solver: quasi-steady speed envelope with forward and backward passes, load transfer, aero platform, thermal and energy states. Deterministic reference driver on the centreline.</p>
  <div class="box"><label class="fld"><span>Circuit</span><select id="trkSel">${trackOptions()}</select></label>
  <div class="note">${esc(tr.character)}. ${f((tr.len || trk.len) / 1000, 3)} km${tr.real ? `, opened ${tr.opened}` : ''}. ${trackStatLine(S.env.track)}</div>
  <div class="note">${tr.real ? 'Real centerline from survey data (f1-circuits, MIT). Flat: the dataset has no elevation. Solver runs a ' + esc(trk.line) + '.' : 'Original test circuit.'}</div>
  <div class="grid2"><label class="fld"><span>Air density</span><select id="envRho">${[[1.225, 'Sea level 1.225'], [1.16, 'Warm 1.16'], [1.05, 'Altitude 1.05']].map(([v, n]) => `<option value="${v}" ${S.env.rho === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label class="fld"><span>Surface</span><select id="envWet">${['dry', 'damp', 'wet'].map(w => `<option ${S.env.wet === w ? 'selected' : ''}>${w}</option>`).join('')}</select></label>
  <label class="fld"><span>Ambient °C</span><input type="number" id="envTa" value="${S.env.Tamb}" min="-5" max="45"></label><label class="fld"><span>Track °C</span><input type="number" id="envTt" value="${S.env.Ttrack}" min="0" max="65"></label></div>
  ${trackSetupBox()}
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn pri" data-run="lap">Run lap</button><button class="btn" data-run="stint">Run 6-lap stint</button>${V3ok ? `<button class="btn" data-act="view3d">${S.ui.view3d ? 'Telemetry view' : '3D replay'}</button>` : ''}</div></div>
  ${run ? `<div class="box"><div class="note">${run.id} on ${run.ver}, ${esc(AF.TRACKS[run.env.track].name)}, ${run.env.wet}, ρ ${run.env.rho}. Solved in ${run.ms} ms. ${run.legal === 'illegal' ? '<b style="color:var(--rd)">Car illegal under its pack.</b>' : ''}</div>
    <div class="big" style="font-size:44px">${fmtLap(run.res.lapTime)}</div>${cmp && cmp.id !== run.id && cmp.env.track === run.env.track ? delta(run.res.lapTime - cmp.res.lapTime, 1, ' s', 3, false, cmp.id) : ''}
    <table style="margin-top:6px"><tr><th>Sector</th><th class="r">Time</th>${cmp ? `<th class="r">vs ${cmp.id}</th>` : ''}</tr>${run.res.sectors.map((x, i) => `<tr><td>S${i + 1}</td><td class="r">${f(x, 3)}</td>${cmp ? `<td class="r" style="color:${x - cmp.res.sectors[i] < 0 ? 'var(--gn)' : 'var(--rd)'}">${x - cmp.res.sectors[i] >= 0 ? '+' : ''}${f(x - cmp.res.sectors[i], 3)}</td>` : ''}</tr>`).join('')}</table>
    <div class="pp" style="margin-top:8px"><dt>Top / min speed</dt><dd class="num">${f(run.res.summary.vmax * 3.6, 0)} / ${f(run.res.summary.vmin * 3.6, 0)} km/h</dd><dt>Peak lateral</dt><dd class="num">${f(run.res.summary.ayMax, 2)} g</dd><dt>Fuel used</dt><dd class="num">${f(run.res.summary.fuel, 2)} kg</dd>
    ${run.res.summary.dep ? `<dt>ERS</dt><dd class="num">${f(run.res.summary.dep / 1e6, 2)} MJ out, ${f(run.res.summary.regen / 1e6, 2)} MJ in</dd>` : ''}<dt>Max temps</dt><dd class="num">brakes ${f(run.res.summary.tbMax, 0)} °C, coolant ${f(run.res.summary.tcMax, 1)} °C</dd><dt>Tire wear</dt><dd class="num">F ${f(run.res.summary.wear[0], 1)}%, R ${f(run.res.summary.wear[1], 1)}% per lap</dd>${run.res.summary.tMean ? `<dt>Tire temps</dt><dd class="num">F ${f(run.res.summary.tMean[0], 0)} °C, R ${f(run.res.summary.tMean[1], 0)} °C mean; ${f(run.res.summary.inWin * 100, 0)}% of lap in window ${run.res.summary.win[0]} to ${run.res.summary.win[1]} °C</dd>` : ''}</div></div>
    <h3>Race engineer</h3>${recs.length ? recs.map((r, i) => `<div class="rec ${r.w ? 'w' : ''}"><b>${esc(r.t)}</b><div class="note">Observation: ${esc(r.obs)}</div><div class="note">Hypothesis: ${esc(r.hyp)}</div>${r.ch ? `<div class="note">Proposal: ${esc(r.chl)}. Test plan: re-run this lap on the same conditions and compare against ${run.id}.</div><button class="btn sm" data-rec="${i}">Apply proposal</button>` : ''}</div>`).join('') : '<div class="box note">No measured bottleneck stands out. Try a sweep below.</div>'}
    <p class="note">Recommendations come from deterministic rules over this run's diagnostics. They stay proposals until you apply them.</p>` : '<div class="box note">No lap run on this circuit yet.</div>'}
  ${runs.length ? `<h3>Runs on this circuit</h3><div class="box" style="overflow-x:auto"><table><tr><th>Run</th><th>Ver</th><th class="r">Lap</th><th>Show</th><th>Compare</th></tr>${runs.slice(0, 12).map(t => `<tr><td>${t.id}</td><td>${t.ver}</td><td class="r">${fmtLap(t.res.lapTime)}</td><td><input type="radio" name="curR" data-cur="${t.id}" ${S.ui.curRun === t.id ? 'checked' : ''} ${t.res.ch ? '' : 'disabled'} aria-label="Show ${t.id}"></td><td><input type="radio" name="cmpR" data-cmp="${t.id}" ${S.ui.cmpRun === t.id ? 'checked' : ''} ${t.res.ch ? '' : 'disabled'} aria-label="Compare with ${t.id}"></td></tr>`).join('')}</table><p class="note">Older runs keep their summary; telemetry channels are retained for the six most recent.</p></div>` : ''}
  <h3>Sweep experiment</h3><div class="box"><label class="fld"><span>Variable</span><select id="sweepVar">${SWEEP.map(s => `<option value="${s.k}" ${S.ui.sweepVar === s.k ? 'selected' : ''}>${s.l}</option>`).join('')}</select></label><button class="btn" data-run="exp">Run 9-point sweep</button>
  ${ex ? `<div class="note" style="margin-top:6px">${ex.id} on ${ex.ver}: best ${fmtSet(ex.res.k, ex.res.best.v)} at ${f(ex.res.best.t, 3)} s. Other parameters held fixed; same track and conditions.</div><div class="cfig" id="expc"></div><button class="btn sm" data-act="applyBest">Apply best value</button>` : ''}</div>
  ${st ? `<h3>Stint ${st.id}</h3><div class="box" style="overflow-x:auto"><table><tr><th>Lap</th><th class="r">Time</th><th class="r">Wear F/R</th><th class="r">Brake</th><th class="r">Fuel</th>${st.res.laps[0].soc > 0 ? '<th class="r">Energy</th>' : ''}</tr>${st.res.laps.map(l => `<tr><td>${l.lap}</td><td class="r">${f(l.t, 3)}</td><td class="r">${f(l.wear[0], 1)} / ${f(l.wear[1], 1)}%</td><td class="r">${f(l.tbMax, 0)} °C</td><td class="r">${f(l.fuelLeft, 1)} kg</td>${st.res.laps[0].soc > 0 ? `<td class="r">${f(l.soc / 1e6, 2)} MJ</td>` : ''}</tr>`).join('')}</table></div>` : ''}
  <div class="res"><h3>Solver equations</h3><div class="eq">Corner limit: v² · |κ| ≤ a_y,max(v)   (a_y,max from axle capacities with downforce and load transfer)
Forward:  v²(i+1) = v²(i) + 2 · ds · (F_drive − F_drag − F_roll) / M,  F_drive ≤ traction · √(1 − (a_y/a_y,max)²)
Backward: v²(i)   = v²(i+1) + 2 · ds · (a_brake · ellipse + resist / M)
Lap time = Σ ds / v̄.  Periodic start: two laps solved, second reported.</div></div>`;
}
function trackOptions() {
  const cal = (window.AF_CAL2026 || []).filter(id => AF.TRACKS[id]), others = Object.keys(AF.TRACKS).filter(id => AF.TRACKS[id].real && !cal.includes(id)).sort((a, b) => AF.TRACKS[a].name.localeCompare(AF.TRACKS[b].name)), orig = Object.keys(AF.TRACKS).filter(id => !AF.TRACKS[id].real);
  const o = id => `<option value="${id}" ${S.env.track === id ? 'selected' : ''}>${esc(AF.TRACKS[id].name)}${AF.TRACKS[id].loc ? ' · ' + esc(AF.TRACKS[id].loc) : ''}${S.trackSetups[id] ? ' (setup saved)' : ''}</option>`;
  return `<optgroup label="2026 calendar (22 rounds)">${cal.map(o).join('')}</optgroup><optgroup label="Other F1 circuits">${others.map(o).join('')}</optgroup><optgroup label="Original test circuits">${orig.map(o).join('')}</optgroup>`;
}
const statCache = {};
function trackStatLine(id) { const s = statCache[id] || (statCache[id] = AF.trackStats(id)); return `${s.slow} slow, ${s.med} medium and ${s.fast} fast corners; longest straight ${f(s.straight, 0)} m.`; }
function trackSetupBox() {
  const ts = S.trackSetups[S.env.track], op = S.ui.opt;
  return `<div class="box" style="margin:8px 0 0"><b>Setup for this circuit</b><div class="note">${ts ? `Saved ${esc(ts.at)}${ts.lap ? ', ' + fmtLap(ts.lap) + ' when saved' : ''}.` : 'No setup saved for this circuit yet.'}</div>
  ${op ? `<div class="note" style="color:var(--cy)">${esc(op.msg)}</div>` : ''}
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn sm" data-act="saveTS">Save current setup here</button>${ts ? '<button class="btn sm" data-act="loadTS">Load saved setup</button>' : ''}<button class="btn sm pri" data-act="optTS" ${op ? 'disabled' : ''}>Optimize setup for this circuit</button></div>
  <p class="note">The optimizer runs coordinate descent on wing angles, ride height, roll split, springs, final drive and brake bias against this circuit's lap, penalising floor bouncing. It is a local search, not a guaranteed optimum.</p></div>`;
}
function optimizeTrack() {
  if (S.ui.opt) return; const chk = AF.checks(S.def); if (chk.blocked) return toast('Blocked: fix the engineering checks first');
  const P = [['rwA', 2], ['fwA', 1.5], ['rsf', 0.03], ['hF', 3], ['fd', 0.03], ['kF', 25], ['kR', 25], ['bias', 1]], spec = k => AF.SETUP_SPEC.find(x => x.k === k);
  const evalSet = st => { const d = { build: S.def.build, setup: st }, r = AF.lapSolve(d, S.env); return r.lapTime + (r.diag.porp > 0.02 ? 0.3 : 0) + (r.diag.stall > 0.05 ? 0.2 : 0); };
  const start = clone(S.def.setup); let best = clone(start), bestT = evalSet(best), t0 = bestT, n = 1, pass = 0, pi = 0, dir = 1, steps = Object.fromEntries(P);
  const total = P.length * 2 * 3; S.ui.opt = { msg: 'Optimizing...' }; renderPanel();
  const tick = () => {
    if (pass >= 3) return finish();
    const [k] = P[pi], sp = spec(k), cand = clone(best), dv = steps[k] * dir;
    cand[k] = +Math.max(sp.min, Math.min(sp.max, cand[k] + dv)).toFixed(4); if (k === 'hF') cand.hR = +Math.max(20, Math.min(120, cand.hR + (cand.hF - best.hF))).toFixed(1);
    if (cand[k] !== best[k]) { const t = evalSet(cand); n++; if (t < bestT - 0.002) { best = cand; bestT = t; } }
    if (dir === 1) dir = -1; else { dir = 1; pi++; if (pi >= P.length) { pi = 0; pass++; for (const kk in steps) steps[kk] /= 2; } }
    S.ui.opt.msg = `Optimizing: ${n} laps solved, pass ${Math.min(3, pass + 1)} of 3, best ${fmtLap(bestT)} (start ${fmtLap(t0)})`;
    const el = document.querySelector('[data-act="optTS"]'); if (el && el.previousElementSibling) { const m = el.closest('.box').querySelector('.note[style]'); if (m) m.textContent = S.ui.opt.msg; }
    setTimeout(tick, 0);
  };
  const finish = () => {
    const changes = AF.SETUP_SPEC.filter(sp => Math.abs(best[sp.k] - start[sp.k]) > 1e-9).map(sp => `${sp.l}: ${fmtSet(sp.k, start[sp.k])} → ${fmtSet(sp.k, best[sp.k])}`);
    S.ui.opt = null; pushHist(); S.def.setup = best; afterChange(false);
    const t = runTest('opt', { track: S.env.track }, () => ({ start: t0, best: bestT, evals: n, changes })); if (t) { S.trackSetups[S.env.track] = { setup: clone(best), at: new Date().toLocaleString(), lap: bestT }; persist(); }
    toast(`Optimized for ${AF.TRACKS[S.env.track].name}: ${fmtLap(t0)} → ${fmtLap(bestT)} (${changes.length} changes). Saved for this circuit.`); renderPanel(); syncStage();
  };
  setTimeout(tick, 30);
}
const SWEEP = [{ k: 'rwA', l: 'Rear wing incidence', a: -6, b: 6 }, { k: 'fwA', l: 'Front wing incidence', a: -5, b: 5 }, { k: 'rsf', l: 'Roll stiffness front share', a: -0.12, b: 0.12 }, { k: 'hF', l: 'Front ride height', a: -10, b: 14 }, { k: 'fd', l: 'Final drive factor', a: -0.08, b: 0.08 }, { k: 'kF', l: 'Front wheel rate', a: -80, b: 120 }, { k: 'bias', l: 'Brake bias', a: -5, b: 5 }];
function advise(run) {
  const d = run.res.diag, s = run.res.summary, def = (S.versions.find(v => v.id === run.ver) || { def: S.def }).def, su = def.setup, out = [], br = AF.BRAKES[def.build.brakes];
  const add = (t, obs, hyp, ch, chl, w) => out.push({ t, obs, hyp, ch, chl, w });
  if (d.frontLim > 0.65) add('Understeer-limited corners', `front axle saturates first at ${Math.round(d.frontLim * 100)}% of corner-limited points`, 'front tires carry too much lateral load transfer or too little aero load', [['rsf', -0.04], ['fwA', 1]], 'roll stiffness front share −4 points and front wing +1°');
  else if (d.frontLim < 0.25) add('Oversteer-limited corners', `rear axle saturates first at ${Math.round((1 - d.frontLim) * 100)}% of corner-limited points`, 'rear tires are the limit; front grip is unused', [['rsf', 0.04], ['rwA', 1]], 'roll stiffness front share +4 points and rear wing +1°');
  if (d.porp > 0.01 || d.stall > 0.01) add('Floor leaves its attached window', `floor ${d.porp > 0.01 ? 'cycles' : 'stalls'} over ${Math.round((d.porp + d.stall) * 100)}% of the lap`, 'aero compression pushes the floor below its stall height at speed', [['hF', 3], ['hR', 3]], 'raise both ride heights 3 mm, then confirm in the heave rig', true);
  if (d.rev > 0.01) add('Rev limiter on straights', `top gear at the limiter for ${Math.round(d.rev * 100)}% of the lap`, 'gearing too short for this circuit', [['fd', -0.03]], 'final drive −0.03', true);
  if (d.derate > 0) add('Thermal derate', `coolant above 130 °C on ${Math.round(d.derate * 100)}% of the lap (max ${f(s.tcMax, 0)} °C)`, 'heat rejection below the duty cycle', null, 'fit a larger cooling package in Build', true);
  if (s.tbMax > br.fade) add('Brake fade', `front discs reach ${f(s.tbMax, 0)} °C, above the ${br.fade} °C fade point`, 'ducts too small for the braking energy', [['__duct', 'large']], 'larger brake ducts', true);
  else if (s.tbMax < br.opt[0] && su.duct !== 'small') add('Brakes run cold', `front discs peak at ${f(s.tbMax, 0)} °C, below the ${br.opt[0]} °C window`, 'ducts larger than needed; cold discs lose capacity and the drag is wasted', [['__duct', 'small']], 'smaller brake ducts');
  const pv = AF.proving(def, run.env); if (Math.abs(pv.idealBias - su.bias / 100) > 0.012) add('Brake bias off ideal', `set ${f(su.bias, 1)}%, ideal ${f(pv.idealBias * 100, 1)}% at 250 km/h; ${pv.brakeLim}`, 'the locking axle caps deceleration', [['bias', Math.round(pv.idealBias * 200) / 2 - su.bias]], 'set bias to ' + f(Math.round(pv.idealBias * 200) / 2, 1) + '%');
  return out;
}

/* Tires */
function pTires() {
  const s = S.def.setup, fam = AF.TIRES[S.def.build.tires], car = AF.prep(S.def, S.env), fc = car.factors, last = S.tests.find(t => t.kind === 'lap' && t.res.summary && t.res.summary.tMean), cmp = S.tests.find(t => t.kind === 'tirecmp' && t.env.track === S.env.track);
  const offs = S.def.build.tires === 'period' ? -15 : 0;
  pTires.after = () => {
    const xs = []; for (let T = 20; T <= 160; T += 2) xs.push(T);
    const ser = ['soft', 'medium', 'hard'].map(c => { const w = [AF.COMPOUND[c].win[0] + offs, AF.COMPOUND[c].win[1] + offs]; return { x: xs, y: xs.map(T => fam.mu[c] * AF.tempGrip(w, T)), c: AF.COMPOUND[c].band, w: c === s.compound ? 2.6 : 1.3 }; });
    chart($('#tgc'), { series: ser, xl: 'tire temperature (°C)', yl: 'friction coefficient', cursor: last ? (last.res.summary.tMean[0] + last.res.summary.tMean[1]) / 2 : null, yf: v => v.toFixed(2) });
    if (cmp) chart($('#tcc'), { series: cmp.res.runs.map(r => ({ x: r.laps.map(l => l.lap), y: r.laps.map(l => l.t), c: AF.COMPOUND[r.c].band, w: 2 })), xl: 'lap', yl: 'lap time (s)', yf: v => v.toFixed(1) });
  };
  return `<h2>Tires</h2><p class="sub">${esc(fam.name)}. Grip depends on load, temperature window, pressure, camber and wear. Temperatures are one lumped node per axle.</p>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${AF.SETUP_CHOICES.compound.map(c => { const co = AF.COMPOUND[c]; return `<button class="box" data-cmpd="${c}" style="margin:0;text-align:left;cursor:pointer;${s.compound === c ? 'border-color:var(--cy)' : ''}"><div style="display:flex;align-items:center;gap:8px"><span style="width:22px;height:22px;border-radius:50%;border:5px solid ${co.band};background:#111"></span><b>${co.name}</b></div>
    <div class="num" style="font-size:13px;margin-top:4px">μ ${f(fam.mu[c], 2)} · ${co.win[0] + offs} to ${co.win[1] + offs} °C · wear ×${f(co.wear, 1)}</div><div class="note">${esc(co.note)}</div></button>`; }).join('')}</div>
  <h3>Construction</h3><div class="box">${tireSection()}<p class="note">Generic radial racing construction for illustration. The model treats the tire as load-sensitive friction with an operating window, not as plies and belts.</p></div>
  <h3>Grip versus temperature</h3><div class="cfig" id="tgc"></div><div class="legend">${['soft', 'medium', 'hard'].map(c => `<span><i style="background:${AF.COMPOUND[c].band}"></i>${AF.COMPOUND[c].name}</span>`).join('')}<span>White line: mean temperature of the last lap run</span></div>
  <h3>Current setup effect</h3><div class="box"><table><tr><th></th><th class="r">Front</th><th class="r">Rear</th></tr>
    <tr><td>Pressure</td><td class="r">${f(s.pF, 1)} psi</td><td class="r">${f(s.pR, 1)} psi</td></tr><tr><td>Pressure grip factor</td><td class="r">${f(fc.pFf, 3)}</td><td class="r">${f(fc.pRf, 3)}</td></tr>
    <tr><td>Camber</td><td class="r">${f(s.camF, 1)}°</td><td class="r">${f(s.camR, 1)}°</td></tr><tr><td>Camber grip factor</td><td class="r">${f(fc.camFf, 3)}</td><td class="r">${f(fc.camRf, 3)}</td></tr>
    <tr><td>Effective friction</td><td class="r">${f(car.muF, 3)}</td><td class="r">${f(car.muR, 3)}</td></tr>
    ${last ? `<tr><td>Last run mean temp (${last.id})</td><td class="r">${f(last.res.summary.tMean[0], 0)} °C</td><td class="r">${f(last.res.summary.tMean[1], 0)} °C</td></tr><tr><td>Wear per lap</td><td class="r">${f(last.res.summary.wear[0], 1)}%</td><td class="r">${f(last.res.summary.wear[1], 1)}%</td></tr>` : ''}</table>
    <p class="note">Track ${S.env.Ttrack} °C, ${S.env.wet}. Change pressure and camber in Setup.</p></div>
  <h3>Compound comparison</h3><div class="box"><button class="btn pri" data-act="tireCmp" ${S.ui.tcmp ? 'disabled' : ''}>${S.ui.tcmp ? esc(S.ui.tcmp) : 'Run 10 laps on soft, medium and hard'}</button>
  ${cmp ? `<div class="note" style="margin-top:6px">${cmp.id} on ${cmp.ver}, ${esc(AF.TRACKS[cmp.env.track].name)}. Same car and fuel, tire state carried lap to lap.</div><div class="cfig" id="tcc"></div>
    <table><tr><th>Compound</th><th class="r">10 laps</th><th class="r">Best</th><th class="r">Final wear F/R</th><th class="r">Final temp F/R</th></tr>${cmp.res.runs.map(r => `<tr><td><span class="sw" style="background:${AF.COMPOUND[r.c].band}"></span> ${AF.COMPOUND[r.c].name}</td><td class="r">${f(r.total, 2)} s</td><td class="r">${f(r.best, 3)}</td><td class="r">${f(r.laps.at(-1).wear[0], 0)} / ${f(r.laps.at(-1).wear[1], 0)}%</td><td class="r">${f(r.laps.at(-1).tMean[0], 0)} / ${f(r.laps.at(-1).tMean[1], 0)} °C</td></tr>`).join('')}</table>
    <p class="note">Fastest over 10 laps: ${AF.COMPOUND[cmp.res.runs.reduce((a, b) => b.total < a.total ? b : a).c].name}. Pit stops are not simulated.</p>` : '<p class="note">Compares degradation, temperatures and total time on the current circuit.</p>'}</div>`;
}
function tireSection() {
  const L = [['Tread compound', 300, 30], ['Cap ply', 300, 52], ['Aramid belts', 300, 74], ['Nylon carcass plies', 300, 112], ['Sidewall', 300, 150], ['Inner liner', 300, 178], ['Bead filler (apex)', 300, 206], ['Bead core', 300, 232]];
  return `<svg viewBox="0 0 460 260" style="width:100%;height:auto;display:block" role="img" aria-label="Tire cross-section">
    <path d="M40 40 Q40 20 70 20 L230 20 Q260 20 260 40 L262 120 Q266 190 230 222 L200 236 L60 236 L30 222 Q-6 190 -2 120 Z" transform="translate(20,0)" fill="#1b1c1f" stroke="#555" />
    <path d="M70 28 L230 28" transform="translate(20,0)" stroke="#e8c547" stroke-width="3"/><path d="M66 36 L234 36" transform="translate(20,0)" stroke="#9aa4ae" stroke-width="3"/><path d="M68 42 L232 42" transform="translate(20,0)" stroke="#9aa4ae" stroke-width="3"/>
    <path d="M50 50 Q20 120 40 210 M250 50 Q280 120 260 210" transform="translate(20,0)" stroke="#c9b48a" stroke-width="3" fill="none"/><path d="M58 56 Q34 120 52 206 M242 56 Q266 120 248 206" transform="translate(20,0)" stroke="#6b6f76" stroke-width="2" fill="none"/>
    <path d="M44 205 L64 205 L60 228 L46 228 Z M236 205 L256 205 L254 228 L240 228 Z" transform="translate(20,0)" fill="#3a3d42"/><circle cx="74" cy="226" r="7" fill="#b8bec6"/><circle cx="266" cy="226" r="7" fill="#b8bec6"/>
    <rect x="40" y="236" width="260" height="14" fill="#2a2d33"/><text x="170" y="248" text-anchor="middle" style="font-size:11px">rim</text>
    ${L.map(([n, x, y], i) => { const ty = [27, 36, 42, 95, 150, 160, 212, 226][i], tx = [200, 210, 212, 270, 282, 262, 260, 266][i]; return `<line x1="${tx}" y1="${ty}" x2="${x + 18}" y2="${y - 4}" stroke="#5b6878"/><text x="${x + 22}" y="${y}" class="v" style="font-size:12px">${n}</text>`; }).join('')}</svg>`;
}
function runTireCompare() {
  if (S.ui.tcmp) return; if (AF.checks(S.def).blocked) return toast('Blocked: fix the engineering checks first');
  const runs = [], list = ['soft', 'medium', 'hard']; let i = 0; S.ui.tcmp = 'Running soft...'; renderPanel();
  const step = () => { if (i >= list.length) { S.ui.tcmp = null; const t = runTest('tirecmp', { laps: 10 }, () => ({ runs })); if (t) toast('Compound comparison recorded: ' + t.id); renderPanel(); return; }
    const d = clone(S.def); d.setup.compound = list[i]; const r = AF.lapSolve(d, S.env, { laps: 10 }); runs.push({ c: list[i], laps: r.laps, total: r.laps.reduce((a, l) => a + l.t, 0), best: r.best }); i++;
    S.ui.tcmp = i < list.length ? 'Running ' + list[i] + '...' : 'Finishing...'; const b = document.querySelector('[data-act="tireCmp"]'); if (b) b.textContent = S.ui.tcmp; setTimeout(step, 20); };
  setTimeout(step, 30);
}

/* Telemetry stage */
const CHN = { tT: ['Tire temperature F/R', '°C'], thr: ['Throttle and brake', '%'], gear: ['Gear', ''], rpm: ['Engine speed', 'rpm'], ay: ['Lateral g', 'g'], ax: ['Longitudinal g', 'g'], DF: ['Downforce', 'kN'], D: ['Drag', 'kN'], h: ['Ride height F/R', 'mm'], bal: ['Aero balance', '% F'], soc: ['Energy store', '%'], tb: ['Front brake temperature', '°C'], tc: ['Coolant temperature', '°C'], fuel: ['Fuel', 'kg'] };
function chSeries(run, k, col, dash) {
  const c = run.res.ch, s = c.s, g = (arr, m = 1) => ({ x: s, y: arr.map(v => v * m), c: col, dash });
  if (k === 'thr') return [g(c.thr, 100), Object.assign(g(c.brk, 100), { c: dash ? '#a0424c' : '#ff5262' })];
  if (k === 'DF' || k === 'D') return [g(c[k], 0.001)];
  if (k === 'h') return [g(c.hF), Object.assign(g(c.hR), { c: dash ? '#7a6a2a' : '#ffb020' })];
  if (k === 'tT') return c.tTf ? [g(c.tTf), Object.assign(g(c.tTr), { c: dash ? '#7a6a2a' : '#ffb020' })] : [];
  if (k === 'bal' || k === 'soc') return [g(c[k], 100)];
  return [g(c[k])];
}
function renderTele() {
  const tele = $('#tele'), run = S.ui.curRun && testById(S.ui.curRun), cmp = S.ui.cmpRun && testById(S.ui.cmpRun);
  if (!run || !run.res.ch) { tele.innerHTML = `<div class="card" style="grid-column:1/-1"><h3>Telemetry workstation</h3><p class="note">Run a lap from the panel to record channels.</p></div>`; return; }
  const cOK = cmp && cmp.res.ch && cmp.id !== run.id && cmp.env.track === run.env.track;
  if (!tele.querySelector('#tmap')) tele.innerHTML = `<div class="card" style="grid-row:span 2"><h3>Circuit <span class="note" id="curTxt"></span></h3><div class="fig" id="tmap"></div><div class="legend" id="tleg"></div><div style="display:flex;gap:6px;margin-top:6px"><button class="btn sm" data-act="play">Play reference lap</button></div></div>
    <div class="card"><h3>Speed <span class="legend" id="spLeg"></span></h3><div class="fig" id="tsp" style="flex:3"></div><div class="fig" id="tdl" style="flex:1.3;min-height:90px"></div></div>
    <div class="card"><h3><select id="teleA">${Object.entries(CHN).map(([k, v]) => `<option value="${k}" ${S.ui.teleA === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select><select id="teleB">${Object.entries(CHN).map(([k, v]) => `<option value="${k}" ${S.ui.teleB === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></h3><div class="fig" id="ta"></div><div class="fig" id="tb"></div></div>`;
  $('#spLeg').innerHTML = `<span><i style="background:#45d6e6"></i>${run.id}</span>${cOK ? `<span><i style="background:#8a96a6"></i>${cmp.id}</span>` : ''}`;
  const onX = x => { S.ui.cursor = x; schedTele(); };
  const sp = [{ x: run.res.ch.s, y: run.res.ch.v.map(v => v * 3.6), c: '#45d6e6', w: 1.8 }];
  let deltaS = null;
  if (cOK) { sp.push({ x: cmp.res.ch.s, y: cmp.res.ch.v.map(v => v * 3.6), c: '#8a96a6', dash: 1 });
    const tA = cum(run.res.ch), tB = cum(cmp.res.ch), n = Math.min(tA.length, tB.length); deltaS = { x: run.res.ch.s.slice(0, n), y: tA.slice(0, n).map((v, i) => v - tB[i]) }; }
  const ymax = Math.max(...sp[0].y) * 1.05;
  chart($('#tsp'), { series: sp, cursor: S.ui.cursor, onX, yl: 'km/h', yr: [0, ymax] });
  chart($('#tdl'), { series: deltaS ? [{ x: deltaS.x, y: deltaS.y, c: '#3ddc84', w: 1.6 }] : [], cursor: S.ui.cursor, onX, hl: deltaS ? [[0, '#5b6878', '']] : [], yl: deltaS ? 'time delta vs ' + cmp.id + ' (s), below 0 = gaining' : '', xl: 'distance (m)', empty: 'Pick a compare run on this circuit to see time delta by distance', yf: v => v.toFixed(2) });
  const A = CHN[S.ui.teleA], B = CHN[S.ui.teleB];
  chart($('#ta'), { series: chSeries(run, S.ui.teleA, '#45d6e6').concat(cOK ? chSeries(cmp, S.ui.teleA, '#8a96a6', 1) : []), cursor: S.ui.cursor, onX, yl: A[0] + (A[1] ? ' (' + A[1] + ')' : '') });
  chart($('#tb'), { series: chSeries(run, S.ui.teleB, '#ffb020').concat(cOK ? chSeries(cmp, S.ui.teleB, '#8a96a6', 1) : []), cursor: S.ui.cursor, onX, yl: B[0] + (B[1] ? ' (' + B[1] + ')' : '') });
  drawMap(run); curText(run);
}
function cum(ch) { const t = [0]; for (let i = 1; i < ch.s.length; i++) t.push(t[i - 1] + (ch.s[i] - ch.s[i - 1]) / Math.max(1, (ch.v[i] + ch.v[i - 1]) / 2)); return t; }
let teleQ = false;
function schedTele() { if (teleQ) return; teleQ = true; requestAnimationFrame(() => { teleQ = false; if (S.tab === 'track') { if (!S.ui.view3d) renderTele(); else applyReplay(); } }); }
function drawMap(run) {
  const host = $('#tmap'); const trk = AF.buildTrack(run.env.track), c = run.res.ch;
  let svg = host.querySelector('svg'); if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); host.appendChild(svg); }
  const xs = trk.xs, ys = trk.ys, x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), pad = 60;
  svg.setAttribute('viewBox', `${x0 - pad} ${-y1 - pad} ${x1 - x0 + 2 * pad} ${y1 - y0 + 2 * pad}`); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  const vmin = Math.min(...c.v), vmax = Math.max(...c.v), sw = (x1 - x0) / 90;
  let h = trk.cx ? [1, -1].map(s => `<polyline points="${trk.cx.map((x, i) => (x + trk.nx[i] * trk.half * s).toFixed(1) + ',' + (-(trk.cy[i] + trk.ny[i] * trk.half * s)).toFixed(1)).join(' ')}" fill="none" stroke="#3a4656" stroke-width="${sw * 0.35}"/>`).join('') + `<polyline points="${trk.cx.map((x, i) => x.toFixed(1) + ',' + (-trk.cy[i]).toFixed(1)).join(' ')}" fill="none" stroke="#1f2833" stroke-width="${trk.half * 2}" stroke-linejoin="round" opacity="0.9"/>` : `<polyline points="${xs.map((x, i) => x + ',' + (-ys[i])).join(' ')} ${xs[0]},${-ys[0]}" fill="none" stroke="#1f2833" stroke-width="${sw * 3.2}" stroke-linejoin="round"/>`;
  for (let i = 0; i < trk.N; i += 2) { const j = Math.min(trk.N - 1, i + 2), k = (c.v[i] - vmin) / (vmax - vmin || 1); h += `<line x1="${xs[i]}" y1="${-ys[i]}" x2="${xs[j]}" y2="${-ys[j]}" stroke="${speedCol(k)}" stroke-width="${sw * 1.6}" stroke-linecap="round"/>`; }
  for (const fr of [1 / 3, 2 / 3]) { const i = Math.floor(fr * trk.N); h += `<circle cx="${xs[i]}" cy="${-ys[i]}" r="${sw * 1.6}" fill="#0a0d12" stroke="#9aa8b8" stroke-width="${sw * 0.4}"/>`; }
  h += `<rect x="${xs[0] - sw * 0.6}" y="${-ys[0] - sw * 3}" width="${sw * 1.2}" height="${sw * 6}" fill="#e8eef4"/>`;
  const ci = Math.min(trk.N - 1, Math.round((S.ui.cursor || 0) / trk.ds));
  h += `<circle cx="${xs[ci]}" cy="${-ys[ci]}" r="${sw * 2.6}" fill="#e8eef4" stroke="#0a0d12" stroke-width="${sw * 0.6}"/>`;
  svg.innerHTML = h;
  svg.onpointermove = svg.onpointerdown = e => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse()); let bi = 0, bd = 1e18; for (let i = 0; i < trk.N; i++) { const d = (xs[i] - p.x) ** 2 + (-ys[i] - p.y) ** 2; if (d < bd) { bd = d; bi = i; } } if (bd < (sw * 8) ** 2) { S.ui.cursor = bi * trk.ds; schedTele(); } };
  $('#tleg').innerHTML = `<span><i style="background:${speedCol(0)}"></i>${f(vmin * 3.6, 0)} km/h</span><span><i style="background:${speedCol(1)}"></i>${f(vmax * 3.6, 0)} km/h</span><span>Circles: sector lines</span>`;
}
function speedCol(k) { const a = [[255, 82, 98], [255, 176, 32], [69, 214, 230]]; const s = k < 0.5 ? [a[0], a[1], k * 2] : [a[1], a[2], (k - 0.5) * 2]; return `rgb(${s[0].map((v, i) => Math.round(v + (s[1][i] - v) * s[2])).join(',')})`; }
function curText(run) {
  const c = run.res.ch, i = Math.min(c.s.length - 1, Math.round((S.ui.cursor || 0) / 4));
  if (SND.on) SND.set({ rpm: c.rpm[i], thr: c.thr[i], v: c.v[i], ay: c.ay[i] });
  $('#curTxt').textContent = `${f(c.s[i], 0)} m · ${f(c.v[i] * 3.6, 0)} km/h · gear ${c.gear[i]} · ${c.lim[i]} · floor ${c.floor[i]}${c.ld[i] ? ' · low-drag mode' : ''}`;
}
function applyReplay() {
  const run = S.ui.curRun && testById(S.ui.curRun); if (!run || !run.res.ch || !V3ok) return; const c = run.res.ch, i = Math.min(c.s.length - 1, Math.round((S.ui.cursor || 0) / 4));
  V3.setViz({ hF: c.hF[i], hR: c.hR[i], tb: c.tb[i], spin: c.v[i] / 0.36, rpm: c.rpm[i] });
  if (SND.on) SND.set({ rpm: c.rpm[i], thr: c.thr[i], v: c.v[i], ay: c.ay[i] });
}
let playT = null;
function play() {
  const run = S.ui.curRun && testById(S.ui.curRun); if (!run || !run.res.ch) return; if (playT) { cancelAnimationFrame(playT); playT = null; return; }
  const t = cum(run.res.ch), s = run.res.ch.s, total = t.at(-1), speed = 4; let t0 = null;
  const step = now => { if (t0 == null) t0 = now; const el = (now - t0) / 1000 * speed; if (el >= total || S.tab !== 'track') { playT = null; return; } let i = 0; while (i < t.length - 1 && t[i] < el) i++; S.ui.cursor = s[i]; schedTele(); playT = requestAnimationFrame(step); };
  playT = requestAnimationFrame(step);
}

/* Livery */
function pLivery() {
  const lv = S.livery, h = hashDef();
  return `<h2>Livery studio</h2><p class="sub">Cosmetic zones, finish and decals. Nothing here enters the physics snapshot.</p>
  <div class="box" style="border-color:#1f6b45"><b>Livery independence check</b><div class="pp" style="margin-top:4px"><dt>Physical hash</dt><dd class="mono">${h}</dd><dt>Livery edits</dt><dd class="num" id="livEdits">${livEdits}</dd><dt>Result</dt><dd style="color:var(--gn)">${livHash0 === h || livEdits === 0 ? 'hash unchanged by livery edits' : 'design changed outside the livery'}</dd></div></div>
  <h3>Palettes</h3><div style="display:flex;gap:6px;flex-wrap:wrap">${PRESET_LIV.map((p, i) => `<button class="btn sm" data-livp="${i}"><span class="sw" style="background:${p.primary}"></span> <span class="sw" style="background:${p.secondary}"></span> <span class="sw" style="background:${p.accent}"></span> ${esc(p.name)}</button>`).join('')}</div>
  <div class="grid2" style="margin-top:8px">${[['primary', 'Primary'], ['secondary', 'Secondary'], ['accent', 'Accent'], ['rim', 'Rims'], ['numColor', 'Number and text']].map(([k, n]) => `<label class="fld"><span>${n}</span><input type="color" data-liv="${k}" value="${esc(lv[k])}" style="width:100%;height:40px;padding:2px"></label>`).join('')}</div>
  <div class="grid2"><label class="fld"><span>Scheme</span><select data-liv="scheme">${[['solid', 'Solid'], ['split', 'Two-tone split'], ['tipped', 'Tipped accents'], ['reverse', 'Reverse spine'], ['carbon', 'Bare carbon'], ['fade', 'Front-to-rear fade'], ['sash', 'Chevron sash'], ['stripes', 'Twin centre stripes']].map(([k, n]) => `<option value="${k}" ${lv.scheme === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label class="fld"><span>Helmet design</span><select data-liv="helmet">${[['arrow', 'Swept arrow'], ['halves', 'Split halves'], ['stars', 'Star crown'], ['flow', 'Flow lines']].map(([k, n]) => `<option value="${k}" ${(lv.helmet || 'arrow') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label class="fld"><span>Visor</span><select data-liv="visor">${[['iridium', 'Iridium blue mirror'], ['gold', 'Gold mirror'], ['violet', 'Violet mirror'], ['smoke', 'Dark smoke']].map(([k, n]) => `<option value="${k}" ${(lv.visor || 'iridium') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label class="fld"><span>Finish</span><select data-liv="finish">${['gloss', 'satin', 'matte', 'metallic'].map(k => `<option ${lv.finish === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
  <label class="fld"><span>Race number</span><input type="text" data-liv="number" value="${esc(lv.number)}" maxlength="3" inputmode="numeric"></label><label class="fld"><span>Team lettering</span><input type="text" data-liv="team" value="${esc(lv.team)}" maxlength="18"></label></div>
  <h3>Your sponsors</h3><div class="grid2"><label class="fld"><span>Engine cover</span><input type="text" data-liv="sp1" value="${esc(lv.sp1 || '')}" maxlength="14"></label><label class="fld"><span>Cockpit sides and front endplates</span><input type="text" data-liv="sp2" value="${esc(lv.sp2 || '')}" maxlength="14"></label><label class="fld"><span>Rear wing endplates</span><input type="text" data-liv="sp3" value="${esc(lv.sp3 || '')}" maxlength="14"></label></div>
  <p class="note">Real team liveries and sponsor logos are other companies' trademarks, so they are not included. Use your own names and colours.</p>
  <p class="note">Zones: body (tub, nose, sidepods, cover, fin), endplates, wing elements, helmet, wheel spokes, calipers and rims. Decals: number on the fin and nose, team lettering on the sidepods. Imported artwork is not supported in this release.</p>`;
}
let livEdits = 0, livHash0 = null;

/* Rules */
function pRules() {
  const b = S.def.build, era = AF.ERAS[b.era], prev = S.ui.preview;
  const pv = prev && prev !== b.era ? AF.checks({ build: Object.assign({}, b, { era: prev }), setup: S.def.setup }) : null;
  const tbl = list => `<table>${list.map(c => `<tr><td><span class="st ${c.st}">${c.st}</span></td><td>${esc(c.label)}<div class="note">${esc(c.detail)}</div></td></tr>`).join('')}</table>`;
  return `<h2>Rules</h2><p class="sub">Original fictional packs inspired by broad eras of single-seater technology. Not official regulations.</p>
  <div class="box"><b>${esc(era.name)}</b><div class="note">${esc(era.insp)}</div><p style="margin:6px 0 0">${esc(era.note)}</p><div style="margin-top:8px"><span class="chip ${statusChip(est.chk.status)}">${esc(est.chk.status)}</span></div></div>
  <h3>Regulation checks</h3><div class="box">${tbl(est.chk.list.filter(c => c.kind === 'rule'))}</div>
  <h3>Engineering checks</h3><div class="box">${tbl(est.chk.list.filter(c => c.kind === 'eng'))}<p class="note">Engineering checks apply in every pack, Outlaw included. Fail or unsupported blocks tests.</p></div>
  <h3>Migration preview</h3><div class="box"><label class="fld"><span>Check this car against</span><select id="prevEra"><option value="">Choose a pack</option>${Object.entries(AF.ERAS).filter(([k]) => k !== b.era).map(([k, e]) => `<option value="${k}" ${prev === k ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}</select></label>
  ${pv ? `<div class="note">Result under ${esc(AF.ERAS[prev].name)}: <b>${esc(pv.status)}</b></div>${tbl(pv.list.filter(c => c.st !== 'pass'))}<button class="btn sm pri" data-act="migrate">Migrate (current design is saved as a version first)</button>` : ''}</div>`;
}

/* Archive */
function diffDefs(a, b) { const out = []; for (const sec of ['build', 'setup']) for (const k of Object.keys(b[sec])) if (JSON.stringify(a[sec][k]) !== JSON.stringify(b[sec][k])) out.push(`${k}: ${a[sec][k]} → ${b[sec][k]}`); return out; }
function pArchive() {
  const cv = curVer();
  return `<h2>Design archive</h2><p class="sub">Versions are immutable snapshots of hardware and setup. Tests point at the version they ran on and are never recomputed.</p>
  <div class="box"><label class="fld"><span>Version label</span><input type="text" id="verLabel" placeholder="Describe this change" maxlength="60"></label><button class="btn pri" data-act="saveVer">Save current as version</button></div>
  <h3>Versions</h3>${S.versions.map(v => { const p = S.versions.find(x => x.id === v.parent), d = p ? diffDefs(p.def, v.def) : []; const n = S.tests.filter(t => t.ver === v.id).length;
    return `<div class="box"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${v.id} ${cv && cv.id === v.id ? '<span class="chip ok">current</span>' : ''}</b><span class="note">${esc(v.at)}</span></div><div>${esc(v.label)}</div><div class="note">${p ? 'from ' + p.id + ': ' + esc(d.slice(0, 6).join(', ') || 'no change') + (d.length > 6 ? ', +' + (d.length - 6) + ' more' : '') : 'root version'}. ${n} test${n === 1 ? '' : 's'}. Hash <span class="mono">${v.hash}</span></div><button class="btn sm" data-loadv="${v.id}" style="margin-top:6px">Load into editor</button></div>`; }).join('') || '<div class="box note">No versions yet.</div>'}
  <h3>Test records</h3><div class="box" style="overflow-x:auto"><table><tr><th>Test</th><th>Kind</th><th>Ver</th><th>Result</th></tr>${S.tests.slice(0, 40).map(t => `<tr><td>${t.id}</td><td>${kindName[t.kind]}</td><td>${t.ver}${cv && cv.id === t.ver ? '' : ' <span class="note">outdated</span>'}</td><td>${esc(testSum(t))}</td></tr>`).join('')}</table></div>
  <h3>Save file</h3><div class="box"><p class="note">Your work is kept in this browser when storage is available. Copy the JSON to keep it elsewhere; paste it back to restore. Imports are validated as data and never executed.</p><button class="btn sm" data-act="copyJson">Copy save JSON</button>
  <textarea id="impTxt" rows="3" style="width:100%;margin-top:8px" placeholder="Paste a save JSON here"></textarea><button class="btn sm" data-act="importJson">Import</button> <button class="btn sm" data-act="resetAll">Reset to new project</button></div>`;
}
function testSum(t) {
  const r = t.res; if (!r) return '';
  if (t.kind === 'tunnel') return `${f(r.DF / 1000, 2)} kN DF, ${f(r.D / 1000, 2)} kN drag @ ${t.cond.v} km/h`;
  if (t.kind === 'lap') return `${fmtLap(r.lapTime)} ${AF.TRACKS[t.env.track].name}`;
  if (t.kind === 'stint') return `${r.laps.length} laps, best ${f(r.best, 3)} s`;
  if (t.kind === 'rig') return `${r.verdict} @ ${t.cond.v} km/h`;
  if (t.kind === 'dyno') return `${f(r.peakP / 1000, 0)} kW peak`;
  if (t.kind === 'proving') return `0-200 ${f(r.t200, 2)} s, top ${f(r.vtop * 3.6, 0)} km/h`;
  if (t.kind === 'sweep') return `ride sweep @ ${t.cond.v} km/h`;
  if (t.kind === 'exp') return `${r.label}: best ${f(r.best.t, 3)} s`;
  return '';
}

/* ---------------- actions ---------------- */
function toast(m) { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', 3600); }
function setSetup(k, v, histOn) { if (histOn) pushHist(); S.def.setup[k] = v; afterChange(false); }
function applyChanges(list) {
  pushHist(); for (const [k, dv] of list) { if (k === '__duct') { S.def.setup.duct = dv; continue; } const sp = AF.SETUP_SPEC.find(x => x.k === k); S.def.setup[k] = +Math.max(sp.min, Math.min(sp.max, S.def.setup[k] + dv)).toFixed(4); }
  afterChange(false);
}
function doRun(kind) {
  let t;
  if (kind === 'tunnel') { const u = S.ui.tun; t = runTest('tunnel', { v: u.v, yaw: u.yaw, dh: u.dh, mode: u.mode }, () => AF.tunnel(S.def, S.env, { v: u.v / 3.6, yaw: u.yaw, dh: u.dh, mode: u.mode })); }
  if (kind === 'sweep') t = runTest('sweep', { v: S.ui.tun.v }, () => ({ rows: AF.rideSweep(S.def, S.env, S.ui.tun.v / 3.6) }));
  if (kind === 'rig') t = runTest('rig', { v: S.ui.rig.v }, () => AF.porpoise(S.def, S.env, S.ui.rig.v / 3.6));
  if (kind === 'dyno') { t = runTest('dyno', {}, () => AF.dyno(S.def, S.env)); if (t && V3ok) animDyno(t.res); }
  if (kind === 'proving') t = runTest('proving', {}, () => AF.proving(S.def, S.env));
  if (kind === 'lap') { t = runTest('lap', { laps: 1 }, () => AF.lapSolve(S.def, S.env)); if (t) { if (S.ui.curRun && testById(S.ui.curRun) && testById(S.ui.curRun).env.track === S.env.track) S.ui.cmpRun = S.ui.curRun; S.ui.curRun = t.id; } }
  if (kind === 'stint') t = runTest('stint', { laps: 6 }, () => { const r = AF.lapSolve(S.def, S.env, { laps: 6 }); r.ch = null; return r; });
  if (kind === 'exp') { const sw = SWEEP.find(x => x.k === S.ui.sweepVar), sp = AF.SETUP_SPEC.find(x => x.k === sw.k), base = S.def.setup[sw.k];
    t = runTest('exp', { k: sw.k }, () => { const rows = []; for (let i = 0; i < 9; i++) { const v = +Math.max(sp.min, Math.min(sp.max, base + sw.a + (sw.b - sw.a) * i / 8)).toFixed(4); if (rows.some(r => r.v === v)) continue; const d = clone(S.def); d.setup[sw.k] = v; rows.push({ v, t: AF.lapSolve(d, S.env).lapTime }); }
      const best = rows.reduce((a, b) => b.t < a.t ? b : a); return { k: sw.k, label: sw.l, rows, best }; }); }
  if (t) { toast(`${t.id} ${kindName[t.kind]} recorded on ${t.ver}`); renderHeader(); renderStrip(); syncStage(); }
  renderPanel();
}
function animDyno(res) {
  const r0 = res.rows[0].rpm, r1 = res.red; let t0 = null; dynoActive = true;
  const step = now => { if (t0 == null) t0 = now; const k = (now - t0) / 4500; if (k > 1 || S.tab !== 'lab') { V3.setViz({ rpm: 0 }); dynoActive = false; SND.set({ rpm: 0, thr: 0 }); return; } const rp = r0 + (r1 - r0) * k; V3.setViz({ rpm: rp }); SND.set({ rpm: rp, thr: 1, v: 0, ay: 0 }); requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------------- events ---------------- */
let dragHist = {};
document.addEventListener('click', e => {
  const el = e.target.closest('button,[data-pick],input[type=radio]'); if (!el) return;
  const d = el.dataset;
  if (d.tab) return setTab(d.tab);
  if (d.cam && V3ok) return V3.goCam(d.cam);
  if (d.l) { S.level = d.l; renderHeader(); renderPanel(); persist(); return; }
  if (d.hide) { e.stopPropagation(); const p = V3.parts.find(x => x.id === d.hide); V3.setHidden(d.hide, !p.hidden); return renderPanel(); }
  if (d.pick) { pickPart(d.pick); return; }
  if (d.lab) { S.ui.labSub = d.lab; renderPanel(); syncStage(); return; }
  if (d.run) { const btn = el; btn.disabled = true; btn.textContent = 'Running...'; setTimeout(() => doRun(d.run), 30); return; }
  if (d.goal) { const ch = GOALS[d.goal].map(([k, dv]) => { const sp = AF.SETUP_SPEC.find(x => x.k === k), from = S.def.setup[k]; return { k, l: sp.l, from, to: Math.max(sp.min, Math.min(sp.max, from + dv)), dv }; }); S.ui.proposal = { g: d.goal, ch }; return renderPanel(); }
  if (d.rec != null) { const run = testById(S.ui.curRun), r = advise(run)[+d.rec]; if (r && r.ch) { applyChanges(r.ch); toast('Applied: ' + r.chl + '. Run the lap again to measure it.'); } return; }
  if (d.car != null) { loadCar(+d.car); return; }
  if (d.cmpd) { pushHist(); S.def.setup.compound = d.cmpd; afterChange(false); return; }
  if (d.livp != null) { pushHist(); Object.assign(S.livery, PRESET_LIV[+d.livp]); livEdits++; afterChange(false); return; }
  if (d.loadv) { const v = S.versions.find(x => x.id === d.loadv); pushHist(); const rb = JSON.stringify(v.def.build) !== JSON.stringify(S.def.build); S.def = clone(v.def); S.baseVer = v.id; afterChange(rb); toast('Loaded ' + v.id); return; }
  if (d.cur) { S.ui.curRun = d.cur; renderPanel(); syncStage(); persist(); return; }
  if (d.cmp) { S.ui.cmpRun = d.cmp; renderPanel(); syncStage(); persist(); return; }
  const a = d.act; if (!a) return;
  if (a === 'xray') { S.ui.xray = !S.ui.xray; V3.setXray(S.ui.xray); renderTools(); }
  if (a === 'section') { S.ui.section = !S.ui.section; V3.setSection(S.ui.section, S.ui.secVal); renderTools(); }
  if (a === 'hideui') { S.ui.hideUI = true; applyUIHidden(); }
  if (a === 'showui') { S.ui.hideUI = false; applyUIHidden(); }
  if (a === 'saveTS') { const run = lapForCurrent(); S.trackSetups[S.env.track] = { setup: clone(S.def.setup), at: new Date().toLocaleString(), lap: run ? run.res.lapTime : null }; persist(); toast('Setup saved for ' + AF.TRACKS[S.env.track].name); renderPanel(); }
  if (a === 'loadTS') { const ts = S.trackSetups[S.env.track]; if (ts) { pushHist(); S.def.setup = Object.assign({}, S.def.setup, clone(ts.setup)); afterChange(false); toast('Loaded the saved setup for ' + AF.TRACKS[S.env.track].name); } }
  if (a === 'optTS') optimizeTrack();
  if (a === 'mixEra') { pushHist(); S.def.build.era = 'outlaw'; afterChange(false); toast('Outlaw rules: every part from every era is allowed. Engineering checks still apply.'); }
  if (a === 'photo') { S.ui.hideUI = true; V3.setQuality('cinematic'); V3.setPhoto(true); applyUIHidden(); toast('Photo mode: depth of field on. Use Show controls to exit.'); }
  if (a === 'tireCmp') runTireCompare();
  if (a === 'resetMods') { pushHist(); S.def.build.mods = {}; afterChange(true); }
  if (a === 'quality') { V3.setQuality(V3.quality === 'cinematic' ? 'fast' : 'cinematic'); renderTools(); }
  if (a === 'labels') { S.ui.labels = !S.ui.labels; renderTools(); V3.markDirty(); }
  if (a === 'exAnim') { const to = S.ui.explode > 0.5 ? 0 : 1, from = S.ui.explode; let t0 = null; const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const st = now => { if (t0 == null) t0 = now; const k = rm ? 1 : Math.min(1, (now - t0) / 1400), e2 = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; S.ui.explode = from + (to - from) * e2; V3.setExplode(S.ui.explode); const sl = $('#exSl'); if (sl) { sl.value = Math.round(S.ui.explode * 100); sl.style.setProperty('--v', S.ui.explode * 100 + '%'); $('#exVal').textContent = Math.round(S.ui.explode * 100) + '%'; } if (k < 1) requestAnimationFrame(st); else if (S.tab === 'garage') renderPanel(); };
    requestAnimationFrame(st); }
  if (a === 'isolate' && S.ui.sel) { V3.isolate(S.ui.sel); renderPanel(); }
  if (a === 'showall') { V3.isolate(null); renderPanel(); }
  if (a === 'desel') pickPart(null);
  if (a === 'applyProp' && S.ui.proposal) { applyChanges(S.ui.proposal.ch.map(c => [c.k, c.to - c.from])); S.ui.proposal = null; renderPanel(); }
  if (a === 'clearProp') { S.ui.proposal = null; renderPanel(); }
  if (a === 'eraPreset') { const era = S.def.build.era, p = ERA_PRESET[era]; pushHist(); S.def.build = Object.assign({}, AF.defaultDef().build, p.build, { era }); S.def.setup = Object.assign({}, AF.defaultDef().setup, p.setup); afterChange(true); toast('Loaded the ' + AF.ERAS[era].name + ' reference car'); }
  if (a === 'view3d') { S.ui.view3d = !S.ui.view3d; renderPanel(); syncStage(); if (S.ui.view3d) { V3.goCam('showroom'); applyReplay(); } }
  if (a === 'tele') { S.ui.view3d = false; renderPanel(); syncStage(); }
  if (a === 'play') play();
  if (a === 'applyBest') { const ex = S.tests.find(t => t.kind === 'exp' && t.env.track === S.env.track); if (ex) { pushHist(); S.def.setup[ex.res.k] = ex.res.best.v; afterChange(false); toast('Set ' + ex.res.label + ' to ' + fmtSet(ex.res.k, ex.res.best.v)); } }
  if (a === 'migrate') { const to = S.ui.preview; commit('Before migration to ' + AF.ERAS[to].name); pushHist(); S.def.build.era = to; S.ui.preview = null; afterChange(false); toast('Migrated. The previous design is kept as ' + S.baseVer); }
  if (a === 'saveVer') { const l = ($('#verLabel').value || '').trim(); const ex = curVer(); if (ex) { toast('This design is already ' + ex.id); } else { commit(l || 'Saved manually'); persist(); renderHeader(); renderPanel(); toast('Saved ' + S.baseVer); } }
  if (a === 'copyJson') { navigator.clipboard.writeText(JSON.stringify(saveObj())).then(() => toast('Save JSON copied'), () => toast('Clipboard not available here')); }
  if (a === 'importJson') { try { const o = JSON.parse($('#impTxt').value); if (!load(o)) throw 0; hist.u.length = hist.r.length = 0; afterChange(true); toast('Imported'); } catch (er) { toast('Import rejected: not a valid APEX FORGE save'); } }
  if (a === 'resetAll') { try { localStorage.removeItem(KEY); } catch (er) {} location.hash = ''; location.reload(); }
});
document.addEventListener('input', e => {
  const el = e.target, d = el.dataset;
  if (el.type === 'range') el.style.setProperty('--v', (el.value - el.min) / (el.max - el.min) * 100 + '%');
  if (d.set) { if (!dragHist[d.set]) { pushHist(); dragHist[d.set] = 1; } S.def.setup[d.set] = +el.value; const o = document.querySelector(`[data-out="${d.set}"]`); if (o) o.textContent = fmtSet(d.set, +el.value); afterChange(false, false); return; }
  if (d.mod && el.type === 'range') { if (!dragHist['m' + d.mod]) { pushHist(); dragHist['m' + d.mod] = 1; } S.def.build.mods = Object.assign({}, S.def.build.mods, { [d.mod]: +el.value }); const o = document.querySelector(`[data-mout="${d.mod}"]`); if (o) o.textContent = fmtMod(AF.MODS_SPEC.find(x => x.k === d.mod), +el.value); recompute(); renderStrip(); renderHeader(); return; }
  if (el.id === 'exSl') { S.ui.explode = el.value / 100; V3.setExplode(S.ui.explode); $('#exVal').textContent = el.value + '%'; return; }
  if (el.id === 'secSl') { S.ui.secVal = el.value / 100; V3.setSection(true, S.ui.secVal); return; }
  const tu = { tunV: ['v', 'km/h'], tunYaw: ['yaw', 'deg'], tunDh: ['dh', 'mm'], swV: ['v', 'km/h'] }[el.id];
  if (tu) { S.ui.tun[tu[0]] = +el.value; $('#' + el.id + 'O').textContent = el.value + ' ' + tu[1]; syncStage(); return; }
  if (el.id === 'rigV') { S.ui.rig.v = +el.value; $('#rigVO').textContent = el.value + ' km/h'; return; }
  if (d.liv && (el.type === 'color' || el.type === 'text')) { if (!dragHist['liv' + d.liv]) { pushHist(); dragHist['liv' + d.liv] = 1; } S.livery[d.liv] = d.liv === 'number' ? el.value.replace(/[^0-9]/g, '').slice(0, 3) || '0' : /^sp\d$/.test(d.liv) ? el.value.replace(/[^A-Za-z0-9 &.\-]/g, '').slice(0, 14) : el.value; livEdits++; V3ok && V3.applyLivery(S.livery); const le = $('#livEdits'); if (le) le.textContent = livEdits; return; }
});
document.addEventListener('change', e => {
  const el = e.target, d = el.dataset;
  if (d.set) { dragHist[d.set] = 0; afterChange(false); return; }
  if (d.liv) { if (el.tagName === 'SELECT') { pushHist(); S.livery[d.liv] = el.value; livEdits++; } dragHist['liv' + d.liv] = 0; afterChange(false); return; }
  if (d.mod) { if (el.type === 'checkbox') { pushHist(); S.def.build.mods = Object.assign({}, S.def.build.mods, { [d.mod]: el.checked }); } dragHist['m' + d.mod] = 0; afterChange(true); return; }
  if (d.build) { pushHist(); S.def.build[d.build] = el.value; afterChange(true); return; }
  if (d.buildx) { pushHist(); S.def.build[d.buildx] = el.checked; afterChange(true); return; }
  if (d.setc) { pushHist(); S.def.setup[d.setc] = el.value; afterChange(false); return; }
  if (el.id === 'eraSel') { pushHist(); S.def.build.era = el.value; afterChange(false); return; }
  if (el.id === 'tunMode') { S.ui.tun.mode = el.value; syncStage(); return; }
  if (el.id === 'envSel') { if (V3.setEnv(el.value)) { S.ui.env = el.value; persist(); } else toast('That lighting is unavailable on this device'); return; }
  if (el.id === 'reflChk') { S.ui.refl = el.checked; V3.reflections = el.checked; persist(); return; }
  if (d.style) { pushHist(); S.def.build.style = Object.assign({}, S.def.build.style, { [d.style]: el.value }); afterChange(true); return; }
  if (el.id === 'trkSel') { S.env.track = el.value; const r = S.tests.find(t => t.kind === 'lap' && t.env.track === el.value && t.res.ch); S.ui.curRun = r ? r.id : null; S.ui.cmpRun = null; S.ui.cursor = 0; $('#tele').innerHTML = ''; afterChange(false); if (S.trackSetups[el.value]) toast('A saved setup exists for this circuit: Load saved setup'); return; }
  if (el.id === 'envRho') { S.env.rho = +el.value; afterChange(false); return; }
  if (el.id === 'envWet') { S.env.wet = el.value; afterChange(false); return; }
  if (el.id === 'envTa') { S.env.Tamb = Math.max(-5, Math.min(45, +el.value || 25)); afterChange(false); return; }
  if (el.id === 'envTt') { S.env.Ttrack = Math.max(0, Math.min(65, +el.value || 35)); afterChange(false); return; }
  if (el.id === 'sweepVar') { S.ui.sweepVar = el.value; return; }
  if (el.id === 'prevEra') { S.ui.preview = el.value || null; renderPanel(); return; }
  if (el.id === 'teleA' || el.id === 'teleB') { S.ui[el.id] = el.value; renderTele(); return; }
});
$('#teamName').addEventListener('change', e => { S.team = e.target.value.slice(0, 40); persist(); });
$('#carName').addEventListener('change', e => { S.car = e.target.value.slice(0, 40); persist(); if (S.tab === 'garage') renderPanel(); });
$('#undoBtn').onclick = undo; $('#redoBtn').onclick = redo;
$('#saveBtn').onclick = () => { const ex = curVer(); if (ex) return toast('Already saved as ' + ex.id); commit('Saved manually'); persist(); renderHeader(); if (S.tab === 'archive') renderPanel(); toast('Saved ' + S.baseVer); };
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); e.shiftKey ? redo() : undo(); } });
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (TABS.some(t => t[0] === h) && h !== S.tab) setTab(h); });
function pickPart(id) { S.ui.sel = id; if (V3ok) V3.select(id); if (id && S.tab !== 'garage') setTab('garage'); else renderPanel(); V3ok && V3.markDirty(); }

/* ---------------- sound ---------------- */
const rev = { rpm: 0, hold: false, cut: 0 }; let audioMode = 'rev', dynoActive = false, aT = 0;
function syncPU() { const p = AF.puEff(S.def); SND.setPU({ kind: p.kind, cyl: p.cyl || 0, turbo: !!p.turbo, ers: !!(p.ers || p.bat), red: p.red, idle: p.idle || 0 }); }
function audioTick(now) {
  const dt = Math.min(0.05, (now - (aT || now)) / 1000); aT = now; const p = AF.puEff(S.def);
  audioMode = S.tab === 'track' ? 'replay' : dynoActive ? 'dyno' : S.tab === 'lab' && S.ui.labSub === 'tunnel' ? 'tunnel' : 'rev';
  if (audioMode === 'rev') {
    const idle = p.kind === 'ev' ? 0 : p.idle * 0.8, target = rev.hold && rev.cut <= 0 ? p.red : idle;
    rev.rpm += (target - rev.rpm) * Math.min(1, (rev.hold ? 3.4 : 2.0) * dt);
    if (rev.hold && rev.rpm > p.red * 0.985) rev.cut = 0.07; if (rev.cut > 0) { rev.cut -= dt; rev.rpm -= p.red * 0.6 * dt; }
    if (SND.on) SND.set({ rpm: rev.rpm, thr: rev.hold && rev.cut <= 0 ? 1 : 0.04, v: 0, ay: 0 });
    if (V3ok && (rev.hold || SND.on) && S.tab === 'garage') V3.setViz({ rpm: Math.max(rev.rpm, 1) });
    const t = $('#tach'); if (t) t.textContent = f(rev.rpm, 0) + ' rpm';
  } else if (audioMode === 'tunnel') { SND.set({ rpm: 0, thr: 0, v: S.ui.tun.v / 3.6, ay: 0 }); }
  if (SND.on || rev.hold) requestAnimationFrame(audioTick); else { aT = 0; if (V3ok && S.tab === 'garage') V3.setViz({ rpm: 0 }); }
}
function startAudioTick() { if (!aT) { aT = performance.now(); requestAnimationFrame(audioTick); } }
function renderSound() { const b = $('#soundBtn'); if (b) { b.textContent = SND.on ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', SND.on); b.classList.toggle('pri', SND.on); } }
$('#soundBtn').onclick = async () => { if (!SND.supported) return toast('Audio is not available in this browser'); if (SND.on) SND.disable(); else { const ok = await SND.enable(); if (!ok) toast('Audio was blocked; tap again'); else { syncPU(); startAudioTick(); toast('Engine sound on. Hold the rev button in the Garage, run the dyno, the tunnel or play a lap.'); } } renderSound(); };
$('#volSl').oninput = e => { SND.setVolume(+e.target.value); e.target.style.setProperty('--v', e.target.value * 100 + '%'); };
document.addEventListener('pointerdown', e => { const rb = e.target.closest('#revBtn'); if (rb) { rev.hold = true; try { rb.setPointerCapture(e.pointerId); } catch (er) {} startAudioTick(); } });
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => { rev.hold = false; });
document.addEventListener('keydown', e => { if (e.code === 'Space' && S.tab === 'garage' && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); if (!rev.hold) { rev.hold = true; startAudioTick(); } } });
document.addEventListener('keyup', e => { if (e.code === 'Space') rev.hold = false; });

/* ---------------- boot ---------------- */
let V3ok = false;
function start(hot) {
  let loaded = false;
  if (hot && hot.v === 1) loaded = load(hot);
  if (!loaded) { try { const raw = localStorage.getItem(KEY); if (raw) loaded = load(JSON.parse(raw)); } catch (e) {} }
  $('#eraSel').innerHTML = Object.entries(AF.ERAS).map(([k, e]) => `<option value="${k}">${esc(e.name)}</option>`).join('');
  $('#teamName').value = S.team; $('#carName').value = S.car;
  try { V3ok = !!(typeof V3 !== 'undefined' && V3 && V3.init($('#c3d'))); if (V3ok) { V3.onPick = id => pickPart(id); V3.onFrame = onFrame; V3.buildCar(S.def, AF, S.livery); if (S.ui.env) V3.setEnv(S.ui.env); if (S.ui.refl === false) V3.reflections = false; } }
  catch (e) { V3ok = false; console.error(e); }
  if (!V3ok) { $('#fallback').style.display = 'grid'; $('#c3d').style.display = 'none'; }
  recompute(); livHash0 = hashDef(); syncPU(); renderSound();
  if (!loaded) {
    /* starter program, computed on load: baseline and one balance change, each with real test records */
    commit('Baseline: Underfloor Resurgence reference car');
    runTest('tunnel', { v: 250, yaw: 0, dh: 0, mode: 'HD' }, () => AF.tunnel(S.def, S.env, { v: 250 / 3.6 }));
    const a = runTest('lap', { laps: 1 }, () => AF.lapSolve(S.def, S.env));
    S.def.setup.fwA = 16; S.def.setup.rsf = 0.42; commit('Balance: front wing +2°, roll split 42% F');
    runTest('tunnel', { v: 250, yaw: 0, dh: 0, mode: 'HD' }, () => AF.tunnel(S.def, S.env, { v: 250 / 3.6 }));
    const b = runTest('lap', { laps: 1 }, () => AF.lapSolve(S.def, S.env));
    S.ui.curRun = b && b.id; S.ui.cmpRun = a && a.id; S.ui.sel = null;
    if (V3ok) V3.applySetup(S.def);
    recompute();
  }
  const h = location.hash.slice(1); if (TABS.some(t => t[0] === h)) S.tab = h;
  renderNav(); renderHeader(); renderStrip(); renderPanel(); syncStage(); applyUIHidden(); persist();
  if (V3ok) { V3.setExplode(S.ui.explode); }
  window.claude?.hot?.snapshot?.(() => saveObj());
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? null);
}
