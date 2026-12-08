/* Tekuté kapky v kontaktu: jedna velká a dvě menší, které se k sobě přisávají a slévají
   (metaballs). Text pod nimi se láme jako pod vodou a na okrajích se rozkládá na R, G, B.
   Texty označené data-liquid kreslíme sami do textury, v DOM zůstávají průhledné a klikací. */
export function initLiquid(section, { bg = [241, 240, 236], img = null, layout = null, paintBg = null, paint = null, events = null } = {}) {
  const ev = events || section;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cv = document.createElement('canvas');
  cv.className = 'liquid';
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return null;
  section.prepend(cv);
  section.classList.add('liquid-on');

  const VS = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
  const FS = `precision highp float;
  uniform sampler2D T; uniform vec2 R; uniform vec3 BG; uniform vec3 B[24]; uniform float D; uniform float O;
  float F(vec2 p){ float f=0.; for(int i=0;i<24;i++){ vec2 d=p-B[i].xy; f+=B[i].z*B[i].z/(dot(d,d)+1.); } return f; }
  float H(float f){ return f>1. ? 1.-exp(-(f-1.)*1.6) : 0.; }
  vec4 tex(vec2 p){ return texture2D(T, vec2(p.x/R.x, p.y/R.y)); }
  void main(){
    vec2 p = vec2(gl_FragCoord.x, R.y-gl_FragCoord.y);
    float f = F(p);
    vec4 base = tex(p);
    if (f < .7) { gl_FragColor = base*O; return; }
    float e = 1.5*D;
    float fx1=F(p+vec2(e,0.)), fx0=F(p-vec2(e,0.)), fy1=F(p+vec2(0.,e)), fy0=F(p-vec2(0.,e));
    vec2 g = vec2(H(fx1)-H(fx0), H(fy1)-H(fy0))/(2.*e);
    float h = H(f);
    vec3 n = normalize(vec3(-g*70.*D, 1.));
    // lom: vzorkujeme text posunutý podle sklonu hladiny, každou barvu trochu jinak
    float k = 46.*D;
    vec2 o = n.xy*k;
    vec4 tr = tex(p - o*1.05), tg = tex(p - o), tb = tex(p - o*.95);
    vec3 col = vec3(mix(BG.r, tr.r, tr.a), mix(BG.g, tg.g, tg.a), mix(BG.b, tb.b, tb.a));
    // tmavší okraj kapky, světlý odlesk nahoře vlevo, jemný stín dole
    // čistá voda: tenký tmavší okraj, malý ostrý odlesk, žádný bílý závoj
    float rim = 1.-smoothstep(0., .1, h);
    col *= 1. - rim*.28;
    vec3 L = normalize(vec3(-.5,.65,1.));
    float sp = pow(max(dot(reflect(-L,n), vec3(0.,0.,1.)),0.), 140.);
    col += sp*.55;
    float shade = clamp(dot(n.xy, vec2(.5,.7)),0.,1.);
    col *= 1. - shade*.06;
    float gw = length(vec2(fx1-fx0, fy1-fy0))/(2.*e)*D;
    float a = smoothstep(1.-gw, 1.+gw, f);
    // mimo kapku: u textu kreslíme text (je předem vynásobený alfou), u obrázku nic, ten je vidět pod plátnem
    gl_FragColor = vec4(mix(base.rgb*O, col, a), mix(base.a*O, 1., a));
  }`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const uR = U('R'), uBG = U('BG'), uB = U('B'), uD = U('D');
  gl.uniform1f(U('O'), img || paint || paintBg ? 0 : 1);
  gl.uniform3f(uBG, bg[0] / 255, bg[1] / 255, bg[2] / 255);
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const text = document.createElement('canvas'), tc = text.getContext('2d');
  let W = 0, Hh = 0, dpr = 1;
  // texty z DOM překreslíme do textury na přesně stejné místo
  function paintText() {
    const sb = cv.getBoundingClientRect();
    text.width = W * dpr; text.height = Hh * dpr;
    tc.setTransform(dpr, 0, 0, dpr, 0, 0); tc.clearRect(0, 0, W, Hh);
    if (paint) paint(tc, W, Hh);
    else if (img) {
      // obrázek jako object-fit: cover, přesně jak ho ukazuje stránka
      const iw = img.naturalWidth, ih = img.naturalHeight; if (!iw) return;
      const k = Math.max(W / iw, Hh / ih);
      tc.drawImage(img, (W - iw * k) / 2, (Hh - ih * k) / 2, iw * k, ih * k);
    } else {
      if (paintBg) paintBg(tc, W, Hh, section.getBoundingClientRect().height);
      section.querySelectorAll('[data-liquid]').forEach(el => {
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      tc.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      tc.fillStyle = el.dataset.liquidColor || '#161616';
      if ('letterSpacing' in tc) tc.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      const m = tc.measureText('Hg'), asc = m.fontBoundingBoxAscent ?? parseFloat(cs.fontSize) * .8, des = m.fontBoundingBoxDescent ?? parseFloat(cs.fontSize) * .2;
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.1;
      const y = r.top - sb.top + (lh - (asc + des)) / 2 + asc;
      tc.textBaseline = 'alphabetic';
      tc.fillText(el.textContent, r.left - sb.left, y);
    });
    }
    gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, text);
  }
  function size() {
    if (!gl) return;
    const last = [...section.querySelectorAll('[data-liquid]')].pop();
    const sb = section.getBoundingClientRect();
    W = sb.width; Hh = img || paint ? sb.height : Math.min(sb.height, (last ? last.getBoundingClientRect().bottom - sb.top : 400) + 140);
    if (!W || !Hh) return;
    dpr = Math.min(1.5, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = Hh * dpr; cv.style.width = W + 'px'; cv.style.height = Hh + 'px';
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uD, dpr);
    paintText(); draw(performance.now());
  }

  // ---------- kapky jako tělesa: dají se odpinknout, silným nárazem se rozdělí, pak se vrátí a slijí ----------
  const MAXB = 8;
  let blobs = null, base = 1;
  const mkBlob = (h, slot) => ({ x: h[0], y: h[1], vx: 0, vy: 0, r: h[2], r0: h[2], slot, free: 0 });
  function homes(t) {
    if (layout) return layout(t, W, Hh);
    const m = Math.min(W, Hh * 1.6), mob = W < 760;
    const R0 = m * (mob ? .2 : .16) * (1 + .03 * Math.sin(t * 1.3));
    const big = [W * (mob ? .58 : .64) + W * .05 * Math.sin(t * .23), Hh * .46 + Hh * .06 * Math.sin(t * .31), R0];
    const d1 = R0 * (1.25 + .75 * Math.sin(t * .41)), d2 = R0 * (1.35 + .8 * Math.sin(t * .29 + 2));
    return [big,
      [big[0] + Math.cos(t * .37) * d1, big[1] + Math.sin(t * .37) * d1 * .8, R0 * .42],
      [big[0] + Math.cos(-t * .27 + 2.4) * d2, big[1] + Math.sin(-t * .27 + 2.4) * d2 * .7, R0 * .27]];
  }
  const P = { down: false, b: null, x: 0, y: 0, hist: [], moved: 0, hit: false };
  const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const hitBlob = (x, y) => blobs && blobs.find(b => Math.hypot(b.x - x, b.y - y) < b.r * 1.05);
  ev.addEventListener('pointerdown', e => {
    const [x, y] = local(e), b = hitBlob(x, y); if (!b) return;
    P.down = true; P.b = b; P.x = x; P.y = y; P.hist = [[x, y, performance.now()]]; P.moved = 0; P.hit = true;
    P.ox = b.x - x; P.oy = b.y - y;
    ev.setPointerCapture && ev.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  ev.addEventListener('pointermove', e => {
    const [x, y] = local(e);
    if (P.down) {
      P.moved += Math.hypot(x - P.x, y - P.y); P.x = x; P.y = y;
      P.hist.push([x, y, performance.now()]); if (P.hist.length > 6) P.hist.shift();
    } else if (e.pointerType === 'mouse') ev.style.cursor = hitBlob(x, y) ? 'grab' : '';
  });
  const release = () => {
    if (!P.down) return;
    const b = P.b, h = P.hist, a = h[0], z = h[h.length - 1], dt = Math.max(16, z[2] - a[2]);
    let vx = (z[0] - a[0]) / dt * 16, vy = (z[1] - a[1]) / dt * 16;
    if (P.moved < 6) { // ťuknutí: kapka odletí od prstu
      let dx = b.x - P.x, dy = b.y - P.y; const d = Math.hypot(dx, dy) || 1;
      vx = dx / d * 11; vy = dy / d * 11;
    }
    b.vx = vx; b.vy = vy; b.free = performance.now();
    if (Math.hypot(vx, vy) > 9 && b.r > base * .05 && blobs.length < MAXB) split(b, vx, vy);
    P.down = false; P.b = null; ev.style.cursor = '';
  };
  ev.addEventListener('pointerup', release);
  ev.addEventListener('pointercancel', release);
  // klik na kapku v mřížce nesmí otevřít projekt
  ev.addEventListener('click', e => { if (P.hit) { e.preventDefault(); e.stopPropagation(); P.hit = false; } }, true);

  function split(b, vx, vy) {
    const s = Math.hypot(vx, vy), nx = -vy / s, ny = vx / s;
    const parts = b.r > base * .12 && blobs.length < MAXB - 1 && s > 16 ? 3 : 2;
    const r = b.r / Math.sqrt(parts);
    b.r = r;
    for (let k = 1; k < parts; k++) {
      const side = k % 2 ? 1 : -1, sp = 2.5 + k;
      blobs.push({ x: b.x + nx * side * r * .6, y: b.y + ny * side * r * .6, vx: vx * (.7 + .2 * k) + nx * side * sp, vy: vy * (.7 + .2 * k) + ny * side * sp, r, r0: r, slot: b.slot, free: b.free });
    }
    b.vx += -nx * 2.5; b.vy += -ny * 2.5;
  }

  const arr = new Float32Array(MAXB * 9), PH = Array.from({ length: MAXB * 3 }, () => Math.random() * 6.28), t0 = performance.now();
  function step(now) {
    const t = still ? 6 : (now - t0) / 1000, H = homes(t);
    base = Math.min(W, Hh);
    if (!blobs) blobs = H.map(mkBlob);
    for (const b of blobs) {
      const h = H[b.slot];
      if (P.down && P.b === b) { // držená kapka jde za prstem
        b.vx = (P.x + P.ox - b.x) * .35; b.vy = (P.y + P.oy - b.y) * .35;
      } else {
        // po chvíli ji to táhne zpátky na její místo (u odtržených kousků k místu mateřské kapky)
        const pull = Math.min(1, Math.max(0, (now - b.free - 1400) / 2500)) * .0035;
        b.vx += (h[0] - b.x) * pull; b.vy += (h[1] - b.y) * pull;
        b.vx *= .965; b.vy *= .965;
      }
      b.x += b.vx; b.y += b.vy;
      // odraz od okrajů
      if (b.x < b.r * .6) { b.x = b.r * .6; b.vx = Math.abs(b.vx) * .6; }
      if (b.x > W - b.r * .6) { b.x = W - b.r * .6; b.vx = -Math.abs(b.vx) * .6; }
      if (b.y < b.r * .6) { b.y = b.r * .6; b.vy = Math.abs(b.vy) * .6; }
      if (b.y > Hh - b.r * .6) { b.y = Hh - b.r * .6; b.vy = -Math.abs(b.vy) * .6; }
    }
    // kousky z jedné kapky se po návratu znovu slijí
    for (let i = 0; i < blobs.length; i++) for (let j = i + 1; j < blobs.length; j++) {
      const a = blobs[i], c = blobs[j];
      if (a.slot !== c.slot || (P.down && (P.b === a || P.b === c))) continue;
      if (Math.hypot(a.x - c.x, a.y - c.y) < Math.max(a.r, c.r) * .55) {
        const ra = a.r * a.r, rc = c.r * c.r;
        a.x = (a.x * ra + c.x * rc) / (ra + rc); a.y = (a.y * ra + c.y * rc) / (ra + rc);
        a.vx = (a.vx * ra + c.vx * rc) / (ra + rc); a.vy = (a.vy * ra + c.vy * rc) / (ra + rc);
        a.r = Math.sqrt(ra + rc); blobs.splice(j, 1); j--;
      }
    }
    // celá kapka zpět: velikost se srovná s výchozí (dýchá spolu s ní)
    blobs.forEach(b => { if (blobs.filter(o => o.slot === b.slot).length === 1) b.r += (H[b.slot][2] - b.r) * .05; });
  }
  function draw(now) {
    if (!W) return;
    if (now) step(now);
    arr.fill(0);
    // každá kapka jsou tři slité koule, které se pomalu přelévají: tvar je nepravidelný a živý
    const tt = still ? 0 : now / 1000;
    for (let i = 0; i < MAXB; i++) {
      const b = blobs && blobs[i];
      for (let k = 0; k < 3; k++) {
        const o = (i * 3 + k) * 3;
        if (!b) { arr[o] = arr[o + 1] = -1e4; arr[o + 2] = 0; continue; }
        const ph = PH[i * 3 + k], sp = .25 + k * .11, rr = b.r * [0.82, 0.58, 0.46][k];
        const d = k ? b.r * (0.42 + 0.12 * Math.sin(tt * .31 + ph)) : b.r * 0.08;
        const ang = ph + tt * sp * (k % 2 ? 1 : -1);
        // rychlá kapka se protáhne ve směru pohybu
        const st = Math.min(1.6, Math.hypot(b.vx, b.vy) * .06);
        arr[o] = (b.x + Math.cos(ang) * d - b.vx * st * k * 2) * dpr;
        arr[o + 1] = (b.y + Math.sin(ang) * d * .8 - b.vy * st * k * 2) * dpr;
        arr[o + 2] = rr * dpr;
      }
    }
    gl.uniform3fv(uB, arr);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  let raf = 0, vis = false;
  const loop = now => { draw(now); if (vis && !still) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(en => { vis = en[0].isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(loop); }).observe(cv);
  new ResizeObserver(() => { blobs = null; size(); }).observe(section);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(size);
  if (img && !img.complete) img.addEventListener('load', size, { once: true });
  return { refresh: () => { paintText(); draw(performance.now()); } };
}
