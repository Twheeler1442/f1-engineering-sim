/* Engineering-core checks. Run: node tests/physics.test.js
   Loads the circuit data and the model exactly as the page does, then asserts
   physically sensible results. Exits non-zero on the first failure. */
const path = require('path');
global.window = global;
require(path.join(__dirname, '..', 'src', 'tracks.js'));
const AF = require(path.join(__dirname, '..', 'src', 'core.js'));

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) fails++; };
const env = { track: 'kestrel', rho: 1.225, Tamb: 25, Ttrack: 35, wet: 'dry' };
const clone = o => JSON.parse(JSON.stringify(o));

const d = AF.defaultDef();
const mp = AF.massProps(d);
ok(mp.M > 700 && mp.M < 950, `running mass ${mp.M.toFixed(1)} kg is in a plausible range`);
ok(AF.checks(d).status !== 'blocked', `default car passes engineering checks (${AF.checks(d).status})`);

const lap = AF.lapSolve(d, env);
ok(isFinite(lap.lapTime) && lap.lapTime > 40 && lap.lapTime < 120, `Kestrel lap ${lap.lapTime.toFixed(2)} s is finite and plausible`);

// Real circuits load and solve
const cal = window.AF_CAL2026.filter(id => AF.TRACKS[id]);
ok(cal.length === 22, `2026 calendar lists ${cal.length} circuits (22 expected)`);
for (const id of ['mc-1929', 'gb-1948', 'it-1922']) {
  const r = AF.lapSolve(d, Object.assign({}, env, { track: id }));
  ok(isFinite(r.lapTime) && r.lapTime > 55 && r.lapTime < 150, `${AF.TRACKS[id].name}: ${r.lapTime.toFixed(2)} s`);
}

// Monotonic sanity: more power is not slower, much more drag on a fast track is slower
const pow = clone(d); pow.build.mods = Object.assign({}, pow.build.mods, { boost: 1.15 });
ok(AF.lapSolve(pow, env).lapTime <= lap.lapTime + 0.05, 'extra boost does not lose time');
const drag = clone(d); drag.setup.rwA = Math.min(AF.SETUP_SPEC.find(s => s.k === 'rwA').max, d.setup.rwA + 10);
const monza = Object.assign({}, env, { track: 'it-1922' });
ok(AF.lapSolve(drag, monza).summary.vmax < AF.lapSolve(d, monza).summary.vmax, 'steeper rear wing lowers Monza top speed');

// Era mixing: a V12 in the modern car solves and is not blocked
const v12 = clone(d); v12.build.pu = 'v12'; v12.build.era = 'outlaw';
const rv = AF.lapSolve(v12, Object.assign({}, env, { track: 'mc-1929' }));
ok(isFinite(rv.lapTime), `V12 in the modern chassis solves at Monaco (${rv.lapTime.toFixed(2)} s)`);

// Tire temperature model
const st = AF.lapSolve(d, Object.assign({}, env, { track: 'gb-1948' }), { laps: 4 });
ok(st.summary && st.summary.tMean && st.summary.tMean[0] > 40 && st.summary.tMean[0] < 160, `front tire mean ${st.summary.tMean[0].toFixed(0)} °C is plausible`);
ok(AF.tempGrip(AF.COMPOUND.medium.win, 105) >= AF.tempGrip(AF.COMPOUND.medium.win, 60), 'grip is higher inside the window than when cold');

// Energy and heave rig
const p = AF.porpoise(d, env, 300 / 3.6);
ok(p && typeof p.verdict === 'string', `heave rig at 300 km/h: ${p.verdict}`);

console.log(fails ? `\n${fails} check(s) failed` : '\nall checks passed');
process.exit(fails ? 1 : 0);
