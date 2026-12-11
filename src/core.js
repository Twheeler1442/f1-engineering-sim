/* APEX FORGE engineering core v1.0. Pure functions, SI units internally.
   Reduced-order game physics. Not CFD, FEA or a certification tool. */
(function (root) {
'use strict';
const G = 9.81, LHV = 43e6, CRR = 0.014;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const MODEL_VERSION = 'AF-core 1.0';

/* ---------------- Catalog (original, fictional parts) ---------------- */
const CHASSIS = {
  tube:  { name: 'ST-1 tubular space-frame', m: 62, L: 2.50, T: 1.48, stiff: 0.55, halo: false, cda: 0.62, cost: 1.0,
           desc: 'Steel tube frame with stressed panels. Light to build, flexible under load, short wheelbase.' },
  alloy: { name: 'AL-3 riveted alloy monocoque', m: 56, L: 2.75, T: 1.55, stiff: 0.75, halo: false, cda: 0.58, cost: 1.6,
           desc: 'Folded aluminium tub. Stiffer than a frame, longer engine bay.' },
  comp:  { name: 'CF-7 composite monocoque', m: 95, L: 3.60, T: 1.60, stiff: 1.0, halo: true, cda: 0.52, cost: 4.0,
           desc: 'Carbon composite survival cell with crash structures and halo mounts. Long modern wheelbase.' },
  compS: { name: 'CF-9 short composite monocoque', m: 91, L: 3.35, T: 1.50, stiff: 0.97, halo: true, cda: 0.50, cost: 4.4,
           desc: 'Shorter composite tub: less inertia and floor area, quicker yaw response.' }
};
const PU = {
  v8:   { name: 'Corsair 3.0 V8', fam: 'Naturally aspirated V8', kind: 'ice', cyl: 8, m: 160, len: 0.58, Tpk: 330, rpk: 8800, red: 10800, idle: 4500, eff: 0.29, cf: 0.18, gears: 5, vref: 84, elec: 22 },
  v12:  { name: 'Mistral 3.0 V12', fam: 'Naturally aspirated V12', kind: 'ice', cyl: 12, m: 185, len: 0.66, Tpk: 318, rpk: 10800, red: 12800, idle: 5000, eff: 0.28, cf: 0.19, gears: 5, vref: 86, elec: 22 },
  t15:  { name: 'Inferno 1.5 turbo four', fam: 'Turbocharged inline four', kind: 'ice', turbo: true, cyl: 4, m: 170, len: 0.48, Tpk: 610, rpk: 9800, red: 11500, idle: 5000, eff: 0.27, cf: 0.15, gears: 6, vref: 90, elec: 26 },
  v10:  { name: 'Tempest 3.0 V10', fam: 'High-RPM naturally aspirated V10', kind: 'ice', cyl: 10, m: 120, len: 0.62, Tpk: 345, rpk: 15500, red: 19000, idle: 7000, eff: 0.31, cf: 0.18, gears: 7, vref: 92, elec: 30 },
  hy16: { name: 'Helix 1.6 V6 turbo-hybrid', fam: 'Turbo-hybrid V6', kind: 'hyb', turbo: true, cyl: 6, m: 165, len: 0.60, Tpk: 455, rpk: 10800, red: 12800, idle: 5000, eff: 0.46, cf: 0.16, gears: 8, vref: 93, elec: 45,
          ers: { kw: 120e3, cap: 4.0e6, dep: 4.0e6, reg: 2.0e6, eta: 0.88, m: 40 } },
  hy26: { name: 'Helix-E 1.6 V6 high-electric hybrid', fam: 'Turbo-hybrid V6, large electric share', kind: 'hyb', turbo: true, cyl: 6, m: 150, len: 0.60, Tpk: 315, rpk: 10800, red: 12800, idle: 5000, eff: 0.47, cf: 0.16, gears: 8, vref: 93, elec: 45,
          ers: { kw: 350e3, cap: 4.0e6, dep: 8.5e6, reg: 8.5e6, eta: 0.90, m: 55 } },
  ev:   { name: 'Volta twin-motor electric', fam: 'Battery electric', kind: 'ev', cyl: 0, m: 90, len: 0.40, Tmot: 900, red: 16000, idle: 0, Pmax: 520e3, eff: 0.93, cf: 0.05, gears: 2, vref: 88, elec: 45,
          bat: { cap: 54e6, m: 115, eta: 0.95 } }
};
const TIRES = {
  period: { name: 'Period cross-ply slicks, 13 in', r: 0.31, mu: { soft: 1.38, medium: 1.32, hard: 1.26, inter: 1.12, wet: 1.0 }, m: [20, 24], ks: 0.10, Fz0: 2000, upr: 6, sus: 6 },
  mod18:  { name: 'Modern radial slicks, 18 in', r: 0.36, mu: { soft: 2.02, medium: 1.94, hard: 1.86, inter: 1.5, wet: 1.3 }, m: [30, 34], ks: 0.10, Fz0: 2600, upr: 7, sus: 7 }
};
const COMPOUND = {
  soft:   { wear: 2.6, topt: 25, win: [85, 105], heat: 1.12, name: 'Soft', band: '#e0262b', note: 'Peak grip, quick warm-up, short life. Qualifying and short stints.' },
  medium: { wear: 1.6, topt: 35, win: [95, 115], heat: 1.0, name: 'Medium', band: '#f2c230', note: 'Balanced grip and life. The default race tire.' },
  hard:   { wear: 1.0, topt: 45, win: [105, 125], heat: 0.9, name: 'Hard', band: '#ececec', note: 'Lowest grip, longest life, needs heat. Hot tracks and long stints.' },
  inter:  { wear: 1.4, topt: 20, win: [60, 85], heat: 0.85, name: 'Intermediate', band: '#27a844', note: 'Grooved for damp tracks. Overheats and wears fast in the dry.' },
  wet:    { wear: 1.2, topt: 15, win: [45, 70], heat: 0.75, name: 'Full wet', band: '#1f6fd1', note: 'Deep grooves for standing water. Slow and fragile in the dry.' } };
function tireWindow(def) { const c = COMPOUND[def.setup.compound], off = def.build.tires === 'period' ? -15 : 0; return [c.win[0] + off, c.win[1] + off]; }
function tempGrip(win, T) { return Math.max(0.88, 1 - 0.004 * Math.max(0, win[0] - T) - 0.0035 * Math.max(0, T - win[1])); }
const WETMU = { dry: { slick: 1, inter: 0.80, wet: 0.68 }, damp: { slick: 0.78, inter: 0.95, wet: 0.82 }, wet: { slick: 0.52, inter: 0.78, wet: 0.90 } };
const BRAKES = {
  steel:  { name: 'Ventilated steel discs', cap: 2.0, m: 8, C: 3800, opt: [200, 650], fade: 700, fadeEnd: 900 },
  carbon: { name: 'Carbon-carbon discs', cap: 5.5, m: 4.5, C: 2600, opt: [400, 1000], fade: 1050, fadeEnd: 1250 }
};
const COOLING = { low: { name: 'Compact radiators', hA: 1100, cda: 0.025, m: 12 }, med: { name: 'Standard radiators', hA: 1420, cda: 0.05, m: 18 }, high: { name: 'High-capacity radiators', hA: 1850, cda: 0.095, m: 25 } };
const DUCTS = { small: { hb: 180, cda: 0.008 }, med: { hb: 260, cda: 0.016 }, large: { hb: 360, cda: 0.03 } };
const WINGS = {
  fw_period: { name: 'Period blade front wing', pos: 'F', cla0: 0.25, sl: 0.030, amax: 16, ast: 14, cd0: 0.05, ki: 0.10, m: 6 },
  fw_multi:  { name: 'Multi-element front wing', pos: 'F', cla0: 0.62, sl: 0.055, amax: 22, ast: 20, cd0: 0.07, ki: 0.07, m: 8 },
  fw_active: { name: 'Two-mode active front wing', pos: 'F', cla0: 0.62, sl: 0.055, amax: 22, ast: 20, cd0: 0.07, ki: 0.07, m: 11, active: { cl: 0.55, cd: 0.6 } },
  rw_period: { name: 'Period high-mount rear wing', pos: 'R', cla0: 0.35, sl: 0.05, amax: 20, ast: 18, cd0: 0.10, ki: 0.16, m: 7 },
  rw_low:    { name: 'Low-drag rear wing', pos: 'R', cla0: 0.30, sl: 0.04, amax: 16, ast: 14, cd0: 0.08, ki: 0.11, m: 7 },
  rw_high:   { name: 'High-downforce rear wing', pos: 'R', cla0: 0.7, sl: 0.055, amax: 24, ast: 22, cd0: 0.14, ki: 0.13, m: 9 },
  rw_active: { name: 'Two-mode active rear wing', pos: 'R', cla0: 0.7, sl: 0.055, amax: 24, ast: 22, cd0: 0.14, ki: 0.13, m: 13, active: { cl: 0.30, cd: 0.42 } }
};
const FLOORS = {
  flat:   { name: 'Flat floor, small diffuser', c0: 0.32, href: 0.05, ex: 0.3, cd: 0.05, m: 22 },
  tunnel: { name: 'Venturi tunnel floor', c0: 1.85, href: 0.04, ex: 0.5, hs: 0.020, hr: 0.026, sf: 0.42, cd: 0.09, m: 30 },
  skirt:  { name: 'Tunnel floor with sliding skirts', c0: 2.3, href: 0.04, ex: 0.35, hs: 0.011, hr: 0.016, sf: 0.30, cd: 0.08, m: 36 }
};
const FAN = { F: 4800, P: 38e3, m: 24 };

/* ---------------- Era packs: original fictional rule sets ---------------- */
const ERAS = {
  wing:   { name: 'Wing Age', insp: 'Inspired by late-1960s to mid-1970s technology', minMass: 575, maxW: 2.15, fuelMax: 200,
            chassis: ['tube', 'alloy'], pu: ['v8', 'v12'], floor: ['flat'], fw: ['fw_period'], rw: ['rw_period', 'rw_low'], tires: ['period'], brakes: ['steel'], fan: false, halo: false,
            note: 'Large wings on struts arrive. Downforce is cheap to add and costly in drag. Flat floors only.' },
  ge:     { name: 'Ground Effect', insp: 'Inspired by late-1970s to early-1980s technology', minMass: 580, maxW: 2.15, fuelMax: 200,
            chassis: ['alloy', 'comp'], pu: ['v8', 'v12', 't15'], floor: ['flat', 'tunnel', 'skirt'], fw: ['fw_period', 'fw_multi'], rw: ['rw_period', 'rw_low', 'rw_high'], tires: ['period'], brakes: ['steel', 'carbon'], fan: false, halo: false,
            note: 'Venturi tunnels and sliding skirts make the floor the main downforce source. Fan cars are prohibited in this pack.' },
  ur:     { name: 'Underfloor Resurgence', insp: 'Inspired by 2022 to 2025 concepts', minMass: 800, maxW: 2.0, fuelMax: 110,
            chassis: ['comp', 'compS'], pu: ['hy16'], floor: ['tunnel'], fw: ['fw_multi'], rw: ['rw_high', 'rw_low'], tires: ['mod18'], brakes: ['carbon'], fan: false, halo: true, covers: true,
            note: 'Tunnel floors return without skirts. Ride height and stiffness decide whether the floor stays attached.' },
  aa:     { name: 'Active Aero Transition', insp: 'Inspired by 2026 concepts', minMass: 770, maxW: 1.9, fuelMax: 100,
            chassis: ['compS', 'comp'], pu: ['hy26'], floor: ['tunnel'], fw: ['fw_active'], rw: ['rw_active'], tires: ['mod18'], brakes: ['carbon'], fan: false, halo: true, covers: true,
            note: 'Wings switch between high-load and low-drag modes. Electrical power share rises sharply.' },
  hr:     { name: 'High-RPM Refinement', insp: 'Inspired by early-to-mid 2000s technology', minMass: 600, maxW: 2.0, fuelMax: 150,
            chassis: ['comp', 'compS'], pu: ['v10'], floor: ['flat'], fw: ['fw_multi'], rw: ['rw_high', 'rw_low'], tires: ['period'], brakes: ['carbon'], fan: false, halo: false, covers: false,
            note: 'Screaming high-revving V10s, intricate multi-element wings and flat floors. No hybrid systems.' },
  outlaw: { name: 'Outlaw / Unlimited', insp: 'Cross-era fantasy, no historical basis', minMass: 0, maxW: 9, fuelMax: 999, open: true,
            note: 'Rules are informative only. Engineering compatibility and solver support still apply.' }
};
const TRACKS = {
  kestrel:  { name: 'Kestrel Ring', bump: 0.45, character: 'Balanced: long main straight, a hairpin, fast esses and a sweeping final corner',
              seg: [['S', 820, 1], ['T', 22, 175], ['S', 380], ['T', 110, -60], ['T', 90, 70], ['T', 130, -45], ['S', 300], ['T', 45, 100], ['S', 520, 1], ['T', 35, 95], ['S', 180], ['T', 70, -40], ['T', 60, 60], ['S', 260], ['T', 150, 105]] },
  saltflat: { name: 'Saltflat Speedway', bump: 0.2, character: 'Low-drag: very long straights, one slow chicane',
              seg: [['S', 1500, 1], ['T', 120, 90], ['S', 400], ['T', 120, 90], ['S', 1300, 1], ['T', 25, 45], ['T', 25, -45], ['S', 200], ['T', 100, 90], ['S', 400], ['T', 150, 90]] },
  harrow:   { name: 'Harrow Hill', bump: 0.9, character: 'Technical and bumpy: slow hairpins, short straights',
              seg: [['S', 275], ['T', 18, 90], ['S', 200], ['T', 30, -90], ['T', 25, 90], ['S', 120], ['T', 16, 90], ['S', 330], ['T', 40, -60], ['T', 28, 150], ['S', 160], ['T', 50, -60], ['T', 20, 90], ['S', 200], ['T', 22, 60]] }
};

/* ---------------- Component workshop parameters (each one changes the model) ---------------- */
const MODS_SPEC = [
  { k: 'wbAdj', g: 'Chassis', l: 'Wheelbase adjustment', u: 'm', min: -0.15, max: 0.15, st: 0.01, d: 0, why: 'Longer adds floor area, mass and stability; shorter is lighter and quicker to rotate.' },
  { k: 'twAdj', g: 'Chassis', l: 'Track width adjustment', u: 'm', min: -0.06, max: 0.06, st: 0.01, d: 0, why: 'Wider track cuts lateral load transfer; adds width and a little drag.' },
  { k: 'fwSpan', g: 'Front wing', l: 'Front wing span', u: 'x', min: 0.85, max: 1.0, st: 0.01, d: 1, why: 'Scales front wing load, drag and mass.' },
  { k: 'fwEl', g: 'Front wing', l: 'Front wing elements', u: '', min: 2, max: 5, st: 1, d: 4, why: 'Multi-element and active wings only. More elements raise load and stall angle, plus drag and mass.' },
  { k: 'rwSpan', g: 'Rear wing', l: 'Rear wing span', u: 'x', min: 0.8, max: 1.05, st: 0.01, d: 1, why: 'Scales rear load and drag. Above 1.0 breaks regulated envelopes.' },
  { k: 'rwChord', g: 'Rear wing', l: 'Rear wing chord', u: 'x', min: 0.8, max: 1.25, st: 0.01, d: 1, why: 'Deeper elements: more load, disproportionately more drag.' },
  { k: 'podInlet', g: 'Bodywork', l: 'Sidepod inlet area', u: 'x', min: 0.7, max: 1.4, st: 0.01, d: 1, why: 'Cooling capacity versus cooling drag and radiator mass.' },
  { k: 'floorDepth', g: 'Floor', l: 'Tunnel depth', u: 'x', min: 0.8, max: 1.25, st: 0.01, d: 1, why: 'Tunnel and skirt floors. Deeper makes more load but stalls at a higher ride height.' },
  { k: 'diffAngle', g: 'Floor', l: 'Diffuser expansion', u: 'x', min: 0.85, max: 1.15, st: 0.01, d: 1, why: 'More expansion adds load and raises the stall height.' },
  { k: 'discSize', g: 'Brakes', l: 'Disc diameter', u: 'x', min: 0.85, max: 1.15, st: 0.01, d: 1, why: 'Thermal mass and torque capacity versus unsprung mass.' },
  { k: 'boost', g: 'Power unit', l: 'Boost / engine tune', u: 'x', min: 0.85, max: 1.15, st: 0.01, d: 1, why: 'Torque scale. Full effect on turbo engines, one third on naturally aspirated. More heat.' },
  { k: 'redAdj', g: 'Power unit', l: 'Rev limit change', u: 'rpm', min: -2000, max: 1500, st: 100, d: 0, why: 'Shifts the torque curve and peak power. Above +500 rpm leaves the calibrated map.' },
  { k: 'gears', g: 'Gearbox', l: 'Forward gears (0 = unit default)', u: '', min: 0, max: 8, st: 1, d: 0, why: 'Combustion units only. More ratios keep the engine near peak power; adds mass.' },
  { k: 'covers', g: 'Wheels', l: 'Aero wheel covers', u: 'bool', d: false, why: 'CdA −0.03 and +2 kg per wheel; brake cooling −20%. Permitted only in some packs.' }
];
function mods(def) { const m = (def.build && def.build.mods) || {}, o = {}; for (const s of MODS_SPEC) o[s.k] = m[s.k] ?? s.d; return o; }
function geom(def) { const ch = CHASSIS[def.build.chassis], m = mods(def); return { L: ch.L + m.wbAdj, T: ch.T + m.twAdj }; }
function hasHalo(def) { const h = style(def).head; if (h !== 'auto') return h === 'halo'; const e = ERAS[def.build.era]; return CHASSIS[def.build.chassis].halo && (e.halo || !!e.open); }
function gearCount(def) { const pu = PU[def.build.pu], g = mods(def).gears; return pu.kind === 'ev' || !g || g < 4 ? pu.gears : g; }
function puEff(def) {
  const p = Object.assign({}, PU[def.build.pu]), m = mods(def);
  if (p.kind !== 'ev') { const be = p.turbo ? m.boost : 1 + (m.boost - 1) / 3; p.Tpk *= be; p.cf *= Math.pow(be, 1.5); p.eff *= 1 - 0.15 * Math.max(0, be - 1); p.red = Math.max(p.idle + 2000, p.red + m.redAdj); p.rpk += m.redAdj * 0.8; }
  else p.Pmax *= m.boost;
  p.gears = gearCount(def); return p;
}

/* ---------------- Real circuits (centerline data, flat: the dataset has no elevation) ---------------- */
(function mergeCircuits() {
  const D = (typeof window !== 'undefined' ? window : globalThis).AF_TRACKS_DATA; if (!D) return;
  for (const [id, t] of Object.entries(D)) TRACKS[id] = { name: t.name, loc: t.loc, len: t.len, real: true, street: t.street, cal: t.cal, opened: t.opened, bump: t.street ? 0.8 : 0.4, character: (t.street ? 'Street circuit' : 'Permanent circuit') + ', ' + t.loc, raw: t.p };
})();

/* ---------------- Styling choices: era features on any chassis (each has a stated model effect) ---------------- */
const STYLE_SPEC = [
  { k: 'body', l: 'Body architecture', opts: [['auto', 'Match chassis'], ['modern', 'Modern composite body'], ['period', 'Period cigar body']], why: 'Period bodies add about 0.06 m² of drag area; modern bodies package radiators in sidepods.' },
  { k: 'nose', l: 'Nose', opts: [['standard', 'Standard low nose'], ['high', 'Raised nose'], ['short', 'Short nose'], ['droop', 'Drooped nose']], why: 'Raised noses feed the floor (+3% floor load, −3% front wing); short noses save 2 kg and 2% wing load; drooped noses add 2% wing load.' },
  { k: 'pods', l: 'Sidepods', opts: [['downwash', 'Downwash ramp'], ['zeropod', 'Minimal (zero-pod)'], ['inwash', 'Inwash bathtub'], ['period', 'Period box radiators']], why: 'Minimal pods cut cooling drag 15% but lose 8% heat rejection; period boxes add drag.' },
  { k: 'cover', l: 'Engine cover', opts: [['fin', 'Shark fin'], ['clean', 'Clean spine'], ['tall', 'Tall periscope airbox']], why: 'Fins and periscopes are aero-neutral in this model except a periscope adds 0.01 m² of drag.' },
  { k: 'head', l: 'Head protection', opts: [['auto', 'Match era'], ['halo', 'Halo'], ['hoop', 'Roll hoop only'], ['none', 'None (sandbox only)']], why: 'A halo adds 7 kg high on the car; packs from 2018 onward require it.' },
  { k: 'rim', l: 'Wheels', opts: [['spoke10', '10-spoke forged'], ['spoke6', '6-spoke period'], ['lattice', 'Lattice mesh'], ['disc', 'Solid disc']], why: 'Cosmetic; the aero wheel cover option in the workshop is the modeled one.' }
];
function style(def) { const s = (def.build && def.build.style) || {}, o = {}; for (const sp of STYLE_SPEC) o[sp.k] = s[sp.k] ?? sp.opts[0][0]; return o; }
function isModernBody(def) { const s = style(def).body; return s === 'auto' ? CHASSIS[def.build.chassis].halo : s === 'modern'; }

/* ---------------- Default design ---------------- */
function defaultDef() {
  return {
    build: { era: 'ur', chassis: 'comp', pu: 'hy16', fw: 'fw_multi', rw: 'rw_high', floor: 'tunnel', cooling: 'med', brakes: 'carbon', tires: 'mod18', fan: false, six: false },
    setup: { fwA: 14, rwA: 14, hF: 38, hR: 72, kF: 210, kR: 180, zeta: 0.45, rsf: 0.45, camF: -3.0, camR: -2.0, pF: 23, pR: 21,
             bias: 59, fd: 1.0, duct: 'med', compound: 'medium', fuel: 40, ballast: 30, ballastX: 0.40, deploy: 'balanced' }
  };
}
const SETUP_SPEC = [
  { k: 'fwA', g: 'Aero', l: 'Front wing incidence', u: 'deg', min: 0, max: 22, st: 0.5, why: 'Front downforce and drag. Moves aero balance forward. Stalls past the element limit.' },
  { k: 'rwA', g: 'Aero', l: 'Rear wing incidence', u: 'deg', min: 0, max: 24, st: 0.5, why: 'Rear downforce, drag and high-speed stability. Main top-speed lever.' },
  { k: 'hF', g: 'Platform', l: 'Front ride height (static)', u: 'mm', min: 15, max: 90, st: 1, why: 'Floor operating point and rake. Too low and the floor can stall or the plank bottoms.' },
  { k: 'hR', g: 'Platform', l: 'Rear ride height (static)', u: 'mm', min: 20, max: 120, st: 1, why: 'Rake angle: more rake works the diffuser harder and moves floor load forward.' },
  { k: 'kF', g: 'Platform', l: 'Front wheel rate', u: 'N/mm', min: 60, max: 400, st: 5, why: 'Platform control under aero load versus mechanical grip over bumps.' },
  { k: 'kR', g: 'Platform', l: 'Rear wheel rate', u: 'N/mm', min: 60, max: 400, st: 5, why: 'Rear platform and traction compliance.' },
  { k: 'zeta', g: 'Platform', l: 'Heave damping ratio', u: '', min: 0.15, max: 0.9, st: 0.01, why: 'Controls oscillation and kerb response. Low damping lets the floor bounce.' },
  { k: 'rsf', g: 'Platform', l: 'Roll stiffness, front share', u: '%', min: 0.35, max: 0.70, st: 0.01, pct: 1, why: 'Lateral load transfer split. More front share means more understeer.' },
  { k: 'camF', g: 'Alignment', l: 'Front camber', u: 'deg', min: -4.5, max: 0, st: 0.1, why: 'Template-derived grip curve around an optimum; extra negative camber adds wear.' },
  { k: 'camR', g: 'Alignment', l: 'Rear camber', u: 'deg', min: -3.5, max: 0, st: 0.1, why: 'Rear grip optimum and wear.' },
  { k: 'pF', g: 'Tires', l: 'Front tire pressure', u: 'psi', min: 17, max: 30, st: 0.5, why: 'Grip peaks near the optimum window.' },
  { k: 'pR', g: 'Tires', l: 'Rear tire pressure', u: 'psi', min: 16, max: 28, st: 0.5, why: 'Rear grip window.' },
  { k: 'bias', g: 'Brakes', l: 'Brake bias, front', u: '%', min: 45, max: 70, st: 0.5, why: 'Too far forward locks the fronts first; too far back locks the rears.' },
  { k: 'fd', g: 'Powertrain', l: 'Final drive factor', u: 'x', min: 0.85, max: 1.15, st: 0.01, why: 'Above 1 shortens every gear: more acceleration, lower rev-limited top speed.' },
  { k: 'fuel', g: 'Mass', l: 'Fuel load', u: 'kg', min: 5, max: 200, st: 1, why: 'Running mass and balance. Burned during the run.' },
  { k: 'ballast', g: 'Mass', l: 'Ballast', u: 'kg', min: 0, max: 80, st: 1, why: 'Reach minimum mass and tune weight distribution.' },
  { k: 'ballastX', g: 'Mass', l: 'Ballast position', u: '% L', min: 0.05, max: 0.95, st: 0.01, pct: 1, why: 'Position along the wheelbase from the front axle.' }
];
const SETUP_CHOICES = { duct: ['small', 'med', 'large'], compound: ['soft', 'medium', 'hard', 'inter', 'wet'], deploy: ['save', 'balanced', 'attack'] };

/* ---------------- Mass properties ---------------- */
function components(def) {
  const b = def.build, s = def.setup, ch = CHASSIS[b.chassis], pu = puEff(def), ty = TIRES[b.tires], br = BRAKES[b.brakes], md = mods(def), halo = hasHalo(def);
  const L = geom(def).L, list = [];
  const add = (key, name, sys, m, x, z) => list.push({ key, name, sys, m, x, z });
  const engX0 = 0.58 * L, engX1 = engX0 + pu.len;
  add('nose', 'Nose and crash structure', 'Chassis', 9, -0.55, 0.32);
  add('fw', WINGS[b.fw].name, 'Aero', WINGS[b.fw].m * md.fwSpan * (b.fw === 'fw_period' ? 1 : Math.sqrt(md.fwEl / 4)), -0.85, 0.12);
  add('tub', ch.name, 'Chassis', ch.m + md.wbAdj * 20, 0.30 * L, 0.33);
  { const hd = style(def).head; if (hd !== 'none') add('halo', halo ? 'Halo head protection' : 'Roll structure', 'Chassis', halo ? 7 : 3, 0.40 * L, 0.78); }
  if (style(def).nose === 'short') list.find(c => c.key === 'nose').m -= 2;
  add('driver', 'Driver and seat (fixed 80 kg)', 'Chassis', 80, 0.42 * L, 0.30);
  add('controls', 'Controls, electronics and harness', 'Electronics', pu.elec, 0.32 * L, 0.30);
  add('fuel', 'Fuel (current load)', 'Consumables', pu.kind === 'ev' ? 0 : s.fuel, 0.52 * L, 0.36);
  if (pu.ers) add('ers', 'Energy store and MGU-K', 'Powertrain', pu.ers.m, 0.50 * L, 0.15);
  if (pu.bat) add('ers', 'Traction battery pack', 'Powertrain', pu.bat.m, 0.45 * L, 0.14);
  add('pu', pu.name, 'Powertrain', pu.m, (engX0 + engX1) / 2, 0.33);
  const gbm = pu.kind === 'ev' ? 25 : 30 + 1.5 * pu.gears;
  add('gearbox', pu.gears + '-speed gearbox and differential', 'Powertrain', gbm, (engX1 + L + 0.15) / 2, 0.30);
  const co = COOLING[b.cooling];
  add('radL', co.name + ' (left)', 'Cooling', co.m * md.podInlet / 2, 0.52 * L, 0.38);
  add('radR', co.name + ' (right)', 'Cooling', co.m * md.podInlet / 2, 0.52 * L, 0.38);
  add('podL', 'Sidepod bodywork (left)', 'Bodywork', 7, 0.55 * L, 0.45);
  add('podR', 'Sidepod bodywork (right)', 'Bodywork', 7, 0.55 * L, 0.45);
  add('cover', 'Engine cover and airbox', 'Bodywork', 8, 0.70 * L, 0.70);
  add('floor', FLOORS[b.floor].name, 'Aero', FLOORS[b.floor].m, 0.55 * L, 0.04);
  add('rw', WINGS[b.rw].name, 'Aero', WINGS[b.rw].m * md.rwSpan * md.rwChord, L + 0.35, 0.85);
  for (const [c, x, i] of [['FL', 0, 0], ['FR', 0, 0], ['RL', L, 1], ['RR', L, 1]]) {
    add(c + '_tire', 'Wheel and tire ' + c, 'Corners', ty.m[i] + (md.covers ? 2 : 0), x, ty.r);
    add(c + '_brake', BRAKES[b.brakes].name + ' ' + c, 'Corners', br.m * md.discSize * md.discSize, x, ty.r);
    add(c + '_upr', 'Upright and hub ' + c, 'Corners', ty.upr, x, ty.r);
    add(c + '_sus', 'Wishbones and pushrod ' + c, 'Corners', ty.sus, x, 0.30);
  }
  if (s.ballast > 0) add('ballast', 'Tungsten ballast', 'Ballast', s.ballast, s.ballastX * L, 0.06);
  if (b.fan) add('fan', 'Suction fan unit', 'Experimental', FAN.m, L + 0.25, 0.30);
  if (b.six) add('six', 'Second front axle pair (visual only)', 'Experimental', 2 * (ty.m[0] + br.m + ty.upr + ty.sus), -0.0, ty.r);
  return list;
}
function massProps(def) {
  const list = components(def), L = geom(def).L;
  let M = 0, mx = 0, mz = 0; const bySys = {};
  for (const c of list) { M += c.m; mx += c.m * c.x; mz += c.m * c.z; bySys[c.sys] = (bySys[c.sys] || 0) + c.m; }
  const x = mx / M, z = mz / M, fuel = list.find(c => c.key === 'fuel').m;
  return { M, x, z, wf: 1 - x / L, L, bySys, list, dry: M - fuel };
}

/* ---------------- Aero ---------------- */
function wingCoef(w, a) {
  let cl = w.cla0 + w.sl * Math.min(a, w.ast), cd = w.cd0;
  if (a > w.ast) { cl *= 1 - 0.08 * (a - w.ast); cd += 0.03 * (a - w.ast); }
  cd += w.ki * cl * cl;
  return { cl: Math.max(0, cl), cd, stall: a > w.ast };
}
function floorCla(f, h, attached) {
  const hh = Math.max(h, 0.006);
  let c = f.c0 * Math.pow(f.href / hh, f.ex);
  if (!attached && f.hs) c = f.c0 * f.sf;
  return c;
}
/* Quasi-steady aero with platform compression and floor attachment logic. mode: 'HD' or 'LD' */
function aero(car, v, mode, yaw, dH) {
  const rho = car.rho, q = 0.5 * rho * v * v, yw = (yaw || 0) * Math.PI / 180, s2 = Math.sin(yw) ** 2;
  const fw = wingCoef(car.fw, car.fwA), rw = wingCoef(car.rw, car.rwA);
  let fcl = fw.cl, fcd = fw.cd, rcl = rw.cl, rcd = rw.cd;
  const ld = mode === 'LD';
  if (ld && car.fw.active) { fcl *= car.fw.active.cl; fcd *= car.fw.active.cd; }
  if (ld && car.rw.active) { rcl *= car.rw.active.cl; rcd *= car.rw.active.cd; }
  const yl = 1 - 0.9 * s2, yd = 1 + 2 * s2;
  const hF0 = car.hF + (dH || 0), hR0 = car.hR + (dH || 0);
  const solve = attached => {
    let hF = hF0, hR = hR0, r;
    for (let it = 0; it < 8; it++) {
      const hm = Math.max(0.004, (hF + hR) / 2), rake = (hR - hF) / car.L;
      const rk = 1 + clamp(rake * 8, -0.3, 0.35);
      const fl = floorCla(car.floor, hm, attached) * rk * (1 - 1.5 * s2);
      const ff = clamp(0.36 + 5 * rake, 0.2, 0.6);
      let fan = 0;
      if (car.fan) fan = FAN.F * clamp(Math.exp(-(hm - 0.02) / 0.05), 0, 1) * clamp(v / 8, 0, 1);
      const DFfw = q * fcl * yl, DFrw = q * rcl * yl, DFfl = q * fl, DFb = q * 0.05;
      const DFf = DFfw + DFfl * ff + DFb * 0.4 + fan * 0.42, DFr = DFrw + DFfl * (1 - ff) + DFb * 0.6 + fan * 0.58;
      const cda = (car.bodyCda + car.coolCda + car.ductCda + car.floor.cd) * yd + fcd + rcd;
      const D = q * cda;
      const nF = Math.max(0.004, hF0 - DFf / car.kFax), nR = Math.max(0.004, hR0 - DFr / car.kRax);
      r = { q, DFf, DFr, DF: DFf + DFr, D, cla: (DFf + DFr - fan) / Math.max(q, 1e-9), cda, hF: nF, hR: nR, hm: (nF + nR) / 2,
            parts: { fw: [DFfw, q * fcd], rw: [DFrw, q * rcd], floor: [DFfl, q * car.floor.cd * yd], body: [DFb, q * (car.bodyCda + car.coolCda + car.ductCda) * yd], fan: [fan, 0] },
            stallW: fw.stall || rw.stall, fan };
      hF = 0.5 * hF + 0.5 * nF; hR = 0.5 * hR + 0.5 * nR;
    }
    return r;
  };
  if (!car.floor.hs) { const r = solve(true); r.floorState = 'attached'; return r; }
  const a = solve(true);
  if (a.hm >= car.floor.hs) { a.floorState = 'attached'; return a; }
  const s = solve(false);
  if (s.hm < car.floor.hr) { s.floorState = 'stalled'; return s; }
  /* No steady equilibrium: floor cycles between states. Documented approximation: time-average of both states. */
  const m = {};
  for (const k of ['DFf', 'DFr', 'DF', 'D', 'cla', 'cda', 'hF', 'hR', 'hm']) m[k] = (a[k] + s[k]) / 2;
  m.q = a.q; m.parts = a.parts; m.fan = a.fan; m.stallW = a.stallW; m.floorState = 'porpoising';
  return m;
}

/* ---------------- Car preparation ---------------- */
function prep(def, env) {
  const b = def.build, s = def.setup, ch = CHASSIS[b.chassis], pu = puEff(def), ty = TIRES[b.tires], md = mods(def), gm = geom(def);
  const mp = massProps(def), tr = TRACKS[env.track] || TRACKS.kestrel;
  const fwB = WINGS[b.fw], fe = b.fw === 'fw_period' ? 1 : (0.7 + 0.075 * md.fwEl);
  const fw = Object.assign({}, fwB, { cla0: fwB.cla0 * md.fwSpan * fe, sl: fwB.sl * md.fwSpan * fe, cd0: fwB.cd0 * md.fwSpan * (b.fw === 'fw_period' ? 1 : 0.8 + 0.05 * md.fwEl), ast: fwB.ast + (b.fw === 'fw_period' ? 0 : (md.fwEl - 4) * 1.5) });
  const rwB = WINGS[b.rw], rs = md.rwSpan * Math.pow(md.rwChord, 0.8);
  const rw = Object.assign({}, rwB, { cla0: rwB.cla0 * rs, sl: rwB.sl * rs, cd0: rwB.cd0 * md.rwSpan * md.rwChord * md.rwChord });
  const flB = FLOORS[b.floor], dk = flB.hs ? Math.pow(md.floorDepth, 0.7) : 1, da = 1 + 0.6 * (md.diffAngle - 1), sh = (flB.hs ? Math.sqrt(md.floorDepth) : 1) * (1 + 0.8 * (md.diffAngle - 1));
  const floor = Object.assign({}, flB, { c0: flB.c0 * dk * da, cd: flB.cd * (1 + 0.5 * (md.floorDepth - 1)) }, flB.hs ? { hs: flB.hs * sh, hr: flB.hr * sh } : {});
  const brake = Object.assign({}, BRAKES[b.brakes], { C: BRAKES[b.brakes].C * md.discSize * md.discSize, cap: BRAKES[b.brakes].cap * md.discSize });
  const sty = style(def), nf = { standard: [1, 1], high: [0.97, 1.03], short: [0.98, 1], droop: [1.02, 0.99] }[sty.nose] || [1, 1];
  fw.cla0 *= nf[0]; fw.sl *= nf[0]; floor.c0 *= nf[1];
  const podK = { downwash: [1, 1, 0], zeropod: [0.85, 0.92, -0.015], inwash: [1, 0.98, 0], period: [1.15, 1, 0.03] }[sty.pods] || [1, 1, 0];
  const bodyX = (isModernBody(def) ? 0 : 0.06) + podK[2] + (sty.cover === 'tall' ? 0.01 : 0);
  const comp = s.compound, cls = comp === 'inter' ? 'inter' : comp === 'wet' ? 'wet' : 'slick';
  const mu0 = ty.mu[comp] * WETMU[env.wet || 'dry'][cls] * (1 - 0.0025 * Math.abs((env.Ttrack || 35) - COMPOUND[comp].topt));
  const kMean = (s.kF + s.kR) / 2, bump = tr.bump;
  const springF = clamp(1 - 0.05 * bump * (kMean - 150) / 150, 0.88, 1.03);
  const dampF = 1 - 0.04 * bump * ((s.zeta - 0.5) / 0.4) ** 2;
  const stiffF = 0.94 + 0.06 * ch.stiff * (1 - 0.15 * Math.abs(md.wbAdj));
  const camOpt = b.tires === 'mod18' ? [-3.2, -2.0] : [-1.8, -1.2];
  const camFf = 1 - 0.012 * (s.camF - camOpt[0]) ** 2, camRf = 1 - 0.012 * (s.camR - camOpt[1]) ** 2;
  const pOpt = b.tires === 'mod18' ? [23, 21] : [20, 18];
  const pFf = 1 - 0.003 * (s.pF - pOpt[0]) ** 2, pRf = 1 - 0.003 * (s.pR - pOpt[1]) ** 2;
  const mech = springF * dampF * stiffF;
  const wheelPower = pu.kind === 'ev' ? pu.Pmax : null;
  const spread = { 2: 1.8, 5: 2.6, 6: 2.9, 7: 3.0, 8: 3.2 }[pu.gears];
  const wRed = pu.red * 2 * Math.PI / 60, Gtop = wRed * ty.r / pu.vref * s.fd, G1 = Gtop * spread;
  const gears = [];
  for (let i = 0; i < pu.gears; i++) gears.push(G1 * Math.pow(Gtop / G1, i / (pu.gears - 1)));
  return {
    def, env, mp, M: mp.M, Mdry: mp.dry, fuel0: mp.list.find(c => c.key === 'fuel').m, wf: mp.wf, h: mp.z, L: gm.L, T: gm.T,
    rho: env.rho || 1.225, Tamb: env.Tamb ?? 25, bump,
    fw, rw, fwA: s.fwA, rwA: s.rwA, floor, fan: !!b.fan,
    hF: s.hF / 1000, hR: s.hR / 1000, kFax: 2 * s.kF * 1000, kRax: 2 * s.kR * 1000,
    bodyCda: ch.cda - (md.covers ? 0.03 : 0) + md.twAdj * 0.2 + bodyX, coolCda: COOLING[b.cooling].cda * md.podInlet * podK[0], ductCda: DUCTS[s.duct].cda,
    muF: mu0 * mech * camFf * pFf, muR: mu0 * mech * camRf * pRf, mu0, ks: ty.ks, Fz0: ty.Fz0, rsf: s.rsf,
    bias: s.bias / 100, brake, hb: DUCTS[s.duct].hb * (md.covers ? 0.8 : 1), hA: COOLING[b.cooling].hA * Math.pow(md.podInlet, 0.8) * podK[1],
    pu, Rw: ty.r, gears, eta: pu.kind === 'ev' ? 0.95 : 0.92, wheelPower, deploy: s.deploy,
    wearRate: COMPOUND[comp].wear * (1 + 0.08 * Math.max(0, -s.camF - 2.8)) * (b.floor === 'skirt' ? 1.05 : 1),
    factors: { mu0, springF, dampF, stiffF, camFf, camRf, pFf, pRf }
  };
}
function torque(pu, rpm) {
  if (pu.kind === 'ev') { const w = Math.max(rpm, 1) * 2 * Math.PI / 60; return Math.min(pu.Tmot, pu.Pmax / w); }
  const r = Math.max(rpm, pu.idle);
  const d = (r - pu.rpk) / pu.rpk;
  return pu.Tpk * Math.max(0.35, 1 - (d < 0 ? 0.7 : 1.6) * d * d);
}
/* Best-gear engine force at the wheel. Returns force, gear, rpm, revLimited. */
function engineForce(car, v) {
  const vv = Math.max(v, 0.5); let best = { F: 0, g: car.gears.length, rpm: car.pu.red, rev: true };
  for (let i = 0; i < car.gears.length; i++) {
    const rpm = vv / car.Rw * car.gears[i] * 60 / (2 * Math.PI);
    if (rpm > car.pu.red * 1.0005) continue;
    const F = torque(car.pu, rpm) * car.gears[i] * car.eta / car.Rw;
    if (F > best.F) best = { F, g: i + 1, rpm: Math.max(rpm, car.pu.idle), rev: false };
  }
  if (car.fan) best.F = Math.max(0, best.F - FAN.P / Math.max(vv, 5));
  return best;
}
function muAt(mu0, ks, Fz0, Fz) { return mu0 * Math.max(0.5, 1 - ks * (Fz / Fz0 - 1)); }
function axleCap(car, mu, Fz, dT) {
  const o = Math.min(Fz, Fz / 2 + dT), i = Math.max(0, Fz / 2 - dT);
  return muAt(mu, car.ks, car.Fz0, o) * o + muAt(mu, car.ks, car.Fz0, i) * i;
}
/* Steady-state lateral capability with load transfer split by roll stiffness. */
function latCap(car, M, a, wearF) {
  const wF = wearF ? wearF[0] : 1, wR = wearF ? wearF[1] : 1;
  const Ff = M * G * car.wf + a.DFf, Fr = M * G * (1 - car.wf) + a.DFr;
  const muF = car.muF * wF, muR = car.muR * wR;
  let lo = 0, hi = 80, lim = 'balanced';
  for (let k = 0; k < 40; k++) {
    const ay = (lo + hi) / 2, dT = M * ay * car.h / car.T;
    const okF = axleCap(car, muF, Ff, dT * car.rsf) >= M * ay * car.wf;
    const okR = axleCap(car, muR, Fr, dT * (1 - car.rsf)) >= M * ay * (1 - car.wf);
    if (okF && okR) lo = ay; else { hi = ay; lim = !okF && !okR ? 'both' : !okF ? 'front' : 'rear'; }
  }
  return { ay: lo, lim };
}
function brakeCap(car, M, a, capF, wearF) {
  const wF = wearF ? wearF[0] : 1, wR = wearF ? wearF[1] : 1;
  const Wf = M * G * car.wf + a.DFf, Wr = M * G * (1 - car.wf) + a.DFr, hl = car.h / car.L;
  const mf = car.muF * wF * muAt(1, car.ks, car.Fz0, Wf / 2), mr = car.muR * wR * muAt(1, car.ks, car.Fz0, Wr / 2);
  const den = car.bias - mf * hl;
  const aF = den > 0 ? mf * Wf / (M * den) : 1e9;
  const aR = mr * Wr / (M * ((1 - car.bias) + mr * hl));
  const aC = car.brake.cap * G * (capF ?? 1);
  const ab = Math.min(aF, aR, aC);
  const lim = ab === aC ? 'brake capacity' : ab === aF ? 'front lock' : 'rear lock';
  const ideal = (Wf + M * (Math.min(aF, aR)) * hl) / (Wf + Wr);
  return { a: ab, lim, ideal };
}
function traction(car, M, a, wearR) {
  const Wr = M * G * (1 - car.wf) + a.DFr, mr = car.muR * (wearR ?? 1) * muAt(1, car.ks, car.Fz0, Wr / 2);
  return mr * Wr / Math.max(0.2, 1 - mr * car.h / car.L);
}
function brakeCapFactor(br, T) {
  if (T < br.opt[0]) return 0.8 + 0.2 * clamp((T - 0.5 * br.opt[0]) / (0.5 * br.opt[0]), 0, 1);
  if (T > br.fade) return 1 - 0.3 * clamp((T - br.fade) / (br.fadeEnd - br.fade), 0, 1.3);
  return 1;
}

/* ---------------- Track geometry ---------------- */
const trackCache = {};
function buildTrack(id) {
  if (trackCache[id]) return trackCache[id];
  const t = TRACKS[id], ds = 4;
  if (t.raw) {
    const P = []; for (let i = 0; i < t.raw.length; i += 2) P.push([t.raw[i], t.raw[i + 1]]);
    /* centripetal Catmull-Rom: follows unevenly spaced survey points without overshoot or polygon corners */
    const n = P.length, dense = [], dist = (p, q) => Math.max(1e-3, Math.pow(Math.hypot(q[0] - p[0], q[1] - p[1]), 0.5));
    for (let i = 0; i < n; i++) {
      const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n], t0 = 0, t1 = t0 + dist(p0, p1), t2 = t1 + dist(p1, p2), t3 = t2 + dist(p2, p3);
      const m = Math.max(4, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 2));
      for (let j = 0; j < m; j++) { const tt = t1 + (t2 - t1) * j / m, L = (a, b, ta, tb) => [a[0] * (tb - tt) / (tb - ta) + b[0] * (tt - ta) / (tb - ta), a[1] * (tb - tt) / (tb - ta) + b[1] * (tt - ta) / (tb - ta)];
        const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3), B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3); dense.push(L(B1, B2, t1, t2)); }
    }
    let len = 0; const cum = [0]; for (let i = 1; i <= dense.length; i++) { const a = dense[i - 1], b = dense[i % dense.length]; len += Math.hypot(b[0] - a[0], b[1] - a[1]); cum.push(len); }
    const sc = t.len / len, N = Math.round(t.len / ds), xs = [], ys = []; let j = 0;
    for (let i = 0; i < N; i++) { const target = i * ds / sc; while (cum[j + 1] < target) j++; const a = dense[j % dense.length], b = dense[(j + 1) % dense.length], u = (target - cum[j]) / (cum[j + 1] - cum[j]); xs.push((a[0] + (b[0] - a[0]) * u) * sc); ys.push((a[1] + (b[1] - a[1]) * u) * sc); }
    /* minimum-curvature racing line inside the track corridor (elastic band, lateral offset clamped to half width minus a margin) */
    for (let pass = 0; pass < 3; pass++) { const sx = xs.slice(), sy = ys.slice(); for (let i = 0; i < N; i++) { let ax = 0, ay = 0; for (let w = -2; w <= 2; w++) { ax += sx[(i + w + N) % N]; ay += sy[(i + w + N) % N]; } xs[i] = ax / 5; ys[i] = ay / 5; } }
    const cx = xs.slice(), cy = ys.slice(), nx = [], ny = [];
    for (let i = 0; i < N; i++) { const dx = cx[(i + 1) % N] - cx[(i - 1 + N) % N], dy = cy[(i + 1) % N] - cy[(i - 1 + N) % N], l = Math.hypot(dx, dy) || 1; nx.push(-dy / l); ny.push(dx / l); }
    const half = (t.street ? 9 : 13) / 2 - 1.2, e = new Float64Array(N);
    for (let it = 0; it < 400; it++) for (let i = 0; i < N; i++) {
      const a = (i - 3 + N) % N, b = (i + 3) % N, px = cx[i] + nx[i] * e[i], py = cy[i] + ny[i] * e[i];
      const mx = (cx[a] + nx[a] * e[a] + cx[b] + nx[b] * e[b]) / 2, my = (cy[a] + ny[a] * e[a] + cy[b] + ny[b] * e[b]) / 2;
      e[i] = Math.max(-half, Math.min(half, e[i] + 0.6 * ((mx - px) * nx[i] + (my - py) * ny[i])));
    }
    { const lx = [], ly = []; for (let i = 0; i < N; i++) { lx.push(cx[i] + nx[i] * e[i]); ly.push(cy[i] + ny[i] * e[i]); }
      const cl = [0]; for (let i = 1; i <= N; i++) cl.push(cl[i - 1] + Math.hypot(lx[i % N] - lx[i - 1], ly[i % N] - ly[i - 1]));
      const LL = cl[N]; let q = 0; for (let i = 0; i < N; i++) { const tg = i * LL / N; while (cl[q + 1] < tg) q++; const u = (tg - cl[q]) / (cl[q + 1] - cl[q] || 1); xs[i] = lx[q] + (lx[(q + 1) % N] - lx[q]) * u; ys[i] = ly[q] + (ly[(q + 1) % N] - ly[q]) * u; }
      t.lineLen = LL; }
    const kr = []; for (let i = 0; i < N; i++) { const A = [xs[(i - 4 + N) % N], ys[(i - 4 + N) % N]], B = [xs[i], ys[i]], C = [xs[(i + 4) % N], ys[(i + 4) % N]];
      const cr = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]), dd = Math.hypot(B[0] - A[0], B[1] - A[1]) * Math.hypot(C[0] - B[0], C[1] - B[1]) * Math.hypot(C[0] - A[0], C[1] - A[1]); kr.push(dd > 0 ? 2 * cr / dd : 0); }
    const k = kr.map((_, i) => { let s2 = 0; for (let w = -3; w <= 3; w++) s2 += kr[(i + w + N) % N]; return Math.max(-1 / 12, Math.min(1 / 12, s2 / 7)); });
    const out = { id, name: t.name, N, ds: t.lineLen / N, len: t.lineLen, xs, ys, cx, cy, nx, ny, half: half + 1.2, k, bump: t.bump, closeErr: 0, line: 'minimum-curvature line within ' + (2 * (half + 1.2)).toFixed(0) + ' m width' }; trackCache[id] = out; return out;
  }
  const run = seg => {
    let x = 0, y = 0, th = 0; const xs = [], ys = [], ks = [], heads = [];
    for (const g of seg) {
      if (g[0] === 'S') { heads.push(th); const n = Math.round(g[1] / ds); for (let i = 0; i < n; i++) { xs.push(x); ys.push(y); ks.push(0); x += ds * Math.cos(th); y += ds * Math.sin(th); } }
      else { heads.push(null); const R = g[1], ang = g[2] * Math.PI / 180, n = Math.max(2, Math.round(R * Math.abs(ang) / ds)), dth = ang / n, k = Math.sign(ang) / R;
        for (let i = 0; i < n; i++) { xs.push(x); ys.push(y); ks.push(k); x += ds * Math.cos(th + dth / 2); y += ds * Math.sin(th + dth / 2); th += dth; } }
    }
    return { xs, ys, ks, ex: x, ey: y, heads };
  };
  let seg = t.seg.map(g => g.slice());
  let r = run(seg);
  /* close the loop exactly: pick the pair of straights whose length change closes the gap with the least change */
  const st = seg.map((g, i) => g[0] === 'S' ? i : -1).filter(i => i >= 0);
  let best = null;
  for (let p = 0; p < st.length; p++) for (let q = p + 1; q < st.length; q++) {
    const a = st[p], b = st[q], ta = r.heads[a], tb = r.heads[b];
    const det = Math.cos(ta) * Math.sin(tb) - Math.sin(ta) * Math.cos(tb);
    if (Math.abs(det) < 0.2) continue;
    const da = (-r.ex * Math.sin(tb) + r.ey * Math.cos(tb)) / det, db = (-Math.cos(ta) * r.ey + Math.sin(ta) * r.ex) / det;
    if (seg[a][1] + da < 80 || seg[b][1] + db < 80) continue;
    const cost = Math.abs(da) + Math.abs(db);
    if (!best || cost < best.cost) best = { a, b, da, db, cost };
  }
  if (best) { seg[best.a][1] += best.da; seg[best.b][1] += best.db; r = run(seg); }
  const N = r.xs.length, err = [r.ex, r.ey];
  const xs = r.xs.map((x, i) => x - err[0] * i / N), ys = r.ys.map((y, i) => y - err[1] * i / N);
  const k = r.ks.map((_, i) => { let s = 0; for (let w = -2; w <= 2; w++) s += r.ks[(i + w + N) % N]; return s / 5; });
  const out = { id, name: t.name, N, ds, len: N * ds, xs, ys, k, bump: t.bump, closeErr: Math.hypot(err[0], err[1]) };
  trackCache[id] = out; return out;
}

function trackStats(id) {
  const t = buildTrack(id); let slow = 0, med = 0, fast = 0, inC = false, rMin = 1e9, straight = 0, run = 0;
  for (let i = 0; i < t.N; i++) { const r = 1 / Math.max(Math.abs(t.k[i]), 1e-6); if (r < 400) { run = 0; if (!inC) { inC = true; rMin = r; } else rMin = Math.min(rMin, r); } else { run += t.ds; straight = Math.max(straight, run); if (inC) { inC = false; if (rMin < 45) slow++; else if (rMin < 130) med++; else fast++; } } }
  return { len: t.len, slow, med, fast, straight };
}

/* ---------------- Fast lap solver (quasi-steady-state) ---------------- */
function speedTables(car, M, capF, wearF) {
  const dv = 0.5, n = 241, T = { dv, n, ay: [], ayLim: [], br: [], brLim: [], fe: [], gear: [], rev: [], tr: [], resHD: [], resLD: [], aHD: [], aLD: [] };
  for (let i = 0; i < n; i++) {
    const v = i * dv, aH = aero(car, v, 'HD'), aL = (car.fw.active || car.rw.active) ? aero(car, v, 'LD') : aH;
    const lc = latCap(car, M, aH, wearF); T.ay.push(lc.ay); T.ayLim.push(lc.lim);
    const bc = brakeCap(car, M, aH, capF, wearF); T.br.push(bc.a); T.brLim.push(bc.lim);
    const ef = engineForce(car, v); T.fe.push(ef.F); T.gear.push(ef.g); T.rev.push(ef.rev);
    T.tr.push(Math.min(traction(car, M, aH, wearF && wearF[1]), traction(car, M, aL, wearF && wearF[1])));
    T.resHD.push(aH.D + CRR * (M * G + aH.DF)); T.resLD.push(aL.D + CRR * (M * G + aL.DF));
    T.aHD.push(aH); T.aLD.push(aL);
  }
  return T;
}
const tab = (T, arr, v) => { const x = clamp(v / T.dv, 0, T.n - 1.001), i = Math.floor(x), f = x - i; return arr[i] * (1 - f) + arr[i + 1] * f; };
const tabI = (T, arr, v) => arr[clamp(Math.round(v / T.dv), 0, T.n - 1)];

function lapSolve(def, env, opts) {
  opts = opts || {};
  const car = prep(def, env), trk = buildTrack(env.track), N = trk.N, ds = trk.ds, laps = opts.laps || 1;
  const pu = car.pu, ers = pu.ers || null, bat = pu.bat || null;
  const LDthr = 1 / 500;
  let fuel = car.fuel0, Tc = 85, Tb = 450, soc = ers ? ers.cap : bat ? bat.cap : 0, wear = [0, 0];
  const win = tireWindow(def), blanket = def.build.tires === 'period' ? (env.Tamb ?? 25) + 10 : 80, cH = COMPOUND[def.setup.compound].heat; let tT = [blanket, blanket], tMean = [blanket, blanket];
  const lapsOut = []; let last = null;
  for (let lap = 0; lap < laps; lap++) {
    const M = car.Mdry + fuel;
    const wf_ = w => Math.max(0.55, 1 - 0.25 * (Math.min(w, 100) / 100) ** 1.5 - (w > 70 ? 0.004 * (w - 70) : 0)), wearF = [wf_(wear[0]), wf_(wear[1])];
    let tGrip = [tempGrip(win, tMean[0]), tempGrip(win, tMean[1])];
    let derate = new Float64Array(N).fill(1), bcap = new Float64Array(N).fill(1), ersOk = new Uint8Array(N).fill(1);
    let res;
    for (let iter = 0; iter < 3; iter++) {
      const T = speedTables(car, M, 1, [wearF[0] * tGrip[0], wearF[1] * tGrip[1]]);
      const vmaxT = (T.n - 1) * T.dv;
      /* corner speed limit */
      const vlim = new Float64Array(N), limBy = [];
      for (let i = 0; i < N; i++) {
        const kk = Math.abs(trk.k[i]); let vl = vmaxT, lb = 'straight';
        if (kk > 1e-5) {
          for (let j = 1; j < T.n; j++) { const v = j * T.dv; if (v * v * kk > T.ay[j]) { vl = (j - 1) * T.dv + T.dv * 0.5; lb = T.ayLim[j]; break; } }
        }
        vlim[i] = vl; limBy.push(lb);
      }
      /* forward and backward passes over two laps for periodic start */
      const N2 = 2 * N, vf = new Float64Array(N2), vb = new Float64Array(N2), ersF = new Float64Array(N2);
      const idx = i => i % N;
      vf[0] = Math.min(20, vlim[0]); let dep = 0, depLap = ers ? Math.min(ers.dep, soc + ers.reg) : bat ? soc : 0;
      for (let i = 0; i < N2 - 1; i++) {
        if (i === N) dep = 0;
        const p = idx(i), v = vf[i], ld = Math.abs(trk.k[p]) < LDthr && (car.fw.active || car.rw.active);
        const ay = v * v * Math.abs(trk.k[p]), aym = Math.max(tab(T, T.ay, v), 1e-6), el = Math.sqrt(Math.max(0, 1 - (ay / aym) ** 2));
        let F = tab(T, T.fe, v) * derate[p];
        if (pu.kind === 'ev') F *= derate[p];
        let Fe = 0;
        if (ers && ersOk[p] && dep < depLap) {
          const frac = car.deploy === 'save' ? 0.5 : 1;
          const okZone = car.deploy === 'attack' || v > 25;
          if (okZone) Fe = ers.kw * frac / Math.max(v, 8);
        }
        const Ftr = tab(T, T.tr, v) * el, Ftot = Math.min(F + Fe, Ftr), sh = F + Fe > 0 ? Ftot / (F + Fe) : 0;
        const ersUsed = Fe * sh; ersF[i] = ersUsed;
        const res2 = tab(T, ld ? T.resLD : T.resHD, v);
        const a = (Ftot - res2) / M;
        let v2 = v * v + 2 * a * ds; v2 = Math.max(v2, 1);
        const dt = ds / Math.max(v, 1);
        dep += ersUsed * v * dt;
        vf[i + 1] = Math.min(Math.sqrt(v2), vlim[idx(i + 1)]);
      }
      vb[N2 - 1] = vlim[idx(N2 - 1)];
      for (let i = N2 - 1; i > 0; i--) {
        const p = idx(i), v = vb[i];
        const ay = v * v * Math.abs(trk.k[p]), aym = Math.max(tab(T, T.ay, v), 1e-6), el = Math.sqrt(Math.max(0.05, 1 - (ay / aym) ** 2));
        const dec = tab(T, T.br, v) * bcap[p] * el + tab(T, T.resHD, v) / M;
        vb[i - 1] = Math.min(Math.sqrt(v * v + 2 * dec * ds), vlim[idx(i - 1)]);
      }
      /* final lap = second copy */
      const ch = { s: [], v: [], ax: [], ay: [], gear: [], rpm: [], thr: [], brk: [], DF: [], D: [], hF: [], hR: [], bal: [], soc: [], tb: [], tc: [], fuel: [], lim: [], floor: [], ld: [] };
      let t = 0, fuelUsed = 0, regenLap = 0, depE = 0, wearAdd = [0, 0], frontLim = 0, cornerPts = 0, stall = 0, porp = 0, revPts = 0, derPts = 0, lockF = 0, lockR = 0, brPts = 0;
      let tc = Tc, tb = Tb, sc = soc, tf = tT[0], trr = tT[1], tSum = [0, 0], inWin = 0; const sectorT = [0, 0, 0]; const Ttr = env.Ttrack ?? 35;
      const newDer = new Float64Array(N).fill(1), newB = new Float64Array(N).fill(1), newErs = new Uint8Array(N).fill(1);
      for (let i = 0; i < N; i++) {
        const j = N + i, v = Math.min(vf[j], vb[j]), vn = Math.min(vf[(j + 1) % N2 || N2 - 1], vb[(j + 1) % N2 || N2 - 1]);
        const vnx = i === N - 1 ? Math.min(vf[N], vb[N]) : vn;
        const vm = Math.max((v + vnx) / 2, 1), dt = ds / vm;
        t += dt; sectorT[Math.min(2, Math.floor(3 * i / N))] += dt;
        const ax = (vnx * vnx - v * v) / (2 * ds), ay = v * v * trk.k[i];
        const ld = Math.abs(trk.k[i]) < LDthr && (car.fw.active || car.rw.active) && ax >= -0.5;
        const a = tabI(T, ld ? T.aLD : T.aHD, v);
        const resF = a.D + CRR * (M * G + a.DF);
        const Fneed = M * ax + resF;
        let thr = 0, brk = 0, lim;
        const cornerLim = Math.abs(v - vlim[i]) < 0.15 && limBy[i] !== 'straight';
        if (Fneed >= 0) {
          const Fav = tab(T, T.fe, v) * derate[i] + ersF[j];
          thr = clamp(Fneed / Math.max(Fav, 1), 0, 1);
          lim = cornerLim ? 'corner' : tabI(T, T.rev, v) || (v > 1 && Math.abs(ax) < 0.05 && thr > 0.95) ? 'top speed' : 'accel';
          const P = Fneed * v;
          let Pe = Math.min(P, ersF[j] * v);
          if ((ers || bat) && sc <= 0) { Pe = 0; newErs[i] = 0; }
          const Pice = bat ? 0 : Math.max(0, P - Pe);
          if (bat) { const Pb = P / bat.eta; sc -= Pb * dt; if (sc <= 0) { sc = 0; newDer[i] = 0.2; } }
          else if (ers) { sc -= Pe / ers.eta * dt; depE += Pe * dt; if (sc < 0) sc = 0; }
          if (!bat) { const fr = Pice / (pu.eff * LHV) * dt; fuelUsed += fr; }
          const heat = bat ? P * (1 - pu.eff) * 2.5 : Pice / pu.eff * pu.cf + (car.fan ? FAN.P * 0.6 : 0);
          tc += (heat - car.hA * Math.pow(vm / 50, 0.8) * (tc - car.Tamb)) / 60000 * dt;
        } else {
          const brCap = tab(T, T.br, v) * bcap[i];
          const decNeed = -ax - resF / M;
          brk = clamp(decNeed / Math.max(brCap, 0.1), 0, 1);
          lim = cornerLim ? 'corner' : 'braking';
          const Pbrake = Math.max(0, decNeed) * M * v;
          let Preg = 0;
          if (ers && regenLap < ers.reg && sc < ers.cap) Preg = Math.min(ers.kw, Pbrake * (1 - car.bias));
          if (bat && sc < bat.cap) Preg = Math.min(250e3, Pbrake * 0.5);
          const etaR = ers ? ers.eta : bat ? bat.eta : 1;
          sc = Math.min((ers ? ers.cap : bat ? bat.cap : 0), sc + Preg * etaR * dt); regenLap += Preg * dt;
          tb += ((Pbrake - Preg) * car.bias - car.hb * Math.pow(vm / 50, 0.8) * (tb - car.Tamb)) / (car.brake.C) * dt;
          if (brk > 0.9) { brPts++; const bl = tabI(T, T.brLim, v); if (bl === 'front lock') lockF++; if (bl === 'rear lock') lockR++; }
          tc += (-car.hA * Math.pow(vm / 50, 0.8) * (tc - car.Tamb)) / 60000 * dt;
        }
        if (brk === 0) tb += (-car.hb * Math.pow(vm / 50, 0.8) * (tb - car.Tamb)) / car.brake.C * dt;
        if (cornerLim) { cornerPts++; if (limBy[i] === 'front') frontLim++; }
        if (a.floorState === 'stalled') stall++; if (a.floorState === 'porpoising') porp++;
        if (lim === 'top speed' && tabI(T, T.rev, v * 1.002)) revPts++;
        const dTc = tc > 130 ? clamp(1 - (tc - 130) / 20, 0.5, 1) : 1; newDer[i] = Math.min(newDer[i], dTc); if (dTc < 1) derPts++;
        newB[i] = brakeCapFactor(car.brake, tb);
        const atot = Math.hypot(ax, ay) * M * ds;
        { const qf = Math.hypot(ax * car.bias, ay * car.wf) * M * v * cH, qr = Math.hypot(ax > 0 ? ax : ax * (1 - car.bias), ay * (1 - car.wf)) * M * v * cH, hc = 26 * Math.pow(Math.max(v, 5) / 50, 0.7);
          tf += (qf * 0.0068 - hc * (tf - Ttr)) / 2600 * dt; trr += (qr * 0.0068 - hc * (trr - Ttr)) / 3300 * dt; tSum[0] += tf * dt; tSum[1] += trr * dt; if (tf >= win[0] && tf <= win[1] && trr >= win[0] && trr <= win[1]) inWin += dt; }
        const ovh = [1 + 0.03 * Math.max(0, tf - win[1]), 1 + 0.03 * Math.max(0, trr - win[1])];
        wearAdd[0] += atot * car.wf * ovh[0]; wearAdd[1] += atot * (1 - car.wf) * (1 + 0.6 * thr) * ovh[1];
        const ef = engineForce(car, v);
        ch.s.push(i * ds); ch.v.push(v); ch.ax.push(ax / G); ch.ay.push(ay / G); ch.gear.push(ef.g); ch.rpm.push(ef.rpm);
        ch.thr.push(thr); ch.brk.push(brk); ch.DF.push(a.DF); ch.D.push(a.D); ch.hF.push(a.hF * 1000); ch.hR.push(a.hR * 1000);
        ch.bal.push(a.DF > 1 ? a.DFf / a.DF : 0); ch.soc.push(ers ? sc / ers.cap : bat ? sc / bat.cap : 0); ch.tb.push(tb); ch.tc.push(tc);
        ch.fuel.push(fuel - fuelUsed); ch.lim.push(lim); ch.floor.push(a.floorState); ch.ld.push(ld ? 1 : 0); (ch.tTf = ch.tTf || []).push(tf); (ch.tTr = ch.tTr || []).push(trr);
      }
      const norm = car.wearRate / 2.8e7;
      res = { t, sectorT, ch, fuelUsed, depE, regenLap, tcEnd: tc, tbEnd: tb, socEnd: sc, tTEnd: [tf, trr], tMean: [tSum[0] / t, tSum[1] / t], inWin: inWin / t,
              wearAdd: [wearAdd[0] * norm, wearAdd[1] * norm / 1.3],
              diag: { frontLim: cornerPts ? frontLim / cornerPts : 0, stall: stall / N, porp: porp / N, rev: revPts / N, derate: derPts / N, lockF: brPts ? lockF / brPts : 0, lockR: brPts ? lockR / brPts : 0, ldFrac: ch.ld.reduce((a, b) => a + b, 0) / N } };
      derate = newDer; bcap = newB; ersOk = newErs; tMean = res.tMean; tGrip = [tempGrip(win, tMean[0]), tempGrip(win, tMean[1])];
    }
    fuel = Math.max(0, fuel - res.fuelUsed); Tc = res.tcEnd; Tb = res.tbEnd; soc = res.socEnd; tT = res.tTEnd;
    wear = [wear[0] + res.wearAdd[0], wear[1] + res.wearAdd[1]];
    lapsOut.push({ lap: lap + 1, t: res.t, sectors: res.sectorT, fuelLeft: fuel, wear: wear.slice(), tMean: res.tMean, inWin: res.inWin, tGrip: tGrip.slice(), tcMax: Math.max(...res.ch.tc), tbMax: Math.max(...res.ch.tb), soc: soc, fuelUsed: res.fuelUsed });
    last = res;
  }
  const c = last.ch;
  return {
    model: MODEL_VERSION + ' fast lap solver', track: env.track, laps: lapsOut, lapTime: lapsOut[0].t, best: Math.min(...lapsOut.map(l => l.t)),
    sectors: lapsOut[0].sectors, ch: c, diag: last.diag,
    summary: { vmax: Math.max(...c.v), vmin: Math.min(...c.v), vavg: trk.len / last.t, ayMax: Math.max(...c.ay.map(Math.abs)), axMin: Math.min(...c.ax),
               fuel: last.fuelUsed, dep: last.depE, regen: last.regenLap, tcMax: Math.max(...c.tc), tbMax: Math.max(...c.tb), wear: lapsOut[lapsOut.length - 1].wear, tMean: last.tMean, inWin: last.inWin, win }
  };
}

/* ---------------- Engineering tests ---------------- */
function tunnel(def, env, cond) {
  const car = prep(def, env), v = cond.v, a = aero(car, v, cond.mode || 'HD', cond.yaw || 0, (cond.dh || 0) / 1000);
  return { model: MODEL_VERSION + ' reduced-order aero', v, yaw: cond.yaw || 0, mode: cond.mode || 'HD', DF: a.DF, DFf: a.DFf, DFr: a.DFr, D: a.D, LD: a.D > 0 ? a.DF / a.D : 0, bal: a.DF > 0 ? a.DFf / a.DF : 0,
           cla: a.cla, cda: a.cda, hF: a.hF * 1000, hR: a.hR * 1000, floorState: a.floorState, stallW: a.stallW, parts: a.parts, q: a.q };
}
function rideSweep(def, env, v) {
  const out = [];
  for (let dh = -25; dh <= 40; dh += 1) { const r = tunnel(def, env, { v, dh }); out.push({ h: (def.setup.hF + def.setup.hR) / 2 + dh, DF: r.DF, D: r.D, bal: r.bal, st: r.floorState }); }
  return out;
}
function dyno(def, env) {
  const pu = puEff(def), rows = [];
  const r0 = pu.kind === 'ev' ? 500 : pu.idle, r1 = pu.red;
  for (let r = r0; r <= r1 + 1; r += (r1 - r0) / 60) {
    const T = torque(pu, r), w = r * 2 * Math.PI / 60;
    rows.push({ rpm: r, T, P: T * w, Pe: pu.ers ? pu.ers.kw : 0 });
  }
  const pk = rows.reduce((a, b) => b.P > a.P ? b : a);
  /* thermal soak: full power, fixed cooling airflow */
  const car = prep(def, env), soak = [], vAir = 50; let tc = 85, der = 1;
  for (let t = 0; t <= 180; t += 1) {
    const P = pk.P * der, heat = pu.kind === 'ev' ? P * (1 - pu.eff) * 2.5 : P / pu.eff * pu.cf + (car.fan ? FAN.P * 0.6 : 0);
    tc += (heat - car.hA * (tc - car.Tamb)) / 60000;
    der = tc > 130 ? clamp(1 - (tc - 130) / 20, 0.5, 1) : 1;
    soak.push({ t, tc, der });
  }
  return { model: MODEL_VERSION + ' parameterized torque map', gears: pu.gears, turbo: !!pu.turbo, rows, peakP: pk.P, peakRpm: pk.rpm, peakT: Math.max(...rows.map(r => r.T)), ers: pu.ers ? pu.ers.kw : 0, soak, kind: pu.kind, cyl: pu.cyl, red: pu.red };
}
function proving(def, env) {
  const car = prep(def, env), M = car.M, T = speedTables(car, M, 1, null);
  const ers = car.pu.ers;
  let v = 0, t = 0, x = 0, t100 = null, t200 = null;
  while (t < 40 && v < 200 / 3.6 + 0.01) {
    const ld = car.fw.active || car.rw.active;
    const F = Math.min(tab(T, T.fe, v) + (ers && v > 1 ? ers.kw / Math.max(v, 8) : 0), tab(T, T.tr, v));
    const a = (F - tab(T, ld ? T.resLD : T.resHD, v)) / M; const dt = 0.01;
    v += a * dt; t += dt; x += v * dt;
    if (!t100 && v >= 100 / 3.6) t100 = t; if (!t200 && v >= 200 / 3.6) t200 = t;
    if (a <= 0) break;
  }
  let vt = 0;
  for (let i = 1; i < T.n; i++) { const vv = i * T.dv, ld = car.fw.active || car.rw.active; const F = T.fe[i] + (ers ? ers.kw / vv : 0); if (Math.min(F, T.tr[i]) > (ld ? T.resLD : T.resHD)[i]) vt = vv; }
  let vb = 200 / 3.6, db = 0;
  while (vb > 0.5) { const dec = tab(T, T.br, vb) + tab(T, T.resHD, vb) / M; const dt = 0.002; db += vb * dt; vb -= dec * dt; }
  const sk = k => { const vv = k / 3.6, a = aero(car, vv, 'HD'); return latCap(car, M, a); };
  const s100 = sk(100), s250 = sk(250);
  const b250 = brakeCap(car, M, aero(car, 250 / 3.6, 'HD'));
  return { model: MODEL_VERSION + ' proving ground', t100, t200, vtop: vt, brake200: db, sk100: s100.ay / G, sk100lim: s100.lim, sk250: s250.ay / G, sk250lim: s250.lim, bias: car.bias, idealBias: b250.ideal, brakeLim: b250.lim };
}
/* Porpoising rig: heave dynamics with lagged floor attachment and hysteresis. */
function porpoise(def, env, vTarget) {
  const car = prep(def, env), M = car.M - 4 * (TIRES[def.build.tires].m[0] / 2 + 10);
  const k = car.kFax + car.kRax, c = 2 * def.setup.zeta * Math.sqrt(k * M), h0 = (car.hF + car.hR) / 2;
  const fl = car.floor, rho = car.rho, wings = wingCoef(car.fw, car.fwA).cl + wingCoef(car.rw, car.rwA).cl;
  let h = h0, hv = 0, s = 1, t = 0; const dt = 0.0005, tau = 0.04, out = [];
  let bottom = 0;
  for (let step = 0; t < 7; step++) {
    const v = vTarget * clamp(t / 1.5, 0, 1), q = 0.5 * rho * v * v;
    let target = s;
    if (fl.hs) { if (h < fl.hs) target = 0; else if (h > fl.hr) target = 1; else target = s > 0.5 ? 1 : 0; }
    s += (target - s) / tau * dt;
    const rake = (car.hR - car.hF) / car.L, rk = 1 + clamp(rake * 8, -0.3, 0.35);
    const att = floorCla(fl, h, true), st = fl.hs ? floorCla(fl, h, false) : att;
    const cla = (s * att + (1 - s) * st) * rk;
    let fan = car.fan ? FAN.F * clamp(Math.exp(-(h - 0.02) / 0.05), 0, 1) * clamp(v / 8, 0, 1) : 0;
    const DF = q * (cla + wings + 0.05) + fan;
    const bump = t > 2.2 && t < 2.25 ? -1500 : 0;
    let Fs = -k * (h - h0) - c * hv - DF + bump;
    if (h < 0.006) { Fs += 40 * k * (0.006 - h) - 4 * c * hv; bottom++; }
    hv += Fs / M * dt; h += hv * dt; t += dt;
    if (step % 20 === 0) out.push({ t, h: h * 1000, DF, az: Fs / M / G, s });
  }
  const tail = out.filter(p => p.t > 4);
  const hs = tail.map(p => p.h), amp = (Math.max(...hs) - Math.min(...hs)) / 2;
  let cross = 0; const mean = hs.reduce((a, b) => a + b, 0) / hs.length;
  for (let i = 1; i < hs.length; i++) if ((hs[i - 1] - mean) * (hs[i] - mean) < 0) cross++;
  const freq = cross / 2 / (tail[tail.length - 1].t - tail[0].t);
  const verdict = amp > 1.5 ? 'porpoising' : (fl.hs && mean < fl.hs * 1000 && tail[tail.length - 1].s < 0.5) ? 'stable, floor stalled' : 'stable';
  return { model: MODEL_VERSION + ' 1-DOF heave rig with lagged floor attachment', v: vTarget, series: out, amp, freq: amp > 1.5 ? freq : 0, mean, verdict, bottomed: bottom > 0, k, c, M };
}

/* ---------------- Rules and engineering compatibility ---------------- */
function checks(def) {
  const b = def.build, s = def.setup, era = ERAS[b.era], ch = CHASSIS[b.chassis], pu = PU[b.pu], mp = massProps(def), out = [], md = mods(def), gm = geom(def);
  const rule = (label, ok, detail) => out.push({ kind: 'rule', label, st: ok ? 'pass' : era.open ? 'info' : 'fail', detail });
  const eng = (label, st, detail) => out.push({ kind: 'eng', label, st, detail });
  if (!era.open) {
    rule('Chassis family permitted', era.chassis.includes(b.chassis), ch.name);
    rule('Power unit permitted', era.pu.includes(b.pu), pu.name);
    rule('Floor package permitted', era.floor.includes(b.floor), FLOORS[b.floor].name);
    rule('Front wing permitted', era.fw.includes(b.fw), WINGS[b.fw].name);
    rule('Rear wing permitted', era.rw.includes(b.rw), WINGS[b.rw].name);
    rule('Tire family permitted', era.tires.includes(b.tires), TIRES[b.tires].name);
    rule('Brake material permitted', era.brakes.includes(b.brakes), BRAKES[b.brakes].name);
    rule('Suction fan', !b.fan, b.fan ? 'Fan-assisted downforce is prohibited in this pack' : 'Not fitted');
    rule('Head protection', !era.halo || hasHalo(def), era.halo ? (hasHalo(def) ? 'Halo fitted' : 'Halo required') : style(def).head === 'none' ? 'No roll structure: not permitted' : 'Roll structure acceptable');
    if (!era.halo && style(def).head === 'none') out[out.length - 1].st = 'fail';
    rule('Component envelope', md.rwSpan <= 1.0 && Math.abs(md.wbAdj) <= 0.1 && Math.abs(md.twAdj) <= 0.04, `rear wing span ×${md.rwSpan.toFixed(2)} (max 1.00), wheelbase ${md.wbAdj >= 0 ? '+' : ''}${md.wbAdj.toFixed(2)} m (max ±0.10), track ${md.twAdj >= 0 ? '+' : ''}${md.twAdj.toFixed(2)} m (max ±0.04)`);
    rule('Wheel covers', !md.covers || !!era.covers, md.covers ? (era.covers ? 'Permitted in this pack' : 'Not permitted in this pack') : 'Not fitted');
    rule('Minimum mass (with driver, no fuel)', mp.dry >= era.minMass, mp.dry.toFixed(1) + ' kg vs ' + era.minMass + ' kg minimum');
    rule('Fuel load limit', s.fuel <= era.fuelMax, s.fuel + ' kg vs ' + era.fuelMax + ' kg');
    const w = gm.T + (b.tires === 'mod18' ? 0.40 : 0.36);
    rule('Overall width', w <= era.maxW, w.toFixed(2) + ' m vs ' + era.maxW + ' m');
  } else out.push({ kind: 'rule', label: 'Outlaw pack', st: 'info', detail: 'No regulation limits. Findings below are engineering, not rules.' });
  const bay = 0.25 * gm.L;
  eng('Engine bay packaging', pu.len <= bay ? 'pass' : 'fail', pu.name + ' needs ' + pu.len.toFixed(2) + ' m, bay offers ' + bay.toFixed(2) + ' m');
  eng('Fan needs a sealed floor', !b.fan || b.floor !== 'flat' ? 'pass' : 'fail', b.fan ? (b.floor === 'flat' ? 'Suction model requires a tunnel or skirt floor' : 'Sealed floor present') : 'No fan');
  eng('Battery cooling', (pu.ers || pu.bat) && b.cooling === 'low' ? 'warn' : 'pass', (pu.ers || pu.bat) ? 'Energy store on ' + COOLING[b.cooling].name.toLowerCase() : 'No energy store');
  eng('Brake capacity vs tire grip', b.brakes === 'steel' && b.tires === 'mod18' ? 'warn' : 'pass', b.brakes === 'steel' && b.tires === 'mod18' ? 'Steel discs saturate below modern slick grip' : 'Matched');
  eng('Hub interface', b.tires === 'mod18' && !ch.halo ? 'warn' : 'pass', b.tires === 'mod18' && !ch.halo ? '18 in hubs on a period chassis need adapters' : 'Matched');
  eng('Torque map range', md.redAdj > 500 ? 'warn' : 'pass', md.redAdj > 500 ? 'Rev limit +' + md.redAdj + ' rpm is outside the calibrated map; results are extrapolated' : 'Inside calibrated map');
  eng('Turbo heat rejection', pu.turbo && b.cooling === 'low' ? 'warn' : 'pass', pu.turbo ? 'Turbo engine with ' + COOLING[b.cooling].name.toLowerCase() : 'Not turbocharged');
  eng('Driver protection', style(def).head === 'none' ? 'warn' : 'pass', style(def).head === 'none' ? 'No roll structure or halo: sandbox only' : 'Fitted');
  eng('Six-wheel layout solver support', b.six ? 'unsupported' : 'pass', b.six ? 'No multi-axle dynamics adapter in this release. Visual concept only; tests blocked.' : 'Standard four-wheel layout');
  eng('Wing incidence inside calibrated map', s.fwA <= WINGS[b.fw].amax && s.rwA <= WINGS[b.rw].amax ? 'pass' : 'fail', 'Front max ' + WINGS[b.fw].amax + ' deg, rear max ' + WINGS[b.rw].amax + ' deg');
  const blocked = out.some(o => o.kind === 'eng' && (o.st === 'fail' || o.st === 'unsupported'));
  const illegal = out.some(o => o.kind === 'rule' && o.st === 'fail');
  const warn = out.some(o => o.st === 'warn');
  const status = blocked ? 'invalid' : era.open ? 'unrestricted' : illegal ? 'illegal' : warn ? 'legal, warnings' : 'legal';
  return { list: out, blocked, illegal, status };
}

/* ---------------- Hashing ---------------- */
function stable(o) { if (Array.isArray(o)) return '[' + o.map(stable).join(',') + ']'; if (o && typeof o === 'object') return '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + stable(o[k])).join(',') + '}'; return JSON.stringify(o); }
function hash(o) { const s = stable(o); let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); }

const API = { STYLE_SPEC, style, isModernBody, tireWindow, tempGrip, trackStats, MODS_SPEC, mods, geom, hasHalo, gearCount, puEff, G, MODEL_VERSION, CHASSIS, PU, TIRES, COMPOUND, BRAKES, COOLING, DUCTS, WINGS, FLOORS, FAN, ERAS, TRACKS, SETUP_SPEC, SETUP_CHOICES,
  defaultDef, components, massProps, prep, aero, torque, engineForce, latCap, brakeCap, buildTrack, lapSolve, tunnel, rideSweep, dyno, proving, porpoise, checks, hash, stable, wingCoef };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.AF = API;
})(typeof window !== 'undefined' ? window : globalThis);
