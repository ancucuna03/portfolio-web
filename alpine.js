/* Direct Alpine: osekaná část nástroje Anny Miřátské — jen vrstevnice z jedné hory.
   Pole jasu, marching squares a kreslení jsou převzaté z jejího nástroje,
   ovládání je zkrácené na hustotu, tloušťku, hladkost a barvy. */
export function initAlpine(box, opts = {}) {
  const cv = box.querySelector('canvas');
  const ctx = cv.getContext('2d', { alpha: false });
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const m = { density: 55, thick: 30, smooth: 30, bg: '#0e0e12', line: '#f2efe6' };
  let src = null, cw = 0, ch = 0, dpr = 1;
  const cache = new Map();
  let want = 0, raf = 0, fast = false, stopped = false;

  /* ---------- zdroj: jas obrázku v malém rozlišení ---------- */
  function readSource(im) {
    const W = 480, H = Math.max(2, Math.round(W * im.naturalHeight / im.naturalWidth));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data, lum = new Float32Array(W * H);
    for (let i = 0, j = 0; i < W * H; i++, j += 4) lum[i] = (d[j] * 0.299 + d[j + 1] * 0.587 + d[j + 2] * 0.114) / 255;
    return { W, H, lum };
  }

  function boxBlur(f, w, h, r, passes) {
    if (r < 1) return f;
    const tmp = new Float32Array(w * h);
    for (let p = 0; p < passes; p++) {
      for (let y = 0; y < h; y++) {
        let s = 0; const row = y * w;
        for (let x = -r; x <= r; x++) s += f[row + clamp(x, 0, w - 1)];
        for (let x = 0; x < w; x++) { tmp[row + x] = s / (2 * r + 1); s += f[row + clamp(x + r + 1, 0, w - 1)] - f[row + clamp(x - r, 0, w - 1)]; }
      }
      for (let x = 0; x < w; x++) {
        let s = 0;
        for (let y = -r; y <= r; y++) s += tmp[clamp(y, 0, h - 1) * w + x];
        for (let y = 0; y < h; y++) { f[y * w + x] = s / (2 * r + 1); s += tmp[clamp(y + r + 1, 0, h - 1) * w + x] - tmp[clamp(y - r, 0, h - 1) * w + x]; }
      }
    }
    return f;
  }

  function buildField(gw, blurR) {
    const gh = Math.max(2, Math.round(gw * src.H / src.W));
    const f = new Float32Array(gw * gh);
    for (let y = 0; y < gh; y++) {
      const sy = clamp(((y + 0.5) / gh) * (src.H - 1), 0, src.H - 1), y0 = sy | 0, y1 = Math.min(y0 + 1, src.H - 1), fy = sy - y0;
      for (let x = 0; x < gw; x++) {
        const sx = clamp(((x + 0.5) / gw) * (src.W - 1), 0, src.W - 1), x0 = sx | 0, x1 = Math.min(x0 + 1, src.W - 1), fx = sx - x0;
        f[y * gw + x] = (src.lum[y0 * src.W + x0] * (1 - fx) + src.lum[y0 * src.W + x1] * fx) * (1 - fy)
                      + (src.lum[y1 * src.W + x0] * (1 - fx) + src.lum[y1 * src.W + x1] * fx) * fy;
      }
    }
    boxBlur(f, gw, gh, blurR, 3);
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < f.length; i++) { const v = f[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
    if (hi - lo > 1e-6) for (let i = 0; i < f.length; i++) f[i] = (f[i] - lo) / (hi - lo);
    return { f, gw, gh };
  }

  /* ---------- marching squares: úsečky spojené do plynulých vrstevnic ---------- */
  function traceContours(F, lvl, w, h) {
    const { gw, gh, f } = F, sx = w / (gw - 1), sy = h / (gh - 1);
    const itp = (a, b) => { const d = b - a; return clamp(Math.abs(d) < 1e-9 ? 0.5 : (lvl - a) / d, 0, 1); };
    const hId = (x, y) => (y * gw + x) * 2, vId = (x, y) => (y * gw + x) * 2 + 1;
    const adj = new Map(), pt = new Map();
    const addPt = (id, px, py) => { if (!pt.has(id)) pt.set(id, [px, py]); };
    const link = (a, b) => {
      let la = adj.get(a); if (!la) { la = []; adj.set(a, la); } la.push(b);
      let lb = adj.get(b); if (!lb) { lb = []; adj.set(b, lb); } lb.push(a);
    };
    for (let y = 0; y < gh - 1; y++) {
      const r0 = y * gw, r1 = (y + 1) * gw;
      for (let x = 0; x < gw - 1; x++) {
        const tl = f[r0 + x], tr = f[r0 + x + 1], br = f[r1 + x + 1], bl = f[r1 + x];
        let idx = 0; if (tl > lvl) idx |= 8; if (tr > lvl) idx |= 4; if (br > lvl) idx |= 2; if (bl > lvl) idx |= 1;
        if (idx === 0 || idx === 15) continue;
        const Tid = hId(x, y), Tp = [(x + itp(tl, tr)) * sx, y * sy];
        const Rid = vId(x + 1, y), Rp = [(x + 1) * sx, (y + itp(tr, br)) * sy];
        const Bid = hId(x, y + 1), Bp = [(x + itp(bl, br)) * sx, (y + 1) * sy];
        const Lid = vId(x, y), Lp = [x * sx, (y + itp(tl, bl)) * sy];
        const C = (a, pa, b, pb) => { addPt(a, pa[0], pa[1]); addPt(b, pb[0], pb[1]); link(a, b); };
        switch (idx) {
          case 1: C(Lid, Lp, Bid, Bp); break;
          case 2: C(Bid, Bp, Rid, Rp); break;
          case 3: C(Lid, Lp, Rid, Rp); break;
          case 4: C(Tid, Tp, Rid, Rp); break;
          case 5: C(Lid, Lp, Tid, Tp); C(Bid, Bp, Rid, Rp); break;
          case 6: C(Tid, Tp, Bid, Bp); break;
          case 7: C(Lid, Lp, Tid, Tp); break;
          case 8: C(Lid, Lp, Tid, Tp); break;
          case 9: C(Tid, Tp, Bid, Bp); break;
          case 10: C(Lid, Lp, Bid, Bp); C(Tid, Tp, Rid, Rp); break;
          case 11: C(Tid, Tp, Rid, Rp); break;
          case 12: C(Lid, Lp, Rid, Rp); break;
          case 13: C(Bid, Bp, Rid, Rp); break;
          case 14: C(Lid, Lp, Bid, Bp); break;
        }
      }
    }
    const seen = new Set(), out = [];
    const walk = (start) => {
      const line = []; let prev = -1, cur = start;
      while (cur !== undefined && !seen.has(cur)) {
        seen.add(cur); const p = pt.get(cur); if (p) line.push(p);
        const ns = adj.get(cur) || []; let nx;
        for (const n of ns) { if (n !== prev && !seen.has(n)) { nx = n; break; } }
        prev = cur; cur = nx;
      }
      return line;
    };
    for (const [id, ns] of adj) { if (ns.length === 1 && !seen.has(id)) { const l = walk(id); if (l.length > 1) out.push(l); } }
    for (const [id] of adj) { if (!seen.has(id)) { const l = walk(id); if (l.length > 1) { l.push(l[0]); out.push(l); } } }
    return out;
  }

  function lines(gw, blurR, levels, w, h) {
    const key = gw + '|' + blurR + '|' + levels + '|' + Math.round(w) + 'x' + Math.round(h);
    let all = cache.get(key);
    if (!all) {
      const F = buildField(gw, blurR);
      all = [];
      for (let li = 1; li <= levels; li++) all.push(traceContours(F, li / (levels + 1), w, h));
      if (cache.size > 12) cache.clear();
      cache.set(key, all);
    }
    return all;
  }

  function path(points) {
    ctx.moveTo(points[0][0], points[0][1]);
    for (let k = 1; k < points.length; k++) {
      const mx = (points[k - 1][0] + points[k][0]) / 2, my = (points[k - 1][1] + points[k][1]) / 2;
      ctx.quadraticCurveTo(points[k - 1][0], points[k - 1][1], mx, my);
    }
    const p = points[points.length - 1]; ctx.lineTo(p[0], p[1]);
  }

  function paint() {
    if (!src || !cw) return;
    const w = cw / dpr, h = ch / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = m.bg; ctx.fillRect(0, 0, w, h);
    const blurR = Math.round(2 + m.smooth / 100 * 11);
    const levels = Math.round(6 + m.density / 100 * 44);
    const full = matchMedia('(max-width:760px)').matches ? 260 : 340;
    const all = lines(fast ? 180 : full, blurR, levels, w, h);
    const lw = (0.4 + m.thick / 100 * 3.0) * (Math.min(w, h) / 760);
    ctx.strokeStyle = m.line; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = lw;
    for (let li = 0; li < all.length; li++) {
      ctx.beginPath();
      const polys = all[li];
      for (let p = 0; p < polys.length; p++) if (polys[p].length > 1) path(polys[p]);
      ctx.stroke();
    }
  }

  function draw(quick) {
    fast = !!quick;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => { paint(); if (quick) { clearTimeout(want); want = setTimeout(() => draw(false), 220); } });
  }

  function size() {
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (w === cw && h === ch) return;
    cw = cv.width = w; ch = cv.height = h;
    cache.clear();
    draw(false);
  }

  /* ---------- ovládání ---------- */
  box.querySelectorAll('input[type=range]').forEach(inp => {
    m[inp.dataset.k] = +inp.value;
    inp.addEventListener('input', () => { m[inp.dataset.k] = +inp.value; draw(inp.dataset.k !== 'thick'); });
  });
  box.querySelectorAll('.da-pal button').forEach(b => {
    b.addEventListener('click', () => {
      box.querySelectorAll('.da-pal button').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      m.bg = b.dataset.bg; m.line = b.dataset.line;
      box.style.setProperty('--da-ink', m.line);
      draw(false);
    });
  });

  box.style.setProperty('--da-ink', m.line);
  const ro = new ResizeObserver(() => size()); ro.observe(cv);
  const im = new Image();
  im.decoding = 'async';
  im.onload = () => { if (stopped) return; src = readSource(im); size(); draw(false); };
  im.src = opts.src;

  return () => {
    stopped = true; cancelAnimationFrame(raf); clearTimeout(want); ro.disconnect(); cache.clear();
  };
}
