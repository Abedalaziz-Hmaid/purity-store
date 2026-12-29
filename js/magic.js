// الهدية والفراشات واللمسات الجانبية. بدون مكتبات، وبتوقف لما تطلع من الشاشة.
{
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, root = document.documentElement;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
const css = n => getComputedStyle(root).getPropertyValue(n).trim();
const mem = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* الحفظ مش متاح */ } } };
const PX = window.PX;

/* ---------- اهتزاز خفيف ---------- */
const buzz = n => { try { navigator.vibrate?.(n); } catch { /* مش مدعوم */ } };

/* ---------- ورد متناثر ---------- */
const fx = $('#fx'), fc = fx.getContext('2d'); let petals = [], fxOn = false;
function burst(n, x, y, pow = 1) {
  if (calm) return;
  const k = Math.min(devicePixelRatio || 1, 1.500); fx.width = innerWidth * k; fx.height = innerHeight * k; fc.setTransform(k, 0, 0, k, 0, 0);
  const cols = [css('--r1'), css('--r2'), css('--blush'), '#ffffff'];
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(3, 15) * pow; petals.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5 * pow, s: rnd(7, 15), r: rnd(0, TAU), vr: rnd(-.12, .12), p: rnd(0, TAU), c: cols[i % 4], l: rnd(120, 230) }); }
  if (!fxOn) { fxOn = true; requestAnimationFrame(fall); }
}
function fall() {
  fc.clearRect(0, 0, innerWidth, innerHeight);
  petals = petals.filter(p => p.l-- > 0 && p.y < innerHeight + 30);
  for (const p of petals) {
    p.vx *= .965; p.vy = p.vy * .965 + .13; p.p += .06; p.x += p.vx + Math.sin(p.p) * 1.200; p.y += p.vy; p.r += p.vr;
    fc.save(); fc.translate(p.x, p.y); fc.rotate(p.r); fc.scale(1, .45 + .55 * Math.abs(Math.sin(p.p))); fc.globalAlpha = Math.min(1, p.l / 40); fc.fillStyle = p.c;
    fc.beginPath(); fc.moveTo(0, p.s); fc.bezierCurveTo(-p.s, p.s * .3, -p.s * .8, -p.s, 0, -p.s * .7); fc.bezierCurveTo(p.s * .8, -p.s, p.s, p.s * .3, 0, p.s); fc.fill(); fc.restore();
  }
  if (petals.length) requestAnimationFrame(fall); else { fxOn = false; fc.clearRect(0, 0, innerWidth, innerHeight); }
}

/* ---------- الهدية: اسحب الفيونكة ---------- */
// الفيونكة ستان مصوّرة لقطة لقطة وهي بتنفك (img/bow)؛ السحبة بتختار اللقطة. AT = مكان كل لقطة من 0 (مربوطة) لـ 1 (مفكوكة)
const gift = $('#gift'), bow = $('#bow'), bc = bow.getContext('2d'), AT = [0, 1, 2, 3, 4, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 12, 13, 14].map(v => v / 14);
let pull = 0, want = 0, gx = 0, gy = null, tugT = 0, opened = true, hintT = 0, snaps = [], shown = -1, ext = 'avif';
function load() {
  const S = snaps = AT.map(() => null);
  const get = i => { const im = new Image(); im.src = `img/bow/${i}.${ext}`; return im.decode().then(() => { S[i] = im; if (snaps === S) drawBow(pull); }); }, some = a => Promise.all(a.map(i => get(i).catch(() => { /* بتضل أقرب لقطة نزلت */ })));
  // الأولى قبل الكل، وبعدين لقطات متباعدة حتى تشتغل الحركة ع النت الضعيف قبل ما يكملوا. جوال قديم ما بيفتح avif؟ webp
  get(0).catch(() => { ext = 'webp'; return some([0]); }).then(() => some([20, 9, 15, 4, 12, 6])).then(() => some([2, 7, 10, 13, 17, 1, 3, 5, 8, 11, 14, 16, 18, 19]));
}
function drawBow(t) {
  let k = -1; for (let i = 0; i < AT.length; i++) if (snaps[i] && (k < 0 || Math.abs(AT[i] - t) < Math.abs(AT[k] - t))) k = i;
  if (k < 0 || k === shown) return; shown = k; bow.classList.add('on'); bc.globalCompositeOperation = 'copy'; bc.drawImage(snaps[k], 0, 0, bow.width, bow.height);
}
function follow() { if (gy === null) return; pull += (want - pull) * .36; drawBow(pull); requestAnimationFrame(follow); } // القماش بيلحق الإصبع بنعومة
function spring(to, done) { const s = pull, t0 = performance.now(), D = to ? 260 + 460 * (1 - s) : 420; const f = n => { const k = clamp((n - t0) / D, 0, 1); pull = s + (to - s) * (to ? k * k * (1.8 - .8 * k) : 1 - Math.pow(1 - k, 3)); drawBow(pull); k < 1 ? requestAnimationFrame(f) : done?.(); }; requestAnimationFrame(f); }
// تلميح: الفيونكة بتنشد شوي لتحت ومعها سهم، وبترجع. بيوقف أول ما الزائر يمسكها
const tug = $('#g-tug');
function nudge() {
  clearTimeout(tugT); if (opened || gy !== null || calm) return; if (![1, 2, 3, 4].every(i => snaps[i])) { tugT = setTimeout(nudge, 400); return; }
  const t0 = performance.now(), f = n => {
    if (opened || gy !== null) { tug.style.opacity = 0; return; } const k = clamp((n - t0) / 1500, 0, 1), a = clamp(k / .6, 0, 1), b = clamp((k - .66) / .34, 0, 1), e = a * a * (3 - 2 * a) * (1 - b * b * (3 - 2 * b));
    drawBow(pull = .3 * e); tug.style.transform = `translateY(${e * 40}px)`; tug.style.opacity = Math.min(1, k * 9, (1 - k) * 4); k < 1 ? requestAnimationFrame(f) : tugT = setTimeout(nudge, 1500);
  }; requestAnimationFrame(f);
}
// القماش والورقة المتحركين (silk.js). إذا الجهاز ما بيدعمهم بتضل الفتحة البسيطة من الستايل
let silk = null, turn = 0;
function dress() {
  const my = ++turn; if (calm || !window.Silk) return;
  Silk.make({ back: $('#wrap'), front: $('#silk'), blush: css('--blush'), img: 'img/bow/', lost() { if (my !== turn) return; const mid = silk?.on; undress(); if (mid) shut(true); } }).then(s => { if (my !== turn || opened) return s.stop(); silk = s; gift.classList.add('gl'); }).catch(() => { /* بدون WebGL */ });
}
function undress() { turn++; silk?.stop(); silk = null; for (const id of ['#wrap', '#silk']) { const c = $(id), n = c.cloneNode(); c.replaceWith(n); } gift.classList.remove('gl'); }
function untie() {
  if (opened) return; opened = true; gy = null; clearTimeout(hintT); clearTimeout(tugT); tug.style.opacity = 0; buzz(20);
  const pop = () => { const s = innerWidth < 720; burst(s ? 46 : 90, innerWidth / 2, innerHeight * .45, s ? .9 : 1.5); buzz([15, 40, 15]); };
  spring(1, () => {
    if (silk) { gift.classList.add('loose'); setTimeout(pop, 780); silk.run(() => shut(true)); return; }
    gift.classList.add('untied'); setTimeout(() => { gift.classList.add('open'); pop(); }, calm ? 0 : 520); setTimeout(() => shut(true), calm ? 200 : 1900);
  });
}
let goTo = /^#(?!gift|pay-)[\w-]+$/.test(location.hash) ? $(location.hash) : null; // رابط لقسم معيّن: بعد الفتح بنروح عليه
function shut(done) { opened = true; clearTimeout(hintT); clearTimeout(tugT); tug.style.opacity = 0; gift.hidden = true; snaps = []; undress(); root.classList.remove('lock'); try { localStorage.setItem('px-gift', Date.now()); sessionStorage.setItem('px-gift', '1'); } catch { /* تصفح خاص */ } if (goTo) { goTo.scrollIntoView({ behavior: 'instant' }); goTo = null; } setTimeout(() => PX.fly?.wake(done === true), 500); }
function wrap() { gift.classList.remove('untied', 'open', 'loose'); gift.hidden = false; root.classList.add('lock'); scrollTo(0, 0); opened = false; pull = want = 0; shown = -1; bow.classList.remove('on'); bc.clearRect(0, 0, bow.width, bow.height); load(); dress(); hintT = setTimeout(untie, 14000); tugT = setTimeout(nudge, 900); $('#g-open').focus({ preventScroll: true }); }
gift.addEventListener('pointerdown', e => { if (opened || e.button || e.target.closest('#g-skip')) return; gx = e.clientX; gy = e.clientY; clearTimeout(tugT); want = pull; gift.setPointerCapture(e.pointerId); requestAnimationFrame(follow); });
gift.addEventListener('pointermove', e => { if (gy === null) return; want = clamp(Math.hypot(e.clientX - gx, e.clientY - gy) / 170, 0, 1); if (want > .72) untie(); }); // لأي جهة سحب بتزبط
const drop = e => { if (gy === null) return; const tap = e.type === 'pointerup' && Math.hypot(e.clientX - gx, e.clientY - gy) < 6; gy = null; tap ? untie() : spring(0, () => { clearTimeout(tugT); tugT = setTimeout(nudge, 900); }); };
gift.addEventListener('pointerup', drop); gift.addEventListener('pointercancel', drop);
$('#g-open').onclick = untie; $('#g-skip').onclick = shut; $('#again').onclick = wrap; addEventListener('hashchange', () => { if (location.hash === '#gift' && gift.hidden) wrap(); }); // رابط الموقع#gift بيفتح الهدية كل مرة
addEventListener('keydown', e => { if (e.key === 'Escape' && !gift.hidden) shut(); });
if (!gift.hidden) wrap(); // الافتتاحية بتطلع كل زيارة جديدة. بنفس التاب ما بتنعاد إلا بعد نص ساعة

/* ---------- علبة التوزيعات: كل كم ثانية وحدة بتنط على الخانة الكبيرة ---------- */
{
  // أماكن الخانات من صورة العلبة نفسها (يسار، فوق، عرض، ارتفاع بالمية)، والأولى هي الكبيرة
  const WIDE = [[31.95, 10.79, 36.11, 47.1], [13.62, 10.79, 17.79, 23.2], [13.62, 34.69, 17.79, 23.2], [13.62, 58.58, 17.79, 23.2], [31.95, 58.58, 17.79, 23.2], [50.27, 58.58, 17.79, 23.2], [68.59, 58.58, 17.79, 23.2], [68.59, 34.69, 17.79, 23.2], [68.59, 10.79, 17.79, 23.2]];
  const SLIM = [[17.34, 12.03, 43.33, 45.61], [61.31, 12.03, 21.35, 22.47], [61.31, 35.17, 21.35, 22.47], [17.34, 58.31, 21.35, 22.47], [39.33, 58.31, 21.35, 22.47], [61.31, 58.31, 21.35, 22.47]];
  const box = $('#box'), host = $('.bx-in', box), cap = $('.bx-cap', box), small = matchMedia('(max-width:720px)'); let rest = 0, seen = false;
  const its = CATALOG.box.filter(([, id]) => PX.item(id)).map(([im, id, a, b, part], i) => { const el = document.createElement('button'); el.type = 'button'; el.className = 'bi'; el.innerHTML = `<img src="${PX.url('box/' + im)}" alt="" draggable="false">`; host.append(el); return { id, a, b, part, el, at: i }; });
  const slots = () => small.matches ? SLIM : WIDE, first = () => its.find(x => x.at === 0);
  const pose = (x, up = 0) => { const S = slots(), [X, Y, W, H] = S[0], [x1, y1, w, h] = S[x.at] || S[0]; return [(x1 + w / 2 - X - W / 2) / W * 100, (y1 + h / 2 - Y - H / 2) / H * 100, w / W * (1 + up), x.at ? x.a : x.b]; };
  const tf = ([x, y, k, r]) => `translate(${x.toFixed(2)}%,${y.toFixed(2)}%) scale(${k.toFixed(4)}) rotate(${r}deg)`;
  const label = () => { const f = first(), p = PX.item(f.id); $('b', cap).textContent = f.part || p.n; $('.price', cap).innerHTML = f.part ? `ضمن ${p.n}، ${p.price}` : p.price; its.forEach(x => { const n = x.part || PX.item(x.id).n; x.el.setAttribute('aria-label', x === f ? `${n}، افتحي صفحتها` : n); x.el.classList.toggle('on', x === f); }); };
  const lay = () => { const S = slots(), [x, y, w, h] = S[0]; its.forEach(i => { i.el.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%;transform:${tf(pose(i))}`; i.el.hidden = i.at >= S.length; }); label(); };
  function hop(x) {
    const f = first(); if (x === f) return; const mv = [x, f], from = mv.map(i => pose(i)); [x.at, f.at] = [0, x.at];
    mv.forEach((i, k) => { const to = pose(i), a = from[k], mid = [(a[0] + to[0]) / 2, (a[1] + to[1]) / 2 - 7, Math.max(a[2], to[2]) * (k ? .82 : .92), (a[3] + to[3]) / 2 + (k ? 5 : -6)]; i.el.style.transform = tf(to); i.el.style.zIndex = k ? 2 : 3; if (!calm) i.el.animate([{ transform: tf(a) }, { transform: tf(mid), offset: .5 }, { transform: tf(to) }], { duration: 950, easing: 'cubic-bezier(.45,.05,.25,1)' }).onfinish = () => { i.el.style.zIndex = ''; }; });
    label(); if (!calm) cap.animate([{ opacity: .1 }, { opacity: 1 }], { duration: 600, easing: 'ease-out' });
  }
  its.forEach(i => { i.el.onclick = () => { rest = performance.now() + 14000; if (i.at) { hop(i); buzz(10); } else PX.open(i.id); }; });
  $('.btn', cap).onclick = () => PX.open(first().id); small.addEventListener('change', () => { its.forEach((x, i) => { x.at = i; }); lay(); }); addEventListener('px:prices', label); lay();
  new IntersectionObserver(([e]) => { seen = e.intersectionRatio > .4; }, { threshold: [0, .4, .8] }).observe(box); let n = 0;
  if (!calm) setInterval(() => { if (!seen || document.hidden || !gift.hidden || performance.now() < rest || box.matches(':hover,:focus-within') || $('dialog[open]')) return; const L = slots().length; n = n % (L - 1) + 1; hop(its.find(x => x.at === n)); }, 3800);
}

/* ---------- صينية التوزيعات ---------- */
const tray = $('#tray'); let trayN = 0;
function drawTray() {
  const t = PX.tray(); tray.hidden = !t.imgs.length; document.body.classList.toggle('has-tray', !!t.imgs.length); if (!t.imgs.length) { trayN = 0; return; }
  const L = t.imgs.slice(-5); $('.t-items', tray).innerHTML = L.map((i, k) => `<img src="${PX.url(i)}" alt="" class="${k === L.length - 1 && t.imgs.length > trayN ? 'pop' : ''}">`).join(''); $('.t-txt', tray).textContent = `${t.count} قطعة${t.goods ? `، ${t.goods} شيكل` : ''}`; tray.setAttribute('aria-label', `صينيتك فيها ${t.count} قطعة، افتحي السلة`); trayN = t.imgs.length;
}
/* الإشعار بيطلع على الصينية نفسها، فما بيغطي على الصفحة */
const note = PX.flash; PX.flash = t => { if (tray.hidden) return note(t); const e = $('.t-txt', tray); e.textContent = t; tray.classList.add('say'); clearTimeout(note.t); note.t = setTimeout(() => { tray.classList.remove('say'); drawTray(); }, 1900); };
tray.onclick = () => PX.cart(); addEventListener('px:cart', drawTray); drawTray();
addEventListener('px:add', e => {
  const { img, from } = e.detail; buzz(15); if (calm || !from.width) return;
  setTimeout(() => { const to = tray.getBoundingClientRect(), i = new Image(), s = Math.min(from.width, 220), x0 = from.left + from.width / 2 - s / 2, y0 = clamp(from.top + from.height / 2 - s / 2, 10, innerHeight - s), dx = to.left + to.width * .7 - x0 - s / 2, dy = to.top - y0 - s / 2; i.src = PX.url(img); i.className = 'fly'; i.alt = ''; i.style.cssText = `left:${x0}px;top:${y0}px;width:${s}px;height:${s}px`; document.body.append(i);
    i.animate([{ transform: 'none', borderRadius: '16px' }, { transform: `translate(${dx * .4}px,${Math.min(-60, dy * .1)}px) scale(.7) rotate(-9deg)`, borderRadius: '50%', offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(.18) rotate(12deg)`, borderRadius: '50%', opacity: .7 }], { duration: 720, easing: 'cubic-bezier(.4,0,.5,1)' }).onfinish = () => { i.remove(); burst(14, to.left + to.width * .7, to.top, .45); }; }, 30);
});
const fxHome = () => { if (fx.parentNode !== document.body) document.body.append(fx); };
addEventListener('px:sent', () => { $('#cart').append(fx); burst(90, innerWidth / 2, innerHeight * .35, 1.300); setTimeout(fxHome, 4500); }); $('#cart').addEventListener('close', fxHome);

/* ---------- القلب بينفث ورد صغير ---------- */
addEventListener('px:fav', e => { buzz(12); burst(9, e.detail.left + e.detail.width / 2, e.detail.top + e.detail.height / 2, .35); });

/* ---------- أغصان الورد: الفراشات بتحب تقعد عليها ---------- */
function bloom(host, cls, seed) {
  if (!host) return; const d = document.createElement('div'); d.className = 'bloom ' + cls; d.setAttribute('aria-hidden', 'true'); const id = 'bl' + seed;
  const petal = r => `M0 0C${-r * .72} ${-r * .3} ${-r * .62} ${-r * 1.050} ${-r * .12} ${-r}Q0 ${-r * .86} ${r * .12} ${-r}C${r * .62} ${-r * 1.050} ${r * .72} ${-r * .3} 0 0Z`;
  const flower = (x, y, r, rot, g) => `<g class="fl" transform="translate(${x} ${y}) rotate(${rot})"><g class="fi">${[0, 72, 144, 216, 288].map(a => `<path d="${petal(r)}" transform="rotate(${a}) scale(${r / r})" fill="url(#${id}${g})" style="stroke:var(--r2)" stroke-opacity=".35" stroke-width=".8"/>`).join('')}${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 0V${-r * .36}" transform="rotate(${a + 10})" stroke="#d9a441" stroke-width="1"/><circle r="1.700" cy="${-r * .38}" transform="rotate(${a + 10})" fill="#f2c45c"/>`).join('')}<circle r="${r * .13}" fill="#c98a2c"/></g></g>`;
  const leaf = (x, y, a, k) => `<path d="M0 0C10-12 28-13 40 0 28 11 10 11 0 0Z" transform="translate(${x} ${y}) rotate(${a}) scale(${k})" fill="#a9bd8c"/><path d="M3 0H36" transform="translate(${x} ${y}) rotate(${a}) scale(${k})" stroke="#7f9862" stroke-width="1.200"/>`;
  const bud = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0C-8-5-7-17 0-21 7-17 8-5 0 0Z" style="fill:var(--r2)"/><path d="M0 1C-6 0-7-7-5-10-2-7-1-4 0 1 1-4 2-7 5-10 7-7 6 0 0 1Z" fill="#8ba36d"/></g>`;
  d.innerHTML = `<svg viewBox="0 0 220 240"><defs>${[['a', '#fff', 'var(--r1)'], ['b', 'var(--blush)', 'var(--r2)'], ['c', '#fff', '#fbd3e2']].map(([k, a, b]) => `<radialGradient id="${id}${k}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="34"><stop offset=".1" style="stop-color:${b}"/><stop offset=".45" style="stop-color:${a}"/><stop offset="1" style="stop-color:${b}"/></radialGradient>`).join('')}</defs>
    <g fill="none" stroke="#8b6a4f" stroke-linecap="round"><path d="M-6 246C30 200 52 160 66 96" stroke-width="4.500"/><path d="M34 190C76 178 112 158 140 122" stroke-width="3"/><path d="M60 126C78 104 92 78 96 44" stroke-width="2.500"/><path d="M96 172C126 176 150 172 172 160" stroke-width="2.200"/></g>
    ${leaf(46, 170, -150, .8)}${leaf(84, 170, 40, .75)}${leaf(120, 146, -70, .7)}${leaf(80, 92, 10, .62)}${bud(98, 42, 14)}${bud(178, 158, 62)}${flower(66, 84, 34, 8, 'a')}${flower(146, 114, 30, -14, 'b')}${flower(38, 192, 25, 30, 'c')}</svg>`;
  host.append(d);
}
bloom($('.packs'), 'b-packs', 2);

/* ---------- بتلات بتنزل بهدوء بالبداية ---------- */
if (!calm) { const w = document.createElement('div'); w.className = 'drift'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = Array.from({ length: innerWidth < 720 ? 6 : 11 }, () => `<i style="left:${rnd(0, 100).toFixed(1)}%;--s:${rnd(9, 18).toFixed(1)}px;--d:${rnd(11, 21).toFixed(1)}s;--w:${rnd(-22, 0).toFixed(1)}s;--x:${rnd(-120, 120).toFixed(0)}px"></i>`).join(''); $('.hero').prepend(w); }

}
