/* APEX FORGE sound: synthesized in the browser from simulated state. Engine order, turbo, electric whine, wind and tire scrub. */
const SND = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, master, nodes = null, on = false, vol = 0.55, raf = null, last = 0, boost = 0, lastThr = 0;
  const st = { rpm: 0, thr: 0, v: 0, ay: 0 }, cfg = { kind: 'ice', cyl: 6, turbo: true, ers: true, red: 12800, idle: 5000 };
  const P = (p, v, t) => { if (Number.isFinite(v)) p.setTargetAtTime(v, ctx.currentTime, t || 0.03); };
  function noise(sec, brown) { const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; y = brown ? (y + 0.02 * w) / 1.02 : w; d[i] = brown ? y * 3.5 : w; } return b; }
  function src(buf) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; }
  function osc(type, f) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f || 100; o.start(); return o; }
  function gain(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function filt(type, f, q, gn) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q || 0.7; if (gn != null) b.gain.value = gn; return b; }
  function build() {
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; master = gain(vol); master.connect(comp); comp.connect(ctx.destination);
    const wn = noise(2, false), bn = noise(3, true), n = {};
    /* combustion voice: firing order fundamental with crank orders, saturated and shaped by exhaust formants */
    n.o1 = osc('sawtooth'); n.o2 = osc('square'); n.o3 = osc('sawtooth'); n.o4 = osc('triangle');
    n.g1 = gain(0.5); n.g2 = gain(0.16); n.g3 = gain(0.2); n.g4 = gain(0.07); n.mix = gain(1);
    n.o1.connect(n.g1).connect(n.mix); n.o2.connect(n.g2).connect(n.mix); n.o3.connect(n.g3).connect(n.mix); n.o4.connect(n.g4).connect(n.mix);
    n.sh = ctx.createWaveShaper(); const curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(2.6 * x); } n.sh.curve = curve; n.sh.oversample = '2x';
    n.f1 = filt('peaking', 450, 2.2, 7); n.f2 = filt('peaking', 1600, 3, 4); n.lp = filt('lowpass', 2000, 0.8); n.eng = gain(0);
    n.mix.connect(n.sh).connect(n.f1).connect(n.f2).connect(n.lp).connect(n.eng).connect(master);
    /* roughness: noise amplitude-modulated at the firing frequency */
    n.ns = src(wn); n.bpN = filt('bandpass', 900, 0.9); n.am = gain(0); n.amO = osc('square'); n.amD = gain(0); n.amO.connect(n.amD).connect(n.am.gain); n.ns.connect(n.bpN).connect(n.am).connect(n.lp);
    /* turbo whistle and blow-off */
    n.tw = osc('sine', 4000); n.tw2 = osc('sine', 8000); n.twG = gain(0); n.tw.connect(n.twG); n.tw2.connect(gain(0.35)).connect(n.twG); n.twG.connect(master);
    n.bo = src(wn); n.boF = filt('bandpass', 2600, 1.2); n.boG = gain(0); n.bo.connect(n.boF).connect(n.boG).connect(master);
    /* electric drive whine and inverter */
    n.e1 = osc('sine'); n.e2 = osc('sine'); n.e3 = osc('square', 9000); n.eG = gain(0); n.e3G = gain(0.08); n.e1.connect(n.eG); n.e2.connect(gain(0.4)).connect(n.eG); n.e3.connect(n.e3G).connect(n.eG); n.eHP = filt('highpass', 300); n.eG.connect(n.eHP).connect(master);
    /* wind and tire scrub */
    n.w = src(bn); n.wLP = filt('lowpass', 600, 0.5); n.wBP = filt('peaking', 900, 0.8, 3); n.wG = gain(0); n.w.connect(n.wLP).connect(n.wBP).connect(n.wG).connect(master);
    n.t = src(wn); n.tBP = filt('bandpass', 1100, 1.6); n.tG = gain(0); n.t.connect(n.tBP).connect(n.tG).connect(master);
    nodes = n;
  }
  function voice() {
    const c = cfg, n = nodes; if (!n) return;
    const ice = c.kind !== 'ev', cyl = Math.max(1, c.cyl), rpm = Math.max(0, st.rpm), thr = Math.max(0, Math.min(1, st.thr)), rr = Math.min(1.1, rpm / c.red);
    const f = Math.max(8, rpm / 60 * cyl / 2);
    P(n.o1.frequency, f); P(n.o2.frequency, f * 2); P(n.o3.frequency, f / 2); P(n.o4.frequency, f * 4); P(n.amO.frequency, f); P(n.bpN.frequency, Math.min(9000, f * 2 + 300));
    const rough = cyl === 8 ? 0.42 : cyl === 4 ? 0.3 : cyl >= 10 ? 0.06 : 0.18;
    P(n.g3.gain, rough); P(n.g2.gain, cyl >= 10 ? 0.24 : 0.14);
    const form = cyl >= 12 ? [980, 2600] : cyl >= 10 ? [720, 2100] : cyl === 8 ? [380, 1400] : cyl === 4 ? [300, 1100] : [420, 1500];
    P(n.f1.frequency, form[0] * (0.8 + 0.4 * rr)); P(n.f2.frequency, form[1] * (0.8 + 0.4 * rr));
    const cut = c.turbo ? 450 + 2600 * thr + rpm * 0.12 : 700 + (6500 + cyl * 500) * thr * Math.max(0.25, rr);
    P(n.lp.frequency, Math.min(16000, cut));
    P(n.eng.gain, ice && rpm > 300 ? (0.035 + 0.2 * thr) * (0.45 + 0.55 * rr) * (c.turbo ? 0.85 : 1) : 0, 0.04);
    P(n.am.gain, 0); P(n.amD.gain, ice ? 0.06 * (0.3 + thr) : 0);
    boost += ((thr * Math.min(1, rr * 1.2)) - boost) * Math.min(1, 0.05 * 60 / 60 * 2.2);
    P(n.tw.frequency, 2600 + 7800 * boost); P(n.tw2.frequency, 5200 + 15000 * boost); P(n.twG.gain, ice && c.turbo ? 0.006 + 0.03 * boost * boost : 0);
    if (ice && c.turbo && lastThr > 0.75 && thr < 0.2 && boost > 0.45) { const t = ctx.currentTime; n.boG.gain.cancelScheduledValues(t); n.boG.gain.setValueAtTime(0.09 * boost, t); n.boG.gain.exponentialRampToValueAtTime(0.0005, t + 0.35); }
    lastThr = thr;
    const ef = rpm / 60 * (c.kind === 'ev' ? 18 : 9);
    P(n.e1.frequency, Math.max(20, ef)); P(n.e2.frequency, Math.max(30, ef * 2.71)); P(n.e3.frequency, 8000 + rpm * 0.15);
    P(n.eG.gain, c.kind === 'ev' ? 0.035 * (0.35 + thr) * Math.min(1, rpm / 2000) : c.ers ? 0.008 * thr * rr : 0);
    const vv = Math.max(0, st.v), wk = Math.min(1.2, vv / 90);
    P(n.wLP.frequency, 180 + vv * 55); P(n.wG.gain, 0.42 * wk * wk, 0.08);
    P(n.tG.gain, Math.max(0, Math.abs(st.ay) - 2.0) * 0.035 * Math.min(1, vv / 30));
  }
  function loop(now) { if (!on) { raf = null; return; } if (now - last > 30) { last = now; voice(); } raf = requestAnimationFrame(loop); }
  return {
    async enable() { if (!AC) return false; try { if (!ctx) { ctx = new AC(); build(); } if (ctx.state !== 'running') await ctx.resume(); on = true; if (!raf) raf = requestAnimationFrame(loop); return true; } catch (e) { return false; } },
    disable() { on = false; if (ctx && nodes) { const t = ctx.currentTime; for (const g of [nodes.eng, nodes.twG, nodes.eG, nodes.wG, nodes.tG, nodes.amD]) g.gain.setTargetAtTime(0, t, 0.05); setTimeout(() => { if (!on && ctx) ctx.suspend(); }, 300); } },
    set(s) { Object.assign(st, s); }, setPU(c) { Object.assign(cfg, c); }, setVolume(v) { vol = v; if (master) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05); },
    get on() { return on; }, get supported() { return !!AC; }, get state() { return st; }
  };
})();
