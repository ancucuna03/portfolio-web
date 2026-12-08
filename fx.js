/* Hover jako u hvězd v LATE: z okraje věci vyrostou krátké paprsky z teček
   a na koncích se rozpadnou na čisté barvy R, G, B, C, M, Y. Při odjetí zmizí. */
export function initFx(selector) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.className = 'fx';
  document.body.appendChild(cv);
  let W = 0, H = 0, dpr = 1;
  const size = () => { W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; };
  size(); addEventListener('resize', size);
  const COL = ['#ff0000', '#00e000', '#0040ff', '#00e5ff', '#ff00ff', '#ffe600'];
  let el = null, on = 0, target = 0, rays = [], ink = '#fff', next = 0, raf = 0, big = false;

  function spawn(r) {
    // paprsky vyrůstají z obvodu, u textu hlavně z pravého konce a rohů
    const n = big ? 5 + (Math.random() * 3 | 0) : 3 + (Math.random() * 2 | 0);
    const now = performance.now();
    for (let k = 0; k < 1; k++) {
      const side = Math.random() * 4 | 0, u = Math.random();
      let x, y, dx, dy;
      if (side === 0) { x = r.left + u * r.width; y = r.top; dx = 0; dy = -1; }
      else if (side === 1) { x = r.right; y = r.top + u * r.height; dx = 1; dy = 0; }
      else if (side === 2) { x = r.left + u * r.width; y = r.bottom; dx = 0; dy = 1; }
      else { x = r.left; y = r.top + u * r.height; dx = -1; dy = 0; }
      const a = Math.atan2(dy, dx) + (Math.random() - .5) * 1.3;
      const len = big ? 4 + (Math.random() * 6 | 0) : 2 + (Math.random() * 4 | 0);
      rays.push({ x, y, c: Math.cos(a), s: Math.sin(a), len, step: big ? 7 : 5, seed: Math.random() * 1e3, t0: now, life: 900 + Math.random() * 700 });
      void n;
    }
  }
  function frame(now) {
    on += (target - on) * (target ? .16 : .12);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (el && target && now > next && rays.length < (big ? 7 : 4)) { spawn(el.getBoundingClientRect()); next = now + (big ? 140 : 220) + Math.random() * 160; }
    rays = rays.filter(r => now - r.t0 < r.life);
    const grow = on;
    for (const r of rays) {
      const age = (now - r.t0) / r.life, env = Math.sin(Math.min(1, age) * Math.PI); // náběh a odchod
      const shown = Math.max(1, Math.round(r.len * Math.min(1, age * 3) * grow));
      for (let i = 1; i <= shown; i++) {
        const px = Math.round((r.x + r.c * r.step * i) / 3) * 3, py = Math.round((r.y + r.s * r.step * i) / 3) * 3;
        const tip = i > r.len - 3, rad = big ? 2.2 : 1.6;
        const flick = Math.sin(now * .012 + r.seed + i * 1.7) > -.5;
        if (!flick && tip) continue;
        g.fillStyle = tip ? COL[(i * 7 + (r.seed | 0) + (now / 160 | 0)) % COL.length] : ink;
        g.globalAlpha = Math.min(1, on * 1.4) * env * (tip ? 1 : .85);
        g.beginPath(); g.arc(px, py, rad, 0, 6.283); g.fill();
      }
    }
    g.globalAlpha = 1;
    if (target || on > .02 || rays.length) raf = requestAnimationFrame(frame);
    else { raf = 0; rays = []; g.clearRect(0, 0, W, H); }
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
  document.addEventListener('pointerover', e => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const t = e.target.closest(selector); if (!t || t === el) return;
    el = t; target = 1; next = 0; on = Math.min(on, .3);
    big = t.matches('.card,.tw-body,.dv-next');
    const c = getComputedStyle(t.matches('.card,.tw-body') ? document.body : t).color;
    // u velkých ploch tečky v barvě písma okolní sekce
    ink = t.matches('.card') ? getComputedStyle(t.closest('section') || document.body).color : t.matches('.tw-body') ? '#111214' : c;
    start();
  });
  document.addEventListener('pointerout', e => {
    if (!el) return;
    if (e.relatedTarget && el.contains(e.relatedTarget)) return;
    if (e.target.closest(selector) === el) { el = null; target = 0; start(); }
  });
  addEventListener('scroll', () => { rays = []; }, { passive: true });
}
