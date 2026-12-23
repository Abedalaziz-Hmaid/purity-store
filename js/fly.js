// الفراشات: جناح مرن مرسوم شرايح، والراس دايمًا باتجاه الطيران، والبريق بيطلع من الذيل. بتتفاعل مع الماوس.
{
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, UP = -Math.PI / 2;
const turn = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }; // أقصر لفة من a لـ b
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, gift = $('#gift'), SM = innerWidth < 720;
/*KINDS*/const KINDS = [{ n: "rose", px: 102, span: 310.0, fr: 146.3, hr: 8.1, bx: 8.7, br: 36.6, hd: 34.7, c: "#e45191", f: [0, 0, 155, 154], h: [0, 156, 128, 239], b: [0, 428, 17, 110] }, { n: "lilac", px: 96, span: 307.5, fr: 156.2, hr: 7.4, bx: 8.7, br: 34.1, hd: 32.2, c: "#9671cd", f: [157, 0, 154, 164], h: [157, 166, 128, 244], b: [19, 428, 17, 109] }, { n: "peach", px: 84, span: 316.2, fr: 120.9, hr: 8.1, bx: 8.7, br: 44.0, hd: 42.2, c: "#ee7446", f: [313, 0, 158, 134], h: [313, 136, 143, 161], b: [38, 428, 17, 111] }, { n: "aqua", px: 90, span: 319.9, fr: 134.5, hr: 8.1, bx: 8.7, br: 36.6, hd: 34.7, c: "#3fa99d", f: [473, 0, 160, 141], h: [473, 143, 135, 209], b: [57, 428, 17, 111] }, { n: "wine", px: 106, span: 315.0, fr: 180.4, hr: 9.3, bx: 8.7, br: 40.3, hd: 38.4, c: "#c81f66", f: [635, 0, 157, 188], h: [635, 190, 140, 236], b: [76, 428, 17, 111] }, { n: "pearl", px: 90, span: 317.4, fr: 121.5, hr: 8.7, bx: 8.7, br: 40.3, hd: 38.4, c: "#d9915f", f: [794, 0, 159, 131], h: [794, 133, 144, 170], b: [95, 428, 17, 111] }];/*END*/
const sky = document.createElement('div'); sky.id = 'sky'; sky.setAttribute('aria-hidden', 'true');
const air = document.createElement('canvas'), ac = air.getContext('2d'); air.id = 'air';
let swarm = [], raf = 0, last = 0, lag = 0, T = 0, sheet = null, heart = null;

/* ---------- الصور: لكل قطعة نسخة عادية وغامقة وفاتحة وظل ---------- */
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
function part([x, y, w, h], k) { // k = تصغير حسب حجم العرض
  const W = Math.ceil(w * k), H = Math.ceil(h * k), base = cv(W, H), g = base.getContext('2d'); let src = sheet; g.imageSmoothingQuality = 'high';
  if (k < .7) { const m = Math.max(k * 1.4, .5), t = cv(w * m, h * m), q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(sheet, x, y, w, h, 0, 0, t.width, t.height); src = t; x = y = 0; w = t.width; h = t.height; } // على مرحلتين حتى تضل الحواف ناعمة
  g.drawImage(src, x, y, w, h, 0, 0, W, H);
  const over = (c, blur) => { const q = cv(W, H), z = q.getContext('2d'); if (blur) z.filter = `blur(${blur}px)`; z.drawImage(base, 0, 0); z.filter = 'none'; z.globalCompositeOperation = 'source-in'; z.fillStyle = c; z.fillRect(0, 0, W, H); return q; };
  const deep = cv(W, H), z = deep.getContext('2d'); z.drawImage(base, 0, 0); z.globalCompositeOperation = 'multiply'; z.fillStyle = '#8a4a78'; z.fillRect(0, 0, W, H); z.globalCompositeOperation = 'destination-in'; z.drawImage(base, 0, 0);
  return { w: W, h: H, img: base, dark: deep, lite: over('#fff6e6'), sh: over('#5a1038', Math.max(1, W * .05)) };
}
function hatch(K, i) {
  const px = K.px * (SM ? .74 : 1), q = clamp(devicePixelRatio || 1, 1.6, 2.2), k = px * q / K.span, S = Math.ceil(px * 1.5 + 70), el = cv(S * q, S * q); el.className = 'bf'; el.style.width = el.style.height = S + 'px'; sky.append(el);
  return { K, i, px, q, S, el, g: el.getContext('2d'), f: part(K.f, k), h: part(K.h, k), b: part(K.b, k), k, x: -300, y: -300, a: UP, v: 0, w: 0, roll: 0, z: 0, ph: rnd(0, TAU), rate: .3, mid: .4, amp: .3, mode: 'out', tx: 0, ty: 0, ta: UP, on: null, hurry: 0, gx: 0, gy: 0, seed: rnd(0, 99), dust: 0, nap: 0, sc: 1, pal: [K.c, '#c68b32', '#e0a63a'] };
}

/* ---------- الرسم ---------- */
/* الجناح شرايح من الجذر للطرف: الطرف بيتأخر عن الجذر فبينثني، وكل شريحة إلها ميلانها وضوّها */
function wing(b, P, side, hy, lagK, lx, N) {
  const g = b.g, L = P.w, d = L / N, flat = .72; let x = 0, z = 0; const S = [];
  for (let i = 0; i < N; i++) { const u = (i + .5) / N, a = clamp(b.mid + b.amp * Math.sin(b.ph - lagK - u * 1.05) - side * b.roll * .9, -1.15, 1.42), c = Math.max(.045, Math.cos(a)), z0 = z, x0 = x; x += c * d; z += Math.sin(a) * d; S.push([i, x0, x, (z0 + z) / 2, a, c]); }
  const draw = ([i, x0, x1, zz, a, c]) => {
    const p = 1 + zz / (L * 5.5), l = Math.sin(a) * side * lx + c * flat, t = l - flat, sx = side < 0 ? L - (i + 1) * d : L - (i + 1) * d, dw = x1 - x0 + .8, X = side < 0 ? -x1 : x0 - .8; g.save(); if (side > 0) { g.scale(-1, 1); }
    const xx = side > 0 ? -x1 : X, y = -hy * p, h = P.h * p; g.drawImage(P.img, sx, 0, d, P.h, xx, y, dw, h);
    const s = t < 0 ? P.dark : P.lite, al = Math.min(t < 0 ? .8 : .5, Math.abs(t) * (t < 0 ? 1.05 : .8)); if (al > .02) { g.globalAlpha = al; g.drawImage(s, sx, 0, d, P.h, xx, y, dw, h); } g.restore();
  };
  // لما الجناح مرفوع، الطرف أقرب للعين فبينرسم آخر إشي
  S.forEach(draw);
}
function paint(b) {
  const { g, el, K, k } = b, C = el.width / 2; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, el.width, el.height); g.imageSmoothingQuality = 'high';
  const hd = b.a - UP, ch = Math.cos(hd), sh = Math.sin(hd), lx = .62 * (-ch - sh) * .7; // الضو ثابت من فوق يسار الشاشة مهما لفّت
  { // الظل: على يمين وتحت بالنسبة للشاشة، وبيبعد كل ما علت
    const o = (3 + b.z * 26) * b.q, ox = o * .55, oy = o, X = ox * ch + oy * sh, Y = -ox * sh + oy * ch, s = (1 - b.z * .1) * b.sc; g.setTransform(s, 0, 0, s, C + X, C + Y); g.globalAlpha = .3 - b.z * .17;
    for (const [P, r, l] of [[b.h, K.hr, .35], [b.f, K.fr, 0]]) for (const e of [-1, 1]) { const a = b.mid + b.amp * Math.sin(b.ph - l - .5) - e * b.roll * .9, c = Math.max(.08, Math.cos(a)); g.save(); g.scale(-e * c, 1); g.drawImage(P.sh, -P.w, -r * k); g.restore(); } g.globalAlpha = 1;
  }
  const s = (1 + b.z * .12) * b.sc; g.setTransform(s, 0, 0, s, C, C - Math.sin(b.ph + .6) * 1.6 * b.q * b.z); const N = SM ? 7 : 10;
  for (const e of [-1, 1]) wing(b, b.h, e, K.hr * k, .35, lx, N); for (const e of [-1, 1]) wing(b, b.f, e, K.fr * k, 0, lx, N);
  g.drawImage(b.b.img, -K.bx * k, -K.br * k);
  { // القرون: خطوط ذهبية بتتمايل مع الطيران
    const y = -K.hd * k, w = 34 * k, h = 72 * k, sw = Math.sin(T * 1.9 + b.seed) * .1 + b.w * 3; g.lineCap = 'round'; for (const [lw, c] of [[3.4, '#7a4a12'], [1.7, '#eec25c']]) { g.lineWidth = Math.max(c[1] === '7' ? 1.5 : .8, lw * k); g.strokeStyle = c; for (const e of [-1, 1]) { const q = (1 + Math.sin(T * 1.3 + b.seed + e) * .08), X = e * w * q - sw * h * .6, Y = y - h * (.98 - b.z * .1); g.beginPath(); g.moveTo(e * 2 * k, y); g.bezierCurveTo(e * 5 * k, y - h * .5, X - e * w * .52, Y - h * .03, X, Y); g.arc(X, Y + 5 * k, 5 * k, UP, UP + e * 4, e < 0); g.stroke(); } }
  }
  el.style.transform = `translate3d(${(b.x - b.S / 2).toFixed(2)}px,${(b.y - b.S / 2).toFixed(2)}px,0) rotate(${(hd * 57.2958).toFixed(2)}deg)`;
}

/* ---------- البريق ---------- */
const sparks = [], stamp = {}; let airOn = false;
function star(c) { if (stamp[c]) return stamp[c]; const s = cv(48, 48), g = s.getContext('2d'); g.translate(24, 24); const G = g.createRadialGradient(0, 0, 0, 0, 0, 22); G.addColorStop(0, c); G.addColorStop(1, c + '00'); g.globalAlpha = .36; g.fillStyle = G; g.fillRect(-24, -24, 48, 48); g.globalAlpha = 1; const ray = (r, f) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .17 : r * (i % 4 ? .72 : 1); g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, -Math.cos(a) * q); } g.closePath(); g.fillStyle = f; g.fill(); }; ray(21, c); ray(12, '#fffdf4'); return stamp[c] = s; }
function spark(x, y, vx, vy, o = {}) { if (sparks.length > (SM ? 200 : 420)) sparks.shift(); sparks.push({ x, y, vx, vy, s: o.s || rnd(5, 13), c: o.c || '#c68b32', l: 0, L: o.L || rnd(38, 78), r: rnd(-.5, .5), w: rnd(-.03, .03), tw: rnd(0, TAU), drag: o.drag || .955, g: o.g ?? .012 }); }
/* من الذيل، ولعكس اتجاه الطيران */
function trail(b, dt) {
  if (b.v < .5 || (b.dust -= dt * (.55 + b.v * .34)) > 0) return; b.dust = b.mode === 'heart' ? 1 : rnd(1.6, 3.8); const c = Math.cos(b.a), s = Math.sin(b.a), t = b.px * .3 * b.sc, j = rnd(-1, 1) * b.px * .07, u = rnd(.25, .8) + b.v * .12, e = rnd(-.28, .28);
  if (b.mode === 'heart') return spark(b.x - c * t - s * j * .5, b.y - s * t + c * j * .5, -c * .1, -s * .1, { s: rnd(10, 20), c: Math.random() < .5 ? '#c68b32' : Math.random() < .6 ? '#e45191' : b.pal[0], L: rnd(190, 270), g: 0 });
  spark(b.x - c * t - s * j, b.y - s * t + c * j, -Math.cos(b.a + e) * u, -Math.sin(b.a + e) * u, { c: b.pal[Math.random() * 2.4 | 0], s: rnd(5, 12) });
}
function shine(dt) {
  const q = Math.min(1.5, devicePixelRatio || 1), W = Math.round(innerWidth * q), H = Math.round(innerHeight * q); if (air.width !== W || air.height !== H) { air.width = W; air.height = H; }
  if (!sparks.length) { if (airOn) { ac.setTransform(1, 0, 0, 1, 0, 0); ac.clearRect(0, 0, W, H); airOn = false; } return; } airOn = true; ac.setTransform(1, 0, 0, 1, 0, 0); ac.clearRect(0, 0, W, H); const sy = scrollY;
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i]; if ((p.l += dt) >= p.L) { sparks.splice(i, 1); continue; } const d = Math.pow(p.drag, dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt;
    const u = p.l / p.L, z = p.s * (u < .15 ? u / .15 : 1 - (u - .15) / .85 * .8) * (.72 + .28 * Math.sin(p.tw + p.l * .32)), y = p.y - sy; if (y < -20 || y > innerHeight + 20) continue; const c = Math.cos(p.r) * q, s = Math.sin(p.r) * q; ac.setTransform(c, s, -s, c, p.x * q, y * q); ac.globalAlpha = Math.min(1, (1 - u) * 2.1); ac.drawImage(star(p.c), -z, -z, 2 * z, 2 * z);
  } ac.globalAlpha = 1;
}

/* ---------- وين بتقعد ---------- */
const seen = b => { const y = b.y - scrollY; return b.x > -b.px && b.x < innerWidth + b.px && y > 40 && y < innerHeight; };
const good = b => { const y = b.ty - scrollY; return y > 60 && y < innerHeight - 50 && b.on?.isConnected; };
function perch(b, from) { // الورد وحواف العلبة وصور المنتجات، وما بتقعد على كلام ولا على زر
  const all = $$('.bloom .fl,.pr,.grid .ph,.pack>img,#calc-list img').map(e => ({ e, r: e.getBoundingClientRect() })).filter(({ e, r }) => e !== b.on && r.width && r.top > (e.matches('.pr') ? 60 : 120) && r.top < innerHeight - 130 && !swarm.some(o => o !== b && o.on === e)), nice = all.filter(({ e }) => e.matches('.fl,.pr')); let best = null;
  for (let n = 0; n < 12 && all.length; n++) {
    const L = nice.length && Math.random() < .7 ? nice : all, { e, r } = L[Math.random() * L.length | 0], fl = e.matches('.fl'), dot = e.matches('.pr'), x = clamp(fl || dot ? r.left + r.width / 2 : r.left + b.px * .3 + rnd(0, .3) * r.width, b.px * .5, innerWidth - b.px * .5), y = r.top + scrollY + (dot ? 0 : fl ? r.height * .4 : b.px * .3 + rnd(0, .16) * r.height);
    const gap = Math.min(400, ...swarm.filter(o => o !== b && o.mode !== 'out').map(o => Math.hypot(o.tx - x, o.ty - y))), far = from ? Math.min(460, Math.hypot(x - from.x, y - scrollY - from.y)) : 0, score = gap + far * 1.5 + (fl || dot ? 60 : 0); if (!best || score > best.score) best = { e, x, y, score };
  } return best;
}
function send(b, from) {
  if (!gift.hidden) return; const t = perch(b, from); if (b.mode === 'out' || !seen(b)) { if (!t) return; const left = Math.random() < .06 + .88 * (t.x < innerWidth * .6); b.x = left ? -b.px : innerWidth + b.px; b.y = clamp(t.y + rnd(-160, 200), scrollY + 90, scrollY + innerHeight - 40); b.a = left ? rnd(-.5, .2) : Math.PI + rnd(-.2, .5); b.v = 3; b.z = 1; }
  if (from) { const dx = b.x - from.x, dy = b.y - scrollY - from.y, d = Math.hypot(dx, dy) || 1; b.gx = dx / d * 3.2 + (from.vx || 0) * 1.6; b.gy = dy / d * 3.2 + (from.vy || 0) * 1.6; b.hurry = 1; b.a += turn(b.a, Math.atan2(b.gy, b.gx)) * .55; for (let i = 0; i < 7; i++) spark(b.x, b.y, rnd(-2, 2), rnd(-2, 2), { c: b.pal[i % 3] }); }
  if (!t) { b.on = null; b.tx = clamp(b.x + rnd(-300, 300), 60, innerWidth - 60); b.ty = scrollY + rnd(.2, .8) * innerHeight; } else { b.tx = t.x; b.ty = t.y; b.on = t.e; } b.ta = UP + rnd(-.7, .7); b.mode = 'fly'; b.via = 1; b.t0 = T;
}

/* ---------- الماوس ---------- */
/* حركة سريعة = هوا بيطيّرهم. حركة هادية = بيلحقوا الماوس. وقفة = وحدة بتحط جنبه والباقي بيلفوا. كبسة على مكان فاضي = قلب */
const M = { x: -999, y: -999, vx: 0, vy: 0, sp: 0, t: -1e9, still: 0, in: false, busy: false };
const HOT = 'a,button,input,select,textarea,label,summary,canvas,dialog,.bi,#cart,#item';
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return; const n = performance.now(), dt = clamp(n - M.t, 4, 60), vx = (e.clientX - M.x) / dt, vy = (e.clientY - M.y) / dt; M.x = e.clientX; M.y = e.clientY; if (M.in && n - M.t < 200) { M.vx += (vx - M.vx) * .4; M.vy += (vy - M.vy) * .4; } else M.vx = M.vy = 0; M.sp = Math.hypot(M.vx, M.vy); M.t = n; M.in = true; M.busy = !!e.target.closest?.(HOT);
  if (M.sp > 1.15) for (const b of swarm) if (b.mode !== 'out' && b.mode !== 'heart' && b.hurry < .5 && Math.hypot(b.x - M.x, b.y - scrollY - M.y) < 60 + b.px * .6 + M.sp * 26) { b.tired = T + 1.6; send(b, M); }
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { M.in = false; });
addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') for (const b of swarm) if (b.mode !== 'heart' && Math.hypot(b.x - e.clientX, b.y - scrollY - e.clientY) < 50 + b.px * .4) send(b, { x: e.clientX, y: e.clientY });
}, { passive: true });
addEventListener('click', e => { if (!e.isTrusted && !window.__fly) return; if (e.target.closest?.(HOT) || !gift.hidden || heart || $('dialog[open]') || getSelection()?.toString()) return; love(e.clientX, e.clientY); });
/* القلب: بيطيروا ورا بعض على شكل قلب وبيرسموه بالبريق */
const HX = p => 16 * Math.sin(p) ** 3 / 16, HY = p => -(13 * Math.cos(p) - 5 * Math.cos(2 * p) - 2 * Math.cos(3 * p) - Math.cos(4 * p)) / 16;
function love(x, y) {
  const L = swarm.filter(b => b.mode !== 'out' && seen(b)); if (L.length < 2) return; const R = SM ? 104 : 156; heart = { x: clamp(x, R + 44, innerWidth - R - 44), y: clamp(y, R + 118, innerHeight - R * 1.1 - 40) + scrollY, R, t: 0, n: L.length, L };
  L.sort((a, b) => Math.atan2(a.y - heart.y, a.x - heart.x) - Math.atan2(b.y - heart.y, b.x - heart.x)).forEach((b, i) => { b.mode = 'heart'; b.slot = i / L.length * TAU; b.lock = 0; b.on = null; b.hurry = .5; }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; spark(x, y + scrollY, Math.cos(a) * 2.4, Math.sin(a) * 2.4, { s: rnd(6, 12), c: i % 2 ? '#c68b32' : '#e45191' }); }
}
function guests() { // مين بيلحق الماوس هلأ
  const n = performance.now(), idle = n - M.t, want = M.in && !M.busy && !heart && idle < 9000 && M.sp < 1.15 && M.y > 70 ? (SM ? 0 : 3) : 0, now = swarm.filter(b => b.mode === 'guest');
  if (now.length > want) now.slice(want).forEach(b => send(b)); else if (now.length < want && idle < 7000) { const c = swarm.filter(b => (b.mode === 'rest' || b.mode === 'fly' && !b.hurry) && !(b.tired > T) && seen(b)).map(b => [Math.hypot(b.x - M.x, b.y - scrollY - M.y), b]).sort((a, b) => a[0] - b[0])[0]; if (c && c[0] < 620 && Math.random() < .5) { c[1].mode = 'guest'; c[1].on = null; c[1].slot = now.length; c[1].t0 = T; } }
}

/* ---------- الطيران ---------- */
const ease = (k, dt) => 1 - Math.pow(1 - k, dt);
function step(b, dt) {
  let gx = b.tx, gy = b.ty, top = 3.1 + (120 - b.px) * .012, agile = .085, fly = 1; b.hurry *= Math.pow(.978, dt); if (b.hurry < .03) b.hurry = 0;
  if (b.mode === 'rest') return sit(b, dt);
  if (b.mode === 'guest') {
    const still = performance.now() - M.t > 650, my = M.y + scrollY; if (b.slot === 0 && still) { gx = M.x + 20; gy = my + 30; if (Math.hypot(gx - b.x, gy - b.y) < 14) { b.x += (gx - b.x) * ease(.12, dt); b.y += (gy - b.y) * ease(.12, dt); b.a += turn(b.a, UP - .5) * ease(.06, dt); b.v *= Math.pow(.8, dt); return flap(b, dt, .12, 1); } }
    else { const w = (b.slot ? 1.15 : .9) * (b.slot % 2 ? 1 : -1), q = T * w + b.slot * 2.1 + b.seed, R = 74 + b.slot * 24 + 16 * Math.sin(T * .8 + b.seed); gx = M.x + Math.cos(q) * R; gy = my + Math.sin(q) * R * .78; }
    top = 4.6; agile = .13;
  } else if (b.mode === 'heart') {
    const h = heart, p = b.slot + h.t * 1.5, x = h.x + HX(p) * h.R, y = h.y + HY(p) * h.R, x2 = h.x + HX(p + .03) * h.R, y2 = h.y + HY(p + .03) * h.R, D = Math.hypot(x - b.x, y - b.y); if (!b.lock && D < 40) b.lock = .001;
    if (b.lock) { b.lock = Math.min(1, b.lock + .035 * dt); const k = ease(.08 + b.lock * .5, dt), a0 = b.a; b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.a += turn(b.a, Math.atan2(y2 - y, x2 - x)) * ease(.3, dt); b.v = 3.4; b.roll += (clamp(turn(a0, b.a) / dt * 5, -.5, .5) - b.roll) * ease(.12, dt); trail(b, dt); return flap(b, dt, 1, 0); }
    gx = x; gy = y; top = 8.5; agile = .24;
  } else if (b.via) { // بتقرّب من ورا القعدة حتى توصل وراسها بالاتجاه الصح
    gx = b.tx - Math.cos(b.ta) * 80; gy = b.ty - Math.sin(b.ta) * 80; if (Math.hypot(gx - b.x, gy - b.y) < 46 || T - b.t0 > 9) b.via = 0;
  }
  const D = Math.hypot(gx - b.x, gy - b.y) || 1, free = clamp((D - 60) / 260, 0, 1), landing = b.mode === 'fly' && !b.via;
  if (landing && D < 26) { const k = ease(.075, dt); b.x += (gx - b.x) * k; b.y += (gy - b.y) * k; b.a += turn(b.a, b.ta) * ease(.07, dt); b.v *= Math.pow(.86, dt); b.roll *= Math.pow(.9, dt); if (D < 1.2) { if (!b.on) return send(b); b.mode = 'rest'; b.nap = rnd(5, 13); b.on.querySelector?.('.fi')?.animate([{ transform: 'rotate(0) translateY(0)' }, { transform: 'rotate(7deg) translateY(3px)', offset: .25 }, { transform: 'rotate(-3deg)', offset: .6 }, { transform: 'rotate(0)' }], { duration: 1500, easing: 'ease-in-out' }); } return flap(b, dt, clamp(D / 40, 0, .5), 0); }
  // الاتجاه بيلف بسلاسة نحو الهدف، والجسم دايمًا ماشي لقدام مش على جنبه
  const aim = Math.atan2(gy - b.y, gx - b.x) + (Math.sin(T * 1.7 + b.seed) * .5 + Math.sin(T * 3.1 + b.seed * 2) * .28) * free, df = turn(b.a, aim), near = clamp(1 - D / 150, 0, 1), W = clamp(df * (.055 + near * .12) * (1 + b.hurry), -agile - near * .12, agile + near * .12);
  b.w += (W - b.w) * ease(.16, dt); b.a += b.w * dt; const go = top * (1 + b.hurry * 1.5) * Math.min(1, .16 + D / 170) * (1 - Math.min(.62, Math.abs(df) * .3)) * (1 + .26 * Math.sin(b.ph + .4)); b.v += (go - b.v) * ease(.07 + b.hurry * .1, dt);
  b.x += (Math.cos(b.a) * b.v + b.gx) * dt; b.y += (Math.sin(b.a) * b.v + b.gy) * dt; b.gx *= Math.pow(.9, dt); b.gy *= Math.pow(.9, dt); b.roll += (clamp(b.w * 7, -.62, .62) - b.roll) * ease(.1, dt); trail(b, dt); flap(b, dt, fly, 0);
}
function sit(b, dt) { // واقفة: بتفتح وبتسكّر على مهلها، وبتلف راسها على الماوس إذا قرّب
  b.nap -= dt / 60; b.v = 0; b.roll *= Math.pow(.9, dt); const d = Math.hypot(b.x - M.x, b.y - scrollY - M.y), look = M.in && d < 260 ? b.ta + clamp(turn(b.ta, Math.atan2(M.y + scrollY - b.y, M.x - b.x)), -.9, .9) * (1 - d / 320) : b.ta; b.a += turn(b.a, look) * ease(.035, dt);
  if (M.in && d < 26 + b.px * .28 && M.sp > .12) { b.tired = T + 1; return send(b, M); } flap(b, dt, 0, M.in && d < 150 ? 1 - d / 150 : 0);
}
function flap(b, dt, up, alert) {
  const glide = b.mode === 'fly' && !b.hurry && !b.via === false && up > .8 ? clamp(Math.sin(T * 1.1 + b.seed * 5) * 3 - 1.7, 0, 1) : 0; let rate = .16 + alert * .5, mid = .62, amp = .5;
  if (up > .05) { rate = (3.5 + b.hurry * 3 + (110 - b.px) * .018) * (1 - glide * .7); mid = .2 + glide * .1; amp = 1.02 - glide * .8; } else amp += alert * .1;
  b.rate += (rate - b.rate) * ease(.09, dt); b.mid += (mid - b.mid) * ease(.07, dt); b.amp += (amp - b.amp) * ease(.07, dt); b.ph += b.rate * TAU * dt / 60; b.z += (Math.min(1, up) - b.z) * ease(.06, dt); b.sc += ((b.mode === 'heart' ? .58 : 1) - b.sc) * ease(.05, dt);
}
function beat(n) {
  raf = 0; if (document.hidden || !swarm.length) return; raf = requestAnimationFrame(beat); const dt = clamp((n - last) / 16.67, .1, 2.6); last = n; if ($('dialog[open]')) return; T += dt / 60; if (n - M.t > 60) { M.sp *= Math.pow(.85, dt); M.vx *= .85; M.vy *= .85; }
  lag = dt > 1.9 ? lag + 1 : Math.max(0, lag - 1); if (lag > 110 && swarm.length > 2) { lag = 0; const b = swarm.pop(); b.el.remove(); if (heart) heart.L = heart.L.filter(x => x !== b); $('.drift')?.remove(); } // جهاز ضعيف: بنخفف العدد
  if (heart) { if (heart.L.some(b => b.lock)) heart.t += dt / 60; if (heart.t > 4.4 || heart.L.length < 2 || (heart.q = (heart.q || 0) + dt) > 520) { const L = heart.L; heart = null; L.forEach(b => send(b)); } }
  for (const b of swarm) { if (b.mode === 'out') continue; const v = seen(b); if (v || b.mode !== 'rest') step(b, dt); if (v) { paint(b); b.off = 0; } else if (!b.off) { b.off = 1; b.el.style.transform = 'translate(-999px,-999px)'; } }
  shine(dt);
}
const run = () => { if (!raf && swarm.length && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(beat); } }; document.addEventListener('visibilitychange', run);
let sT = 0; const settle = () => { clearTimeout(sT); sT = setTimeout(() => swarm.forEach((b, i) => setTimeout(() => { if (b.mode !== 'heart' && b.mode !== 'guest' && !good(b)) send(b); }, i * rnd(120, 340))), 200); };
addEventListener('scroll', settle, { passive: true }); addEventListener('px:grid', settle); addEventListener('resize', settle);
function wake() {
  if (calm || swarm.length || !gift.hidden || !KINDS.length) return; const im = new Image(); im.onload = () => {
    if (swarm.length) return; sheet = im; document.body.append(sky, air); swarm = KINDS.slice(0, SM ? 3 : 5).map(hatch); swarm.forEach((b, i) => setTimeout(() => send(b), 200 + i * 520)); run();
    setInterval(() => { if (document.hidden || $('dialog[open]')) return; guests(); for (const b of swarm) if (b.mode === 'rest' && b.nap < 0 && seen(b)) { send(b); break; } }, 450);
  }; im.src = PX.url('fly');
}
window.PX.fly = { wake, get swarm() { return swarm; }, love, M };
if (gift.hidden) setTimeout(wake, 900);
}
