// فيونكات وفراشات صغيرة بزهري الشعار. بتهرب من الماوس بنعومة، وبترسم أشكال: شعار المتجر، فراشة، قلب، فيونكة، وردة، هلال.
// بكبسة على مكان فاضي، أو كبسة طويلة على أي مكان حتى لو على صورة توزيعة
{
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2, UP = -Math.PI / 2;
const turn = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }; // أقصر لفة من a لـ b
const ease = (k, dt) => 1 - Math.pow(1 - k, dt), io = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, gift = $('#gift'), SM = innerWidth < 720;
const PINK = '#fb2798', PALE = '#ffd3e9', SOFT = '#ff8fc8'; // ألوان الشعار: الخط والحلقة الفاتحة
const air = document.createElement('canvas'), ac = air.getContext('2d'); air.id = 'air'; air.setAttribute('aria-hidden', 'true');
const sky = document.createElement('div'); sky.id = 'sky'; sky.setAttribute('aria-hidden', 'true');
let swarm = [], raf = 0, last = 0, lag = 0, T = 0, show = null, turnNo = 0;

/* ---------- الرسم: خطوط بسيطة، ومربع كل وحدة عرضه 100 ---------- */
const FORE = new Path2D('M2-6C10-30 34-47 47-39 55-33 49-12 34-4 22 2 8 3 2 1Z'), HIND = new Path2D('M2 0C14-1 33 3 36 15 38 27 27 37 18 34 9 31 3 16 2 6Z');
const LOOP = new Path2D('M1 0C10-10 29-23 42-19 51-16 50 4 42 9 30 15 11 7 1 0Z');
function wings(g, b) { // فراشة من فوق، راسها لفوق
  g.lineWidth = 12; g.strokeStyle = g.fillStyle = '#fff'; for (const e of [-1, 1]) for (const [P, l] of [[HIND, .4], [FORE, 0]]) { g.save(); g.scale(e * Math.max(.16, Math.cos(b.mid + b.amp * Math.sin(b.ph - l))), 1); g.stroke(P); g.restore(); } g.beginPath(); g.moveTo(0, -15); g.lineTo(0, 17); g.lineWidth = 14; g.stroke();
  g.lineWidth = 5; g.strokeStyle = PINK; g.fillStyle = PALE;
  for (const e of [-1, 1]) for (const [P, l] of [[HIND, .4], [FORE, 0]]) { const c = Math.max(.16, Math.cos(b.mid + b.amp * Math.sin(b.ph - l))); g.save(); g.scale(e * c, 1); g.fill(P); g.stroke(P); if (!l) { g.globalAlpha = .55; g.fillStyle = SOFT; g.beginPath(); g.ellipse(31, -25, 6.5, 9, .75, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = PALE; } g.restore(); }
  const w = Math.sin(T * 2 + b.seed) * 2; g.lineWidth = 3.4; g.beginPath(); for (const e of [-1, 1]) { g.moveTo(e, -17); g.quadraticCurveTo(e * 4, -30, e * 12 + w, -35); } g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(0, -15); g.lineTo(0, 17); g.stroke();
}
function bow(g, b) { // نفس فيونكة الشعار: عروتين بيرفرفوا وذيلين بيتموّجوا
  const f = Math.sin(b.ph) * (.1 + b.z * .28), q = 1 - Math.abs(Math.sin(b.ph * .5)) * .1 * b.z, tails = () => { for (const e of [-1, 1]) { const s = Math.sin(T * 5 + b.seed + e) * (2 + b.z * 4), k = b.lean * 18; g.beginPath(); g.moveTo(0, 2); g.bezierCurveTo(e * 3, 14, e * 10 - k * .5, 24, e * 17 - k, 31 + s); g.bezierCurveTo(e * 21 - k, 35 + s, e * 26 - k, 33 - s, e * 32 - k * 1.3, 36 - s); g.stroke(); } }, loops = go => { for (const e of [-1, 1]) { g.save(); g.scale(e * q, 1); g.rotate(-f); if (go) g.fill(LOOP); g.stroke(LOOP); g.restore(); } };
  g.strokeStyle = '#fff'; g.lineWidth = 13; tails(); loops(); g.strokeStyle = PINK; g.fillStyle = PALE; g.lineWidth = 6; tails(); g.lineWidth = 5.4; loops(1);
  g.fillStyle = PINK; g.beginPath(); g.ellipse(0, 1, 6.5, 7.5, 0, 0, TAU); g.fill();
}
function hatch(i, kind, extra) {
  const px = (kind === 'bow' ? 1.06 : 1) * (SM ? [27, 31, 25, 29][i % 4] : [34, 40, 30, 37][i % 4]), q = clamp(devicePixelRatio || 1, 1.5, 3), S = Math.ceil(px * 1.5) + 8, el = document.createElement('canvas');
  el.width = el.height = Math.ceil(S * q); el.className = 'bf'; el.style.width = el.style.height = S + 'px'; sky.append(el);
  return { K: { n: kind + i }, kind, extra, i, px, q, S, el, g: el.getContext('2d'), x: -300, y: -300, a: UP, v: 0, w: 0, z: 0, lean: 0, ph: rnd(0, TAU), rate: .3, mid: .4, amp: .3, mode: 'out', tx: 0, ty: 0, ta: UP, on: null, hurry: 0, gx: 0, gy: 0, seed: rnd(0, 99), dust: 0, nap: 0, sc: extra ? 0 : 1, to: 1, loop: 0, ls: 1, spin: 0 };
}
function paint(b) {
  const { g, el } = b, C = el.width / 2, k = b.px * b.q / 100 * b.sc * (1 + b.z * .08); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, el.width, el.height); if (k < .02) return; g.lineCap = g.lineJoin = 'round';
  g.setTransform(k * (b.spin ? Math.cos(b.spin) : 1), 0, 0, k, C, C); b.kind === 'bow' ? bow(g, b) : wings(g, b);
  const r = b.kind === 'bow' ? b.lean : b.a - UP; el.style.transform = `translate3d(${(b.x - b.S / 2).toFixed(2)}px,${(b.y - b.S / 2).toFixed(2)}px,0) rotate(${(r * 57.2958).toFixed(2)}deg)`;
}

/* ---------- نقط ناعمة وراهم ---------- */
const dots = []; let airOn = false;
const dot = (x, y, vx, vy, s, L = rnd(30, 60), h = 0) => { if (dots.length > (SM ? 90 : 170)) dots.shift(); dots.push({ x, y, vx, vy, s, l: 0, L, h, r: rnd(-.5, .5) }); };
function trail(b, dt) { if (b.v < 1 || (b.dust -= dt * b.v * .3) > 0) return; b.dust = rnd(5, 9); dot(b.x - Math.cos(b.a) * b.px * .35, b.y - Math.sin(b.a) * b.px * .35, rnd(-.12, .12), rnd(-.1, .15), rnd(1.2, 2.4)); }
const heartPath = new Path2D('M0 .9C-1.300 0-1-.9-.5-.9-.2-.9 0-.65 0-.5 0-.65.2-.9.5-.9 1-.9 1.300 0 0 .9Z');
const puff = (x, y, n = 6) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-.3, .3), v = rnd(.8, 1.9); dot(x, y, Math.cos(a) * v, Math.sin(a) * v - .3, rnd(3.4, 5.4), rnd(34, 58), 1); } };
function skyDraw(dt) {
  const q = Math.min(2, devicePixelRatio || 1), W = Math.round(innerWidth * q), H = Math.round(innerHeight * q); if (air.width !== W || air.height !== H) { air.width = W; air.height = H; }
  if (!dots.length && !show) { if (airOn) { ac.setTransform(1, 0, 0, 1, 0, 0); ac.clearRect(0, 0, W, H); airOn = false; } return; } airOn = true; ac.setTransform(1, 0, 0, 1, 0, 0); ac.clearRect(0, 0, W, H); const sy = scrollY;
  if (show) ribbon(q, sy);
  for (let i = dots.length - 1; i >= 0; i--) {
    const p = dots[i]; if ((p.l += dt) >= p.L) { dots.splice(i, 1); continue; } const d = Math.pow(.95, dt); p.vx *= d; p.vy = p.vy * d + .008 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const u = p.l / p.L, s = p.s * (u < .2 ? u / .2 : 1 - (u - .2) * .9);
    ac.globalAlpha = Math.min(1, (1 - u) * 1.8); ac.fillStyle = p.h ? PINK : SOFT; ac.setTransform(q, 0, 0, q, p.x * q, (p.y - sy) * q); ac.rotate(p.r); if (p.h) { ac.scale(s, s); ac.fill(heartPath); } else { ac.beginPath(); ac.arc(0, 0, s, 0, TAU); ac.fill(); }
  } ac.globalAlpha = 1;
}

/* ---------- الأشكال: كل شكل خط واحد متصل، [س، ص، سماكة] ونص عرضه 1 ---------- */
const LOGO = /*LOGO*/[[-941,-549,52],[-947,-475,55],[-954,-405,59],[-961,-334,62],[-968,-262,63],[-975,-190,65],[-982,-118,67],[-988,-46,68],[-994,26,69],[-998,98,69],[-1000,170,67],[-999,242,65],[-994,313,60],[-982,383,53],[-964,449,44],[-937,506,35],[-897,545,29],[-845,545,26],[-802,502,26],[-781,437,25],[-776,367,25],[-783,297,25],[-798,227,25],[-821,160,25],[-850,96,26],[-888,35,27],[-930,-25,33],[-964,-92,43],[-977,-166,53],[-974,-240,59],[-966,-313,57],[-949,-386,48],[-916,-452,38],[-866,-503,30],[-807,-526,30],[-752,-514,36],[-719,-470,45],[-711,-410,52],[-721,-345,54],[-746,-281,49],[-789,-226,41],[-845,-200,32],[-880,-223,28],[-853,-257,29],[-789,-267,31],[-716,-267,31],[-641,-275,30],[-571,-299,33],[-521,-332,42],[-503,-343,53],[-504,-309,57],[-508,-245,54],[-507,-177,46],[-488,-121,37],[-448,-102,30],[-402,-127,27],[-359,-178,31],[-324,-241,40],[-303,-308,52],[-297,-359,60],[-297,-361,63],[-301,-314,63],[-302,-246,60],[-297,-177,55],[-281,-114,48],[-246,-68,39],[-192,-57,32],[-137,-83,30],[-90,-132,31],[-46,-189,31],[4,-236,30],[64,-254,30],[125,-240,34],[185,-226,43],[240,-241,50],[284,-284,49],[320,-338,43],[370,-392,39],[356,-456,40],[288,-484,48],[228,-516,56],[166,-540,59],[107,-550,57],[56,-534,53],[27,-490,49],[30,-431,44],[72,-382,41],[140,-365,43],[214,-374,47],[283,-397,48],[352,-421,46],[415,-455,47],[474,-494,52],[535,-526,57],[596,-547,59],[655,-550,55],[700,-528,51],[720,-481,48],[710,-425,45],[669,-381,44],[608,-366,47],[541,-374,49],[476,-392,47],[408,-419,44],[391,-389,42],[434,-332,45],[474,-278,49],[523,-235,51],[583,-216,47],[644,-230,40],[704,-265,35],[765,-299,33],[831,-315,33],[900,-308,32],[962,-285,29],[1000,-268,28]]/*END*/;
const line = (f, n = 110) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const smooth = (P, m = 12) => { const Q = [P[0], ...P, P[P.length - 1]], o = []; for (let i = 1; i < Q.length - 2; i++) for (let j = 0; j < m; j++) { const t = j / m, a = Q[i - 1], b = Q[i], c = Q[i + 1], d = Q[i + 2], f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); o.push(b.length > 2 ? [f(0), f(1), f(2)] : [f(0), f(1)]); } o.push(P[P.length - 1]); return o; };
const FIG = {
  heart: { r: .5, n: 13, pts: line(u => { const p = u * TAU; return [Math.sin(p) ** 3, -(13 * Math.cos(p) - 5 * Math.cos(2 * p) - 2 * Math.cos(3 * p) - Math.cos(4 * p)) / 16]; }), move: t => { const p = t * 1.25 % 1, k = 1 + .085 * (Math.exp(-(((p - .12) / .07) ** 2)) + .7 * Math.exp(-(((p - .36) / .08) ** 2))); return (x, y) => [x * k, y * k]; } }, // دقّتين زي القلب
  logo: { r: 1, n: 11, w: 1, pts: smooth(LOGO.map(([x, y, w]) => [x / 1000, y / 1000, w / 1000]), 4), move: t => (x, y) => [x, y + Math.sin(x * 4 - t * 4.2) * .022] },
  bow: { r: .74, n: 13, pts: smooth([[-.98, .56], [-.8, .4], [-.62, .5], [-.4, .5], [-.18, .24], [0, -.1], [.3, -.42], [.68, -.6], [.94, -.46], [.96, -.08], [.72, .1], [.36, .02], [0, -.1], [-.36, .02], [-.72, .1], [-.96, -.08], [-.94, -.46], [-.68, -.6], [-.3, -.42], [0, -.1], [.18, .24], [.4, .5], [.62, .5], [.8, .4], [.98, .56]]), move: t => { const f = Math.sin(t * 5) * .16; return (x, y) => { const k = y < .12 ? 1 : 0, a = f * Math.sign(x) * k, c = Math.cos(a), s = Math.sin(a), Y = y + .1; return k ? [x * c + Y * s, Y * c - x * s - .1] : [x, y + Math.sin(t * 5 + x * 5) * .035 * Math.abs(x)]; }; } },
  butterfly: { r: .6, n: 14, pts: smooth([[0, .5], [0, .1], [0, -.3], [.12, -.62], [.42, -.95], [.86, -.98], [1, -.66], [.84, -.24], [.44, -.02], [.06, .02], [.44, .1], [.7, .36], [.6, .74], [.32, .82], [.1, .5], [0, .1], [-.1, .5], [-.32, .82], [-.6, .74], [-.7, .36], [-.44, .1], [-.06, .02], [-.44, -.02], [-.84, -.24], [-1, -.66], [-.86, -.98], [-.42, -.95], [-.12, -.62], [0, -.3]]), move: t => { const k = .8 + .2 * Math.cos(t * 5.5), up = Math.sin(t * 1.6) * .07; return (x, y) => [x * k, y - up - Math.abs(x) * (1 - k) * .3 + Math.sin(t * 5.5) * .03]; } },
  rose: { r: .56, n: 15, pts: line(u => { const p = u * TAU, r = .36 + .62 * Math.abs(Math.cos(2.5 * p)) ** .8; return [Math.sin(p) * r, -Math.cos(p) * r]; }, 150), move: t => { const a = t * .7, c = Math.cos(a), s = Math.sin(a), k = 1 + .05 * Math.sin(t * 4); return (x, y) => [(x * c - y * s) * k, (x * s + y * c) * k]; } },
  moon: { r: .5, n: 12, pts: [...line(u => { const a = -.95 + u * (TAU - 1.9 - .9) + .95 + .45; return [Math.sin(a + .5) * .95 , -Math.cos(a + .5) * .95]; }, 80)], move: t => { const a = Math.sin(t * 2.2) * .16, c = Math.cos(a), s = Math.sin(a); return (x, y) => [x * c - (y + 1) * s, x * s + (y + 1) * c - 1]; } }
};
{ // الهلال: قوس كبير، وبيرجع بقوس أصغر
  const A = 2.35, o = line(u => { const a = A - 2 * A * u + UP * 0; return [-Math.cos(a) * .95, Math.sin(a) * .95]; }, 70), [x0, y0] = o[70], [x1, y1] = o[0], R = Math.hypot(x1 - x0, y1 - y0) / 2 / Math.sin(1.95), cx = x0 + Math.cos(1.95) * R * 1; FIG.moon.pts = [...o, ...line(u => { const a = -1.95 + 3.9 * u; return [cx - Math.cos(a) * R, Math.sin(a) * R]; }, 60)].map(([x, y]) => [x + .12, y]);
}
const ORDER = ['logo', 'butterfly', 'heart', 'bow', 'rose', 'moon'];
function measure(F, R) { let L = 0; const S = F.pts.map((p, i) => { if (i) L += Math.hypot(p[0] - F.pts[i - 1][0], p[1] - F.pts[i - 1][1]); return L; }); return { S: S.map(s => s * R), L: L * R }; }
function at(h, s) { // مكان نقطة على الخط بعد s بكسل، مع حركة الشكل
  s = clamp(s, 0, h.L); const S = h.S; let a = 0, b = S.length - 1; while (b - a > 1) { const m = a + b >> 1; S[m] > s ? b = m : a = m; } const u = (s - S[a]) / (S[b] - S[a] || 1), p = h.F.pts[a], q = h.F.pts[b]; const [x, y] = h.mv(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u); return [h.x + x * h.R, h.y + y * h.R];
}
/* الخط نفسه: شريطة زهرية بهالة بيضا خفيفة حتى تبين فوق أي صورة */
function ribbon(q, sy) {
  const h = show, i0 = h.S.findIndex(s => s >= h.tail), P = []; if (h.pen <= h.tail || i0 < 0) return; P.push([...at(h, h.tail), h.F.pts[i0][2]]);
  for (let i = i0; i < h.S.length && h.S[i] < h.pen; i++) { const p = h.F.pts[i], m = h.mv(p[0], p[1]); P.push([h.x + m[0] * h.R, h.y + m[1] * h.R, p[2]]); } P.push([...at(h, h.pen), P[P.length - 1][2]]);
  ac.setTransform(q, 0, 0, q, 0, -sy * q); ac.lineCap = ac.lineJoin = 'round'; const base = SM ? 3 : 3.6;
  const run = (c, add, al) => { ac.strokeStyle = c; ac.globalAlpha = al; if (P[0][2] === undefined) { ac.lineWidth = base + add; ac.beginPath(); P.forEach((p, i) => ac[i ? 'lineTo' : 'moveTo'](p[0], p[1])); ac.stroke(); } else for (let i = 1; i < P.length; i++) { ac.lineWidth = Math.max(1.5, P[i][2] * h.R * .86) + add; ac.beginPath(); ac.moveTo(P[i - 1][0], P[i - 1][1]); ac.lineTo(P[i][0], P[i][1]); ac.stroke(); } };
  run('#fff', h.F.w ? 7 : 5, .92); run(PINK, 0, 1); ac.globalAlpha = 1;
}
/* بيتجمعوا، والأول بيرسم والباقي وراه، وبعدها الشكل بيعمل حركته وبيفكّ */
function love(x, y, kind) {
  if (!gift.hidden) return; if (show && show.pen < show.L_) return void puff(x, y + scrollY, 4); // الشكل لسا بينرسم: بنخليه يكمّل
  if (!air.isConnected) document.body.append(air, sky); kind ||= ORDER[turnNo++ % ORDER.length]; const F = FIG[kind], half = Math.min(innerWidth * .43, SM ? 190 : 250), R = half * F.r, top = 118, up = kind === 'logo' ? .6 : 1.05, keep = show?.team || [];
  const h = show = { kind, F, R, x: clamp(x, R + 26, Math.max(R + 26, innerWidth - R - 26)), y: clamp(y, R * up + top, Math.max(R * up + top, innerHeight - R - 40)) + scrollY, t: 0, w: 0, pen: 0, tail: 0, done: 0, mv: F.move(0), ...measure(F, R) }; h.T = clamp(h.L / (SM ? 620 : 760), 1, 2.5);
  const [sx, sy] = at(h, 0), near = swarm.filter(b => !b.extra && b.mode !== 'out' && seen(b)), all = [...new Set([...keep, ...near])]; swarm.filter(b => b.extra && !all.includes(b)).forEach(b => all.push(b));
  const n = Math.max(6, Math.round(F.n * (SM ? .72 : 1))); while (all.length < n) { const b = hatch(all.length, all.length % 3 ? 'bow' : 'fly', true); b.x = x + rnd(-8, 8); b.y = y + scrollY + rnd(-8, 8); b.a = rnd(0, TAU); swarm.push(b); all.push(b); }
  h.L_ = h.L; all.sort((a, b) => Math.hypot(a.x - sx, a.y - sy) - Math.hypot(b.x - sx, b.y - sy)).forEach((b, i) => { b.mode = 'show'; b.no = i; b.slot = h.L * (1 - (i + .5) / all.length); b.lock = 0; b.on = null; b.hurry = .4; b.loop = 0; b.to = h.F.w ? .66 : .86; b.gone = 0; }); h.team = all; puff(x, y + scrollY); run();
}
function showStep(sec) { // بالوقت الحقيقي، حتى يكمّل الشكل على الجهاز البطيء كمان
  const h = show; h.t += sec; h.w += sec; const ready = Math.max(0, h.t - .3); h.pen = h.L_ * io(clamp(ready / h.T, 0, 1)); const m = ready - h.T; h.mv = h.F.move(Math.max(0, m) * clamp(m / .4, 0, 1));
  if (m > (h.kind === 'logo' ? 3.4 : 3)) { if (!h.done) { h.done = 1; } h.tail = h.L_ * io(clamp((m - (h.kind === 'logo' ? 3.4 : 3)) / .8, 0, 1)); for (const b of h.team) if (b.mode === 'show' && h.tail > b.slot) free(b); if (h.tail >= h.L_) { h.team.forEach(b => b.mode === 'show' && free(b)); show = null; } }
}
function free(b) { b.to = 1; if (!b.extra) return send(b); b.mode = 'bye'; b.a = Math.atan2(b.y - show.y, b.x - show.x) + rnd(-.5, .5); b.v = 3; b.to = 0; dot(b.x, b.y, rnd(-.5, .5), rnd(-1, 0), rnd(3, 5), 50, 1); }

/* ---------- وين بتقعد ---------- */
const seen = b => { const y = b.y - scrollY; return b.x > -b.px && b.x < innerWidth + b.px && y > 40 && y < innerHeight; };
const good = b => { const y = b.ty - scrollY; return y > 60 && y < innerHeight - 50 && b.on?.isConnected; };
function perch(b, from) { // الورد وحواف العلبة وصور المنتجات، وما بتقعد على كلام ولا على زر
  const all = $$('.bloom .fl,.pr,.grid .ph,.pack>img,#calc-list img').map(e => ({ e, r: e.getBoundingClientRect() })).filter(({ e, r }) => e !== b.on && r.width && r.top > (e.matches('.pr') ? 60 : 120) && r.top < innerHeight - 130 && !swarm.some(o => o !== b && o.on === e)), nice = all.filter(({ e }) => e.matches('.fl,.pr')); let best = null;
  for (let n = 0; n < 12 && all.length; n++) {
    const L = nice.length && Math.random() < .55 ? nice : all, { e, r } = L[Math.random() * L.length | 0], fl = e.matches('.fl'), dot = e.matches('.pr'), side = Math.random() < .5 ? .12 : .88, x = clamp(fl || dot ? r.left + r.width / 2 : r.left + r.width * side, b.px * .6, innerWidth - b.px * .6), y = r.top + scrollY + (dot ? 0 : fl ? r.height * .4 : b.px * .3);
    const gap = Math.min(400, ...swarm.filter(o => o !== b && o.mode !== 'out').map(o => Math.hypot(o.tx - x, o.ty - y))), far = from ? Math.min(460, Math.hypot(x - from.x, y - scrollY - from.y)) : 0, score = gap + far * 1.5 + (fl || dot ? 60 : 0); if (!best || score > best.score) best = { e, x, y, score };
  } return best;
}
function send(b, from) {
  if (!gift.hidden) return; const t = perch(b, from); if (b.mode === 'out' || !seen(b)) { if (!t) return; const left = Math.random() < .06 + .88 * (t.x < innerWidth * .6); b.x = left ? -b.px : innerWidth + b.px; b.y = clamp(t.y + rnd(-160, 200), scrollY + 90, scrollY + innerHeight - 40); b.a = left ? rnd(-.5, .2) : Math.PI + rnd(-.2, .5); b.v = 3; b.z = 1; }
  if (from) { const dx = b.x - from.x, dy = b.y - scrollY - from.y, d = Math.hypot(dx, dy) || 1; b.gx += dx / d * 1.4 + (from.vx || 0) * .9; b.gy += dy / d * 1.4 + (from.vy || 0) * .9; b.hurry = .8; b.a += turn(b.a, Math.atan2(dy, dx)) * .5; if (Math.random() < .4) { b.loop = TAU; b.ls = Math.random() < .5 ? 1 : -1; } if (Math.random() < .3) b.spin = .01; }
  if (!t) { b.on = null; b.tx = clamp(b.x + rnd(-300, 300), 60, innerWidth - 60); b.ty = scrollY + rnd(.2, .8) * innerHeight; } else { b.tx = t.x; b.ty = t.y; b.on = t.e; } b.ta = UP + rnd(-.6, .6); b.mode = 'fly'; b.via = 1; b.t0 = T; b.to = 1;
}

/* ---------- الماوس ---------- */
/* الماوس بيتحرك = بيهربوا منه بقوس ناعم، واللي جنبهم بيلحقوهم. الماوس واقف = كم وحدة بتقرّب بحشرية وبتلف حواليه، وأول ما يتحرك بتهرب */
const M = { x: -999, y: -999, vx: 0, vy: 0, sp: 0, t: -1e9, moved: -1e9, in: false, busy: false };
const HOT = 'a,button,input,select,textarea,label,summary,canvas,dialog,.bi,#cart,#item';
function scare(b, by) { b.tired = T + 2; send(b, by); let i = 0; for (const o of swarm) if (o !== b && (o.mode === 'rest' || o.mode === 'guest') && Math.hypot(o.x - b.x, o.y - b.y) < 170) setTimeout(() => { if (o.mode === 'rest' || o.mode === 'guest') send(o, { x: b.x, y: b.y - scrollY }); }, 90 + 80 * i++); }
addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return; const n = performance.now(), dt = clamp(n - M.t, 4, 60), vx = (e.clientX - M.x) / dt, vy = (e.clientY - M.y) / dt; M.x = e.clientX; M.y = e.clientY; if (M.in && n - M.t < 200) { M.vx += (vx - M.vx) * .4; M.vy += (vy - M.vy) * .4; } else M.vx = M.vy = 0; M.sp = Math.hypot(M.vx, M.vy); if (M.sp > .05) M.moved = n; M.t = n; M.in = true; M.busy = !!e.target.closest?.(HOT);
}, { passive: true });
document.documentElement.addEventListener('pointerleave', () => { M.in = false; });
addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch') for (const b of swarm) if ((b.mode === 'rest' || b.mode === 'fly') && Math.hypot(b.x - e.clientX, b.y - scrollY - e.clientY) < 56) scare(b, { x: e.clientX, y: e.clientY });
}, { passive: true });
/* كبسة قصيرة على مكان فاضي، أو طويلة على أي مكان. تحديد الكلام ما بيوقفها إلا إذا كان بسحب الماوس */
const P = { x: 0, y: 0, far: false, held: 0, timer: 0 }, FORM = 'input,select,textarea,dialog', unselect = () => getSelection()?.removeAllRanges(), moved = e => { if (Math.hypot(e.clientX - P.x, e.clientY - P.y) > 8) { P.far = true; clearTimeout(P.timer); } };
addEventListener('pointerdown', e => {
  P.x = e.clientX; P.y = e.clientY; P.far = false; clearTimeout(P.timer); if (!e.isPrimary || e.button || e.target.closest?.(FORM) || !gift.hidden) return;
  P.timer = setTimeout(() => { if (P.far || $('dialog[open]')) return; P.held = performance.now(); unselect(); love(P.x, P.y); }, e.pointerType === 'touch' ? 430 : 600);
}, { passive: true, capture: true });
addEventListener('pointermove', moved, { passive: true }); for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => { clearTimeout(P.timer); if (P.held) P.held = performance.now(); }, { passive: true, capture: true });
addEventListener('click', e => { const h = P.held; P.held = 0; if (h && performance.now() - h < 400) { e.preventDefault(); e.stopPropagation(); } }, true); // بعد الكبسة الطويلة ما بتنفتح صفحة المنتج
addEventListener('click', e => { if (!e.isTrusted && !window.__fly || e.defaultPrevented) return; if (e.target.closest?.('.brand')) return void setTimeout(() => love(innerWidth / 2, innerHeight * (SM ? .5 : .46), 'logo'), 350); if (e.target.closest?.(HOT) || !gift.hidden || $('dialog[open]') || P.far && getSelection()?.toString()) return; if (!P.far) unselect(); love(e.clientX, e.clientY); });
function guests() { // مين بيقرّب من الماوس وهو واقف
  const n = performance.now(), idle = n - M.moved, want = M.in && !M.busy && !show && idle > 900 && idle < 11000 && M.y > 70 && !SM ? 4 : 0, now = swarm.filter(b => b.mode === 'guest');
  if (now.length > want) now.slice(want).forEach(b => send(b)); else if (now.length < want) { const c = swarm.filter(b => (b.mode === 'rest' || b.mode === 'fly' && b.hurry < .1) && !(b.tired > T) && seen(b)).map(b => [Math.hypot(b.x - M.x, b.y - scrollY - M.y), b]).sort((a, b) => a[0] - b[0])[0]; if (c && c[0] < 700) { const b = c[1]; b.mode = 'guest'; b.on = null; b.slot = [0, 1, 2, 3].find(i => !now.some(o => o.slot === i)); b.t0 = T; } }
}
/* قطار: كل فترة بيمشوا ورا بعض بموجة ولفّة، وبيرجعوا كل واحد لمكانه */
let train = null;
function chooChoo() { if (show || train || SM && scrollY < 200) return; const L = swarm.filter(b => (b.mode === 'rest' || b.mode === 'fly') && seen(b) && !b.extra).slice(0, 5); if (L.length < 3) return; const d = Math.random() < .5 ? 1 : -1; train = { t: 0, d, y: scrollY + innerHeight * rnd(.35, .6), A: innerHeight * .1 }; L.sort((a, b) => (b.x - a.x) * d).forEach((b, i) => { b.mode = 'train'; b.no = i; b.on = null; b.lock = 0; }); }
const rail = (t, h) => { const W = innerWidth, x = -60 + t * (SM ? 150 : 250), u = x / W, c = clamp((u - .42) / .16, 0, 1) * TAU, r = SM ? 34 : 56; return [(h.d > 0 ? x + Math.sin(c) * r - 0 : W - x - Math.sin(c) * r), h.y + Math.sin(u * 9) * h.A - (1 - Math.cos(c)) * r]; };

/* ---------- الطيران ---------- */
function step(b, dt) {
  let gx = b.tx, gy = b.ty, top = 2.5 + (44 - b.px) * .03, agile = .085; b.hurry *= Math.pow(.975, dt); if (b.hurry < .03) b.hurry = 0; b.sc += (b.to - b.sc) * ease(.07, dt); if (b.spin) { b.spin += .13 * dt; if (b.spin > TAU) b.spin = 0; }
  if (b.mode === 'bye') { b.x += Math.cos(b.a) * b.v * dt; b.y += Math.sin(b.a) * b.v * dt - .4 * dt; b.sc = Math.max(0, b.sc - .012 * dt); flap(b, dt, 1, 0); if (b.sc < .03) { b.el.remove(); swarm.splice(swarm.indexOf(b), 1); } return; }
  if (b.mode === 'rest') return sit(b, dt);
  if (b.mode === 'guest') { const w = b.slot % 2 ? 1 : -1, q = T * .75 + b.slot * TAU / 4 + b.seed * .02, R = 58 + 10 * Math.sin(T * 1.6 + b.slot); gx = M.x + Math.cos(q) * R; gy = M.y + scrollY + Math.sin(q) * R * .85; top = 3.4; agile = .14; if (w < 0 && Math.random() < .002 * dt) b.spin = .01; }
  else if (b.mode === 'show' || b.mode === 'train') { // ماشيين على خط: ورا القلم، أو ورا القطار
    const h = show, tr = b.mode === 'train'; let p, q; if (tr) { const t = train.t - b.no * .24; p = rail(Math.max(0, t), train); q = rail(Math.max(0, t) + .05, train); } else { const s = Math.min(b.slot, h.pen - b.no * (SM ? 13 : 17)); p = at(h, s); q = s < b.slot - 1 ? at(h, s + 5) : null; if (s < 0) p = [p[0] + Math.cos(T * 4 + b.no) * 20, p[1] + Math.sin(T * 4 + b.no) * 20]; }
    const D = Math.hypot(p[0] - b.x, p[1] - b.y); if (!b.lock && D < 46) b.lock = .001;
    if (b.lock) { b.lock = Math.min(1, b.lock + .04 * dt); const k = ease(.1 + b.lock * .5, dt), x0 = b.x, y0 = b.y; b.x += (p[0] - b.x) * k; b.y += (p[1] - b.y) * k; const vx = (b.x - x0) / dt, vy = (b.y - y0) / dt; b.v = Math.hypot(vx, vy); const a = q && b.v > .5 ? Math.atan2(vy, vx) : UP + Math.sin(T * 1.5 + b.seed) * .15; b.a += turn(b.a, a) * ease(q ? .28 : .12, dt); b.lean += (clamp(q ? vx * .07 : 0, -.5, .5) - b.lean) * ease(.14, dt); trail(b, dt); return flap(b, dt, q ? 1 : .45, 0); }
    [gx, gy] = p; top = 8; agile = .24;
  } else if (b.via) { // بتقرّب من ورا القعدة حتى توصل وراسها بالاتجاه الصح
    gx = b.tx - Math.cos(b.ta) * 60; gy = b.ty - Math.sin(b.ta) * 60; if (Math.hypot(gx - b.x, gy - b.y) < 40 || T - b.t0 > 9) b.via = 0;
  }
  if (M.in && M.sp > .1 && (b.mode === 'fly' || b.mode === 'guest')) { // الهروب: دفعة لبرا ومعها لفّة حوالين الماوس، بتقوى كل ما قرّب
    const dx = b.x - M.x, dy = b.y - scrollY - M.y, d = Math.hypot(dx, dy) || 1, R = 118 + Math.min(90, M.sp * 34); if (d < R) { const k = (1 - d / R) ** 1.5 * (.42 + Math.min(.5, M.sp * .25)) * dt, sd = Math.sign(Math.cos(b.a) * dy - Math.sin(b.a) * dx) || 1; b.gx += (dx / d - dy / d * sd * -.65) * k; b.gy += (dy / d + dx / d * sd * -.65) * k; b.hurry = Math.max(b.hurry, .5 * (1 - d / R)); if (b.mode === 'guest') { b.mode = 'fly'; send(b, M); } }
  }
  const push = Math.hypot(b.gx, b.gy); if (push > 5) { b.gx *= 5 / push; b.gy *= 5 / push; }
  const D = Math.hypot(gx - b.x, gy - b.y) || 1, free = clamp((D - 60) / 260, 0, 1), landing = b.mode === 'fly' && !b.via && push < .4;
  if (landing && D < 26) { const k = ease(.075, dt); b.x += (gx - b.x) * k; b.y += (gy - b.y) * k; b.a += turn(b.a, b.ta) * ease(.07, dt); b.v *= Math.pow(.86, dt); b.lean += ((b.ta - UP) * .5 - b.lean) * ease(.07, dt); if (D < 1.2) { if (!b.on) return send(b); b.mode = 'rest'; b.nap = rnd(6, 15); b.on.querySelector?.('.fi')?.animate([{ transform: 'rotate(0) translateY(0)' }, { transform: 'rotate(4deg) translateY(2px)', offset: .25 }, { transform: 'rotate(-2deg)', offset: .6 }, { transform: 'rotate(0)' }], { duration: 1400, easing: 'ease-in-out' }); } return flap(b, dt, clamp(D / 40, 0, .5), 0); }
  // الاتجاه بيلف بسلاسة نحو الهدف، والجسم دايمًا ماشي لقدام مش على جنبه
  const aim = push > .8 ? Math.atan2(Math.sin(b.a) * b.v + b.gy, Math.cos(b.a) * b.v + b.gx) : Math.atan2(gy - b.y, gx - b.x) + (Math.sin(T * 1.5 + b.seed) * .6 + Math.sin(T * 2.7 + b.seed * 2) * .3) * free, df = turn(b.a, aim), near = clamp(1 - D / 150, 0, 1); let W = clamp(df * (.055 + near * .12 + Math.min(.1, push * .03)) * (1 + b.hurry), -agile - near * .12, agile + near * .12);
  if (b.loop > 0) { W = .125 * b.ls; b.loop -= .125 * dt; } b.w += (W - b.w) * ease(b.loop > 0 ? .3 : .16, dt); b.a += b.w * dt; const go = top * (1 + b.hurry * 1.3) * Math.min(1, .16 + D / 170) * (1 - Math.min(.62, Math.abs(b.loop > 0 ? 0 : df) * .3)) * (1 + .22 * Math.sin(b.ph + .4)); b.v += (go - b.v) * ease(.07 + b.hurry * .06, dt);
  const vx = Math.cos(b.a) * b.v + b.gx, vy = Math.sin(b.a) * b.v + b.gy; b.x += vx * dt; b.y += vy * dt; b.gx *= Math.pow(.93, dt); b.gy *= Math.pow(.93, dt); b.lean += (clamp(vx * .09, -.55, .55) - b.lean) * ease(.09, dt);
  if (b.mode === 'fly' && M.in) b.x = clamp(b.x, -b.px, innerWidth + b.px); trail(b, dt); flap(b, dt, 1, 0);
}
function sit(b, dt) { // واقفة: بتفتح وبتسكّر على مهلها، وبتطير إذا قرّب الماوس
  b.nap -= dt / 60; b.v = 0; const d = Math.hypot(b.x - M.x, b.y - scrollY - M.y); b.a += turn(b.a, b.ta) * ease(.035, dt); b.lean += ((b.ta - UP) * .5 + Math.sin(T * 1.4 + b.seed) * .05 - b.lean) * ease(.05, dt);
  if (M.in && d < 74 + Math.min(80, M.sp * 34) && M.sp > .1) return scare(b, M); flap(b, dt, 0, M.in && d < 170 ? 1 - d / 170 : 0);
}
function flap(b, dt, up, alert) {
  const bw = b.kind === 'bow', glide = b.mode === 'fly' && !b.hurry && up > .8 ? clamp(Math.sin(T * 1.1 + b.seed * 5) * 3 - 1.7, 0, 1) : 0; let rate = .18 + alert * .7, mid = .5, amp = .42;
  if (up > .05) { rate = ((bw ? 2.4 : 3.6) + b.hurry * 2.4) * (1 - glide * .7) * (.4 + .6 * up); mid = .42; amp = .92 - glide * .6; }
  b.rate += (rate - b.rate) * ease(.09, dt); b.mid += (mid - b.mid) * ease(.07, dt); b.amp += (amp - b.amp) * ease(.07, dt); b.ph += b.rate * TAU * dt / 60; b.z += (Math.min(1, up) - b.z) * ease(.06, dt);
}
function beat(n) {
  raf = 0; if (document.hidden || !swarm.length && !show && !dots.length && !airOn) return; raf = requestAnimationFrame(beat); const dt = clamp((n - last) / 16.67, .1, 2.6), sec = clamp((n - last) / 1000, .002, .35); last = n; if ($('dialog[open]')) return; T += dt / 60; if (n - M.t > 60) { M.sp *= Math.pow(.88, dt); M.vx *= .88; M.vy *= .88; }
  lag = dt > 1.9 ? lag + 1 : Math.max(0, lag - 1); if (lag > 110 && swarm.length > 3 && !show && !train) { lag = 0; const b = swarm.pop(); b.el.remove(); $('.drift')?.remove(); } // جهاز ضعيف: بنخفف العدد
  if (show) showStep(sec); if (train && (train.t += dt / 60 * ((train.w = (train.w || 0) + dt / 60) > 5 || swarm.every(b => b.mode !== 'train' || b.lock) ? 1 : 0)) > (innerWidth + 260) / (SM ? 150 : 250) + 1) { train = null; swarm.forEach(b => b.mode === 'train' && send(b)); } if (train && !swarm.some(b => b.mode === 'train')) train = null;
  for (const b of [...swarm]) { if (b.mode === 'out') continue; const v = seen(b); if (v || b.mode !== 'rest') step(b, dt); if (v) { paint(b); b.off = 0; } else if (!b.off) { b.off = 1; b.el.style.transform = 'translate(-999px,-999px)'; } }
  skyDraw(dt);
}
const run = () => { if (!raf && (swarm.length || show) && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(beat); } }; document.addEventListener('visibilitychange', run);
let sT = 0; const settle = () => { clearTimeout(sT); sT = setTimeout(() => swarm.forEach((b, i) => setTimeout(() => { if ((b.mode === 'rest' || b.mode === 'fly' || b.mode === 'out') && !good(b)) send(b); }, i * rnd(80, 220))), 200); };
addEventListener('scroll', settle, { passive: true }); addEventListener('px:grid', settle); addEventListener('resize', settle);
function wake(first) {
  if (calm || swarm.length || !gift.hidden) return; document.body.append(air, sky); swarm = Array.from({ length: SM ? 5 : 9 }, (_, i) => hatch(i, i % 2 ? 'fly' : 'bow')); swarm.forEach((b, i) => setTimeout(() => send(b), 200 + i * 320)); run();
  if (first) setTimeout(() => { if (!$('dialog[open]') && !show) love(innerWidth / 2, innerHeight * (SM ? .57 : .5), 'logo'); }, 1300); // أول ما تنفتح الهدية: بيكتبوا شعار المتجر
  let k = 0; setInterval(() => { if (document.hidden || $('dialog[open]')) return; guests(); if (++k % 60 === 0) chooChoo(); for (const b of swarm) if (b.mode === 'rest' && b.nap < 0 && seen(b)) { send(b); break; } }, 450);
}
window.PX.fly = { wake, get swarm() { return swarm; }, get show() { return show; }, love, chooChoo, M };
if (gift.hidden) setTimeout(wake, 900);
}
