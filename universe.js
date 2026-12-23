// The 3D universe: builds the scene from memories, flies the camera, draws the labels.
const U = (() => {
  const $ = id => document.getElementById(id), cv = $('sky'), V3 = THREE.Vector3;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let gl;
  try { gl = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); } catch (e) { return { ok: false }; }
  gl.autoClear = true;
  const small = Math.min(screen.width, screen.height) < 700, maxDpr = small ? 1.75 : 2;
  let dpr = Math.min(devicePixelRatio || 1, maxDpr);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .05, 3e5);
  const add = (geo, v, f, uni, more) => { // additive glowing thing
    const m = new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: uni, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, ...more });
    return m;
  };
  const u = v => ({ value: v }), attr = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
  const quad = new THREE.PlaneGeometry(2, 2);
  const uT = u(0), uPx = u(dpr), uV = u(new THREE.Vector2(1, 1));

  // ---- state
  let mems = [], groups = [], stars = new Map(), set = {}, mood = MOODS.ember;
  let T = null, minY = 2000, maxR = 300, home = 700; // T null means "now"
  const S = { yaw: .6, pitch: .5, ld: Math.log(320), tgt: new V3(), pan: new V3() }; // where the camera is
  const G = { yaw: .6, pitch: .5, ld: Math.log(320) };                                // where it is going
  let focus = null, ease = 1.1, idle = 0, clock = 0, off = [0, 0], offG = [0, 0], view = { w: 1, h: 1, s: 1 }, override = null;

  const rOf = age => 7 + 40 * Math.pow(Math.max(age, 0), .62);
  const cursor = () => T ?? nowYear();
  const tint = m => { // a star's color: its feeling, warmed toward the season's sign if the zodiac layer is on
    const f = rgb(TYPES[m.type]?.[0] || mood.feel[Math.max(0, FEEL.indexOf(m.feel))]), a = set.astro, s = a?.on && signOf(m); if (!s) return f;
    const c = rgb(SIGNS[s][2]), k = a.view === 'full' ? 1 : .4; return f.map((x, i) => mix(x, c[i], k));
  };
  const kin = m => { const a = set.astro, s = a?.on && signOf(m); return s && [a.sun, a.moon, a.rising].includes(s) ? 1.22 : 1; };

  // ---- sky
  const sky = { a: u(new V3()), b: u(new V3()), c: u(new V3()), deep: u(new V3()), seed: u(new V3()) };
  const cube = new THREE.WebGLCubeRenderTarget(small ? 512 : 1024, { type: THREE.HalfFloatType });
  const bakeScene = new THREE.Scene(), cubeCam = new THREE.CubeCamera(.1, 10, cube);
  bakeScene.add(new THREE.Mesh(new THREE.BoxGeometry(4, 4, 4), new THREE.ShaderMaterial({ vertexShader: SH.bakeV, fragmentShader: SH.bakeF, uniforms: sky, side: THREE.BackSide, depthTest: false })));
  const skyAmt = u(1), dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.ShaderMaterial({ vertexShader: SH.skyV, fragmentShader: SH.skyF, uniforms: { map: u(cube.texture), deep: sky.deep, amt: skyAmt }, side: THREE.BackSide, depthTest: false, depthWrite: false }));
  dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);
  const v3 = h => new V3(...rgb(h));
  function bake() {
    sky.a.value = v3(mood.neb[0]); sky.b.value = v3(mood.neb[1]); sky.c.value = v3(mood.neb[2]); sky.deep.value = v3(mood.deep);
    const r = rng(set.seed || 7); sky.seed.value = new V3(r() * 60, r() * 60, r() * 60);
    cubeCam.update(gl, bakeScene);
  }

  // ---- distant stars
  const farGain = u(1), pts = [];
  const mkPoints = (v, f, uni) => { const p = new THREE.Points(new THREE.BufferGeometry(), add(0, v, f, uni)); p.frustumCulled = false; scene.add(p); pts.push(p); return p; };
  const far = mkPoints(SH.farV, SH.farF, { uT, uPx, uGain: farGain }); far.renderOrder = -9;
  const uR = u(300), uRot = u(0), dustGain = u(1), dust = mkPoints(SH.dustV, SH.dustF, { uT, uPx, uR, uRot, uGain: dustGain, uFade: u(14) });
  const cosGain = u(.25), cosmos = mkPoints(SH.cosV, SH.cosF, { uPx, uGain: cosGain });
  const fill = (p, pos, s, c) => { p.geometry.dispose(); const g = p.geometry = new THREE.BufferGeometry(); g.setAttribute('position', attr(pos, 3)); g.setAttribute('aS', attr(s, 4)); g.setAttribute('aC', attr(c, 3)); };
  const gauss = r => { let s = 0; for (let i = 0; i < 5; i++) s += r(); return (s - 2.5) / 1.1; };
  function buildField() {
    const r = rng(11), dens = set.density ?? 1, pos = [], s = [], c = [], cols = [rgb(mood.neb[2]), rgb(mood.ink), rgb(mood.feel[2]), rgb(mood.feel[5])];
    const tone = (k, l) => c.push(...cols[k].map(x => x * l));
    for (let i = 0, n = 700 + 2300 * dens; i < n; i++) {
      const y = r() * 2 - 1, a = r() * 6.283, q = Math.sqrt(1 - y * y), b = Math.pow(r(), 7);
      pos.push(q * Math.cos(a), y, q * Math.sin(a)); s.push(1.5 + b * 3.6, .3 + r(), r() * 6.28, 0); tone(r() < .7 ? 1 : (r() * 4) | 0, .16 + .75 * b + .12 * r());
    }
    fill(far, pos, s, c);
    // the galaxy your memories live in: arms follow the constellations
    pos.length = s.length = c.length = 0;
    const N = groups.length, arms = N >= 2 && N <= 5 ? N : 3;
    for (let i = 0, n = (small ? 9000 : 15000) * dens; i < n; i++) {
      const bulge = r() < .16, p = bulge ? Math.pow(r(), 1.6) * .3 : .05 + Math.pow(r(), .8) * 1.25;
      const a = ((r() * arms) | 0) * 6.283 / arms + .9 * Math.log(p + .01) + gauss(r) * (bulge ? 3 : .52);
      pos.push(Math.cos(a) * p, gauss(r) * (bulge ? .07 : .035) * (1.3 - p * .6), Math.sin(a) * p);
      const b = Math.pow(r(), 5); s.push(.8 + b * 3.2, .2 + r() * .9, r() * 6.28, 0); tone(bulge || p < .35 ? (r() < .7 ? 0 : 1) : (r() * 4) | 0, .2 + .55 * b);
    }
    fill(dust, pos, s, c);
    // other galaxies, strung along filaments
    pos.length = s.length = c.length = 0;
    const nodes = Array.from({ length: 120 }, () => { const y = (r() * 2 - 1) * .8, a = r() * 6.283, q = Math.sqrt(1 - y * y), d = 5000 * Math.pow(14, r()); return new V3(q * Math.cos(a) * d, y * d * .7, q * Math.sin(a) * d); });
    const dot = p => { const R = p.length(); if (R < 9000) return; pos.push(p.x, p.y, p.z); s.push((.12 + Math.pow(r(), 4) * .9) * (.5 + R / 34000), r() * 6.283, .28 + r() * .7, 4 + r() * 4); tone((r() * 4) | 0, .5 + r() * .7); };
    for (const n of nodes) {
      const near = nodes.filter(m => m !== n).sort((a, b) => a.distanceToSquared(n) - b.distanceToSquared(n)).slice(0, 3);
      for (const m of near) { const L = n.distanceTo(m); for (let i = 0; i < 17 * (.4 + .6 * dens); i++) { const k = r(), w = L * .07 * (.4 + 2 * Math.abs(k - .5)); dot(n.clone().lerp(m, k).add(new V3(gauss(r) * w, gauss(r) * w, gauss(r) * w))); } }
      for (let i = 0; i < 8; i++) { const w = n.length() * .05; dot(n.clone().add(new V3(gauss(r) * w, gauss(r) * w, gauss(r) * w))); }
    }
    fill(cosmos, pos, s, c);
  }

  // ---- your galaxy seen from outside
  // How it looks comes from the memories: how many (size and fullness), what they are about (color), and how they connect (shape).
  const WARM = [rgb('#ffd894'), rgb('#ff8d9c'), rgb('#ffc36b')], COOL = [rgb('#d6ecff'), rgb('#4b93ff'), rgb('#63e6ee')], EVEN = [rgb('#ffdca6'), rgb('#a583f2'), rgb('#ffb067')]; // core, arms, bright knots
  const disc = () => ({ uC: u(new V3()), uC1: u(new V3()), uC2: u(new V3()), uA: u(0), uT, uForm: u(0), uTight: u(0), uRich: u(.1), uK: u(1), uArms: u(2) });
  const homeU = disc(), homeG = new THREE.Mesh(quad, add(0, SH.homeV, SH.homeF, homeU, { side: THREE.DoubleSide }));
  homeG.rotation.x = -Math.PI / 2; homeG.frustumCulled = false; scene.add(homeG);
  const grain = mkPoints(SH.grainV, SH.farF, { uT, uPx, uA: u(0), uRich: homeU.uRich });
  const life = { warm: 0, cool: 0, tight: 0, cols: EVEN, n: 0, px: 60 };
  const blend = (l, w) => l[0].map((_, i) => l.reduce((t, c, k) => t + c[i] * w[k], 0));
  function side(m) { // which way one memory pulls the color: what it is about first, then how it feels, then its star type
    const about = [m.con, ...(m.tags || [])].map(low).join(' ') + ' ' + themesOf(m).map(low).join(' ');
    const w = /\b(love|family|home|friends?|marriage)\b/.test(about) || /^(love|joy)$/.test(m.feel), c = /\b(milestones?|origins?|growing up|work|learning|journeys?|travel|adventure)\b/.test(about) || /^(courage|wonder)$/.test(m.feel) || !m.feel && /^[OBA]$/.test(m.type || '');
    return [w ? (c ? .6 : 1) : 0, c ? (w ? .6 : 1) : 0];
  }
  function fingerprint() {
    const l = mems, n = l.length || 1; let w = 0, c = 0; for (const m of l) { const [a, b] = side(m); w += a; c += b; } life.warm = w / n; life.cool = c / n;
    const by = {}; l.forEach((m, i) => m.who.forEach(p => (by[low(p)] ||= new Set()).add(i))); const met = new Set(); for (const x of Object.values(by)) if (x.size > 1) for (const i of x) met.add(i);
    const grouped = groups.reduce((t, g) => t + (g.ids.length > 1 ? g.ids.length : 0), 0); life.tight = clamp(.55 * grouped / n + .45 * met.size / n, 0, 1);
    const d = (w - c) / n, W = smooth(.08, .55, d), C = smooth(.08, .55, -d), k = [W, C, 1 - W - C];
    life.cols = set.hue === 'mood' ? [rgb(mood.neb[2]), rgb(mood.accent).map((x, i) => mix(x, rgb(mood.neb[0])[i], .35)), rgb(mood.feel[2])] : [0, 1, 2].map(i => blend([WARM[i], COOL[i], EVEN[i]], k));
    const h = hash(l.map(m => m.id).sort()[0] || 'home') + (set.seed || 7); homeU.uK.value = h % 97 + .37; homeU.uArms.value = groups.filter(g => g.ids.length > 1).length > 3 ? 4 : 2;
    const r = rng(h >>> 0), pos = [], s = [], col = [], A = homeU.uArms.value, wind = mix(1.5, 2.7, life.tight), dens = set.density ?? 1;
    for (let i = 0, N = 1900 * dens; i < N; i++) { // each grain waits for its turn: aS.w is how full the galaxy must be to show it
      const p = Math.pow(r(), .75) * .92, loose = gauss(r) * mix(1.7, .34, life.tight), a = -((r() * A | 0) * 6.2832 / A - wind * Math.log(p + .05) + loose), b = Math.pow(r(), 6), e = life.cols[p < .22 ? 0 : r() < .75 ? 1 : 2];
      pos.push(Math.cos(a) * p, gauss(r) * .025, Math.sin(a) * p); s.push(1 + b * 2.6, .3 + r(), r() * 6.28, r()); const v = .22 + .6 * b; col.push(...e.map(x => mix(x, 1, .3) * v));
    }
    fill(grain, pos, s, col); grow(true);
  }
  function grow(now) { // eases toward what the memories visible at this moment call for, so replaying a life grows the galaxy too
    let n = 0; for (const o of stars.values()) n += o.life; life.n = n;
    const rich = n <= 5 ? .06 + .045 * n : n <= 15 ? .285 + .035 * (n - 5) : mix(.72, 1, 1 - Math.exp(-(n - 15) / 18)), form = smooth(4, 15, n) * mix(.3, 1, smooth(.1, .75, life.tight)), k = now && !homeU.uA.value || calm ? 1 : .03;
    for (const [q, v] of [[homeU.uRich, stageOn ? 1 : rich], [homeU.uForm, stageOn ? 1 : form], [homeU.uTight, stageOn ? Math.max(life.tight, .7) : life.tight]]) q.value += (v - q.value) * k;
    [homeU.uC, homeU.uC1, homeU.uC2].forEach((q, i) => q.value.lerp(P0.set(...life.cols[i]), k));
  }
  const P0 = new V3();

  // ---- the universes next door: one for each person a star was sent to or came from. Only a first name and the shared star are known.
  let mates = [], webs = null; const webU = { uT, uV, uW: u(1.1), uA: u(0) };
  const SEATS = [.12, 2.95, -.62, 3.75, .8, 2.3, -1.25, 4.35, 1.5, -1.75, .45, 3.35];
  const HIGH = [.42, -.2, -.16, .4, .1, .16, .32, -.04, .5, .46, -.28, -.32]; // seats on the same side sit at different heights
  const nameOf = n => n ? `${n}’s Universe` : '';
  function neighbors(all) {
    for (const p of mates) { scene.remove(p.mesh); p.mesh.material.dispose(); } const by = new Map();
    for (const o of all) if (o.m.from || o.m.sent) for (const n of (o.m.from ? [o.m.by] : o.m.to?.length ? o.m.to : [''])) { const k = low(n) || '?' + o.m.id; if (!by.has(k)) by.set(k, { k, name: n || '', os: [] }); by.get(k).os.push(o); }
    mates = [...by.values()].slice(-SEATS.length); const base = away();
    mates.forEach((p, i) => {
      const r = rng(hash(p.k)), U1 = disc(), t = r(), tint = t < .5 ? WARM : COOL, k = [0, 1, 2].map(j => blend([tint[j], EVEN[j]], [.72, .28]).map(x => x * .9));
      p.i = i; p.a = base + SEATS[i] + (r() - .5) * .16; p.h = HIGH[i] + (r() - .5) * .08; p.far = .92 + r() * .3; p.size = 32 + r() * 18; p.tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler((r() < .5 ? -1 : 1) * (.35 + r() * .75), (r() - .5) * .7, r() * 6.28)); p.pos = new V3(); p.phase = r() * 6.28;
      U1.uC.value.set(...k[0]); U1.uC1.value.set(...k[1]); U1.uC2.value.set(...k[2]); U1.uForm.value = .35 + r() * .65; U1.uTight.value = r(); U1.uRich.value = .35 + r() * .4; U1.uK.value = r() * 90; U1.uArms.value = r() < .7 ? 2 : 3;
      p.u = U1; p.mesh = new THREE.Mesh(quad, add(0, SH.homeV, SH.homeF, U1, { side: THREE.DoubleSide })); p.mesh.frustumCulled = false; p.mesh.visible = false; scene.add(p.mesh);
    });
    if (webs) { scene.remove(webs); webs.geometry.dispose(); webs.material.dispose(); }
    webs = ribbons(mates.map((p, i) => ({ k: 1 + i, c: [p.u.uC1.value.x, p.u.uC1.value.y, p.u.uC1.value.z] })), webU);
  }

  // ---- billboards
  const bill = (frag, uni) => { const m = new THREE.Mesh(quad, add(0, SH.billV, frag, { uS: u(1), uC: u(new V3(1, 1, 1)), uA: u(1), ...uni })); m.frustumCulled = false; m.u = m.material.uniforms; return m; };
  const nowStar = bill(SH.starF, { uT, uK: u(.3), uNear: u(1) }); scene.add(nowStar);

  // noise texture for the soft clouds along each arm
  const cloudTex = (() => {
    const n = 256, d = new Uint8Array(n * n * 4), r = rng(5), oct = [];
    for (let f = 4; f <= 64; f *= 2) oct.push([f, Array.from({ length: f * f }, () => r())]);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let v = 0, a = .52;
      for (const [f, g] of oct) { const X = x / n * f, Y = y / n * f, i = X | 0, j = Y | 0, p = X - i, q = Y - j, P = p * p * (3 - 2 * p), Q = q * q * (3 - 2 * q), at = (a, b) => g[(b % f) * f + a % f]; v += a * mix(mix(at(i, j), at(i + 1, j), P), mix(at(i, j + 1), at(i + 1, j + 1), P), Q); a *= .5; }
      d.set([v * 255, v * 255, v * 255, 255], (y * n + x) * 4);
    }
    const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  })();
  let folk = []; // folk: the people in these memories, each with a star of their own
  let clouds = [], ports = [], beat = 0, beating = false; // ports: other universes joined to this one; beat: the pulse while sound plays

  // ---- the clock around now: seconds, hours, days of the year
  const days = (() => { const y = new Date().getFullYear(); return new Date(y, 1, 29).getMonth() === 1 ? 366 : 365; })();
  const CL = [[60, 1.15, .05], [24, 2.1, .085], [days, 3.6, .028]], clockGain = u(1);
  const dial = mkPoints(SH.dustV, SH.dustF, { uT, uPx, uR: u(1), uRot: u(0), uGain: clockGain, uFade: u(1) });
  let dialKey = '';
  function buildDial() {
    const d = new Date(), at = [d.getSeconds(), d.getHours(), Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12) - new Date(d.getFullYear(), 0, 1)) / 864e5)], key = at.join();
    if (key === dialKey) return; dialKey = key;
    const pos = [], s = [], c = [], ink = rgb(mood.ink), acc = rgb(mood.accent);
    CL.forEach(([n, r, z], k) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 - 1.571, on = i === at[k], past = i < at[k]; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); s.push(z * (on ? 3 : 1), 0, 0, 0); c.push(...(on || past ? acc : ink).map(x => x * (on ? 1.5 : past ? .8 : .28))); } });
    fill(dial, pos, s, c);
  }

  // ---- years as rings
  const RINGS = [1, 5, 10, 20, 40, 80], ringMat = new THREE.LineBasicMaterial({ transparent: true, depthTest: false, blending: THREE.AdditiveBlending });
  const ringG = new THREE.Group(); scene.add(ringG);
  { const p = []; for (let i = 0; i < 200; i++) p.push(Math.cos(i / 200 * 6.2832), 0, Math.sin(i / 200 * 6.2832)); const g = new THREE.BufferGeometry(); g.setAttribute('position', attr(p, 3)); for (const y of RINGS) { const l = new THREE.LineLoop(g, ringMat); l.scale.setScalar(rOf(y)); l.frustumCulled = false; l.y = y; ringG.add(l); } }

  // ---- lines
  const lineU = { uT, uV, uW: u(1.5), uA: u(1) };
  let lines = null, links = [];
  function ribbons(list, uni) {
    const n = list.length, g = new THREE.BufferGeometry(), K = [], C = [], ix = [];
    list.forEach((l, i) => { const o = i * 4; for (const [x, y] of [[0, -1], [0, 1], [1, 1], [1, -1]]) { K.push(x, y, l.k); C.push(...l.c); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); });
    for (const k of ['position', 'aA', 'aB']) g.setAttribute(k, attr(new Array(n * 12).fill(0), 3)); g.setAttribute('aC', attr(C, 3)); g.setAttribute('aK', attr(K, 3)); g.setIndex(ix);
    const m = new THREE.Mesh(g, add(0, SH.lineV, SH.lineF, uni, { side: THREE.DoubleSide })); m.frustumCulled = false; m.visible = n > 0; scene.add(m); return m;
  }
  function buildLines() { if (lines) { scene.remove(lines); lines.geometry.dispose(); lines.material.dispose(); } lines = ribbons(links, lineU); }

  // ---- memories to stars
  const births = new Map(); // stars that arrive during a chat open slowly instead of snapping in
  const bloom = o => { const b = births.get(o.m.id); if (b == null) return 1; const t = (clock - b) / 2.4; if (t >= 1) { births.delete(o.m.id); return 1; } const e = smooth(0, .6, t); return .05 + .95 * e + 1.1 * Math.sin(Math.PI * smooth(.1, 1, t)); };
  function place(o) {
    const age = cursor() - o.y0, r = rOf(age), a = o.base + .9 * Math.log(r / 40);
    o.life = smooth(0, .35, age); o.flash = age > 0 && T != null ? Math.exp(-age * 1.1) : 0;
    o.pos.set(Math.cos(a) * r, o.h * r, Math.sin(a) * r);
  }
  const free = o => { scene.remove(o.star); o.star.material.dispose(); for (const m of o.motes) { scene.remove(m.b, m.ring); m.b.material.dispose(); m.ring.material.dispose(); } };
  const orbitGeo = (() => { const p = []; for (let i = 0; i < 96; i++) p.push(Math.cos(i / 96 * 6.2832), 0, Math.sin(i / 96 * 6.2832)); const g = new THREE.BufferGeometry(); g.setAttribute('position', attr(p, 3)); return g; })();

  function load(m, s) {
    const oldMood = mood, oldSeed = set.seed; mems = m; set = { ...s }; mood = MOODS[s.mood] || MOODS.ember;
    if (mood !== oldMood || oldSeed !== set.seed || !bake.done) { bake(); bake.done = true; dialKey = ''; }
    for (const o of stars.values()) free(o); stars.clear();
    const list = [...mems].sort((a, b) => yearOf(a) - yearOf(b));
    groups = constellations(list, set.group || 'auto').map((g, i) => ({ ...g, i }));
    const N = groups.length;
    for (const g of groups) {
      const slot = 6.2832 / Math.max(N, 1), J = g.con ? Math.min(.78, slot * .4) : Math.min(.5, slot * .34); // named constellations open a little wider
      const kin2 = list.filter(x => g.ids.includes(x.id)), t0 = yearOf(kin2[0]), t1 = Math.max(yearOf(kin2.at(-1)) - t0, .01);
      kin2.forEach((m, k) => { // where a star goes: distance is how long ago, direction is its constellation in the order things happened, height is how it feels now
        const id = m.id, r = rng(hash(id)), o = { m, g, y0: yearOf(m), pos: new V3(), motes: [], life: 1, flash: 0, sc: new V3(), key: r() };
        o.base = g.i * slot + (g.ids.length > 1 ? J * ((yearOf(m) - t0) / t1 + k / (g.ids.length - 1) - 1 + (r() - .5) * .16) : 0); o.h = (RISE[m.feel] ?? 0) + (r() - .5) * .08;
        o.col = tint(m); o.kin = kin(m) * (TYPES[m.type]?.[1] || 1);
        o.star = bill(SH.starF, { uT, uK: u(o.key), uNear: u(0) }); o.star.u.uC.value = new V3(...o.col); scene.add(o.star);
        m.who.slice(0, 6).forEach((name, j) => {
          const b = bill(SH.moteF), col = rgb(mood.feel[hash(low(name)) % 7]), ring = new THREE.LineLoop(orbitGeo, new THREE.LineBasicMaterial({ transparent: true, depthTest: false, blending: THREE.AdditiveBlending }));
          b.u.uC.value = new V3(...col); ring.scale.setScalar(5 + j * 1.5); ring.rotation.set((r() - .5) * .9, 0, (r() - .5) * .9); ring.frustumCulled = false; scene.add(b, ring);
          o.motes.push({ b, ring, name, r: 5 + j * 1.5, a: r() * 6.28, w: .16 / (1 + j * .3) });
        });
        stars.set(id, o);
      });
    }
    const all = [...stars.values()];
    minY = all.length ? Math.min(...all.map(o => o.y0)) : nowYear() - 30;
    maxR = Math.max(110, rOf(nowYear() - minY));
    if (T != null) T = clamp(T, minY - 1, nowYear());
    all.forEach(place);
    people(list);
    // join each constellation with its shortest tree, then thread people across constellations
    links = [];
    for (const g of groups) {
      const left = g.ids.map(id => stars.get(id)), inn = [left.shift()];
      while (left.length) { let b = [1e9]; for (const a of inn) left.forEach((c, i) => { const d = a.pos.distanceTo(c.pos); if (d < b[0]) b = [d, a, i]; }); const c = left.splice(b[2], 1)[0]; links.push({ a: b[1], b: c, k: 1 + links.length, c: b[1].col.map((x, i) => (x + c.col[i]) * .42) }); inn.push(c); }
    }
    for (const p of folk) for (const o of p.os) links.push({ a: o, b: p, k: .5 + links.length % 7 * .07, c: p.col.map(x => x * .5) });
    const rest = {}; for (const o of all) for (const p of o.m.who) if (!folk.some(f => f.key === low(p))) (rest[low(p)] ||= []).push(o);
    for (const p of Object.values(rest)) for (let i = 1; i < p.length; i++) if (p[i].g !== p[i - 1].g) links.push({ a: p[i - 1], b: p[i], k: .32, c: rgb(mood.soft) });
    // a star that was sent or received reaches out to another universe, just past the edge of this one
    for (const p of ports) { scene.remove(p.core, p.haze); p.core.material.dispose(); p.haze.material.dispose(); } ports = [];
    for (const o of all.filter(o => o.m.from || o.m.sent).slice(-6)) {
      const r = rOf(nowYear() - o.y0), a = o.base + .9 * Math.log(r / 40) + .22, c = o.col.map((x, i) => mix(x, rgb(mood.accent)[i], .4)), p = { o, life: 1, g: { i: -1 }, pos: new V3(Math.cos(a) * maxR * 1.12, maxR * .1, Math.sin(a) * maxR * 1.12) };
      p.core = bill(SH.starF, { uT, uK: u(o.key), uNear: u(0) }); p.haze = bill(SH.cloudF, { map: u(cloudTex), uK: u(o.key * 6) }); p.core.u.uC.value = new V3(...c); p.haze.u.uC.value = new V3(...c); p.core.position.copy(p.pos); p.haze.position.copy(p.pos); scene.add(p.core, p.haze); ports.push(p);
      links.push({ a: o, b: p, k: 1 + links.length, c: c.map(x => x * .8) });
    }
    buildLines(); fingerprint(); neighbors(all);
    // soft clouds along the arms
    clouds.forEach(c => { scene.remove(c); c.material.dispose(); }); clouds = [];
    const r = rng((set.seed || 7) + 3), arms = N >= 2 && N <= 5 ? N : 3;
    for (let i = 0; i < arms; i++) for (let k = 0; k < 4; k++) {
      const p = .2 + k * .27 + r() * .1, c = bill(SH.cloudF, { map: u(cloudTex), uK: u(r() * 6) });
      c.p = p; c.a = i * 6.2832 / arms + (r() - .5) * .5; c.y = (r() - .5) * .08; c.z = .3 + r() * .22; { const nb = (i + k) % 3 === 2 ? 2 : (i + k) % 2, q = rgb(mood.neb[nb]); c.u.uC.value = new V3(...(set.hue === 'mood' ? q : q.map((x, j) => mix(x, life.cols[nb ? 2 : 1][j] * .62, .38)))); } c.g = (i + k) % 3 === 2 ? .16 : .42; clouds.push(c); scene.add(c); c.renderOrder = -5;
    }
    buildField();
    { const c = rgb(mood.accent), z = set.astro?.on && SIGNS[set.astro.sun]; nowStar.u.uC.value = new V3(...(z ? c.map((x, i) => mix(x, rgb(z[2])[i], .5)) : c)); }
    if (focus?.id && !stars.has(focus.id)) focus = null;
    if (focus?.g != null || focus?.p && !spot(focus)) focus = null;
    dome.rotation.y = away() - .75; // the brightest part of the nebula sits behind the opening view
    homeSize();
  }

  // ---- people: whoever is in a memory gets a star, set among the memories they share
  function people(list) {
    for (const p of folk) { scene.remove(p.star); p.star.material.dispose(); } folk = []; if (set.folk === false) return;
    const by = new Map(); for (const m of list) for (const n of new Set(m.who.map(x => x.trim()).filter(x => x && !/^(me|myself|i)$/i.test(x)))) { const k = low(n); by.has(k) || by.set(k, { key: k, name: n, os: [] }); const p = by.get(k), o = stars.get(m.id); p.os.includes(o) || p.os.push(o); }
    folk = [...by.values()].sort((a, b) => b.os.length - a.os.length || b.os.at(-1).y0 - a.os.at(-1).y0).slice(0, 8); // those who share the most; everyone else keeps their small light
    for (const p of folk) { const x = hash(p.key); p.g = { i: -1 }; p.a = x % 628 / 100; p.up = .13 + x % 7 * .012; p.pos = new V3(); p.life = 1; p.col = rgb(mood.feel[x % 7]); p.star = bill(SH.folkF, { uT, uK: u(p.a) }); p.star.u.uC.value = new V3(...p.col); scene.add(p.star); }
    seats();
  }
  function seat(p) { // the middle of what you share, lifted a little and nudged off the center
    p.pos.set(0, 0, 0); let w = 0; p.life = 0; for (const o of p.os) { const k = .001 + o.life; p.pos.addScaledVector(o.pos, k); w += k; p.life = Math.max(p.life, o.life); } p.pos.multiplyScalar(1 / w);
    p.pos.x += Math.cos(p.a) * maxR * .15; p.pos.z += Math.sin(p.a) * maxR * .15; p.pos.y += maxR * p.up;
  }
  function seats() { // then a little elbow room, so no two sit on top of each other
    for (const p of folk) seat(p);
    for (let n = 0; n < 4; n++) for (let i = 0; i < folk.length; i++) for (let j = 0; j < i; j++) { const a = folk[i].pos, b = folk[j].pos, x = a.x - b.x || .01, z = a.z - b.z, d = Math.hypot(x, z), k = (maxR * .34 - d) / 2 / d; if (k > 0) { a.x += x * k; a.z += z * k; b.x -= x * k; b.z -= z * k; } }
  }
  const spot = q => q.id ? stars.get(q.id)?.pos : q.p ? folk.find(p => p.key === q.p)?.pos : null;

  // ---- camera
  function homeSize() { const a = view.w / view.h; home = clamp(maxR * 1.95 * (a < 1 ? Math.min(2.6, 1.3 / a) : 1), 260, 2300); }
  const stops = () => [2.8, 11, 75, Math.max(120, home * .46), home, 44000];
  const logY = [-7.2, -2.2, .1, 1, 1.9, 10.14];
  const toLd = s => { const d = stops(), x = clamp(s, 0, 1) * 5, i = Math.min(4, x | 0); return mix(Math.log(d[i]), Math.log(d[i + 1]), x - i); };
  const fromLd = l => { const d = stops().map(Math.log); if (l <= d[0]) return 0; for (let i = 0; i < 5; i++) if (l <= d[i + 1]) return (i + (l - d[i]) / (d[i + 1] - d[i])) / 5; return 1; };
  const yearsAt = s => { const x = clamp(s, 0, 1) * 5, i = Math.min(4, x | 0); return Math.pow(10, mix(logY[i], logY[i + 1], x - i)); };
  const lim = () => [Math.log(2), Math.log(44000)];
  const setLd = l => { orbit = false; const [a, b] = lim(); G.ld = clamp(l, a, b); if (focus && G.ld > Math.log(focus.id ? 190 : home * 1.05)) { focus = null; api.onblur?.(); } };
  const base = new V3();
  function aim() { // point the camera should look at
    if (!focus) return base.set(0, 0, 0);
    if (focus.id || focus.p) return base.copy(spot(focus));
    base.set(0, 0, 0); const g = groups[focus.g]; for (const id of g.ids) base.add(stars.get(id).pos); return base.multiplyScalar(1 / g.ids.length);
  }
  const settle = () => { S.tgt.add(S.pan); S.pan.set(0, 0, 0); }; // hand the view over without a jump
  function fly(speed = 1.5) { if (flight) { flight = null; api.onland?.(); } orbit = false; ease = speed; settle(); idle = 0; }

  // ---- the flyby: far out, then star by star from the oldest to now, then a slow orbit
  let flight = null, orbit = false, halo = 0, stageOn = false, stage = 0; // on the first screen the galaxy is fully grown and fills the view
  const drift = x => x * x * x * (x * (x * 6 - 15) + 10); // eases in and out, with no jolt at either end
  function leg() { // the start of the next stretch
    const f = flight, to = f.stops[f.i], wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); settle();
    f.x = 0; f.from = { ld: S.ld, pitch: S.pitch, yaw: S.yaw, tgt: S.tgt.clone() }; f.shown = false; f.turn = 0; f.arc = 0; f.lift = to.pitch;
    if (spot(to)) { // come in from outside the star, so now glows somewhere beyond it
      const p = spot(to), w = wrap(Math.atan2(p.x, p.z) - S.yaw); f.turn = clamp(w * .6, -.95, .95);
      const near = Math.exp(Math.min(S.ld, to.ld)); f.arc = f.i > 1 ? Math.log(1 + p.distanceTo(S.tgt) / (near * 2.4)) : 0;
    }
  }
  function land(stay) { // end the flyby; stay keeps the camera exactly where it is
    if (!flight) return; flight = null; focus = null;
    G.yaw = S.yaw; G.pitch = S.pitch; G.ld = S.ld; vel = [0, 0]; if (stay) { S.pan.add(S.tgt); S.tgt.set(0, 0, 0); }
    api.onland?.();
  }
  function soar(dt) {
    const f = flight, to = f.stops[f.i]; if ((to.id || to.p) && !spot(to)) return land(true);
    f.x += dt; const x = calm ? 1 : clamp(f.x / to.go, 0, 1), e = drift(x), a = f.from;
    if (!calm) { a.yaw += dt * .035; }
    S.yaw = a.yaw + f.turn * e; S.pitch = mix(a.pitch, f.lift, e); S.ld = mix(a.ld, to.ld, e) + f.arc * Math.pow(Math.sin(Math.PI * x), 2);
    base.set(0, 0, 0); if (spot(to)) base.copy(spot(to)); S.tgt.lerpVectors(a.tgt, base, drift(Math.min(1, x * (f.i === 1 ? 1.7 : 1.25))));
    if (!f.shown && x > .7) { f.shown = true; focus = to.id ? { id: to.id } : to.p ? { p: to.p } : null; f.at = to; }
    G.yaw = S.yaw; G.pitch = S.pitch; G.ld = S.ld; idle = 0;
    if (f.x > (calm ? 0 : to.go) + to.stay) { if (++f.i < f.stops.length) leg(); else { land(); orbit = true; } }
  }
  const reach = k => { const p = folk.find(p => p.key === k); return Math.max(60, ...p.os.map(o => o.pos.distanceTo(p.pos))) * 2.5; };
  function shape(d) { const g = groups[d]; const c = new V3(); g.ids.forEach(i => c.add(stars.get(i).pos)); c.multiplyScalar(1 / g.ids.length); return Math.max(...g.ids.map(i => stars.get(i).pos.distanceTo(c)), 14); }

  function step(dt, t) {
    clock += dt; idle += dt; beat += ((beating ? 1 : 0) - beat) * Math.min(1, dt * .7); uT.value = t ?? clock;
    if (T != null) for (const o of stars.values()) place(o); grow();
    stage += (stageOn - stage) * (calm ? 1 : Math.min(1, dt * 1.6));
    halo += ((flight?.shown && focus ? 1 : 0) - halo) * Math.min(1, dt * 1.6);
    if (flight && !override) { soar(dt); off[0] += (offG[0] - off[0]) * Math.min(1, dt * 5); off[1] += (offG[1] - off[1]) * Math.min(1, dt * 5); return; }
    if (orbit && !override && !calm) G.yaw += dt * .06;
    const k = calm ? 1 : 1 - Math.exp(-dt * ease);
    if (!override && !calm && set.motion !== false && idle > 2.5 && !focus?.id && !orbit) G.yaw += dt * .018;
    if (!override && !calm && set.motion !== false && focus?.id) G.yaw += dt * .03;
    S.yaw += (G.yaw - S.yaw) * k; S.pitch += (G.pitch - S.pitch) * k; S.ld += (G.ld - S.ld) * k;
    S.tgt.lerp(aim(), k);
    off[0] += (offG[0] - off[0]) * Math.min(1, dt * 5); off[1] += (offG[1] - off[1]) * Math.min(1, dt * 5);
  }
  function away() { // look across the center toward the oldest stars, so they rise above the controls
    const c = new V3(); for (const o of stars.values()) c.add(o.pos); if (c.lengthSq() < 1) return G.yaw;
    const y = Math.atan2(-c.x, -c.z); return S.yaw + Math.atan2(Math.sin(y - S.yaw), Math.cos(y - S.yaw));
  }
  const P = new V3(), M = new THREE.Matrix4();
  function render(w, h, s, sway = 0) {
    view = { w, h, s }; const d = Math.exp(S.ld), yaw = S.yaw + sway;
    uPx.value = s * clamp(h / 850, .8, 1.5); uV.value.set(w, h);
    cam.aspect = w / h; cam.near = d * .004; cam.far = d * 60 + 3e5;
    if (!override && (Math.abs(off[0]) > .5 || Math.abs(off[1]) > .5)) cam.setViewOffset(w, h, off[0], off[1], w, h); else cam.clearViewOffset();
    P.copy(S.tgt).add(S.pan);
    cam.position.set(P.x + d * Math.cos(S.pitch) * Math.sin(yaw), P.y + d * Math.sin(S.pitch), P.z + d * Math.cos(S.pitch) * Math.cos(yaw));
    cam.lookAt(P); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const R = Math.max(cam.position.length(), 1), glow = set.glow ?? 1;
    dome.position.copy(cam.position); dome.scale.setScalar(d * 20 + 100); far.position.copy(cam.position); far.scale.setScalar(d * 18 + 90);
    const wide = smooth(home * 1.4, home * 7, d);
    skyAmt.value = (set.nebula ?? 1) * mix(1, .4, wide); farGain.value = mix(1, .25, wide);
    const grown = rOf(cursor() - minY) / Math.max(rOf(nowYear() - minY), 1);
    uR.value = maxR * clamp(grown, .05, 1) * 1.02; uRot.value = .9 * Math.log(uR.value / 40); dustGain.value = (1 - wide) * 1.35; dust.visible = wide < 1;
    cosGain.value = mix(.3, 1.35, wide);
    const px = 2 * Math.tan(cam.fov * Math.PI / 360) / h; // world units per css pixel at distance 1
    const room = clamp(Math.min(w, h * 1.1) / 760, .62, 1), hp = life.px = mix((56 + 104 * homeU.uRich.value) * room, Math.min(w * .46, h * .5), stage); homeU.uA.value = wide * (.8 + .2 * glow); homeG.visible = wide > 0; homeG.scale.setScalar(Math.max(maxR * 1.5, R * px * hp));
    grain.visible = wide > 0; grain.material.uniforms.uA.value = wide; grain.scale.setScalar(homeG.scale.x);
    const next = smooth(.35, .95, wide); webU.uA.value = .5 * next; if (webs) webs.visible = next > 0 && mates.length > 0;
    if (mates.length) { const reach = R * px * Math.max(hp + 62, clamp(w * .33, 118, 360)), tall = w < h ? 1.5 : .8, A = webs.geometry.attributes.aA, B = webs.geometry.attributes.aB;
      mates.forEach((p, i) => { p.life = Math.max(...p.os.map(o => o.life)); const q = p.far * reach; const side = Math.cos(p.a - yaw) * q, deep = -Math.sin(p.a - yaw) * q * .4, cy = Math.cos(yaw), sy = Math.sin(yaw); // a shallow orbit, so none of them slips behind the controls
        p.pos.set(cy * side + sy * deep, p.h * q * tall + Math.sin(uT.value * .3 + p.phase) * reach * .012, -sy * side + cy * deep); p.mesh.quaternion.copy(cam.quaternion).multiply(p.tilt); p.mesh.position.copy(p.pos); p.mesh.scale.setScalar(R * px * p.size * room * (hover === 'u' + i ? 1.15 : 1)); p.u.uA.value = next * p.life; p.mesh.visible = p.u.uA.value > .01;
        const n = P0.copy(p.pos).multiplyScalar(R * px * hp * .5 / p.pos.length()); for (let j = i * 4; j < i * 4 + 4; j++) { A.setXYZ(j, n.x, n.y, n.z); B.setXYZ(j, p.pos.x, p.pos.y, p.pos.z); } }); A.needsUpdate = B.needsUpdate = true; }
    for (const c of clouds) { const r = c.p * uR.value, a = c.a + .9 * Math.log(r / 40); c.position.set(Math.cos(a) * r, c.y * r, Math.sin(a) * r); c.u.uS.value = c.z * uR.value * 1.25; const near = c.position.distanceTo(cam.position) / c.u.uS.value; c.u.uA.value = c.g * (set.nebula ?? 1) * (1 - wide) * smooth(.5, 1.6, near); c.visible = c.u.uA.value > .004; }
    nowStar.u.uS.value = clamp(R * px * 46, .9, 26 + R * .02) * (.8 + .2 * glow); nowStar.u.uA.value = .95 * (1 - wide * .85);
    const thump = calm ? 0 : beat * Math.sin(uT.value * 1.15); nowStar.u.uS.value *= 1 + .16 * thump;
    for (const p of ports) { p.life = p.o.life; p.core.u.uS.value = maxR * .1; p.haze.u.uS.value = maxR * .34; p.core.u.uA.value = .8 * p.life * (1 - wide); p.haze.u.uA.value = .8 * p.life * (1 - wide); p.core.visible = p.haze.visible = p.life * (1 - wide) > .01; }
    for (const l of ringG.children) { const v = l.y <= cursor() - minY + 12 ? 1 : 0; l.visible = v && set.rings !== false && wide < 1; }
    ringMat.color.setRGB(...rgb(mood.soft)); ringMat.opacity = .085 * (1 + 1.1 * beat + .9 * thump) * (1 - wide) * smooth(20, 90, d);
    const nowD = cam.position.length(); clockGain.value = (1.5 + .5 * thump) * (1 - smooth(16, 60, nowD)); dial.visible = nowD < 60; if (dial.visible) buildDial();
    const ag = focus?.g, own = focus?.p && folk.find(p => p.key === focus.p);
    seats(); for (const p of folk) { const dist = p.pos.distanceTo(cam.position), me = p === own; p.dist = dist; p.star.position.copy(p.pos); p.star.u.uS.value = clamp(dist * px * (30 + 2 * Math.min(p.os.length, 6)), 4, 46) * (me ? 1.35 : 1); p.star.u.uA.value = p.life * (1 - wide) * (ag != null || own && !me ? .3 : 1) * (focus?.id && !stars.get(focus.id).m.who.some(n => low(n) === p.key) ? .35 : 1) * smooth(12, 40, dist) * .95; p.star.visible = p.star.u.uA.value > .004; }
    for (const o of stars.values()) {
      const dist = o.pos.distanceTo(cam.position), me = focus?.id === o.m.id; o.dist = dist;
      const dim = ag != null && o.g.i !== ag || own && !own.os.includes(o) ? .35 : 1;
      o.star.position.copy(o.pos); o.star.u.uS.value = Math.max(8.5, Math.min(dist * px * 44, 60)) * (.75 + .25 * glow) * (.3 + .7 * o.life) * (1 + o.flash * 1.3) * o.kin * bloom(o) * (me ? 1 + halo * (.28 + .1 * Math.sin(uT.value * 1.8)) : 1);
      o.star.u.uA.value = o.life * (1 - wide) * dim * (.72 + .33 * glow) * (1 + o.flash); o.star.u.uNear.value = 1 - smooth(25, 120, dist); o.star.visible = o.star.u.uA.value > .003;
      const near = (1 - smooth(45, 130, dist)) * o.life;
      for (const m of o.motes) {
        m.b.visible = m.ring.visible = near > .01; if (near <= .01) continue;
        m.ring.position.copy(o.pos); m.ring.material.opacity = .22 * near; m.ring.material.color.setRGB(...rgb(mood.soft));
        const a = m.a + uT.value * m.w; m.b.position.set(Math.cos(a), 0, Math.sin(a)).multiplyScalar(m.r).applyEuler(m.ring.rotation).add(o.pos); m.b.u.uS.value = 1.25; m.b.u.uA.value = near * 1.2;
      }
    }
    lineU.uA.value = .95 * (1 - wide) * smooth(10, 60, d); lineU.uW.value = 1.5;
    if (links.length) { const A = lines.geometry.attributes.aA, B = lines.geometry.attributes.aB, C = lines.geometry.attributes.aC;
      links.forEach((l, i) => { const v = Math.min(l.a.life, l.b.life) * (own ? l.b === own ? 2.4 : .12 : l.b.os ? .8 : 1) * (ag != null && (l.a.g.i !== ag || l.b.g.i !== ag) ? .2 : 1); for (let j = i * 4; j < i * 4 + 4; j++) { A.setXYZ(j, l.a.pos.x, l.a.pos.y, l.a.pos.z); B.setXYZ(j, l.b.pos.x, l.b.pos.y, l.b.pos.z); C.setXYZ(j, l.c[0] * v, l.c[1] * v, l.c[2] * v); } });
      A.needsUpdate = B.needsUpdate = C.needsUpdate = true; }
    if (gl.getPixelRatio() !== 1) gl.setPixelRatio(1);
    const W = Math.round(w * s), H = Math.round(h * s); if (cv.width !== W || cv.height !== H) gl.setSize(W, H, false);
    gl.render(scene, cam);
    return layout(wide, d, px);
  }

  // ---- labels
  const tc = document.createElement('canvas').getContext('2d'), wids = {};
  const FONT = { mem: '500 14px "Hanken Grotesk",sans-serif', who: '600 13px "Hanken Grotesk",sans-serif', group: '22px Bellefair,Palatino,serif', ring: '13px "Hanken Grotesk",sans-serif' };
  document.fonts?.ready.then(() => { for (const k in wids) delete wids[k]; });
  const wid = (t, k) => wids[k + t] ??= (tc.font = FONT[k], tc.measureText(t).width);
  const proj = p => { P.copy(p).applyMatrix4(M); const z = (p.x - cam.position.x) * cam.matrixWorld.elements[8] + (p.y - cam.position.y) * cam.matrixWorld.elements[9] + (p.z - cam.position.z) * cam.matrixWorld.elements[10]; return z < 0 ? [(P.x + 1) / 2 * view.w, (1 - P.y) / 2 * view.h] : null; };
  const Q = new V3(); let shown = [];
  function layout(wide, d, px) {
    const want = [], put = (key, text, kind, p, a, dy, ref, pri) => { if (a > .02 && p) want.push({ key, text, kind, x: p[0], y: p[1] + dy, alt: kind === 'mem' || kind === 'who' ? p[1] - dy : kind === 'group' ? p[1] + dy - 30 : null, a: Math.min(a, 1), ref, pri, w: wid(text, kind) }); };
    for (const o of stars.values()) o.scr = o.life > .1 && wide < .6 ? proj(o.pos) : null;
    for (const p of folk) p.scr = p.life > .1 && wide < .6 ? proj(p.pos) : null;
    {
      const vis = 1 - smooth(0, .5, wide), own = focus?.p && folk.find(p => p.key === focus.p);
      for (const p of folk) if (p.scr) put('p' + p.key, p.name, 'who', p.scr, vis * p.life * (focus?.p === p.key && !override ? 0 : focus ? .4 : 1) * smooth(20, 60, d) * (focus?.id ? 0 : 1), clamp(p.star.u.uS.value / (p.dist * px) * .55, 12, 40) + 7, { person: p.key }, 1.5);
      for (const o of stars.values()) {
        const me = focus?.id === o.m.id; if (!o.scr) continue;
        const gdim = focus?.g != null && o.g.i !== focus.g || own && !own.os.includes(o) ? .3 : focus?.id && !me ? .55 : 1;
        put(o.m.id, o.m.t, 'mem', o.scr, vis * o.life * gdim * (me && !override ? 0 : 1), clamp(o.star.u.uS.value / (o.dist * px) * .3, 15, 90) + 6, { id: o.m.id }, me ? 0 : 2 + o.dist * 1e-5);
        if (me) o.motes.forEach((m, j) => put(o.m.id + j, m.name, 'ring', proj(m.b.position), 1 - smooth(45, 90, o.dist), 14, null, 1));
      }
      for (const g of groups) if (g.ids.length > 1) {
        Q.set(0, 0, 0); let L = 1, top = 1e9; const vs = g.ids.map(i => stars.get(i)); vs.forEach(o => { Q.add(o.pos); L = Math.min(L, o.life); if (o.scr) top = Math.min(top, o.scr[1]); });
        const p = proj(Q.multiplyScalar(1 / vs.length)); const f = focus?.g === g.i;
        put('g' + g.i, g.name, 'group', p && [p[0], f && top < 1e9 ? Math.max(top - 44, 90) : p[1]], vis * L * (focus?.id || focus?.p || f && !override ? 0 : focus && !f ? .3 : 1) * smooth(90, 200, d), 0, { g: g.i }, 1);
      }
      if (set.rings !== false && !focus) for (const l of ringG.children) if (l.visible && l.y > 1) { const a = S.yaw + .55, r = l.scale.x; Q.set(Math.sin(a) * r, 0, Math.cos(a) * r); put('r' + l.y, T == null ? l.y + ' years ago' : l.y + ' years', 'ring', proj(Q), .75 * (1 - wide * 3) * smooth(20, 90, d) * smooth(.12, .3, r / d) * (1 - smooth(1, 1.6, r / d)), 0, null, 6); }
      const cn = 1 - smooth(9, 18, d); if (cn > 0 && !focus) ['60 seconds', '24 hours', days + ' days'].forEach((n, i) => { const a = S.yaw - .5 + i * .28, r = CL[i][1]; Q.set(Math.sin(a) * r, 0, Math.cos(a) * r); put('c' + i, n, 'ring', proj(Q), cn, 13, null, 3); });
      if (!focus) put('now', T == null ? 'Now' : String(Math.floor(T)), 'mem', proj(Q.set(0, 0, 0)), vis * (d < 5 ? .0 : 1), 20, null, 3);
      if (!focus) for (const p of ports) put('b' + p.o.m.id, nameOf(p.o.m.from ? p.o.m.by : p.o.m.to?.[0]) || (p.o.m.from ? 'The universe this came from' : 'A connected universe'), 'ring', proj(p.pos), vis * p.life * .9 * smooth(90, 200, d), 26, null, 5);
      const lean = Math.abs(Math.sin(S.pitch));
      put('home', nameOf(set.me) || 'Your Universe is Here', 'group', proj(Q.set(0, 0, 0)), smooth(.55, 1, wide), life.px * (.2 + .5 * lean) + 26, null, 0);
      for (const p of mates) { p.scr = p.mesh.visible ? proj(p.pos) : null; if (p.scr) put('u' + p.i, nameOf(p.name) || (p.os[0].m.from ? 'A friend’s Universe' : 'A connected Universe'), 'mem', p.scr, smooth(.55, 1, wide) * p.life * .9, p.size * .62 + 16, { mate: p.i }, 1); }
    }
    if (set.names === false && !override) want.splice(0, want.length, ...want.filter(l => l.key === hover)); // labels hidden: only the star under the pointer says its name. Pictures decide for themselves.
    if (!override) for (const l of want) if (l.x > 0 && l.x < view.w) l.x = clamp(l.x, l.w / 2 + 8, view.w - l.w / 2 - 8);
    want.sort((a, b) => a.pri - b.pri); shown = [];
    for (const l of want) { l.h = l.kind === 'group' ? 24 : 18; const hit = o => Math.abs(o.x - l.x) < (o.w + l.w) / 2 + 8 && Math.abs(o.y - l.y) < (o.h + l.h) / 2 + 2; if (shown.some(hit)) { if (l.alt == null) continue; l.y = l.alt; if (shown.some(hit)) continue; } if (l.x < -80 || l.x > view.w + 80 || !override && (l.y < (view.w < 641 ? 72 : 80) || l.y > view.h - api.floor)) continue; shown.push(l); }
    return shown;
  }
  const box = $('labels'), pool = new Map(); let hover = null;
  function dom(list) {
    for (const e of pool.values()) e.on = false;
    for (const l of list) {
      let e = pool.get(l.key); if (!e) { e = document.createElement('i'); e.a = 0; box.append(e); pool.set(l.key, e); }
      e.on = true; if (e.t !== l.text) e.textContent = e.t = l.text; if (e.k !== l.kind) e.className = e.k = l.kind;
      e.a += (l.a * (hover === l.key ? 1.4 : 1) - e.a) * .12; e.style.opacity = Math.min(1, e.a); e.style.transform = `translate(${(l.x - l.w / 2).toFixed(1)}px,${(l.y - l.h / 2).toFixed(1)}px)`;
    }
    for (const [k, e] of pool) if (!e.on) { e.a *= .85; e.style.opacity = e.a; if (e.a < .02) { e.remove(); pool.delete(k); } }
  }

  const at = r => r ? r.id || (r.person ? 'p' + r.person : r.mate != null ? 'u' + r.mate : 'g' + r.g) : null;
  function pick(x, y, slop = 30) {
    for (const p of mates) if (p.scr && p.u.uA.value > .3 && Math.hypot(p.scr[0] - x, p.scr[1] - y) < Math.max(p.size, slop)) return { mate: p.i };
    let best = null, bd = slop;
    for (const o of stars.values()) if (o.scr && o.life > .3) { const d = Math.hypot(o.scr[0] - x, o.scr[1] - y); if (d < bd) { bd = d; best = { id: o.m.id }; } }
    for (const p of folk) if (p.scr && p.star.u.uA.value > .25) { const d = Math.hypot(p.scr[0] - x, p.scr[1] - y); if (d < bd) { bd = d; best = { person: p.key }; } }
    return best || shown.find(l => l.ref && l.a > .1 && Math.abs(l.x - x) < l.w / 2 + 8 && Math.abs(l.y - y) < l.h / 2 + 8)?.ref || null;
  }

  // ---- hands
  const ptr = new Map(); let moved = 0, pinch = 0, mid = null, vel = [0, 0];
  const drag = (dx, dy, pan) => {
    orbit = false; idle = 0; ease = 9;
    if (pan) { const s = Math.exp(S.ld) * 2 * Math.tan(cam.fov * Math.PI / 360) / view.h, e = cam.matrixWorld.elements; S.pan.x -= (e[0] * dx - e[4] * dy) * s; S.pan.y -= (e[1] * dx - e[5] * dy) * s; S.pan.z -= (e[2] * dx - e[6] * dy) * s; S.pan.clampLength(0, Math.exp(S.ld) * 1.2); }
    else { G.yaw -= dx * .0052; G.pitch = clamp(G.pitch + dy * .0045, -1.45, 1.45); }
  };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; else moved = 99; pinch = 0; mid = null; vel = [0, 0]; cv.classList.add('drag'); api.ontouch?.(); });
  cv.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId);
    if (!p) { if (e.pointerType === 'mouse') { const h = pick(e.clientX, e.clientY); hover = at(h); cv.classList.toggle('hit', !!h); } return; }
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 1) { moved += Math.abs(dx) + Math.abs(dy); if (moved > 5) { drag(dx, dy, e.shiftKey || e.buttons & 2); vel = [dx, dy]; } }
    else { const [a, b] = [...ptr.values()], D = Math.hypot(a[0] - b[0], a[1] - b[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pinch) { ease = 12; setLd(G.ld - Math.log(D / pinch) * 1.5); drag(c[0] - mid[0], c[1] - mid[1], true); } pinch = D; mid = c; }
  });
  cv.addEventListener('pointerleave', () => { hover = null; });
  const up = e => { if (!ptr.delete(e.pointerId)) return; pinch = 0; mid = null; if (!ptr.size) { cv.classList.remove('drag'); if (e.type === 'pointerup' && moved <= 6) api.onpick?.(pick(e.clientX, e.clientY, e.pointerType === 'mouse' ? 26 : 38)); else if (moved < 99 && !(e.buttons & 2)) { ease = 3; G.yaw -= vel[0] * .03; G.pitch = clamp(G.pitch + vel[1] * .02, -1.45, 1.45); } } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); api.ontouch?.(); idle = 0; ease = 7; setLd(G.ld + clamp(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160) * (e.ctrlKey ? .008 : .0024)); }, { passive: false });
  cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (k) { e.preventDefault(); api.ontouch?.(); drag(...k, e.shiftKey); ease = 4; } else if (e.key === '+' || e.key === '=') { ease = 4; setLd(G.ld - .35); } else if (e.key === '-') { ease = 4; setLd(G.ld + .35); } });

  // ---- loop
  let last = 0, slow = 0, seen = 0;
  function tick(ms) {
    requestAnimationFrame(tick);
    const raw = (ms - last) / 1000, dt = Math.min(raw, .05); last = ms;
    if (override) return override(ms, dt);
    if (raw < .5) { seen++; slow = slow * .95 + raw * .05; if (seen > 90 && slow > .034 && dpr > .8) { dpr = Math.max(.75, dpr * .8); seen = 0; } }
    api.onframe?.(dt); step(dt); dom(render(innerWidth, innerHeight, dpr));
  }
  const api = {
    ok: true, set stage(v) { stageOn = v; if (v && !clock) stage = 1; }, set pulse(v) { beating = v; }, set labels(v) { set.names = v; }, get ports() { return ports.length; }, set me(v) { set.me = v; }, get life() { return { ...life, rich: homeU.uRich.value, form: homeU.uForm.value }; },
    // a neighbor the pointer is on, or the one asked for, with the stars that join it to this universe
    mate(i) { const p = mates[i ?? (hover?.[0] === 'u' ? +hover.slice(1) : -1)]; return p?.scr && p.u.uA.value > .3 ? { i: p.i, name: p.name, x: p.scr[0], y: p.scr[1], r: p.size, stars: p.os.map(o => o.m.t) } : null; }, get mates() { return mates.length; }, floor: 0, load, calm, days, born(id) { if (!calm) births.set(id, clock); },
    start() { view = { w: innerWidth, h: innerHeight, s: 1 }; homeSize(); requestAnimationFrame(tick); addEventListener('resize', () => { view.w = innerWidth; view.h = innerHeight; const was = home, at = Math.abs(G.ld - Math.log(was)) < .02; homeSize(); if (at) G.ld = Math.log(home); }); },
    jump(k) { S.ld = Math.log(home * k); G.ld = Math.log(home); G.yaw = away() - .12; S.yaw = G.yaw - .5; fly(.75); },
    far() { S.ld = G.ld = toLd(1); G.pitch = S.pitch = .62; G.yaw = away(); S.yaw = G.yaw - .5; fly(.35); }, // the first thing a newcomer sees: the whole life as one galaxy
    overview(sp) { focus = null; G.ld = Math.log(home); G.pitch = .5; G.yaw = away(); fly(sp ?? 1.5); },
    now(sp) { focus = null; G.ld = Math.log(view.w < view.h ? 7 : 4.6); G.pitch = .85; fly(sp ?? 1.2); },
    focus(id, sp) { focus = { id }; G.ld = Math.log(innerWidth < 641 ? 40 : 34); G.pitch = clamp(G.pitch, .12, .42); G.yaw = S.yaw + .5; fly(sp ?? 1.7); },
    focusPerson(k, sp) { focus = { p: k }; G.ld = Math.min(Math.log(reach(k) * (view.w < view.h ? 1.5 : 1)), Math.log(home)); G.pitch = .5; fly(sp ?? 1.6); }, spotOf(id) { return stars.get(id)?.pos.toArray(); }, get folk() { return folk.map(p => ({ key: p.key, name: p.name, ids: p.os.map(o => o.m.id), x: p.scr?.[0], y: p.scr?.[1] })); },
    focusGroup(i, sp) { focus = { g: i }; const a = view.w / view.h; G.ld = Math.log(shape(i) * 2.9 * (a < 1 ? 1.5 : 1)); G.pitch = .95; fly(sp ?? 1.6); },
    setScale(s, sp) { if (focus && s > .3) { focus = null; api.onblur?.(); } land(true); ease = sp ?? 8; idle = 0; S.pan.multiplyScalar(.9); setLd(toLd(s)); if (sp) settle(); },
    flyby(ids) { // ids from oldest to newest
      const tall = view.w < view.h; land(true); focus = null; orbit = false; settle();
      flight = { i: 0, at: null, stops: [{ far: true, ld: Math.log(Math.min(home * 4.6, 30000)), pitch: .62, go: 4.5, stay: 1.8 },
        ...ids.map((id, i) => id.p ? { p: id.p, ld: Math.log(reach(id.p) * (tall ? 1.35 : 1)), pitch: .42, go: 4, stay: 3 } : ({ id, ld: Math.log(tall ? 66 : 52), pitch: i % 2 ? .2 : .36, go: i ? 3.4 : 5.5, stay: 1.8 })), { now: true, ld: Math.log(tall ? 11 : 7.5), pitch: .7, go: 5, stay: .6 }] };
      leg();
    },
    land, get pose() { return [S.yaw, S.pitch, S.ld, S.tgt.x + S.pan.x, S.tgt.y + S.pan.y, S.tgt.z + S.pan.z]; }, get flight() { return flight && (flight.at || {}); },
    get scale() { return fromLd(S.ld); }, yearsAt, get goal() { return fromLd(G.ld); },
    get time() { return T; }, set time(v) { T = v == null || v >= nowYear() - .02 ? null : v; for (const o of stars.values()) place(o); },
    get first() { return minY; }, get groups() { return groups; }, get focused() { return focus; }, groupOf: id => stars.get(id)?.g, colorOf: m => 'rgb(' + tint(m).map(x => Math.round(x * 255)).join() + ')', get mood() { return mood; },
    offset(x, y) { offG = [x, y]; },
    // Draw into another canvas, once or as a perfect loop (phase 0..1 goes out and comes back).
    studio(fn) { override = fn; if (!fn) { view = { w: innerWidth, h: innerHeight, s: 1 }; homeSize(); if (!focus) G.ld = Math.min(G.ld, S.ld); } },
    draw(ctx, w, h, s, phase) { const a = 6.2832 * phase; uT.value = clock + 1.6 * Math.sin(a); const l = render(w, h, s, calm ? 0 : .16 * Math.sin(a)); ctx.drawImage(cv, 0, 0); return l; },
    fit(i, w, h) { // frame a constellation, or the current view, in a w by h picture; returns undo
      const keep = [S.yaw, S.pitch, S.ld, S.tgt.clone(), S.pan.clone(), focus]; const a = w / h;
      S.yaw = G.yaw; S.pitch = G.pitch; S.ld = G.ld; S.tgt.copy(aim());
      if (i != null) { focus = { g: i }; S.tgt.copy(aim()); S.pan.set(0, 0, 0); S.ld = Math.log(shape(i) * 2.9 * (a < 1 ? 1.12 / a : 1)); S.pitch = .95; }
      else if (innerWidth / innerHeight > a) S.ld += Math.log(Math.min(1.7, Math.sqrt(innerWidth / innerHeight / a)));
      return () => { [S.yaw, S.pitch, S.ld] = keep; S.tgt.copy(keep[3]); S.pan.copy(keep[4]); focus = keep[5]; };
    },
    get dpr() { return dpr; }, FONT,
  };
  return api;
})();
