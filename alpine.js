/* Direct Alpine v projektu: zmenšený kousek nástroje — režim Linie.
   Souvislé vodorovné linky tečou přes celou horu, maskuje se jen obloha,
   takže silueta sedí na fotku. Stejný postup jako v nástroji, jen pár táhel. */
export function initAlpine(box, opts = {}) {
  const cv = box.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const m = { density: 66, thick: 32, relief: 38, bg: '#0e0e12', line: '#f2efe6' };
  const SMOOTH = 33, VARW = 60; // z nástroje: vyhlazení a kolísání tloušťky zůstávají pevné
  let src = null, R = null, sky = null, raf = 0, want = 0, stopped = false;

  // jas zdroje; hora je světlá, proto se obraz otáčí jako v nástroji (invert)
  function readSource(im) {
    const W = 640, H = Math.max(2, Math.round(W * im.naturalHeight / im.naturalWidth));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data, lum = new Float32Array(W * H);
    for (let i = 0, j = 0; i < W * H; i++, j += 4) lum[i] = (d[j] * 0.299 + d[j + 1] * 0.587 + d[j + 2] * 0.114) / 255;
    // polarita podle jasu oblohy: hora musí být „nahoře“, ať je nebe bílé nebo tmavé
    let ss = 0, sn = 0;
    for (let y = 0, rows = Math.max(1, Math.round(H * 0.1)); y < rows; y++) for (let x = 0; x < W; x += 4) { ss += lum[y * W + x]; sn++; }
    return { lum, W, H, inv: ss / Math.max(1, sn) > 0.5 };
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
  function norm(a) {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < a.length; i++) { const v = a[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
    if (hi - lo > 1e-6) for (let i = 0; i < a.length; i++) a[i] = (a[i] - lo) / (hi - lo);
    return a;
  }
  // výškové pole: hrubé (tvar hory) a jemné (detail skály)
  function buildRelief() {
    const s = SMOOTH / 100, coarseR = 2 + Math.round(2 + s * 16), fineR = 1 + Math.round(1 + (1 - s) * 3);
    const gw = 480, gh = Math.max(2, Math.round(gw * src.H / src.W));
    const base = new Float32Array(gw * gh);
    for (let y = 0; y < gh; y++) {
      const sy = clamp((y + 0.5) / gh * (src.H - 1), 0, src.H - 1), y0 = sy | 0, y1 = Math.min(y0 + 1, src.H - 1), fy = sy - y0;
      for (let x = 0; x < gw; x++) {
        const sx = clamp((x + 0.5) / gw * (src.W - 1), 0, src.W - 1), x0 = sx | 0, x1 = Math.min(x0 + 1, src.W - 1), fx = sx - x0;
        const L = (src.lum[y0 * src.W + x0] * (1 - fx) + src.lum[y0 * src.W + x1] * fx) * (1 - fy)
                + (src.lum[y1 * src.W + x0] * (1 - fx) + src.lum[y1 * src.W + x1] * fx) * fy;
        base[y * gw + x] = src.inv ? 1 - L : L;
      }
    }
    const coarse = norm(boxBlur(new Float32Array(base), gw, gh, coarseR, 3));
    const detail = norm(boxBlur(new Float32Array(base), gw, gh, fineR, 1));
    return { gw, gh, coarse, detail };
  }
  // silueta: pro každý sloupec shora první řádek, kde začíná terén
  function buildSky(R, maskT) {
    const { gw, gh, detail } = R, s = new Float32Array(gw);
    for (let x = 0; x < gw; x++) {
      let found = gh;
      for (let y = 0; y < gh; y++) if (detail[y * gw + x] >= maskT && (y + 1 >= gh || detail[(y + 1) * gw + x] >= maskT * 0.7)) { found = y; break; }
      s[x] = found >= gh ? 2 : found / (gh - 1);
    }
    return s;
  }
  const smp = (A, arr, u, v) => {
    const x = clamp(u * (A.gw - 1), 0, A.gw - 1), y = clamp(v * (A.gh - 1), 0, A.gh - 1);
    const x0 = x | 0, y0 = y | 0, x1 = Math.min(x0 + 1, A.gw - 1), y1 = Math.min(y0 + 1, A.gh - 1), fx = x - x0, fy = y - y0;
    return (arr[y0 * A.gw + x0] * (1 - fx) + arr[y0 * A.gw + x1] * fx) * (1 - fy)
         + (arr[y1 * A.gw + x0] * (1 - fx) + arr[y1 * A.gw + x1] * fx) * fy;
  };

  function paint(fast) {
    const cw = cv.width, ch = cv.height;
    ctx.fillStyle = m.bg; ctx.fillRect(0, 0, cw, ch);
    if (!R) return;
    const s = SMOOTH / 100, grain = VARW / 100, relief = clamp(m.relief / 100, 0, 1);
    const skyN = sky.length;
    const N = Math.round((70 + m.density / 100 * 230) * (fast ? 0.5 : 1));
    const lw = (0.32 + m.thick / 100 * 1.5) * (Math.min(cw, ch) / 760);
    const stepX = Math.max(1.2, cw / 620) * (fast ? 2.2 : 1);
    const spacingY = ch / N;
    const ampBig = relief * ch * 0.5;
    const ampFine = (0.35 + grain * 0.9) * Math.max(spacingY * 1.6, ch * 0.008) * (0.6 + (1 - s) * 0.8);
    const y0 = ampBig + ampFine * 1.3, spanY = Math.max(1, ch - y0);
    const nP = Math.floor((cw + 8) / stepX) + 2;
    const X = new Float32Array(nP), Y = new Float32Array(nP), VIS = new Uint8Array(nP);
    const skyAt = u => { const x = clamp(u * (skyN - 1), 0, skyN - 1), x0 = x | 0, x1 = Math.min(x0 + 1, skyN - 1), fx = x - x0; return sky[x0] * (1 - fx) + sky[x1] * fx; };
    ctx.strokeStyle = m.line; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < N; i++) {
      const t = N > 1 ? i / (N - 1) : 0.5, baseY = y0 + t * spanY;
      let rh = 0, cnt = 0, k = 0;
      for (let px = -4; px <= cw + 4; px += stepX, k++) {
        const u = clamp(px / cw, 0, 1);
        if (t < skyAt(u) - 0.002) { VIS[k] = 0; continue; } // nad siluetou je obloha
        VIS[k] = 1;
        const big = smp(R, R.coarse, u, t), det = smp(R, R.detail, u, t), fin = det - big;
        const env = smoothstep(0.02, 0.5, det);
        X[k] = px; Y[k] = baseY - ampBig * big - ampFine * fin * (0.4 + env);
        rh += det; cnt++;
      }
      const total = k;
      ctx.lineWidth = lw * (0.65 + 0.7 * (cnt ? rh / cnt : 0));
      let a = 0;
      while (a < total) {
        if (!VIS[a]) { a++; continue; }
        let b = a; while (b + 1 < total && VIS[b + 1]) b++;
        if (b > a) {
          ctx.beginPath(); ctx.moveTo(X[a], Y[a]);
          for (let q = a + 1; q <= b; q++) ctx.quadraticCurveTo(X[q - 1], Y[q - 1], (X[q - 1] + X[q]) / 2, (Y[q - 1] + Y[q]) / 2);
          ctx.lineTo(X[b], Y[b]); ctx.stroke();
        }
        a = b + 1;
      }
    }
  }

  function draw(quick) {
    cancelAnimationFrame(raf); clearTimeout(want);
    raf = requestAnimationFrame(() => { paint(!!quick); if (quick) want = setTimeout(() => draw(false), 220); });
  }
  function size() {
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (w === cv.width && h === cv.height) return;
    cv.width = w; cv.height = h; draw(false);
  }

  box.querySelectorAll('input[type=range]').forEach(inp => {
    inp.value = m[inp.dataset.k];
    inp.addEventListener('input', () => { m[inp.dataset.k] = +inp.value; draw(true); });
  });
  box.querySelectorAll('.da-pal button').forEach(b => {
    b.addEventListener('click', () => {
      box.querySelectorAll('.da-pal button').forEach(x => x.classList.remove('on'));
      b.classList.add('on'); m.bg = b.dataset.bg; m.line = b.dataset.line;
      box.style.setProperty('--da-ink', m.line);
      draw(false);
    });
  });
  box.style.setProperty('--da-ink', m.line);

  const ro = new ResizeObserver(() => size()); ro.observe(cv);
  const im = new Image(); im.decoding = 'async';
  im.onload = () => {
    if (stopped) return;
    src = readSource(im); R = buildRelief(); sky = buildSky(R, 0.085);
    size(); draw(false);
  };
  im.src = opts.src;

  return () => { stopped = true; cancelAnimationFrame(raf); clearTimeout(want); ro.disconnect(); };
}
