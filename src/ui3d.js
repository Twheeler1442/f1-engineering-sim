/* APEX FORGE 3D garage, realism build. Procedural, original geometry. Renderer transforms never feed the physics model. */
const V3 = (() => {
  const T = window.THREE;
  if (!T) return null;
  const HAS = { comp: !!(T.EffectComposer && T.ShaderPass && T.SSAOPass), bloom: !!T.UnrealBloomPass, smaa: !!T.SMAAPass, room: !!T.RoomEnvironment, rbox: !!T.RoundedBoxGeometry, decal: !!T.DecalGeometry };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  let R, scene, camera, root, sprung, floorMesh, grid, ring, canvas, flow, arrows = [], pmrem, composer = null, ssao = null, csPlane, csRT, csRT2, csCam, csMat, blurMat, fsQuad, fsScene, fsCam;
  const parts = [], meshes = [], allMats = [], decals = [], lifeTex = [];
  let mats = {}, tex = {}, explode = 0, xray = false, sectionOn = false, clip, sel = null, mode = 'garage', viz = { tb: 30, rpm: 0, spin: 0 }, rpmPhase = 0, spinPhase = 0;
  let dirty = true, csDirty = true, onPick = null, L = 3.6, Tw = 1.6, Rw = 0.36, def = null, liv = null, AFref = null, modern = true;
  let pistons = [], fanRot = null, wheelsSpin = [], wingState = '', quality = 'cinematic', builtCompound = '', MD = {}, ST = {}, haloOn = true, refRT = null, refOn = true, bokeh = null, photo = false, finalPass = null, envName = 'bay', envWanted = null, envTex = {}, hfRT, hfCam, hfMat, hfData = null, hfDirty = true, flowT = 0;
  const cam = { th: 0.82, ph: 1.22, r: 9.0, tgt: V(0.35, 0.36, 0), anim: null };
  const X = x => L / 2 - x;                      /* model x (rearward from front axle) to scene X (front is +X) */
  const XMIN = -1.25, xmax = () => L + 0.6, U = x => (x - XMIN) / (xmax() - XMIN);
  const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  /* ---------------- textures ---------------- */
  function cnv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
  function ctex(c, o) { o = o || {}; const t = new T.CanvasTexture(c); if (o.srgb !== false) t.encoding = T.sRGBEncoding; if (o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.rep[0], o.rep[1]); } t.anisotropy = R ? Math.min(8, R.capabilities.getMaxAnisotropy()) : 4; return t; }
  function nrm(hc, str) {
    const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data;
    return cnv(w, h, g => { const im = g.createImageData(w, h), d = im.data, H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * str, dy = (H(x, y + 1) - H(x, y - 1)) * str, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
        d[i] = (-dx / l * 0.5 + 0.5) * 255; d[i + 1] = (dy / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255; } g.putImageData(im, 0, 0); });
  }
  function weave(c1, c2, c3) { /* 2x2 twill, 8x8 tows of 16 px; returns colour and height canvases */
    const col = cnv(128, 128, () => {}), hgt = cnv(128, 128, () => {}), gc = col.getContext('2d'), gh = hgt.getContext('2d');
    const ic = gc.createImageData(128, 128), ih = gh.createImageData(128, 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      const i = x >> 4, j = y >> 4, hor = ((i + j) & 3) < 2, a = hor ? (y & 15) / 16 : (x & 15) / 16, b = hor ? (x & 15) / 16 : (y & 15) / 16;
      const bulge = Math.sin(Math.PI * a), along = 0.75 + 0.25 * Math.sin(Math.PI * b), fib = 0.92 + 0.08 * Math.sin((hor ? y : x) * 2.7 + (hor ? x : y) * 0.15);
      const base = hor ? c1 : c2, k = (0.55 + 0.45 * bulge * along) * fib, p = (y * 128 + x) * 4;
      ic.data[p] = Math.min(255, base[0] * k + c3 * bulge); ic.data[p + 1] = Math.min(255, base[1] * k + c3 * bulge); ic.data[p + 2] = Math.min(255, base[2] * k + c3 * bulge); ic.data[p + 3] = 255;
      const hv = 255 * (0.25 + 0.75 * bulge * along); ih.data[p] = ih.data[p + 1] = ih.data[p + 2] = hv; ih.data[p + 3] = 255;
    }
    gc.putImageData(ic, 0, 0); gh.putImageData(ih, 0, 0); return { col, hgt };
  }
  function noiseCanvas(n, scale, lo, hi) { return cnv(n, n, (g, w, h) => { const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = lo + (hi - lo) * rnd(); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); if (scale > 1) { g.globalAlpha = 0.5; g.filter = 'blur(' + scale + 'px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none'; g.globalAlpha = 1; } }); }
  function makeTextures() {
    const cw = weave([44, 47, 53], [24, 26, 30], 26); tex.carbon = ctex(cw.col, { rep: [22, 22] }); tex.carbonN = ctex(nrm(cw.hgt, 2.2), { srgb: false, rep: [22, 22] });
    tex.carbon2 = ctex(cw.col, { rep: [8, 3] }); tex.carbonN2 = ctex(nrm(cw.hgt, 2.2), { srgb: false, rep: [8, 3] });
    const kw = weave([196, 160, 52], [150, 118, 34], 30); tex.kevlar = ctex(kw.col, { rep: [5, 4] });
    tex.rubberN = ctex(nrm(noiseCanvas(256, 0, 90, 165), 1.2), { srgb: false, rep: [10, 2] });
    tex.flakeN = ctex(nrm(noiseCanvas(256, 0, 0, 255), 0.5), { srgb: false, rep: [40, 40] });
    tex.foamN = ctex(nrm(noiseCanvas(256, 1, 60, 200), 2), { srgb: false, rep: [3, 3] });
    tex.crinkleN = ctex(nrm(noiseCanvas(256, 2, 0, 255), 4), { srgb: false, rep: [3, 3] });
    tex.brushed = ctex(cnv(256, 256, (g, w, h) => { g.fillStyle = '#b9bfc6'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '40,44,50'},${0.04 + rnd() * 0.08})`; g.fillRect(0, y, w, 1); } }), { rep: [2, 2] });
    tex.heat = ctex(cnv(512, 8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#9aa3b4'); gr.addColorStop(0.15, '#6f5aa0'); gr.addColorStop(0.32, '#3d4f8f'); gr.addColorStop(0.5, '#b88a3c'); gr.addColorStop(0.75, '#8a5a2c'); gr.addColorStop(1, '#5a4636'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
    const fin = cnv(256, 256, (g, w, h) => { for (let x = 0; x < w; x++) { const v = x % 4 < 2 ? 175 : 95; g.fillStyle = `rgb(${v},${v + 4},${v + 8})`; g.fillRect(x, 0, 1, h); } for (let y = 0; y < h; y += 32) { g.fillStyle = '#5a6068'; g.fillRect(0, y, w, 3); } });
    tex.fin = ctex(fin, { rep: [3, 1] }); tex.finN = ctex(nrm(fin, 3), { srgb: false, rep: [3, 1] });
    const conc = cnv(1024, 1024, (g, w, h) => { g.fillStyle = '#3a3f46'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const r = 6 + rnd() * 90; g.fillStyle = `rgba(${rnd() > 0.5 ? '70,76,84' : '24,27,32'},${0.03 + rnd() * 0.05})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, r, 0, 7); g.fill(); }
      for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? 200 : 0},${rnd() > 0.5 ? 200 : 0},${rnd() > 0.5 ? 200 : 0},0.05)`; g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); }
      g.strokeStyle = 'rgba(10,12,15,.55)'; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * w / 4, 0); g.lineTo(k * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, k * h / 4); g.lineTo(w, k * h / 4); g.stroke(); } });
    tex.conc = ctex(conc, { rep: [5, 5] });
    tex.concR = ctex(cnv(512, 512, (g, w, h) => { g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '160,160,160' : '70,70,70'},.12)`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 8 + rnd() * 50, 0, 7); g.fill(); } }), { srgb: false, rep: [5, 5] });
    tex.discEdge = ctex(cnv(1024, 32, (g, w, h) => { g.fillStyle = '#4a4b4e'; g.fillRect(0, 0, w, h); g.fillStyle = '#121214'; for (let r = 0; r < 3; r++) for (let x = (r % 2) * 4; x < w; x += 8) { g.beginPath(); g.arc(x + 2, 6 + r * 10, 2.4, 0, 7); g.fill(); } }));
    tex.discFace = ctex(cnv(256, 256, (g, w, h) => { const c = w / 2; g.fillStyle = '#2a2b2e'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(c, c, 40, c, c, 128); gr.addColorStop(0, '#2f3033'); gr.addColorStop(0.6, '#4a4b4f'); gr.addColorStop(1, '#3b3c3f'); g.fillStyle = gr; g.beginPath(); g.arc(c, c, 127, 0, 7); g.fill();
      for (let r = 70; r < 126; r += 3) { g.strokeStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},.06)`; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); } g.fillStyle = '#18181a'; for (let a = 0; a < 12; a++) { g.beginPath(); g.arc(c + Math.cos(a * Math.PI / 6) * 58, c + Math.sin(a * Math.PI / 6) * 58, 5, 0, 7); g.fill(); } }));
  }
  function sidewallTex(comp, txt) {
    const band = { soft: '#e0262b', medium: '#f2c230', hard: '#ececec', inter: '#27a844', wet: '#1f6fd1' }[comp] || '#f2c230';
    return ctex(cnv(2048, 128, (g, w, h) => { g.fillStyle = '#18181a'; g.fillRect(0, 0, w, h); g.fillStyle = band; g.fillRect(0, 96, w, 9); g.fillRect(0, 22, w, 3);
      g.font = '700 46px "Saira Semi Condensed", Arial Narrow, sans-serif'; g.textBaseline = 'middle'; g.fillStyle = '#e9e9e9';
      for (let k = 0; k < 2; k++) { g.fillText('APEX FORGE', k * w / 2 + 40, 62); g.font = '500 30px "IBM Plex Sans", Arial, sans-serif'; g.fillText(txt, k * w / 2 + 360, 64); g.fillStyle = band; g.font = '700 46px "Saira Semi Condensed", Arial Narrow, sans-serif'; g.fillText(comp.toUpperCase(), k * w / 2 + 780, 62); g.fillStyle = '#e9e9e9'; } }), {});
  }
  function screenTex() { return ctex(cnv(256, 128, (g, w, h) => { g.fillStyle = '#050608'; g.fillRect(0, 0, w, h); for (let i = 0; i < 15; i++) { g.fillStyle = i < 5 ? '#29d36a' : i < 10 ? '#e8352f' : '#3f6bff'; g.fillRect(14 + i * 15.5, 8, 11, 9); }
    g.fillStyle = '#e8eef4'; g.font = '700 70px "Saira Semi Condensed", Arial Narrow, sans-serif'; g.textAlign = 'center'; g.fillText('4', w / 2, 96); g.font = '500 16px "IBM Plex Sans", sans-serif'; g.textAlign = 'left'; g.fillText('DELTA -0.21', 12, 118); g.textAlign = 'right'; g.fillText('BBAL 57.0', w - 12, 118); g.fillStyle = '#45d6e6'; g.fillRect(12, 34, 60, 6); g.fillRect(w - 72, 34, 60, 6); })); }
  function wordmark(text, fg, bg, w, h, font) { return ctex(cnv(w, h, (g) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h); g.fillStyle = fg; g.font = font || `700 ${Math.round(h * 0.62)}px "Saira Semi Condensed", Arial Narrow, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + h * 0.04); })); }

  /* ---------------- materials ---------------- */
  function material(o) { const m = new T.MeshPhysicalMaterial(Object.assign({ roughness: 0.4, metalness: 0.1 }, o)); m.clippingPlanes = []; if (m.color) m.color.convertSRGBToLinear(); allMats.push(m); return m; }
  function initMats() {
    makeTextures();
    tex.livery = ctex(cnv(2048, 1024, () => {})); tex.livery.wrapS = tex.livery.wrapT = T.RepeatWrapping;
    tex.helmet = ctex(cnv(1024, 512, () => {})); tex.helmet.anisotropy = 8;
    mats = {
      body: material({ color: 0xffffff, map: tex.livery, roughness: 0.2, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, side: T.FrontSide }),
      inner: material({ color: 0x15171b, map: tex.carbon2, roughness: 0.55, metalness: 0.1, side: T.BackSide }),
      P: material({ color: 0x0e7c66, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.04, metalness: 0.05, side: T.DoubleSide }),
      S: material({ color: 0xf3f1ea, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.04 }),
      A: material({ color: 0xff5a1f, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.04 }),
      C: material({ color: 0xffffff, map: tex.carbon, normalMap: tex.carbonN, normalScale: new T.Vector2(0.35, 0.35), roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, side: T.DoubleSide }),
      C2: material({ color: 0xffffff, map: tex.carbon2, normalMap: tex.carbonN2, normalScale: new T.Vector2(0.35, 0.35), roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }),
      satin: material({ color: 0xbfc3c8, map: tex.carbon, normalMap: tex.carbonN, normalScale: new T.Vector2(0.25, 0.25), roughness: 0.62, metalness: 0.15, side: T.DoubleSide }),
      rim: material({ color: 0x1a1d22, roughness: 0.32, metalness: 0.85, clearcoat: 0.6 }),
      tire: material({ side: T.DoubleSide, color: 0x1b1b1d, roughness: 0.88, metalness: 0, normalMap: tex.rubberN, normalScale: new T.Vector2(0.4, 0.4) }),
      alu: material({ color: 0xffffff, map: tex.brushed, roughness: 0.3, metalness: 1 }),
      ti: material({ color: 0x9a948a, roughness: 0.32, metalness: 1 }),
      steel: material({ color: 0x8f969e, roughness: 0.38, metalness: 1 }),
      heat: material({ color: 0xffffff, map: tex.heat, roughness: 0.32, metalness: 1 }),
      gold: material({ color: 0xd6b25a, roughness: 0.22, metalness: 1, normalMap: tex.crinkleN, normalScale: new T.Vector2(0.6, 0.6) }),
      black: material({ color: 0x0d0e10, roughness: 0.5, metalness: 0.2 }),
      crackle: material({ color: 0x141518, roughness: 0.7, metalness: 0.3, normalMap: tex.crinkleN, normalScale: new T.Vector2(0.3, 0.3) }),
      dark: material({ color: 0x1e232b, roughness: 0.55, metalness: 0.35 }),
      hole: material({ color: 0x050607, roughness: 0.9, metalness: 0, side: T.DoubleSide }),
      foam: material({ color: 0x2b2d31, roughness: 1, metalness: 0, normalMap: tex.foamN }),
      hv: material({ color: 0xff6a12, roughness: 0.45, metalness: 0.1 }),
      blue: material({ color: 0x2d6cdf, roughness: 0.25, metalness: 0.9 }),
      red: material({ color: 0xd0202a, roughness: 0.3, metalness: 0.4 }),
      kevlar: material({ color: 0xffffff, map: tex.kevlar, roughness: 0.45, metalness: 0.1, clearcoat: 0.6 }),
      fin: material({ color: 0xffffff, map: tex.fin, normalMap: tex.finN, roughness: 0.45, metalness: 0.85 }),
      glass: material({ color: 0x45d6e6, roughness: 0.1, transparent: true, opacity: 0.1, depthWrite: false, metalness: 0, side: T.DoubleSide }),
      visor: material({ color: 0x0b0d12, roughness: 0.03, metalness: 0.92, clearcoat: 1, clearcoatRoughness: 0.01, envMapIntensity: 1.5 }),
      mirror: material({ color: 0xdfe6ee, roughness: 0.02, metalness: 1 }),
      helmet: material({ color: 0xffffff, map: tex.helmet, roughness: 0.15, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 }),
      led: material({ color: 0xff2020, emissive: 0xff1010, emissiveIntensity: 3, roughness: 0.3 }),
      screen: material({ color: 0x000000, emissive: 0xffffff, emissiveMap: screenTex(), emissiveIntensity: 1.2, roughness: 0.15 }),
      plank: material({ color: 0x3a2a1c, roughness: 0.7, metalness: 0 }),
      tung: material({ color: 0x5c6470, roughness: 0.45, metalness: 0.95 }),
      fuel: material({ color: 0xffb020, roughness: 0.4, transparent: true, opacity: 0.55 })
    };
    for (const m of allMats) if (m.envMapIntensity === 1) m.envMapIntensity = 0.85;
    const wcan = (w, h) => ctex(cnv(w, h, () => {}));
    tex.num = wcan(256, 160); tex.team = wcan(1024, 160); tex.spA = wcan(1024, 200); tex.spB = wcan(1024, 200); tex.spC = wcan(1024, 200);
    tex.rescue = ctex(cnv(256, 128, (g) => { g.fillStyle = '#d71920'; g.beginPath(); g.moveTo(10, 64); g.lineTo(70, 14); g.lineTo(70, 114); g.fill(); g.font = '700 46px "IBM Plex Sans", Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText('RESCUE', 80, 66); }));
    const decalMat = t => material({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.3, clearcoat: 1, color: 0xffffff });
    mats.finNum = decalMat(tex.num); mats.spB = decalMat(tex.spB); mats.spC = decalMat(tex.spC);
    const fab = cnv(256, 256, (g, w, h) => { const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 128 + 50 * Math.sin(x * 1.6) * Math.sin(y * 1.6) + (rnd() - 0.5) * 30; const i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); });
    tex.fabN = ctex(nrm(fab, 1.4), { srgb: false, rep: [6, 6] });
    mats.pad = material({ color: 0x14161a, roughness: 0.92, metalness: 0, normalMap: tex.fabN, normalScale: new T.Vector2(0.8, 0.8) });
    mats.padTag = material({ color: 0xd8dde3, roughness: 0.6 });
    mats.helmetTrim = material({ color: 0x111316, roughness: 0.35, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    mats.tearA = material({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.55 }); mats.tearB = material({ color: 0xdfe8f0, roughness: 0.1, transparent: true, opacity: 0.4 });
    mats.tether = material({ color: 0xc8202a, roughness: 0.7 });
    const flake = cnv(256, 256, (g, w, h) => { const im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = 128 + (rnd() - 0.5) * 120; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); });
    tex.flakeN = ctex(nrm(flake, 0.6), { srgb: false, rep: [10, 5] });
    mats.helmet.normalMap = tex.flakeN; mats.helmet.normalScale = new T.Vector2(0.12, 0.12); mats.helmet.roughness = 0.32; mats.helmet.metalness = 0.35; mats.helmet.clearcoat = 1; mats.helmet.clearcoatRoughness = 0.025;
    mats.visorU = { tint: { value: new T.Vector3(0.0, 0.33, 0.67) }, phase: { value: 0.1 }, amt: { value: 0.85 } };
    mats.visor.onBeforeCompile = sh => { Object.assign(sh.uniforms, mats.visorU); sh.fragmentShader = 'uniform vec3 tint; uniform float phase; uniform float amt;\n' + sh.fragmentShader.replace('#include <tonemapping_fragment>', `
      { float nv = clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0); vec3 film = 0.5 + 0.5 * cos(6.2831 * (tint + 1.3 * (1.0 - nv) + phase));
        gl_FragColor.rgb *= mix(vec3(1.0), film * 1.7, amt); }
      #include <tonemapping_fragment>`); };
    mats.suit = material({ color: 0x1a1d24, roughness: 0.9, metalness: 0, normalMap: tex.fabN, normalScale: new T.Vector2(0.6, 0.6), sheen: new T.Color(0x333844) });
    mats.suitDark = material({ color: 0x0d0e11, roughness: 0.95, metalness: 0, normalMap: tex.fabN });
    mats.glove = material({ color: 0x111316, roughness: 0.75, metalness: 0, normalMap: tex.foamN, normalScale: new T.Vector2(0.3, 0.3) });
    mats.suitPatch = material({ map: tex.spA, transparent: true, roughness: 0.8 });
    mats.belt = material({ color: 0x5a0e14, roughness: 0.92, metalness: 0, side: T.DoubleSide });
    mats.engLabel = material({ map: wordmark('ENGINE', '#c9ced6', null, 512, 64), transparent: true, roughness: 0.5 });
    mats.hvLabel = material({ map: wordmark('HIGH VOLTAGE', '#111', '#ff7a1a', 256, 128, '700 34px "IBM Plex Sans", Arial, sans-serif') });
    mats.apexLabel = material({ map: wordmark('APEX', '#fff', null, 256, 80), transparent: true });
    mats.discE = material({ color: 0xffffff, map: tex.discEdge, roughness: 0.6, metalness: 0.4, emissive: 0x000000 });
    mats.discF = material({ color: 0xffffff, map: tex.discFace, roughness: 0.55, metalness: 0.45, emissive: 0x000000 });
  }

  /* ---------------- geometry helpers ---------------- */
  function mk(geo, m, zone, noReg) { const me = new T.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; me.userData.zone = zone || null; me.userData.orig = m; if (!noReg) meshes.push(me); return me; }
  function crv(a, t, k) { const n = a.length, i = Math.min(n - 2, Math.floor(t)), f = t - i, p0 = a[Math.max(0, i - 1)][k], p1 = a[i][k], p2 = a[i + 1][k], p3 = a[Math.min(n - 1, i + 2)][k];
    return 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f); }
  /* Superellipse loft. Section: {x,y,z,w,t,b,n,nb,oh}. open: centre angle of the opening (oh = half-width per section). */
  function loft(secs, o) {
    o = o || {}; const S = secs.map(s => Object.assign({ z: 0, n: 2.5, nb: s.n || 2.5, oh: 0.6 }, s)), rings = o.rings || 56, M = o.m || 48;
    const pos = [], uv = [], idx = [], edgeA = [], edgeB = [], ringPts = [];
    for (let r = 0; r <= rings; r++) {
      const t = r / rings * (S.length - 1), s = {}; for (const k of ['x', 'y', 'z', 'w', 't', 'b', 'n', 'nb', 'oh']) s[k] = crv(S, t, k);
      let th0 = -Math.PI / 2, th1 = 1.5 * Math.PI; if (o.open != null) { th0 = o.open + s.oh; th1 = o.open + 2 * Math.PI - s.oh; }
      const per = Math.PI * (s.w + (s.t + s.b) / 2), ring = [];
      for (let k = 0; k <= M; k++) {
        const th = th0 + (th1 - th0) * k / M, c = Math.cos(th), sn = Math.sin(th), n = sn >= 0 ? s.n : s.nb;
        const z = s.z + s.w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = s.y + (sn >= 0 ? s.t : s.b) * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n);
        pos.push(X(s.x), y, z); ring.push(V(X(s.x), y, z));
        if (o.uvm) uv.push(s.x * 1, (th - th0) / (2 * Math.PI) * per * 1); else uv.push(U(s.x), (th + Math.PI / 2) / (2 * Math.PI));
      }
      ringPts.push({ c: V(X(s.x), s.y, s.z), pts: ring }); edgeA.push(ring[0]); edgeB.push(ring[M]);
    }
    for (let r = 0; r < rings; r++) for (let k = 0; k < M; k++) { const a = r * (M + 1) + k, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (o.open == null) { const nr = g.attributes.normal; for (let r = 0; r <= rings; r++) { const a = r * (M + 1), b = a + M; const nx = nr.getX(a) + nr.getX(b), ny = nr.getY(a) + nr.getY(b), nz = nr.getZ(a) + nr.getZ(b), l = Math.hypot(nx, ny, nz) || 1; nr.setXYZ(a, nx / l, ny / l, nz / l); nr.setXYZ(b, nx / l, ny / l, nz / l); } }
    const cap = (rp, nb) => { const dir = rp.c.clone().sub(nb.c); if (dir.lengthSq() < 1e-12) dir.set(1, 0, 0); dir.normalize(); const p = [rp.c.x, rp.c.y, rp.c.z], ix = [], u = [0.5, 0.5]; rp.pts.forEach(q => { p.push(q.x, q.y, q.z); u.push(0.5, 0.5); }); for (let k = 1; k < rp.pts.length; k++) ix.push(0, k, k + 1, 0, k + 1, k);
      const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); cg.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); cg.setIndex(ix); const nn = []; for (let k = 0; k <= rp.pts.length; k++) nn.push(dir.x, dir.y, dir.z); cg.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); return cg; }; /* both windings share one outward normal; summed normals cancelled to zero before */
    return { geo: g, capS: cap(ringPts[0], ringPts[1]), capE: cap(ringPts[ringPts.length - 1], ringPts[ringPts.length - 2]), edgeA, edgeB, rings: ringPts };
  }
  function airfoil(np, th, cam) { const up = [], lo = []; for (let i = 0; i <= np; i++) { const b = i / np * Math.PI, s = (1 - Math.cos(b)) / 2, t = 5 * th * (0.2969 * Math.sqrt(s) - 0.126 * s - 0.3516 * s * s + 0.2843 * s ** 3 - 0.1036 * s ** 4), yc = -cam * 4 * s * (1 - s); up.push([s, yc + t]); lo.push([s, yc - t]); } return up.slice().reverse().concat(lo.slice(1)); }
  /* Wing element lofted across span stations {z,x,y,c,a,th,cam}; a = incidence in degrees, trailing edge up. */
  function wing(st) {
    const np = 14, Lp = 2 * np + 1, pos = [], uv = [], idx = [];
    st.forEach(s => { const P = airfoil(np, s.th || 0.11, s.cam || 0.06), a = s.a * Math.PI / 180, al = [-Math.cos(a), Math.sin(a)], up = [Math.sin(a), Math.cos(a)], X0 = X(s.x);
      P.forEach((q, k) => { pos.push(X0 + q[0] * s.c * al[0] + q[1] * s.c * up[0], s.y + q[0] * s.c * al[1] + q[1] * s.c * up[1], s.z); uv.push(s.z, k / (Lp - 1) * s.c * 2.1); }); });
    for (let j = 0; j < st.length - 1; j++) for (let k = 0; k < Lp - 1; k++) { const a = j * Lp + k, b = a + Lp; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    for (const j of [0, st.length - 1]) { const base = j * Lp; for (let k = 1; k < Lp - 2; k++) idx.push(base, base + k, base + k + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function plate(pts, depth, z, bevel) { const s = new T.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelThickness: bevel || 0, bevelSize: bevel || 0, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, z - depth / 2); return g; }
  function splinePlate(ctrl, depth, z, bevel) { const c = new T.SplineCurve(ctrl.map(p => new T.Vector2(p[0], p[1]))); return plate(c.getPoints(80).map(p => [p.x, p.y]), depth, z, bevel); }
  function tube(pts, r, segs, rad, closed) { return new T.TubeGeometry(new T.CatmullRomCurve3(pts, !!closed, 'catmullrom', 0.5), segs || 48, r, rad || 10, !!closed); }
  function strut(a, b, cw, ct, m, zone) {
    const d = new T.Vector3().subVectors(b, a), len = d.length(), g = new T.CylinderGeometry(1, 1, len, 14, 1); g.scale(cw, 1, ct);
    const me = mk(g, m, zone); me.position.copy(a).addScaledVector(d, 0.5);
    const yA = d.clone().normalize(); let xA = V(1, 0, 0).addScaledVector(yA, -yA.x); if (xA.lengthSq() < 1e-4) xA = V(0, 1, 0).addScaledVector(yA, -yA.y); xA.normalize(); const zA = new T.Vector3().crossVectors(xA, yA);
    me.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xA, yA, zA)); return me;
  }
  function rod(a, b, r, m, seg) { const d = new T.Vector3().subVectors(b, a), len = d.length(), me = mk(new T.CylinderGeometry(r, r, len, seg || 10), m); me.position.copy(a).addScaledVector(d, 0.5); me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return me; }
  function rbox(w, h, d, r) { return HAS.rbox ? new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)) : new T.BoxGeometry(w, h, d); }
  function sheet(fn, nu, nv) { const pos = [], uv = [], idx = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(p.x, p.z); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  function part(id, name, sys, key, obj, ex, parent, opts) {
    opts = opts || {}; obj.traverse(o => { o.userData.partId = id; }); (parent || sprung).add(obj);
    parts.push({ id, name, sys, key, obj, ex: V(...ex), base: { p: obj.position.clone(), r: obj.rotation.clone() }, sub: !!opts.sub, parentId: opts.parentId || null, desc: opts.desc || '' }); return obj;
  }
  function decal(target, p, normal, size, texture, spin, partObj, up) {
    if (!HAS.decal || !target) return;
    const o = new T.Object3D(); o.position.copy(p); if (up) o.up.copy(up); o.lookAt(p.clone().add(normal)); if (spin) o.rotateZ(spin);
    const m = material({ map: texture, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03, color: 0xffffff });
    m.userData.temp = true; const g = new T.DecalGeometry(target, p, o.rotation, V(...size)), me = new T.Mesh(g, m); me.renderOrder = 2; me.userData.partId = partObj.userData.partId; me.userData.decalOf = target; partObj.add(me); decals.push({ me, part: partObj }); return me;
  }

  /* ---------------- renderer ---------------- */
  function init(cv) {
    canvas = cv;
    try { R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    const coarse = matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 700;
    quality = coarse ? 'fast' : 'cinematic';
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 0.7;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.localClippingEnabled = true; R.physicallyCorrectLights = false;
    scene = new T.Scene();
    scene.background = ctex(cnv(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05070a'); gr.addColorStop(0.55, '#10151c'); gr.addColorStop(1, '#0a0d12'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
    scene.fog = new T.Fog(0x0b0e13, 9, 30);
    camera = new T.PerspectiveCamera(32, 1, 0.05, 60);
    pmrem = new T.PMREMGenerator(R);
    const es = HAS.room ? new T.RoomEnvironment() : new T.Scene();
    const strip = new T.MeshBasicMaterial({ color: new T.Color(4, 4, 4.3) });
    for (let i = -2; i <= 2; i++) { const s = new T.Mesh(new T.PlaneGeometry(0.35, 8), strip); s.position.set(i * 1.6, 9, 0); s.rotation.x = Math.PI / 2; es.add(s); }
    const box = new T.Mesh(new T.PlaneGeometry(5, 2.5), new T.MeshBasicMaterial({ color: new T.Color(3, 3.2, 3.4) })); box.position.set(0, 4, 9); box.lookAt(0, 0, 0); es.add(box);
    const cy = new T.Mesh(new T.PlaneGeometry(8, 0.6), new T.MeshBasicMaterial({ color: new T.Color(0.2, 1.4, 1.6) })); cy.position.set(-9, 2, 0); cy.lookAt(0, 2, 0); es.add(cy);
    envTex.bay = pmrem.fromScene(es, 0.035).texture; scene.environment = envTex.bay; setTimeout(() => { if (envName === 'bay' && !envWanted) loadHDRI('workshop'); }, 30);
    scene.add(new T.HemisphereLight(0x9fb6d0, 0x0a0d12, 0.25));
    const key = new T.DirectionalLight(0xfff6ec, 2.4); key.position.set(3.5, 9, 4.5); key.castShadow = true;
    key.shadow.mapSize.set(coarse ? 2048 : 4096, coarse ? 2048 : 4096); Object.assign(key.shadow.camera, { left: -3.8, right: 3.8, top: 3.8, bottom: -3.8, near: 2, far: 20 }); key.shadow.bias = -0.00015; key.shadow.normalBias = 0.015; scene.add(key);
    const rim = new T.DirectionalLight(0x6fe3ef, 0.45); rim.position.set(-6, 3, -5); scene.add(rim);
    initMats();
    floorMesh = new T.Mesh(new T.CircleGeometry(42, 128), material({ color: 0xffffff, map: tex.conc, roughnessMap: tex.concR, roughness: 0.95, metalness: 0.0, clearcoat: 0.12, clearcoatRoughness: 0.3, envMapIntensity: 0.35 }));
    floorMesh.material.userData.noClip = true;
    refRT = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType }); const fu = { tRef: { value: refRT.texture }, uRes: { value: new T.Vector2(1, 1) }, uRefl: { value: 0.0 } }; floorMesh.userData.fu = fu;
    floorMesh.material.onBeforeCompile = sh => { Object.assign(sh.uniforms, fu);
      sh.fragmentShader = 'uniform sampler2D tRef; uniform vec2 uRes; uniform float uRefl;\n' + sh.fragmentShader.replace('#include <tonemapping_fragment>', `
        { vec2 suv = gl_FragCoord.xy / uRes; vec2 px = (1.5 + 10.0 * roughnessFactor) / uRes; vec3 rc = texture2D(tRef, suv).rgb * 0.4;
          rc += (texture2D(tRef, suv + vec2(px.x, 0.0)).rgb + texture2D(tRef, suv - vec2(px.x, 0.0)).rgb + texture2D(tRef, suv + vec2(0.0, px.y)).rgb + texture2D(tRef, suv - vec2(0.0, px.y)).rgb) * 0.15;
          float fr = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0); gl_FragColor.rgb += rc * uRefl * (0.18 + 0.6 * fr) * (1.0 - 0.55 * roughnessFactor); }
        #include <tonemapping_fragment>`); }; floorMesh.rotation.x = -Math.PI / 2; floorMesh.receiveShadow = true; scene.add(floorMesh);
    grid = new T.GridHelper(16, 32, 0x1e5560, 0x18222c); grid.position.y = 0.0015; grid.material.transparent = true; grid.material.opacity = 0.22; scene.add(grid);
    ring = new T.Mesh(new T.RingGeometry(3.45, 3.5, 128), new T.MeshBasicMaterial({ color: 0x45d6e6, transparent: true, opacity: 0.3 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.003; scene.add(ring);
    clip = new T.Plane(V(-1, 0, 0), 0);
    initContactShadow(); buildFlow(); bindControls(); initComposer(); resize();
    new ResizeObserver(resize).observe(canvas.parentElement);
    requestAnimationFrame(loop);
    return true;
  }
  function initComposer() {
    if (!HAS.comp) return;
    try {
      const rt = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
      composer = new T.EffectComposer(R, rt);
      ssao = new T.SSAOPass(scene, camera, 2, 2);
      ssao.beautyRenderTarget.dispose();
      ssao.beautyRenderTarget = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
      ssao.ssaoMaterial.uniforms.tDiffuse.value = ssao.beautyRenderTarget.texture;
      ssao.kernelRadius = 0.16; ssao.minDistance = 0.00002; ssao.maxDistance = 0.006;
      { const ro = ssao.renderOverride.bind(ssao); ssao.renderOverride = (r, m, rt, cc, ca) => { const bg = scene.background; scene.background = null; ro(r, m, rt, cc, ca); scene.background = bg; }; } /* r128 draws a textured background as a plane at the origin under override materials */
      composer.addPass(ssao);
      if (T.BokehPass) { bokeh = new T.BokehPass(scene, camera, { focus: 8, aperture: 0.00009, maxblur: 0.007, width: 2, height: 2 }); bokeh.enabled = false; const br = bokeh.render.bind(bokeh); bokeh.render = (...q) => { const bg = scene.background; scene.background = null; br(...q); scene.background = bg; }; composer.addPass(bokeh); }
      if (HAS.bloom) composer.addPass(new T.UnrealBloomPass(new T.Vector2(256, 256), 0.22, 0.45, 1.05));
      composer.addPass(finalPass = new T.ShaderPass({ uniforms: { tDiffuse: { value: null }, exposure: { value: 0.66 }, time: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
        fragmentShader: `uniform sampler2D tDiffuse; uniform float exposure; uniform float time; varying vec2 vUv;
          vec3 RRTAndODTFit(vec3 v){ vec3 a=v*(v+0.0245786)-0.000090537; vec3 b=v*(0.983729*v+0.4329510)+0.238081; return a/b; }
          vec3 aces(vec3 c){ const mat3 I=mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777); const mat3 O=mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602); c=I*c; c=RRTAndODTFit(c); c=O*c; return clamp(c,0.0,1.0); }
          vec3 toSRGB(vec3 c){ return mix(pow(c,vec3(0.41666))*1.055-0.055, c*12.92, vec3(lessThanEqual(c,vec3(0.0031308)))); }
          float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
          void main(){ vec2 d=(vUv-0.5)*0.0018; vec3 c=vec3(texture2D(tDiffuse,vUv+d).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv-d).b)*exposure/0.6; c=aces(c); float lu=dot(c,vec3(0.299,0.587,0.114)); c+= (hash(vUv*vec2(1733.0,977.0)+fract(time))-0.5)*0.012*(0.25+0.75*lu); float v=smoothstep(1.15,0.35,length(vUv-0.5)*1.25); c*=mix(0.82,1.0,v); gl_FragColor=vec4(toSRGB(c),1.0); }` }));
      if (HAS.smaa) composer.addPass(new T.SMAAPass(2, 2));
    } catch (e) { console.warn('post-processing unavailable', e); composer = null; }
  }
  function resize() {
    const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight; if (!w || !h) return;
    R.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (composer) { composer.setPixelRatio(R.getPixelRatio()); composer.setSize(w, h); }
    const pr = R.getPixelRatio(); if (refRT) { refRT.setSize(Math.round(w * pr), Math.round(h * pr)); floorMesh.userData.fu.uRes.value.set(Math.round(w * pr), Math.round(h * pr)); }
    dirty = true;
  }
  function renderReflection() {
    const fu = floorMesh.userData.fu; if (!root || quality !== 'cinematic' || !refOn) { fu.uRefl.value = 0; return; }
    const hide = [floorMesh, grid, ring, csPlane, flow, ...arrows], vis = hide.map(o => o.visible); hide.forEach(o => o.visible = false);
    const py = root.position.y, bg = scene.background; root.scale.y = -1; root.position.y = -py; scene.background = null;
    const cc = R.getClearColor(new T.Color()), ca = R.getClearAlpha(); R.setClearColor(0x000000, 1); R.setRenderTarget(refRT); R.clear(); R.render(scene, camera);
    root.scale.y = 1; root.position.y = py; scene.background = bg; hide.forEach((o, i) => o.visible = vis[i]); R.setClearColor(cc, ca); R.setRenderTarget(null); fu.uRefl.value = 1.0;
  }
  function render() {
    renderReflection(); if (finalPass) finalPass.uniforms.time.value = performance.now() / 1000;
    if (bokeh) { bokeh.enabled = photo; bokeh.uniforms.focus.value = camera.position.distanceTo(cam.tgt); }
    const post = composer && quality === 'cinematic' && !xray && !sectionOn;
    if (post) { R.toneMapping = T.NoToneMapping; composer.render(); }
    else { R.toneMapping = T.ACESFilmicToneMapping; R.setRenderTarget(null); R.render(scene, camera); }
  }

  /* contact shadow: render car heights from below, blur, project onto the floor */
  function initContactShadow() {
    csRT = new T.WebGLRenderTarget(512, 256); csRT2 = new T.WebGLRenderTarget(512, 256);
    csCam = new T.OrthographicCamera(-3.6, 3.6, 1.8, -1.8, 0, 1.4); csCam.rotation.x = Math.PI / 2;
    csMat = new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
      vertexShader: 'varying float vY; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vY=w.y; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: 'varying float vY; void main(){ float a=clamp(1.0-vY/0.6,0.0,1.0); gl_FragColor=vec4(a*a,0.0,0.0,a*a); }' });
    blurMat = new T.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new T.Vector2() } }, depthTest: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
      fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 vUv; void main(){ float s=0.0; float wt[5]; wt[0]=0.227; wt[1]=0.194; wt[2]=0.121; wt[3]=0.054; wt[4]=0.016; s+=texture2D(t,vUv).r*wt[0]; for(int i=1;i<5;i++){ s+=texture2D(t,vUv+d*float(i)).r*wt[i]; s+=texture2D(t,vUv-d*float(i)).r*wt[i]; } gl_FragColor=vec4(s,0.0,0.0,1.0); }' });
    fsScene = new T.Scene(); fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); fsQuad = new T.Mesh(new T.PlaneGeometry(2, 2), blurMat); fsScene.add(fsQuad);
    csPlane = new T.Mesh(new T.PlaneGeometry(7.2, 3.6), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: csRT.texture }, op: { value: 0.92 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform sampler2D t; uniform float op; varying vec2 vUv; void main(){ float a=texture2D(t,vUv).r; gl_FragColor=vec4(0.0,0.0,0.0,min(1.0,a*1.15)*op); }' }));
    csPlane.rotation.x = Math.PI / 2; csPlane.position.y = 0.0025; csPlane.renderOrder = 1; scene.add(csPlane);
  }
  function updateContactShadow() {
    if (!root) return; csDirty = false;
    const hide = [floorMesh, grid, ring, flow, csPlane, ...arrows], vis = hide.map(o => o.visible); hide.forEach(o => o.visible = false);
    const bg = scene.background, fog = scene.fog; scene.background = null; scene.fog = null; scene.overrideMaterial = csMat;
    const cc = R.getClearColor(new T.Color()), ca = R.getClearAlpha(); R.setClearColor(0x000000, 0);
    R.setRenderTarget(csRT); R.clear(); R.render(scene, csCam);
    scene.overrideMaterial = null; scene.background = bg; scene.fog = fog; hide.forEach((o, i) => o.visible = vis[i]);
    for (const [k, s] of [[1, 1.2], [1, 2.4]]) { blurMat.uniforms.t.value = csRT.texture; blurMat.uniforms.d.value.set(s / 512, 0); R.setRenderTarget(csRT2); R.render(fsScene, fsCam); blurMat.uniforms.t.value = csRT2.texture; blurMat.uniforms.d.value.set(0, s / 256); R.setRenderTarget(csRT); R.render(fsScene, fsCam); }
    R.setRenderTarget(null); R.setClearColor(cc, ca);
  }

  /* ---------------- livery painting ---------------- */
  function paintBody(lv) {
    const c = tex.livery.image, g = c.getContext('2d'), W = c.width, H = c.height, Y = v => (1 - v) * H, X2 = u => u * W;
    const pat = g.createPattern(cnv(8, 8, (q) => { q.fillStyle = '#1c1e22'; q.fillRect(0, 0, 8, 8); q.fillStyle = '#292c31'; q.fillRect(0, 0, 4, 4); q.fillRect(4, 4, 4, 4); }), 'repeat');
    const carbonFill = (y0, y1) => { g.fillStyle = pat; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); };
    const band = (fn0, fn1, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 64; i++) { const u = i / 64; g.lineTo(X2(u), Y(fn0(u))); } for (let i = 64; i >= 0; i--) { const u = i / 64; g.lineTo(X2(u), Y(fn1(u))); } g.closePath(); g.fill(); };
    const pin = (fn, col, wv) => { band(u => fn(u) - wv / 2, u => fn(u) + wv / 2, col); band(u => 1 - fn(u) - wv / 2, u => 1 - fn(u) + wv / 2, col); };
    const sch = lv.scheme;
    g.fillStyle = sch === 'reverse' ? lv.secondary : lv.primary; g.fillRect(0, 0, W, H);
    if (sch === 'carbon') carbonFill(0, H);
    const split = u => 0.27 + 0.06 * Math.sin(u * Math.PI * 1.1 - 0.4);
    if (sch === 'split') { band(() => 0.1, split, lv.secondary); band(u => 1 - split(u), () => 0.9, lv.secondary); pin(split, lv.accent, 0.012); }
    if (sch === 'solid' || sch === 'carbon') pin(() => 0.24, lv.accent, 0.008);
    if (sch === 'reverse' || sch === 'carbon') { const sw = u => 0.035 + 0.05 * u; band(u => 0.5 - sw(u), u => 0.5 + sw(u), sch === 'carbon' ? lv.accent : lv.primary); if (sch === 'reverse') { band(u => 0.5 - sw(u) - 0.01, u => 0.5 - sw(u), lv.accent); band(u => 0.5 + sw(u), u => 0.5 + sw(u) + 0.01, lv.accent); } }
    if (sch === 'tipped') { g.fillStyle = lv.accent; g.beginPath(); g.moveTo(0, 0); g.lineTo(X2(0.14), 0); g.lineTo(X2(0.09), Y(0.75)); g.lineTo(X2(0.14), Y(0.5)); g.lineTo(X2(0.09), Y(0.25)); g.lineTo(X2(0.14), H); g.lineTo(0, H); g.fill(); g.fillRect(X2(0.93), 0, W, H); pin(() => 0.2, lv.secondary, 0.01); }
    if (sch === 'fade') { const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0.15, lv.primary); gr.addColorStop(0.75, lv.secondary); g.fillStyle = gr; g.fillRect(0, 0, W, H); pin(() => 0.26, lv.accent, 0.01); }
    if (sch === 'sash') { g.fillStyle = lv.accent; for (const sg of [1, -1]) { g.beginPath(); g.moveTo(X2(0.3), Y(0.5)); g.lineTo(X2(0.4), Y(0.5)); g.lineTo(X2(0.56), Y(0.5 - sg * 0.5)); g.lineTo(X2(0.46), Y(0.5 - sg * 0.5)); g.fill(); }
      g.fillStyle = lv.secondary; for (const sg of [1, -1]) { g.beginPath(); g.moveTo(X2(0.41), Y(0.5)); g.lineTo(X2(0.44), Y(0.5)); g.lineTo(X2(0.6), Y(0.5 - sg * 0.5)); g.lineTo(X2(0.57), Y(0.5 - sg * 0.5)); g.fill(); } }
    if (sch === 'stripes') { band(() => 0.47, () => 0.49, lv.accent); band(() => 0.51, () => 0.53, lv.accent); band(() => 0.44, () => 0.455, lv.secondary); band(() => 0.545, () => 0.56, lv.secondary); }
    carbonFill(Y(0.1), H); carbonFill(0, Y(0.9));
    /* panel seams and fasteners */
    g.strokeStyle = 'rgba(0,0,0,.32)'; g.lineWidth = 2; g.fillStyle = 'rgba(0,0,0,.4)';
    for (const xm of [0.0, 0.2 * L, 0.58 * L, 0.8 * L]) { const u = X2(U(xm)); g.beginPath(); g.moveTo(u, Y(0.88)); g.lineTo(u, Y(0.12)); g.stroke(); for (let v = 0.16; v < 0.86; v += 0.06) { g.beginPath(); g.arc(u + 5, Y(v), 1.6, 0, 7); g.fill(); } }
    g.strokeRect(X2(U(0.05 * L)), Y(0.56), X2(U(0.15 * L)) - X2(U(0.05 * L)), Y(0.44) - Y(0.56));
    tex.livery.needsUpdate = true;
    paintHelmet(lv);
  }

  function paintHelmet(lv) {
    const c = tex.helmet.image, g = c.getContext('2d'), W = 1024, H = 512, design = lv.helmet || 'arrow';
    /* u: 0 back, 0.25 right, 0.5 front, 0.75 left. v: 0 top. Elevation e maps to y = (0.5 - e/PI) * H */
    const Y = e => (0.5 - e / Math.PI) * H, side = (fn) => { for (const m of [1, -1]) { g.save(); g.translate(W / 2, 0); g.scale(m, 1); fn(); g.restore(); } };
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, lv.primary); gr.addColorStop(0.62, lv.primary); gr.addColorStop(1, shade(lv.primary, -0.35)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.lineJoin = 'round';
    if (design === 'arrow') side(() => {
      g.fillStyle = lv.secondary; g.beginPath(); g.moveTo(0, Y(0.45)); g.bezierCurveTo(120, Y(0.62), 300, Y(0.52), 512, Y(0.18)); g.lineTo(512, Y(-0.35)); g.bezierCurveTo(330, Y(0.02), 160, Y(0.1), 0, Y(0.05)); g.closePath(); g.fill();
      g.strokeStyle = lv.accent; g.lineWidth = 7; g.beginPath(); g.moveTo(0, Y(0.5)); g.bezierCurveTo(130, Y(0.68), 310, Y(0.58), 512, Y(0.24)); g.stroke();
      g.lineWidth = 3; g.beginPath(); g.moveTo(0, Y(0.0)); g.bezierCurveTo(170, Y(0.04), 340, Y(-0.06), 512, Y(-0.42)); g.stroke();
    });
    if (design === 'halves') side(() => { g.fillStyle = lv.secondary; g.fillRect(0, Y(0.05), 512, H); g.fillStyle = lv.accent; g.fillRect(0, Y(0.09), 512, 9); for (let i = 0; i < 9; i++) { g.fillRect(40 + i * 46, Y(0.9) + i * 3, 22, 26); } });
    if (design === 'stars') { side(() => { g.fillStyle = lv.secondary; g.fillRect(0, Y(-0.05), 512, H); g.fillStyle = lv.accent; for (let i = 0; i < 7; i++) { const x = 60 + i * 64, y = Y(0.75) + (i % 2) * 34; star(g, x, y, 15 - i * 0.8, 6); } g.fillRect(0, Y(-0.01), 512, 6); }); }
    if (design === 'flow') side(() => { for (let k = 0; k < 5; k++) { g.strokeStyle = k % 2 ? lv.accent : lv.secondary; g.lineWidth = 16 - k * 2; g.beginPath(); g.moveTo(0, Y(0.95 - k * 0.22)); g.bezierCurveTo(160, Y(0.7 - k * 0.2), 340, Y(0.9 - k * 0.25), 512, Y(0.35 - k * 0.2)); g.stroke(); } });
    /* sun strip above the visor, team name in it */
    g.fillStyle = '#0c0e12'; g.beginPath(); g.moveTo(W / 2 - 205, Y(0.235)); g.lineTo(W / 2 + 205, Y(0.235)); g.lineTo(W / 2 + 190, Y(0.33)); g.lineTo(W / 2 - 190, Y(0.33)); g.closePath(); g.fill();
    g.fillStyle = '#f2f4f7'; g.font = '700 22px "Saira Semi Condensed", Arial Narrow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(lv.team || '').toUpperCase().slice(0, 18), W / 2, Y(0.283));
    /* chin-bar sponsor, side sponsors, numbers, maker mark and safety label */
    g.fillStyle = lv.numColor || '#fff'; g.font = '700 30px "Saira Semi Condensed", Arial Narrow, sans-serif'; g.fillText(String(lv.sp1 || '').toUpperCase().slice(0, 12), W / 2, Y(-0.33));
    g.font = '700 20px "Saira Semi Condensed", Arial Narrow, sans-serif'; for (const m of [1, -1]) { g.fillText(String(lv.sp2 || '').toUpperCase().slice(0, 12), W / 2 + m * 205, Y(-0.12)); g.fillText(String(lv.sp3 || '').toUpperCase().slice(0, 12), W / 2 + m * 330, Y(-0.3)); }
    g.font = '800 46px "Saira Semi Condensed", Arial Narrow, sans-serif'; g.fillText(lv.number, 60, Y(0.62)); g.fillText(lv.number, W - 60, Y(0.62));
    g.font = '700 26px "Saira Semi Condensed", Arial Narrow, sans-serif'; g.fillText(lv.number, W / 2, Y(0.85));
    g.globalAlpha = 0.7; g.font = '600 13px Arial, sans-serif'; g.fillText('APEX SHELL · FIA 8860-STYLE TEST LABEL', 0 + 160, Y(-0.55)); g.fillText('APEX SHELL', W - 160, Y(-0.55)); g.globalAlpha = 1;
    /* paint edges: thin dark pinline at the bottom rim */
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, Y(-0.9), W, H);
    tex.helmet.needsUpdate = true;
    const vt = { iridium: [[0.0, 0.33, 0.67], 0.1, 0.85], gold: [[0.0, 0.1, 0.25], 0.55, 0.8], smoke: [[0, 0, 0], 0, 0], violet: [[0.1, 0.4, 0.7], 0.75, 0.85] }[lv.visor || 'iridium'] || [[0, 0.33, 0.67], 0.1, 0.85];
    if (mats.visorU) { mats.visorU.tint.value.set(...vt[0]); mats.visorU.phase.value = vt[1]; mats.visorU.amt.value = vt[2]; }
  }
  function shade(hex, k) { const c = new T.Color(hex); return '#' + c.offsetHSL(0, 0, k * 0.5).getHexString(); }
  function star(g, x, y, r, n) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }

  /* ---------------- car construction ---------------- */
  function clearCar() {
    if (root) { scene.remove(root); root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    for (const d of decals) { if (d.me.material.userData.temp) d.me.material.dispose(); } decals.length = 0; for (let i = allMats.length - 1; i >= 0; i--) if (allMats[i].userData.temp) allMats.splice(i, 1);
    for (const t of lifeTex) t.dispose(); lifeTex.length = 0;
    parts.length = 0; meshes.length = 0; pistons = []; wheelsSpin = []; fanRot = null; sel = null;
  }
  function G() { return new T.Group(); }
  function sec(x, y, w, t, b, n, extra) { return Object.assign({ x, y, w, t, b, n: n || 2.6 }, extra || {}); }
  function ribbon(pts, w, hint, m) {
    const c = new T.CatmullRomCurve3(pts), n = 40, pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPoint(t), tg = c.getTangent(t), sd = new T.Vector3().crossVectors(tg, hint).normalize().multiplyScalar(w / 2);
      pos.push(p.x + sd.x, p.y + sd.y, p.z + sd.z, p.x - sd.x, p.y - sd.y, p.z - sd.z); uv.push(t, 0, t, 1); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return mk(g, m);
  }
  function spring(a, b, r, turns, wire, m) {
    const d = new T.Vector3().subVectors(b, a), len = d.length(), cv = new T.Curve();
    cv.getPoint = (t, o) => (o || new T.Vector3()).set(r * Math.cos(t * turns * Math.PI * 2), t * len, r * Math.sin(t * turns * Math.PI * 2));
    const me = mk(new T.TubeGeometry(cv, turns * 24, wire, 6, false), m); me.position.copy(a); me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return me;
  }
  function damper(a, b, g) { const mid = a.clone().lerp(b, 0.55); g.add(rod(a, mid, 0.022, mats.alu, 16)); g.add(rod(mid, b, 0.009, mats.steel)); g.add(spring(a.clone().lerp(b, 0.15), a.clone().lerp(b, 0.85), 0.032, 7, 0.0045, mats.blue));
    for (const p of [a, b]) { const e = mk(new T.TorusGeometry(0.012, 0.005, 6, 12), mats.steel); e.position.copy(p); g.add(e); } }
  function bolts(pts, normals, r, g, m) {
    const im = new T.InstancedMesh(new T.CylinderGeometry(r, r, r * 0.9, 6), m || mats.ti, pts.length), m4 = new T.Matrix4(), q = new T.Quaternion();
    pts.forEach((p, i) => { q.setFromUnitVectors(V(0, 1, 0), (normals[i] || normals[0]).clone().normalize()); m4.compose(p, q, V(1, 1, 1)); im.setMatrixAt(i, m4); });
    im.userData.orig = m || mats.ti; im.castShadow = false; meshes.push(im); g.add(im); return im;
  }
  function buildCar(d, AF, lv) {
    clearCar(); def = d; AFref = AF; liv = lv;
    const b = d.build, ch = AF.CHASSIS[b.chassis], pu = AF.puEff(d), ty = AF.TIRES[b.tires], gm = AF.geom(d);
    MD = AF.mods(d); ST = AF.style(d); L = gm.L; Tw = gm.T; Rw = ty.r; modern = AF.isModernBody(d); haloOn = AF.hasHalo(d) && ST.head !== 'none';
    root = G(); scene.add(root); sprung = G(); root.add(sprung);
    const bodyParts = buildBody(b, ch, pu);
    buildCockpit(b, ch); buildPowerUnit(b, pu); buildInboard(b); buildFloor(b); buildWings(d); buildCorners(b, ty); buildExperimental(b, ty);
    root.updateMatrixWorld(true); buildDecals(bodyParts);
    applyLivery(lv); applySetup(d); for (const p of parts) setHidden(p.id, !!p.hidden); applyEnvProfile(envName); csDirty = true; hfDirty = true; dirty = true;
  }

  /* ---------- bodywork ---------- */
  function buildBody(b, ch, pu) {
    const out = {}, cockF = modern ? 0.20 * L : 0.18 * L, cockR = modern ? 0.44 * L : 0.48 * L;
    const noseS = modern ? [sec(-1.07, 0.198, 0.04, 0.026, 0.026, 2.2), sec(-1.02, 0.205, 0.068, 0.046, 0.042, 2.3), sec(-0.82, 0.235, 0.098, 0.064, 0.055, 2.4), sec(-0.52, 0.285, 0.128, 0.084, 0.074, 2.5), sec(-0.22, 0.335, 0.158, 0.104, 0.1, 2.7), sec(0.0, 0.365, 0.18, 0.118, 0.125, 2.9)]
      : [sec(-0.80, 0.27, 0.05, 0.045, 0.045, 2.2), sec(-0.62, 0.285, 0.11, 0.075, 0.075, 2.3), sec(-0.3, 0.31, 0.17, 0.10, 0.10, 2.5), sec(0.0, 0.33, 0.21, 0.12, 0.12, 2.6)];
    if (modern && ST.nose !== 'standard') noseS.forEach((q, i) => { const k = 1 - i / (noseS.length - 1);
      if (ST.nose === 'high') q.y += 0.075 * k; if (ST.nose === 'droop') q.y -= 0.04 * k; if (ST.nose === 'short') q.x = q.x * (0.78 + 0.22 * (1 - k)) ; });
    const nl = loft(noseS, { rings: 56, m: 64 }), nose = G(); const nm = mk(nl.geo, mats.body, 'body'); nose.add(nm); nose.add(mk(nl.capS, mats.P));
    if (modern) { const pit = mk(new T.CylinderGeometry(0.005, 0.005, 0.24, 8), mats.ti); pit.rotation.z = Math.PI / 2; pit.position.set(X(-1.16), 0.235, 0); nose.add(pit);
      for (const s of [1, -1]) { const cp = mk(rbox(0.09, 0.035, 0.03, 0.012), mats.black, 'tcam'); cp.position.set(X(-0.62), 0.31, s * 0.13); nose.add(cp); const ln = mk(new T.CircleGeometry(0.009, 16), mats.visor); ln.rotation.y = Math.PI / 2; ln.position.set(X(-0.62) + 0.046, 0.31, s * 0.13); nose.add(ln); } }
    part('nose', 'Nose and crash structure', 'Chassis', 'nose', nose, [1.2, 0.2, 0]); out.nose = nm;
    const last = noseS[noseS.length - 1];
    const tubF = modern ? [last, sec(0.25, 0.395, 0.205, 0.135, 0.165, 3.2), sec(0.5, 0.42, 0.235, 0.15, 0.2, 3.6), sec(cockF, 0.435, 0.27, 0.16, 0.23, 4)] : [last, sec(cockF * 0.6, 0.34, 0.235, 0.125, 0.14, 2.8), sec(cockF, 0.345, 0.25, 0.13, 0.15, 3)];
    const tl = loft(tubF, { rings: 34, m: 64 }), tub = G(); const tm = mk(tl.geo, mats.body, 'body'); tub.add(tm);
    const cs = modern ? [sec(cockF, 0.435, 0.27, 0.16, 0.23, 4, { oh: 0.3 }), sec(0.28 * L, 0.43, 0.29, 0.155, 0.24, 4.5, { oh: 0.68 }), sec(0.36 * L, 0.43, 0.30, 0.15, 0.245, 4.5, { oh: 0.74 }), sec(cockR, 0.44, 0.30, 0.16, 0.245, 4.5, { oh: 0.6 })]
      : [sec(cockF, 0.345, 0.25, 0.13, 0.15, 3, { oh: 0.35 }), sec(0.28 * L, 0.35, 0.27, 0.14, 0.17, 3.5, { oh: 0.75 }), sec(0.4 * L, 0.35, 0.28, 0.14, 0.17, 3.5, { oh: 0.8 }), sec(cockR, 0.35, 0.27, 0.14, 0.17, 3.5, { oh: 0.62 })];
    const cl = loft(cs, { rings: 40, m: 64, open: Math.PI / 2 });
    tub.add(mk(cl.geo, mats.body, 'body')); tub.add(mk(cl.geo, mats.inner));
    const rimPts = cl.edgeA.concat(cl.edgeB.slice().reverse()).filter((p, i) => i % 2 === 0);
    tub.add(mk(tube(rimPts, 0.022, 160, 10, true), mats.foam));
    const rs = modern ? [sec(cockR, 0.42, 0.29, 0.15, 0.24, 4), sec(0.6 * L, 0.4, 0.26, 0.13, 0.22, 3.6)] : [sec(cockR, 0.34, 0.26, 0.12, 0.16, 3.2), sec(0.6 * L, 0.30, 0.22, 0.1, 0.12, 3)];
    const rl = loft(rs, { rings: 14, m: 56 }); tub.add(mk(rl.geo, mats.body, 'body')); tub.add(mk(rl.capE, mats.C2));
    const ant = mk(new T.CylinderGeometry(0.003, 0.004, 0.16, 6), mats.black); ant.position.set(X(0.12 * L), 0.58, 0.06); tub.add(ant);
    part('tub', ch.name, 'Chassis', 'tub', tub, [0, 0.5, 0]); out.tub = tm;
    /* engine cover */
    const cover = G(); let cm;
    if (modern) {
      const covS = [sec(0.40 * L, 0.55, 0.22, 0.40, 0.16, 3.2, { oh: 0.62 }), sec(0.47 * L, 0.55, 0.25, 0.42, 0.17, 3.0, { oh: 0.6 }), sec(0.56 * L, 0.52, 0.25, 0.34, 0.19, 2.8, { oh: 0.6 }), sec(0.68 * L, 0.47, 0.22, 0.24, 0.18, 2.6, { oh: 0.6 }), sec(0.82 * L, 0.42, 0.17, 0.14, 0.15, 2.4, { oh: 0.65 }), sec(0.95 * L, 0.385, 0.11, 0.09, 0.1, 2.2, { oh: 0.7 }), sec(L + 0.1, 0.37, 0.065, 0.055, 0.065, 2.2, { oh: 0.75 })];
      const kl = loft(covS, { rings: 80, m: 72, open: -Math.PI / 2 }); cm = mk(kl.geo, mats.body, 'body'); cover.add(cm); cover.add(mk(kl.geo, mats.inner)); cover.add(mk(kl.capS, mats.P));
      const ib = loft([sec(0.395 * L, 0.87, 0.085, 0.07, 0.07, 3.4), sec(0.43 * L, 0.875, 0.095, 0.08, 0.075, 3.4)], { rings: 6, m: 36 }); cover.add(mk(ib.geo, mats.body, 'body')); cover.add(mk(ib.capS, mats.hole));
      const finG = ST.cover !== 'fin' ? null : mk(splinePlate([[X(0.5 * L), 0.96], [X(0.62 * L), 0.99], [X(0.8 * L), 0.9], [X(L + 0.22), 0.86], [X(L + 0.24), 0.62], [X(0.82 * L), 0.55], [X(0.7 * L), 0.66]], 0.012, 0, 0.002), mats.P, 'fin'); if (finG) { cover.add(finG); out.fin = finG; }
      if (ST.cover === 'tall') { const pk = loft([sec(0.42 * L, 1.0, 0.07, 0.06, 0.06, 2.6), sec(0.47 * L, 1.12, 0.1, 0.1, 0.12, 2.8), sec(0.56 * L, 1.0, 0.09, 0.1, 0.16, 2.8), sec(0.66 * L, 0.78, 0.05, 0.04, 0.06, 2.4)], { rings: 36, m: 48 }); cover.add(mk(pk.geo, mats.body, 'body')); cover.add(mk(pk.capS, mats.hole)); }
      const gw = mk(new T.CylinderGeometry(0.06, 0.05, 0.36, 20, 1, true), mats.gold); gw.rotation.z = Math.PI / 2; gw.position.set(X(0.84 * L), 0.4, 0); cover.add(gw);
      /* quarter-turn fasteners along both lower edges */
      const fp = [], fn = []; for (const e of [kl.edgeA, kl.edgeB]) for (let i = 4; i < e.length - 4; i += 6) { const p = e[i].clone(); p.y += 0.025; p.z *= 0.985; fp.push(p); fn.push(V(0, 0.4, Math.sign(p.z))); }
      bolts(fp, fn, 0.007, cover, mats.alu);
    } else {
      const covS = [sec(0.44 * L, 0.80, 0.08, 0.07, 0.10, 2.6), sec(0.49 * L, 0.86, 0.13, 0.15, 0.22, 2.8), sec(0.57 * L, 0.76, 0.12, 0.13, 0.28, 2.8), sec(0.64 * L, 0.52, 0.07, 0.05, 0.08, 2.4)];
      const kl = loft(covS, { rings: 44, m: 56 }); cm = mk(kl.geo, mats.body, 'body'); cover.add(cm); cover.add(mk(kl.capS, mats.hole)); cover.add(mk(kl.capE, mats.P));
    }
    part('cover', modern ? 'Engine cover and airbox' : 'Periscope airbox', 'Bodywork', 'cover', cover, [0, 1.45, 0]); out.cover = cm;
    /* roll structure blade when there is no halo */
    if (modern && ST.head !== 'none' && ST.cover !== 'tall') { const rg = G(); const blade = mk(splinePlate([[X(0.38 * L), 0.94], [X(0.41 * L), 1.0], [X(0.47 * L), 1.01], [X(0.52 * L), 0.96], [X(0.5 * L), 0.94]], 0.05, 0, 0.012), mats.P, 'fin'); rg.add(blade);
      const tcam = mk(rbox(0.11, 0.045, 0.07, 0.015), mats.black, 'tcam'); tcam.position.set(X(0.43 * L), 1.035, 0); rg.add(tcam);
      const lens = mk(new T.CircleGeometry(0.014, 16), mats.visor); lens.rotation.y = Math.PI / 2; lens.position.set(X(0.43 * L) + 0.056, 1.035, 0); rg.add(lens);
      part(haloOn ? 'rollhoop' : 'halo', haloOn ? 'Roll hoop and onboard camera' : 'Roll structure and onboard camera', 'Chassis', haloOn ? 'cover' : 'halo', rg, [0, 1.75, 0], null, haloOn ? { sub: true, parentId: 'cover', desc: 'Roll hoop blade and T-camera. Mass counted with the engine cover.' } : {}); }
    /* sidepods */
    const wide = b.floor !== 'flat', ki = Math.sqrt(MD.podInlet);
    for (const s of [1, -1]) {
      const z0 = modern ? 0.48 : wide ? 0.50 : 0.40, pg = G(), sideN = s > 0 ? 'left' : 'right', pid = s > 0 ? 'podL' : 'podR';
      const podS = modern ? [sec(0.28 * L, 0.37, 0.15 * ki, 0.13 * ki, 0.14 * ki, 5, { nb: 2.6 }), sec(0.315 * L, 0.37, 0.18 * (0.5 + 0.5 * ki), 0.135, 0.15, 4.6, { nb: 2.4 }), sec(0.42 * L, 0.36, 0.19, 0.135, 0.16, 4.2, { nb: 2.2 }), sec(0.55 * L, 0.32, 0.16, 0.11, 0.14, 3.6, { nb: 2.2 }), sec(0.68 * L, 0.27, 0.12, 0.08, 0.11, 3, { nb: 2.2 }), sec(0.8 * L, 0.23, 0.07, 0.055, 0.08, 2.6), sec(0.86 * L, 0.22, 0.04, 0.04, 0.05, 2.4)]
        : [sec(0.32 * L, 0.28, (wide ? 0.2 : 0.11) * ki, 0.1 * ki, 0.1 * ki, 6), sec(0.38 * L, 0.29, wide ? 0.23 : 0.13, 0.11, 0.11, 5.5), sec(0.55 * L, 0.27, wide ? 0.22 : 0.12, 0.1, 0.1, 5), sec(0.66 * L, 0.22, wide ? 0.15 : 0.07, 0.06, 0.07, 3.5)];
      podS.forEach((q, i) => q.z = s * (modern ? [0.47, 0.49, 0.49, 0.45, 0.38, 0.31, 0.28][i] : z0 - (i === podS.length - 1 ? 0.05 : 0)));
      if (modern && ST.pods === 'zeropod') podS.forEach((q, i) => { if (i > 0) { q.w *= 0.55; q.t *= 0.8; q.z *= 0.8; } else { q.w *= 0.6; q.t *= 0.75; q.b *= 0.75; q.z *= 0.82; } });
      if (modern && ST.pods === 'inwash') podS.forEach((q, i) => { q.t *= 1.12; q.n = 5.5; q.nb = 3.2; if (i > 1 && i < 5) q.z *= 1.06; });
      if (ST.pods === 'period') podS.forEach(q => { q.n = 7; q.nb = 7; });
      const pl = loft(podS, { rings: 64, m: 64 }); const pm = mk(pl.geo, mats.body, 'body'); pg.add(pm); pg.add(mk(pl.capE, mats.P));
      const inl = mk(pl.capS, mats.hole); inl.position.x -= 0.03; pg.add(inl);
      pg.add(mk(tube(pl.rings[0].pts.filter((p, i) => i % 2 === 0), 0.012, 96, 8, true), mats.body, 'body'));
      part(pid, 'Sidepod bodywork (' + sideN + ')', 'Bodywork', pid, pg, [0, 0.2, s * 1.3]); out[pid] = pm;
      if (modern) {
        const lg = G(), n = 10, im = new T.InstancedMesh(rbox(0.09, 0.008, 0.012, 0.003), mats.hole, n * 3), m4 = new T.Matrix4(); let k = 0;
        for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const xm = 0.5 * L + i * 0.042, top = 0.36 - (xm - 0.42 * L) * 0.18 + 0.12; m4.compose(V(X(xm), top + 0.006, s * (0.44 + j * 0.035)), new T.Quaternion().setFromEuler(new T.Euler(0, 0, 0.15)), V(1, 1, 1)); im.setMatrixAt(k++, m4); }
        im.userData.orig = mats.hole; meshes.push(im); lg.add(im);
        part(pid + '_louvre', 'Cooling louvre panel (' + sideN + ')', 'Bodywork', pid, lg, [0, 0.25, 0], pg, { sub: true, parentId: pid, desc: 'Hot-air exit slots over the radiator. Their effect is inside the cooling package and inlet-area parameters.' });
        const mir = G(); const hs = mk(rbox(0.15, 0.055, 0.055, 0.022), mats.P, 'mirror'); mir.add(hs); const gl = mk(new T.PlaneGeometry(0.13, 0.042), mats.mirror); gl.rotation.y = Math.PI / 2; gl.position.x = -0.028; mir.add(gl);
        const vane = mk(rbox(0.12, 0.006, 0.06, 0.002), mats.C); vane.position.set(0, -0.045, 0); mir.add(vane);
        mir.position.set(X(0.255 * L), 0.66, s * 0.52); mir.add(strut(V(0, -0.03, -s * 0.02), V(-0.05, -0.16, -s * 0.1), 0.03, 0.008, mats.C));
        part(pid + '_mirror', 'Rear-view mirror (' + sideN + ')', 'Bodywork', pid, mir, [0.15, 0.35, s * 0.2], pg, { sub: true, parentId: pid, desc: 'Mirror housing with under-vane. Drag is inside the body drag term.' });
      }
      const rg = G(); const core = mk(rbox(0.07, 0.3 * ki, 0.26, 0.01), mats.fin); rg.add(core);
      for (const yy of [0.165 * ki, -0.165 * ki]) { const tk = mk(new T.CylinderGeometry(0.03, 0.03, 0.26, 16), mats.alu); tk.rotation.x = Math.PI / 2; tk.position.y = yy; rg.add(tk); }
      rg.add(mk(tube([V(0, 0.165 * ki, 0.1), V(-0.15, 0.2, 0.05), V(-0.35, 0.08, -s * 0.12)], 0.016, 24, 8), mats.black));
      rg.position.set(X(0.36 * L), modern ? 0.34 : 0.28, s * z0); rg.rotation.z = 0.45;
      part(s > 0 ? 'radL' : 'radR', AFref.COOLING[b.cooling].name + ' (' + sideN + ')', 'Cooling', s > 0 ? 'radL' : 'radR', rg, [0, 0.55, s * 0.75]);
    }
    /* head protection */
    if (haloOn) {
      const hg = G(), H = (x, y, z) => V(X(x * L), y, z);
      const loop = [H(0.43, 0.55, 0.27), H(0.41, 0.70, 0.29), H(0.36, 0.79, 0.26), H(0.31, 0.815, 0.17), H(0.275, 0.82, 0.0), H(0.31, 0.815, -0.17), H(0.36, 0.79, -0.26), H(0.41, 0.70, -0.29), H(0.43, 0.55, -0.27)];
      hg.add(mk(tube(loop, 0.026, 100, 16), mats.C2, 'halo')); hg.add(mk(tube([H(0.275, 0.82, 0), H(0.235, 0.74, 0), H(0.205, 0.60, 0)], 0.024, 32, 14), mats.C2, 'halo'));
      hg.add(mk(splinePlate([[X(0.21 * L), 0.6], [X(0.25 * L), 0.79], [X(0.285 * L), 0.82], [X(0.25 * L), 0.7]], 0.02, 0, 0.006), mats.C2, 'halo'));
      for (const s of [1, -1]) { const br = mk(rbox(0.06, 0.04, 0.04, 0.01), mats.ti); br.position.set(X(0.43 * L), 0.56, s * 0.27); hg.add(br); }
      part('halo', 'Halo head protection', 'Chassis', 'halo', hg, [0, 1.0, 0]);
    } else if (!modern && ST.head !== 'none') {
      const hg = G(); hg.add(mk(tube([V(X(0.47 * L), 0.42, 0.17), V(X(0.47 * L), 0.66, 0.15), V(X(0.465 * L), 0.74, 0), V(X(0.47 * L), 0.66, -0.15), V(X(0.47 * L), 0.42, -0.17)], 0.018, 50, 10), mats.steel));
      hg.add(rod(V(X(0.465 * L), 0.73, 0), V(X(0.6 * L), 0.42, 0), 0.012, mats.steel));
      part('halo', 'Roll hoop', 'Chassis', 'halo', hg, [0, 1.0, 0]);
    }
    return out;
  }

  /* ---------- helmet: deformed sphere with chin bar, rear spoiler ridge and recessed visor aperture ---------- */
  const ssx = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function helmetPt(d, recess) {
    const sx = ssx(-0.35, 0.35, d.x), rx = 0.153 + (0.134 - 0.153) * sx, ry = d.y > 0 ? 0.141 : 0.131, rz = 0.1215;
    let x = d.x * rx, y = d.y * ry, z = d.z * rz * (1 - 0.035 * Math.exp(-Math.pow((d.y - 0.15) / 0.3, 2)));
    const chin = ssx(0.1, 0.7, d.x) * ssx(0.0, -0.6, d.y); x += 0.03 * chin; y -= 0.006 * chin;
    const fy = -0.117 - 0.024 * ssx(-0.2, 0.75, d.x);
    if (d.y < -0.78) { const t = ssx(-0.78, -1, d.y); y = fy + 0.014 * t; x *= 1 - 0.42 * t; z *= 1 - 0.42 * t; } else if (y < fy) y = fy;
    const e = Math.asin(Math.max(-1, Math.min(1, d.y))), ab = Math.atan2(d.z, -d.x), af = Math.atan2(d.z, d.x);
    const hump = Math.exp(-Math.pow(ab / 0.62, 2)) * (e < 0.44 ? Math.exp(-Math.pow((e - 0.44) / 0.06, 2)) : Math.exp(-Math.pow((e - 0.44) / 0.24, 2)));
    const vis = recess ? ssx(-1.3, -1.18, af) * (1 - ssx(1.18, 1.3, af)) * ssx(-0.17, -0.13, e) * (1 - ssx(0.19, 0.23, e)) : 0;
    const k = 1 + 0.085 * hump - 0.07 * vis; return V(x * k, y * k, z * k);
  }
  function helmetGeo(seg, recess, phi0, phiL, th0, thL, scale) {
    const g = new T.SphereGeometry(1, seg[0], seg[1], phi0, phiL, th0, thL), p = g.attributes.position, d = new T.Vector3();
    for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); const q = helmetPt(d, recess).multiplyScalar(scale || 1); p.setXYZ(i, q.x, q.y, q.z); }
    g.computeVertexNormals();
    if (phiL >= Math.PI * 2 - 1e-6) { const n = g.attributes.normal, w = seg[0] + 1; for (let r = 0; r <= seg[1]; r++) { const a = r * w, b = r * w + seg[0]; const x = (n.getX(a) + n.getX(b)) / 2, y = (n.getY(a) + n.getY(b)) / 2, z = (n.getZ(a) + n.getZ(b)) / 2, l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
    return g;
  }
  const hDir = (af, e) => V(Math.cos(e) * Math.cos(af), Math.sin(e), Math.cos(e) * Math.sin(af));
  function onHelmet(obj, af, e, lift) { const d = hDir(af, e), p = helmetPt(d, false), n = helmetPt(hDir(af + 0.01, e), false).sub(p).cross(helmetPt(hDir(af, e + 0.01), false).sub(p)).normalize(); if (n.dot(d) < 0) n.negate(); obj.position.copy(p.addScaledVector(n, lift || 0)); obj.quaternion.setFromUnitVectors(V(0, 1, 0), n); return obj; }
  function edgeLine(e, a0, a1, sc) { const pts = []; for (let i = 0; i <= 40; i++) pts.push(helmetPt(hDir(a0 + (a1 - a0) * i / 40, e), false).multiplyScalar(sc)); return pts; }

  /* ---------- cockpit, driver, controls ---------- */
  function buildCockpit(b, ch) {
    const L1 = x => X(x * L), y0 = modern ? 0 : -0.08, dg = G();
    const hx = L1(0.385), hy = 0.665 + y0, hg = G(), hl = G(); hl.position.set(hx, hy, 0); hg.add(hl);
    /* shell, liner and recessed visor aperture */
    const shell = mk(helmetGeo([160, 110], true, 0, Math.PI * 2, 0, Math.PI), mats.helmet, 'helmet'); hl.add(shell);
    const ap = mk(helmetGeo([80, 16], false, Math.PI - 1.19, 2.38, Math.PI / 2 - 0.19, 0.32, 0.925), mats.black); hl.add(ap);
    const visor = mk(helmetGeo([120, 24], false, Math.PI - 1.31, 2.62, Math.PI / 2 - 0.235, 0.405, 1.004), mats.visor); visor.renderOrder = 2; hl.add(visor);
    hl.add(mk(tube(edgeLine(0.235, -1.31, 1.31, 1.006), 0.0032, 80, 8), mats.black)); hl.add(mk(tube(edgeLine(-0.17, -1.31, 1.31, 1.006), 0.0026, 80, 8), mats.black));
    /* tear-off stack on the driver's left edge of the visor */
    for (let i = 0; i < 4; i++) { const t2 = onHelmet(mk(rbox(0.016, 0.0012, 0.026, 0.004), i % 2 ? mats.tearA : mats.tearB), -1.24 - i * 0.012, 0.03 - i * 0.004, 0.006 + i * 0.0014); t2.rotateY(0.4); hl.add(t2); }
    /* visor pivots, top intake, chin spoiler, neck roll */
    for (const s2 of [1, -1]) { const pv = onHelmet(mk(new T.CylinderGeometry(0.017, 0.019, 0.006, 32), mats.helmetTrim), s2 * 1.36, 0.02, 0.002); hl.add(pv); const sc2 = onHelmet(mk(new T.CylinderGeometry(0.004, 0.004, 0.004, 12), mats.alu), s2 * 1.36, 0.02, 0.006); hl.add(sc2); }
    const intake = onHelmet(mk(new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats.helmetTrim), 0, 1.05, -0.004); intake.scale.set(0.04, 0.012, 0.026); hl.add(intake);
    const slot = onHelmet(mk(rbox(0.02, 0.004, 0.03, 0.002), mats.black), 0, 0.97, 0.006); hl.add(slot);
    const chinSp = mk(splinePlate([[0.158, -0.13], [0.176, -0.143], [0.172, -0.149], [0.15, -0.142]], 0.085, 0, 0.003), mats.helmetTrim); hl.add(chinSp);
    for (const s2 of [1, -1]) for (let j = 0; j < 3; j++) { const vent = onHelmet(mk(rbox(0.012, 0.0015, 0.0025, 0.001), mats.black), s2 * (0.3 + j * 0.035), -0.4, 0.0005); hl.add(vent); }
    const roll = mk(new T.TorusGeometry(0.083, 0.014, 12, 48), mats.suitDark); roll.rotation.x = Math.PI / 2; roll.scale.set(1.25, 1, 1); roll.position.set(0.0, -0.118, 0); hl.add(roll);
    /* frontal head restraint: carbon collar, shoulder yokes and tethers to helmet posts */
    const collar = mk(new T.TorusGeometry(0.1, 0.02, 12, 40, Math.PI * 1.15), mats.C2); collar.rotation.set(Math.PI / 2, 0, Math.PI * 0.425); collar.position.set(-0.03, -0.15, 0); hl.add(collar);
    for (const s2 of [1, -1]) { hl.add(mk(splinePlate([[-0.06, -0.16], [0.02, -0.2], [0.09, -0.29], [0.02, -0.3], [-0.08, -0.21]], 0.05, s2 * 0.12, 0.006), mats.C2));
      const post = onHelmet(mk(new T.CylinderGeometry(0.006, 0.006, 0.012, 12), mats.alu), s2 * 1.62, -0.42, 0.004); hl.add(post);
      hl.add(mk(tube([V(-0.07, -0.135, s2 * 0.085), V(-0.05, -0.1, s2 * 0.115), post.position.clone()], 0.0045, 14, 8), mats.tether)); }
    const neck = mk(new T.CylinderGeometry(0.058, 0.068, 0.1, 24), mats.suitDark); neck.position.set(0, -0.16, 0); hl.add(neck);
    /* torso, arms and gloves in a race suit */
    const torso = loft([sec(0.3 * L, 0.28 + y0, 0.15, 0.08, 0.06, 2.2), sec(0.36 * L, 0.36 + y0, 0.19, 0.1, 0.08, 2.3), sec(0.4 * L, 0.45 + y0, 0.19, 0.07, 0.08, 2.4)], { rings: 16, m: 32 }); dg.add(mk(torso.geo, mats.suit));
    const patch = mk(new T.PlaneGeometry(0.1, 0.035), mats.suitPatch); patch.position.set(L1(0.37) + 0.08, 0.47 + y0, 0.1); patch.rotation.set(0, -0.3, -0.9); dg.add(patch);
    for (const s2 of [1, -1]) {
      const sh = mk(new T.SphereGeometry(0.072, 28, 18), mats.suit); sh.scale.set(1, 0.85, 1); sh.position.set(L1(0.395), 0.47 + y0, s2 * 0.165); dg.add(sh);
      const sp = V(L1(0.39), 0.47 + y0, s2 * 0.175), el = V(L1(0.335), 0.43 + y0, s2 * 0.21), wr = V(L1(0.295), 0.5 + y0, s2 * 0.135);
      dg.add(mk(tube([sp, sp.clone().lerp(el, 0.5).add(V(0, -0.01, s2 * 0.01)), el], 0.042, 16, 14), mats.suit)); dg.add(mk(tube([el, el.clone().lerp(wr, 0.5), wr], 0.036, 16, 14), mats.suit));
      const cuff = mk(new T.CylinderGeometry(0.034, 0.034, 0.03, 16), mats.suitDark); cuff.position.copy(wr); cuff.lookAt(el); cuff.rotateX(Math.PI / 2); dg.add(cuff);
      const gl = G(); gl.position.set(L1(0.283), 0.535 + y0, s2 * 0.125);
      const palm = mk(rbox(0.05, 0.065, 0.03, 0.012), mats.glove); gl.add(palm);
      for (let f = 0; f < 4; f++) { const fg = mk(new T.CylinderGeometry(0.0085, 0.0085, 0.045, 10), mats.glove); fg.position.set(0.02, 0.022 - f * 0.016, -s2 * 0.02); fg.rotation.x = s2 * 1.2; gl.add(fg); }
      const th = mk(new T.CylinderGeometry(0.009, 0.009, 0.04, 10), mats.glove); th.position.set(0.03, 0.03, s2 * 0.005); th.rotation.z = -0.8; gl.add(th);
      const strap = mk(rbox(0.054, 0.012, 0.034, 0.004), mats.A, 'helmet'); strap.position.y = -0.03; gl.add(strap); dg.add(gl);
    }
    part('driver', 'Driver (fixed 80 kg assumption)', 'Chassis', 'driver', dg, [0, 1.6, 0]);
    part('helmet', 'Helmet, visor and head restraint', 'Chassis', 'driver', hg, [0, 0.35, 0], dg, { sub: true, parentId: 'driver', desc: 'Composite helmet shell in the team livery: tinted visor with seal and tear-off tabs, top air scoop, rear spoiler, chin spoiler and frontal head restraint with tethers. Mass is inside the 80 kg driver assumption.' });
    const sg = G(), seat = loft([sec(0.30 * L, 0.24 + y0, 0.2, 0.12, 0.08, 3), sec(0.42 * L, 0.3 + y0, 0.22, 0.2, 0.08, 3)], { rings: 12, m: 36, open: Math.PI / 2 }); sg.add(mk(seat.geo, mats.C2)); sg.add(mk(seat.geo, mats.inner));
    { const hx2 = L1(0.385), hy2 = 0.665 + y0, path = [];
      for (let i = 0; i <= 48; i++) { const a = -(Math.PI / 2 + 0.38) + (Math.PI + 0.76) * i / 48; path.push(V(hx2 - Math.cos(a) * 0.207, hy2 - 0.108, Math.sin(a) * 0.174)); }
      const sh2 = new T.Shape(), w = 0.13, h = 0.074, r = 0.028; /* shape x follows the vertical frame normal, y the horizontal binormal */ sh2.moveTo(-w / 2 + r, -h / 2); sh2.lineTo(w / 2 - r, -h / 2); sh2.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh2.lineTo(w / 2, h / 2 - r); sh2.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); sh2.lineTo(-w / 2 + r, h / 2); sh2.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); sh2.lineTo(-w / 2, -h / 2 + r); sh2.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
      const pad = mk(new T.ExtrudeGeometry(sh2, { steps: 96, bevelEnabled: false, extrudePath: new T.CatmullRomCurve3(path) }), mats.pad, 'seat'); sg.add(pad);
      for (const s of [1, -1]) { const cap = mk(new T.SphereGeometry(0.037, 20, 14), mats.pad); cap.scale.set(1, 1.75, 1); cap.position.copy(path[s > 0 ? 48 : 0]); sg.add(cap); }
      const tag = mk(new T.PlaneGeometry(0.05, 0.016), mats.padTag); tag.position.set(hx2 - 0.16, hy2 - 0.05, 0); tag.rotation.set(-Math.PI / 2, 0, Math.PI / 2); tag.position.y = hy2 - 0.04 + 0.001; sg.add(tag); }
    part('seat', 'Seat and headrest pads', 'Chassis', 'driver', sg, [0, 0.6, 0], dg, { sub: true, parentId: 'driver', desc: 'Moulded seat and energy-absorbing headrest. Counted in the driver mass entry.' });
    const hn = G(), up = V(0, 1, 0), bk = V(L1(0.4), 0.47 + y0, 0);
    for (const s of [1, -1]) { hn.add(ribbon([V(L1(0.425), 0.56 + y0, s * 0.09), V(L1(0.39), 0.59 + y0, s * 0.1), V(L1(0.36), 0.52 + y0, s * 0.08), bk], 0.045, V(1, 0, 0), mats.belt));
      hn.add(ribbon([V(L1(0.4), 0.3 + y0, s * 0.18), V(L1(0.38), 0.4 + y0, s * 0.12), bk], 0.045, up, mats.belt)); hn.add(ribbon([V(L1(0.33), 0.28 + y0, s * 0.05), V(L1(0.36), 0.4 + y0, s * 0.03), bk], 0.035, up, mats.belt)); }
    const buckle = mk(new T.CylinderGeometry(0.03, 0.03, 0.012, 20), mats.alu); buckle.rotation.z = 1.2; buckle.position.copy(bk); hn.add(buckle);
    part('harness', 'Six-point harness', 'Chassis', 'driver', hn, [0.1, 0.8, 0], dg, { sub: true, parentId: 'driver', desc: 'Shoulder, lap and crotch straps to a rotary buckle. Visual subassembly.' });
    const cg = G(); part('controls', 'Controls, electronics and harness', 'Electronics', 'controls', cg, [0.4, 1.1, -0.9]);
    const sw = G(); sw.add(mk(rbox(0.035, 0.13, 0.27, 0.03), mats.C2));
    for (const s of [1, -1]) { const grip = mk(rbox(0.05, 0.13, 0.05, 0.022), mats.foam); grip.position.set(-0.005, -0.01, s * 0.125); sw.add(grip); const pad = mk(rbox(0.01, 0.07, 0.065, 0.004), mats.alu); pad.position.set(0.03, 0.01, s * 0.075); sw.add(pad); const clutch = mk(rbox(0.008, 0.04, 0.05, 0.003), mats.alu); clutch.position.set(0.03, -0.045, s * 0.07); sw.add(clutch); }
    const scr = mk(new T.PlaneGeometry(0.11, 0.055), mats.screen); scr.rotation.y = -Math.PI / 2; scr.position.set(-0.019, 0.025, 0); sw.add(scr);
    for (let i = 0; i < 12; i++) { const bt = mk(new T.CylinderGeometry(0.0065, 0.0065, 0.01, 12), [mats.red, mats.blue, mats.A, mats.alu][i % 4]); bt.rotation.z = Math.PI / 2; bt.position.set(-0.02, -0.035 + Math.floor(i / 4) * 0.018, -0.05 + (i % 4) * 0.033); sw.add(bt); }
    for (const s of [1, -1]) { const rot = mk(new T.CylinderGeometry(0.012, 0.012, 0.012, 16), mats.alu); rot.rotation.z = Math.PI / 2; rot.position.set(-0.02, -0.055, s * 0.03); sw.add(rot); }
    const qr = mk(new T.CylinderGeometry(0.025, 0.025, 0.04, 16), mats.alu); qr.rotation.z = Math.PI / 2; qr.position.set(0.035, 0, 0); sw.add(qr);
    sw.position.set(L1(0.28), 0.56 + y0, 0); sw.rotation.z = -0.25;
    part('wheel', 'Steering wheel', 'Electronics', 'controls', sw, [0.2, 0.4, 0], cg, { sub: true, parentId: 'controls', desc: 'Quick-release wheel with display, shift lights, rotaries, gear paddles and clutch paddles.' });
    const pg = G(); pg.add(rod(V(L1(0.28) + 0.03, 0.55 + y0, 0), V(L1(0.12), 0.42 + y0, 0), 0.012, mats.alu));
    for (const z of [-0.06, 0, 0.06]) { const pd = mk(rbox(0.02, 0.09, 0.05, 0.006), mats.alu); pd.position.set(L1(0.05), 0.24 + y0, z); pd.rotation.z = 0.35; pg.add(pd); const mc = mk(new T.CylinderGeometry(0.012, 0.012, 0.08, 10), mats.steel); mc.rotation.z = Math.PI / 2; mc.position.set(L1(0.05) + 0.06, 0.2 + y0, z); pg.add(mc); }
    part('pedals', 'Steering column and pedal box', 'Electronics', 'controls', pg, [0.5, 0.2, 0], cg, { sub: true, parentId: 'controls', desc: 'Column with universal joint, brake and throttle pedals, master cylinders.' });
    const eg = G(); const ecu = mk(rbox(0.22, 0.07, 0.16, 0.01), mats.black); ecu.position.set(L1(0.16), 0.18, 0); eg.add(ecu);
    for (let i = 0; i < 6; i++) eg.add(mk(tube([V(L1(0.16), 0.22, -0.06 + i * 0.024), V(L1(0.25), 0.28, -0.14 + i * 0.05), V(L1(0.45), 0.3, -0.22 + i * 0.09), V(L1(0.6), 0.32, -0.2 + i * 0.08)], 0.005, 30, 6), mats.black));
    part('ecu', 'Control unit and wiring loom', 'Electronics', 'controls', eg, [0, -0.3, 0.4], cg, { sub: true, parentId: 'controls', desc: 'Standard control electronics and the main loom running back to the power unit.' });
    if (AFref.PU[b.pu].kind !== 'ev') { const fg = G(); const fc = mk(rbox(0.42, 0.38, 0.52, 0.06), mats.kevlar); fc.position.set(X(0.52 * L), 0.34, 0); fg.add(fc);
      const cap = mk(new T.CylinderGeometry(0.03, 0.03, 0.03, 16), mats.alu); cap.position.set(X(0.52 * L), 0.545, 0.12); fg.add(cap);
      const pump = mk(new T.CylinderGeometry(0.03, 0.03, 0.12, 16), mats.alu); pump.position.set(X(0.52 * L) - 0.15, 0.2, -0.15); fg.add(pump); fg.add(mk(tube([V(X(0.52 * L) - 0.15, 0.26, -0.15), V(X(0.56 * L), 0.4, -0.1), V(X(0.62 * L), 0.5, -0.05)], 0.007, 20, 6), mats.blue));
      part('fuel', 'Fuel cell (load from setup)', 'Consumables', 'fuel', fg, [0, 1.25, 0.9]); }
  }

  /* ---------- power unit with nested subassemblies ---------- */
  function buildPowerUnit(b, pu) {
    const eng = G(), x0 = 0.58 * L, x1 = x0 + pu.len, xc = (x0 + x1) / 2, len = pu.len, brand = pu.name.split(' ')[0].toUpperCase();
    { const old = mats.engLabel.map; mats.engLabel.map = wordmark(brand, '#c9ced6', null, 512, 64); mats.engLabel.needsUpdate = true; if (old) old.dispose(); }
    part('pu', pu.name, 'Powertrain', 'pu', eng, [0, 0.95, 0]);
    const sub = (id, n, g, ex, desc) => part(id, n, 'Powertrain', 'pu', g, ex, eng, { sub: true, parentId: 'pu', desc });
    if (pu.kind === 'ev') {
      for (const s of [1, -1]) { const mot = G(); const can = mk(new T.CylinderGeometry(0.14, 0.14, 0.2, 48), mats.alu); can.rotation.x = Math.PI / 2; mot.add(can);
        for (let i = 0; i < 14; i++) { const fin = mk(new T.TorusGeometry(0.142, 0.006, 6, 48), mats.alu); fin.position.z = -0.09 + i * 0.013; mot.add(fin); }
        const rot = mk(new T.CylinderGeometry(0.05, 0.05, 0.24, 16), mats.steel); rot.rotation.x = Math.PI / 2; mot.add(rot); pistons.push({ m: rot, kind: 'rot' });
        mot.position.set(X(xc), 0.3, s * 0.12); sub(s > 0 ? 'pu_motorL' : 'pu_motorR', 'Traction motor (' + (s > 0 ? 'left' : 'right') + ')', mot, [0, 0, s * 0.35], 'Permanent-magnet motor. Torque curve and power cap come from the parameterized electric map.'); }
      const ig = G(); const inv = mk(rbox(0.3, 0.1, 0.32, 0.02), mats.dark); inv.position.set(X(x0 + 0.05), 0.47, 0); ig.add(inv);
      for (const s of [1, -1]) ig.add(mk(tube([V(X(x0 + 0.05), 0.47, s * 0.1), V(X(x0 - 0.2), 0.3, s * 0.15), V(X(0.47 * L), 0.15, s * 0.18)], 0.016, 30, 8), mats.hv));
      sub('pu_inv', 'Inverter and HV cabling', ig, [0, 0.3, 0], 'Converts battery DC to motor AC. Its losses feed the battery thermal node.');
    } else {
      const bg = G(); const crank = mk(rbox(len, 0.2, 0.34, 0.03), mats.alu); crank.position.set(X(xc), 0.24, 0); bg.add(crank);
      const sump = mk(rbox(len * 0.9, 0.06, 0.3, 0.02), mats.crackle); sump.position.set(X(xc), 0.12, 0); bg.add(sump);
      const oil = mk(rbox(0.16, 0.28, 0.3, 0.04), mats.alu); oil.position.set(X(x0 - 0.06), 0.3, 0); bg.add(oil);
      const bp = [], bn = []; for (let i = 0; i < 10; i++) for (const s of [1, -1]) { bp.push(V(X(x0 + 0.03 + i * (len - 0.06) / 9), 0.2, s * 0.172)); bn.push(V(0, 0, s)); } bolts(bp, bn, 0.006, bg, mats.steel);
      sub('pu_block', 'Crankcase, sump and oil tank', bg, [0, -0.25, 0], 'Engine block carrying the crank. Mass is inside the power-unit entry.');
      const banks = pu.cyl >= 6 ? 2 : 1, per = Math.ceil(pu.cyl / banks), ang = banks === 2 ? 0.72 : 0;
      for (let bk = 0; bk < banks; bk++) {
        const s = banks === 2 ? (bk ? 1 : -1) : 0, bankG = G(), outer = G(); bankG.position.set(X(xc), 0.32, s * 0.07); bankG.rotation.x = -s * ang;
        { const bl = mk(rbox(len * 0.96, 0.2, 0.15, 0.02), mats.alu); bl.position.y = 0.1; bankG.add(bl); }
        const head = mk(rbox(len * 0.94, 0.06, 0.16, 0.02), mats.alu); head.position.y = 0.23; bankG.add(head);
        const camc = mk(rbox(len * 0.92, 0.045, 0.13, 0.018), mats.crackle); camc.position.y = 0.285; bankG.add(camc);
        const lab = mk(new T.PlaneGeometry(len * 0.4, 0.05), mats.engLabel); lab.rotation.x = -Math.PI / 2; lab.position.set(0, 0.309, 0); bankG.add(lab);
        for (let i = 0; i < per; i++) { const px = -len * 0.42 + i * (len * 0.84) / Math.max(1, per - 1);
          const pis = mk(new T.CylinderGeometry(0.034, 0.034, 0.045, 18), mats.steel); pis.position.set(px, 0.12, 0); bankG.add(pis);
          const cr = mk(new T.CylinderGeometry(0.008, 0.008, 0.1, 8), mats.ti); cr.position.set(px, 0.06, 0); bankG.add(cr);
          pistons.push({ m: pis, r: cr, y0: 0.12, ph: (i * 2 + bk) * Math.PI * 4 / pu.cyl, kind: 'pis' });
          const coil = mk(new T.CylinderGeometry(0.014, 0.014, 0.05, 10), mats.red); coil.position.set(px, 0.33, 0.02); bankG.add(coil);
          const inj = mk(new T.CylinderGeometry(0.006, 0.006, 0.05, 8), mats.alu); inj.position.set(px, 0.27, -0.07); inj.rotation.x = 0.5; bankG.add(inj); }
        bankG.add(mk(tube([V(-len * 0.45, 0.3, -0.075), V(len * 0.45, 0.3, -0.075)], 0.008, 8, 8), mats.blue));
        outer.add(bankG); sub(banks === 2 ? (bk ? 'pu_bankL' : 'pu_bankR') : 'pu_bank', 'Cylinder bank' + (banks === 2 ? (bk ? ' (left)' : ' (right)') : '') + ', heads and valvetrain', outer, [0, 0.25, s * 0.25], 'Cylinders, pistons, rods, cam covers, coils and injectors. Pistons animate from simulated RPM in the dyno.');
      }
      const ex = G();
      for (let bk = 0; bk < banks; bk++) { const s = banks === 2 ? (bk ? 1 : -1) : 1;
        for (let i = 0; i < per; i++) { const px = X(xc) - (-len * 0.42 + i * (len * 0.84) / Math.max(1, per - 1)), zs = s * (banks === 2 ? 0.17 : 0.12), ys = banks === 2 ? 0.4 : 0.34;
          const end = pu.turbo ? V(X(x1) - 0.02, 0.32, 0.0) : V(X(L + 0.12), 0.42, s * 0.1);
          ex.add(mk(tube([V(px, ys, zs * 0.95), V(px - 0.04, ys - 0.06, zs * 1.1), V((px + end.x) / 2, 0.29, zs * 1.05), end], 0.019, 44, 12), mats.heat)); }
        if (!pu.turbo) { const tip = mk(new T.CylinderGeometry(0.045, 0.05, 0.12, 24, 1, true), mats.heat); tip.rotation.z = Math.PI / 2; tip.position.set(X(L + 0.18), 0.42, s * 0.1); ex.add(tip); }
      }
      sub('pu_exh', 'Exhaust manifolds' + (pu.turbo ? ' and collector' : ' and tailpipes'), ex, [0, 0, 0.5], 'Inconel primaries shown with heat tint. Exhaust energy is not separately modeled.');
      const tg = G(), trumpets = pu.cyl;
      for (let i = 0; i < trumpets; i++) { const side = banks === 2 ? (i % 2 ? 1 : -1) : 0, k = banks === 2 ? Math.floor(i / 2) : i, n2 = banks === 2 ? Math.ceil(trumpets / 2) : trumpets;
        const px = X(xc) + len * 0.4 - k * len * 0.8 / Math.max(1, n2 - 1), h = modern ? 0.1 : 0.2;
        const tr = mk(new T.CylinderGeometry(0.034, 0.024, h, 20, 1, true), mats.alu); tr.position.set(px, 0.5 + h / 2, side * 0.06); tr.rotation.x = side * 0.25; tg.add(tr);
        const bell = mk(new T.TorusGeometry(0.034, 0.006, 8, 20), mats.alu); bell.rotation.x = Math.PI / 2 + side * 0.25; bell.position.set(px, 0.5 + h, side * (0.06 + h * 0.25)); tg.add(bell); }
      if (modern) { const plen = mk(rbox(len * 0.9, 0.12, 0.2, 0.04), mats.C2); plen.position.set(X(xc), 0.6, 0); tg.add(plen); tg.add(mk(tube([V(X(xc) + len * 0.4, 0.62, 0), V(X(0.47 * L), 0.78, 0), V(X(0.43 * L), 0.87, 0)], 0.06, 24, 16), mats.C2)); }
      sub('pu_intake', modern ? 'Plenum, trumpets and airbox duct' : 'Intake trumpets', tg, [0, 0.45, 0], 'Induction system. On period cars the trumpets stand exposed in the airstream.');
      if (pu.turbo) { const tb = G(), tt = G(); const turb = mk(new T.TorusGeometry(0.075, 0.04, 16, 32), mats.heat); turb.position.z = 0.06; const comp = mk(new T.TorusGeometry(0.07, 0.035, 16, 32), mats.alu); comp.position.z = -0.08;
        const shaft = mk(new T.CylinderGeometry(0.04, 0.04, 0.16, 18), mats.dark); shaft.rotation.x = Math.PI / 2; tt.add(turb, comp, shaft); tt.rotation.y = Math.PI / 2; tt.position.set(X(x1) - 0.05, 0.32, 0); tb.add(tt);
        if (pu.ers) { const mguh = mk(new T.CylinderGeometry(0.05, 0.05, 0.08, 24), mats.dark); mguh.rotation.z = Math.PI / 2; mguh.position.set(X(x1) - 0.05, 0.32, 0); tb.add(mguh); }
        tb.add(mk(tube([V(X(x1) - 0.12, 0.34, 0), V(X(L - 0.1), 0.4, 0), V(X(L + 0.3), 0.41, 0)], 0.045, 32, 18), mats.heat));
        const tip = mk(new T.CylinderGeometry(0.05, 0.05, 0.06, 24, 1, true), mats.ti); tip.rotation.z = Math.PI / 2; tip.position.set(X(L + 0.33), 0.41, 0); tb.add(tip);
        for (const s of [1, -1]) { const wg = mk(tube([V(X(x1) - 0.02, 0.36, s * 0.04), V(X(L - 0.05), 0.46, s * 0.06), V(X(L + 0.28), 0.47, s * 0.05)], 0.016, 24, 10), mats.heat); tb.add(wg); }
        tb.add(mk(tube([V(X(x1) - 0.08, 0.38, 0.05), V(X(x1) + 0.2, 0.62, 0.12), V(X(xc), 0.62, 0.0)], 0.035, 30, 14), mats.alu));
        const ic = mk(rbox(0.1, 0.22, 0.2, 0.02), mats.fin); ic.position.set(X(x0 + 0.1), 0.5, 0.26); tb.add(ic);
        sub('pu_turbo', 'Turbocharger' + (pu.ers ? ', MGU-H' : '') + ', wastegates and charge cooler', tb, [-0.45, 0.25, 0], 'Turbo lag is not modeled in this release; boost level is the workshop tune parameter.'); }
      if (pu.ers) { const kg = G(); const mguk = mk(new T.CylinderGeometry(0.07, 0.07, 0.16, 32), mats.dark); mguk.rotation.z = Math.PI / 2; mguk.position.set(X(x0 + 0.12), 0.18, -0.2); kg.add(mguk);
        for (let i = 0; i < 3; i++) kg.add(mk(tube([V(X(x0 + 0.05), 0.2, -0.2 + i * 0.025), V(X(x0 - 0.1), 0.16, -0.18), V(X(0.5 * L), 0.14, -0.12 + i * 0.04)], 0.011, 30, 8), mats.hv));
        sub('pu_mguk', 'MGU-K and high-voltage cables', kg, [0, -0.1, -0.45], 'Kinetic motor-generator. Deployment and recovery limits follow the pack energy rules.'); }
      const lg = G(); for (const s of [1, -1]) { lg.add(mk(tube([V(X(x0 + 0.05), 0.28, s * 0.17), V(X(x0 - 0.1), 0.3, s * 0.3), V(X(0.4 * L), 0.33, s * (modern ? 0.47 : 0.38))], 0.016, 30, 8), mats.steel));
        const fit = mk(new T.CylinderGeometry(0.022, 0.022, 0.03, 12), mats.blue); fit.rotation.x = Math.PI / 2; fit.position.set(X(x0 + 0.05), 0.28, s * 0.17); lg.add(fit); }
      sub('pu_lines', 'Coolant and oil lines', lg, [0, 0, 0], 'Circuits to the radiators. Heat rejection is a lumped thermal node.');
    }
    if (pu.ers || pu.bat) { const eg = G(); const es = mk(rbox(pu.bat ? 0.72 : 0.42, pu.bat ? 0.14 : 0.1, 0.48, 0.02), mats.dark); es.position.set(X((pu.bat ? 0.45 : 0.5) * L), 0.14, 0); eg.add(es);
      const lab = mk(new T.PlaneGeometry(0.16, 0.08), mats.hvLabel); lab.rotation.x = -Math.PI / 2; lab.position.set(X((pu.bat ? 0.45 : 0.5) * L), 0.192, 0); eg.add(lab);
      for (const s of [1, -1]) { const cn = mk(new T.CylinderGeometry(0.018, 0.018, 0.04, 12), mats.hv); cn.rotation.x = Math.PI / 2; cn.position.set(X((pu.bat ? 0.45 : 0.5) * L) - 0.15, 0.16, s * 0.25); eg.add(cn); }
      part('ers', pu.bat ? 'Traction battery pack' : 'Energy store and MGU-K', 'Powertrain', 'ers', eg, [0, -0.2, -1.4]); }
    /* gearbox */
    const gg = G(), xe = 0.58 * L + pu.len; part('gearbox', pu.gears + '-speed gearbox and differential', 'Powertrain', 'gearbox', gg, [-1.25, 0.35, 0]);
    const gs = (id, n, g, exv, desc) => part(id, n, 'Powertrain', 'gearbox', g, exv, gg, { sub: true, parentId: 'gearbox', desc });
    const cg = G(), gl = loft([sec(xe, 0.3, 0.15, 0.12, 0.11, 2.8), sec((xe + L) / 2, 0.3, 0.13, 0.11, 0.1, 2.8), sec(L + 0.1, 0.32, 0.1, 0.09, 0.08, 2.6)], { rings: 24, m: 44, uvm: true }); cg.add(mk(gl.geo, mats.C)); cg.add(mk(gl.capE, mats.C));
    const hm = mk(rbox(0.16, 0.06, 0.12, 0.01), mats.alu); hm.position.set(X(xe + 0.15), 0.43, 0); cg.add(hm);
    for (let i = 0; i < 4; i++) cg.add(mk(tube([V(X(xe + 0.1 + i * 0.03), 0.46, -0.04), V(X(xe + 0.2), 0.5, -0.1 + i * 0.05), V(X(xe + 0.4), 0.44, -0.12 + i * 0.06)], 0.005, 16, 6), mats.steel));
    gs('gb_case', 'Gearbox casing and hydraulics', cg, [0, 0.3, 0], 'Carbon case carrying rear suspension and wing loads; hydraulic manifold for shifts.');
    const gr = G(); for (let i = 0; i < pu.gears; i++) { const g1 = mk(new T.CylinderGeometry(0.06 - i * 0.004, 0.06 - i * 0.004, 0.018, 28), mats.steel); g1.rotation.z = Math.PI / 2; g1.position.set(X(xe + 0.06 + i * 0.045), 0.3, 0.05); gr.add(g1); const g2 = mk(new T.CylinderGeometry(0.03 + i * 0.004, 0.03 + i * 0.004, 0.018, 24), mats.steel); g2.rotation.z = Math.PI / 2; g2.position.set(X(xe + 0.06 + i * 0.045), 0.3, -0.05); gr.add(g2); }
    const ring = mk(new T.CylinderGeometry(0.09, 0.09, 0.03, 36), mats.steel); ring.position.set(X(L - 0.02), 0.3, 0); ring.rotation.x = Math.PI / 2; gr.add(ring);
    gs('gb_gears', pu.gears + ' gear pairs, shafts and differential', gr, [0, 0.45, 0.35], 'Ratios set from the unit\'s top speed reference and the final drive factor. Best gear is chosen at each point of the lap.');
    const kr = G(), cr = loft([sec(L + 0.1, 0.35, 0.07, 0.06, 0.05, 2.4), sec(L + 0.48, 0.37, 0.028, 0.028, 0.022, 2.2)], { rings: 14, m: 36, uvm: true }); kr.add(mk(cr.geo, mats.C));
    const rl = mk(rbox(0.03, 0.05, 0.08, 0.008), mats.led); rl.position.set(X(L + 0.48), 0.37, 0); kr.add(rl);
    const eye = mk(new T.TorusGeometry(0.02, 0.006, 8, 16), mats.steel); eye.position.set(X(L + 0.3), 0.3, 0); eye.rotation.x = Math.PI / 2; kr.add(eye);
    gs('gb_crash', 'Rear crash structure and rain light', kr, [-0.45, 0, 0], 'Impact structure with LED rain light.');
    const oc = G(), cool = mk(rbox(0.18, 0.04, 0.16, 0.01), mats.fin); cool.position.set(X(xe + 0.1), 0.5, 0); oc.add(cool);
    gs('gb_cooler', 'Gearbox oil cooler', oc, [0, 0.35, 0], 'Small oil-to-air cooler. Not a separate thermal node.');
  }

  /* ---------- inboard suspension (rockers, dampers, springs, anti-roll bars) ---------- */
  function buildInboard(b) {
    for (const front of [true, false]) {
      const g = G(), x = front ? 0.12 : L - 0.18, y = front ? (modern ? 0.47 : 0.36) : (modern ? 0.48 : 0.4), zr = modern ? 0.11 : 0.08;
      for (const s of [1, -1]) {
        const rk = mk(plate([[0, 0], [0.07, 0.03], [0.05, 0.08], [-0.01, 0.06]], 0.012, 0, 0.003), mats.ti); rk.position.set(X(x), y - 0.04, s * zr); g.add(rk);
        damper(V(X(x) + 0.02, y, s * zr), V(X(x + (front ? 0.32 : -0.3)), y + 0.02, s * 0.06), g);
        const tb = rod(V(X(x), y - 0.02, s * zr), V(X(x), y - 0.02, s * 0.03), 0.008, mats.steel); g.add(tb);
      }
      damper(V(X(x) - 0.01, y + 0.04, 0.0), V(X(x + (front ? 0.25 : -0.22)), y + 0.06, 0), g);
      g.add(rod(V(X(x) + 0.06, y + 0.06, -0.13), V(X(x) + 0.06, y + 0.06, 0.13), 0.009, mats.blue));
      for (const s of [1, -1]) g.add(rod(V(X(x) + 0.06, y + 0.06, s * 0.13), V(X(x) + 0.03, y + 0.0, s * zr), 0.005, mats.steel));
      part(front ? 'susF_in' : 'susR_in', (front ? 'Front' : 'Rear') + ' inboard suspension', 'Suspension', front ? 'FL_sus' : 'RL_sus', g, [0, front ? 0.9 : 0.75, 0], null,
        { sub: true, desc: 'Rockers, corner dampers with coil springs, heave damper and anti-roll bar. The model uses the wheel rates, damping ratio and roll-stiffness split from Setup; this geometry is visual. Mass is counted in the corner suspension entries.' });
    }
  }

  /* ---------- floor ---------- */
  function buildFloor(b) {
    const fg = G(), hw = Tw / 2 - 0.2, y = 0.03, dep = MD.floorDepth, dA = MD.diffAngle;
    part('floor', AFref.FLOORS[b.floor].name, 'Aero', 'floor', fg, [0, -0.6, 0]);
    const fs = (id, n, g, ex, desc) => part(id, n, 'Aero', 'floor', g, ex, fg, { sub: true, parentId: 'floor', desc });
    const out = [[0.18 * L, 0.2], [0.26 * L, hw * 0.75], [0.33 * L, hw], [L - 0.62, hw], [L - 0.42, hw * 0.78], [L - 0.2, 0.46], [L - 0.12, 0.44]];
    const shape = out.map(p => [X(p[0]), p[1]]).concat(out.slice().reverse().map(p => [X(p[0]), -p[1]]));
    const pg = G(), fp = mk(plate(shape, 0.014, 0), mats.satin); fp.rotation.x = Math.PI / 2; fp.position.y = y; pg.add(fp);
    const edge = out.map(p => V(X(p[0]), y + 0.02, p[1])), bp = [], bn = [];
    for (const s of [1, -1]) { pg.add(mk(tube(edge.map(p => V(p.x, p.y, p.z * s)), 0.012, 64, 8), mats.C2));
      pg.add(mk(splinePlate([[X(0.5 * L), y + 0.01], [X(0.65 * L), y + 0.05], [X(L - 0.45), y + 0.06], [X(L - 0.42), y + 0.01]], 0.006, s * (hw - 0.01)), mats.C));
      for (let i = 0; i < 14; i++) { const t = 0.3 * L + i * (0.6 * L - 0.3) / 13; bp.push(V(X(t), y + 0.009, s * (hw - 0.05))); bn.push(V(0, 1, 0)); } }
    bolts(bp, bn, 0.006, pg, mats.ti);
    fs('floor_plate', 'Floor body and edge wings', pg, [0, 0, 0], 'Main floor with stiffened edge and edge wing. Load comes from the floor coefficient map.');
    const vg = G();
    if (b.floor !== 'flat') for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const zf = s * (0.16 + i * 0.1); vg.add(mk(splinePlate([[X(0.2 * L + i * 0.03), y], [X(0.24 * L + i * 0.03), y - 0.015 * dep], [X(0.4 * L), y - 0.025 * dep], [X(0.42 * L), y - 0.005], [X(0.4 * L), y]], 0.006, zf), mats.C)); }
    if (modern) for (const s of [1, -1]) for (let i = 0; i < 3; i++) vg.add(mk(splinePlate([[X(0.24 * L + i * 0.04), y + 0.01], [X(0.26 * L + i * 0.04), y + 0.18 - i * 0.03], [X(0.33 * L + i * 0.04), y + 0.16 - i * 0.03], [X(0.34 * L + i * 0.04), y + 0.01]], 0.005, s * (hw - 0.04 - i * 0.07), 0.001), mats.C));
    if (vg.children.length) fs('floor_fences', b.floor !== 'flat' ? 'Tunnel fences and floor vanes' : 'Floor vanes', vg, [0, -0.3, 0], 'Fences split the underfloor flow into the tunnels; depth follows the workshop tunnel-depth parameter.');
    const kg = G(), pk = mk(rbox(0.62 * L, 0.012, 0.3, 0.004), mats.plank); pk.position.set(X(0.5 * L), y - 0.012, 0); kg.add(pk);
    for (let i = 0; i < 5; i++) { const sk = mk(new T.CylinderGeometry(0.025, 0.025, 0.006, 20), mats.ti); sk.position.set(X(0.25 * L + i * 0.12 * L), y - 0.019, 0); kg.add(sk); }
    fs('floor_plank', 'Skid plank and titanium skids', kg, [0, -0.25, 0], 'Wear plank under the floor. Bottoming appears in the heave rig as bump-stop contact.');
    const dx0 = L - 0.15, dx1 = L + 0.35, dw = 0.46, rise = 0.24 * dA, dg = G();
    dg.add(mk(sheet((u, v) => V(X(dx0 + (dx1 - dx0) * u), y + rise * u * u + 0.04 * Math.sin(v * Math.PI) * u, (v - 0.5) * 2 * dw * (1 - 0.1 * u)), 28, 18), mats.C));
    for (let i = -2; i <= 2; i++) dg.add(mk(splinePlate([[X(dx0), y], [X(dx1), y + rise], [X(dx1), y + rise + 0.04], [X(dx0 + 0.1), y + 0.04]], 0.006, i * dw * 0.38), mats.C));
    const gur = mk(rbox(0.012, 0.02, dw * 1.8, 0.003), mats.C); gur.position.set(X(dx1), y + rise + 0.01, 0); dg.add(gur);
    fs('floor_diff', 'Diffuser, strakes and gurney', dg, [-0.35, 0.1, 0], 'Expansion ramp at the rear of the floor; angle follows the workshop diffuser parameter.');
    if (b.floor === 'skirt') { const sg = G(); for (const s of [1, -1]) { const sk = mk(rbox(0.5 * L, 0.05, 0.012, 0.004), mats.plank); sk.position.set(X(0.55 * L), y - 0.02, s * hw); sg.add(sk); } fs('floor_skirt', 'Sliding skirts', sg, [0, -0.2, 0], 'Seal the floor edges; raise the floor coefficient and its ride-height sensitivity.'); }
  }

  /* ---------- wings ---------- */
  function buildFrontWing(d) {
    const b = d.build, s = d.setup, sw = Math.min(Tw / 2 + 0.18, 0.99) * MD.fwSpan, fg = G();
    part('fw', AFref.WINGS[b.fw].name, 'Aero', 'fw', fg, [1.7, -0.05, 0]);
    const sub = (id, n, g, ex, desc) => part(id, n, 'Aero', 'fw', g, ex, fg, { sub: true, parentId: 'fw', desc });
    if (b.fw === 'fw_period') {
      const xle = modern ? -1.12 : -0.85, st = [], mg = G(); for (let i = 0; i <= 28; i++) { const z = -sw * 0.92 + i / 28 * 2 * sw * 0.92; st.push({ z, x: xle, y: 0.12, c: 0.3, a: 4 + (s.fwA - 10) * 0.8, th: 0.12, cam: 0.05 }); }
      mg.add(mk(wing(st), mats.C, 'wingEl')); sub('fw_main', 'Front wing blade', mg, [0.2, 0, 0], 'Single blade; incidence from Setup sets its coefficient.');
      for (const k of [1, -1]) { const eg = G(); eg.add(mk(plate([[X(xle) + 0.03, 0.04], [X(xle) - 0.36, 0.04], [X(xle) - 0.36, 0.2], [X(xle) + 0.03, 0.18]], 0.008, k * sw * 0.92, 0.002), mats.P, 'fwEnd')); sub(k > 0 ? 'fw_endL' : 'fw_endR', 'Front wing endplate (' + (k > 0 ? 'left' : 'right') + ')', eg, [0, 0, k * 0.3], 'Flat period endplate.'); }
      return;
    }
    const fo = modern ? 0 : 0.36, nEl = MD.fwEl, xle = -1.22 + fo, rise = az => 0.11 * sm(0.45 * sw, sw, az), mg = G();
    const ms = []; for (let i = 0; i <= 56; i++) { const z = -sw + i / 56 * 2 * sw, az = Math.abs(z); ms.push({ z, x: xle + 0.02 * sm(0.3, sw, az), y: 0.07 + 0.012 * sm(0, 0.25, az) + rise(az) * 0.25, c: 0.27 - 0.03 * sm(0.6 * sw, sw, az), a: 3 + 3 * sm(0.4 * sw, sw, az), th: 0.1, cam: 0.05 }); }
    mg.add(mk(wing(ms), mats.C, 'wingEl'));
    for (const k of [1, -1]) mg.add(strut(V(X(-0.96 + fo + (ST.nose === 'short' ? 0.2 : 0)), modern ? (ST.nose === 'high' ? 0.24 : ST.nose === 'droop' ? 0.14 : 0.17) : 0.24, k * 0.06), V(X(-1.0 + fo), 0.09, k * 0.07), 0.05, 0.008, mats.C));
    for (const k of [1, -1]) for (let i = 0; i < 3; i++) mg.add(mk(splinePlate([[X(xle) - 0.02, 0.06], [X(xle) - 0.24, 0.055], [X(xle) - 0.24, 0.035], [X(xle) - 0.02, 0.045]], 0.004, k * (0.3 + i * 0.12)), mats.C));
    sub('fw_main', 'Front wing main plane, pylons and strakes', mg, [0.25, -0.05, 0], 'Main plane spanning the car with a standardized centre section.');
    const flg = G();
    for (let k = 1; k < nEl; k++) for (const side of [1, -1]) {
      const st = []; for (let i = 0; i <= 32; i++) { const az = 0.22 + i / 32 * (sw - 0.22), c = Math.max(0.07, 0.17 - 0.025 * k) - 0.02 * sm(0.7 * sw, sw, az);
        let xk = xle + 0.22; for (let j = 1; j < k; j++) xk += Math.max(0.07, 0.17 - 0.025 * j) * 0.72;
        st.push({ z: side * az, x: xk + 0.02 * sm(0.3, sw, az), y: 0.09 + 0.032 * k + rise(az) * (0.55 + 0.45 * k / nEl), c, a: 6 + k * 8 + (s.fwA - 12) * 0.9 + 6 * sm(0.5 * sw, sw, az), th: 0.1, cam: 0.07 }); }
      if (side < 0) st.reverse(); flg.add(mk(wing(st), mats.C, 'wingEl'));
    }
    for (const k of [1, -1]) { const adj = mk(rbox(0.05, 0.03, 0.02, 0.006), b.fw === 'fw_active' ? mats.dark : mats.alu); adj.position.set(X(xle) - 0.32, 0.16, k * 0.24); flg.add(adj); }
    sub('fw_flaps', (nEl - 1) + ' flap elements' + (b.fw === 'fw_active' ? ' with actuators' : ' and adjusters'), flg, [0.1, 0.12, 0], 'Flap angle follows front wing incidence; element count is a workshop parameter.');
    const xe = X(xle) + 0.04, xr = X(xle) - 0.62;
    for (const k of [1, -1]) { const eg = G();
      eg.add(mk(splinePlate([[xe, 0.02], [xe - 0.02, 0.16], [xe - 0.2, 0.27], [xr + 0.1, 0.33], [xr, 0.3], [xr, 0.02]], 0.01, k * sw, 0.003), mats.P, 'fwEnd'));
      eg.add(mk(plate([[xe, 0.015], [xr, 0.015], [xr, 0.025], [xe, 0.025]], 0.14, k * (sw - 0.07)), mats.C));
      eg.add(mk(wing([{ z: k * (sw + 0.005), x: xle + 0.1, y: 0.2, c: 0.12, a: 10, th: 0.12, cam: 0.05 }, { z: k * (sw + 0.07), x: xle + 0.12, y: 0.21, c: 0.08, a: 12, th: 0.12, cam: 0.05 }]), mats.C));
      eg.add(mk(splinePlate([[xr + 0.05, 0.02], [xr + 0.2, 0.1], [xr + 0.25, 0.09], [xr + 0.1, 0.02]], 0.006, k * (sw - 0.03)), mats.C));
      const ep = mk(new T.PlaneGeometry(0.22, 0.05), mats.spB); ep.position.set(xe - 0.32, 0.12, k * (sw + 0.0065)); if (k < 0) ep.rotation.y = Math.PI; eg.add(ep);
      const bp = [], bn = []; for (let i = 0; i < 6; i++) { bp.push(V(xe - 0.05 - i * 0.1, 0.03, k * (sw + 0.006))); bn.push(V(0, 0, k)); } bolts(bp, bn, 0.005, eg, mats.ti);
      sub(k > 0 ? 'fw_endL' : 'fw_endR', 'Front wing endplate, footplate and canard (' + (k > 0 ? 'left' : 'right') + ')', eg, [0, 0.05, k * 0.4], 'Manages the tire wake. Effect is inside the front wing coefficient map.'); }
  }
  function buildRearWing(d) {
    const b = d.build, s = d.setup, period = b.rw === 'rw_period', low = b.rw === 'rw_low', sr = (period ? 0.55 : 0.5) * MD.rwSpan, yb = period ? 1.05 : 0.8, rc = MD.rwChord;
    const c1 = (low ? 0.28 : 0.34) * rc, c2 = (low ? 0.15 : 0.22) * rc, a1 = (low ? 3 : 6) + (s.rwA - 14) * 0.5, a2 = (low ? 14 : 26) + (s.rwA - 14) * 1.3, xm = L + 0.05, rg = G();
    part('rw', AFref.WINGS[b.rw].name, 'Aero', 'rw', rg, [-1.6, 0.9, 0]);
    const sub = (id, n, g, ex, desc) => part(id, n, 'Aero', 'rw', g, ex, rg, { sub: true, parentId: 'rw', desc });
    const el = (c, a, xle, y0, dip) => { const st = []; for (let i = 0; i <= 40; i++) { const z = -sr + i / 40 * 2 * sr; st.push({ z, x: xle, y: y0 - dip * (1 - (z / sr) ** 2), c, a, th: 0.11, cam: 0.07 }); } return mk(wing(st), mats.C, 'wingEl'); };
    const mg = G(); mg.add(el(c1, a1, xm, yb, period ? 0 : 0.025)); sub('rw_main', 'Rear wing main plane', mg, [0, 0.05, 0], 'Main element; span and chord are workshop parameters.');
    if (!period) { const fg = G(); fg.add(el(c2, a2, xm + c1 * 0.82, yb + 0.06, 0.03)); const pod = mk(rbox(0.1, 0.035, 0.05, 0.015), mats.dark); pod.position.set(X(xm) - c1 * 0.8, yb + 0.12, 0); fg.add(pod);
      sub('rw_flap', 'Rear wing flap' + (b.rw === 'rw_active' ? ' and mode actuator' : ' and actuator pod'), fg, [-0.15, 0.25, 0], 'Flap angle follows rear wing incidence. Active wings switch to low drag on straights.'); }
    const ex0 = X(xm) + 0.05, ex1 = X(xm) - (period ? 0.5 : 0.72) * Math.max(1, rc * 0.9);
    for (const k of [1, -1]) { const eg = G();
      eg.add(mk(splinePlate(period ? [[ex0, yb - 0.08], [ex0, yb + 0.12], [ex1, yb + 0.14], [ex1, yb - 0.08]] : [[ex0 - 0.04, 0.42], [ex0, 0.7], [ex0 - 0.02, 0.98], [ex1 + 0.15, 1.0], [ex1, 0.95], [ex1, 0.42], [ex1 + 0.12, 0.33]], 0.012, k * (sr + 0.006), 0.003), mats.P, 'rwEnd'));
      const pl = mk(new T.PlaneGeometry(0.4, 0.09), mats.spC); pl.position.set((ex0 + ex1) / 2 - 0.02, period ? yb + 0.03 : 0.62, k * (sr + 0.0135)); if (k < 0) pl.rotation.y = Math.PI; eg.add(pl);
      if (!period) for (let i = 0; i < 6; i++) { const sl = mk(rbox(0.16, 0.008, 0.014, 0.003), mats.hole); sl.position.set(ex1 + 0.1, 0.94 - i * 0.028, k * (sr + 0.006)); sl.rotation.z = 0.35; eg.add(sl); }
      const bp = [], bn = []; for (let i = 0; i < 5; i++) { bp.push(V(ex0 - 0.04 - i * 0.07, yb + 0.02 - i * 0.004, k * (sr + 0.013))); bn.push(V(0, 0, k)); } bolts(bp, bn, 0.005, eg, mats.ti);
      sub(k > 0 ? 'rw_endL' : 'rw_endR', 'Rear wing endplate (' + (k > 0 ? 'left' : 'right') + ')', eg, [0, 0, k * 0.35], 'Endplate with louvres and sponsor panel.'); }
    const pg = G();
    if (period) { for (const k of [1, -1]) pg.add(strut(V(X(xm) - 0.12, yb - 0.02, k * 0.22), V(X(L - 0.1), 0.42, k * 0.16), 0.05, 0.012, mats.steel)); sub('rw_pylon', 'Wing struts', pg, [0, -0.2, 0], 'Tall period struts.'); }
    else { for (const k of [1, -1]) pg.add(mk(splinePlate([[X(L + 0.22), 0.36], [X(L + 0.28), 0.6], [X(L + 0.26), 0.86], [X(L + 0.18), 0.92], [X(L + 0.14), 0.88], [X(L + 0.2), 0.84], [X(L + 0.22), 0.6], [X(L + 0.16), 0.36]], 0.018, k * 0.045, 0.004), mats.C));
      sub('rw_pylon', 'Swan-neck pylons', pg, [0.1, -0.25, 0], 'Hang the wing from its upper surface to keep the suction side clean.');
      const bg = G(); for (const yy of [0.4, 0.46]) { const st = []; for (let i = 0; i <= 18; i++) { const z = -0.42 * MD.rwSpan + i / 18 * 0.84 * MD.rwSpan; st.push({ z, x: L + 0.18 + (yy - 0.4) * 1.2, y: yy, c: 0.14, a: 8 + (yy - 0.4) * 300, th: 0.12, cam: 0.06 }); } bg.add(mk(wing(st), mats.C, 'wingEl')); }
      sub('rw_beam', 'Beam wing', bg, [-0.2, -0.35, 0], 'Lower wing that links the diffuser and main wing flows. Inside the rear wing coefficient.'); }
  }
  function buildWings(d) {
    buildFrontWing(d); buildRearWing(d); wingState = d.setup.fwA + '|' + d.setup.rwA;
    const bal = G(); for (let i = 0; i < 3; i++) { const p = mk(rbox(0.28, 0.016, 0.2, 0.004), mats.tung); p.position.y = 0.048 + i * 0.018; bal.add(p); }
    bal.position.x = X(d.setup.ballastX * L); part('ballast', 'Tungsten ballast', 'Ballast', 'ballast', bal, [0, -0.35, 1.3]);
  }
  function dropPart(id) {
    const fam = parts.filter(p => p.id === id || p.parentId === id); const top = parts.find(p => p.id === id); if (!top) return;
    top.obj.traverse(o => { if (o.isMesh) { o.geometry.dispose(); const i = meshes.indexOf(o); if (i >= 0) meshes.splice(i, 1); } });
    top.obj.parent.remove(top.obj); for (const p of fam) parts.splice(parts.indexOf(p), 1);
  }
  function rebuildWings(d) {
    const hid = {}; for (const p of parts) if (/^(fw|rw)/.test(p.id)) hid[p.id] = p.hidden;
    dropPart('fw'); dropPart('rw'); buildFrontWing(d); buildRearWing(d); wingState = d.setup.fwA + '|' + d.setup.rwA;
    for (const p of parts) if (hid[p.id]) setHidden(p.id, true);
    setExplode(explode); applyLivery(liv); if (sel) select(sel); setXray(xray); applyEnvProfile(envName); csDirty = true; hfDirty = true;
  }

  /* ---------- corners ---------- */
  function buildCorners(b, ty) {
    const mod = b.tires === 'mod18', rimR = mod ? 0.229 : 0.165, wF = mod ? 0.305 : 0.25, wR = mod ? 0.405 : 0.43;
    builtCompound = def.setup.compound;
    const swF = sidewallTex(def.setup.compound, mod ? '305/670 R18' : '9.0/20.0-13'), swR = sidewallTex(def.setup.compound, mod ? '405/670 R18' : '16.0/26.0-13'); lifeTex.push(swF, swR);
    mats.swF = material({ side: T.DoubleSide, color: 0xffffff, map: swF, roughness: 0.82, metalness: 0, normalMap: tex.rubberN, normalScale: new T.Vector2(0.3, 0.3) });
    mats.swR = material({ side: T.DoubleSide, color: 0xffffff, map: swR, roughness: 0.82, metalness: 0, normalMap: tex.rubberN, normalScale: new T.Vector2(0.3, 0.3) }); mats.swF.userData.temp = mats.swR.userData.temp = true;
    const flip = m => { const c = m.clone(); c.map = m.map.clone(); c.map.wrapS = T.RepeatWrapping; c.map.repeat.x = -1; c.map.needsUpdate = true; c.userData.temp = true; allMats.push(c); lifeTex.push(c.map); return c; };
    mats.swFm = flip(mats.swF); mats.swRm = flip(mats.swR);
    const corner = (c, x, s, rr, wid, front) => {
      const g = G(); g.position.set(X(x), 0, s * (Tw / 2)); root.add(g);
      const cs = (id, n, o, ex, parent, desc, key) => part(c + id, n + ' ' + c, 'Corners', key || (c + '_tire'), o, ex, parent, { sub: true, parentId: c + (id === '_rim' ? '_tire' : id === '_push' ? '_sus' : '_brake'), desc });
      const tp = G(), tw = G(); tw.position.y = rr; tp.add(tw);
      const hw = wid / 2, sh = rr - 0.03;
      const tread = [[sh, -hw], [rr - 0.006, -hw + 0.02], [rr, -hw + 0.05], [rr, hw - 0.05], [rr - 0.006, hw - 0.02], [sh, hw]].map(p => new T.Vector2(p[0], p[1]));
      const tm = mk(new T.LatheGeometry(tread, 96), mats.tire); tm.rotation.x = Math.PI / 2; tw.add(tm);
      for (const side of [1, -1]) { const prof = []; for (let i = 0; i <= 12; i++) { const t = i / 12, r = rimR + 0.012 + (sh - rimR - 0.012) * t, h = side * hw * (0.86 + 0.14 * t + 0.06 * Math.sin(Math.PI * t)); prof.push(new T.Vector2(r, h)); }
        if (side < 0) prof.reverse(); const swm = mk(new T.LatheGeometry(prof, 96), side > 0 ? (front ? mats.swF : mats.swR) : (front ? mats.swFm : mats.swRm)); swm.rotation.x = Math.PI / 2; tw.add(swm); }
      part(c + '_tire', 'Tire ' + c, 'Corners', c + '_tire', tp, [front ? 0.25 : -0.25, 0, s * 1.5], g); wheelsSpin.push(tw);
      const rg = G();
      const barrel = mk(new T.CylinderGeometry(rimR, rimR, wid * 0.9, 56, 1, true), mats.rim, 'rim'); barrel.rotation.x = Math.PI / 2; rg.add(barrel);
      for (const side of [1, -1]) { const fl = mk(new T.TorusGeometry(rimR + 0.006, 0.008, 8, 56), mats.rim, 'rim'); fl.position.z = side * wid * 0.45; rg.add(fl); }
      const face = new T.Shape(); face.absarc(0, 0, rimR * 0.98, 0, Math.PI * 2, false); const rs2 = ST.rim, ns = rs2 === 'disc' ? 0 : rs2 === 'spoke6' ? 6 : rs2 === 'lattice' ? 18 : 10;
      if (rs2 === 'lattice') for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, h = new T.Path(); h.absarc(Math.cos(a) * rimR * 0.5, Math.sin(a) * rimR * 0.5, rimR * 0.1, 0, Math.PI * 2, true); face.holes.push(h); }
      for (let i = 0; i < (rs2 === 'lattice' ? 18 : ns); i++) { if (rs2 === 'lattice') { const a = (i + 0.5) / 18 * Math.PI * 2, h = new T.Path(); h.absarc(Math.cos(a) * rimR * 0.78, Math.sin(a) * rimR * 0.78, rimR * 0.12, 0, Math.PI * 2, true); face.holes.push(h); continue; } const a0 = i / ns * Math.PI * 2 + 0.12, a1 = (i + 1) / ns * Math.PI * 2 - 0.12, h = new T.Path(); h.moveTo(Math.cos(a0) * rimR * 0.9, Math.sin(a0) * rimR * 0.9); h.absarc(0, 0, rimR * 0.9, a0, a1, false); h.lineTo(Math.cos((a0 + a1) / 2) * rimR * 0.36, Math.sin((a0 + a1) / 2) * rimR * 0.36); h.closePath(); face.holes.push(h); }
      const fm = mk(new T.ExtrudeGeometry(face, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 2, curveSegments: 48 }), mats.rim, 'rim'); fm.position.z = s * (wid * 0.3) - 0.009; rg.add(fm);
      const nut = mk(new T.CylinderGeometry(0.045, 0.045, 0.05, 6), mats.alu); nut.rotation.x = Math.PI / 2; nut.position.z = s * (wid * 0.33 + 0.02); rg.add(nut);
      const pin = mk(new T.TorusGeometry(0.03, 0.004, 6, 16, Math.PI), mats.red); pin.position.z = s * (wid * 0.33 + 0.046); rg.add(pin);
      const valve = mk(new T.CylinderGeometry(0.004, 0.004, 0.03, 8), mats.alu); valve.position.set(0, rimR * 0.75, s * wid * 0.33); valve.rotation.x = Math.PI / 2; rg.add(valve);
      const lp = [], ln = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; lp.push(V(Math.cos(a) * (rimR - 0.006), Math.sin(a) * (rimR - 0.006), s * wid * 0.46)); ln.push(V(0, 0, s)); } bolts(lp, ln, 0.004, rg, mats.ti);
      if (MD.covers) { const cv = mk(new T.CircleGeometry(rimR * 0.97, 56), mats.C2); cv.position.z = s * (wid * 0.3 + 0.025); if (s < 0) cv.rotation.y = Math.PI; rg.add(cv); }
      tw.add(rg); cs('_rim', 'Wheel rim and nut', rg, [0, 0, s * 0.3], tw, 'Forged rim with centre-lock nut, retention pin, valve and lip bolts' + (MD.covers ? ', plus aero cover.' : '.'), c + '_tire');
      const bg = G(); part(c + '_brake', 'Brake assembly ' + c, 'Corners', c + '_brake', bg, [0, 0.1, s * 0.95], g);
      const dg = G(), dR = rimR * (mod ? 0.8 : 0.85) * MD.discSize; dg.position.set(0, rr, -s * wid * 0.12);
      const disc = mk(new T.CylinderGeometry(dR, dR, 0.032, 72), [mats.discE, mats.discF, mats.discF]); disc.rotation.x = Math.PI / 2; dg.add(disc);
      const bell = mk(new T.CylinderGeometry(dR * 0.45, dR * 0.5, 0.06, 36), mats.alu); bell.rotation.x = Math.PI / 2; bell.position.z = s * 0.03; dg.add(bell);
      const dp = [], dn = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; dp.push(V(Math.cos(a) * dR * 0.47, Math.sin(a) * dR * 0.47, s * 0.062)); dn.push(V(0, 0, s)); } bolts(dp, dn, 0.005, dg, mats.ti);
      bg.add(dg); wheelsSpin.push(dg); cs('_disc', 'Brake disc and bell', dg, [0, 0, s * 0.15], bg, 'Drilled-edge disc on an alloy bell. Glows with the modeled disc temperature in replay; diameter is a workshop parameter.', c + '_brake');
      const clg = G(), cal = mk(rbox(0.11, 0.2, 0.07, 0.025), mats.A, 'caliper'); cal.position.set((front ? -1 : 1) * dR * 0.82, rr + dR * 0.3, -s * wid * 0.12); cal.rotation.z = (front ? 1 : -1) * 0.45; clg.add(cal);
      const clab = mk(new T.PlaneGeometry(0.09, 0.03), mats.apexLabel); clab.position.copy(cal.position); clab.position.z += s * 0.0355; clab.rotation.z = cal.rotation.z + Math.PI / 2; if (s < 0) clab.rotation.y = Math.PI; clg.add(clab);
      clg.add(mk(tube([cal.position.clone().add(V(0, 0.08, -s * 0.03)), V(0.05, rr + 0.25, -s * (wid / 2 + 0.06)), V(0.1, 0.45, -s * (Tw / 2 - 0.25))], 0.004, 24, 6), mats.steel));
      cs('_caliper', 'Brake caliper and line', clg, [0, 0.12, -s * 0.05], bg, 'Six-piston monobloc caliper with hydraulic line.', c + '_brake');
      const dug = G(), drum = mk(new T.CylinderGeometry(rimR * 0.92, rimR * 0.92, wid * 0.36, 48, 1, true), mats.C2); drum.rotation.x = Math.PI / 2; drum.position.set(0, rr, -s * wid * 0.28); dug.add(drum);
      if (mod) for (let i = 0; i < 3; i++) { const wl = mk(rbox(0.12, 0.006, 0.05, 0.002), mats.C); wl.position.set(0.06, rr + rimR * 0.92 + 0.004 + i * 0.012, -s * (wid * 0.3 + i * 0.02)); dug.add(wl); }
      const scoop = mk(rbox(0.1, 0.1, 0.06, 0.02), mats.C2); scoop.position.set(front ? 0.12 : -0.12, rr - 0.08, -s * (wid / 2 + 0.05)); dug.add(scoop);
      cs('_duct', 'Brake duct and drum', dug, [0, 0, -s * 0.12], bg, 'Cooling inlet and drum. Duct size is a setup choice that trades cooling for drag.', c + '_brake');
      const ug = G(), up = mk(rbox(0.09, 0.32, 0.06, 0.02), mats.alu); up.position.set(0, rr, -s * (wid / 2 + 0.05)); ug.add(up);
      const hub = mk(new T.CylinderGeometry(0.05, 0.05, 0.1, 24), mats.steel); hub.rotation.x = Math.PI / 2; hub.position.set(0, rr, -s * (wid / 2)); ug.add(hub);
      if (front) { const arm = mk(rbox(0.12, 0.03, 0.03, 0.01), mats.alu); arm.position.set(-0.07, rr - 0.02, -s * (wid / 2 + 0.07)); ug.add(arm); }
      ug.add(mk(tube([V(0.02, rr + 0.1, -s * (wid / 2 + 0.08)), V(0.06, rr + 0.18, -s * (wid / 2 + 0.12)), V(0.1, 0.4, -s * (Tw / 2 - 0.25))], 0.003, 20, 5), mats.black));
      part(c + '_upr', 'Upright and hub ' + c, 'Corners', c + '_upr', ug, [0, 0.25, s * 0.6], g);
      const sg = G(), inZ = -s * (Tw / 2 - (front ? 0.19 : 0.17)), oz = -s * (wid / 2 + 0.06), dz = front ? 0.17 : 0.14;
      for (const [yi, yo] of [[0.44, rr + 0.14], [0.2, rr - 0.15]]) { const o = V(0, yo, oz); sg.add(strut(V(dz, yi, inZ), o, 0.028, 0.009, mats.C)); sg.add(strut(V(-dz, yi, inZ), o, 0.028, 0.009, mats.C));
        for (const p of [V(dz, yi, inZ), V(-dz, yi, inZ)]) { const cl = mk(new T.CylinderGeometry(0.012, 0.012, 0.03, 10), mats.ti); cl.position.copy(p); sg.add(cl); } }
      sg.add(strut(V(front ? -0.08 : 0.08, rr, oz), V(front ? -0.08 : 0.1, 0.32, inZ), 0.02, 0.008, mats.C));
      part(c + '_sus', 'Wishbones and ' + (front ? 'track rod ' : 'toe link ') + c, 'Corners', c + '_sus', sg, [0, 0.45, s * 0.35], g);
      const pr = G(); pr.add(strut(front ? V(0.02, rr - 0.12, oz * 0.97) : V(0.02, rr + 0.12, oz * 0.97), front ? V(0.06, 0.42, inZ * 0.97) : V(0.06, 0.18, inZ * 0.9), 0.02, 0.012, mats.ti));
      if (!front) { pr.add(rod(V(0, rr, inZ * 0.85), V(0, rr, oz), 0.022, mats.steel)); for (const f of [0.82, 1.02]) { const boot = mk(new T.CylinderGeometry(0.035, 0.042, 0.08, 18), mats.black); boot.rotation.x = Math.PI / 2; boot.position.set(0, rr, inZ * f + (f > 1 ? -0 : 0)); pr.add(boot); } }
      cs('_push', front ? 'Pushrod' : 'Pullrod and driveshaft', pr, [0, 0.2, s * 0.1], sg, front ? 'Pushrod to the inboard rocker.' : 'Pullrod to the inboard rocker; driveshaft with CV boots.', c + '_sus');
    };
    corner('FL', 0, 1, Rw, wF, true); corner('FR', 0, -1, Rw, wF, true); corner('RL', L, 1, Rw, wR, false); corner('RR', L, -1, Rw, wR, false);
  }
  function buildExperimental(b, ty) {
    if (b.fan) { const fan = G(); const sh = mk(new T.CylinderGeometry(0.25, 0.25, 0.1, 48, 1, true), mats.C2); sh.rotation.z = Math.PI / 2; fan.add(sh);
      const blades = G(); for (let i = 0; i < 9; i++) { const bl = mk(rbox(0.012, 0.21, 0.06, 0.004), mats.ti); bl.position.y = 0.11; bl.rotation.y = 0.5; const gg = G(); gg.add(bl); gg.rotation.x = i * Math.PI * 2 / 9; blades.add(gg); }
      const hub = mk(new T.CylinderGeometry(0.05, 0.05, 0.08, 24), mats.alu); hub.rotation.z = Math.PI / 2; blades.add(hub); fan.add(blades); fanRot = blades;
      const grille = mk(new T.RingGeometry(0.05, 0.25, 48, 1), mats.hole); grille.rotation.y = Math.PI / 2; grille.position.x = -0.051; fan.add(grille);
      fan.position.set(X(L + 0.24), 0.3, 0); part('fan', 'Suction fan unit', 'Experimental', 'fan', fan, [-1.6, -0.2, 0]); }
    if (b.six) { const sg = G(); for (const s of [1, -1]) { const t2 = G(); const tm = mk(new T.CylinderGeometry(0.25, 0.25, 0.22, 48), mats.tire); tm.rotation.x = Math.PI / 2; t2.add(tm); const rm = mk(new T.CylinderGeometry(0.15, 0.15, 0.225, 36), mats.rim, 'rim'); rm.rotation.x = Math.PI / 2; t2.add(rm); t2.position.set(X(0.62), 0.25, s * Tw / 2); sg.add(t2); }
      part('six', 'Second front axle pair (visual only, unevaluated)', 'Experimental', 'six', sg, [0, 0, 0]); }
  }
  function buildDecals(bp) {
    if (!HAS.decal) return;
    const P = id => parts.find(p => p.id === id).obj;
    try {
      decal(bp.nose, V(X(modern ? -0.5 : -0.35), modern ? 0.37 : 0.42, 0), V(0, 1, 0), [0.26, 0.17, 0.3], tex.num, 0, P('nose'), V(1, 0, 0));
      for (const s of [1, -1]) {
        decal(bp[s > 0 ? 'podL' : 'podR'], V(X(0.44 * L), modern ? 0.37 : 0.29, s * (modern ? 0.69 : 0.62)), V(0, 0, s), [0.6, 0.11, 0.3], tex.team, 0, P(s > 0 ? 'podL' : 'podR'));
        if (modern) { decal(bp.cover, V(X(0.62 * L), 0.66, s * 0.26), V(0, 0.2, s).normalize(), [0.42, 0.09, 0.3], tex.spA, 0, P('cover'));
          decal(bp.tub, V(X(0.12 * L), 0.36, s * 0.2), V(0, 0, s), [0.32, 0.07, 0.25], tex.spB, 0, P('tub'));
          decal(bp.tub, V(X(0.26 * L), 0.45, s * 0.29), V(0, 0, s), [0.12, 0.06, 0.2], tex.rescue, 0, P('tub')); }
      }
    } catch (e) { console.warn('decals skipped', e); }
    if (modern && ST.cover === 'fin') for (const s of [1, -1]) { const fin = P('cover'); const pl = new T.Mesh(new T.PlaneGeometry(0.3, 0.19), mats.finNum); pl.position.set(X(0.72 * L), 0.79, s * 0.0095); pl.userData.partId = 'cover'; if (s < 0) pl.rotation.y = Math.PI; fin.add(pl); decals.push({ me: pl, part: fin }); }
  }

  /* ---------------- setup reflected in geometry ---------------- */
  function applySetup(d) {
    def = d; const s = d.setup;
    if (wingState !== s.fwA + '|' + s.rwA) rebuildWings(d);
    if (builtCompound !== s.compound && mats.swF) { const mod = d.build.tires === 'mod18'; const a = sidewallTex(s.compound, mod ? '305/670 R18' : '9.0/20.0-13'), b = sidewallTex(s.compound, mod ? '405/670 R18' : '16.0/26.0-13'); mats.swF.map.dispose(); mats.swR.map.dispose(); mats.swF.map = a; mats.swR.map = b; mats.swF.needsUpdate = mats.swR.needsUpdate = true; for (const [m, src] of [[mats.swFm, a], [mats.swRm, b]]) { const c = src.clone(); c.wrapS = T.RepeatWrapping; c.repeat.x = -1; c.needsUpdate = true; m.map = c; m.needsUpdate = true; } builtCompound = s.compound; }
    const bp = parts.find(p => p.id === 'ballast'); if (bp) { bp.obj.position.x = X(s.ballastX * L); bp.base.p.x = bp.obj.position.x; bp.obj.visible = s.ballast > 0 && !bp.hidden; }
    setRide(s.hF, s.hR); dirty = true;
  }
  function setRide(hF, hR) { if (!sprung) return; const ref = 0.035, f = hF / 1000, r = hR / 1000; sprung.position.y = (f + r) / 2 - ref - 0.012; sprung.rotation.z = Math.atan((r - f) / L); csDirty = true; hfDirty = true; dirty = true; }

  /* ---------------- livery ---------------- */
  function applyLivery(lv) {
    if (!lv) return; liv = lv;
    const fin = { gloss: [0.16, 0.05, 1, 0.03], satin: [0.42, 0.05, 0.5, 0.25], matte: [0.78, 0.02, 0, 0.5], metallic: [0.3, 0.7, 1, 0.03] }[lv.finish] || [0.16, 0.05, 1, 0.03];
    for (const m of [mats.body, mats.P, mats.S, mats.A]) { m.roughness = fin[0]; m.metalness = fin[1]; m.clearcoat = fin[2]; m.clearcoatRoughness = fin[3]; m.normalMap = lv.finish === 'metallic' ? tex.flakeN : null; m.normalScale = new T.Vector2(0.15, 0.15); m.needsUpdate = true; }
    mats.body.normalMap = lv.finish === 'metallic' ? tex.flakeN : null;
    for (const [k, c] of [['P', lv.primary], ['S', lv.secondary], ['A', lv.accent]]) mats[k].color.set(c).convertSRGBToLinear();
    mats.rim.color.set(lv.rim).convertSRGBToLinear(); mats.P.color.set(lv.primary).convertSRGBToLinear(); if (mats.suit) mats.suit.color.set(lv.primary).convertSRGBToLinear().multiplyScalar(0.55);
    paintBody(lv);
    const zones = { split: { fwEnd: 'A', rwEnd: 'S', fin: 'S', halo: 'C2', mirror: 'S' }, solid: { fwEnd: 'P', rwEnd: 'P', fin: 'P', halo: 'C2', mirror: 'P' }, tipped: { fwEnd: 'A', rwEnd: 'A', fin: 'S', halo: 'A', mirror: 'A' }, reverse: { fwEnd: 'P', rwEnd: 'P', fin: 'P', halo: 'S', mirror: 'P' }, carbon: { fwEnd: 'A', rwEnd: 'A', fin: 'A', halo: 'C2', mirror: 'C2' } }[lv.scheme] || {};
    for (const me of meshes) { const z = me.userData.zone; if (!z || !zones[z]) continue; const m = mats[zones[z]]; me.userData.orig = m; if (!me.userData.selMat && !xrayApplies(me)) me.material = m; }
    const word = (t, txt) => { const g = t.image.getContext('2d'), w = t.image.width, h = t.image.height; g.clearRect(0, 0, w, h); g.font = `700 ${Math.round(h * 0.6)}px "Saira Semi Condensed", Arial Narrow, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(8,10,14,.45)'; g.strokeText(txt, w / 2, h / 2 + 4); g.fillStyle = lv.numColor; g.fillText(txt, w / 2, h / 2 + 4); t.needsUpdate = true; };
    word(tex.spA, (lv.sp1 || 'VOLTARC').toUpperCase().slice(0, 14)); word(tex.spB, (lv.sp2 || 'HALCYON').toUpperCase().slice(0, 14)); word(tex.spC, (lv.sp3 || 'NORTHWAKE').toUpperCase().slice(0, 14));
    if (tex.num) { const g = tex.num.image.getContext('2d'); g.clearRect(0, 0, 256, 160); g.font = '700 128px "Saira Semi Condensed", Arial Narrow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 9; g.strokeStyle = 'rgba(8,10,14,.75)'; g.lineJoin = 'round'; g.strokeText(lv.number, 128, 86); g.fillStyle = lv.numColor; g.fillText(lv.number, 128, 86); tex.num.needsUpdate = true;
      const t = tex.team.image.getContext('2d'); t.clearRect(0, 0, 1024, 160); t.font = '600 104px "Saira Semi Condensed", Arial Narrow, sans-serif'; t.textAlign = 'center'; t.textBaseline = 'middle'; t.fillStyle = lv.numColor; t.fillText(lv.team.toUpperCase().slice(0, 18), 512, 86); tex.team.needsUpdate = true; }
    dirty = true;
  }

  /* ---------------- inspection ---------------- */
  const XRAY_PARTS = ['tub', 'nose', 'podL', 'podR', 'cover'];
  function xrayApplies(me) { return xray && XRAY_PARTS.includes(me.userData.partId); }
  function setExplode(e) { explode = e; for (const p of parts) p.obj.position.copy(p.base.p).addScaledVector(p.ex, e); if (root) root.position.y = e * 0.7; csDirty = true; dirty = true; }
  function setXray(on) { xray = on; for (const me of meshes) me.material = xrayApplies(me) ? mats.glass : (me.userData.selMat || me.userData.orig); for (const d of decals) d.me.visible = !(on && XRAY_PARTS.includes(d.me.userData.partId)); dirty = true; }
  function setSection(on, v) { sectionOn = on; clip.constant = v; const planes = on ? [clip] : []; for (const m of allMats) if (!m.userData.noClip) m.clippingPlanes = planes; for (const me of meshes) if (me.userData.selMat) [].concat(me.userData.selMat).forEach(m => m.clippingPlanes = planes); dirty = true; }
  function select(id) {
    for (const me of meshes) if (me.userData.selMat) { [].concat(me.userData.selMat).forEach(m => m.dispose()); me.userData.selMat = null; me.material = xrayApplies(me) ? mats.glass : me.userData.orig; }
    sel = id; const p = parts.find(q => q.id === id);
    if (p) p.obj.traverse(o => { if (o.isMesh && meshes.includes(o) && !xrayApplies(o)) { const cl = m => { const c = m.clone(); c.emissive = new T.Color(0x45d6e6); c.emissiveIntensity = 0.28; c.clippingPlanes = sectionOn ? [clip] : []; return c; };
      const sm2 = Array.isArray(o.userData.orig) ? o.userData.orig.map(cl) : cl(o.userData.orig); o.userData.selMat = sm2; o.material = sm2; } });
    dirty = true;
  }
  function setHidden(id, h) { const p = parts.find(q => q.id === id); if (p) { p.hidden = h; p.obj.visible = !h && !(p.id === 'ballast' && def.setup.ballast <= 0); } csDirty = true; dirty = true; }
  function isolate(id) { const p = parts.find(q => q.id === id), keep = new Set(); if (p) p.obj.traverse(o => keep.add(o)); for (const me of meshes) me.visible = !p || keep.has(me); for (const d of decals) d.me.visible = !p || keep.has(d.me); csDirty = true; hfDirty = true; dirty = true; }
  function invariant() { const e = explode; setExplode(0); let err = 0; for (const p of parts) err = Math.max(err, p.obj.position.distanceTo(p.base.p)); setExplode(e); return err; }

  /* ---------------- camera ---------------- */
  const BOOK = {
    showroom: { th: 0.82, ph: 1.22, r: 9.0, t: [0.35, 0.36, 0] }, side: { th: Math.PI / 2, ph: 1.5, r: 9.2, t: [0.35, 0.45, 0] }, top: { th: Math.PI / 2, ph: 0.02, r: 10.5, t: [0.35, 0, 0] },
    front: { th: 0.02, ph: 1.42, r: 7.2, t: [0.35, 0.42, 0] }, rear: { th: Math.PI - 0.7, ph: 1.25, r: 8.0, t: [0.35, 0.45, 0] }, under: { th: 0.9, ph: 2.55, r: 6.4, t: [0.35, 0.1, 0] },
    tunnel: { th: 1.05, ph: 1.28, r: 10.5, t: [0.2, 0.5, 0] }, engine: { th: 1.95, ph: 0.8, r: 3.0, t: [-0.6, 0.45, 0] }, cockpit: { th: 0.45, ph: 0.85, r: 2.3, t: [0.62, 0.55, 0] }, corner: { th: 0.55, ph: 1.32, r: 2.2, t: [1.8, 0.35, 0.8] }, driver: { th: 0.62, ph: 1.2, r: 1.55, t: [0, 0.6, 0.05] }
  };
  function goCam(k) { const b = BOOK[k]; if (!b) return; cam.anim = { from: { th: cam.th, ph: cam.ph, r: cam.r, t: cam.tgt.clone() }, to: { th: b.th, ph: b.ph, r: b.r * (1 + explode * 0.35), t: V(...b.t).add(V(k === 'corner' ? L / 2 - 1.8 : k === 'driver' ? X(0.36 * L) : 0, k === 'driver' && !modern ? -0.08 : 0, 0)).add(V(0, explode * (k === 'engine' ? 1.5 : 0.8), 0)) }, t0: performance.now(), d: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 800 }; }
  function bindControls() {
    const pts = new Map(); let downAt = null, moved = 0, pinch0 = null;
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button, sh: e.shiftKey }); downAt = { x: e.clientX, y: e.clientY }; moved = 0; cam.anim = null; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), r: cam.r }; } });
    canvas.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 2) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) cam.r = Math.max(1.0, Math.min(16, pinch0.r * pinch0.d / Math.max(d, 1))); dirty = true; return; }
      if (p.b === 2 || p.sh) { const right = new T.Vector3().setFromMatrixColumn(camera.matrix, 0), up = new T.Vector3().setFromMatrixColumn(camera.matrix, 1); cam.tgt.addScaledVector(right, -dx * cam.r * 0.0014).addScaledVector(up, dy * cam.r * 0.0014); }
      else { cam.th += dx * 0.006; cam.ph = Math.max(0.03, Math.min(2.75, cam.ph - dy * 0.006)); }
      p.x = e.clientX; p.y = e.clientY; dirty = true;
    });
    const up = e => { const was = pts.get(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch0 = null; if (was && moved < 6 && downAt) pick(e); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => pts.delete(e.pointerId));
    canvas.addEventListener('wheel', e => { e.preventDefault(); cam.r = Math.max(1.0, Math.min(16, cam.r * (1 + e.deltaY * 0.0012))); cam.anim = null; dirty = true; }, { passive: false });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }
  const ray = new T.Raycaster();
  function pick(e) {
    const r = canvas.getBoundingClientRect(), v = new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v, camera); const vis = meshes.filter(m => { let o = m; while (o) { if (!o.visible) return false; o = o.parent; } return true; });
    let hits = ray.intersectObjects(vis, false); if (sectionOn) hits = hits.filter(h => clip.distanceToPoint(h.point) >= 0);
    if (xray) { const solid = hits.find(h => !XRAY_PARTS.includes(h.object.userData.partId)); if (solid) hits = [solid]; }
    const id = hits.length ? hits[0].object.userData.partId : null; if (onPick) onPick(id);
  }

  /* ---------------- tunnel overlays: streaklines following a GPU height field of the actual car (illustrative, not solved) ---------------- */
  const NS = 110, NT = 46; let sl = [];
  function buildFlow() {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(NS * (NT - 1) * 6), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(NS * (NT - 1) * 6), 3));
    flow = new T.LineSegments(g, new T.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false })); flow.visible = false; flow.frustumCulled = false; scene.add(flow);
    for (let i = 0; i < NS; i++) sl.push(seedP(i, true));
    hfRT = new T.WebGLRenderTarget(256, 96); hfCam = new T.OrthographicCamera(-3.6, 3.6, 1.8, -1.8, 0, 4); hfCam.position.set(0, 3, 0); hfCam.rotation.x = -Math.PI / 2;
    hfMat = new T.ShaderMaterial({ side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
      vertexShader: 'varying float vY; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vY=w.y; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: 'varying float vY; void main(){ gl_FragColor=vec4(clamp(vY/2.0,0.0,1.0),0.0,0.0,1.0); }' });
  }
  function seedP(i, spread) {
    const tip = rnd() < 0.14, sw = Math.min(Tw / 2 + 0.18, 0.99) * (MD.fwSpan || 1), z = tip ? (rnd() < 0.5 ? 1 : -1) * sw : (rnd() - 0.5) * 2.5, y0 = tip ? 0.16 + rnd() * 0.08 : 0.05 + rnd() * 1.3, x = spread ? -4.5 + rnd() * 9 : 4.3 + rnd() * 0.8;
    const tr = new Float32Array(NT * 3); for (let k = 0; k < NT; k++) tr.set([x, y0, z], k * 3); return { x, y: y0, z, y0, z0: z, tip, ang: rnd() * 6, rad: 0.004, att: 0, tr, id: i };
  }
  function updateHF() {
    if (!root) return; hfDirty = false;
    const hide = [floorMesh, grid, ring, flow, csPlane, ...arrows], vis = hide.map(o => o.visible); hide.forEach(o => o.visible = false);
    const bg = scene.background, fog = scene.fog; scene.background = null; scene.fog = null; scene.overrideMaterial = hfMat;
    const cc = R.getClearColor(new T.Color()), ca = R.getClearAlpha(); R.setClearColor(0x000000, 1); R.setRenderTarget(hfRT); R.clear(); R.render(scene, hfCam);
    const buf = new Uint8Array(256 * 96 * 4); R.readRenderTargetPixels(hfRT, 0, 0, 256, 96, buf); hfData = new Float32Array(256 * 96); for (let i = 0; i < hfData.length; i++) hfData[i] = buf[i * 4] / 255 * 2;
    scene.overrideMaterial = null; scene.background = bg; scene.fog = fog; hide.forEach((o, i) => o.visible = vis[i]); R.setRenderTarget(null); R.setClearColor(cc, ca);
  }
  function Hh(x, z) { if (!hfData) return 0; const c = Math.round((x + 3.6) / 7.2 * 256 - 0.5), r = Math.round((1.8 - z) / 3.6 * 96 - 0.5); if (c < 0 || c > 255 || r < 0 || r > 95) return 0; return hfData[r * 256 + c]; }
  function stepFlow(dt, speed) {
    flowT += dt; const U = 1.4 + speed * 0.022, xr1 = L / 2 - (L - 0.1), xr0 = L / 2 - (L + 0.75), rwz = 0.55 * (MD.rwSpan || 1) + 0.05, P = flow.geometry.attributes.position.array, C = flow.geometry.attributes.color.array; let o = 0;
    for (const p of sl) {
      for (let sub = 0; sub < 2; sub++) { const h = dt / 2; p.x -= U * h;
        const hh = p.tip ? 0 : Hh(p.x, p.z);
        if (hh > 0.02 && p.y < hh + 0.06) { p.y += (hh + 0.06 - p.y) * Math.min(1, 28 * h); p.att = Math.min(1, p.att + 5 * h); } else { p.y += (p.y0 - p.y) * Math.min(1, 1.3 * h); p.att = Math.max(0, p.att - 1.2 * h); }
        if (p.x < xr1 && p.x > xr0 && Math.abs(p.z) < rwz && p.y > 0.42 && p.y < 1.25) p.y0 += 0.8 * U * h * (1.3 - p.y);
        if (p.x < xr1 && Math.abs(p.z) < 1.0 && p.y < 1.7) { p.y += Math.sin(flowT * 8 + p.id * 1.7 + p.x * 3) * 0.005; p.z += Math.cos(flowT * 6 + p.id * 2.3 + p.x * 2.5) * 0.004; }
        if (p.tip && p.x < L / 2 + 0.75) { p.ang += 8 * h; p.rad = Math.min(0.11, p.rad + 0.035 * h); p.y = p.y0 + Math.sin(p.ang) * p.rad; p.z = p.z0 + Math.cos(p.ang) * p.rad; }
      }
      if (p.x < -4.6) { const n = seedP(p.id, false); Object.assign(p, n); }
      p.tr.copyWithin(3, 0, (NT - 1) * 3); p.tr[0] = p.x; p.tr[1] = p.y; p.tr[2] = p.z;
      const cr = p.tip ? 0.85 : 0.27 + 0.73 * p.att, cg = p.tip ? 0.95 : 0.84 - 0.22 * p.att, cb = p.tip ? 1 : 0.9 - 0.72 * p.att;
      for (let k = 0; k < NT - 1; k++) { const f1 = Math.pow(1 - k / (NT - 1), 1.4) * 0.8, f2 = Math.pow(1 - (k + 1) / (NT - 1), 1.4) * 0.8;
        P[o] = p.tr[k * 3]; P[o + 1] = p.tr[k * 3 + 1]; P[o + 2] = p.tr[k * 3 + 2]; P[o + 3] = p.tr[k * 3 + 3]; P[o + 4] = p.tr[k * 3 + 4]; P[o + 5] = p.tr[k * 3 + 5];
        C[o] = cr * f1; C[o + 1] = cg * f1; C[o + 2] = cb * f1; C[o + 3] = cr * f2; C[o + 4] = cg * f2; C[o + 5] = cb * f2; o += 6; }
    }
    flow.geometry.attributes.position.needsUpdate = true; flow.geometry.attributes.color.needsUpdate = true;
  }
  function setArrows(t) {
    for (const a of arrows) scene.remove(a); arrows = []; if (!t) return;
    const sc = 1 / 5000, mk2 = (from, dir, len, col) => { const a = new T.ArrowHelper(dir, from, Math.max(0.05, len), col, 0.14, 0.09); scene.add(a); arrows.push(a); };
    mk2(V(L / 2, 1.0 + t.DFf * sc, 0), V(0, -1, 0), t.DFf * sc, 0x45d6e6); mk2(V(-L / 2, 1.3 + t.DFr * sc, 0), V(0, -1, 0), t.DFr * sc, 0x45d6e6);
    mk2(V(-L / 2 - 0.7, 0.6, 0), V(-1, 0, 0), t.D * sc * 1.5, 0xffb020); const cop = (t.DFr / Math.max(t.DF, 1)) * L; mk2(V(L / 2 - cop, 2.2, 0), V(0, -1, 0), 0.5, 0x3ddc84); dirty = true;
  }
  function arrowAnchors() { return arrows.map((a, i) => { const p = a.position.clone(); if (i < 2) p.y += 0.12; return p; }); }
  function setMode(m) { if (m === 'tunnel' && mode !== 'tunnel') { hfDirty = true; for (let i = 0; i < sl.length; i++) sl[i] = seedP(i, true); } mode = m; flow.visible = m === 'tunnel'; if (m !== 'tunnel') setArrows(null); dirty = true; }
  function setViz(v) { Object.assign(viz, v); if (v.hF != null && v.hR != null) setRide(v.hF, v.hR); dirty = true; }
  function setQuality(q) { quality = q; dirty = true; }
  function loadHDRI(name) {
    if (envTex[name]) { scene.environment = envTex[name]; envName = name; applyEnvProfile(name); return true; }
    const D = window.AF_HDRI; if (!D || !D[name] || !T.EXRLoader || typeof fflate === 'undefined') return false;
    try { const bin = atob(D[name]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const ld = new T.EXRLoader(); ld.setDataType(T.HalfFloatType); const r = ld.parse(u8.buffer);
      const t = new T.DataTexture(r.data, r.width, r.height, r.format, r.type); t.encoding = T.LinearEncoding; t.minFilter = T.LinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.flipY = r.flipY ?? false; t.mapping = T.EquirectangularReflectionMapping; t.needsUpdate = true;
      envTex[name] = pmrem.fromEquirectangular(t).texture; t.dispose(); scene.environment = envTex[name]; envName = name; applyEnvProfile(name); csDirty = true; dirty = true; return true;
    } catch (e) { console.warn('HDRI unavailable', e); return false; }
  }
  const ENVP = { studio: { env: 0.42, floor: 0.1, exp: 0.62 }, workshop: { env: 0.75, floor: 0.18, exp: 0.66 }, bay: { env: 1, floor: 1, exp: 0.66 } };
  function applyEnvProfile(name) {
    const p = ENVP[name] || ENVP.bay; scene.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) { if (m.envMapIntensity == null) continue; if (m.userData.baseEnv == null) m.userData.baseEnv = m.envMapIntensity; m.envMapIntensity = m.userData.baseEnv * (o === floorMesh ? p.floor : p.env); } });
    if (finalPass) finalPass.uniforms.exposure.value = p.exp; dirty = true;
  }
  function setEnv(name) { envWanted = name; if (name === 'bay') { scene.environment = envTex.bay; envName = 'bay'; applyEnvProfile('bay'); return true; } return loadHDRI(name); }
  function setPhoto(on) { photo = on; dirty = true; }

  /* ---------------- loop ---------------- */
  let last = performance.now(), csT = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (cam.anim) { const k = Math.min(1, (now - cam.anim.t0) / cam.anim.d), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, a = cam.anim.from, b = cam.anim.to;
      cam.th = a.th + (b.th - a.th) * e; cam.ph = a.ph + (b.ph - a.ph) * e; cam.r = a.r + (b.r - a.r) * e; cam.tgt.lerpVectors(a.t, b.t, e); if (k >= 1) cam.anim = null; dirty = true; }
    if (mode === 'tunnel' || viz.rpm > 0 || viz.spin > 0) {
      if (mode === 'tunnel') stepFlow(dt, viz.speed || 60);
      if (viz.rpm > 0) { rpmPhase += viz.rpm / 60 * 2 * Math.PI * dt / 150; for (const p of pistons) { if (p.kind === 'pis') { const o = 0.03 * Math.sin(rpmPhase + p.ph); p.m.position.y = p.y0 + o; p.r.position.y = p.y0 - 0.06 + o * 0.5; } else p.m.rotation.y = rpmPhase; } }
      const ws = viz.spin || (mode === 'tunnel' ? (viz.speed || 60) / Rw : 0); spinPhase -= ws * dt / 25; for (const w of wheelsSpin) w.rotation.z = spinPhase; if (fanRot) fanRot.rotation.x += dt * (mode === 'tunnel' ? 18 : 2);
      dirty = true;
    }
    if (csDirty && now - csT > 80) { csT = now; updateContactShadow(); dirty = true; }
    if (mode === 'tunnel' && hfDirty) updateHF();
    if (dirty) {
      const c = tempColor(viz.tb); mats.discE.emissive.setRGB(c[0], c[1], c[2]); mats.discF.emissive.setRGB(c[0], c[1], c[2]);
      const rE = cam.r * (cam.r > 3 && camera.aspect < 1.2 ? Math.pow(1.2 / camera.aspect, 0.7) : 1); /* pull back on portrait screens so the whole car fits */
      camera.position.set(cam.tgt.x + rE * Math.sin(cam.ph) * Math.cos(cam.th), cam.tgt.y + rE * Math.cos(cam.ph), cam.tgt.z + rE * Math.sin(cam.ph) * Math.sin(cam.th));
      camera.lookAt(cam.tgt); const below = camera.position.y < 0.02; floorMesh.visible = !below; grid.visible = !below; csPlane.visible = !below && !sectionOn; ring.visible = !below && mode === 'garage';
      render(); dirty = false; if (V3.onFrame) V3.onFrame();
    }
    requestAnimationFrame(loop);
  }
  function tempColor(tb) { const k = Math.max(0, Math.min(1, (tb - 350) / 750)); return k <= 0 ? [0, 0, 0] : [2.2 * k, 0.55 * k * k, 0.04 * k]; }
  function project(v3) { const p = v3.clone().project(camera), r = canvas.getBoundingClientRect(); return { x: (p.x + 1) / 2 * r.width, y: (1 - p.y) / 2 * r.height, vis: p.z < 1 }; }
  function partCenter(id) { const p = parts.find(q => q.id === id); if (!p) return null; const b = new T.Box3().setFromObject(p.obj); return b.isEmpty() ? null : b.getCenter(new T.Vector3()).setY(b.max.y); }
  return { init, buildCar, applySetup, applyLivery, setExplode, setXray, setSection, select, setHidden, isolate, invariant, goCam, setMode, setArrows, arrowAnchors, setViz, project, partCenter, setQuality,
           get _dbg() { return { cam, scene, R, finalPass, floorMesh, composer, bokeh, camera, mats, envTex, setDirty: () => { dirty = true; }, render }; }, setEnv, setPhoto, get env() { return envName; }, get hdri() { return !!(window.AF_HDRI && T.EXRLoader && typeof fflate !== 'undefined'); }, set reflections(v) { refOn = v; dirty = true; },
           parts, get L() { return L; }, set onPick(f) { onPick = f; }, markDirty() { dirty = true; }, get sel() { return sel; }, get quality() { return quality; }, get hasPost() { return !!composer; } };
})();
