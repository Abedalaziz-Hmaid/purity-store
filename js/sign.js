// دفتر الذكرى: الزبونة بتوقّع بإصبعها، وتوقيعها بينكتب قدامها على صفحة الدفتر. الصفحات بتتقلّب زي الورق
{
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], PX = window.PX, cfg = window.PURITY, { store, uid, toast } = PX.kit;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sec = $('#sign'), cv = $('#bk'), g = cv.getContext('2d'), dlg = $('#pad'), calm = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), io = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, TAU = Math.PI * 2;
const INK = { w: ['عنابي', '#7d1236'], p: ['زهري', '#d92672'], n: ['كحلي', '#2b3a67'], g: ['ذهبي', '#a87722'] }, STAMP = { h: 'قلب', b: 'فيونكة', f: 'فراشة' };
const PER = 6, CHUNK = 24, MAX = 4200, PW = 5, PH = 6.5, BX = 5.75, BT = 4.15, BW = 11.5, BH = 8.5; // مقاسات الدفتر: عرض الصفحة 5 وطولها 6.5، والكعب بالنص

/* ---------- التوقيع: كل نقطة 5 حروف (س، ص، سماكة)، والنقطة بتفصل بين الخطوط. اللوحة 1000 × 667 ---------- */
const b36 = (n, k) => Math.round(n).toString(36).padStart(k, '0');
const pack = L => L.map(s => s.map(([x, y, w]) => b36(clamp(x, 0, 1000), 2) + b36(clamp(y, 0, 667), 2) + b36(clamp(w, 1, 35), 1)).join('')).join('.');
const open_ = d => String(d || '').split('.').filter(s => s && s.length % 5 === 0 && /^[0-9a-z]+$/.test(s)).map(s => s.match(/.{5}/g).map(p => [parseInt(p.slice(0, 2), 36), parseInt(p.slice(2, 4), 36), parseInt(p[4], 36)]));
const strokes = s => s.L ||= open_(s.d), lenOf = s => s.len ||= strokes(s).reduce((n, l) => n + 40 + l.reduce((m, p, i) => m + (i ? Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0), 0);
function thin(L) { // توقيع طويل كثير: بنشيل نقط متقاربة لحد ما يزبط بالخانة، والشكل بضل نفسه
  for (let gap = 5; ; gap += 2) { const o = L.map(l => l.filter((p, i, a) => { if (!i || i === a.length - 1) { a.k = p; return true; } if (Math.hypot(p[0] - a.k[0], p[1] - a.k[1]) < gap) return false; a.k = p; return true; })); if (pack(o).length <= MAX || gap > 60) return o; }
}
/* الحبر: خط ناعم بسماكة بتتغيّر. upto = لوين وصل القلم */
function ink(c, L, color, upto = 1e9) {
  c.strokeStyle = c.fillStyle = color; c.lineCap = c.lineJoin = 'round'; let tip = null;
  for (const l of L) {
    if (upto <= 0) break; tip = l[0]; if (l.length < 3) { const p = l[l.length - 1]; c.beginPath(); c.arc(l[0][0], l[0][1], l[0][2] * .62, 0, TAU); c.fill(); if (l.length > 1) { c.lineWidth = p[2]; c.beginPath(); c.moveTo(l[0][0], l[0][1]); c.lineTo(p[0], p[1]); c.stroke(); } upto -= 40; continue; }
    let px = l[0][0], py = l[0][1], w = l[0][2]; upto -= 40;
    for (let i = 1; i < l.length && upto > 0; i++) { const a = l[i - 1], b = l[i], end = i === l.length - 1, mx = end ? b[0] : (a[0] + b[0]) / 2, my = end ? b[1] : (a[1] + b[1]) / 2, d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 14)); let qx = px, qy = py; for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t, x = u * u * px + 2 * u * t * a[0] + t * t * mx, y = u * u * py + 2 * u * t * a[1] + t * t * my; c.lineWidth = w + (b[2] - w) * t; c.beginPath(); c.moveTo(qx, qy); c.lineTo(x, y); c.stroke(); qx = x; qy = y; } px = mx; py = my; w = b[2]; upto -= d; tip = [mx, my]; }
  }
  return tip;
}
/* الأختام: بنفس ستايل فراشات الموقع. المربع عرضه 100 */
const P2 = d => new Path2D(d), FORE = P2('M2-6C10-30 34-47 47-39 55-33 49-12 34-4 22 2 8 3 2 1Z'), HIND = P2('M2 0C14-1 33 3 36 15 38 27 27 37 18 34 9 31 3 16 2 6Z'), LOOP = P2('M1 0C10-10 29-23 42-19 51-16 50 4 42 9 30 15 11 7 1 0Z'), TAIL = P2('M0 2C3 14 10 24 17 31 21 35 26 33 32 36'), HEART = P2('M0 38C-56 0-42-38-20-38-8-38 0-27 0-20 0-27 8-38 20-38 42-38 56 0 0 38Z');
function stamp(c, k, S, ang = 0) {
  if (!STAMP[k]) return; c.save(); c.rotate(ang); c.scale(S / 100, S / 100); c.lineCap = c.lineJoin = 'round'; const A = '#fb2798', B = '#ffd3e9', two = f => { for (const e of [-1, 1]) { c.save(); c.scale(e, 1); f(); c.restore(); } };
  if (k === 'h') { c.fillStyle = B; c.strokeStyle = A; c.lineWidth = 5.5; c.fill(HEART); c.stroke(HEART); c.globalAlpha = .55; c.fillStyle = '#ff8fc8'; c.beginPath(); c.ellipse(-20, -18, 8, 11, .6, 0, TAU); c.fill(); }
  else if (k === 'b') { c.strokeStyle = A; c.fillStyle = B; two(() => { c.lineWidth = 6; c.stroke(TAIL); c.lineWidth = 5.4; c.fill(LOOP); c.stroke(LOOP); }); c.fillStyle = A; c.beginPath(); c.ellipse(0, 1, 6.5, 7.5, 0, 0, TAU); c.fill(); }
  else { c.strokeStyle = A; c.fillStyle = B; c.lineWidth = 5; two(() => { c.fill(HIND); c.stroke(HIND); c.fill(FORE); c.stroke(FORE); c.save(); c.globalAlpha = .55; c.fillStyle = '#ff8fc8'; c.beginPath(); c.ellipse(31, -25, 6.5, 9, .75, 0, TAU); c.fill(); c.restore(); }); c.lineWidth = 3.4; c.beginPath(); for (const e of [-1, 1]) { c.moveTo(e, -17); c.quadraticCurveTo(e * 4, -30, e * 12, -35); } c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(0, -15); c.lineTo(0, 17); c.stroke(); }
  c.restore(); c.globalAlpha = 1;
}

/* ---------- التوقيعات: اللي وافق عليهم المتجر من الشيت، وبعدهم توقيعات هالجهاز ---------- */
const book = { total: 0, got: new Map(), mine: [] };
const count = () => book.total + book.mine.length, sigAt = i => i < book.total ? book.got.get(i) : book.mine[i - book.total];
const pages = () => 1 + Math.max(1, Math.ceil((count() + 1) / PER)), spreads = () => Math.ceil(pages() / 2); // الصفحة 0 عنوان الدفتر، والباقي توقيعات
const seed = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return n => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296 - .5) * 2 * n; };
const loading = new Set(), day = t => /^\d/.test(t || '') ? t.split('-').map(Number).reverse().join('.') : '';
async function load(from) {
  if (!live()) return; const key = from ?? 'last'; if (loading.has(key)) return; loading.add(key);
  try {
    const wait = from === undefined && book.mine.filter(m => m.sent).map(m => m.i).join(','), j = await (await fetch(`${cfg.endpoint}?signs=1${from === undefined ? '' : '&from=' + from}${wait ? '&mine=' + wait : ''}`, { cache: 'no-store' })).json(); if (!j.ok) return;
    const was = view, end = view === home(); if (j.total !== book.total) { book.got.clear(); cache.clear(); } book.total = j.total; j.list.forEach((s, k) => book.got.set(j.from + k, s));
    if (j.done?.length) { book.mine = book.mine.filter(m => !j.done.includes(m.i)); keep(); } if (end || was > last()) view = home(); cache.clear(); label(); draw();
  } catch { /* النت: بضل الدفتر باللي عنا */ } finally { loading.delete(key); }
}
const need = p => { if (p < 1) return; for (const i of [(p - 1) * PER, p * PER - 1]) if (i < book.total && !book.got.has(i)) load(Math.floor(i / CHUNK) * CHUNK); };
const keep = () => store.set('signs', book.mine.map(({ L, len, ...m }) => m));

/* ---------- الرسم ---------- */
const img = {}, cache = new Map(); let U = 60, q = 1, W = 0, H = 0, one = false, view = 0, flip = null, writing = null, ready = false, near = false, raf = 0;
const last = () => one ? pages() - 1 : spreads() - 1, home = () => { if (one && !count()) return 0; const p = Math.floor(count() / PER) + 1; return one ? Math.min(p, pages() - 1) : Math.floor(p / 2); };
const pageOf = () => one ? view : view * 2, pan = p => one ? (p % 2 ? 0 : BW - 6.15) : 0; // على الجوال بتبين صفحة وحدة، والدفتر بينزلق للثانية
const cell = (i, side) => { const c = i % 2, r = i / 2 | 0, w = 2.08, x0 = side > 0 ? .50 : -PW + .30; return { x: x0 + w * (1 - c) + w / 2, y: 2.62 - r * 1.86 - .72, w }; }; // من اليمين للشمال
const fit = () => {
  one = cv.parentNode.clientWidth < 760; const w = cv.parentNode.clientWidth; q = Math.min(2, devicePixelRatio || 1); W = w; U = w / (one ? 6.15 : BW); H = Math.round(BH * U); cv.style.height = H + 'px'; cv.width = Math.round(W * q); cv.height = Math.round(H * q); cache.clear(); view = clamp(view, 0, last());
};
function pageArt(p) { // محتوى صفحة وحدة على ورقة شفافة
  if (cache.has(p)) return cache.get(p); const c = document.createElement('canvas'), x = c.getContext('2d'), k = U * q, side = p % 2 ? -1 : 1; c.width = Math.ceil(PW * k); c.height = Math.ceil(PH * k); x.setTransform(k, 0, 0, k, side > 0 ? 0 : PW * k, PH / 2 * k); x.textAlign = 'center'; x.direction = 'rtl';
  if (!p) title(x); else if (p < pages()) for (let i = 0; i < PER; i++) { const n = (p - 1) * PER + i, s = sigAt(n), z = cell(i, side); if (s && s !== writing?.s) one_(x, s, z); else if (n === count()) slot(x, z); }
  cache.set(p, c); return c;
}
const text = (x, t, px, py, size, color, font = '"Aref Ruqaa",Zain,serif', wide = 9) => { x.save(); x.translate(px, py); x.scale(.01, .01); x.font = `${size * 100}px ${font}`; x.fillStyle = color; x.fillText(t, 0, 0, wide * 100); x.restore(); };
function title(x) {
  const m = 2.62; x.strokeStyle = '#f0b7cf'; x.lineWidth = .022; x.strokeRect(.62, -2.62, 3.98, 5.42); x.lineWidth = .01; x.strokeRect(.72, -2.52, 3.78, 5.22);
  if (img.logo) { x.save(); x.beginPath(); x.arc(m, -1.18, .66, 0, TAU); x.clip(); x.drawImage(img.logo, m - .66, -1.84, 1.32, 1.32); x.restore(); }
  text(x, 'دفتر الذكرى', m, .52, .78, '#a3154f'); text(x, 'كل اسم هون', m, 1.22, .36, '#7a4a5d', 'Zain,Tahoma,sans-serif'); text(x, 'فرحة مرّت من عنا', m, 1.62, .36, '#7a4a5d', 'Zain,Tahoma,sans-serif'); x.save(); x.translate(m, 2.22); stamp(x, 'b', .46); x.restore();
}
function one_(x, s, z, upto, pop = 1) { // توقيع وحدة: ميلان خفيف، تحته الاسم والتاريخ، وجنبه الختم
  const r = seed(s.i), a = r(.055), dx = r(.06), dy = r(.05), K = 1.86 / 1000; x.save(); x.translate(z.x + dx, z.y * -1 + dy); x.rotate(a); x.save(); x.scale(K, K); x.translate(-500, -333); const tip = ink(x, strokes(s), INK[s.c]?.[1] || INK.w[1], upto); x.restore();
  if (upto === undefined) { text(x, s.n, 0, .84, .30, '#4a1f30', undefined, 1.9); text(x, day(s.t), 0, 1.07, .185, '#9a6a7d', 'Zain,Tahoma,sans-serif'); if (pop > 0) { x.save(); x.translate(-.80, .72); stamp(x, s.s, .40 * pop, r(.3)); x.restore(); } }
  const M = tip && x.getTransform(); x.restore(); return tip && { x: M.a * (tip[0] - 500) * K + M.c * (tip[1] - 333) * K + M.e, y: M.b * (tip[0] - 500) * K + M.d * (tip[1] - 333) * K + M.f };
}
function slot(x, z) { x.save(); x.strokeStyle = '#eaa6c2'; x.lineWidth = .02; x.setLineDash([.09, .08]); x.beginPath(); x.roundRect(z.x - .90, -z.y - .62, 1.80, 1.30, .14); x.stroke(); x.restore(); text(x, 'مكان توقيعك', z.x, -z.y + .11, .25, '#c04a7d', 'Zain,Tahoma,sans-serif'); }
const at = (x, y) => [(x + BX) * U, (BT - y) * U];
const art = (p, mul = true) => { if (p >= pages() && p) return; need(p); const [x, y] = at(p % 2 ? -PW : 0, PH / 2); if (mul) g.globalCompositeOperation = 'multiply'; g.drawImage(pageArt(p), x, y, PW * U, PH * U); g.globalCompositeOperation = 'source-over'; };
function leaf(p, side) { // وجه الورقة اللي بتتقلّب: ورق الدفتر وفوقه التوقيعات
  const c = document.createElement('canvas'), x = c.getContext('2d'), k = U * q, z = img.base.width / BW; c.width = Math.ceil(PW * k); c.height = Math.ceil(PH * k); x.drawImage(img.base, (side > 0 ? BX : BX - PW) * z, (BT - PH / 2 + .02) * z, PW * z, (PH - .04) * z, 0, 0, c.width, c.height); if (p < pages()) { x.globalCompositeOperation = 'multiply'; x.drawImage(pageArt(p), 0, 0); } return c;
}
function turn(t) { // الورقة بتنرفع من طرفها، بتنحني، وبتنزل على الجهة الثانية
  const { a, b, dir } = flip, n = one ? 70 : 110, T = io(t), D = 25, [gx, gy] = at(0, 0); let x = 0, z = .05, P = [[0, z, 0]];
  for (let i = 1; i <= n; i++) { const s = i / n, f = Math.PI * clamp(T + .31 * Math.sin(TAU * t) * s ** 1.3 + .06 * Math.sin(Math.PI * t) * Math.sin(s * 5), 0, 1); x += Math.cos(f) * PW / n; z += Math.sin(f) * PW / n; P.push([x, z, f]); }
  const far = Math.max(...P.map(p => Math.abs(p[0]))), sh = Math.sin(Math.PI * t), tipX = P[n][0] * dir;
  { const [x0] = at(0, 0), G = g.createLinearGradient(x0, 0, x0 + tipX * U * 1.12, 0); G.addColorStop(0, `rgba(96,20,56,${.26 * sh})`); G.addColorStop(.8, `rgba(96,20,56,${.16 * sh})`); G.addColorStop(1, 'rgba(96,20,56,0)'); g.fillStyle = G; const w = tipX * U * 1.12; g.fillRect(Math.min(x0, x0 + w), gy - PH / 2 * U, Math.abs(w), PH * U); }
  const M = g.getTransform(), rx = v => Math.round(v * q + M.e); g.setTransform(1, 0, 0, 1, 0, 0); // على بكسل كامل، حتى ما تبين خطوط بين الشرايح
  for (let i = 0; i < n; i++) {
    const p = P[i], r = P[i + 1], k0 = D / (D - p[1]), k1 = D / (D - r[1]), x0 = rx(gx + p[0] * dir * U * k0), x1 = rx(gx + r[0] * dir * U * k1), wd = Math.abs(x1 - x0); if (!wd) continue;
    const h = PH * U * q * (k0 + k1) / 2, top = gy * q - h / 2, front = Math.cos((p[2] + r[2]) / 2) > 0, src = front ? a : b, w = src.width / n, right = front ? dir > 0 : dir < 0, l = Math.min(x0, x1), sd = (1 - Math.abs(Math.cos((p[2] + r[2]) / 2))) * .22;
    g.drawImage(src, right ? i * w : src.width - (i + 1) * w, 0, w, src.height, l, top, wd, h); if (sd > .008) { g.fillStyle = `rgba(110,30,66,${sd.toFixed(3)})`; g.fillRect(l, top, wd, h); }
  } g.setTransform(M);
}
function draw(now = performance.now()) {
  if (!ready || !W) return; const p = pageOf(); let off = pan(p); g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); if (flip) off = flip.p0 + (flip.p1 - flip.p0) * io(clamp(flip.t * 1.05)); g.translate(-off * U, 0);
  g.drawImage(img.base, 0, 0, BW * U, H); const s = (flip?.under ?? [p - p % 2, p - p % 2 + 1]); s.forEach(n => n >= 0 && art(n)); if (flip?.a) turn(flip.t);
  if (writing && !flip) { const z = cell(writing.slot, writing.page % 2 ? -1 : 1), [cx, cy] = at(0, 0), k = clamp((now - writing.t0) / writing.ms), done = k >= 1, pop = clamp((now - writing.t0 - writing.ms) / 420); g.save(); g.translate(cx, cy); g.scale(U, U); g.textAlign = 'center'; g.direction = 'rtl'; const e = pop <= 0 ? 0 : 1 + Math.sin(pop * Math.PI) * .45 * (1 - pop * .4), tip = one_(g, writing.s, z, done ? undefined : lenOf(writing.s) * k, e); g.restore(); if (tip && !done) nib(tip); if (pop >= 1) { const w = writing; writing = null; cache.delete(w.page); w.end?.(); } }
  if (img.bow) g.drawImage(img.bow, 0, 0, BW * U, H);
}
function nib(t) { const x = t.x / q, y = t.y / q; g.save(); g.setTransform(q, 0, 0, q, 0, 0); g.translate(x, y); g.rotate(.62); const k = Math.max(.8, U / 74); g.scale(k, k); g.shadowColor = 'rgba(90,20,50,.35)'; g.shadowBlur = 8; g.shadowOffsetX = 5; g.shadowOffsetY = 7; g.fillStyle = '#c9963f'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-5, -17); g.lineTo(5, -17); g.closePath(); g.fill(); const G = g.createLinearGradient(-7, 0, 7, 0); G.addColorStop(0, '#c81f66'); G.addColorStop(.4, '#ff9cc4'); G.addColorStop(1, '#a3154f'); g.fillStyle = G; g.beginPath(); g.roundRect(-6.5, -112, 13, 96, 6); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#e4bd72'; g.fillRect(-6.8, -26, 13.6, 5); g.restore(); }
const loop = n => { raf = 0; if (flip) { flip.t = clamp((n - flip.t0) / flip.ms); if (flip.t >= 1) { view = flip.to; const f = flip; flip = null; label(); f.end?.(); } } draw(n); if (flip || writing) raf = requestAnimationFrame(loop); }, run = () => { raf ||= requestAnimationFrame(loop); };
function label() { const p = pageOf(); $('#bk-n').textContent = one ? `صفحة ${p + 1} من ${pages()}` : `صفحة ${p + 1} و${p + 2} من ${Math.max(pages(), p + 2)}`; $('[data-pg="-1"]', sec).disabled = view <= 0; $('[data-pg="1"]', sec).disabled = view >= last(); $('#bk-list').innerHTML = [p, one ? -1 : p + 1].flatMap(n => n < 1 ? [] : Array.from({ length: PER }, (_, i) => sigAt((n - 1) * PER + i)).filter(Boolean)).map(s => `<li>${esc(s.n)}</li>`).join(''); }
function go(to, end) { // to = الصفحة (جوال) أو الفتحة (لابتوب)
  to = clamp(to, 0, last()); if (flip) return; if (to === view || !ready) { end?.(); return; } const p0 = pageOf(), v = view; view = to; const p1 = pageOf(); view = v; const s0 = p0 >> 1, s1 = p1 >> 1; if (calm.matches) { view = to; label(); draw(); return end?.(); }
  flip = { t: 0, t0: performance.now(), ms: s0 === s1 ? 520 : 1050, to, end, p0: pan(p0), p1: pan(p1), under: [s0 * 2, s0 * 2 + 1] };
  if (s1 > s0) Object.assign(flip, { a: leaf(s0 * 2 + 1, -1), b: leaf(s1 * 2, 1), dir: -1, under: [s0 * 2, s1 * 2 + 1] }); else if (s1 < s0) Object.assign(flip, { a: leaf(s0 * 2, 1), b: leaf(s1 * 2 + 1, -1), dir: 1, under: [s1 * 2, s0 * 2 + 1] }); run();
}
const write = (s, end) => { const n = count() - 1, page = Math.floor(n / PER) + 1; go(one ? page : page >> 1, () => { writing = { s, page, slot: n % PER, t0: performance.now() + 250, ms: calm.matches ? 1 : clamp(lenOf(s) * .75, 1100, 3600), end }; cache.delete(page); run(); }); };

/* ---------- لوحة التوقيع ---------- */
const PAD = { L: [], c: 'w', s: 'h', cur: null };
function pad() {
  const n = store.name || ''; dlg.innerHTML = `<button class="x" type="button" aria-label="إغلاق"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18M18 6 6 18"/></svg></button><form novalidate><h2 id="pad-t">وقّعي بالدفتر</h2>
    <div class="pd"><canvas aria-label="ارسمي توقيعك هون بإصبعك أو بالماوس"></canvas><p aria-hidden="true">اكتبي اسمك هون بإصبعك</p><div class="pd-b"><button type="button" data-undo>رجوع خطوة</button><button type="button" data-clear>امسحي الكل</button></div></div>
    <div class="pd-r"><fieldset><legend>لون الحبر</legend>${Object.entries(INK).map(([k, [t, h]]) => `<button type="button" data-ink="${k}" aria-pressed="${k === PAD.c}" aria-label="${t}" title="${t}"><i style="--c:${h}"></i></button>`).join('')}</fieldset><fieldset><legend>ختم جنبه</legend>${Object.entries(STAMP).map(([k, t]) => `<button type="button" data-st="${k}" aria-pressed="${k === PAD.s}" aria-label="${t}" title="${t}"><canvas width="72" height="72"></canvas></button>`).join('')}</fieldset></div>
    <label>اسمك زي ما بدك يظهر تحت التوقيع<input id="pd-n" maxlength="24" autocomplete="name" placeholder="مثال: لينا وآدم" value="${esc(n)}"></label><input id="pd-w" class="vh" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="err" role="alert"></p><button class="btn" type="submit">احفظي توقيعي بالدفتر</button><p class="hint">${live() ? 'بيظهر اسمك وتوقيعك لكل اللي بيفتحوا الدفتر، بعد ما نشوفه.' : 'هاي تجربة، والتوقيع بضل على جهازك بس.'} ارسمي اسمك بطريقة حلوة، مش توقيعك الرسمي.</p></form>`;
  const c = $('.pd canvas', dlg), x = c.getContext('2d'), err = $('.err', dlg); PAD.L = []; dlg.showModal(); dlg.scrollTop = 0; let k = 1, ptr = null, v = 0;
  const size = () => { const w = c.clientWidth, r = Math.min(3, devicePixelRatio || 1); c.width = w * r; c.height = Math.round(w * 2 / 3 * r); k = w / 1000; redraw(); };
  const redraw = () => { x.setTransform(c.width / 1000, 0, 0, c.width / 1000, 0, 0); x.clearRect(0, 0, 1000, 667); ink(x, PAD.L, INK[PAD.c][1]); $('.pd', dlg).classList.toggle('on', PAD.L.length > 0); $$('[data-undo],[data-clear]', dlg).forEach(b => { b.disabled = !PAD.L.length; }); };
  const add = e => { const r = c.getBoundingClientRect(), X = (e.clientX - r.left) / k, Y = (e.clientY - r.top) / k, l = PAD.cur, p = l[l.length - 1]; if (p) { const d = Math.hypot(X - p[0], Y - p[1]); if (d < 4) return; const dt = Math.max(4, e.timeStamp - p.t); v += (clamp(d / dt / 2.6) - v) * .35; } const w = 19 - 11 * v, o = [clamp(X, 0, 1000), clamp(Y, 0, 667), p ? p[2] + (w - p[2]) * .45 : 14]; o.t = e.timeStamp; l.push(o); };
  c.addEventListener('pointerdown', e => { if (ptr !== null || e.button) return; e.preventDefault(); ptr = e.pointerId; try { c.setPointerCapture(ptr); } catch { } v = 0; PAD.cur = []; PAD.L.push(PAD.cur); add(e); redraw(); err.textContent = ''; document.activeElement?.blur?.(); });
  c.addEventListener('pointermove', e => { if (e.pointerId !== ptr) return; const E = e.getCoalescedEvents?.() || []; (E.length ? E : [e]).forEach(add); redraw(); });
  const up = e => { if (e.pointerId !== ptr) return; ptr = null; PAD.cur = null; redraw(); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  $$('[data-st] canvas', dlg).forEach(s => { const y = s.getContext('2d'); y.translate(36, 36); stamp(y, s.parentNode.dataset.st, 58); });
  dlg.onclick = e => {
    if (e.target === dlg || e.target.closest('.x')) return dlg.close(); const b = e.target.closest('button'); if (!b) return; if ('undo' in b.dataset) PAD.L.pop(); else if ('clear' in b.dataset) PAD.L = []; else if (b.dataset.ink) PAD.c = b.dataset.ink; else if (b.dataset.st) PAD.s = PAD.s === b.dataset.st ? '' : b.dataset.st; else return;
    $$('[data-ink]', dlg).forEach(i => i.setAttribute('aria-pressed', i.dataset.ink === PAD.c)); $$('[data-st]', dlg).forEach(i => i.setAttribute('aria-pressed', i.dataset.st === PAD.s)); redraw();
  };
  $('#pd-n', dlg).oninput = () => { err.textContent = ''; };
  $('form', dlg).onsubmit = e => {
    e.preventDefault(); const name = $('#pd-n', dlg).value.replace(/<[^>]*>|[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim(), L = PAD.L.filter(l => l.length), ink_ = L.reduce((n, l) => n + l.length, 0);
    if (ink_ < 8) { err.textContent = 'ارسمي توقيعك بالمربع أول.'; c.scrollIntoView({ block: 'center' }); return; } if (name.length < 2) { err.textContent = 'اكتبي اسمك تحت التوقيع.'; $('#pd-n', dlg).focus(); return; }
    const today = new Date(), s = { i: uid().replace(/-/g, '').slice(0, 16), n: name, t: [today.getFullYear(), today.getMonth() + 1, today.getDate()].map(n => String(n).padStart(2, '0')).join('-'), c: PAD.c, s: PAD.s, d: pack(center(thin(L))), sent: false, ...(live() ? {} : { trial: 1 }) }; if ($('#pd-w', dlg).value) return dlg.close();
    store.name = name; store.set('sname', name); book.mine.push(s); keep(); cache.clear(); dlg.close(); post(s); look();
    setTimeout(() => write(s, () => after(s)), calm.matches ? 0 : 650);
  };
  new ResizeObserver(() => c.isConnected && c.clientWidth && size()).observe(c); size();
}
function center(L) { // التوقيع بيتوسّط الخانة وبيكبر إذا كان صغير، حتى يبين زي غيره
  const X = L.flat().map(p => p[0]), Y = L.flat().map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), z = Math.min(920 / Math.max(60, x1 - x0), 560 / Math.max(60, y1 - y0), 1.9); return L.map(l => l.map(p => [500 + (p[0] - (x0 + x1) / 2) * z, 333 + (p[1] - (y0 + y1) / 2) * z, p[2] * Math.min(1.5, Math.max(.8, z)) * 1.12]));
}
function look() { // بننزل لمكان التوقيع الجديد بالزبط، مش لأول القسم
  const n = count() - 1, page = Math.floor(n / PER) + 1, [, y] = at(0, cell(n % PER, page % 2 ? -1 : 1).y); scrollTo({ top: cv.getBoundingClientRect().top + scrollY + y - innerHeight * .52, behavior: calm.matches ? 'auto' : 'smooth' });
}
const old = () => PX.kit.ver() > 0 && PX.kit.ver() < 3, live = () => !!cfg.endpoint && !old(); // ما بنستنى رد الشيت حتى نبيّن الدفتر
function pic(s, w, h, full) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.scale(w / 1000, w / 1000); ink(x, strokes(s), INK[s.c][1]); if (s.s) { x.translate(80, 600); stamp(x, s.s, 110); } return c; }
async function post(s) {
  if (!live() || s.sent || s.trial) return; const r = await PX.kit.post(JSON.stringify({ type: 'sign', uid: s.i, name: s.n, ink: s.c, stamp: s.s, d: s.d, png: pic(s, 330, 220).toDataURL('image/png'), website: '' })); if (r?.ok) { s.sent = true; keep(); }
}
function after(s) {
  const z = cv.getBoundingClientRect(), n = count() - 1, page = Math.floor(n / PER) + 1, c = cell(n % PER, page % 2 ? -1 : 1), [x, y] = at(c.x, c.y); PX.fly?.love(z.left + x - pan(pageOf()) * U, z.top + y, 'heart'); label();
  const b = $('#sg-done'); b.hidden = false; b.innerHTML = `<p><b>توقيعك صار بالدفتر يا ${esc(s.n)}</b>${live() ? '<span>عندك ظاهر من هلأ، ولباقي الناس بعد ما نشوفه.</span>' : '<span>هاي تجربة، والتوقيع على جهازك بس.</span>'}</p><button class="btn" type="button">احفظي صورة للذكرى</button>`; $('.btn', b).onclick = () => gift(s); $('#sg-open').textContent = 'توقيع ثاني'; $('#sg-open').classList.add('ghost');
}
async function gift(s) { // صورة للستوري: صفحة الدفتر والتوقيع والاسم
  const c = document.createElement('canvas'), x = c.getContext('2d'), w = c.width = 1080, h = c.height = 1350, z = img.base.width / BW; const G = x.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#fbd3e2'); G.addColorStop(1, '#fdeef4'); x.fillStyle = G; x.fillRect(0, 0, w, h);
  x.save(); x.translate(w / 2, 690); x.rotate(-.022); x.shadowColor = 'rgba(122,18,66,.32)'; x.shadowBlur = 46; x.shadowOffsetY = 22; x.fillStyle = '#fffaf6'; x.fillRect(-430, -500, 860, 1000); x.shadowColor = 'transparent'; x.drawImage(img.base, (BX - PW + .15) * z, (BT - 3.0) * z, 4.0 * z, 4.65 * z, -430, -500, 860, 1000); x.strokeStyle = '#f0b7cf'; x.lineWidth = 3; x.strokeRect(-402, -472, 804, 944); x.textAlign = 'center'; x.direction = 'rtl';
  x.save(); x.translate(-350, -300); x.scale(.70, .70); ink(x, strokes(s), INK[s.c][1]); x.restore(); const T = (t, y, z_, col, f = '"Aref Ruqaa",serif') => { x.font = `${z_}px ${f}`; x.fillStyle = col; x.fillText(t, 0, y, 740); };
  T(s.n, 262, 82, '#4a1f30'); T(day(s.t), 322, 36, '#9a6a7d', 'Zain,sans-serif'); T('توقيعي بدفتر ذكرى متجر نقاء', 408, 38, '#a3154f', 'Zain,sans-serif'); x.translate(-315, 215); stamp(x, s.s, 118, -.12); x.restore();
  if (!img.knot) await pull('knot', 'img/bow/0.webp'); if (img.knot) x.drawImage(img.knot, w / 2 - 200, 40, 400, 400 * img.knot.height / img.knot.width); if (img.logo) { x.save(); x.beginPath(); x.arc(w / 2, 1262, 50, 0, TAU); x.clip(); x.drawImage(img.logo, w / 2 - 50, 1212, 100, 100); x.restore(); } x.direction = 'ltr'; x.textAlign = 'left'; x.font = '34px Zain,sans-serif'; x.fillStyle = '#7a4a5d'; x.fillText('purity.store2021', w / 2 + 70, 1273);
  const f = new File([await new Promise(ok => c.toBlob(ok, 'image/jpeg', .93))], 'توقيعي عند نقاء.jpg', { type: 'image/jpeg' }); sec.shot = f;
  if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); toast('انحفظت الصورة عندك');
}

/* ---------- التشغيل ---------- */
// صورة ما نزلت (النت قطع أو علّق): بنحاول مرة ثانية لحالنا، وما بنترك مكان الدفتر فاضي
const pull = (n, s, tries = 1) => new Promise(ok => { let k = 0; const go = () => { const i = new Image(); let over = false; const end = good => { if (over) return; over = true; clearTimeout(T); if (good) { img[n] = i; ok(true); } else if (++k < tries) setTimeout(go, Math.min(12000, 500 * 2 ** k)); else ok(false); }, T = setTimeout(end, 15000, false); i.onload = () => end(true); i.onerror = () => end(false); i.src = s; }; go(); });
async function wake() { // الدفتر بيبين أول ما تنزل صورته، والفيونكة والشعار والخط بينضافوا أول ما يوصلوا
  if (near) return; near = true; const more = () => { if (ready) { cache.clear(); draw(); } };
  pull('bow', 'img/book/bow.webp', 8).then(more); pull('logo', 'img/logo.webp', 5).then(more); for (const f of ['40px "Aref Ruqaa"', '40px Zain']) document.fonts?.load(f, 'دفتر 12').then(more, () => {});
  if (!await pull('base', 'img/book/base.webp', 8)) { near = false; return; }
  ready = true; fit(); view = home(); label(); draw(); sec.classList.add('on'); load(); book.mine.filter(m => !m.sent).forEach(post);
}
addEventListener('online', () => { if (sec.eye && !ready && sec.getBoundingClientRect().top < innerHeight + 900) wake(); });
const show = () => { const on = !old() || location.hash === '#sign'; if (sec.hidden === on) { sec.hidden = !on; } if (on && !sec.eye) { sec.eye = new IntersectionObserver(E => E.some(e => e.isIntersecting) && wake(), { rootMargin: '1200px' }); sec.eye.observe(sec); if (location.hash === '#sign') setTimeout(() => sec.scrollIntoView(), 60); } if (live() && book.mine.some(m => m.trial)) { book.mine = book.mine.filter(m => !m.trial); keep(); cache.clear(); if (ready) { view = home(); label(); draw(); } } /* توقيعات التجربة ما بتنبعت */ if (ready) load(); $$('[data-signs]').forEach(e => { e.hidden = !on; }); };
new ResizeObserver(() => { if (!ready) return; const o = one, p = pageOf(); fit(); if (o !== one) view = clamp(one ? p : p >> 1, 0, last()); label(); draw(); }).observe(cv.parentNode);
sec.addEventListener('click', e => { const b = e.target.closest('[data-pg]'); if (b) return go(view + +b.dataset.pg); if (e.target.closest('#sg-open')) return pad(); });
{ let d = null; cv.addEventListener('pointerdown', e => { d = { x: e.clientX, y: e.clientY }; }); cv.addEventListener('pointerup', e => { if (!d) return; const x = e.clientX - d.x, y = e.clientY - d.y; d = null; if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.3) return go(view + (x > 0 ? 1 : -1)); if (Math.hypot(x, y) > 10 || flip || writing) return;
  const r = cv.getBoundingClientRect(), X = (e.clientX - r.left) / U + pan(pageOf()) - BX, Y = BT - (e.clientY - r.top) / U, n = count(), p = Math.floor(n / PER) + 1, c = cell(n % PER, p % 2 ? -1 : 1), here = one ? pageOf() === p : pageOf() >> 1 === p >> 1; if (here && Math.abs(X - c.x) < 1 && Math.abs(Y - c.y) < .85) return pad(); if (!one) go(view + (X < 0 ? 1 : -1)); }); cv.addEventListener('pointercancel', () => { d = null; }); }
addEventListener('px:prices', show); addEventListener('hashchange', () => { if (location.hash === '#sign') show(); });
addEventListener('px:sent', () => setTimeout(() => { const k = $('#cart .kin'); if (!live() || !k || $('[data-tosign]', k)) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost'; b.dataset.tosign = 1; b.textContent = 'اتركيلنا توقيعك بدفتر الذكرى'; b.onclick = () => { $('#cart').close(); sec.scrollIntoView(); setTimeout(pad, 500); }; k.append(b); }, 60));
Promise.all([store.get('signs'), store.get('sname')]).then(([m, n]) => { book.mine = (m || []).filter(s => s?.d && s.n && s.t); store.name = n || ''; if (ready) { cache.clear(); view = home(); label(); draw(); } show(); });
PX.sign = { pad, go, get view() { return view; }, get busy() { return !!(flip || writing); }, book, write, gift, pack, open: open_ };
}
