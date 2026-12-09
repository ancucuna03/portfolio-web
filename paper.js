/* Úvod V2: listy papíru na hladině.
   Každý list je síť bodů (Verlet) s vazbami: dá se chytit, táhnout, otáčet,
   podržením zmačkat. Po chvíli bez dotyku se sám vrátí do výchozího rozložení. */
import * as THREE from './lib/three.module.min.js';

export function initPaper(host, sheets, opts = {}) {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let renderer;
  try {
    // na retině se vyhlazování nepozná a stojí hodně výkonu, proto jen na běžných displejích
    renderer = new THREE.WebGLRenderer({ antialias: (devicePixelRatio || 1) < 1.75, alpha: true, preserveDrawingBuffer: false });
  } catch (e) { return null; }
  // na telefonu se kreslí ve vyšším rozlišení, aby plakáty nebyly rozmazané
  renderer.setPixelRatio(Math.min(innerWidth < 760 ? 2.5 : 2, devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.autoClear = false;
  renderer.shadowMap.type = THREE.VSMShadowMap; // rozmazaný, měkký stín bez schodů
  host.appendChild(renderer.domElement);
  const cv = renderer.domElement;

  const scene = new THREE.Scene();
  const FOV = 30, CAMZ = 12;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  camera.position.set(0, 0, CAMZ);

  // světlo jako v galerii: skoro neutrální a rovnoměrné, aby barvy plakátů seděly,
  // přehyby modeluje jen měkké hlavní světlo zleva shora
  scene.add(new THREE.HemisphereLight(0xffffff, 0xdcdde0, 2.05));
  const sun = new THREE.DirectionalLight(0xfffaf3, 1.0);
  sun.position.set(-4, 5, 9);
  const fill = new THREE.DirectionalLight(0xf2f5ff, 0.18); fill.position.set(6, -3, 7); scene.add(fill);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 14; sun.shadow.blurSamples = 16;
  const sc = sun.shadow.camera; sc.left = -9; sc.right = 9; sc.top = 6; sc.bottom = -6; sc.near = 1; sc.far = 30;
  scene.add(sun);
  // hladina pod listy: jen přijímá jemný stín
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ opacity: 0.16 }));
  floor.position.z = -0.9; floor.receiveShadow = true; scene.add(floor);
  // stín k okrajům plátna plynule vybledne, aby nebyl useknutý na konci úvodu
  const edge = { value: new THREE.Vector4(-5, 5, -3, 3) };
  floor.material.onBeforeCompile = sh => {
    sh.uniforms.uEdge = edge;
    sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec2 vW;\nvoid main() {\n vW = (modelMatrix * vec4(position, 1.0)).xy;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying vec2 vW; uniform vec4 uEdge;\nvoid main() {')
      .replace(/}\s*$/, ' float fx = smoothstep(uEdge.x, uEdge.x + 1.2, vW.x) * (1.0 - smoothstep(uEdge.y - 1.2, uEdge.y, vW.x));\n float fy = smoothstep(uEdge.z, uEdge.z + 1.4, vW.y) * (1.0 - smoothstep(uEdge.w - 1.2, uEdge.w, vW.y));\n gl_FragColor.a *= fx * fy;\n}');
  };

  const loader = new THREE.TextureLoader();
  // struktura papíru: jemné zrno a vlákna, jen jako reliéf a drobná nerovnost barvy
  const grain = (() => {
    const N = 512, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data;
    for (let i = 0; i < N * N; i++) { const v = 128 + (Math.random() - .5) * 70; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    g.globalAlpha = .08; g.strokeStyle = '#fff'; g.lineWidth = .6;
    for (let k = 0; k < 900; k++) { // vlákna
      const x = Math.random() * N, y = Math.random() * N, a = Math.random() * 6.28, l = 4 + Math.random() * 14;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + .6) * l * .5, y + Math.sin(a + .6) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    g.globalAlpha = 1; g.filter = 'blur(.6px)'; g.drawImage(c, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5);
    return t;
  })();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // ---------- sestavení listů ----------
  const S = sheets.map((d, k) => {
    const ar = d.w / d.h;
    const NY = 26, NX = Math.max(8, Math.round(NY * ar));
    const n = NX * NY;
    // simulace běží na hrubší síti, zobrazujeme ji ale 3× jemněji a hladce proloženou
    // (Catmull-Rom), takže zmačkaný papír nemá viditelné trojúhelníky
    const UP = 3, DX = (NX - 1) * UP + 1, DY = (NY - 1) * UP + 1;
    const geo = new THREE.PlaneGeometry(1, 1, DX - 1, DY - 1);
    const wts = (N, D) => { const ix = new Int32Array(D * 4), w = new Float32Array(D * 4);
      for (let k = 0; k < D; k++) { const u = k / UP, i = Math.min(N - 2, Math.floor(u)), t = u - i, t2 = t * t, t3 = t2 * t;
        const c = [-.5 * t3 + t2 - .5 * t, 1.5 * t3 - 2.5 * t2 + 1, -1.5 * t3 + 2 * t2 + .5 * t, .5 * t3 - .5 * t2];
        for (let m = 0; m < 4; m++) { ix[k * 4 + m] = Math.max(0, Math.min(N - 1, i - 1 + m)); w[k * 4 + m] = c[m]; } }
      return { ix, w }; };
    const WX = wts(NX, DX), WY = wts(NY, DY), fine = new Float32Array(DX * DY * 3);
    const pos = geo.attributes.position;
    pos.setUsage(THREE.DynamicDrawUsage);
    const tex = loader.load(d.src, () => { tex.needsUpdate = true; });
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
    const front = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0, bumpMap: grain, bumpScale: 0.3, side: THREE.FrontSide }));
    const back = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xe9e7e1, roughness: 1, metalness: 0, bumpMap: grain, bumpScale: 0.3, side: THREE.BackSide }));
    for (const m of [front, back]) { m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; scene.add(m); }
    front.userData.k = k;

    // vazby: struktura, smyk, ohyb
    const C = [];
    const id = (x, y) => y * NX + x;
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      if (x < NX - 1) C.push(id(x, y), id(x + 1, y), 0);
      if (y < NY - 1) C.push(id(x, y), id(x, y + 1), 0);
      if (x < NX - 1 && y < NY - 1) { C.push(id(x, y), id(x + 1, y + 1), 1); C.push(id(x + 1, y), id(x, y + 1), 1); }
      if (x < NX - 2) C.push(id(x, y), id(x + 2, y), 2);
      if (y < NY - 2) C.push(id(x, y), id(x, y + 2), 2);
    }
    const nc = C.length / 3;
    const ca = new Int32Array(nc), cb = new Int32Array(nc), ct = new Uint8Array(nc), cl = new Float32Array(nc);
    for (let i = 0; i < nc; i++) { ca[i] = C[i * 3]; cb[i] = C[i * 3 + 1]; ct[i] = C[i * 3 + 2]; }

    // náhodné cíle pro muchlání (bod v kouli)
    // plynulé pole cílů pro zmačkání: sousední body jdou stejným směrem, takže se list
    // shrne do měkkých vln jako rozmočený papír, ne do ostrých zlomů
    const rnd = new Float32Array(n * 3), ph = Array.from({ length: 6 }, () => Math.random() * 6.28);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const i = y * NX + x, u = x / (NX - 1) - 0.5, v = y / (NY - 1) - 0.5;
      rnd[i * 3] = 0.55 * u + 0.35 * Math.sin(v * 5.0 + ph[0]) * Math.cos(u * 3.0 + ph[1]);
      rnd[i * 3 + 1] = -0.55 * v + 0.35 * Math.sin(u * 4.4 + ph[2]) * Math.cos(v * 3.4 + ph[3]);
      rnd[i * 3 + 2] = 0.45 * Math.sin(u * 4.0 + v * 3.0 + ph[4]) * Math.cos(u * 2.0 - v * 4.0 + ph[5]);
    }
    return {
      d, k, NX, NY, n, geo, pos, front, back, ar, DX, DY, WX, WY, fine,
      p: new Float32Array(n * 3), out: new Float32Array(n * 3), tmp: new Float32Array(n * 3), q: new Float32Array(n * 3), rest: new Float32Array(n * 3),
      local: new Float32Array(n * 2), off: new Float32Array(n * 3), ca, cb, ct, cl, nc, rnd,
      home: 1, releasedAt: -1e9, grabbed: -1, crumple: 0, phase: Math.random() * 6.28,
    };
  });

  // ---------- rozložení (výchozí stav) ----------
  let vw = 1, vh = 1, mobile = false;
  function visible() { const h = 2 * CAMZ * Math.tan(FOV * Math.PI / 360); return { h, w: h * camera.aspect }; }
  function layout(first) {
    const V = visible();
    mobile = vw < 760;
    const L = opts.layout(mobile);
    S.forEach((s, k) => {
      const c = L[k];
      const H = V.h * c.s, W = H * s.ar;
      s.W = W; s.H = H;
      s.cx = c.x * V.w / 2; s.cy = c.y * V.h / 2; s.cz = k * 0.16;
      s.rot = c.r * Math.PI / 180; s.tilt = (c.t || 0) * Math.PI / 180; s.curl = c.c ?? 0.12;
      for (let y = 0; y < s.NY; y++) for (let x = 0; x < s.NX; x++) {
        const i = y * s.NX + x;
        s.local[i * 2] = (x / (s.NX - 1) - 0.5) * W;
        s.local[i * 2 + 1] = (0.5 - y / (s.NY - 1)) * H;
      }
      restShape(s, 0);
      for (let i = 0; i < s.nc; i++) {
        const a = s.ca[i] * 3, b = s.cb[i] * 3;
        s.cl[i] = Math.hypot(s.rest[a] - s.rest[b], s.rest[a + 1] - s.rest[b + 1], s.rest[a + 2] - s.rest[b + 2]);
      }
      if (first) { s.p.set(s.rest); s.q.set(s.rest); }
    });
  }
  // výchozí tvar: mírně prohnutý list, pomalu se pohupuje na vodě
  function restShape(s, t) {
    const cr = Math.cos(s.rot), sr = Math.sin(s.rot), ct = Math.cos(s.tilt), st = Math.sin(s.tilt);
    const bob = still ? 0 : 1;
    for (let i = 0; i < s.n; i++) {
      const lx = s.local[i * 2], ly = s.local[i * 2 + 1];
      const u = lx / s.W, v = ly / s.H;
      let z = s.curl * (u * u * 2 + 0.6 * v * v) * s.H * 0.5;
      z += bob * 0.05 * s.H * Math.sin(t * 0.55 + s.phase + u * 2.6 + v * 1.4);
      z += bob * 0.025 * s.H * Math.sin(t * 0.8 + s.phase * 1.7 - v * 3.1);
      // naklonění kolem osy x, pak rotace v rovině
      const y1 = ly * ct - z * st, z1 = ly * st + z * ct;
      const x2 = lx * cr - y1 * sr, y2 = lx * sr + y1 * cr;
      const dx = bob * 0.02 * Math.sin(t * 0.3 + s.phase), dy = bob * 0.025 * Math.cos(t * 0.27 + s.phase * 1.3);
      s.rest[i * 3] = s.cx + x2 + dx; s.rest[i * 3 + 1] = s.cy + y2 + dy; s.rest[i * 3 + 2] = s.cz + z1;
    }
  }

  // ---------- ovládání ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const P = { x: 0, y: 0, down: false, sheet: null, idx: -1, z: 0, zLift: 0, t0: 0, sx: 0, sy: 0, moved: 0, still: 0, wx: 0, wy: 0, lastMove: 0 };
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hitP = new THREE.Vector3();
  let hoverK = -1;

  function setNdc(e) {
    const b = cv.getBoundingClientRect();
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    return b;
  }
  function pick() {
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(S.map(s => s.front).concat(S.map(s => s.back)), false);
    if (!hits.length) return null;
    // vrchní list je ten, který se kreslí jako poslední (pořadí vrstev), ne ten nejblíž kameře
    let best = null, bo = -1;
    for (const h of hits) { const s = S.find(s => s.front === h.object || s.back === h.object); const o = order.indexOf(s.k); if (o > bo) { bo = o; best = h; } }
    return best;
  }
  function nearestIndex(s, pt) {
    let best = -1, bd = 1e9;
    for (let i = 0; i < s.n; i++) {
      const dx = s.p[i * 3] - pt.x, dy = s.p[i * 3 + 1] - pt.y, dz = s.p[i * 3 + 2] - pt.z;
      const d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function pointerWorld(z) {
    ray.setFromCamera(ndc, camera);
    plane.constant = -z;
    ray.ray.intersectPlane(plane, hitP);
    return hitP;
  }
  function down(e) {
    setNdc(e);
    const h = pick(); if (!h) return false;
    const s = S.find(s => s.front === h.object || s.back === h.object);
    P.down = true; P.sheet = s; P.idx = nearestIndex(s, h.point); P.z = h.point.z; P.zLift = 0;
    P.t0 = performance.now(); P.sx = e.clientX; P.sy = e.clientY; P.moved = 0; P.still = 0; P.lastMove = P.t0;
    s.grabbed = P.idx; s.home = 0;
    order.splice(order.indexOf(s.k), 1); order.push(s.k); // chycený list jde navrch
    const g = P.idx * 3;
    for (let i = 0; i < s.n * 3; i += 3) { s.off[i] = s.p[i] - s.p[g]; s.off[i + 1] = s.p[i + 1] - s.p[g + 1]; s.off[i + 2] = s.p[i + 2] - s.p[g + 2]; }
    cv.style.cursor = 'grabbing';
    opts.onGrab && opts.onGrab(s.d);
    return true;
  }
  function move(e) {
    const b = setNdc(e);
    P.x = e.clientX - b.left; P.y = e.clientY - b.top;
    if (P.down) {
      const m = Math.hypot(e.clientX - P.sx, e.clientY - P.sy);
      if (m > P.moved) P.moved = m;
      if (e.movementX || e.movementY) P.lastMove = performance.now();
    } else if (e.pointerType === 'mouse') {
      const h = pick();
      const k = h ? S.find(s => s.front === h.object || s.back === h.object).k : -1;
      if (k !== hoverK) { hoverK = k; cv.style.cursor = k >= 0 ? 'grab' : ''; opts.onHover && opts.onHover(k >= 0 ? S[k].d : null); }
    }
    opts.onPointer && opts.onPointer(P.x, P.y);
  }
  function up() {
    if (!P.down) return;
    const s = P.sheet, dt = performance.now() - P.t0;
    s.grabbed = -1; s.releasedAt = performance.now();
    P.down = false; P.sheet = null;
    cv.style.cursor = hoverK >= 0 ? 'grab' : '';
    if (P.moved < 6 && dt < 320 && s.crumple < 0.05 && opts.onClick) opts.onClick(s.d);
  }
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; if (down(e)) { cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => { if (!P.down && hoverK >= 0) { hoverK = -1; cv.style.cursor = ''; opts.onHover && opts.onHover(null); } });
  // na dotyku: jen když prst trefí list, zabráníme posunu stránky
  cv.addEventListener('touchstart', e => {
    const t = e.touches[0]; if (!t) return;
    setNdc(t); if (pick()) e.preventDefault();
  }, { passive: false });
  cv.addEventListener('touchmove', e => { if (P.down) e.preventDefault(); }, { passive: false });

  // ---------- simulace ----------
  const STIFF = [1, 0.9, 0.7];
  // kolize listu se sebou samým: body papíru se nesmí přiblížit víc než na tloušťku,
  // takže se list nemůže prostrčit sám sebou (prostorová mřížka, kontrolujeme jen sousední buňky)
  const HS = 8192, head = new Int32Array(HS), nxt = new Int32Array(4096), cellOf = new Int32Array(4096 * 3);
  function selfCollide(s) {
    const p = s.p, h = (s.W / (s.NX - 1)) * 1.08, h2 = h * h, inv = 1 / h, NX = s.NX;
    head.fill(-1);
    const key = (x, y, z) => (((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0) % HS;
    for (let i = 0; i < s.n; i++) {
      const x = Math.floor(p[i * 3] * inv), y = Math.floor(p[i * 3 + 1] * inv), z = Math.floor(p[i * 3 + 2] * inv);
      cellOf[i * 3] = x; cellOf[i * 3 + 1] = y; cellOf[i * 3 + 2] = z;
      const k = key(x, y, z); nxt[i] = head[k]; head[k] = i;
    }
    for (let i = 0; i < s.n; i++) {
      const ix = i % NX, iy = (i / NX) | 0, cx = cellOf[i * 3], cy = cellOf[i * 3 + 1], cz = cellOf[i * 3 + 2];
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
        for (let j = head[key(cx + dx, cy + dy, cz + dz)]; j >= 0; j = nxt[j]) {
          if (j <= i) continue;
          const jx = j % NX, jy = (j / NX) | 0;
          if (Math.abs(jx - ix) <= 2 && Math.abs(jy - iy) <= 2) continue; // sousedi v síti
          const a = i * 3, b = j * 3;
          const ex = p[b] - p[a], ey = p[b + 1] - p[a + 1], ez = p[b + 2] - p[a + 2], d2 = ex * ex + ey * ey + ez * ez;
          if (d2 >= h2 || d2 < 1e-12) continue;
          const d = Math.sqrt(d2), c = (h - d) / d * 0.5;
          const wa = i === s.grabbed ? 0 : 1, wb = j === s.grabbed ? 0 : 1, ws = wa + wb; if (!ws) continue;
          const fa = c * 2 * wa / ws, fb = c * 2 * wb / ws;
          p[a] -= ex * fa; p[a + 1] -= ey * fa; p[a + 2] -= ez * fa;
          p[b] += ex * fb; p[b + 1] += ey * fb; p[b + 2] += ez * fb;
        }
      }
    }
  }
  const HOME_K = 0.07, DELAY = 14000, RAMP = 5000;
  function step(t, now) {
    for (const s of S) {
      restShape(s, t);
      const p = s.p, q = s.q, r = s.rest;
      // návrat: po pauze se pomalu přitáhne do výchozí polohy
      if (s.grabbed < 0) {
        const a = (now - s.releasedAt - DELAY) / RAMP;
        s.home = a <= 0 ? 0 : a >= 1 ? 1 : a * a * (3 - 2 * a);
        if (s.home > 0.2) s.crumple = Math.max(0, s.crumple - 0.012);
      }
      // muchlání: podržení bez pohybu
      if (s.grabbed >= 0) {
        const idle = now - P.lastMove, held = now - P.t0;
        if (held > 1000 && P.moved < 5) s.crumple = Math.min(1, s.crumple + 0.006);
      }
      const damp = 0.94 - 0.08 * s.home, hk = 0.045 * s.home;
      for (let i = 0, j = 0; i < s.n; i++, j += 3) {
        for (let c = 0; c < 3; c++) {
          let v = (p[j + c] - q[j + c]) * (damp - 0.04 * s.crumple);
          if (v > 0.12) v = 0.12; else if (v < -0.12) v = -0.12;
          q[j + c] = p[j + c];
          // návrat jako klidné doklouzání: posun se zapíše i do minulé polohy,
          // takže nevzniká rychlost a list nepřekmitne (žádné gumové pérování)
          const pull = (r[j + c] - p[j + c]) * hk;
          p[j + c] += v + pull; q[j + c] += pull;
        }
        if (s.crumple < 0.05) p[j + 2] += (r[j + 2] - p[j + 2]) * 0.03;
      }
      if (s.grabbed >= 0) {
        // držený bod jde za kurzorem, list se zvedne nad ostatní
        P.zLift += (0.3 - P.zLift) * 0.08;
        const w = pointerWorld(P.z + P.zLift);
        P.wx = w.x; P.wy = w.y;
        if (s.crumple > 0) {
          // zmačkání: list se kolem prstu stáhne k sobě a přebytek papíru jde do měkkých vln
          // nahoru a dolů, takže se vrstvy nekříží a nic neproblikává
          const c = s.crumple, sq = 1 - 0.45 * c, A = s.H * 0.2 * c, f = 0.04;
          const gz = P.z + P.zLift;
          for (let i = 0, j = 0; i < s.n; i++, j += 3) {
            p[j] += (w.x + s.off[j] * sq - p[j]) * f;
            p[j + 1] += (w.y + s.off[j + 1] * sq - p[j + 1]) * f;
            p[j + 2] += (gz + s.off[j + 2] * sq + s.rnd[j + 2] * A - p[j + 2]) * f;
          }
        }
      }
      if (s.grabbed >= 0) {
        const gx = s.grabbed % s.NX, gy = (s.grabbed / s.NX) | 0, RG = 4;
        for (let y = Math.max(0, gy - RG); y <= Math.min(s.NY - 1, gy + RG); y++)
          for (let x = Math.max(0, gx - RG); x <= Math.min(s.NX - 1, gx + RG); x++) {
            const dd = ((x - gx) ** 2 + (y - gy) ** 2) / (RG * RG); if (dd >= 1) continue;
            const j = (y * s.NX + x) * 3, w = (1 - dd) * (1 - dd) * 0.35 * (1 - s.crumple);
            p[j] += (P.wx + s.off[j] - p[j]) * w; p[j + 1] += (P.wy + s.off[j + 1] - p[j + 1]) * w; p[j + 2] += (P.z + P.zLift + s.off[j + 2] - p[j + 2]) * w;
          }
      }
      const gi = s.grabbed, bendK = STIFF[2] * (1 - 0.6 * s.crumple);
      const active = gi >= 0 || s.home < 0.98;
      for (let it = 0; it < 8; it++) {
        if (active && (s.crumple > 0.02 ? it % 2 === 1 : it === 3 || it === 7)) selfCollide(s);
        if (gi >= 0) { p[gi * 3] = P.wx; p[gi * 3 + 1] = P.wy; p[gi * 3 + 2] = P.z + P.zLift; }
        for (let c = 0; c < s.nc; c++) {
          const a = s.ca[c] * 3, b = s.cb[c] * 3;
          const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
          const typ = s.ct[c];
          let k = typ === 2 ? bendK : STIFF[typ];
          // ohybové vazby brání jen stlačení přes míru (papír se dá přehnout)
          if (typ === 2 && d > s.cl[c]) k = 1;
          const diff = (d - s.cl[c]) / d * 0.5 * k;
          const wa = a === gi * 3 ? 0 : 1, wb = b === gi * 3 ? 0 : 1, ws = wa + wb;
          if (!ws) continue;
          const fa = diff * 2 * wa / ws, fb = diff * 2 * wb / ws;
          p[a] += dx * fa; p[a + 1] += dy * fa; p[a + 2] += dz * fa;
          p[b] -= dx * fb; p[b + 1] -= dy * fb; p[b + 2] -= dz * fb;
        }
      }
      if (active && s.crumple > 0.02) selfCollide(s);
    }
  }

  // pro zobrazení síť ještě dvakrát vyhladíme (průměr se sousedy), aby záhyby byly oblé
  function smooth(s) {
    const { NX, NY } = s; let a = s.p, b = s.tmp;
    for (let pass = 0; pass < 2; pass++) {
      const o = pass ? s.out : b;
      for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
        const i = (y * NX + x) * 3;
        if (x === 0 || y === 0 || x === NX - 1 || y === NY - 1) { o[i] = a[i]; o[i + 1] = a[i + 1]; o[i + 2] = a[i + 2]; continue; }
        const l = i - 3, r = i + 3, u = i - NX * 3, d = i + NX * 3;
        for (let c = 0; c < 3; c++) o[i + c] = a[i + c] * 0.5 + (a[l + c] + a[r + c] + a[u + c] + a[d + c]) * 0.125;
      }
      a = o;
    }
  }
  function refine(s) {
    const { DX, DY, NX, WX, WY, out: a, fine: o } = s, tmp = refine.t && refine.t.length >= DX * s.NY * 3 ? refine.t : (refine.t = new Float32Array(DX * s.NY * 3));
    for (let y = 0; y < s.NY; y++) for (let x = 0; x < DX; x++) { // nejdřív ve směru x
      const d = (y * DX + x) * 3; let r0 = 0, r1 = 0, r2 = 0;
      for (let m = 0; m < 4; m++) { const i = (y * NX + WX.ix[x * 4 + m]) * 3, w = WX.w[x * 4 + m]; r0 += a[i] * w; r1 += a[i + 1] * w; r2 += a[i + 2] * w; }
      tmp[d] = r0; tmp[d + 1] = r1; tmp[d + 2] = r2;
    }
    for (let y = 0; y < DY; y++) for (let x = 0; x < DX; x++) { // pak ve směru y
      const d = (y * DX + x) * 3; let r0 = 0, r1 = 0, r2 = 0;
      for (let m = 0; m < 4; m++) { const i = (WY.ix[y * 4 + m] * DX + x) * 3, w = WY.w[y * 4 + m]; r0 += tmp[i] * w; r1 += tmp[i + 1] * w; r2 += tmp[i + 2] * w; }
      o[d] = r0; o[d + 1] = r1; o[d + 2] = r2;
    }
  }
  // vrstvy: nejdřív hladina se stíny všech listů, pak každý list zvlášť s vlastní hloubkou,
  // takže list leží vždy celý nad tím pod ním a nikdy jím neprojde
  const order = S.map(s => s.k);
  let sfc = 0;
  function render() {
    renderer.clear();
    // stín je měkký a rozmazaný, stačí ho přepočítat obden
    renderer.shadowMap.needsUpdate = (sfc++ & 1) === 0;
    for (const s of S) { s.front.material.colorWrite = s.back.material.colorWrite = false; s.front.material.depthWrite = s.back.material.depthWrite = false; }
    renderer.render(scene, camera);
    for (const s of S) { s.front.material.colorWrite = s.back.material.colorWrite = true; s.front.material.depthWrite = s.back.material.depthWrite = true; }
    floor.visible = false;
    for (const k of order) {
      S.forEach(s => { s.front.visible = s.back.visible = s.k === k; });
      renderer.clearDepth();
      renderer.render(scene, camera);
    }
    S.forEach(s => { s.front.visible = s.back.visible = true; });
    floor.visible = true;
  }
  function upload() {
    for (const s of S) { smooth(s); refine(s); s.pos.array.set(s.fine); s.pos.needsUpdate = true; s.geo.computeVertexNormals(); }
  }

  // ---------- smyčka ----------
  let raf = 0, vis = true, held = false, t0 = performance.now(), last = t0;
  // když stroj nestíhá, ubereme jednou na rozlišení plátna; na rychlém počítači se nic nemění
  let slow = 0, fast = 0, eased = false;
  const PR = Math.min(innerWidth < 760 ? 2.5 : 2, devicePixelRatio || 1);
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = now - last; last = now;
    if (!eased && dt > 0 && dt < 500) {
      if (dt > 22) slow++; else fast++;
      if (slow > 30 && slow > fast * 0.5) { eased = true; renderer.setPixelRatio(Math.max(1, Math.min(1.5, PR))); resize(); }
      else if (fast > 240) { slow = 0; fast = 0; }
    }
    step((now - t0) / 1000, now);
    upload(); render();
  }
  const run = () => { cancelAnimationFrame(raf); if (!vis || held) return; last = performance.now(); raf = requestAnimationFrame(frame); };
  function resize() {
    const b = host.getBoundingClientRect();
    vw = b.width; vh = b.height;
    renderer.setSize(vw, vh, false);
    cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
    camera.aspect = vw / vh; camera.updateProjectionMatrix();
    layout(!resize.done); resize.done = true;
    { const V = visible(), k = (CAMZ + 0.9) / CAMZ; edge.value.set(-V.w / 2 * k, V.w / 2 * k, -V.h / 2 * k, V.h / 2 * k); sc.left = -V.w / 2 - 3; sc.right = V.w / 2 + 3; sc.top = V.h / 2 + 3; sc.bottom = -V.h / 2 - 3; sc.updateProjectionMatrix(); }
    if (still) { S.forEach(s => { s.p.set(s.rest); s.q.set(s.rest); }); }
    upload(); render();
  }
  new ResizeObserver(resize).observe(host);
  resize();
  new IntersectionObserver(en => { vis = en[0].isIntersecting; run(); }).observe(host);

  return {
    // při otevřeném projektu se úvod zastaví: jinak by se pod rozostřeným pozadím překresloval pořád dokola
    pause() { held = true; cancelAnimationFrame(raf); },
    resume() { held = false; run(); },
    // rozhodit listy (např. tlačítkem)
    scatter() {
      const now = performance.now();
      S.forEach(s => {
        s.releasedAt = now; s.home = 0;
        const ax = (Math.random() - 0.5) * 0.25, ay = (Math.random() - 0.5) * 0.25;
        for (let i = 0; i < s.n; i++) {
          const j = i * 3, u = s.local[i * 2] / s.W, v = s.local[i * 2 + 1] / s.H;
          s.q[j] -= ax + v * 0.06; s.q[j + 1] -= ay - u * 0.06; s.q[j + 2] -= Math.sin(u * 5 + v * 3) * 0.08;
        }
      });
    },
  };
}
