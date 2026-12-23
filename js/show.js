/* عرض باكجات رمضان: فانوس وستاند بيلفوا بالسحب، من صور مصغّرة لكل لون */
window.SHOW = (() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const START = '2027-02-08'; // أول رمضان المتوقع فلكيًا
const TINTS = CATALOG.tints, FOIL = ['#94620f', '#bd8626', '#d9a945', '#b47c1f', '#94620f'], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const hexOf = k => TINTS.find(t => t[0] === k)[2], canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const gold = (g, x0, x1) => { const G = g.createLinearGradient(x0, 0, x1, 0); FOIL.forEach((c, i) => G.addColorStop(i / 4, c)); return G; };
const pics = {}, wait = {}, load = n => wait[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => { pics[n] = i; ok(i); }; i.onerror = () => { delete wait[n]; no(new Error(n)); }; i.src = `img/v/${n}.webp`; });
/* قطعة من الصورة مع ظلها، محفوظة حتى ما تنعاد كل لحظة */
const memo = new Map();
function piece(n, [x, y, w, h], W, pad = 0, sh = '') {
  W = Math.max(40, Math.min(w * 1.5, Math.ceil(W / 40) * 40)); const k = [n, x, y, W].join(); let c = memo.get(k); if (c) return c; const z = W / w, p = pad * z; c = canvas(W + 2 * p, h * z + 2 * p); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  if (sh) { g.shadowColor = sh; g.shadowBlur = p * .8; g.shadowOffsetY = p * .28; } g.drawImage(pics[n], x, y, w, h, p, p, W, h * z); if (memo.size > 60) for (const q of [...memo.keys()].slice(0, 25)) memo.delete(q); memo.set(k, c); return c;
}
const fit = (c, q) => { const r = c.getBoundingClientRect(), w = Math.round(r.width * q), h = Math.round(r.height * q); if (w && (c.width !== w || c.height !== h)) { c.width = w; c.height = h; } return [w, h]; };
const dpr = () => Math.min(innerWidth < 700 ? 1.6 : 1.8, devicePixelRatio || 1);
/* حلقة رسم بتشتغل بس لما القسم ظاهر */
function stage(el, first, tick) {
  const s = { on: false, raf: 0, last: 0, init: 0 };
  const loop = t => { s.raf = 0; if (!s.on || document.hidden || $('dialog[open]')) return; s.raf = requestAnimationFrame(loop); if (t - s.last < 28) return; const dt = Math.min(80, t - s.last) / 1000; s.last = t; tick(dt); };
  s.run = () => { if (still) tick(0); else if (!s.raf && s.on) { s.last = performance.now(); s.raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(e => { s.on = e.at(-1).isIntersecting; if (s.on && !s.init) { s.init = 1; first(); } s.run(); }, { rootMargin: '300px' }).observe(el);
  document.addEventListener('visibilitychange', s.run); $$('dialog').forEach(d => d.addEventListener('close', () => setTimeout(s.run, 60))); addEventListener('resize', () => s.init && tick(0)); return s;
}
function drag(cv, on, move, off) { let x0 = null; cv.addEventListener('pointerdown', e => { x0 = e.clientX; cv.setPointerCapture(e.pointerId); on(); }); cv.addEventListener('pointermove', e => { if (x0 === null) return; move(e.clientX - x0); x0 = e.clientX; }); ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { if (x0 === null) return; x0 = null; off(); })); }
const keep = (name, need, then) => { const go = () => Promise.all(need().map(load)).then(then).catch(() => setTimeout(go, 4000)); go(); };

/* ---------- الفانوس ---------- */
const FW = 620, FB = 1080, FR = 560, FT = 96, FACE = i => [i * 310, 0, 300, 523], ROOF = [0, 533, 300, 271], BOW = [310, 533, 260, 166], FLAG = i => [620 + (i % 4) * 155, 533 + (i >> 2) * 222, 150, 217];
function lantern(g, n, cx, by, H, th, lit, hang) {
  const a = FW / 2, hr = Math.sqrt(FR * FR - (a - FT / 2) ** 2), z = H / (FB + hr), sp = Math.sin(.1), cp = Math.cos(.1), im = pics[n], Q = g.getTransform().a;
  const P = (x, y, w) => { const X = x * Math.cos(th) + w * Math.sin(th), Z = -x * Math.sin(th) + w * Math.cos(th); return [cx + X * z, by - (y * cp - Z * sp) * z]; };
  const quad = ([sx, sy, sw, sh], tl, tr, bl) => { g.save(); g.transform((tr[0] - tl[0]) / sw, (tr[1] - tl[1]) / sw, (bl[0] - tl[0]) / sh, (bl[1] - tl[1]) / sh, tl[0], tl[1]); g.drawImage(im, sx, sy, sw, sh, 0, 0, sw, sh); g.restore(); };
  const area = L => { g.beginPath(); L.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); }, shade = (L, s) => { area(L); g.fillStyle = `rgba(30,8,18,${s})`; g.fill(); };
  for (let i = 0; i < 4; i++) {
    const u = i * Math.PI / 2, dx = Math.cos(u), dz = -Math.sin(u), nx = Math.sin(u), nz = Math.cos(u), at = (x, y, r) => P(dx * x + nx * r, y, dz * x + nz * r), nZ = -nx * Math.sin(th) + nz * Math.cos(th), side = Math.max(0, 1 - nZ);
    if (nZ > .02) { const tl = at(-a, FB, a), tr = at(a, FB, a), bl = at(-a, 0, a), br = at(a, 0, a); quad(FACE(i), tl, tr, bl); shade([tl, tr, br, bl], (.02 + side * .24) * (1 - lit * .75)); if (lit) { const m = [(tl[0] + br[0]) / 2, (tl[1] + br[1]) / 2]; g.save(); g.globalCompositeOperation = 'soft-light'; const G = g.createRadialGradient(...m, 0, ...m, FB * z * .55); G.addColorStop(0, `rgba(255,240,190,${.95 * lit})`); G.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = G; area([tl, tr, br, bl]); g.fill(); g.restore(); } }
    const t = FT / 2; if (nZ * cp * (hr / FR) + sp * ((a - t) / FR) > .02) { const bl = at(-a, FB, a), br = at(a, FB, a); quad(ROOF, at(-a, FB + hr, t), at(a, FB + hr, t), bl); shade([at(-t, FB + hr, t), at(t, FB + hr, t), br, bl], (.01 + side * .2) * (1 - lit * .4)); }
  }
  const top = P(0, FB + hr, 0), bw = FW * z * .62; g.lineWidth = Math.max(1.5, 14 * z); g.strokeStyle = gold(g, cx - 10, cx + 10); g.beginPath(); g.moveTo(top[0], hang); g.lineTo(top[0], top[1]); g.stroke();
  const b = piece(n, BOW, bw * Q, 42, 'rgba(30,8,18,.34)'), e = 42 / 260 * bw; g.drawImage(b, top[0] - bw / 2 - e, top[1] - bw * .36 - e, bw + 2 * e, (bw + 2 * e) * b.height / b.width);
}
function flags(g, n, w, sag, fw, t, ix) { // حبل الزينة
  const x0 = -8, x1 = w + 8, N = ix.length, Q = g.getTransform().a, pt = u => [x0 + (x1 - x0) * u, 6 + sag * 4 * u * (1 - u)]; g.strokeStyle = gold(g, x0, x1); g.lineWidth = Math.max(1.2, fw * .022); g.beginPath(); g.moveTo(x0, 6); for (let i = 1; i <= 40; i++) g.lineTo(...pt(i / 40)); g.stroke();
  for (let i = 0; i < N; i++) { const u = 1 - (i + .5) / N, p = pt(u), a = pt(u + .01), b = pt(u - .01), im = piece(n, FLAG(ix[i]), fw * Q, 24, 'rgba(30,8,18,.34)'), e = 24 / 150 * fw; g.save(); g.translate(...p); g.rotate(Math.atan2(a[1] - b[1], a[0] - b[0]) + Math.sin(t * 1.4 + i * .9) * .035); g.drawImage(im, -fw / 2 - e, -fw * .078 - e, fw + 2 * e, (fw + 2 * e) * im.height / im.width); g.restore(); }
}
function ram(k0) {
  const el = $('#ramadan'), cv = $('#ram-cv'), fl = $('#ram-flags'); let k = k0, th = .5, lit = 1, want = 1, hold = 0, t = 0, n = 0;
  const days = Math.ceil((new Date(START + 'T00:00') - Date.now()) / 864e5); $$('[data-ramdays]').forEach(e => { if (days > 0) e.textContent = days === 1 ? 'بكرا رمضان إن شاء الله' : days === 2 ? 'باقي يومين على رمضان' : days <= 10 ? `باقي ${days} أيام على رمضان` : `باقي ${days} يوم على رمضان`; else if (days > -30) e.textContent = 'رمضان مبارك'; else e.hidden = true; });
  const id = () => 'r-' + k, css = () => { const m = hexOf(k), s = (a, b) => el.style.setProperty(a, b); s('--rm', mix(m, '#121826', .4)); s('--rd', mix(m, '#ffffff', .88)); s('--rl', mix(m, '#ffffff', .95)); s('--ri', mix(m, '#101a22', .46)); };
  const paint = (dt = 0) => {
    if (!pics[id()]) return; const q = dpr(); n++; cv.classList.add('ok');
    if (cv.offsetParent) { const [W, H0] = fit(cv, q), g = cv.getContext('2d'), w = W / q, h = H0 / q, H = Math.min(h * .72, w * 1.35), sw = still ? 0 : Math.sin(t * .9) * .018; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H0); g.setTransform(q, 0, 0, q, 0, 0); g.imageSmoothingQuality = 'high'; g.translate(w / 2, 0); g.rotate(sw); g.translate(-w / 2, 0); lantern(g, id(), w / 2, h - H * .13, H, th, lit, 0); $('.ram-glow').style.opacity = lit; }
    if (!dt || n % 3 === 0) { const [W, H] = fit(fl, q), g = fl.getContext('2d'), w = W / q, sm = w < 700, ix = sm ? [0, 1, 2, 5] : [0, 1, 2, 3, 4, 5, 6, 7]; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(q, 0, 0, q, 0, 0); g.imageSmoothingQuality = 'high'; flags(g, id(), w, sm ? 16 : 34, Math.min(112, w / ix.length * .82), still ? 0 : t, ix); }
  };
  const go = () => keep('ram', () => [id()], () => { paint(); s.run(); });
  const s = stage(el, go, dt => { t += dt; if (!hold) th += dt * .42; lit = dt ? lit + (want - lit) * Math.min(1, dt * 6) : want; paint(dt); });
  css(); drag(cv, () => { hold = 1; }, d => { th += d * .011; if (still) paint(); }, () => { hold = 0; });
  $('#ram-lit').addEventListener('click', e => { want = want ? 0 : 1; e.target.textContent = want ? 'طفّي الضو' : 'نوّري الفانوس'; s.run(); });
  return { color(c) { k = c; css(); if (s.init) go(); } };
}

/* ---------- الستاند ---------- */
/* مكان القمر بدورته الساعة 6 المسا بغزة لكل ليلة من رمضان 1448، محسوب فلكيًا */
const MOON = [.0308, .0619, .0935, .1257, .1586, .1922, .2266, .2619, .2981, .3351, .3729, .4112, .4498, .4882, .5262, .5634, .5995, .6345, .6683, .701, .7328, .7637, .7942, .8243, .8543, .8843, .9147, .9455, .9768, 1];
const SCENES = ['حارة بليلة رمضان', 'تلال الزيتون', 'بحر غزة', 'فطور على السطح', 'العشر الأواخر بالقدس', 'غروب ليلة العيد'];
const TITLES = ['الهلال', 'القبول', 'الهداية', 'خير الدنيا والآخرة', 'حسن العبادة', 'للوالدين', 'الرزق الطيب', 'تيسير الأمر', 'النور', 'للأهل والأولاد', 'الثبات', 'الصلاة', 'العافية', 'الرحمة', 'زكاة النفس', 'الفرج', 'راحة البال', 'العلم', 'الكفاية', 'الصبر', 'العفو', 'المغفرة', 'الجنة', 'التوبة', 'الخير كله', 'للمؤمنين', 'الطاعة', 'ثبات القلب', 'الشكر', 'حب الله'];
const sceneOf = n => n > 30 ? 6 : n > 20 ? 5 : Math.ceil(n / 5);
function moon(g, x, y, r, e, o = {}) {
  const dark = e >= 1, f0 = (1 - Math.cos(2 * Math.PI * e)) / 2, f = dark ? 0 : .055 + .945 * f0, wax = e < .5; g.save(); g.translate(x, y);
  if (o.glow !== 0) { const G = g.createRadialGradient(0, 0, r * .8, 0, 0, r * (o.glow || 3)); G.addColorStop(0, `rgba(255,226,150,${.12 + .34 * f})`); G.addColorStop(.45, `rgba(255,214,130,${.05 + .1 * f})`); G.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, r * (o.glow || 3), 0, 7); g.fill(); }
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = o.disc || '#0a1440'; g.fill(); if (!o.L) { g.fillStyle = 'rgba(255,236,200,.07)'; g.fill(); } g.lineWidth = r * (o.L ? .034 : .022); g.strokeStyle = o.L ? o.ring : `rgba(255,226,160,${dark ? .75 : .28})`; g.stroke();
  if (!dark) {
    g.rotate((wax ? 1 : -1) * .42 * (1 - f)); g.scale(wax ? 1 : -1, 1); const tx = r * (1 - 2 * f); g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, Math.abs(tx), r, 0, Math.PI / 2, -Math.PI / 2, tx > 0); g.closePath(); g.save(); g.clip();
    const G = g.createRadialGradient(r * .3, -r * .35, r * .1, 0, 0, r * 1.15); const thin = Math.min(1, Math.max(0, f - .06) / .4), lc = (a, b) => mix(a, b, thin); G.addColorStop(0, o.L ? lc('#e2a836', '#fff6d6') : '#fffbe6'); G.addColorStop(.5, o.L ? lc('#d2942a', '#fbdd95') : '#ffe9b0'); G.addColorStop(1, o.L ? lc('#b87d1a', '#e5a93f') : '#eebc62'); g.fillStyle = G; g.fillRect(-r, -r, 2 * r, 2 * r);
    for (const [a, b, c, q] of [[-.32, -.3, .3, .2], [.12, -.42, .16, .16], [-.1, .12, .24, .17], [.38, .05, .2, .15], [-.45, .3, .17, .15], [.18, .48, .22, .15], [.55, -.35, .1, .16], [-.62, -.02, .09, .16], [.0, -.12, .07, .2], [.5, .42, .08, .18]]) { g.beginPath(); g.arc(a * r, b * r, c * r, 0, 7); g.fillStyle = `rgba(196,138,52,${q})`; g.fill(); g.beginPath(); g.arc(a * r + c * r * .12, b * r + c * r * .14, c * r * .86, 0, 7); g.fillStyle = `rgba(255,240,196,${q * .8})`; g.fill(); }
    g.restore();
  } g.restore();
}
const BW = 1700, BH = 2550, LIP = 160, TR = 160, FLOOR = 750, SW = 1040, CW = 950, CH = 1350, FRW = 1900, FH = 529, AL = 10 * Math.PI / 180, SA = Math.sin(AL), CA = Math.cos(AL);
const sheet = (k, n) => `c-${k}-${(n - 1) >> 3}`, cell = n => [((n - 1) % 4) * 335, (((n - 1) % 8) >> 2) * 474, 330, 469];
function rig(g, k, cx, by, s, { n, prev, lift, th }) { // طبقات ورق بالمساحة: خلفية مايلة 10 درجات، ورزمة كروت، ومدينة قدام
  const ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(.14), sp = Math.sin(.14), M = hexOf(k), L = 'l-' + k, SH = '66,82,112', dk = q => mix(mix(M, '#ffffff', .74), '#33435e', q * .55);
  const P = (x, y, z) => { const Z = z * ct - x * st, e = s * (1 + Z / 14000); return [cx + (x * ct + z * st) * e, by - (y * cp - Z * sp) * e]; };
  const poly = (Q, c) => { g.beginPath(); Q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(...p))); g.closePath(); g.fillStyle = c; g.fill(); }, lean = (x, v, o, a = AL) => [x, v * Math.cos(a) + o * Math.sin(a), -v * Math.sin(a) + o * Math.cos(a)];
  const flat = (f, box, w, h, x, z, { a = AL, y = 0, sh = .3, pad = 60, r = 0, al = 1 } = {}) => { const e = pad / w * box[2], im = piece(f, box, w * s, e, `rgba(${SH},${sh})`), q = (X, v) => { const X2 = X - w / 2, c = Math.cos(r), d = Math.sin(r), p = lean(X2 * c - v * d, v * c + X2 * d, 0, a); return P(p[0] + x, p[1] + y, p[2] + z); }, A = q(0, h), B = q(w, h), C = q(0, 0); g.save(); g.globalAlpha = al; g.transform((B[0] - A[0]) / w, (B[1] - A[1]) / w, (C[0] - A[0]) / h, (C[1] - A[1]) / h, A[0], A[1]); g.drawImage(im, -pad, -pad, w + 2 * pad, h + 2 * pad); g.restore(); };
  { const c = P(0, 0, -180), r = 2100 * s * .62; g.save(); g.translate(...c); g.scale(1, Math.max(.05, 1500 / 2100 * (sp + .12))); const G = g.createRadialGradient(0, 0, 0, 0, 0, r); G.addColorStop(0, `rgba(${SH},.37)`); G.addColorStop(.6, `rgba(${SH},.19)`); G.addColorStop(1, `rgba(${SH},0)`); g.fillStyle = G; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); }
  poly([[-SW / 2, 0, -FLOOR], [SW / 2, 0, -FLOOR], lean(SW / 2, 1400, 0), lean(-SW / 2, 1400, 0)], dk(.25)); poly([[-SW / 2, 0, -FLOOR], [SW / 2, 0, -FLOOR], [SW / 2, 0, TR], [-SW / 2, 0, TR]], dk(.5));
  flat(L, [0, 0, 440, 660], BW, BH, 0, 0, { sh: .34, pad: 90 });
  const E = 122, side = st > 0 ? -CW / 2 : CW / 2; poly([lean(side, 0, 12), lean(side, CH, 12), lean(side, CH, E), lean(side, 0, E)], '#cfc4b4'); poly([lean(-CW / 2, CH, 12), lean(CW / 2, CH, 12), lean(CW / 2, CH, E), lean(-CW / 2, CH, E)], '#f4ead8');
  const put = (c, up, al, r) => { const v = up * 1500; flat(sheet(k, c), cell(c), CW, CH, 0, E * CA - v * SA, { y: E * SA + v * CA, pad: 46, al, r }); }; put(n, 0, 1, 0); if (lift > 0 && prev && pics[sheet(k, prev)]) put(prev, lift, Math.min(1, (1 - lift) * 2.4), lift * .05);
  if (st) for (const e of [-1, 1]) poly([[e * SW / 2, 0, TR], [e * SW / 2, 0, 0], [e * SW / 2, LIP, -28], [e * SW / 2, LIP, TR]], mix(M, '#ffffff', .8)); flat(L, [450, 0, 560, 156], FRW, FH, 0, TR + 14, { a: 0, sh: .43, pad: 70 });
}
function lay(k0) {
  const el = $('#ramadan'), cv = $('#ly-cv'); let k = k0, n = 1, prev = 0, th = 0, lift = 0, t = 0, auto = true, w8 = 0, hold = 0, goal = 0, turn = 0;
  $('#ly-moons').innerHTML = TITLES.map((u, i) => `<li><button type="button" data-ln="${i + 1}" aria-label="ليلة ${i + 1}، دعاء ${u}"><canvas width="88" height="88"></canvas><small>${i + 1}</small></button></li>`).join('') + '<li><button type="button" data-ln="31" aria-label="كرت العيد"><canvas width="88" height="88"></canvas><small>العيد</small></button></li>';
  const moons = () => { const m = hexOf(k), o = { L: 1, disc: mix(m, '#ffffff', .8), ring: mix(m, '#ffffff', .18), glow: 1.4 }; $$('#ly-moons canvas').forEach((c, i) => { const g = c.getContext('2d'); g.clearRect(0, 0, 88, 88); moon(g, 44, 44, 31, i < 30 ? MOON[i] : .045, o); }); };
  const now = () => { $$('[data-ln]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.ln === n)); $('#ly-now').textContent = n > 30 ? 'آخر كرت: عيدكم مبارك' : `ليلة ${n}: دعاء ${TITLES[n - 1]}، ومشهد ${SCENES[sceneOf(n) - 1]}`; const b = $(`[data-ln="${n}"]`, el), S = $('#ly-moons'); if (S.scrollWidth > S.clientWidth + 4) { const r = b.getBoundingClientRect(), q = S.getBoundingClientRect(); S.scrollBy({ left: r.left + r.width / 2 - q.left - q.width / 2, behavior: still ? 'auto' : 'smooth' }); } };
  const paint = () => { if (!pics['l-' + k] || !pics[sheet(k, n)] || !cv.offsetParent) return; const [w, h] = fit(cv, dpr()), g = cv.getContext('2d'), s = Math.min(w / 2150, h / 2850); cv.classList.add('ok'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; rig(g, k, w / 2, h - 250 * s, s, { n, prev, lift, th }); };
  const show = async c => { if (c === n) return; const id = ++turn; try { await load(sheet(k, c)); } catch { return; } if (id !== turn) return; prev = n; n = c; now(); const t0 = performance.now(), D = still ? 1 : 560, f = q => { const u = Math.min(1, (q - t0) / D); if (id !== turn) return; lift = u >= 1 ? 0 : Math.max(.001, 1 - (1 - u) ** 2); if (still || !s.raf) paint(); if (u < 1) requestAnimationFrame(f); }; lift = .001; requestAnimationFrame(f); };
  const go = () => keep('lay', () => ['l-' + k, sheet(k, n)], () => { paint(); s.run(); });
  const s = stage($('#layali'), () => { moons(); go(); }, dt => { t += dt; if (!hold && dt) { const to = auto ? Math.sin(t * .55) * .26 : goal; th += (to - th) * Math.min(1, dt * 2.4); } if (auto && (w8 += dt) > 3.6 && pics[sheet(k, n)]) { w8 = 0; show(n % 31 + 1); } paint(); });
  now(); drag(cv, () => { hold = 1; auto = false; }, d => { th = Math.max(-.75, Math.min(.75, th + d * .006)); if (still) paint(); }, () => { hold = 0; goal = th; });
  $('#ly-moons').addEventListener('click', e => { const b = e.target.closest('[data-ln]'); if (b) { auto = false; show(+b.dataset.ln); } });
  return { color(c) { k = c; if (s.init) { moons(); go(); } } };
}
return { ram, lay };
})();
