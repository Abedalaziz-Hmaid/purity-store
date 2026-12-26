{
'use strict';
const cfg = window.PURITY, cat = window.CATALOG;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* «كرت بس»: الزبونة بتطلب الكرت مطبوع وفاضي، والشوكولاتة عليها. سعره وتوفره من سطر N214 بالشيت، والمنتجات اللي بيزبط معها مكتوب بنوعها «كرت بس» */
const B = cat.blank, canBare = p => !!(B.on && p.bare && p.on !== false), kindNow = () => state.kind === 'bare' && !goods.some(canBare) ? 'all' : state.kind;
const KIND = { names: 'بأسمائكم', ready: 'جاهزة للبيع', pack: 'باكج' }, url = n => /^blob:/.test(n) ? n : `img/${n}.webp`;
/* رسومات الأزرار: مقاسها ثابت وبنص الزر بالزبط، مش حروف بتتبع الخط */
const ICO = Object.fromEntries(Object.entries({ x: 'M6 6 18 18M18 6 6 18', p: 'M12 5V19M5 12H19', m: 'M5 12H19', t: 'M4.500 7H19.500M9.500 7V4.500H14.500V7M6.500 7 7.500 19.500H16.500L17.500 7M10.300 11V15.500M13.700 11V15.500' }).map(([k, d]) => [k, `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`]));
const all = [...cat.products, ...cat.packs], byId = id => all.find(p => p.id === id);
const nis = n => `<b>${n}</b> شيكل`;
const say = (n, d) => dispatchEvent(new CustomEvent('px:' + n, { detail: d }));
const state = { occ: 'all', kind: 'all', q: '', sort: '', fav: [], shown: 16, cart: [], tint: { lay: cat.tints[0][0], ram: cat.tints[0][0] }, size: { lay: 'lay-full', ram: 'ram-full' }, buyer: {}, event: {}, settings: {}, order: null, pays: false };

/* ---------- حفظ السلة والبيانات على جهاز الزبونة ---------- */
const store = {
  db: null,
  open() { return this.db ||= new Promise((ok, no) => { try { const r = indexedDB.open('purity', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = no; } catch (e) { no(e); } }); },
  async get(k) { try { const d = await this.open(); return await new Promise((ok, no) => { const r = d.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => ok(r.result); r.onerror = no; }); } catch { return undefined; } },
  async set(k, v) { try { const d = await this.open(); d.transaction('kv', 'readwrite').objectStore('kv').put(v, k); } catch { /* المتصفح ما بيسمح بالحفظ */ } }
};
const saveCart = () => { store.set('basket', state.cart); badge(); };
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); };
const dayPlus = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/* 2027-01-04 = الاثنين 4 يناير 2027 */
const longDate = v => { if (!v) return ''; const [y, m, d] = v.split('-').map(Number); return `${['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][new Date(y, m - 1, d).getDay()]} ${d} ${['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][m - 1]} ${y}`; };
const SEND = () => !cfg.endpoint ? 'جهّزي رسالة الطلب' : state.pays ? 'أكّدي الطلب' : 'أكّدي الطلب على واتساب';
const noOf = p => p.no ? ` <small class="pno" dir="ltr">${esc(p.no)}</small>` : '';
const showDate = v => v ? v.split('-').map(Number).reverse().join('.') : '';

/* ---------- باكجات رمضان: اختيار لون بس ---------- */
const famOf = id => id.split('-')[0], tintOf = k => cat.tints.find(t => t[0] === k) || cat.tints[0];
const imgOf = (p, k) => p.tint ? `pk/${p.id}-${k || state.tint[famOf(p.id)]}` : p.img;
const swatches = fam => cat.tints.map(([k, n, h]) => `<button type="button" data-tint="${fam}:${k}" aria-pressed="${state.tint[fam] === k}" title="${n}" aria-label="${n}"><i style="--c:${h}"></i></button>`).join('');
const live = { lay: window.SHOW.lay(state.tint.lay), ram: window.SHOW.ram(state.tint.ram) };
function paintTint(fam) {
  const k = state.tint[fam], n = tintOf(k)[1]; live[fam].color(k);
  $$(`[data-tint^="${fam}:"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.tint === `${fam}:${k}`)); $$(`[data-tname="${fam}"]`).forEach(e => { e.textContent = n; });
  $$(`[data-pk^="${fam}-"]`).forEach(e => { e.src = url(`pk/${e.dataset.pk}-${k}`); });
}
/* كل باكج ببلوك واحد: لون، حجم، شو جواته، وزر واحد */
function ramForms() {
  $$('.rp').forEach(el => {
    const fam = el.dataset.fam, S = cat.products.filter(p => p.tint && famOf(p.id) === fam && p.on !== false); if (!S.length) { el.hidden = true; return; }
    const p = S.find(x => x.id === state.size[fam]) || S[0]; state.size[fam] = p.id;
    $('[data-form]', el).innerHTML = `<div class="ly-pick"><p>اللون: <b data-tname="${fam}">${tintOf(state.tint[fam])[1]}</b></p><div class="sw" role="group" aria-label="لون الباكج">${swatches(fam)}</div></div>
      <div class="rp-size" role="group" aria-label="حجم الباكج">${S.map(x => `<button type="button" data-size="${x.id}" aria-pressed="${x === p}"><b>${esc(x.size)}</b><span class="price">${priceOf(x)}</span></button>`).join('')}</div>
      <div><p class="lab">شو في الباكج${noOf(p)}</p><ul class="dots">${p.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <button class="btn" type="button" data-add="${p.id}">أضيفي للسلة</button>`;
    const im = $('[data-all]', el); im.dataset.pk = p.id; im.alt = p.alt; im.src = url(imgOf(p));
  });
  const m = byId('pack-ramadan'), M = $('#ram-more'); M.hidden = !m || m.on === false; if (m) M.innerHTML = `<img src="${url(m.img)}" alt="${esc(m.alt)}" loading="lazy" width="600" height="600"><div><h3>${esc(m.n)}${noOf(m)}</h3><p>${m.list.map(esc).join('، ')}.</p></div><p class="price">${priceOf(m)}</p><button class="btn" type="button" data-item="${m.id}">اطلبي</button>`;
}

/* ---------- المعرض ---------- */
function chips() {
  // صورة القسم = أول منتج فيه ما انعرضت صورته لقسم قبله
  const used = new Set(), pic = k => { const L = goods.filter(p => k === 'all' || p.occ.includes(k)), p = L.find(x => !used.has(x.id)) || L[0]; used.add(p.id); return imgOf(p); }, O = cat.occasions.filter(([k]) => goods.some(p => p.occ.includes(k))); $('#occ').hidden = O.length < 2;
  $('#occ').innerHTML = (goods.length ? [['all', 'كل المناسبات'], ...O] : []).map(([k, t]) => [k, t, pic(k)]).map(([k, t, i]) => `<button type="button" data-occ="${k}" aria-pressed="${state.occ === k}"><img src="${url(i)}" alt="" width="112" height="112"><span>${t}</span></button>`).join('');
  kinds();
}
function kinds() {
  $('#kind').innerHTML = [['all', 'الكل'], ['names', 'بأسمائكم'], ['ready', 'جاهزة'], ...(goods.some(canBare) ? [['bare', 'كرت بس']] : []), ['fav', `المفضلة${state.fav.length ? ` (${state.fav.length})` : ''}`]].map(([k, t]) => `<button type="button" data-kind="${k}" aria-pressed="${kindNow() === k}">${t}</button>`).join('');
}
const norm = s => s.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ًٌٍَُِّْـ]/g, '').toLowerCase();
/* الموقع بيرتّب حاله حسب الموجود: القسم الفاضي بيختفي هو ورابطه، وبيرجع لحاله أول ما ينضاف إله منتج */
let goods = [];
const shots = () => cat.packs.filter(p => p.g === 'photo' && p.on !== false), genPacks = () => cat.packs.filter(p => p.on !== false && !p.g && p.id !== 'pack-ramadan'); // shots = باكجات التصوير
function stock() {
  goods = cat.products.filter(p => p.on !== false); const own = goods.filter(p => !p.tint), has = { calc: own.some(p => p.p > 0), packs: genPacks().length > 0, photo: shots().length > 0 };
  document.body.classList.toggle('no-shop', !own.length); $('#soon').hidden = !!own.length; for (const k in has) { $('#' + k).hidden = !has[k]; $(`.top nav a[href="#${k}"]`).hidden = !has[k]; }
  $$('[data-needs]').forEach(e => { e.hidden = !byId(e.dataset.needs); });
  const o = $('#calc-occ'), v = o.value; o.innerHTML = cat.occasions.filter(([k]) => own.some(p => p.p > 0 && p.occ.includes(k))).map(([k, t]) => `<option value="${k}">${t}</option>`).join(''); if (v) o.value = v; if (o.selectedIndex < 0) o.selectedIndex = 0; o.closest('label').style.display = o.options.length < 2 ? 'none' : '';
}
const list = () => (state.kind === 'fav' || state.q ? [...cat.products, ...shots()] : cat.products).filter(p => p.on !== false && (state.occ === 'all' || (p.occ || []).includes(state.occ)) && (kindNow() === 'all' || (state.kind === 'fav' ? state.fav.includes(p.id) : state.kind === 'bare' ? canBare(p) : p.k === state.kind)) &&
  norm(state.q).split(/\s+/).every(w => norm(p.n + ' ' + (p.no || '') + ' ' + p.d + ' ' + (p.tags || '') + (canBare(p) ? ' كرت بس فاضي بدون شوكولاتة' : '') + ' ' + (p.occ || []).map(o => (cat.occasions.find(x => x[0] === o) || [])[1]).join(' ')).includes(w)))
  .sort((a, b) => !state.sort || kindNow() === 'bare' ? 0 : (!a.p - !b.p) || (state.sort === 'up' ? a.p - b.p : b.p - a.p));
const HEART = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20.500C5 15 1.500 11.500 1.500 7 1.500 2.500 7.500 0 12 5c4.500-5 10.500-2.500 10.500 2 0 4.500-3.500 8-10.500 13.500z"/></svg>';
const priceOf = p => p.p > 0 ? `${nis(p.p)}${p.old > p.p ? ` <s>${p.old}</s>` : ''}` : 'السعر حسب الطلب';
const cardOf = p => { const only = kindNow() === 'bare', tag = only ? 'كرت بس' : p.tint ? `${cat.tints.length} ألوان` : p.k === 'ready' ? 'جاهزة' : p.tag || ''; return `<li><button type="button" data-item="${p.id}"><div class="ph"><img${p.tint ? ` data-pk="${p.id}"` : ''} src="${url(imgOf(p))}" alt="${esc(p.alt || p.n)}" loading="lazy" width="600" height="600">${tag ? `<span class="tagk">${esc(tag)}</span>` : ''}</div><h3>${esc(p.n)}${noOf(p)}</h3><div class="g-buy"><p class="price">${priceOf(only ? B : p)}</p><span class="go" aria-hidden="true">اطلبي</span></div></button><button type="button" class="fav" data-fav="${p.id}" aria-pressed="${state.fav.includes(p.id)}" aria-label="أضيفي ${esc(p.n)} للمفضلة">${HEART}</button></li>`; };
/* باكجات التصوير: كل باكج رزمة صور مطبوعة. السحب أو السهم بيرمي الصورة لآخر الرزمة، والكبسة بتفتح الباكج على نفس الصورة */
const calm = matchMedia('(prefers-reduced-motion:reduce)'), topOf = new Map(), stackHtml = new Map();
const picsOf = p => [imgOf(p), ...(p.imgs || [])];
const shootOf = (p, i) => {
  const P = picsOf(p), n = P.length;
  return `<li class="shoot${p.tall ? ' tall' : ''}" data-stk="${p.id}"><div class="stk" role="group" aria-label="صور ${esc(p.n)}"><div class="stk-in">${P.map((x, j) => `<button type="button" class="snap" data-j="${j}" aria-label="افتحي ${esc(p.n)}، صورة ${j + 1}"><img ${j < 4 ? 'src' : 'data-src'}="${url(x)}" alt="${j ? '' : esc(p.alt || p.n)}" loading="lazy" width="600" height="${p.tall ? 720 : 600}" draggable="false"></button>`).join('')}</div>${n > 1 ? `<div class="stk-nav"><button type="button" data-flip="-1" aria-label="الصورة اللي قبل">${ARW}</button><span aria-live="polite"></span><button type="button" data-flip="1" aria-label="الصورة اللي بعد">${ARW}</button></div>` : ''}</div>
    <div class="sh-t"><h3>${esc(p.n)}${noOf(p)}</h3><p>${esc(p.d)}</p>${p.list?.length ? `<ul class="dots">${p.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<div class="sh-buy"><p class="price">${priceOf(p)}</p><button type="button" class="btn" data-item="${p.id}">اطلبي الباكج</button><button type="button" class="fav" data-fav="${p.id}" aria-pressed="${state.fav.includes(p.id)}" aria-label="أضيفي ${esc(p.n)} للمفضلة">${HEART}</button></div></div></li>`;
};
const ARW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function stackUp(li) { // يرتّب الرزمة حسب الصورة اللي فوق
  const S = $$('.snap', li), n = S.length, c = topOf.get(li.dataset.stk) % n || 0;
  S.forEach((b, j) => { const k = (j - c + n) % n; b.style.setProperty('--k', k); b.dataset.k = Math.min(k, 3); const im = b.firstElementChild; if (im.dataset.src && (k < 4 || k === n - 1)) { im.src = im.dataset.src; delete im.dataset.src; } /* الصور البعيدة بتنزل لما يقرب دورها */ b.style.zIndex = n - k; b.tabIndex = k ? -1 : 0; b.toggleAttribute('inert', !!k); });
  const t = $('.stk-nav span', li); if (t) t.textContent = `${c + 1} من ${n}`;
}
function flip(li, step, side = 1) {
  const S = $$('.snap', li), n = S.length, id = li.dataset.stk, c = topOf.get(id) % n || 0; if (n < 2 || li.dataset.busy) return;
  const go = () => { topOf.set(id, (c + step + n) % n); stackUp(li); }; if (calm.matches) return go();
  const b = S[step > 0 ? c : (c - 1 + n) % n]; li.dataset.busy = 1; b.style.setProperty('--side', side); b.classList.add('out');
  setTimeout(() => { go(); b.style.removeProperty('transform'); b.classList.remove('out'); setTimeout(() => delete li.dataset.busy, 160); }, 230);
}
for (const grid_ of [$('#photo-grid'), $('#packlist')]) {
  let g = null, eat = 0;
  grid_.addEventListener('click', e => {
    const li = e.target.closest('.shoot'); if (!li) return; const f = e.target.closest('[data-flip]'), b = e.target.closest('.snap');
    if (f) return flip(li, +f.dataset.flip, -f.dataset.flip); if (b && Date.now() - eat > 350) openItem(li.dataset.stk, 0, null, +b.dataset.j);
  });
  grid_.addEventListener('keydown', e => { const li = e.target.closest('.shoot'); if (li && e.target.closest('.stk') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); const s = e.key === 'ArrowLeft' ? 1 : -1, on = e.target.matches('.snap'); flip(li, s, -s); if (on) setTimeout(() => $('.snap[tabindex="0"]', li)?.focus({ preventScroll: true }), 420); } });
  grid_.addEventListener('pointerdown', e => { const b = e.target.closest('.snap'); if (!b || e.button || b.dataset.k !== '0' || b.parentNode.children.length < 2) return; g = { b, li: b.closest('.shoot'), x: e.clientX, y: e.clientY, id: e.pointerId, t: Date.now(), on: false }; });
  addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.on) { if (Math.hypot(dx, dy) < 8) return; if (Math.abs(dy) > Math.abs(dx)) { g = null; return; } g.on = true; g.b.classList.add('drag'); }
    g.dx = dx; g.b.style.transform = `translate(${dx}px,${dy * .25}px) rotate(${dx / 22}deg)`;
  }, { passive: true });
  const drop = e => {
    if (!g || e.pointerId !== g.id) return; const { b, li, on, dx = 0, t } = g; g = null; if (!on) return; eat = Date.now(); b.classList.remove('drag');
    if (e.type === 'pointerup' && (Math.abs(dx) > 70 || Math.abs(dx) > 24 && Date.now() - t < 260)) { b.style.removeProperty('transform'); flip(li, 1, Math.sign(dx)); } else b.style.removeProperty('transform');
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
}
const openUp = 'IntersectionObserver' in window ? new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); openUp.unobserve(e.target); } }), { rootMargin: '0px 0px -22% 0px' }) : null;
function stacks(G, L) { // بيرسم رزم الصور، وما بيعيد الرسم إذا ما تغيّر إشي
  const h = L.map(shootOf).join(''), was = new Set($$('.shoot.on', G).map(x => x.dataset.stk)); if (h === stackHtml.get(G)) return; stackHtml.set(G, h);
  G.innerHTML = h; $$('.shoot', G).forEach(li => { stackUp(li); if (was.has(li.dataset.stk) || !openUp) li.classList.add('on'); else openUp.observe(li); });
}
function photo_() {
  const L = shots().filter(p => !p.x), T = [...new Set(L.map(p => p.tag).filter(Boolean))]; if (!T.includes(state.shot)) state.shot = '';
  $('#photo-kind').hidden = T.length < 2; $('#photo-kind').innerHTML = [['', 'الكل'], ...T.map(t => [t, t])].map(([k, t]) => `<button type="button" data-shot="${esc(k)}" aria-pressed="${state.shot === k}">${esc(t)}</button>`).join('');
  stacks($('#photo-grid'), L.filter(p => !state.shot || p.tag === state.shot));
  const X = shots().filter(p => p.x); $('#photo-more').hidden = !X.length; $('#photo-more').innerHTML = `<h3>بدك تزيدي على باكجك؟</h3>${X.map(p => `<button type="button" data-item="${p.id}"><b>${esc(p.n)}${noOf(p)}</b><span>${esc(p.d)}</span><em>${priceOf(p)}</em></button>`).join('')}`;
}
function grid() {
  const L = list();
  $('#grid').innerHTML = L.slice(0, state.shown).map(cardOf).join('');
  const sh = $('#favshare'), F = state.kind === 'fav' && L.length; sh.hidden = !F;
  if (F) sh.innerHTML = `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(['شو رأيكم بهالتوزيعات من متجر نقاء؟', ...L.map(p => `- ${p.n}: ${p.p > 0 ? p.p + ' شيكل' : 'حسب الطلب'}`)].join('\n'))}">ابعتي مفضلتك للأهل على واتساب</a>`;
  $('#found').textContent = state.kind === 'fav' && !state.fav.length ? 'اكبسي على القلب فوق أي توزيعة عجبتك، وبتلاقيها هون.' : L.length ? kindNow() === 'bare' ? `${L.length} تصميم بنطبعلك منهم الكرت لحاله، بدون شوكولاتة` : (L.length === 1 ? 'توزيعة واحدة' : `${L.length} توزيعة`) : 'ما في توزيعة بهالوصف. جرّبي كلمة ثانية، أو راسلينا على واتساب.';
  $('#more').hidden = L.length <= state.shown;
  say('grid');
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-fav],[data-shot],[data-occ],[data-kind],[data-tint],[data-item],[data-size],[data-add],[data-look]'); if (!t) return;
  const d = t.dataset;
  if (d.fav) {
    const on = !state.fav.includes(d.fav); state.fav = on ? [...state.fav, d.fav] : state.fav.filter(x => x !== d.fav); store.set('fav', state.fav); kinds();
    $$(`[data-fav="${d.fav}"]`).forEach(b => b.setAttribute('aria-pressed', on)); if (state.kind === 'fav') grid(); else { t.setAttribute('aria-pressed', on); if (on) say('fav', t.getBoundingClientRect()); }
    return;
  }
  if (d.shot !== undefined) { state.shot = d.shot; photo_(); say('grid'); return $(`[data-shot="${d.shot}"]`).focus({ preventScroll: true }); }
  if (d.occ) { state.occ = d.occ; state.shown = 16; $$('[data-occ]').forEach(b => b.setAttribute('aria-pressed', b === t)); grid(); }
  else if (d.kind) { state.kind = d.kind; state.shown = 16; kinds(); grid(); $(`[data-kind="${d.kind}"]`).focus({ preventScroll: true }); }
  else if (d.tint) { const [f, k] = d.tint.split(':'); state.tint[f] = k; store.set('tint', state.tint); paintTint(f); }
  else if (d.item) openItem(d.item, +d.qty || 0, null, 0, kindNow() === 'bare' && !!t.closest('#grid'));
  else if (d.size) { state.size[famOf(d.size)] = d.size; ramForms(); $(`[data-size="${d.size}"]`).focus({ preventScroll: true }); }
  else if (d.add) { const el = t.closest('.rp'); addLine(d.add, 1, state.tint[famOf(d.add)], $('.rp-pic', el).getBoundingClientRect()); }
  else if (d.look) { const el = t.closest('.rp'), all = d.look === 'all'; $('.rp-all', el).hidden = !all; $('.rp-live', el).hidden = all; $$('[data-look]', el).forEach(b => b.setAttribute('aria-pressed', b === t)); }
});
$('#q').addEventListener('input', e => { state.q = e.target.value.trim(); state.shown = 16; grid(); });
$('#sort').addEventListener('change', e => { state.sort = e.target.value; grid(); });
$('#more').addEventListener('click', () => { state.shown = 999; grid(); });

function packs() {
  stacks($('#packlist'), genPacks());
}
function zones() {
  $('#zones').innerHTML = cat.delivery.map(z => `<li><span>${esc(z.name)}</span><b>${z.price === null ? 'نأكده إلك' : z.price + ' شيكل'}</b></li>`).join('');
  $$('[data-price]').forEach(e => { const p = byId(e.dataset.price); if (p) e.textContent = p.p; });
}

/* ---------- حاسبة الكلفة ---------- */
function calc() {
  const n = +$('#calc-n').value, occ = $('#calc-occ').value, bud = Math.max(0, +$('#calc-b').value || 0), el = $('#calc-n');
  $('#calc-out').textContent = n; el.style.setProperty('--f', (n - el.min) / (el.max - el.min) * 100 + '%');
  const can = cat.products.filter(p => p.on !== false && !p.tint && p.p > 0 && (p.min || 1) <= n && p.occ.includes(occ) && p.id !== 'topper').sort((a, b) => b.p - a.p), fit = bud ? can.filter(p => p.p * n <= bud) : can;
  // نعرض أسعار متنوعة: الأغلى ضمن الميزانية ثم الأرخص، قبل ما نكرر نفس السعر
  const seen = new Set(), pick = [...fit.filter(p => !seen.has(p.p) && seen.add(p.p)), ...fit].filter((p, i, a) => a.indexOf(p) === i).slice(0, 4).sort((a, b) => b.p - a.p), low = can.at(-1);
  $('#calc-msg').textContent = fit.length ? `${fit.length > pick.length ? `بنعرضلك ${pick.length} من ${fit.length} ${fit.length > 10 ? 'خيار' : 'خيارات'}` : fit.length === 1 ? 'خيار واحد' : fit.length === 2 ? 'خيارين' : fit.length + ' خيارات'} ${bud ? `ضمن ${bud} شيكل` : ''}، بدون التوصيل`.replace(' ،', '،') : low ? `أقل كلفة لـ${n} ضيف هي ${low.p * n} شيكل. زيدي الميزانية شوي أو قللي العدد.` : 'ما في توزيعة مناسبة لهالعدد. راسلينا على واتساب.';
  $('#calc-list').innerHTML = (pick.length ? pick : low ? [low] : []).map(p => `<li><button type="button" data-item="${p.id}" data-qty="${n}"><img src="${url(imgOf(p))}" alt="" loading="lazy" width="600" height="600"><b>${esc(p.n)}</b><span>${n} × ${p.p} شيكل</span><strong>${n * p.p} شيكل</strong></button></li>`).join('');
}
['#calc-n', '#calc-b', '#calc-occ'].forEach(i => $(i).addEventListener('input', calc));

/* ---------- الصور: تصغير قبل الرفع حتى يمشي على نت ضعيف ---------- */
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return { type: 'image/jpeg', data: c.toDataURL('image/jpeg', .82).split(',')[1] };
  } finally { URL.revokeObjectURL(url); }
}
function picker(input, box, files, err, done, max = 4) {
  const draw = () => { box.innerHTML = files.map((f, i) => `<button type="button" data-rm="${i}" aria-label="احذفي الصورة ${i + 1}"><img src="data:${f.type};base64,${f.data}" alt=""><span>حذف</span></button>`).join(''); };
  input.addEventListener('change', async () => {
    err.textContent = '';
    for (const f of input.files) {
      if (max === 1) files.length = 0; else if (files.length >= max) { err.textContent = `أقصى عدد ${max} صور.`; break; }
      try { files.push(await shrink(f)); } catch { err.textContent = `ما قدرنا نفتح «${f.name}». جرّبي صورة JPG أو PNG.`; }
    }
    input.value = ''; draw(); done?.();
  });
  box.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { files.splice(+b.dataset.rm, 1); draw(); done?.(); } });
  draw();
}

const phrasesOf = p => [...new Set([...(p.first || []), ...(p.x && p.phr ? Object.values(cat.phrases || {}).flat() : cat.phrases?.[p.ev] || [])])];
/* ---------- صفحة المنتج: الصورة والكمية، وبباكجات رمضان اللون كمان ---------- */
const isNamed = p => p.k === 'names' || (p.k === 'pack' && !p.plain);
const sayOf = l => [l.say?.length && `${l.say.length > 1 ? 'العبارات' : 'العبارة'}: ${l.say.join(' / ')}`, l.ask && `${byId(l.id).ask}: ${l.ask}`].filter(Boolean); // اللي اختارته أو كتبته الزبونة لهاد المنتج
function addLine(id, n, color, from, say_ = [], ask = '', bare = false) {
  const p = byId(id), old = state.cart.find(l => l.id === id && l.color === color && String(l.say || '') === String(say_) && (l.ask || '') === ask && !!l.bare === bare); if (old) old.qty = Math.min(2000, old.qty + n); else state.cart.push({ key: uid(), id, qty: n, color, ...(say_.length ? { say: say_ } : {}), ...(ask ? { ask } : {}), ...(bare ? { bare } : {}) });
  say('add', { img: imgOf(p, color), from }); saveCart(); PX.flash(old ? `صارت الكمية ${old.qty}` : 'انضافت للسلة');
}
function openItem(id, want = 0, line = null, at = 0, bare = false) { // line = تعديل سطر موجود بالسلة، bare = الكرت لحاله
  const p = byId(id), dlg = $('#item'), two = canBare(p) && !line; bare = two && bare; const P = bare ? B : p, min = P.min || p.min || 1, fam = p.tint && famOf(id);
  dlg.innerHTML = `<button class="x" type="button" aria-label="إغلاق">${ICO.x}</button><div class="it${p.g || p.tall ? ' it-sq' : ''}${p.tall ? ' it-tall' : ''}"><div class="i-pic"><img${p.tint ? ` data-pk="${id}"` : ''} src="${url(at && p.imgs?.[at - 1] || imgOf(p))}" alt="${esc(p.alt || p.n)}">${p.imgs?.length ? `<div class="i-th" role="group" aria-label="صور المنتج">${[p.img, ...p.imgs].map((x, i) => `<button type="button" data-ph="${x}" aria-pressed="${i === at}" aria-label="صورة ${i + 1}"><img src="${url(x)}" alt="" width="64" height="64"></button>`).join('')}</div>` : ''}</div><form novalidate>
    <h2 id="i-title">${esc(p.n)}</h2>${p.no ? `<p class="hint">رقم المنتج:${noOf(p)}</p>` : ''}${two ? '' : `<p class="price">${priceOf(p)}${p.p > 0 && min >= 5 ? ' للحبة' : ''}</p>`}<p class="hint">${esc(p.d)}</p>${two ? `<div class="two" role="group" aria-label="كيف بدك إياها؟">${[['التوزيعة كاملة', p, false], ['كرت بس', B, true]].map(([t, x, v]) => `<button type="button" data-bare="${+v}" aria-pressed="${bare === v}"><b>${t}</b><span class="price">${priceOf(x)}</span></button>`).join('')}</div>${bare ? `<p class="soon">بنطبعلك الكرت ${p.k === 'names' ? 'بأسمائكم ' : ''}وبيوصلك فاضي، بدون شوكولاتة ولا شرايط. إنتِ بتركّبي عليه اللي بدك إياه.</p>` : ''}` : ''}${p.list ? `<ul class="dots">${p.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${p.tint ? `<div><p class="lab">اللون: <b data-tname="${fam}">${tintOf(state.tint[fam])[1]}</b></p><div class="sw" role="group" aria-label="لون الباكج">${swatches(fam)}</div></div>` : ''}
    ${p.phr ? `<fieldset class="phr"><legend>${p.phr > 1 ? `العبارات <span class="hint" data-cnt></span>` : 'شو نكتب عليها؟'}</legend><div class="chips" data-chips></div><div class="phr-in"><input id="i-say" maxlength="70" autocomplete="off" aria-label="عبارة من عندك" placeholder="${p.phr > 1 ? 'أو اكتبي عبارة من عندك' : 'اكتبي العبارة'}"><button type="button" class="btn ghost" data-put>أضيفيها</button></div></fieldset>` : ''}
    ${p.ask ? `<div><label class="q-lab" for="i-ask">${esc(p.ask)}${p.must ? '' : ' <span class="hint">(إذا بدك تنكتب)</span>'}</label><input id="i-ask" maxlength="160" autocomplete="off" placeholder="${esc(p.eg || '')}" value="${esc(line?.ask || '')}"></div>` : ''}
    <div><label class="q-lab" for="i-q">الكمية${min > 1 ? ` <span class="hint">(أقل إشي ${min})</span>` : ''}</label><div class="qty"><button type="button" data-s="-1" aria-label="نقّصي">${ICO.m}</button><input id="i-q" type="number" inputmode="numeric" min="${min}" max="2000" value="${Math.max(min, want || p.def || min)}"><button type="button" data-s="1" aria-label="زيدي">${ICO.p}</button></div>${min >= 5 ? `<div class="quick" role="group" aria-label="كميات سريعة">${[20, 30, 50, 100].map(n => `<button type="button" data-n="${n}">${n}</button>`).join('')}</div>` : ''}</div>
    ${isNamed(p) ? '<p class="soon">الأسماء والتاريخ آخر خطوة بالطلب.</p>' : ''}
    <p class="err" role="alert"></p><div class="sum"><span>المجموع <b></b></span><button class="btn" type="submit">${line ? 'احفظي التعديل' : 'أضيفي للسلة'}</button></div></form></div>`;
  const q = $('#i-q', dlg), err = $('.err', dlg);
  const total = () => { $$('.quick button', dlg).forEach(b => b.setAttribute('aria-pressed', b.dataset.n === q.value)); $('.sum b', dlg).textContent = P.p > 0 ? `${P.p * Math.max(min, +q.value || min)} شيكل` : 'يتحدد'; };
  $('.qty', dlg).addEventListener('click', e => { const s = e.target.dataset.s; if (s) { q.value = Math.min(2000, Math.max(min, (+q.value || min) + s * (min >= 10 ? 5 : 1))); total(); } });
  $('.quick', dlg)?.addEventListener('click', e => { if (e.target.dataset.n) { q.value = e.target.dataset.n; total(); } });
  $('.i-th', dlg)?.addEventListener('click', e => { const b = e.target.closest('[data-ph]'); if (!b) return; $('.i-pic>img', dlg).src = url(b.dataset.ph); $$('[data-ph]', dlg).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  q.addEventListener('input', total); total();
  $$('[data-bare]', dlg).forEach(b => b.onclick = () => { const v = b.dataset.bare === '1', y = dlg.scrollTop; if (v === bare) return; openItem(id, Math.min(2000, +q.value || 0), null, Math.max(0, $$('[data-ph]', dlg).findIndex(x => x.getAttribute('aria-pressed') === 'true')), v); dlg.scrollTop = y; $(`[data-bare="${+v}"]`, dlg).focus({ preventScroll: true }); });
  /* العبارات: أول كم وحدة مختارة لحالها، وأول ما تختار الزبونة غيرها بتبدّل مكانها */
  const pool = [...new Set([...(line?.say || []), ...phrasesOf(p)])]; let mine = line?.say ? [...line.say] : p.phr > 1 ? pool.slice(0, p.phr) : [], auto = line?.say ? [] : [...mine];
  const drawSay = () => { if (!p.phr) return; $('[data-chips]', dlg).innerHTML = pool.map((t, i) => `<button type="button" data-say="${i}" aria-pressed="${mine.includes(t)}">${esc(t)}</button>`).join(''); const c = $('[data-cnt]', dlg); if (c) c.textContent = `(${mine.length} من ${p.phr})`; };
  const pick = t => {
    err.textContent = ''; if (mine.includes(t)) { mine = mine.filter(x => x !== t); auto = auto.filter(x => x !== t); return drawSay(), true; }
    if (mine.length >= p.phr) { if (p.phr === 1) mine = []; else if (auto.length) { const o = auto.pop(); mine = mine.filter(x => x !== o); } else { err.textContent = `الباكج فيه ${p.phr} عبارات. شيلي وحدة، أو زيدي شريحة عبارة لحالها من تحت باكجات التصوير.`; err.scrollIntoView({ block: 'nearest' }); return false; } }
    mine.push(t); drawSay(); return true;
  };
  const put = () => { const i = $('#i-say', dlg), t = i.value.replace(/\s+/g, ' ').trim(); if (!t) return i.focus(); if (!pool.includes(t)) pool.unshift(t); if (mine.includes(t) || pick(t)) i.value = ''; else pool.splice(pool.indexOf(t), 1); drawSay(); };
  if (p.phr) { drawSay(); $('[data-chips]', dlg).addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) { const i = b.dataset.say; pick(pool[i]); $(`[data-say="${i}"]`, dlg)?.focus({ preventScroll: true }); } }); $('[data-put]', dlg).onclick = put; $('#i-say', dlg).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); put(); } }); }
  $('form', dlg).addEventListener('submit', e => {
    e.preventDefault(); const n = Math.round(+q.value), color = p.tint ? state.tint[fam] : '';
    if (!(n >= min && n <= 2000)) { err.textContent = `اكتبي كمية من ${min} لـ 2000.`; q.focus(); return; }
    if (p.phr && $('#i-say', dlg).value.trim()) { put(); if ($('#i-say', dlg).value) return; }
    if (p.phr && mine.length < p.phr) { err.textContent = p.phr > 1 ? `اختاري ${p.phr} عبارات، أو اكتبي من عندك. ضايل ${p.phr - mine.length}.` : 'اختاري عبارة أو اكتبيها.'; return $('[data-say]', dlg)?.focus(); }
    const ask = ($('#i-ask', dlg)?.value || '').replace(/\s+/g, ' ').trim(); if (p.must && !ask) { err.textContent = `اكتبي ${p.ask}.`; return $('#i-ask', dlg).focus(); }
    if (line) { line.qty = n; if (p.phr) line.say = mine; line.ask = ask; saveCart(); dlg.close(); return drawCart(); }
    addLine(id, n, color, $('.i-pic', dlg).getBoundingClientRect(), p.phr ? mine : [], ask, bare); dlg.close();
  });
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}

/* ---------- الطلب: السلة، بعدها بيانات الاستلام، وبعدها أسماء المناسبة ---------- */
const badge = () => { const n = state.cart.length, b = $('#cart-count'); b.textContent = n; b.hidden = !n; say('cart'); };
const info = l => { const p = byId(l.id), P = l.bare ? B : p; return { p, n: (l.bare ? 'كرت بس: ' : '') + p.n + (l.color ? `، ${tintOf(l.color)[1]}` : ''), img: imgOf(p, l.color), price: P.p > 0 ? P.p : 0, min: P.min || p.min || 1 }; };
const askNames = () => state.cart.some(l => isNamed(byId(l.id)));
/* المناسبات: a وb أسماء الخانات، والباقي أمثلة */
const EV = { wed: ['فرح', 'اسم العريس', 'اسم العروس'], eng: ['خطوبة', 'اسم العريس', 'اسم العروس'], henna: ['حنة', 'اسم العروس', 'اسم العريس'], grad: ['تخرج', 'اسم الخريج أو الخريجة'], baby: ['مولود', 'اسم المولود'], bday: ['عيد ميلاد', 'اسم صاحب المناسبة'], other: ['مناسبة ثانية', 'الاسم الأول', 'الاسم الثاني'] };
const EX = { wed: ['محمد', 'سارة'], eng: ['محمد', 'سارة'], henna: ['سارة', 'محمد'], grad: ['ليان'], baby: ['يزن'], bday: ['ليان'], other: ['', ''] }, EXL = { محمد: 'Mohammed', سارة: 'Sara', ليان: 'Layan', يزن: 'Yazan' };
const LANG = [['', 'زي الصورة'], ['ar', 'عربي'], ['en', 'إنجليزي'], ['both', 'عربي وإنجليزي']], SHOW = [['', 'زي الصورة'], ['names', 'الأسماء كاملة'], ['init', 'أول حرف بس'], ['both', 'أحرف وأسماء']];
const nameIn = (L, v) => (L.find(x => x[0] === v) || L[0])[1];
const guess = () => { const E = new Set(state.cart.map(l => byId(l.id)).filter(isNamed).map(p => p.ev || '')); if (E.size === 1 && [...E][0]) return [...E][0]; const o = state.cart.map(l => byId(l.id)).filter(isNamed).map(p => p.occ || []), c = ['wed', 'henna', 'grad', 'baby', 'bday'].find(k => o.length && o.every(x => x.includes(k) || !x.length)); return c || { wed: 'wed', groom: 'wed', henna: 'henna', grad: 'grad', baby: 'baby', bday: 'bday' }[o[0]?.[0]] || 'other'; };
function sums(b) {
  let goods = 0, count = 0, ask = false;
  for (const l of state.cart) { const i = info(l); count += l.qty; if (i.price) goods += i.price * l.qty; else ask = true; }
  const free = +state.settings.free_delivery_qty > 0 && count >= +state.settings.free_delivery_qty, z = cat.delivery.find(x => x.name === b.zone);
  const ship = b.method === 'pickup' || free ? 0 : z ? z.price : undefined;
  return { goods, ship, ask, pending: ask || ship === null, total: goods + (ship || 0) };
}
const money = (n, more) => more ? n ? `${n} شيكل + المتبقي` : 'حسب الطلب' : `${n} شيكل`; // more = في سعر لسا ما تحدد
let step = 1;
function openCart() { const d = $('#cart'); step = 1; stale(3e4); drawCart(); if (!d.open) d.showModal(); }
const go = n => { step = n; stale(3e4); drawCart(); $('#cart').scrollTop = 0; $('#k-title').focus({ preventScroll: true }); };
function drawCart() {
  const d = $('#cart'), X = `<button class="x" type="button" aria-label="إغلاق">${ICO.x}</button>`;
  if (!state.cart.length) { d.innerHTML = `${X}<div class="kin"><h2 id="k-title" tabindex="-1">السلة فاضية</h2><p class="hint">اختاري توزيعة وحددي كميتها، وبتلاقيها هون.</p><button class="btn" type="button" data-go>شوفي التوزيعات</button>${state.order && state.pays ? `<button class="btn ghost" type="button" data-order>طلبي رقم ${esc(state.order.id)}: الدفع والمتابعة</button>` : ''}</div>`; if ($('[data-order]', d)) $('[data-order]', d).onclick = () => openPay(state.order.id, state.order.key); $('[data-go]', d).onclick = () => { d.close(); $('#shop').scrollIntoView(); }; return; }
  const S = ['السلة', 'بيانات الاستلام', ...(askNames() ? ['أسماء المناسبة'] : [])], last = S.length; step = Math.min(step, last);
  d.innerHTML = `${X}<form class="kin" novalidate><h2 id="k-title" tabindex="-1">${S[step - 1]}</h2>
    <ol class="steps" style="--n:${last}" aria-label="خطوات الطلب">${S.map((t, i) => `<li class="${i + 1 < step ? 'ok' : ''}"${i + 1 === step ? ' aria-current="step"' : ''}>${i + 1 < step ? `<button type="button" data-back="${i + 1}">${t}</button>` : `<span>${t}</span>`}</li>`).join('')}</ol>
    ${[stepCart, stepBuyer, stepNames][step - 1]()}${step === last ? pay() : ''}
    <input id="b-site" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="vh">
    <div class="tot"></div><p class="err" role="alert"></p>
    <div class="nav">${step > 1 ? '<button class="btn ghost" type="button" data-prev>رجوع</button>' : ''}<button class="btn" type="submit">${step === last ? SEND() : step === 1 ? 'كملي الطلب' : 'التالي: أسماء المناسبة'}</button></div>
    ${step === last ? `<p class="hint">${state.pays ? 'بعدها بتطلعلك شاشة الدفع: بتحوّلي هلأ أو بعدين، وبنبدأ التجهيز لما نتأكد إن الحوالة وصلت.' : 'ما بنبدأ التجهيز ولا بتدفعي إشي قبل ما نتواصل معك ونأكد الطلب.'}</p>` : ''}</form>`;
  const f = $('form', d), b = state.buyer, err = $('.err', d);
  const tot = () => { const s = sums(b), ship = step === 1 ? '' : `<div><span>التوصيل</span><span>${s.ship === undefined ? 'اختاري المنطقة' : s.ship === null ? 'نأكده إلك' : s.ship + ' شيكل'}</span></div>`; $('.tot', d).innerHTML = step === 1 ? `<div class="all"><span>المجموع</span><span>${money(s.goods, s.ask)}</span></div><small>${s.ask ? 'في منتج سعره حسب الطلب، بنأكده معك على واتساب. ' : ''}التوصيل بينحسب بالخطوة الجاية.</small>` : `<div><span>المنتجات</span><span>${money(s.goods, s.ask)}</span></div>${ship}<div class="all"><span>الإجمالي</span><span>${s.ask && !s.goods ? 'بنأكده إلك' : money(s.total, s.pending)}</span></div>${s.ask ? '<small>في منتج سعره حسب الطلب، بنأكده معك على واتساب.</small>' : ''}`; };
  const bad = (i, t) => { err.textContent = t; const e = $(i, d); e?.focus(); e?.scrollIntoView({ block: 'center' }); };
  $$('[data-back]', d).forEach(e => e.onclick = () => go(+e.dataset.back)); if ($('[data-prev]', d)) $('[data-prev]', d).onclick = () => go(step - 1);
  [bindCart, bindBuyer, bindNames][step - 1](d, f, tot, err); if (step === last) $$('[name=pay]', f).forEach(e => e.onchange = () => { b.pay = e.value; store.set('buyer', b); });
  state.tot = tot; tot();
  f.addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = ''; const no = [checkCart, checkBuyer, checkNames][step - 1](d); if (no) return bad(...no);
    if (step < last) return go(step + 1); await send(d);
  });
}
const pay = () => `<fieldset class="seg"><legend>كيف بدك تدفعي</legend>${['بال باي', 'جوال باي'].map(x => `<label><input type="radio" name="pay" value="${x}" ${(state.buyer.pay || 'بال باي') === x ? 'checked' : ''}><span>${x}</span></label>`).join('')}</fieldset>`;

/* 1. السلة: الكميات */
const stepCart = () => `<div>${state.cart.map(l => { const i = info(l); return `<div class="line" data-line="${l.key}"><img src="${url(i.img)}" alt=""><div class="l-n"><b>${l.bare ? 'كرت بس: ' : ''}${esc(i.p.n)}${noOf(i.p)}</b><small>${[l.bare && 'بدون شوكولاتة', l.color && `اللون: ${tintOf(l.color)[1]}`, i.price ? `${i.price} شيكل ${i.p.tint || i.p.k === 'pack' && !i.p.x ? 'للباكج' : 'للحبة'}` : 'السعر حسب الطلب'].filter(Boolean).join('، ')}</small>${sayOf(l).map(t => `<small class="l-say">${esc(t)}</small>`).join('')}${i.p.phr || i.p.ask ? '<button type="button" class="lnk" data-say-edit>تعديل</button>' : ''}</div><div class="qty sm"><button type="button" data-s="-1" aria-label="نقّصي ${esc(i.p.n)}">${ICO.m}</button><input type="number" inputmode="numeric" min="${i.min}" max="2000" value="${l.qty}" aria-label="كمية ${esc(i.p.n)}"><button type="button" data-s="1" aria-label="زيدي ${esc(i.p.n)}">${ICO.p}</button></div><div class="amt"><span>${i.price ? i.price * l.qty + ' شيكل' : 'يتحدد'}</span><button type="button" class="del" data-del aria-label="احذفي ${esc(i.p.n)}">${ICO.t}</button></div></div>`; }).join('')}</div>`;
function bindCart(d, f, tot) {
  $$('.line', d).forEach(e => {
    const l = state.cart.find(x => x.key === e.dataset.line), i = info(l), q = $('input', e), set = n => { l.qty = Math.min(2000, Math.max(i.min, Math.round(n) || i.min)); $('.amt span', e).textContent = i.price ? `${i.price * l.qty} شيكل` : 'يتحدد'; saveCart(); tot(); };
    $$('[data-s]', e).forEach(b => b.onclick = () => { set(l.qty + b.dataset.s * (i.min >= 10 ? 5 : 1)); q.value = l.qty; });
    q.oninput = () => { if (+q.value >= i.min) set(+q.value); }; q.onchange = () => { set(+q.value); if (+q.value !== l.qty) toast(+q.value < i.min ? `أقل كمية ${i.min}` : 'أقصى كمية 2000'); q.value = l.qty; };
    if ($('[data-say-edit]', e)) $('[data-say-edit]', e).onclick = () => openItem(l.id, l.qty, l);
    $('[data-del]', e).onclick = () => { state.cart = state.cart.filter(x => x !== l); saveCart(); drawCart(); };
  });
}
const checkCart = () => null;

/* 2. بيانات الاستلام */
function stepBuyer() {
  const b = state.buyer = { method: 'home', pay: 'بال باي', ...state.buyer };
  return `<label>الاسم<input id="b-name" autocomplete="name" maxlength="80" value="${esc(b.name)}"></label>
    <label>رقم الجوال (واتساب)<input id="b-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" dir="ltr" placeholder="059xxxxxxx" value="${esc(b.phone)}"></label>
    <fieldset class="seg"><legend>كيف بدك تستلمي</legend>
      <label><input type="radio" name="method" value="home" ${b.method === 'home' ? 'checked' : ''}><span>توصيل</span></label>
      <label><input type="radio" name="method" value="pickup" ${b.method === 'pickup' ? 'checked' : ''}><span>استلام من خانيونس</span></label></fieldset>
    <div id="b-home" class="sub" ${b.method === 'pickup' ? 'hidden' : ''}>
      <label>المنطقة<select id="b-zone"><option value="">اختاري منطقتك</option>${cat.delivery.map(z => `<option ${b.zone === z.name ? 'selected' : ''}>${esc(z.name)}</option>`).join('')}</select></label>
      <label>العنوان بالتفصيل<input id="b-address" autocomplete="street-address" maxlength="200" placeholder="الحي، الشارع، أقرب معلم" value="${esc(b.address)}"></label></div>
    <p class="hint" id="b-pick" ${b.method === 'pickup' ? '' : 'hidden'}>خانيونس، شارع البحر، مقابل مسجد بلال، محلات بريسك أبو جراد.</p>
    <label>متى بدك تستلمي<input id="b-date" type="date" min="${dayPlus(3)}" value="${esc(b.date)}"><span class="hint" id="b-day"></span></label>
    <label>ملاحظات الاستلام (اختياري)<textarea id="b-notes" rows="2" maxlength="600" placeholder="مثال: بعد العصر، أو رقم ثاني للتواصل">${esc(b.notes)}</textarea></label>`;
}
function bindBuyer(d, f, tot) {
  const b = state.buyer, day = () => { $('#b-day', d).textContent = b.date ? longDate(b.date) : 'بعد 3 أيام على الأقل. مستعجلة؟ راسلينا واتساب.'; }; day(); f.addEventListener('input', () => { const v = i => $(i, d).value.trim(); Object.assign(b, { name: v('#b-name'), phone: v('#b-phone'), method: f.method.value, zone: v('#b-zone'), address: v('#b-address'), date: v('#b-date'), notes: v('#b-notes') }); $('#b-home', d).hidden = b.method === 'pickup'; $('#b-pick', d).hidden = b.method !== 'pickup'; day(); store.set('buyer', b); tot(); });
}
const phoneOf = s => (s || '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[^\d+]/g, '');
const okPhone = v => /^(\+?(970|972)|00(970|972)|0)?5[69]\d{7}$/.test(phoneOf(v));
function checkBuyer() {
  const b = state.buyer; if ((b.name || '').length < 2) return ['#b-name', 'اكتبي اسمك.'];
  if (!okPhone(b.phone)) return ['#b-phone', 'رقم الجوال مش كامل. مثال: 0599123456'];
  if (b.method === 'home' && !b.zone) return ['#b-zone', 'اختاري منطقتك حتى نحسب التوصيل.'];
  if (b.method === 'home' && (b.address || '').length < 5) return ['#b-address', 'اكتبي العنوان بالتفصيل حتى يوصلك المندوب.'];
  if (!b.date) return ['#b-date', 'اختاري موعد الاستلام.'];
  if (b.date < dayPlus(3)) return ['#b-date', 'الحجز قبل 3 أيام على الأقل. إذا مستعجلة راسلينا واتساب.'];
}

/* 3. أسماء المناسبة: بس إذا في السلة إشي بينطبع عليه أسماء */
let sure = false;
const chipset = (k, L, v) => `<div class="chips wrap c-${L.length > 4 ? 3 : 2}" role="group">${L.map(([a, t]) => `<button type="button" data-ev="${k}" data-v="${a}" aria-pressed="${v === a}">${t}</button>`).join('')}</div>`;
function stepNames() {
  const e = state.event = { lang: '', show: '', files: [], ...state.event }, t = e.type ||= guess(), [, A, B] = EV[t], L = state.cart.filter(l => isNamed(byId(l.id))), x = EX[t], en = e.lang === 'en', two = e.lang === 'both', pc = L.map(l => byId(l.id).pic).filter(Boolean);
  const inp = (id, lab, k, ex, ltr) => `<label>${lab}<input id="${id}" data-in="${k}" maxlength="40" dir="${ltr ? 'ltr' : 'auto'}" placeholder="${ex ? (ltr ? EXL[ex] : ex) : ''}" value="${esc(e[k])}"></label>`;
  return `<p class="hint">بتنطبع على: ${L.map(l => `${esc(byId(l.id).n)} (${l.qty})`).join('، ')}.</p>
    <div><p class="lab">المناسبة</p>${chipset('type', Object.entries(EV).map(([k, v]) => [k, v[0]]), t)}</div>
    <div class="fields${B ? '' : ' one'}">${inp('e-a', A, 'a', x[0], en)}${B ? inp('e-b', B, 'b', x[1], en) : ''}${two ? inp('e-a2', A + ' بالإنجليزي', 'a2', x[0], 1) + (B ? inp('e-b2', B + ' بالإنجليزي', 'b2', x[1], 1) : '') : ''}</div>
    <label>تاريخ المناسبة (اختياري)<input id="e-date" data-in="date" type="date" value="${esc(e.date)}"><span class="hint" id="e-day">${longDate(e.date)}</span></label>
    <div><p class="lab">لغة الأسماء (اختياري)</p>${chipset('lang', LANG, e.lang)}</div>
    <div><p class="lab">شو بينكتب (اختياري)</p>${chipset('show', SHOW, e.show)}</div>
    <label>ملاحظات على الطباعة (اختياري)<textarea id="e-notes" data-in="notes" rows="3" maxlength="900" placeholder="العبارة، لون الشريطة، أو أي تفصيل. إذا بدك أسماء مختلفة لكل توزيعة اكتبيها هون.">${esc(e.notes)}</textarea></label>
    <div><label class="pick" for="e-files">${pc.length ? pc.find(x => x !== 1) || 'أضيفي صورتك وإنتِ صغيرة' : 'أضيفي صورة إذا بدك ياها على الكرت (اختياري)'}</label><input id="e-files" class="vh" type="file" accept="image/*" multiple><div class="thumbs"></div></div>`;
}
function bindNames(d, f, tot, err) {
  const e = state.event, save = () => { sure = false; err.textContent = ''; store.set('event', e); };
  $$('[data-in]', d).forEach(i => i.oninput = () => { e[i.dataset.in] = i.value.trim(); if (i.dataset.in === 'date') $('#e-day', d).textContent = longDate(e.date); save(); });
  $$('[data-ev]', d).forEach(b => b.onclick = () => { const y = d.scrollTop; e[b.dataset.ev] = b.dataset.v; save(); drawCart(); d.scrollTop = y; $(`[data-ev="${b.dataset.ev}"][data-v="${b.dataset.v}"]`, d).focus({ preventScroll: true }); });
  picker($('#e-files', d), $('.thumbs', d), e.files, err, save);
}
function checkNames() {
  const e = state.event, B = EV[e.type][2]; if (sure) return;
  if (!e.a) { sure = true; return ['#e-a', 'ما كتبتي الاسم. إذا بدك تبعتيه بعدين على واتساب، اكبسي الزر مرة ثانية.']; }
  if (B && !e.b) { sure = true; return ['#e-b', `ناقص ${B}. إذا بدك اسم واحد بس، اكبسي الزر مرة ثانية.`]; }
}

/* ---------- الإرسال ---------- */
/* بيانات المناسبة بصيغة وحدة للشيت وللواتساب */
function eventOut() {
  const e = state.event, B = EV[e.type]?.[2], join = (v, w) => v && e.lang === 'both' && w ? `${v} (${w})` : v || '';
  return { la: EV[e.type]?.[1], lb: B, a: join(e.a, e.a2), b: B ? join(e.b, e.b2) : '', date: showDate(e.date), text: [`المناسبة: ${EV[e.type][0]}`, `اللغة: ${nameIn(LANG, e.lang)}`, `المكتوب: ${nameIn(SHOW, e.show)}`].join('، '), notes: e.notes || '' };
}
function waText(b, id, sum = sums(b)) { // sum = اللي انكتب بالشيت، حتى يكون نفس الرقم بالمكانين
  const n = askNames() && eventOut();
  return ['مرحبا، ' + (id ? `هاد طلبي رقم ${id}` : 'بدي أطلب:'), ...state.cart.map(l => `- ${byId(l.id).no ? byId(l.id).no + ' ' : ''}${info(l).n}\u00a0×\u00a0${l.qty}${sayOf(l).map(t => `\n   ${t}`).join('')}`), '', '*الاستلام*', `الاسم: ${b.name}`, `الجوال: ${b.phone}`, b.method === 'pickup' ? 'استلام من خانيونس' : `العنوان: ${b.zone}، ${b.address}`, `موعد الاستلام: ${longDate(b.date)}`, b.notes ? `ملاحظات الاستلام: ${b.notes}` : null, `الدفع: ${b.pay}`,
    ...(n ? ['', '*المناسبة*', n.text, n.a ? `${n.la}: ${n.a}` : 'الأسماء ببعتها هون', n.b ? `${n.lb}: ${n.b}` : null, n.date ? `تاريخ المناسبة: ${longDate(state.event.date)}` : null, n.notes ? `ملاحظات الطباعة: ${n.notes}` : null, state.event.files.length ? 'والصور ببعتها هون' : null] : []), '', sum.pending && !sum.goods ? `*السعر: بدي أعرف سعر التوزيعات${sum.total ? `، والتوصيل ${sum.total} شيكل` : ''}*` : `*المجموع: ${sum.total} شيكل${sum.pending ? ' + المتبقي' : ''}*`].filter(x => x !== null).join('\n');
}
const waLink = t => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(t)}`;
const clear = () => { state.cart = []; state.uid = null; state.event = {}; sure = false; step = 1; store.set('uid', null); store.set('event', {}); saveCart(); };
const OPENED = Date.now();
async function freshCfg() {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 5000);
  try { const m = await (await fetch(`js/config.js?t=${Date.now()}`, { cache: 'no-store', signal: ac.signal })).text(), v = k => new RegExp(k + ": '([^']*)'").exec(m)?.[1]; if (v('endpoint')) cfg.endpoint = v('endpoint'); return v('build') || ''; } catch { return ''; } finally { clearTimeout(t); }
}
/* آخر أسعار من الشيت: أول ما يفتح الموقع، ولما ترجعي عليه، ومع كل خطوة بالطلب، وكل دقيقتين وهو مفتوح */
let got = '', pulled = 0, pulling = null;
const wait = ms => new Promise(ok => setTimeout(ok, ms));
const pull = () => !cfg.endpoint ? Promise.resolve() : pulling ||= (async () => {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 25000);
  try {
    const s = await (await fetch(cfg.endpoint, { cache: 'no-store', signal: ac.signal })).text(), j = JSON.parse(s); if (!j.ok) return;
    const same = s === got, first = !pulled; got = s; pulled = Date.now(); if (!same) { apply(j); store.set('sheet', j); recart(); } if (!same || first) syncPhotos(j, true).catch(() => {});
  } catch { /* نكمّل بآخر أسعار محفوظة */ } finally { clearTimeout(t); pulling = null; }
})();
const stale = ms => { if (Date.now() - pulled > ms) pull(); };
const recart = () => { const d = $('#cart'); if (!d.open || !$('form.kin .tot', d)) return; if (step === 1 && !document.activeElement?.matches('#cart input')) drawCart(); else state.tot?.(); }; // السعر تغيّر والسلة مفتوحة
setInterval(() => { if (document.visibilityState === 'visible') stale(115e3); }, 3e4);
async function send(d) {
  const b = { ...state.buyer, phone: phoneOf(state.buyer.phone), pay: state.buyer.pay || 'بال باي' }, btn = $('button[type=submit]', d), err = $('.err', d), X = `<button class="x" type="button" aria-label="إغلاق">${ICO.x}</button>`;
  const was = sums(b); btn.disabled = true; btn.textContent = 'بنسجّل طلبك…'; await Promise.all([freshCfg(), Date.now() - pulled > 3e4 && Promise.race([pull(), wait(6000)])]);
  const now = sums(b); if (now.total !== was.total || now.pending !== was.pending) { state.tot?.(); btn.disabled = false; btn.textContent = SEND(); err.textContent = `الأسعار تحدّثت هلأ، والمجموع صار ${money(now.total, now.pending)} بدل ${money(was.total, was.pending)}. إذا تمام، اكبسي مرة ثانية.`; err.scrollIntoView({ block: 'center' }); return; }
  if (!cfg.endpoint) { // قبل ربط جوجل: الطلب بينبعت كامل على واتساب
    const f = askNames() && state.event.files.length;
    d.innerHTML = `${X}<div class="kin done"><h2 id="k-title" tabindex="-1">باقي تبعتي الطلب عالواتساب</h2><p>الرسالة جاهزة وفيها كل التفاصيل. الطلب ما بيوصلنا إلا لما تبعتيها.</p>${f ? '<p class="hint">والصور ابعتيها بعد الرسالة بنفس المحادثة.</p>' : ''}<a class="btn" href="${esc(waLink(waText(b)))}" target="_blank" rel="noopener">ابعتي الطلب على واتساب</a><div class="msg">${esc(waText(b)).replace(/\*([^*\n]+)\*/g, '<b>$1</b>')}</div><button class="btn ghost" type="button" data-edit>ارجعي عدّلي</button><button class="del" type="button" data-new>بعتّه، فضّي السلة</button></div>`;
    d.scrollTop = 0; $('[data-edit]', d).onclick = () => drawCart(); $('[data-new]', d).onclick = () => { clear(); d.close(); toast('شكرًا إلك، بنتواصل معك'); }; return;
  }
  btn.disabled = true; btn.textContent = 'بنسجّل طلبك…'; state.uid ||= uid(); store.set('uid', state.uid);
  const ev = askNames() && eventOut(); let photos = ev ? state.event.files : [];
  const items = state.cart.map(l => { const p = byId(l.id), nm = isNamed(p), o = { id: l.bare ? B.no : p.key || p.no || l.id, title: l.bare ? `كرت بس: ${p.n.slice(0, 60)} (${p.no || l.id})` : info(l).n, mode: nm ? 'names' : 'ready', qty: l.qty, fields: nm ? { a: ev.a, b: ev.b, date: ev.date, text: ev.text, notes: [...sayOf(l), ev.notes].filter(Boolean).join('\n') } : { text: l.color ? `اللون: ${tintOf(l.color)[1]}` : '', notes: sayOf(l).join('\n') }, files: nm ? photos : [] }; if (nm) photos = []; return o; });
  const job = { uid: state.uid, body: JSON.stringify({ uid: state.uid, website: $('#b-site', d).value, customer: { ...b, date: showDate(b.date), dateIso: b.date }, items }) };
  const res = await twice(job.body);
  if (!res) await later(job); // النت وقف: الطلب بيكمل عالواتساب، وبينزل بالشيت أول ما يرجع النت
  if (res?.v >= 2) { // شاشة الدفع
    const o = state.order = { id: String(res.orderId), key: job.uid.slice(0, 8), wa: waText(b, res.orderId, res), wallet: b.pay, pid: uid(), ...(res.pending && !res.goods ? { hold: res.total } : {}) }; store.set('order', o); // hold = المجموع قبل ما ينكتب سعر التوزيعات
    say('sent'); clear(); return payView(o, { total: res.total, paid: 0, wait: 0, left: res.total, open: res.pending }, true);
  }
  const wa = waLink(waText(b, res?.orderId, res || undefined));
  d.innerHTML = `${X}<div class="kin done"><h2 id="k-title" tabindex="-1">${res ? 'وصلنا طلبك' : 'باقي تبعتي الطلب عالواتساب'}</h2>${res ? `<p class="no">طلب رقم ${esc(res.orderId)}</p><p>المجموع ${esc(res.total)} شيكل${res.pending ? '، والباقي بنأكده معك' : b.method === 'pickup' ? '' : ' مع التوصيل'}.</p>` : '<p>النت ضعيف عندك. الرسالة جاهزة وفيها كل التفاصيل، ابعتيها وبنكمل معك.</p>'}<p class="hint" data-go>بنحوّلك على واتساب…</p><a class="btn" href="${esc(wa)}" target="_blank" rel="noopener">افتحي واتساب وابعتي الرسالة</a><div class="pay"><p>بعد التأكيد، العربون على ${esc(b.pay)}</p><p><bdi dir="ltr">${esc(cfg.payNumber)}</bdi></p><p>باسم ${esc(cfg.payName)}</p></div></div>`;
  d.scrollTop = 0; say('sent'); clear();
  leave(d, wa);
}
const leave = (d, wa) => setTimeout(() => { if (d.open && $('[data-go]', d)) location.href = wa; $('[data-go]', d)?.remove(); }, 1400);

/* ---------- الدفع: الزبونة بتحوّل من محفظتها، وبتسجّل الحوالة وصورة الإشعار ---------- */
const payUrl = o => `${state.settings.site || location.href.split(/[?#]/)[0]}#pay-${o.id}-${o.key}`;
const payTo = w => w === 'جوال باي' && state.settings.jawwal_number ? String(state.settings.jawwal_number) : cfg.payNumber;
async function openPay(id, key) {
  const d = $('#cart'), X = `<button class="x" type="button" aria-label="إغلاق">${ICO.x}</button>`; if (!d.open) d.showModal();
  d.innerHTML = `${X}<div class="kin done"><h2 id="k-title" tabindex="-1">طلب رقم ${esc(id)}</h2><p class="hint">بنجيب تفاصيل طلبك…</p></div>`; d.scrollTop = 0;
  let s; try { s = await (await fetch(`${cfg.endpoint}?o=${encodeURIComponent(id)}&k=${encodeURIComponent(key)}`)).json(); } catch { /* النت */ }
  if (!d.open) return;
  if (s?.ok) { const mine = state.order?.id === String(id) ? state.order : {}, o = state.order = { wallet: s.wallet, pid: uid(), ...mine, id: String(id), key }; store.set('order', o); return payView(o, s); }
  if (s && state.order?.id === String(id)) { state.order = null; store.set('order', null); }
  d.innerHTML = `${X}<div class="kin done"><h2 id="k-title" tabindex="-1">ما قدرنا نفتح الطلب</h2><p>${s ? 'الرابط مش كامل، أو الطلب مش موجود. افتحي الرابط من رسالتنا مرة ثانية.' : 'النت ضعيف عندك. جرّبي كمان مرة.'}</p>${s ? '' : '<button class="btn" type="button" data-re>جرّبي مرة ثانية</button>'}<a class="btn ghost" href="${esc(waLink(`مرحبا، بدي أسأل عن طلبي رقم ${id}`))}" target="_blank" rel="noopener">راسلينا على واتساب</a></div>`;
  if ($('[data-re]', d)) $('[data-re]', d).onclick = () => openPay(id, key);
}
function payView(o, s, fresh) {
  const d = $('#cart'), X = `<button class="x" type="button" aria-label="إغلاق">${ICO.x}</button>`, off = s.state === 'ملغي', hold = !off && !s.paid && !s.wait && (o.hold === s.total || !s.total), need = !off && !hold && s.left > 0, W = ['بال باي', 'جوال باي'], y = { w: W.includes(o.wallet) ? o.wallet : W[0], all: true, files: [] };
  const row = (t, v, c = '') => `<div${c}><span>${t}</span><span>${v} شيكل</span></div>`;
  const ask = waLink(fresh ? hold ? o.wa : `${o.wa}\n\nبدفع بعدين. رابط تسجيل الحوالة:\n${payUrl(o)}` : `مرحبا، بدي أسأل عن طلبي رقم ${o.id}`);
  d.innerHTML = `${X}<form class="kin payf" novalidate><h2 id="k-title" tabindex="-1">${fresh ? 'وصلنا طلبك' : 'طلبك عنا'}</h2>
    <p class="no">طلب رقم ${esc(o.id)}</p>${hold ? '<p class="hint">ابعتي الطلب على واتساب، وبنرد عليك بالسعر قبل ما تدفعي إشي.</p>' : fresh ? '<p class="hint">حوّلي المبلغ وسجّلي الحوالة هون، أو كملي على واتساب وادفعي بعدين.</p>' : s.state ? `<p class="hint">حالة الطلب: ${esc(s.state)}</p>` : ''}
    <div class="tot">${hold ? `<div><span>سعر التوزيعات</span><span>بنأكده إلك</span></div>${s.total ? row('التوصيل', s.total) : ''}` : s.paid || s.wait ? row('المجموع', s.total) + (s.paid ? row('وصلنا منك', s.paid) : '') + (s.wait ? row('بنفحصه بالمحفظة', s.wait) : '') + row('الباقي', s.left, ' class="all"') : row('المجموع', s.total, ' class="all"')}${s.open && !hold ? '<small>في سعر لسا بدنا نأكده معك على واتساب، زي التوصيل لمنطقتك. بتقدري تحوّلي هالمبلغ هلأ أو تستني ردنا.</small>' : ''}</div>
    ${need ? `<fieldset class="seg"><legend>التحويل على</legend>${W.map(x => `<label><input type="radio" name="w" value="${x}"${x === y.w ? ' checked' : ''}><span>${x}</span></label>`).join('')}</fieldset>
    <div class="acc"><p><bdi dir="ltr"></bdi><small>باسم ${esc(cfg.payName)}</small></p><button type="button" data-copy>انسخي الرقم</button></div>
    <div><p class="lab" id="y-am">كم حوّلتي؟</p><div class="chips wrap" role="group" aria-labelledby="y-am"><button type="button" data-am="1" aria-pressed="true">المبلغ كامل ${s.left}</button><button type="button" data-am="" aria-pressed="false">مبلغ ثاني</button></div><input id="y-a" type="number" inputmode="decimal" min="1" max="${s.left}" aria-label="المبلغ اللي حوّلتيه بالشيكل" placeholder="المبلغ بالشيكل" hidden></div>
    <label>اسم صاحب الحساب اللي حوّلتي منه<input id="y-n" maxlength="80" autocomplete="off" placeholder="زي ما هو بالمحفظة"></label>
    <label>رقم جوال صاحب الحساب<input id="y-p" type="tel" inputmode="tel" maxlength="16" autocomplete="off" dir="ltr" placeholder="059xxxxxxx"></label>
    <div><label class="pick" for="y-f">أضيفي صورة إشعار التحويل</label><input id="y-f" class="vh" type="file" accept="image/*"><div class="thumbs"></div><label class="chk"><input id="y-wa" type="checkbox">ما معي الصورة هلأ، ببعتها على واتساب</label></div>
    <p class="err" role="alert"></p><button class="btn" type="submit">حوّلت المبلغ، سجّلي الحوالة</button><p class="hint">بنفحص المحفظة، وأول ما نتأكد إن المبلغ وصل بنأكدلك وبنبدأ التجهيز.</p>` : hold ? '' : `<p class="soon">${off ? 'هالطلب ملغي. إذا في غلط راسلينا على واتساب.' : s.wait ? 'سجّلنا حوالتك. بنفحص المحفظة وبنأكدلك على واتساب.' : 'وصلنا المبلغ كامل، شكرًا إلك.'}</p>`}
    <a class="btn${hold ? '' : ' ghost'}" href="${esc(ask)}" target="_blank" rel="noopener">${hold && fresh ? 'ابعتي الطلب على واتساب' : fresh ? 'بدفع بعدين، كملي على واتساب' : 'راسلينا على واتساب'}</a></form>`;
  d.scrollTop = 0; $('#k-title', d).focus({ preventScroll: true }); if (!need) return;
  const f = $('form', d), err = $('.err', d), num = () => { $('.acc bdi', d).textContent = payTo(y.w); }; num();
  $$('[name=w]', d).forEach(e => e.onchange = () => { y.w = e.value; num(); });
  $('[data-copy]', d).onclick = async e => { try { await navigator.clipboard.writeText(payTo(y.w).replace(/\s/g, '')); e.target.textContent = 'انتسخ'; } catch { getSelection().selectAllChildren($('.acc bdi', d)); e.target.textContent = 'انسخيه من هون'; } };
  $$('[data-am]', d).forEach(b => b.onclick = () => { y.all = !!b.dataset.am; $$('[data-am]', d).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#y-a', d).hidden = y.all; if (!y.all) $('#y-a', d).focus(); });
  picker($('#y-f', d), $('.thumbs', d), y.files, err, () => { if (y.files.length) $('#y-wa', d).checked = false; }, 1);
  f.addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = ''; const v = i => $(i, d).value.trim(), am = y.all ? s.left : Math.round(+v('#y-a') * 100) / 100, name = v('#y-n'), phone = v('#y-p'), wa1 = $('#y-wa', d).checked;
    const bad = (i, t) => { err.textContent = t; const q = $(i, d); q.focus(); q.scrollIntoView({ block: 'center' }); };
    if (!(am > 0)) return bad('#y-a', 'اكتبي المبلغ اللي حوّلتيه.'); if (am > s.left) return bad('#y-a', `الباقي عليك ${s.left} شيكل بس.`);
    if (name.length < 2) return bad('#y-n', 'اكتبي اسم صاحب الحساب حتى نلاقي الحوالة بالمحفظة.');
    if (!okPhone(phone)) return bad('#y-p', 'رقم الجوال مش كامل. مثال: 0599123456');
    if (!y.files.length && !wa1) return bad('#y-f', 'أضيفي صورة الإشعار، أو علّمي إنك بتبعتيها على واتساب.');
    const btn = $('button[type=submit]', d); btn.disabled = true; btn.textContent = 'بنسجّل الحوالة…';
    const job = { uid: o.pid, body: JSON.stringify({ type: 'pay', uid: o.pid, order: o.id, key: o.key, amount: am, wallet: y.w, name, phone: phoneOf(phone), photo: y.files.length ? 'site' : 'wa', file: y.files[0] || null }) };
    const res = await twice(job.body, j => j.error === 'many' || j.error === 'order');
    if (res?.error) { btn.disabled = false; btn.textContent = 'حوّلت المبلغ، سجّلي الحوالة'; err.textContent = res.error === 'many' ? 'عندك 5 حوالات لسا بنفحصها. استني تأكيدنا أو راسلينا واتساب.' : 'ما لقينا الطلب. راسلينا على واتساب وبنسجّلها إلك.'; return; }
    if (!res) await later(job); o.pid = uid(); store.set('order', o);
    const wa = waLink([fresh ? o.wa : `مرحبا، حوّلت لطلبي رقم ${o.id}`, '', '*الدفع*', `حوّلت ${am} شيكل على ${y.w}`, `من حساب: ${name}`, `جوال صاحب الحساب: ${phoneOf(phone)}`, y.files.length ? (res ? 'صورة الإشعار رفعتها بالموقع' : 'صورة الإشعار ببعتها هون') : 'صورة الإشعار ببعتها هون', am < s.left ? `الباقي: ${Math.round((s.left - am) * 100) / 100} شيكل` : null].filter(x => x !== null).join('\n'));
    d.innerHTML = `${X}<div class="kin done"><h2 id="k-title" tabindex="-1">${res ? 'سجّلنا حوالتك' : 'باقي تبعتي الرسالة عالواتساب'}</h2><p class="no">${am} شيكل</p><p>${res ? `لطلب رقم ${esc(o.id)}. بنفحص المحفظة وبنأكدلك على واتساب.` : 'النت ضعيف عندك. بيانات الحوالة محفوظة وبتوصلنا أول ما يرجع النت، والرسالة جاهزة.'}</p><p class="hint" data-go>بنحوّلك على واتساب…</p><a class="btn" href="${esc(wa)}" target="_blank" rel="noopener">افتحي واتساب وابعتي الرسالة</a></div>`;
    d.scrollTop = 0; leave(d, wa);
  });
}
const payLink = () => { const m = /^#pay-(\d{1,7})-([\w-]{8,40})$/.exec(location.hash); if (!m || !cfg.endpoint) return; history.replaceState(null, '', location.pathname + location.search); openPay(m[1], m[2]); };
addEventListener('hashchange', payLink);
/* رابط الموقع#cards بيفتح تصاميم «كرت بس» مباشرة */
const cardsLink = () => { if (location.hash !== '#cards') return; history.replaceState(null, '', '#shop'); state.kind = 'bare'; state.shown = 16; kinds(); grid(); $('#shop').scrollIntoView(); };
addEventListener('hashchange', cardsLink);
/* تسجيل الطلب بجوجل شيت. نفس رقم الطلب الداخلي بينبعت كل مرة، فما بيتكرر */
const photosSize = s => s.length > 4e5 ? 90000 : 25000;
async function post(body, ms) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  try { const r = await fetch(cfg.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, signal: ac.signal }), j = await r.json(); return j; } catch { return null; } finally { clearTimeout(t); }
}
/* محاولتين، وبعدها منحفظه على الجهاز لحد ما يرجع النت. stop: رد من السيرفر ما بيفيد نعيد بعده */
async function twice(body, stop = () => false) {
  for (const ms of [photosSize(body), 25000]) { const j = await post(body, ms); if (j && (j.ok || stop(j))) return j; }
  return null;
}
const later = async job => store.set('outbox', [...(await store.get('outbox') || []).filter(j => j.uid !== job.uid), job]);
let flushing = false;
async function flush() {
  if (!cfg.endpoint || flushing) return; flushing = true;
  for (const j of await store.get('outbox') || []) { const a = await post(j.body, 60000); if (a && (a.ok || ['missing', 'order', 'many'].includes(a.error))) await store.set('outbox', (await store.get('outbox') || []).filter(x => x.uid !== j.uid)); }
  flushing = false;
}
addEventListener('online', flush);
/* رجعت على الموقع بعد واتساب، أو الصفحة مفتوحة من زمان: منبعت أي طلب معلّق، ومنجيب آخر نسخة */
let checked = OPENED;
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible') return; flush(); stale(8e3);
  if (Date.now() - checked < 3e5 || !cfg.build) return; checked = Date.now();
  const b = await freshCfg(); if (b && b !== cfg.build && !$('dialog[open]')) location.reload();
});
/* نسخة المعاينة: شكلها زي الموقع، بس طلباتها ما بتنزل بالشيت */
if (!cfg.endpoint) { const p = $('#notice'); p.innerHTML = 'هاي نسخة معاينة، والطلب منها ما بيتسجّل. <a href="https://abedalaziz-hmaid.github.io/purity-store/" target="_blank" rel="noopener">افتح الموقع الحقيقي</a>'; p.hidden = false; }
$('#open-cart').addEventListener('click', openCart);
window.PX = Object.assign(window.PX || {}, {
  kit: { store, uid, toast, post: b => twice(b), ver: () => state.ver || 0 }, // لدفتر الذكرى
  open: openItem, cart: openCart, url, item: id => { const p = byId(id); return p && p.on !== false && { n: p.n, price: priceOf(p) }; },
  flash: toast, tray: () => ({ imgs: state.cart.map(l => info(l).img), count: state.cart.reduce((s, l) => s + l.qty, 0), ...sums({ method: 'pickup' }) })
});
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x')) d.close(); }));
/* الصور للعرض: بدون قائمة الحفظ وبدون سحب */
['contextmenu', 'dragstart'].forEach(n => document.addEventListener(n, e => { if (e.target.closest?.('img,canvas,.bx')) e.preventDefault(); }));
/* القسم الحالي بالقائمة */
{
  const L = $$('.top nav a'), S = L.map(x => $(x.hash)), on = new Set(), io = new IntersectionObserver(E => {
    E.forEach(e => on[e.isIntersecting ? 'add' : 'delete'](e.target)); const l = L[S.findLastIndex(x => on.has(x))]; L.forEach(x => x === l ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); if (!l) return;
    const n = l.parentNode; if (n.scrollWidth > n.clientWidth + 4) { const r = l.getBoundingClientRect(), q = n.getBoundingClientRect(); n.scrollBy({ left: r.left + r.width / 2 - q.left - q.width / 2 }); }
  }, { rootMargin: '-18% 0px -78% 0px' }); S.forEach(s => io.observe(s));
}

/* ---------- الأسعار من جوجل شيت (إذا مفعّل) ---------- */
const draw = () => { stock(); chips(); grid(); packs(); photo_(); zones(); calc(); ramForms(); dispatchEvent(new Event('px:prices')); };
const SAYS = [['bday', /ميلاد/], ['ram', /رمضان|عيد/], ['henna', /حن[ةه]/], ['grad', /تخر|خريج|توجيهي|نجاح/], ['baby', /مول|بيبي/], ['groom', /(أهل|اهل|أم|ام) العريس/], ['wed', /فرح|أفراح|افراح|خطوب|زفاف|عرس|زواج/]]; // حتى لو انكتبت المناسبة بالشيت بكلمة قريبة
const occOf = L => [...new Set((L || []).map(t => (cat.occasions.find(([, n]) => n === t.trim()) || SAYS.find(([, r]) => r.test(t)))?.[0]).filter(Boolean))];
function apply(o) {
  const R = o.products || {};
  const N1 = R[B.no]; B.on = !!N1 && N1.on !== false; if (N1) { B.p = +N1.price || 0; B.old = +N1.old || 0; B.min = +N1.min || 0; }
  if (Object.keys(R).length) for (const p of all) {
    const r = R[p.no] || R[p.id]; if (!r) { p.on = false; continue; } p.key = R[p.no] ? p.no : p.id;
    p.n = r.name || p.n; if (r.price >= 0) p.p = +r.price; p.old = +r.old || 0; p.on = r.on !== false; p.bare = /كرت بس/.test(r.kind); if (r.min > 0) p.min = +r.min; if (r.desc) p.d = r.desc; if (p.occ && !p.tint && occOf(r.occ).length) p.occ = occOf(r.occ);
  }
  if (Array.isArray(o.delivery) && o.delivery.length) cat.delivery = o.delivery.map(z => ({ name: String(z.name), price: z.price === null ? null : +z.price }));
  state.pays = o.v >= 2; state.ver = o.v || 1;
  const S = state.settings = o.settings || {}, wa = String(S.whatsapp || '').replace(/\D/g, ''); if (wa.length > 8) cfg.whatsapp = wa; if (S.pay_number) cfg.payNumber = String(S.pay_number); if (S.pay_name) cfg.payName = String(S.pay_name);
  $$('a[href^="https://wa.me/9"]').forEach(a => { a.href = 'https://wa.me/' + cfg.whatsapp; const n = $('bdi', a); if (n) n.textContent = cfg.whatsapp.replace(/^97[02](\d{3})(\d{3})(\d{3})$/, '0$1 $2 $3'); });
  const N = $('#notice'); N.textContent = String(S.notice || '').slice(0, 160); N.hidden = !N.textContent;
  draw();
}
/* منتج انضاف من الشيت: بيدخل على قسمه، وصوره من مجلد «صور المنتجات» */
function addSheet(id, r, pics) {
  const shot = /تصوير/.test(r.sec), pack = shot || /بكج|باكج/.test(r.kind) && !/رمضان/.test(r.sec), k = pack ? 'pack' : /أسماء|اسماء|اسم/.test(r.kind) ? 'names' : 'ready', occ = occOf(r.occ), min = r.min || (k === 'names' ? 10 : 1);
  const p = { id, no: /^N\d+$/.test(id) ? id : '', key: id, n: r.name, k, p: +r.price || 0, old: +r.old || 0, min, def: k === 'names' ? Math.max(30, min) : min, occ: occ.length ? occ : /رمضان/.test(r.sec) ? ['ram'] : ['wed'], img: pics[0], imgs: pics.slice(1), d: r.desc || '', alt: r.name, on: r.on !== false, bare: /كرت بس/.test(r.kind), list: /[،\n]/.test(r.desc || '') ? r.desc.split(/[،\n]/).map(x => x.trim()).filter(Boolean) : [] };
  if (shot) { const m = /(\d+)\s*(?:عبارات|شرايح)/.exec(r.desc || ''), o = p.occ[0]; Object.assign(p, { g: 'photo', tag: (r.occ || [])[0] || '', phr: m ? +m[1] : 0, ev: { grad: 'grad', baby: 'baby', bday: 'bday' }[o] || (/خطوبة/.test((r.occ || []).join()) && !/أفراح|زواج/.test((r.occ || []).join()) ? 'eng' : 'wed') }); }
  const at = byId(id); if (at) return void Object.assign(at, p); (pack ? cat.packs : cat.products).push(p); all.push(p);
}
const pix = new Map(); // رقم الصورة بالدرايف: رابطها بالمتصفح
async function photo(h, had, net) {
  const key = h.id + ':' + h.t; let blob = had?.find(x => x.key === key)?.blob; if (!blob && !net) return null;
  if (!blob) try {
    const j = await (await fetch(`${cfg.endpoint}?img=${encodeURIComponent(h.id)}`)).json(); if (!j.ok) return null;
    const b = await createImageBitmap(await (await fetch(`data:${j.type};base64,${j.data}`)).blob()), z = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(b.width * z); c.height = Math.round(b.height * z);
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); g.font = `700 ${Math.round(c.width * .042)}px Zain,sans-serif`; g.fillStyle = 'rgba(255,255,255,.86)'; g.shadowColor = 'rgba(40,10,25,.6)'; g.shadowBlur = c.width * .008; g.direction = 'ltr'; g.textAlign = 'left'; g.fillText('purity.store2021', c.width * .03, c.height * .975);
    blob = await new Promise(ok => c.toBlob(ok, 'image/webp', .84));
  } catch { return null; }
  if (!pix.has(key)) pix.set(key, URL.createObjectURL(blob)); return { key, blob, src: pix.get(key), n: h.n };
}
/* الصور الجديدة بس: منتج مش بالموقع أصلًا، أو صورة تغيّرت بالدرايف بعد ما انبنى الموقع */
async function syncPhotos(o, net) {
  const had = await store.get('photos') || [], keep = [], own = all.filter(p => !p.sheet); let any = false;
  for (const [id, r] of Object.entries(o.products || {})) {
    if (r.on === false || id === B.no) continue; const at = own.find(p => p.no === id || p.id === id); if (at?.tint) continue; const L = (r.photos || []).filter(h => !at || h.t > cat.built).slice(0, 12); if (!L.length) continue;
    const got = (await Promise.all(L.map(h => photo(h, had, net)))).filter(Boolean); if (!got.length) continue; keep.push(...got.map(({ key, blob }) => ({ key, blob }))); any = true;
    if (at) { const main = got.find(x => x.n === 1); if (main) at.img = main.src; const more = got.filter(x => x.n > 1).map(x => x.src); if (more.length) at.imgs = more; } else { addSheet(id, r, got.map(x => x.src)); byId(id).sheet = true; }
    draw();
  }
  if (net) store.set('photos', keep); return any;
}
(async () => {
  draw(); cardsLink();
  const last = cfg.endpoint && await store.get('sheet'); if (last) { got = JSON.stringify(last); apply(last); await syncPhotos(last, false); } // آخر نسخة محفوظة على الجهاز، بتطلع فورًا
  const [cart, buyer, event, u, fav, tint, order] = await Promise.all(['basket', 'buyer', 'event', 'uid', 'fav', 'tint', 'order'].map(k => store.get(k)));
  if (Array.isArray(cart) && !state.cart.length) state.cart = cart.filter(l => byId(l.id));
  if (buyer) state.buyer = { ...buyer, notes: '', date: buyer.date >= dayPlus(3) ? buyer.date : '' }; if (event) state.event = event; if (u) state.uid = u; if (order && !state.order) state.order = order;
  if (tint) for (const f in state.tint) if (cat.tints.some(t => t[0] === tint[f])) state.tint[f] = tint[f]; paintTint('lay'); paintTint('ram');
  if (Array.isArray(fav) && fav.length && !state.fav.length) { state.fav = fav.filter(byId); chips(); grid(); }
  badge();
  flush(); payLink();
  pull();
})();
addEventListener('claude:export', e => e.detail?.setRows?.('#grid', cat.products.map(p => ({ التوزيعة: p.n, النوع: KIND[p.k], السعر: p.p || 'حسب الطلب', الوصف: p.d }))));
}
