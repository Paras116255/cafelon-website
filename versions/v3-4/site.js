(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;
const rupee = n => n == null ? '—' : '₹' + n.toLocaleString('en-IN');
const esc = s => s.replace(/&/g, '&amp;');
const WA_CAFE = 'https://wa.me/919665144661?text=';
const WA_SALON = 'https://wa.me/91966534461?text=';
const store = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const animated = !!(window.gsap && window.ScrollTrigger && window.Lenis) && !reduce;
const fine = matchMedia('(pointer:fine)').matches;
document.documentElement.classList.add(animated ? 'anim' : 'static');
const page = document.body.dataset.page;

/* ======================= DATA (real menu & salon prices from the original site) ======================= */
// [render background colour, is it dark?] sampled from each Figma AI render
const IMG = {
  cappuccino: ['#462111', 1], 'iced-latte': ['#F09C3C'], 'cold-brew': ['#251108', 1], 'iced-matcha': ['#F5EAD8'],
  'hot-matcha': ['#D9E4BA'], frappe: ['#EFD3AE'], shake: ['#F2BDC3'], 'iced-tea': ['#CDDBB7'],
};
const MENU = [
  { id: 'hot', label: 'Hot Coffee', word: 'Hot', tags: ['Hot', 'Coffee'], img: 'cappuccino', items: [
    ['Espresso Shot (Single / Double)', 119, 149], ['Americano', 179, 209], ['Hazelnut Latte', 199, 229], ['Caramel Latte', 199, 229], ['Irish Latte', 199, 229], ['Vanilla Latte', 199, 229], ['Cappuccino', 179, 209], ['Latte', 179, 209], ['Flat White', 189, 219], ['Affogato', 139, null], ['Caramel Macchiato', 189, 219], ['Cortado', 169, 199], ['Matcha Latte', 209, 239], ['Mocha', 189, 219], ['Hot Chocolate', 199, 229]] },
  { id: 'iced', label: 'Iced Coffee', word: 'Iced', tags: ['Iced', 'Coffee'], img: 'iced-latte', items: [
    ['Iced Americano', 179, 209], ['Iced Latte', 179, 209], ['Iced Hazelnut Latte', 199, 229], ['Iced Caramel Latte', 199, 229], ['Iced Irish Latte', 199, 229], ['Iced Vanilla Latte', 199, 229], ['Iced Cappuccino', 179, 209], ['Iced Mocha', 189, 219], ['Vietnamese Cold Coffee', 189, 219], ['Espresso Matcha Fusion', 219, 249], ['Matcha Cold Foam Latte', 209, 239], ['Ube Honey Latte', 219, 249]] },
  { id: 'brewed', label: 'Brewed', word: 'Brewed', tags: ['Slow', 'Brewed'], img: 'cold-brew', items: [
    ['Cold Brew', 199, 229], ['Ginger Cold Brew', 219, 249], ['Vanilla Cream Cold Brew', 219, 249], ['Tonic Cold Brew', 219, 249], ['Pour Over', null, 299], ['French Press', null, 299], ['Cold Orange Brew', 219, 249], ['Cranberry 2.0', 219, 249], ['Litchi Espresso Fizz', 219, 249]] },
  { id: 'frappe', label: 'Frappé', word: 'Frappé', tags: ['Blended', 'Frappé'], img: 'frappe', items: [
    ['Java Chips Frappé', 219, 249], ['Cold Coffee Frappé', 189, 219], ['Hazelnut Frappé', 209, 239], ['Caramel Frappé', 209, 239], ['Irish Frappé', 209, 239], ['Tiramisu Creamy Frappé', 209, 239], ['Mocha Frappé', 209, 239]] },
  { id: 'shakes', label: 'Shakes', word: 'Shakes', tags: ['Thick', 'Shakes'], img: 'shake', items: [
    ['Mixberry Shake', 229, 259], ['Biscoff Cookies Shake', 219, 249], ['Salted Caramel Shake', 219, 249], ['Cookies & Cream Shake', 229, 259], ['Protein Shake', 229, 259]] },
  { id: 'tea', label: 'Tea', word: 'Tea', tags: ['Iced &', 'Hot Tea'], img: 'iced-tea', items: [
    ['Peach Barrel Iced Tea', 179, 199], ['Yuzu Lemon Iced Tea', 179, 199], ['Rose Petal Iced Tea', 179, 199], ['Mint Mojito Iced Tea', 179, 199], ['Green Honey Tea', null, 129], ['Spiced Chai Latte', null, 149], ['Blue Pea Tea', null, 149], ['Hibiscus Tea', null, 149]] },
];
const CUTS = [['Advanced Haircut', 399, 549], ['Basic Haircut', 100, 350], ['Hair Wash', 50, 250], ['Front Haircut', null, 250], ['Beard Trim', 100, null]];
const SPA = [['Luxury Hair Spa', 1499, 2499], ['Signature Hair Spa', 999, 1499], ['Classic Hair Spa', 799, 1199]];
const FACIALS = [['Bridal Facial', 6500, 'Luxury'], ['Radiant Facial', 4499, 'Luxury'], ['Vitamin C Facial', 3499, 'Signature'], ['Whitening Facial', 2999, 'Signature'], ['Brightening Facial', 2499, 'Signature'], ['Anti-Ageing Facial', 2500, 'Classic'], ['Fairness Facial', 2500, 'Classic'], ['Platinum Facial', 2250, 'Classic'], ['Gold Facial', 2250, 'Classic']];
const LENGTHS = ['Short', 'Up to shoulder', 'Up to mid back', 'Waist & below'];
const TREATMENTS = [
  ['Straightening', [1999, 4500, 6000, 7500]],
  ['Keratin', [2499, 5500, 6500, 9000]],
  ['Olaplex', [1999, 3500, 400, 4500]], // shortcut: ₹400 copied as-is from the old salon page; looks like a typo, confirm with the salon
  ['Kera Smoothing', [3499, 9000, 11000, 14500]],
  ['Botoplex', [null, 5999, 7999, 9999]],
];

/* ======================= COMMON UI ======================= */
const bookBtn = $('.book-toggle'), bookMenu = $('#bookMenu');
const closeBook = () => { bookMenu.hidden = true; bookBtn.setAttribute('aria-expanded', false); };
bookBtn.addEventListener('click', () => { const o = bookMenu.hidden; bookMenu.hidden = !o; bookBtn.setAttribute('aria-expanded', o); });
document.addEventListener('click', e => { if (!e.target.closest('.book')) closeBook(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeBook(); });
const footer = $('.footer'), main = $('main');
new ResizeObserver(() => main.style.setProperty('--fh', footer.offsetHeight + 'px')).observe(footer);

/* ======================= CAFÉ: price list tabs ======================= */
const tabs = $('.tabs'), list = $('.price-list');
function setMenu(i, first) {
  $$('.tab', tabs).forEach((t, j) => t.setAttribute('aria-selected', j === i));
  list.setAttribute('aria-labelledby', 'tab-' + MENU[i].id);
  list.innerHTML = MENU[i].items.map(it => `<li><span class="nm">${esc(it[0])}</span><span class="pr">${rupee(it[1])}</span><span class="pr">${rupee(it[2])}</span></li>`).join('');
  if (animated && !first) gsap.from($$('li', list), { y: 18, opacity: 0, duration: .5, stagger: .025, ease: 'power3.out' });
}
if (tabs) {
  tabs.innerHTML = MENU.map((c, i) => `<button class="tab" role="tab" id="tab-${c.id}" aria-selected="${i === 0}" data-i="${i}">${c.label}</button>`).join('');
  tabs.addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) setMenu(+b.dataset.i); });
  tabs.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const cur = $$('.tab', tabs).findIndex(t => t.getAttribute('aria-selected') === 'true');
    const n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + MENU.length) % MENU.length;
    setMenu(n); $$('.tab', tabs)[n].focus();
  });
  setMenu(0, true);
}

/* ======================= CAFÉ: henrietta-style shelves ======================= */
const show = $('.show');
let setShow = () => {}, showIdx = -1;
if (show) {
  const showImgs = $('.show-imgs', show);
  // cut-outs keyed from each render's flat background (ffmpeg colorkey), so the giant word reads behind the drink
showImgs.innerHTML = MENU.map(c => `<div class="ph" data-key="${c.img}"><img src="assets/cut-${c.img}.webp" alt="${c.label}" loading="lazy"></div>`).join('');
  let showTl;
  setShow = i => {
    if (i === showIdx) return;
    const prev = showIdx; showIdx = i;
    const c = MENU[i], [bg, dark] = IMG[c.img], phs = $$('.ph', showImgs);
    const apply = () => {
      show.style.setProperty('--bg', bg); show.style.setProperty('--fg', dark ? '#F5F0E3' : '#0F3B2A');
      $('.show-i').textContent = String(i + 1).padStart(2, '0');
      $$('.show-word span').forEach(sp => sp.textContent = c.word);
      $('.show-tags').innerHTML = c.tags.map(t => `<span class="tag">${t}</span>`).join('');
      $('.show-line').innerHTML = c.items.slice(0, 3).map(it => `${esc(it[0])} ${rupee(it[1] ?? it[2])}`).join(' · ') + ' · <a href="#prices">See all prices</a>';
    };
    if (!animated || prev < 0) {
      apply();
      if (animated) gsap.set(phs, { autoAlpha: j => j === i ? 1 : 0 }); else phs.forEach((p, j) => p.classList.toggle('on', j === i));
      return;
    }
    // old drink leaves, a circle of the new colour wipes in, then the new drink lands on its matching ground
    if (showTl) showTl.progress(1).kill();
    const dir = prev < i ? 1 : -1, wipe = $('.show-wipe', show);
    showTl = gsap.timeline()
      .to(phs[prev], { autoAlpha: 0, yPercent: -25 * dir, rotate: -10 * dir, scale: .88, duration: .35, ease: 'power2.in' }, 0)
      .to('.show-tags, .show-line, .show-word', { opacity: 0, duration: .25 }, 0)
      .set(wipe, { backgroundColor: bg }, 0)
      .fromTo(wipe, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: .65, ease: 'power3.inOut' }, .1)
      .add(apply, .75)
      .set(wipe, { clipPath: 'circle(0% at 50% 50%)' }, .76)
      .fromTo(phs[i], { autoAlpha: 0, yPercent: 35 * dir, rotate: 12 * dir, scale: .85 }, { autoAlpha: 1, yPercent: 0, rotate: 0, scale: 1, duration: 1.1, ease: 'expo.out' }, .55)
      .fromTo('.show-word', { opacity: 0 }, { opacity: 1, duration: .4 }, .76)
      .fromTo($$('.show-word span'), { yPercent: 18 * dir }, { yPercent: 0, duration: .9, ease: 'expo.out' }, .76)
      .fromTo('.show-tags .tag', { opacity: 0, y: 20, rotate: 0 }, { opacity: 1, y: 0, rotate: (k) => k ? 2 : -3, duration: .6, stagger: .08, ease: 'back.out(2)' }, .8)
      .fromTo('.show-tags, .show-line', { opacity: 0 }, { opacity: 1, duration: .4 }, .8);
  };
  setShow(0);
}

/* ======================= CAFÉ: anatomy of your cup (build a drink) ======================= */
const STEPS = [
  { key: 'base', t: 'Base', opts: [['espresso', 'Espresso'], ['coldbrew', 'Cold brew'], ['matcha', 'Matcha']] },
  { key: 'milk', t: 'Milk', opts: [['dairy', 'Dairy'], ['oat', 'Oat', '+₹50'], ['almond', 'Almond', '+₹50'], ['soy', 'Soy', '+₹50'], ['none', 'No milk']] },
  { key: 'flavour', t: 'Flavour', opts: [['none', 'Plain'], ['hazelnut', 'Hazelnut'], ['caramel', 'Caramel'], ['vanilla', 'Vanilla'], ['irish', 'Irish']] },
  { key: 'temp', t: 'Hot / iced', opts: [['iced', 'Iced'], ['hot', 'Hot']] },
  { key: 'finish', t: 'Finish', opts: [['none', 'As it is'], ['foam', 'Milk foam'], ['shot', 'Extra shot', '+₹30'], ['icecream', 'Ice cream', '+₹40']] },
];
const choice = { base: 'espresso', milk: 'dairy', flavour: 'hazelnut', temp: 'iced', finish: 'none' };
let size = 0, active = -1;
const labelOf = (k, v) => STEPS.find(s => s.key === k).opts.find(o => o[0] === v)[1];
const isIced = () => choice.temp === 'iced' || choice.base === 'coldbrew';
const drinkKey = () => choice.base === 'coldbrew' ? 'cold-brew' : choice.base === 'matcha' ? (isIced() ? 'iced-matcha' : 'hot-matcha') : (isIced() ? 'iced-latte' : 'cappuccino');
function resolve() {
  const c = choice, iced = isIced(), F = c.flavour === 'none' ? '' : labelOf('flavour', c.flavour);
  let name, price, lines = [];
  if (c.base === 'espresso') {
    if (c.milk === 'none') { name = iced ? 'Iced Americano' : 'Americano'; price = [179, 209]; if (F) lines.push([F + ' syrup', 40]); }
    else if (!F) { name = iced ? 'Iced Latte' : 'Latte'; price = [179, 209]; }
    else { name = (iced ? 'Iced ' : '') + F + ' Latte'; price = [199, 229]; }
  } else if (c.base === 'coldbrew') {
    if (c.flavour === 'vanilla' && c.milk !== 'none') { name = 'Vanilla Cream Cold Brew'; price = [219, 249]; }
    else { name = 'Cold Brew'; price = [199, 229]; if (F) lines.push([F + ' syrup', 40]); }
  } else {
    name = iced ? 'Matcha Cold Foam Latte' : 'Matcha Latte'; price = [209, 239]; if (F) lines.push([F + ' syrup', 40]);
  }
  if (['oat', 'almond', 'soy'].includes(c.milk)) lines.push([labelOf('milk', c.milk) + ' milk', 50]);
  if (c.finish === 'shot') lines.push(['Extra espresso shot', 30]);
  if (c.finish === 'icecream') lines.push(['Ice cream', 40]);
  return { name, base: price[size], lines };
}
// self-check: menu matching stays tied to real menu items
console.assert((() => { const s = { ...choice }; Object.assign(choice, { base: 'coldbrew', milk: 'oat', flavour: 'vanilla', temp: 'hot', finish: 'none' }); const r = resolve(); Object.assign(choice, s); return r.name === 'Vanilla Cream Cold Brew' && r.lines[0][1] === 50; })(), 'anatomy resolve');

const anat = $('.anat');
let setActive = () => {};
if (anat) {
  const li = (s, i) => `<li data-step="${i}"><span class="n">0${i + 1}</span><span class="t">${s.t}</span><span class="v hand"></span></li>`;
  $('.anat-l').innerHTML = STEPS.slice(0, 3).map((s, i) => li(s, i)).join('');
  $('.anat-r').innerHTML = STEPS.slice(3).map((s, i) => li(s, i + 3)).join('');
  $('.anat-imgs').innerHTML = ['iced-latte', 'cappuccino', 'cold-brew', 'iced-matcha', 'hot-matcha'].map(k => `<img src="assets/${k}.jpg" alt="" data-key="${k}">`).join('');
  const chips = $('.anat-chips');
  const renderChips = () => {
    const s = STEPS[Math.max(active, 0)];
    chips.setAttribute('aria-label', s.t);
    chips.innerHTML = s.opts.map(o => `<button type="button" class="chip" data-k="${s.key}" data-v="${o[0]}" aria-pressed="${choice[s.key] === o[0]}"${s.key === 'temp' && o[0] === 'hot' && choice.base === 'coldbrew' ? ' disabled' : ''}>${o[1]}${o[2] ? ` <small>${o[2]}</small>` : ''}</button>`).join('');
  };
  const update = (animate) => {
    const r = resolve();
    $('.ticket-name').textContent = r.name;
    $('.ticket-sum').textContent = rupee(r.base + r.lines.reduce((s, l) => s + l[1], 0));
    const extras = r.lines.map(l => l[0].toLowerCase()).join(', ');
    $('.ticket-cta').href = WA_CAFE + encodeURIComponent(`Hi Cafelon Café! I'd like to order: ${r.name} (${size ? 350 : 250} ml)${extras ? ' with ' + extras : ''}.`);
    STEPS.forEach((s, i) => { $(`.anat-list li[data-step="${i}"] .v`).textContent = choice[s.key] === 'none' && s.key === 'milk' ? 'Black' : labelOf(s.key, choice[s.key]); });
    const key = drinkKey();
    $$('.anat-imgs img').forEach(im => {
      const on = im.dataset.key === key;
      if (on && !im.classList.contains('on') && animated && animate) gsap.fromTo(im, { scale: 1.7, rotate: 14 }, { scale: 1.4, rotate: 0, duration: 1, ease: 'expo.out' });
      im.classList.toggle('on', on);
    });
  };
  setActive = i => {
    if (i === active) return;
    active = i;
    $$('.anat-list li').forEach(el => el.classList.toggle('on', +el.dataset.step === i));
    renderChips();
    if (animated) {
      gsap.fromTo('.anat-burst', { rotate: '-=40' }, { rotate: '+=40', duration: 1, ease: 'expo.out' });
      gsap.from('.anat-chips .chip', { y: 14, opacity: 0, duration: .45, stagger: .04, ease: 'power3.out' });
    }
  };
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b || b.disabled) return;
    choice[b.dataset.k] = b.dataset.v;
    if (b.dataset.k === 'base' && b.dataset.v === 'coldbrew') choice.temp = 'iced';
    $$('.chip', chips).forEach(ch => ch.setAttribute('aria-pressed', choice[ch.dataset.k] === ch.dataset.v));
    update(true);
    if (animated) gsap.fromTo(b, { scale: .88 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
  });
  $('.size').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    size = +b.dataset.size;
    $$('.size button').forEach(x => x.setAttribute('aria-pressed', x === b));
    update();
  });
  update(); setActive(0);
}

/* ======================= SALON: tables + hair length ======================= */
const ptable = rows => '<thead><tr><th>Service</th><th>Men</th><th>Women</th></tr></thead><tbody>' +
  rows.map(r => `<tr><td>${r[0]}</td><td>${rupee(r[1])}</td><td>${rupee(r[2])}</td></tr>`).join('') + '</tbody>';
if ($('[data-table="cuts"]')) {
  $('[data-table="cuts"]').innerHTML = ptable(CUTS);
  $('[data-table="spa"]').innerHTML = ptable(SPA);
  $('.facials').innerHTML = FACIALS.map(f => `<li><span>${f[0]}<span class="tier">${f[2]}</span></span><span>${rupee(f[1])}</span></li>`).join('');
}
const range = $('#lenRange');
let renderHair = () => {};
if (range) {
  const lenPh = $('.length-ph');
  const CUT_Y = [.22, .35, .58, .86]; // hair length lines as a fraction of the photo height
  let treat = 1;
  $('.treat-chips').innerHTML = TREATMENTS.map((t, i) => `<button type="button" class="chip" data-t="${i}" aria-pressed="${i === treat}">${t[0]}</button>`).join('');
  renderHair = () => {
    const v = +range.value, i = Math.min(2, Math.floor(v)), idx = Math.round(v);
    lenPh.style.setProperty('--cut', (lerp(CUT_Y[i], CUT_Y[i + 1], v - i) * 100) + '%');
    range.style.setProperty('--p', (v / 3 * 100) + '%');
    range.setAttribute('aria-valuetext', LENGTHS[idx]);
    const [tn, prices] = TREATMENTS[treat], pr = prices[idx];
    $('.lp-treat').textContent = tn; $('.lp-len').textContent = LENGTHS[idx]; $('.len-label').textContent = LENGTHS[idx];
    $('.lp-value').textContent = pr == null ? 'Ask us' : rupee(pr);
    $('.lp-cta').href = WA_SALON + encodeURIComponent(`Hi Cafelon Salon! I'd like to book ${tn} (${LENGTHS[idx].toLowerCase()} hair).`);
  };
  range.addEventListener('input', renderHair);
  range.addEventListener('change', () => {
    const to = Math.round(+range.value);
    if (animated) gsap.to(range, { value: to, duration: .35, ease: 'power2.out', onUpdate: renderHair });
    else { range.value = to; renderHair(); }
  });
  $('.treat-chips').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    treat = +b.dataset.t;
    $$('.treat-chips .chip').forEach(x => x.setAttribute('aria-pressed', x === b));
    renderHair();
    if (animated) gsap.fromTo('.lp-value', { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: 'expo.out' });
  });
  renderHair();
}

/* ---------- HOME: café | salon split. Salon panel is clipped by a living sine wave; the same path is the yellow line ---------- */
const split = (() => {
  const stage = $('.split-stage');
  if (!stage) return null;
  const salon = $('.split-salon', stage), wave = $('.split-wave', stage), shade = $('.split-shade', stage);
  const s = { base: animated ? .72 : .5, lean: 0, leanTo: 0, p: 0, reveal: animated ? 0 : 1 };
  let W = 0, H = 0, vertical = true;
  const size = () => { W = stage.clientWidth; H = stage.clientHeight; vertical = W > 760; };
  const draw = (t = 0) => {
    size(); // read before writing, so no layout thrash; keeps up with resizes and pin changes
    s.lean += (s.leanTo - s.lean) * .06;
    const len = vertical ? H : W, span = vertical ? W : H;
    const amp = Math.min(70, span * .05), ph = t * .9 + s.p * 7;
    const at = u => {
      const k = u / len, e = Math.min(1, Math.max(0, k) * 5); // calm (and no hover lean) at the top so it meets the idea thread exactly
      const v = (s.base + s.lean * e) * span + e * (amp * Math.sin(k * Math.PI * 2.2 + ph) + amp * .4 * Math.sin(k * Math.PI * 5 - ph * .7));
      return vertical ? [v, u] : [u, v];
    };
    const end = -40 + s.reveal * (len + 80), all = [], drawn = []; // the yellow line pours down as the card arrives
    const stop = Math.min(end, vertical ? H * .96 - 14 : len + 40); // line ends inside the card's bottom edge
    for (let u = -40; u <= len + 40; u += 16) { all.push(at(u)); if (u < stop) drawn.push(at(u)); }
    drawn.push(at(stop));
    const d = pts => 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L');
    const line = d(drawn);
    wave.setAttribute('d', line); shade.setAttribute('d', line);
    // salon owns the right side (desktop) or the bottom (phone), along the whole wave
    salon.style.clipPath = 'path("' + d(all) + (vertical ? 'L' + (W + 60) + ' ' + (H + 40) + 'L' + (W + 60) + ' -40Z' : 'L' + (W + 40) + ' ' + (H + 60) + 'L-40 ' + (H + 60) + 'Z') + '")';
  };
  draw();
  addEventListener('resize', () => draw());
  return { stage, s, draw };
})();

/* ---------- HOME: pick your pair (a drink + a salon service, real prices from the menus above) ---------- */
const pair = $('.pair') && (() => {
  const find = (rows, name) => { const r = rows.find(x => x[0] === name); if (!r) throw new Error('pair: no price for ' + name); return r; };
  const drinkRows = MENU.flatMap(m => m.items);
  const DRINKS = [['Cappuccino', 'cappuccino'], ['Iced Hazelnut Latte', 'iced-latte'], ['Cold Brew', 'cold-brew'], ['Java Chips Frappé', 'frappe'], ['Mixberry Shake', 'shake'], ['Peach Barrel Iced Tea', 'iced-tea']]
    .map(([n, img]) => [n, find(drinkRows, n)[1], img]);
  const SERVICES = [['Advanced Haircut', find(CUTS, 'Advanced Haircut')[1], 'scissors-hair'], ['Classic Hair Spa', find(SPA, 'Classic Hair Spa')[1], 'hair-spa'], ['Signature Hair Spa', find(SPA, 'Signature Hair Spa')[1], 'hair-spa'],
    ['Brightening Facial', find(FACIALS, 'Brightening Facial')[1], 'facial'], ['Keratin', find(TREATMENTS, 'Keratin')[1][0], 'hair-dryer']];
  const pick = { drink: 0, service: 0 }, lists = { drink: DRINKS, service: SERVICES };
  const render = (kind, swap) => {
    const d = DRINKS[pick.drink], v = SERVICES[pick.service];
    $$('[data-pick] button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === pick[b.parentElement.dataset.pick])));
    $('.pair-lines').innerHTML = `<li><span>${d[0]}</span><span>${rupee(d[1])}</span></li><li><span>${v[0]}</span><span>${rupee(v[1])}</span></li>`;
    $('.pair-sum').textContent = rupee(d[1] + v[1]);
    $('.pair-cta').href = WA_SALON + encodeURIComponent(`Hi Cafelon! I'd like to book a ${v[0]}, with a ${d[0]} while I wait.`);
    const img = $(kind === 'drink' ? '.pair-drink' : '.pair-service'), src = 'assets/cut-' + (kind === 'drink' ? d[2] : v[2]) + '.webp';
    if (!swap || img.getAttribute('src') === src) return;
    if (!animated) { img.src = src; return; }
    gsap.to(img, { y: 40, opacity: 0, scale: .9, duration: .2, ease: 'power2.in', onComplete: () => { img.src = src; gsap.fromTo(img, { y: -50, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .6, ease: 'back.out(1.8)', clearProps: 'transform' }); } });
  };
  $$('[data-pick]').forEach(g => {
    const kind = g.dataset.pick;
    g.innerHTML = lists[kind].map((x, i) => `<button type="button" data-i="${i}" aria-pressed="false">${x[0]}<span class="pr">${rupee(x[1])}</span></button>`).join('');
    g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pick[kind] = +b.dataset.i; render(kind, true); });
  });
  render();
  return true;
})();

/* ======================= no-motion fallbacks ======================= */
if (!animated) {
  if (show) {
    $('.show-prev').addEventListener('click', () => setShow((showIdx + MENU.length - 1) % MENU.length));
    $('.show-next').addEventListener('click', () => setShow((showIdx + 1) % MENU.length));
  }
  if (anat) $$('.anat-list li').forEach(el => el.addEventListener('click', () => setActive(+el.dataset.step)));
  const ld = $('.loader'); if (ld) ld.remove();
  return;
}

/* ======================= MOTION ======================= */
gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis({ lerp: .09 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
const nav = $('.nav');
lenis.on('scroll', ({ direction, scroll }) => nav.classList.toggle('hide', direction === 1 && scroll > 300));
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = a.getAttribute('href'); if (t.length < 2) return;
  e.preventDefault(); closeBook(); lenis.scrollTo(t === '#top' ? 0 : t, { duration: 1.6 });
}));

// --- page curtain: a forest panel covers on leave, lifts on arrival ---
const curtain = $('.curtain');
const arrivedByLink = store.get('cafelon-nav') === '1';
store.set('cafelon-nav', '0');
if (arrivedByLink && !$('.loader')) {
  gsap.set(curtain, { autoAlpha: 1, yPercent: 0 });
  gsap.to(curtain, { yPercent: -100, duration: .9, ease: 'expo.inOut', delay: .1, onComplete: () => gsap.set(curtain, { autoAlpha: 0 }) });
}
$$('a[href$=".html"]').forEach(a => a.addEventListener('click', e => {
  if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); closeBook();
  store.set('cafelon-nav', '1');
  gsap.fromTo(curtain, { autoAlpha: 1, yPercent: 100 }, { yPercent: 0, duration: .7, ease: 'expo.inOut', onComplete: () => { location.href = a.href; } });
}));
addEventListener('pageshow', e => { if (e.persisted) gsap.set(curtain, { autoAlpha: 0 }); });

// --- cursor: scissors where we talk coffee, a coffee bean where we talk salon (mouse only) ---
if (fine) {
  const cur = $('.cursor');
  document.documentElement.classList.add('has-cursor');
  const qx = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3.out' }), qy = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3.out' });
  addEventListener('pointermove', e => {
    qx(e.clientX); qy(e.clientY);
    // scissors only over salon content; a coffee bean everywhere else
    cur.classList.add('on');
    cur.dataset.type = e.target.closest && e.target.closest('[data-cursor="scissors"]') ? 'scissors' : 'bean';
    cur.classList.toggle('hot', !!(e.target.closest && e.target.closest('a, button, input, label')));
  });
  document.documentElement.addEventListener('pointerleave', () => cur.classList.remove('on'));
  addEventListener('pointerdown', () => { cur.classList.add('snip'); setTimeout(() => cur.classList.remove('snip'), 220); });
}

// --- shared reveals ---
$$('[data-reveal]').forEach(el => gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
$$('.closer h2, .prices-head, .length-ui h2, .strip-title, .v-hero h1').forEach(el => gsap.from(el, { y: 70, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
gsap.from('.footer-word', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: main, start: 'bottom bottom', end: () => '+=' + footer.offsetHeight, scrub: true } });

/* ---------- HOME ---------- */
if ($('.hero')) {
  const firstVisit = store.get('cafelon-loaded') !== '1';
  store.set('cafelon-loaded', '1');
  const counter = { v: 0 };
  const thread = $('.hero .thread path'), threadLen = thread.getTotalLength();
  gsap.set(thread, { strokeDasharray: threadLen, strokeDashoffset: threadLen });
  gsap.set('.track', { xPercent: -50 });
  const intro = gsap.timeline({ paused: true });
  if (firstVisit) {
    lenis.stop();
    // shape-changer: bean -> scissors -> cup -> hair dryer while the counter runs
    const ldPath = $('.ld-shape path'), SHAPES = ['M57.1 68.3L55.9 70.9L55.2 73.8L55.0 76.7L55.4 79.6L56.4 82.4L58.0 84.9L59.9 87.1L62.3 88.9L64.9 90.1L67.8 90.8L70.7 91.0L73.6 90.6L76.4 89.6L78.9 88.0L81.1 86.1L82.9 83.7L83.9 81.7L84.6 79.3L85.0 77.1L85.0 74.9L84.6 72.7L83.9 70.3L82.9 68.3L81.6 66.5L79.8 64.6L78.0 63.3L76.1 62.3L73.6 61.4L71.1 61.0L68.9 61.0L66.7 61.4L64.3 62.1L55.8 51.2L86.0 6.0L81.0 4.0L50.0 43.8L19.0 4.0L14.0 6.0L44.2 51.2L35.7 62.1L33.3 61.4L30.7 61.0L28.2 61.1L26.0 61.5L23.9 62.3L21.7 63.5L19.7 65.1L18.2 66.8L16.8 68.9L15.9 70.9L15.3 73.1L15.0 75.6L15.2 78.2L15.6 80.4L16.6 82.7L17.7 84.6L19.4 86.6L21.1 88.0L23.3 89.4L25.6 90.4L28.2 90.9L30.7 91.0L33.3 90.6L35.7 89.9L38.0 88.7L40.3 86.9L42.0 84.9L43.6 82.4L44.7 78.9L45.0 75.3L44.4 71.6L42.8 68.2L44.0 69.0L50.0 60.0L56.0 69.0ZM38.0 76.8L37.7 78.3L37.1 79.8L36.2 81.1L35.1 82.2L33.8 83.1L32.3 83.7L30.8 84.0L29.2 84.0L27.7 83.7L26.2 83.1L24.9 82.2L23.8 81.1L22.9 79.8L22.3 78.3L22.0 76.8L22.0 75.2L22.3 73.7L22.9 72.2L23.8 70.9L24.9 69.8L26.2 68.9L27.7 68.3L29.2 68.0L30.8 68.0L32.3 68.3L33.8 68.9L35.1 69.8L36.2 70.9L37.1 72.2L37.7 73.7L38.0 75.2ZM78.0 76.8L77.7 78.3L77.1 79.8L76.2 81.1L75.1 82.2L73.8 83.1L72.3 83.7L70.8 84.0L69.2 84.0L67.7 83.7L66.2 83.1L64.9 82.2L63.8 81.1L62.9 79.8L62.3 78.3L62.0 76.8L62.0 75.2L62.3 73.7L62.9 72.2L63.8 70.9L64.9 69.8L66.2 68.9L67.7 68.3L69.2 68.0L70.8 68.0L72.3 68.3L73.8 68.9L75.1 69.8L76.2 70.9L77.1 72.2L77.7 73.7L78.0 75.2ZM52.6 47.6L52.4 48.6L51.8 49.4L50.9 49.9L49.9 50.1L48.9 49.9L48.1 49.3L47.6 48.4L47.4 47.4L47.6 46.4L48.2 45.6L49.1 45.1L50.1 44.9L51.1 45.1L51.9 45.7L52.4 46.6Z', 'M38.8 31.0L39.8 29.4L40.5 27.7L40.7 26.0L40.6 24.5L39.9 22.6L38.9 21.2L34.8 16.3L33.9 14.6L33.9 13.4L34.2 12.6L36.9 9.2L37.2 8.2L37.1 7.2L36.5 6.3L35.6 5.8L34.7 5.8L33.3 6.5L31.2 9.0L30.2 10.6L29.4 12.5L29.3 14.0L29.4 15.5L30.1 17.4L31.1 18.8L35.2 23.7L36.1 25.4L36.1 26.6L35.8 27.4L32.9 31.1L32.8 32.2L33.1 33.2L34.2 34.1L35.8 34.1L36.6 33.6ZM54.8 31.0L55.8 29.4L56.5 27.7L56.7 26.0L56.6 24.5L55.9 22.6L54.9 21.2L50.8 16.3L49.9 14.6L49.9 13.4L50.2 12.6L52.9 9.2L53.2 8.2L53.1 7.2L52.5 6.3L51.6 5.8L50.7 5.8L49.3 6.5L47.2 9.0L46.2 10.6L45.4 12.5L45.3 14.0L45.4 15.5L46.1 17.4L47.1 18.8L51.2 23.7L52.1 25.4L52.1 26.6L51.8 27.4L48.9 31.1L48.8 32.2L49.1 33.2L50.2 34.1L51.8 34.1L52.6 33.6ZM83.9 52.8L83.6 51.1L83.0 49.1L82.0 47.3L80.7 45.7L78.9 44.2L76.6 42.9L74.1 42.2L71.6 42.0L72.0 40.0L18.0 40.0L24.0 72.0L24.4 72.0L25.2 73.4L26.5 74.7L29.0 76.5L32.5 78.0L36.5 79.2L24.4 80.0L14.5 81.4L10.9 82.3L8.5 83.4L7.2 84.3L7.0 84.8L7.1 85.4L8.0 86.4L9.9 87.3L12.7 88.2L16.8 89.0L27.1 90.3L39.4 90.9L52.4 90.9L64.0 90.2L74.0 88.9L77.9 88.0L80.6 87.1L82.6 85.9L83.0 85.2L82.9 84.6L81.5 83.4L78.5 82.2L74.0 81.1L68.1 80.2L61.2 79.6L53.5 79.2L56.7 78.3L59.6 77.2L62.1 75.8L64.0 74.3L65.6 72.0L66.0 72.0L67.3 65.0L70.5 65.9L73.8 65.9L77.1 64.8L79.8 63.1L81.8 60.9L83.2 58.3L83.9 55.5ZM70.7 48.1L73.0 48.1L75.2 48.9L76.9 50.5L77.9 52.7L77.9 55.0L77.1 57.2L75.5 58.9L73.3 59.9L70.8 59.9L68.5 58.8L70.5 48.2Z', 'M44.4 16.6L41.9 15.5L38.8 14.5L35.6 14.1L32.9 14.0L30.2 14.3L27.6 14.9L25.1 15.9L22.2 17.4L19.6 19.3L17.7 21.2L15.7 23.8L14.3 26.1L13.3 28.6L12.4 31.7L12.0 34.9L12.1 37.6L12.8 41.9L14.1 45.4L16.0 48.7L18.8 51.9L22.2 54.6L25.6 56.3L29.7 57.6L33.8 58.0L43.1 93.0L44.3 94.8L45.9 96.3L48.3 97.3L50.5 97.5L53.3 96.7L55.6 95.0L57.1 92.4L57.5 89.5L48.4 54.3L84.0 50.0L84.0 54.0L92.0 54.0L92.0 18.0L84.0 18.0L84.0 22.0L45.8 17.4ZM43.0 36.4L42.7 38.2L42.1 39.8L41.2 41.4L40.0 42.7L38.6 43.7L37.0 44.5L35.3 44.9L33.6 45.0L31.8 44.7L30.2 44.1L28.6 43.2L27.3 42.0L26.3 40.6L25.5 39.0L25.1 37.3L25.0 35.6L25.3 33.8L25.9 32.2L26.8 30.6L28.0 29.3L29.4 28.3L31.0 27.5L32.7 27.1L34.4 27.0L36.2 27.3L37.8 27.9L39.4 28.8L40.7 30.0L41.7 31.4L42.5 33.0L42.9 34.7Z'];
    intro.to(counter, { v: 100, duration: 2.3, ease: 'power1.inOut', onUpdate: () => { $('.ld-n span').textContent = String(Math.round(counter.v)).padStart(3, '0'); } });
    if (window.MorphSVGPlugin) {
      gsap.registerPlugin(MorphSVGPlugin);
      SHAPES.forEach((d, i) => intro.to(ldPath, { morphSVG: { shape: d, type: 'rotational' }, duration: .45, ease: 'expo.inOut' }, .3 + i * .62)
        .fromTo('.ld-shape', { rotation: 0, scale: 1 }, { rotation: i % 2 ? 8 : -8, scale: 1.08, duration: .22, yoyo: true, repeat: 1, ease: 'power2.out' }, '<'));
    }
    intro.to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, 2.4);
  } else {
    $('.loader').remove();
    if (arrivedByLink) { gsap.set(curtain, { autoAlpha: 1, yPercent: 0 }); intro.to(curtain, { yPercent: -100, duration: .9, ease: 'expo.inOut', onComplete: () => gsap.set(curtain, { autoAlpha: 0 }) }); }
  }
  intro.from('.row', { yPercent: 110, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out' }, firstVisit ? '-=.45' : .2)
    .to(thread, { strokeDashoffset: threadLen * .45, duration: 1.8, ease: 'power2.inOut' }, '<')
    .from('.obj img', { scale: .4, opacity: 0, rotate: -60, duration: 1.3, stagger: .08, ease: 'back.out(1.6)' }, '<.3')
    .from('.script', { opacity: 0, y: 20, duration: .8, ease: 'power3.out' }, '<.4')
    .from('.hero-foot > *', { opacity: 0, y: 20, duration: .8, stagger: .08, ease: 'power3.out' }, '<')
    .add(() => { const l = $('.loader'); if (l) l.remove(); lenis.start(); }, '-=1.2');
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]).then(() => { ScrollTrigger.refresh(); intro.play(); });

  gsap.to('.obj-bean img', { y: -14, rotation: 6, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 3 });
  gsap.to('.obj-scissors img', { y: 12, rotation: -5, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 3.2 });
  gsap.to('.obj-bean2 img, .obj-bean3 img', { y: -10, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 3.4 });
  if (fine) {
    const layers = [['.obj-bean2 img', -10], ['.rows > span', -8], ['.obj-bean img', 22], ['.obj-scissors img', 30], ['.obj-bean3 img', 60]]
      .map(([s, d]) => [gsap.quickTo(s, 'x', { duration: 1, ease: 'power3.out' }), d]);
    $('.hero').addEventListener('pointermove', e => { const m = e.clientX / innerWidth - .5; layers.forEach(([q, d]) => q(m * d)); });
  }
  // rows slide apart, CAFE + SALON -> CAFÉLON, objects tumble, the yellow thread keeps drawing (fromTo only: safe with invalidateOnRefresh)
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=160%', pin: true, scrub: 1, invalidateOnRefresh: true } })
    .fromTo('.hero-hint', { opacity: 1 }, { opacity: 0, duration: .05, immediateRender: false }, 0)
    .fromTo('.r1 .track', { xPercent: -50, x: 0 }, { xPercent: -50, x: () => -innerWidth * .35, duration: 1, ease: 'none' }, 0)
    .fromTo('.r2 .track', { xPercent: -50, x: 0 }, { xPercent: -50, x: () => innerWidth * .04, duration: 1, ease: 'none' }, 0)
    .fromTo('.r3 .track', { xPercent: -50, x: 0 }, { xPercent: -50, x: () => innerWidth * .35, duration: 1, ease: 'none' }, 0)
    .fromTo('.w-plus', { maxWidth: '1em', rotate: 0, scale: 1, opacity: 1 }, { maxWidth: '0em', marginLeft: 0, marginRight: 0, rotate: 180, scale: 0, opacity: 0, duration: .2, ease: 'power2.in' }, .05)
    .fromTo('.w-sa span', { yPercent: 0, rotate: 0, opacity: 1 }, { yPercent: 260, rotate: i => i ? 28 : -34, opacity: 0, duration: .24, stagger: .05, ease: 'power2.in' }, .08)
    .fromTo('.w-sa', { maxWidth: '1.6em' }, { maxWidth: '0em', duration: .2, ease: 'power3.inOut' }, .16)
    .fromTo('.w-acc', { yPercent: -500, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .12, ease: 'back.out(2.5)' }, .26)
    .fromTo('.obj-bean', { y: 0, rotation: 0 }, { y: () => -innerHeight * .25, rotation: 160, duration: 1, ease: 'none' }, 0)
    .fromTo('.obj-scissors', { y: 0, rotation: 0 }, { y: () => innerHeight * .2, rotation: -70, duration: 1, ease: 'none' }, 0)
    .fromTo('.obj-bean3', { y: 0 }, { y: () => -innerHeight * .6, duration: 1, ease: 'none' }, 0)
    .fromTo('.obj-bean2', { y: 0 }, { y: () => innerHeight * .15, duration: 1, ease: 'none' }, 0)
    .fromTo('.script', { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: .2, immediateRender: false }, .1)
    .fromTo(thread, { strokeDashoffset: threadLen * .45 }, { strokeDashoffset: 0, duration: .9, ease: 'none', immediateRender: false }, 0);

  // tapes: opposite marquees, kicked faster by scroll velocity
  const tapeA = gsap.to('.tape-a .tape-track', { xPercent: -50, duration: 36, ease: 'none', repeat: -1 });
  const tapeB = gsap.fromTo('.tape-b .tape-track', { xPercent: -50 }, { xPercent: 0, duration: 40, ease: 'none', repeat: -1 });
  const strip = gsap.to('.strip-track', { xPercent: -50, duration: 50, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ onUpdate: s => {
    const k = 1 + Math.min(Math.abs(s.getVelocity()) / 220, 9);
    [tapeA, tapeB, strip].forEach(t => { t.timeScale(k); gsap.to(t, { timeScale: 1, duration: .9, overwrite: true }); });
  } });

  // idea: thread keeps drawing, words rise, pills pop, underline scribbles in
  const ideaThread = $('.thread-idea path'), ideaLen = ideaThread.getTotalLength();
  gsap.fromTo(ideaThread, { strokeDasharray: ideaLen, strokeDashoffset: ideaLen }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.idea', start: 'top 80%', end: 'bottom bottom', scrub: true } });
  const idea = $('.idea-text');
  idea.setAttribute('aria-label', idea.textContent.replace(/\s+/g, ' ').trim());
  [...idea.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w => {
        if (!w.trim()) { frag.append(w); return; }
        const s = document.createElement('span'); s.className = 'iw'; s.style.display = 'inline-block'; s.textContent = w; s.setAttribute('aria-hidden', 'true'); frag.append(s);
      });
      n.replaceWith(frag);
    } else if (n.nodeType === 1) { n.classList.add('iw'); n.setAttribute('aria-hidden', 'true'); if (n.tagName === 'EM') n.style.display = 'inline-block'; }
  });
  gsap.from($$('.iw', idea), { yPercent: 50, opacity: 0, duration: .9, stagger: .025, ease: 'expo.out', scrollTrigger: { trigger: idea, start: 'top 80%' } });
  gsap.fromTo('.hl', { backgroundSize: '0% .42em' }, { backgroundSize: '100% .42em', duration: 1, ease: 'power2.inOut', scrollTrigger: { trigger: idea, start: 'top 55%' } });
  gsap.from('.idea-sub', { y: 20, opacity: 0, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: '.idea-sub', start: 'top 90%' } });

  // split: café first, the wave sweeps across to reveal the salon, then settles in the middle; it keeps rippling, and leans toward the hovered side
  if (split) {
    const { stage, s, draw } = split;
    gsap.timeline({ scrollTrigger: { trigger: stage, start: 'top top', end: '+=160%', pin: true, scrub: 1, onUpdate: st => { s.p = st.progress; } } })
      .fromTo(s, { base: .72 }, { base: .2, duration: 1, ease: 'power2.inOut' })
      .to(s, { base: .5, duration: .8, ease: 'power2.inOut' })
      .fromTo($$('.split-cafe .split-copy > *', stage), { y: 0 }, { y: -30, stagger: .05, duration: 1 }, 0)
      .fromTo($$('.split-salon .split-copy > *', stage), { y: 40 }, { y: 0, stagger: .05, duration: 1 }, .4);
    // arrival: the yellow line keeps flowing down from the idea section, the salon green fills in behind it
    const arrive = { trigger: '.split', start: 'top bottom', end: 'top top', scrub: true };
    gsap.fromTo(s, { reveal: 0 }, { reveal: 1, ease: 'none', scrollTrigger: arrive });
    let on = false;
    ScrollTrigger.create({ trigger: '.split', start: 'top bottom', end: 'bottom top', onToggle: st => { on = st.isActive; } });
    gsap.ticker.add(t => { if (on) draw(t); });
    if (fine) {
      stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); s.leanTo = (e.clientX - r.left) / r.width < s.base ? .08 : -.08; });
      stage.addEventListener('pointerleave', () => { s.leanTo = 0; });
    }
  }

  // inside the door: scattered polaroids gather into a pile, then fan out like a hand of cards
  const polas = $$('.pola'), n = polas.length;
  const scatter = [[-38, -30, -14], [34, -34, 10], [-44, 8, 8], [42, 6, -9], [-26, 36, 12], [24, 38, -6], [-8, -40, 4], [8, 40, -12], [-48, -6, -4], [48, -10, 14]];
  const vw = f => () => innerWidth * f / 100, vh = f => () => innerHeight * f / 100;
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.inside', start: 'top top', end: '+=220%', pin: '.inside-stage', scrub: 1, invalidateOnRefresh: true } });
  polas.forEach((p, i) => {
    const [sx, sy, sr] = scatter[i];
    const fan = (i - (n - 1) / 2);
    tl.fromTo(p, { xPercent: -50, yPercent: -50, x: vw(sx), y: vh(sy), rotation: sr, scale: 1 },
      { xPercent: -50, yPercent: -50, x: () => (i % 3 - 1) * 8, y: () => (i % 2 ? -6 : 6), rotation: (i % 2 ? 4 : -5), scale: .9, duration: .45, ease: 'power2.inOut' }, 0)
      .to(p, { x: () => innerWidth * fan * (innerWidth < 760 ? .062 : .086), y: () => Math.abs(fan) * Math.abs(fan) * innerHeight * .006 - innerHeight * .02, rotation: fan * 4.2, scale: 1, duration: .4, ease: 'power3.out' }, .55);
  });
  tl.fromTo('.inside-title', { scale: 1, opacity: 1 }, { scale: .7, opacity: .12, duration: .45 }, 0)
    .fromTo('.inside-cta', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .15 }, .85);

  // pick your pair: the stage pops in, the ticket slides up
  if (pair) {
    const st = { trigger: '.pair', start: 'top 70%' };
    gsap.from('.pair-blob', { scale: .4, opacity: 0, duration: 1.2, ease: 'back.out(1.4)', scrollTrigger: st });
    gsap.from('.pair-img', { y: -120, rotation: i => i ? 25 : -25, opacity: 0, duration: 1.2, stagger: .12, ease: 'back.out(1.5)', clearProps: 'transform,opacity', scrollTrigger: st });
    gsap.from('.pair-ticket', { y: 80, opacity: 0, duration: 1, delay: .3, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: st });
    gsap.from('.pair-copy > *', { y: 40, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.pair', start: 'top 75%' } });
  }
}

/* ---------- CAFÉ / SALON page heroes: words part, the disc grows ---------- */
if ($('.p-hero')) {
  gsap.from('.p-words span', { yPercent: 100, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out', delay: arrivedByLink ? .5 : .1 });
  gsap.from('.p-disc', { scale: .4, rotate: -40, opacity: 0, duration: 1.4, ease: 'back.out(1.5)', delay: arrivedByLink ? .6 : .2 });
  gsap.from('.p-sticker', { scale: 0, rotate: -90, duration: 1, ease: 'back.out(2)', delay: arrivedByLink ? 1 : .6 });
  gsap.from('.p-foot > *', { y: 20, opacity: 0, duration: .8, stagger: .08, delay: arrivedByLink ? 1.1 : .7 });
  gsap.from('.p-burst', { scale: .5, opacity: 0, duration: 1.4, ease: 'back.out(1.4)', delay: arrivedByLink ? .55 : .15 });
  gsap.to('.p-burst path', { rotation: 360, svgOrigin: '0 0', duration: 30, ease: 'none', repeat: -1 });
  // burst must cover the whole viewport diagonal; its inner radius is 90% of its half-width
  const cover = () => Math.hypot(innerWidth, innerHeight) / ($('.p-burst').getBoundingClientRect().width / gsap.getProperty('.p-burst', 'scale') * .9);
  gsap.timeline({ scrollTrigger: { trigger: '.p-hero', start: 'top top', end: '+=130%', pin: true, scrub: 1, invalidateOnRefresh: true } })
    .fromTo('.p-words span:first-child', { x: 0 }, { x: () => -innerWidth * .25, ease: 'none', duration: .6 }, 0)
    .fromTo('.p-words span:last-child', { x: 0 }, { x: () => innerWidth * .25, ease: 'none', duration: .6 }, 0)
    .fromTo('.p-scribble span', { xPercent: 0 }, { xPercent: i => i % 2 ? 8 : -8, ease: 'none', duration: 1 }, 0)
    .fromTo('.p-disc', { scale: 1, rotation: 0, opacity: 1 }, { scale: 1.08, rotation: 20, ease: 'power1.in', duration: .55 }, 0)
    .to('.p-disc', { opacity: 0, scale: .8, duration: .2, ease: 'power2.in' }, .5)
    .fromTo('.p-sticker', { rotation: 0, opacity: 1 }, { rotation: 200, opacity: 0, ease: 'none', duration: .5 }, 0)
    .fromTo('.p-foot', { opacity: 1 }, { opacity: 0, duration: .2, immediateRender: false }, 0)
    .fromTo('.p-burst', { scale: 1 }, { scale: cover, ease: 'power1.in', duration: .65 }, .35);
}

/* ---------- CAFÉ: anatomy pin + shelves pin ---------- */
if (anat) {
  const SWEEP = 0;
  // the café hero's burst fills the screen with sage, so the sage anatomy panel simply continues from it
  const st = ScrollTrigger.create({
    trigger: anat, start: 'top top', end: '+=360%', pin: '.anat-stage',
    animation: gsap.timeline()
      .fromTo('.anat-bg span', { xPercent: 0 }, { xPercent: i => i % 2 ? 14 : -14, duration: 1, ease: 'none' }, 0),
    scrub: 1,
    onUpdate: s => setActive(Math.min(4, Math.max(0, Math.floor((s.progress - SWEEP) / (1 - SWEEP) * 5))))
  });
  $$('.anat-list li').forEach(el => el.addEventListener('click', () => {
    lenis.scrollTo(st.start + (st.end - st.start) * (SWEEP + (1 - SWEEP) * ((+el.dataset.step + .5) / 5)), { duration: 1.2 });
  }));
  gsap.to('.anat-burst', { rotation: 360, duration: 40, ease: 'none', repeat: -1 });
}
if (show) {
  const showST = ScrollTrigger.create({
    trigger: show, start: 'top top', end: '+=' + MENU.length * 50 + '%', pin: true,
    onUpdate: s => setShow(Math.min(MENU.length - 1, Math.floor(s.progress * MENU.length)))
  });
  const go = i => lenis.scrollTo(showST.start + (showST.end - showST.start) * ((Math.max(0, Math.min(MENU.length - 1, i)) + .5) / MENU.length), { duration: 1.1 });
  $('.show-prev').addEventListener('click', () => go(showIdx - 1));
  $('.show-next').addEventListener('click', () => go(showIdx + 1));
  gsap.to('.show-imgs', { y: -14, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
}

/* ---------- SALON: stacking cards, hair grows in ---------- */
const cards = $$('.scard');
cards.forEach((c, i) => {
  if (i < cards.length - 1) gsap.to(c, { scale: .92, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 92%', end: 'top 20%', scrub: true } });
  gsap.fromTo($('.scard-ph img', c), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 15%', scrub: true } });
});
if (range) ScrollTrigger.create({ trigger: '.length', start: 'top 65%', once: true, onEnter: () => gsap.fromTo(range, { value: 0 }, { value: 1, duration: 1.4, ease: 'power3.inOut', onUpdate: renderHair }) });

/* ---------- VISIT: counters ---------- */
$$('.num-n').forEach(n => {
  const o = { v: 0 };
  gsap.to(o, { v: +n.dataset.count, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%' }, onUpdate: () => n.textContent = Math.round(o.v) });
});

addEventListener('load', () => ScrollTrigger.refresh());

})();
