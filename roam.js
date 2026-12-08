/* Tekutá kapka z kontaktu, která se dá vzít a rozházet po celé stránce.
   Plátno leží přes celé okno. Pod kapkou si stránku sami překreslíme (pozadí sekcí, texty,
   obrázky, papíry z úvodu) a kapka ten obraz láme jako voda, s rozkladem na R, G, B.
   Kreslíme jen výřez kolem kapek, takže to zbytečně nežere výkon. */
export function initRoam({ home, intro, paperCanvas, grads }) {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cv = document.createElement('canvas');
  cv.className = 'roam';
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return null;
  document.body.appendChild(cv);

  const VS = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
  const FS = `precision highp float;
  uniform sampler2D T; uniform vec2 R; uniform vec2 TO; uniform vec2 TS; uniform vec3 B[24]; uniform float D;
  float F(vec2 p){ float f=0.; for(int i=0;i<24;i++){ vec2 d=p-B[i].xy; f+=B[i].z*B[i].z/(dot(d,d)+1.); } return f; }
  float H(float f){ return f>1. ? 1.-exp(-(f-1.)*1.6) : 0.; }
  vec3 tex(vec2 p){ return texture2D(T, (p-TO)/TS).rgb; }
  void main(){
    vec2 p = vec2(gl_FragCoord.x, R.y-gl_FragCoord.y);
    float f = F(p);
    if (f < .7) { gl_FragColor = vec4(0.); return; }
    float e = 1.5*D;
    float fx1=F(p+vec2(e,0.)), fx0=F(p-vec2(e,0.)), fy1=F(p+vec2(0.,e)), fy0=F(p-vec2(0.,e));
    vec2 g = vec2(H(fx1)-H(fx0), H(fy1)-H(fy0))/(2.*e);
    float h = H(f);
    vec3 n = normalize(vec3(-g*70.*D, 1.));
    vec2 o = n.xy*46.*D;
    vec3 col = vec3(tex(p - o*1.05).r, tex(p - o).g, tex(p - o*.95).b);
    float rim = 1.-smoothstep(0., .1, h);
    col *= 1. - rim*.26;
    vec3 L = normalize(vec3(-.5,.65,1.));
    col += pow(max(dot(reflect(-L,n), vec3(0.,0.,1.)),0.), 140.)*.5;
    col *= 1. - clamp(dot(n.xy, vec2(.5,.7)),0.,1.)*.06;
    float gw = length(vec2(fx1-fx0, fy1-fy0))/(2.*e)*D;
    float a = smoothstep(1.-gw, 1.+gw, f);
    gl_FragColor = vec4(col*a, a);
  }`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const uR = U('R'), uB = U('B'), uD = U('D'), uTO = U('TO'), uTS = U('TS');
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.SCISSOR_TEST);

  /* ---------- co je na stránce: spočítáme jednou, při změně rozložení znovu ---------- */
  let words = [], boxes = [], media = [], secs = [], ver = 0;
  const docY = r => r.top + scrollY;
  function rebuild() {
    words = []; boxes = []; media = []; secs = [];
    for (const [sel, stops] of grads) { const el = document.querySelector(sel); if (el) { const r = el.getBoundingClientRect(); secs.push({ y: docY(r), h: r.height, stops }); } }
    const skip = el => el.closest('#intro,[hidden],.roam,.liquid-zone,.tool-over');
    home.querySelectorAll('*').forEach(el => {
      if (skip(el)) return;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || +cs.opacity < .05) return;
      const bg = cs.backgroundColor;
      if (el.tagName === 'IFRAME') { const r = el.getBoundingClientRect(); boxes.push({ x: r.left, y: docY(r), w: r.width, h: r.height, c: '#5f5e63', rad: parseFloat(cs.borderTopLeftRadius) || 0 }); return; }
      if (bg && bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg) && el.tagName !== 'SECTION') {
        const r = el.getBoundingClientRect(); if (r.width) boxes.push({ x: r.left, y: docY(r), w: r.width, h: r.height, c: bg, rad: parseFloat(cs.borderTopLeftRadius) || 0 });
      }
      if (el.tagName === 'IMG' || el.tagName === 'VIDEO') {
        const r = el.getBoundingClientRect(), clip = el.closest('.ph,figure') || el;
        if (r.width) media.push({ el, x: r.left, y: docY(r), w: r.width, h: r.height, rad: parseFloat(getComputedStyle(clip).borderTopLeftRadius) || 0, fit: cs.objectFit });
      }
    });
    const tw = document.createTreeWalker(home, NodeFilter.SHOW_TEXT);
    const rg = document.createRange();
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const p = n.parentElement; if (!p || skip(p) || !n.data.trim()) continue;
      const cs = getComputedStyle(p); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, ls = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      const up = cs.textTransform === 'uppercase';
      for (const m of n.data.matchAll(/\S+/g)) {
        rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
        const r = rg.getBoundingClientRect(); if (!r.width) continue;
        words.push({ t: up ? m[0].toUpperCase() : m[0], x: r.left, y: docY(r), h: r.height, font, ls, c: cs.color });
      }
    }
    ver++;
  }

  /* ---------- obraz pod kapkami ---------- */
  const pc = document.createElement('canvas'), g = pc.getContext('2d');
  const rr = (x, y, w, h, r) => { g.beginPath(); r && g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  function paint(bx, by, bw, bh) { // výřez okna v CSS px
    pc.width = Math.ceil(bw * dpr); pc.height = Math.ceil(bh * dpr);
    g.setTransform(dpr, 0, 0, dpr, -bx * dpr, -by * dpr);
    const top = scrollY + by, bot = top + bh, X0 = bx, X1 = bx + bw;
    g.fillStyle = '#121315'; g.fillRect(bx, by, bw, bh);
    for (const s of secs) {
      if (s.y > bot || s.y + s.h < top) continue;
      const gr = g.createLinearGradient(0, s.y - scrollY, 0, s.y + s.h - scrollY);
      s.stops.forEach(([o, c]) => gr.addColorStop(o, c));
      g.fillStyle = gr; g.fillRect(bx, Math.max(by, s.y - scrollY), bw, Math.min(bot, s.y + s.h) - Math.max(top, s.y));
    }
    const pcv = typeof paperCanvas === 'function' ? paperCanvas() : paperCanvas;
    if (intro && pcv) { // papíry z úvodu
      const r = intro.getBoundingClientRect();
      if (r.bottom > by && r.top < by + bh) try { g.drawImage(pcv, r.left, r.top, r.width, r.height); } catch (e) {}
    }
    const vis = o => o.y - scrollY < by + bh && o.y + o.h - scrollY > by && o.x < X1 && o.x + o.w > X0;
    for (const b of boxes) if (vis(b)) { rr(b.x, b.y - scrollY, b.w, b.h, b.rad); g.fillStyle = b.c; g.fill(); }
    for (const m of media) {
      if (!vis(m)) continue;
      const el = m.el, iw = el.naturalWidth || el.videoWidth, ih = el.naturalHeight || el.videoHeight; if (!iw) continue;
      const k = m.fit === 'contain' ? Math.min(m.w / iw, m.h / ih) : Math.max(m.w / iw, m.h / ih), y = m.y - scrollY;
      g.save(); rr(m.x, y, m.w, m.h, m.rad); g.clip();
      try { g.drawImage(el, m.x + (m.w - iw * k) / 2, y + (m.h - ih * k) / 2, iw * k, ih * k); } catch (e) {}
      g.restore();
    }
    g.textBaseline = 'middle';
    let f = '';
    for (const w of words) {
      const y = w.y - scrollY; if (y > by + bh || y + w.h < by || w.x > X1) continue;
      if (w.font !== f) { g.font = f = w.font; if ('letterSpacing' in g) g.letterSpacing = w.ls; }
      g.fillStyle = w.c; g.fillText(w.t, w.x, y + w.h / 2);
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pc);
    gl.uniform2f(uTO, bx * dpr, by * dpr); gl.uniform2f(uTS, pc.width, pc.height);
  }

  /* ---------- kapky: souřadnice v celé stránce ---------- */
  const MAXB = 8;
  let blobs = null, W = 0, Hv = 0, dpr = 1;
  const mk = (h, slot) => ({ x: h[0], y: h[1], vx: 0, vy: 0, r: h[2], slot, free: -1e9 });
  function homes(t) {
    const s = homeBox(), mob = W < 760;
    const R0 = Math.min(s.w, s.h * 1.6) * (mob ? .2 : .15) * (1 + .03 * Math.sin(t * 1.3));
    const big = [s.x + s.w * (mob ? .6 : .66) + s.w * .04 * Math.sin(t * .23), s.y + s.h * .5 + s.h * .05 * Math.sin(t * .31), R0];
    const d1 = R0 * (1.25 + .7 * Math.sin(t * .41)), d2 = R0 * (1.35 + .75 * Math.sin(t * .29 + 2));
    return [big,
      [big[0] + Math.cos(t * .37) * d1, big[1] + Math.sin(t * .37) * d1 * .8, R0 * .42],
      [big[0] + Math.cos(-t * .27 + 2.4) * d2, big[1] + Math.sin(-t * .27 + 2.4) * d2 * .7, R0 * .27]];
  }
  let hbox = null;
  const homeBox = () => hbox || { x: 0, y: 0, w: W, h: 400 };
  let anchor = null;
  function measureHome() {
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    hbox = { x: r.left, y: docY(r), w: r.width, h: r.height };
  }

  const P = { down: false, b: null, x: 0, y: 0, hist: [], moved: 0, hit: false, ox: 0, oy: 0 };
  const hitBlob = (x, y) => blobs && blobs.find(b => Math.hypot(b.x - x, b.y - y) < b.r * 1.05);
  const at = e => [e.clientX, e.clientY + scrollY];
  const onHome = () => !home.closest('[hidden]') && home.offsetParent !== null;
  addEventListener('pointerdown', e => {
    if (!onHome() || e.button > 0) return;
    const [x, y] = at(e), b = hitBlob(x, y); if (!b) return;
    Object.assign(P, { down: true, b, x, y, hist: [[x, y, performance.now()]], moved: 0, hit: true, ox: b.x - x, oy: b.y - y });
    e.preventDefault(); e.stopPropagation();
  }, true);
  // na dotyku musí tah kapkou zastavit posouvání stránky
  addEventListener('touchstart', e => {
    const t = e.touches[0]; if (!t || !onHome()) return;
    if (hitBlob(t.clientX, t.clientY + scrollY)) e.preventDefault();
  }, { passive: false, capture: true });
  addEventListener('pointermove', e => {
    const [x, y] = at(e);
    if (P.down) {
      P.moved += Math.hypot(x - P.x, y - P.y); P.x = x; P.y = y;
      P.hist.push([x, y, performance.now()]); if (P.hist.length > 6) P.hist.shift();
    } else if (e.pointerType === 'mouse' && blobs) document.documentElement.classList.toggle('roam-grab', !!hitBlob(x, y));
  }, { passive: true });
  const release = () => {
    if (!P.down) return;
    const b = P.b, h = P.hist, a = h[0], z = h[h.length - 1], dt = Math.max(16, z[2] - a[2]);
    let vx = (z[0] - a[0]) / dt * 16, vy = (z[1] - a[1]) / dt * 16;
    if (P.moved < 6) { const dx = b.x - P.x, dy = b.y - P.y, d = Math.hypot(dx, dy) || 1; vx = dx / d * 12; vy = dy / d * 12; }
    b.vx = vx; b.vy = vy; b.free = performance.now();
    if (Math.hypot(vx, vy) > 9 && b.r > 14 && blobs.length < MAXB) split(b, vx, vy);
    P.down = false; P.b = null;
  };
  addEventListener('pointerup', release, true);
  addEventListener('pointercancel', release, true);
  addEventListener('click', e => { if (P.hit) { e.preventDefault(); e.stopPropagation(); P.hit = false; } }, true);

  function split(b, vx, vy) {
    const s = Math.hypot(vx, vy), nx = -vy / s, ny = vx / s;
    const parts = b.r > 40 && blobs.length < MAXB - 1 && s > 16 ? 3 : 2, r = b.r / Math.sqrt(parts);
    b.r = r;
    for (let k = 1; k < parts; k++) {
      const side = k % 2 ? 1 : -1, sp = 2.5 + k;
      blobs.push({ x: b.x + nx * side * r * .6, y: b.y + ny * side * r * .6, vx: vx * (.7 + .2 * k) + nx * side * sp, vy: vy * (.7 + .2 * k) + ny * side * sp, r, slot: b.slot, free: b.free });
    }
    b.vx -= nx * 2.5; b.vy -= ny * 2.5;
  }

  const t0 = performance.now(), PH = Array.from({ length: MAXB * 3 }, () => Math.random() * 6.28);
  function step(now) {
    const t = still ? 6 : (now - t0) / 1000, H = homes(t), docH = document.documentElement.scrollHeight;
    if (!blobs) blobs = H.map(mk);
    for (const b of blobs) {
      const h = H[b.slot];
      if (P.down && P.b === b) { b.vx = (P.x + P.ox - b.x) * .35; b.vy = (P.y + P.oy - b.y) * .35; }
      else {
        // kapka zůstane, kam ji hodíš; až po dlouhé chvíli klidu se pomalu vrátí domů
        const pull = Math.min(1, Math.max(0, (now - b.free - 22000) / 8000)) * .0016;
        b.vx += (h[0] - b.x) * pull; b.vy += (h[1] - b.y) * pull;
        // kousky jedné kapky se k sobě zlehka přitahují
        for (const o of blobs) if (o !== b && o.slot === b.slot) {
          const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy), lim = (b.r + o.r) * 2.2;
          if (d < lim && d > 1) { const k = .0009 * (1 - d / lim) * o.r / b.r; b.vx += dx * k; b.vy += dy * k; }
        }
        const fr = Math.hypot(b.vx, b.vy) > 1 ? .972 : .95;
        b.vx *= fr; b.vy *= fr;
      }
      b.x += b.vx; b.y += b.vy;
      const m = b.r * .6;
      if (b.x < m) { b.x = m; b.vx = Math.abs(b.vx) * .5; }
      if (b.x > W - m) { b.x = W - m; b.vx = -Math.abs(b.vx) * .5; }
      if (b.y < m) { b.y = m; b.vy = Math.abs(b.vy) * .5; }
      if (b.y > docH - m) { b.y = docH - m; b.vy = -Math.abs(b.vy) * .5; }
    }
    for (let i = 0; i < blobs.length; i++) for (let j = i + 1; j < blobs.length; j++) {
      const a = blobs[i], c = blobs[j];
      if (a.slot !== c.slot || (P.down && (P.b === a || P.b === c))) continue;
      if (Math.hypot(a.x - c.x, a.y - c.y) < Math.max(a.r, c.r) * .55) {
        const ra = a.r * a.r, rc = c.r * c.r;
        a.x = (a.x * ra + c.x * rc) / (ra + rc); a.y = (a.y * ra + c.y * rc) / (ra + rc);
        a.vx = (a.vx * ra + c.vx * rc) / (ra + rc); a.vy = (a.vy * ra + c.vy * rc) / (ra + rc);
        a.r = Math.sqrt(ra + rc); a.free = Math.max(a.free, c.free); blobs.splice(j, 1); j--;
      }
    }
    blobs.forEach(b => { if (blobs.filter(o => o.slot === b.slot).length === 1) b.r += (H[b.slot][2] - b.r) * .05; });
  }

  const arr = new Float32Array(MAXB * 9);
  let lastKey = '', cleared = false;
  function frame(now) {
    if (!W || !onHome()) { if (!cleared) { gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); cleared = true; } return; }
    step(now);
    const tt = still ? 0 : now / 1000, sy = scrollY;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    arr.fill(0);
    for (let i = 0; i < MAXB; i++) {
      const b = blobs[i];
      for (let k = 0; k < 3; k++) {
        const o = (i * 3 + k) * 3;
        if (!b) { arr[o] = arr[o + 1] = -1e4; continue; }
        const ph = PH[i * 3 + k], rr2 = b.r * [0.82, 0.58, 0.46][k];
        const d = k ? b.r * (0.42 + 0.12 * Math.sin(tt * .31 + ph)) : b.r * 0.08, ang = ph + tt * (.25 + k * .11) * (k % 2 ? 1 : -1);
        const st = Math.min(1.6, Math.hypot(b.vx, b.vy) * .06);
        const x = b.x + Math.cos(ang) * d - b.vx * st * k * 2, y = b.y - sy + Math.sin(ang) * d * .8 - b.vy * st * k * 2;
        arr[o] = x * dpr; arr[o + 1] = y * dpr; arr[o + 2] = rr2 * dpr;
      }
      const ext = b.r * 1.9 + 50;
      x0 = Math.min(x0, b.x - ext); x1 = Math.max(x1, b.x + ext); y0 = Math.min(y0, b.y - sy - ext); y1 = Math.max(y1, b.y - sy + ext);
    }
    // výřez, zaokrouhlený, ať se obraz pod kapkou nepřekresluje zbytečně často
    const q = 48;
    x0 = Math.max(0, Math.floor(x0 / q) * q); y0 = Math.max(0, Math.floor(y0 / q) * q);
    x1 = Math.min(W, Math.ceil(x1 / q) * q); y1 = Math.min(Hv, Math.ceil(y1 / q) * q);
    gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST);
    cleared = false;
    if (x1 <= x0 || y1 <= y0) { cleared = true; return; } // kapky nejsou v okně
    const overIntro = intro && intro.getBoundingClientRect().bottom > y0;
    const key = [sy | 0, x0, y0, x1, y1, ver].join();
    if (key !== lastKey || overIntro) { paint(x0, y0, x1 - x0, y1 - y0); lastKey = key; }
    gl.uniform3fv(uB, arr);
    gl.scissor(x0 * dpr, (Hv - y1) * dpr, (x1 - x0) * dpr, (y1 - y0) * dpr);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function size() {
    W = innerWidth; Hv = innerHeight; dpr = Math.min(1.5, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = Hv * dpr; cv.style.width = W + 'px'; cv.style.height = Hv + 'px';
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uD, dpr);
    measureHome(); lastKey = '';
  }
  let rb = 0;
  const later = () => { clearTimeout(rb); rb = setTimeout(() => { size(); rebuild(); }, 150); };
  addEventListener('resize', later);
  new ResizeObserver(later).observe(document.body);
  home.querySelectorAll('img').forEach(im => im.complete || im.addEventListener('load', later, { once: true }));
  const loop = now => { frame(now); requestAnimationFrame(loop); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { size(); rebuild(); requestAnimationFrame(loop); });
  return {
    anchorTo(el) { anchor = el; measureHome(); },
    refresh: later,
  };
}
