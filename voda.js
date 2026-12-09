/* Voda: interaktivní hladina z bodů — kód z webu Helen Keller (Anna Miřátská),
   upravený jen tak, aby běžel v bloku na stránce místo přes celé okno. */
export function initVoda(canvas, opts = {}) {

  const DESKTOP = { k: 0.045, speed: 0.025, amp: 22, radius: 0.45, rings: 20, tick: 40, step: 0 };
  const PHONE   = { k: 0.085, speed: 0.04,  amp: 11, radius: 0.36, rings: 26, tick: 30, step: 4 };
  const BG = opts.bg || "rgb(21,21,21)";          // barva pozadí (stejná jako na webu)
  const DOT_RGB = "255,255,255";       // barva bodů
  const MAX_RIPPLE_AGE = 1500;         // jak dlouho kruh žije (ms)
  const MAX_SPRAY = 250;               // max. počet "kapek" za prstem

    const ctx = canvas.getContext("2d", { alpha: false });
  let W = 0, H = 0;

  const isPhone = () => window.matchMedia("(max-width: 760px)").matches;
  let P = DESKTOP;
  const rand = (a, b) => a + Math.random() * (b - a);

  // ---------- field of dots on a regular grid -----------------------------
  let F = null;
  function build() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    // pixel density 1, as on the website: same look, and light on phones
    canvas.width = W; canvas.height = H;
    P = isPhone() ? PHONE : DESKTOP;
    const step = P.step || Math.max(5, Math.min(8, Math.round(Math.min(W, H) / 220) || 5));
    const cols = Math.ceil(W / step), rows = Math.ceil(H / step);
    const n = cols * rows;
    const bx = new Float32Array(n), by = new Float32Array(n), size = new Float32Array(n);
    let i = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
      bx[i] = c * step; by[i] = r * step; size[i] = rand(step * 0.4, step * 0.9);
    }
    F = {
      step, cols, rows, n, bx, by, size,
      cx: Float32Array.from(bx), cy: Float32Array.from(by),
      ox: new Float32Array(n), oy: new Float32Array(n), s: new Float32Array(n),
      mark: new Uint32Array(n), touched: new Int32Array(n), frame: 0,
    };
    ripples = []; spray = [];
    clear();
  }

  // ---------- pointer and the water clock ---------------------------------
  // The water lives on its own clock (one ring per tick), so the wake looks the
  // same at 60 or 120 frames a second.
  let ripples = [], spray = [];
  const ptr = { x: 0, y: 0, px: 0, py: 0, has: false, moved: false, down: false };

  function move(x, y) {
    if (!ptr.has) { ptr.px = x; ptr.py = y; ptr.has = true; }
    ptr.x = x; ptr.y = y; ptr.moved = true;
  }
  function down(x, y) {
    ptr.has = false; move(x, y); ptr.moved = false; ptr.down = true;
    emit(x, y, x, y, true);              // a tap makes rings straight away
  }
  function up() { ptr.down = false; ptr.has = false; ptr.moved = false; }

  function tick() {
    if (!ptr.has) return;
    if (ptr.moved) emit(ptr.x, ptr.y, ptr.px, ptr.py, false);
    ptr.moved = false; ptr.px = ptr.x; ptr.py = ptr.y;
  }

  function emit(x, y, px, py, isTap) {
    ripples.push({ x, y, born: performance.now() });
    if (ripples.length > P.rings) ripples.shift();
    let dx = x - px, dy = y - py;
    const moved = Math.hypot(dx, dy), len = moved || 1;
    dx /= len; dy /= len;
    const count = isTap ? 5 : Math.floor(1 + Math.min(1, moved / 40) * 5);
    for (let i = 0; i < count; i++) {
      const v = rand(1, 3);
      let vx = dx * v + rand(-0.3, 0.3), vy = dy * v + rand(-0.3, 0.3);
      if (isTap) { const a = Math.random() * Math.PI * 2; vx = Math.cos(a) * v; vy = Math.sin(a) * v; }
      spray.push({ x: x + rand(-6, 6), y: y + rand(-6, 6), vx, vy, life: 0, maxLife: rand(30, 70), size: rand(2, 4) });
    }
    if (spray.length > MAX_SPRAY) spray.splice(0, spray.length - MAX_SPRAY);
  }

  // Myš: stačí přejet. Prst: vlastní touch události, protože Safari na telefonu
  // umí gesto nad plátnem poslat scrollu a pointer události pak zruší.
  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect(); down(e.clientX - r.left, e.clientY - r.top);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    const last = list && list.length ? list[list.length - 1] : e;
    const r = canvas.getBoundingClientRect();
    move(last.clientX - r.left, last.clientY - r.top);
  });
  canvas.addEventListener("pointerup", (e) => { if (e.pointerType === "mouse") ptr.down = false; });
  canvas.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") up(); });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  const tpos = (e) => {
    const t = e.changedTouches[0], r = canvas.getBoundingClientRect();
    return [t.clientX - r.left, t.clientY - r.top];
  };
  canvas.addEventListener("touchstart", (e) => { e.preventDefault(); const [x, y] = tpos(e); down(x, y); }, { passive: false });
  canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    const t = e.touches[0]; if (!t) return;
    const r = canvas.getBoundingClientRect();
    move(t.clientX - r.left, t.clientY - r.top);
  }, { passive: false });
  const tend = (e) => { e.preventDefault(); up(); };
  canvas.addEventListener("touchend", tend, { passive: false });
  canvas.addEventListener("touchcancel", tend, { passive: false });

  // ---------- drawing -----------------------------------------------------
  const SIN_N = 8192, SIN = new Float64Array(SIN_N + 1);
  for (let i = 0; i <= SIN_N; i++) SIN[i] = Math.sin((i / SIN_N) * Math.PI * 2);
  const SIN_SCALE = SIN_N / (Math.PI * 2);
  function fsin(x) {
    const t = x * SIN_SCALE, f = Math.floor(t), i = f & (SIN_N - 1), a = SIN[i];
    return a + (SIN[i + 1] - a) * (t - f);
  }

  function clear() { ctx.globalAlpha = 1; ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H); }

  // dots grouped by alpha level, so thousands of squares cost few style changes
  const styles = new Array(256);
  let bx2 = new Float32Array(0), by2 = new Float32Array(0), bs2 = new Float32Array(0), ba2 = new Uint8Array(0), order = new Uint32Array(0);
  const counts = new Uint32Array(257);

  function drawRipples(q) {
    const now = performance.now();
    ripples = ripples.filter((r) => now - r.born < MAX_RIPPLE_AGE);
    if (!ripples.length) return;
    const { step, cols, rows, bx, by, ox, oy, s, mark, touched, cx, cy, size } = F;
    const frame = ++F.frame;
    let nT = 0;
    const maxR = Math.min(W, H) * P.radius, maxR2 = maxR * maxR, invR = 1 / maxR;
    for (const r of ripples) {
      const age = now - r.born, fade = 1 - age / MAX_RIPPLE_AGE, phase = age * P.speed;
      const c0 = Math.max(0, Math.floor((r.x - maxR) / step)), c1 = Math.min(cols - 1, Math.ceil((r.x + maxR) / step));
      const r0 = Math.max(0, Math.floor((r.y - maxR) / step)), r1 = Math.min(rows - 1, Math.ceil((r.y + maxR) / step));
      for (let row = r0; row <= r1; row++) {
        const base = row * cols;
        for (let col = c0; col <= c1; col++) {
          const i = base + col;
          const dx = bx[i] - r.x, dy = by[i] - r.y, d2 = dx * dx + dy * dy;
          if (d2 > maxR2) continue;
          const d = Math.sqrt(d2);
          const wave = fsin(d * P.k - phase) * (1 - d * invR) * fade;
          if (mark[i] !== frame) { mark[i] = frame; ox[i] = 0; oy[i] = 0; s[i] = 0; touched[nT++] = i; }
          const push = wave * P.amp / (d || 1);
          ox[i] += dx * push; oy[i] += dy * push;
          const sv = Math.abs(wave) * fade;
          if (sv > s[i]) s[i] = sv;
        }
      }
    }
    if (bx2.length < nT) {
      const c = Math.max(nT, 4096);
      bx2 = new Float32Array(c); by2 = new Float32Array(c); bs2 = new Float32Array(c); ba2 = new Uint8Array(c); order = new Uint32Array(c);
    }
    const follow = 1 - Math.pow(0.7, q);   // dots glide after the wave
    let m = 0;
    for (let j = 0; j < nT; j++) {
      const i = touched[j], sv = s[i];
      if (sv < 0.15) continue;
      cx[i] += (bx[i] + ox[i] - cx[i]) * follow;
      cy[i] += (by[i] + oy[i] - cy[i]) * follow;
      const tn = Math.min(1, (sv - 0.15) / 0.85);
      const a = Math.round(Math.min(255, 80 + tn * 175));
      const fs = size[i] * (0.6 + tn * 0.8);
      bx2[m] = cx[i] - fs / 2; by2[m] = cy[i] - fs / 2; bs2[m] = fs; ba2[m] = a; m++;
    }
    counts.fill(0);
    for (let i = 0; i < m; i++) counts[ba2[i] + 1]++;
    for (let k = 1; k < 257; k++) counts[k] += counts[k - 1];
    for (let i = 0; i < m; i++) order[counts[ba2[i]]++] = i;
    let cur = -1;
    for (let j = 0; j < m; j++) {
      const i = order[j], a = ba2[i];
      if (a !== cur) { cur = a; ctx.fillStyle = styles[a] || (styles[a] = `rgba(${DOT_RGB},${a / 255})`); }
      ctx.fillRect(bx2[i], by2[i], bs2[i], bs2[i]);
    }
  }

  function drawSpray(q) {
    const wob = Math.sqrt(q);
    for (let i = spray.length - 1; i >= 0; i--) {
      const p = spray[i];
      p.life += q;
      const t = p.life / p.maxLife;
      if (t >= 1) { spray.splice(i, 1); continue; }
      p.x += p.vx * q + (Math.random() * 1.4 - 0.7) * (1 - t) * wob;
      p.y += p.vy * q + (Math.random() * 1.4 - 0.7) * (1 - t) * wob;
      const b = Math.round(210 + 45 * (1 - t));
      ctx.fillStyle = `rgba(${b},${b},${b},${1 - t})`;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
  }

  // ---------- loop --------------------------------------------------------
  let last = -1, acc = 0, dirty = true;
  function frame(t) {
    let dt = last < 0 ? P.tick : t - last;
    last = t;
    if (!(dt >= 0)) dt = 0;
    if (dt > 100) dt = 100;
    acc += dt;
    let steps = 0;
    while (acc >= P.tick) { acc -= P.tick; if (steps++ < 4) tick(); }
    const q = dt / P.tick;
    if (ripples.length || spray.length) {
      clear(); drawRipples(q); drawSpray(q); dirty = true;
    } else if (dirty) {
      clear(); dirty = false;               // calm water: draw nothing until touched
    }
    if (live) raf = requestAnimationFrame(frame);
  }

  const ro = new ResizeObserver(() => build());
  ro.observe(canvas);
  const onVis = () => { last = -1; };
  document.addEventListener("visibilitychange", onVis);
  let raf = 0, live = false;
  const io = new IntersectionObserver(en => {
    const vis = en[0].isIntersecting;
    if (vis && !live) { live = true; last = -1; raf = requestAnimationFrame(frame); }
    else if (!vis && live) { live = false; cancelAnimationFrame(raf); }
  }, { rootMargin: '150px' });
  io.observe(canvas);

  build();
  live = true; raf = requestAnimationFrame(frame);
  return () => { live = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
    document.removeEventListener("visibilitychange", onVis); };
}
