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
  const s = { base: animated ? .9 : .5, lean: 0, leanTo: 0, p: 0, reveal: animated ? 0 : 1 };
  let W = 0, H = 0, vertical = true;
  const size = () => { W = stage.clientWidth; H = stage.clientHeight; vertical = W > 760; };
  const draw = (t = 0) => {
    size(); // read before writing, so no layout thrash; keeps up with resizes and pin changes
    s.lean += (s.leanTo - s.lean) * .06;
    const len = vertical ? H : W, span = vertical ? W : H;
    const amp = Math.min(70, span * .05), ph = t * .9 + s.p * 7;
    const c = (s.base + s.lean) * span, pts = [];
    const end = -40 + s.reveal * (len + 80); // line pours in from the top as the section arrives
    for (let u = -40; ; u = Math.min(u + 16, end)) {
      const k = u / len, e = Math.min(1, Math.max(0, k) * 5); // calm at the top so it meets the idea thread exactly
      const v = c + e * (amp * Math.sin(k * Math.PI * 2.2 + ph) + amp * .4 * Math.sin(k * Math.PI * 5 - ph * .7));
      pts.push(vertical ? [v, u] : [u, v]);
      if (u >= end) break;
    }
    const [lx, ly] = pts[pts.length - 1];
    const line = 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L');
    wave.setAttribute('d', line); shade.setAttribute('d', line);
    // salon owns the right side (desktop) or the bottom (phone)
    salon.style.clipPath = 'path("' + line + (vertical ? 'L' + (W + 60) + ' ' + ly + 'L' + (W + 60) + ' -40Z' : 'L' + lx + ' ' + (H + 60) + 'L-40 ' + (H + 60) + 'Z') + '")';
  };
  draw();
  addEventListener('resize', () => draw());
  return { stage, s, draw };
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
    intro.to(counter, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { $('.ld-n span').textContent = String(Math.round(counter.v)).padStart(3, '0'); $('.ld-fill').setAttribute('y', 130 - 1.3 * counter.v); } })
      .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' });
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
      .fromTo(s, { base: .9 }, { base: .18, duration: 1, ease: 'power2.inOut' })
      .to(s, { base: .5, duration: .8, ease: 'power2.inOut' })
      .fromTo($$('.split-cafe .split-copy > *', stage), { y: 0 }, { y: -30, stagger: .05, duration: 1 }, 0)
      .fromTo($$('.split-salon .split-copy > *', stage), { y: 40 }, { y: 0, stagger: .05, duration: 1 }, .4);
    // arrival: the yellow line keeps flowing down from the idea section, the salon green fills in behind it
    gsap.fromTo(s, { reveal: 0 }, { reveal: 1, ease: 'none', scrollTrigger: { trigger: '.split', start: 'top bottom', end: 'top top', scrub: true } });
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

  // your day here: scroll turns the hand from 8am to 10pm; each stop swaps the picture and the line
  const STOPS = [
    [8, '08:00', 'First pour', 'a cortado before the commute', 'Cortado ₹169', 'cut-cappuccino', 0, '#F7E7B0'],
    [11, '11:00', 'Laptop hours', 'iced latte, long to-do list', 'Iced Latte ₹179', 'cut-iced-latte', 0, '#F2C230'],
    [14, '14:00', 'Lunch-break trim', 'back at your desk looking sharp', 'Advanced Haircut from ₹399', 'cut-scissors-hair', 1, '#B9C9A0'],
    [18, '18:00', 'Spa & sip', 'a hair spa, a cold brew on the side', 'Signature Hair Spa from ₹999', 'cut-hair-spa', 1, '#1D5A3E'],
    [21.5, '21:30', 'Last call', 'a frappé for the walk home', 'Java Chips Frappé ₹219', 'cut-frappe', 0, '#1C3724'],
  ];
  const dial = $('.dial'), dialStage = $('.dial-stage'), cuts = $('.dial-cuts'), stopsEl = $('.dial-stops');
  cuts.innerHTML = STOPS.map(s => `<img src="assets/${s[5]}.webp" alt="">`).join('');
  const prog = $('.dial-prog'); prog.removeAttribute('pathLength'); const progLen = prog.getTotalLength();
  prog.style.strokeDasharray = progLen; prog.style.strokeDashoffset = progLen;
  stopsEl.innerHTML = STOPS.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${s[1]}</button>`).join('');
  const cutImgs = $$('img', cuts), bgAt = gsap.utils.interpolate(STOPS.map(s => s[7]));
  let stopIdx = -1;
  const setStop = i => {
    if (i === stopIdx) return;
    const prev = stopIdx; stopIdx = i; const s = STOPS[i];
    $('.dial-time').textContent = s[1]; $('.dial-what').textContent = s[2]; $('.dial-note').textContent = s[3]; $('.dial-price').textContent = s[4];
    $$('button', stopsEl).forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    if (s[6]) dialStage.setAttribute('data-cursor', 'scissors'); else dialStage.removeAttribute('data-cursor');
    gsap.fromTo('.dial-info > p', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .05, ease: 'expo.out', overwrite: true });
    if (prev >= 0) gsap.to(cutImgs[prev], { opacity: 0, scale: .7, rotation: -20, duration: .4, ease: 'power2.in', overwrite: true });
    gsap.fromTo(cutImgs[i], { opacity: 0, scale: .6, rotation: 25 }, { opacity: 1, scale: 1, rotation: 0, duration: 1, ease: 'back.out(1.6)', overwrite: true });
  };
  setStop(0);
  const dialST = ScrollTrigger.create({
    trigger: dial, start: 'top top', end: '+=400%', pin: dialStage, scrub: true,
    onUpdate: st => {
      const p = st.progress, hour = 8 + p * 14;
      gsap.set('.dial-needle', { rotation: -150 + p * 300, svgOrigin: '200 200' });
      prog.style.strokeDashoffset = progLen * (1 - p);
      const bg = bgAt(p), dark = p > .55;
      dial.style.setProperty('--dbg', bg); dial.style.setProperty('--dfg', dark ? '#F4E3A1' : '#0F3B2A');
      let i = 0; STOPS.forEach((s, j) => { if (hour >= s[0] - .4) i = j; }); setStop(i);
    }
  });
  gsap.set('.dial-needle', { rotation: -150, svgOrigin: '200 200' });
  stopsEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const p = (STOPS[+b.dataset.i][0] - 8) / 14;
    lenis.scrollTo(dialST.start + (dialST.end - dialST.start) * p + 2, { duration: 1.2 });
  });
  gsap.to(cuts, { y: -12, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
}

/* ---------- CAFÉ / SALON page heroes: words part, the disc grows ---------- */
if ($('.p-hero')) {
  gsap.from('.p-words span', { yPercent: 100, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out', delay: arrivedByLink ? .5 : .1 });
  gsap.from('.p-disc', { scale: .4, rotate: -40, opacity: 0, duration: 1.4, ease: 'back.out(1.5)', delay: arrivedByLink ? .6 : .2 });
  gsap.from('.p-sticker', { scale: 0, rotate: -90, duration: 1, ease: 'back.out(2)', delay: arrivedByLink ? 1 : .6 });
  gsap.from('.p-sub', { y: 20, opacity: 0, duration: .8, delay: arrivedByLink ? 1.1 : .7 });
  gsap.timeline({ scrollTrigger: { trigger: '.p-hero', start: 'top top', end: '+=90%', pin: true, scrub: 1, invalidateOnRefresh: true } })
    .fromTo('.p-words span:first-child', { x: 0 }, { x: () => -innerWidth * .25, ease: 'none' }, 0)
    .fromTo('.p-words span:last-child', { x: 0 }, { x: () => innerWidth * .25, ease: 'none' }, 0)
    .fromTo('.p-disc', { scale: 1, rotation: 0 }, { scale: 1.9, rotation: 25, ease: 'none' }, 0)
    .fromTo('.p-sticker', { rotation: 0 }, { rotation: 200, ease: 'none' }, 0)
    .fromTo('.p-sub', { opacity: 1 }, { opacity: 0, duration: .3, immediateRender: false }, 0);
}

/* ---------- CAFÉ: anatomy pin + shelves pin ---------- */
if (anat) {
  const SWEEP = .16;
  const st = ScrollTrigger.create({
    trigger: anat, start: 'top top', end: '+=520%', pin: '.anat-stage',
    animation: gsap.timeline()
      .fromTo('.anat-panel', { rotation: -14, scale: .32, borderRadius: 60 }, { rotation: 0, scale: 1, borderRadius: 0, duration: SWEEP, ease: 'power2.out' })
      .fromTo('.anat-bg span', { xPercent: 0 }, { xPercent: i => i % 2 ? 14 : -14, duration: 1 - SWEEP, ease: 'none' }, 0),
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
    trigger: show, start: 'top top', end: '+=' + MENU.length * 70 + '%', pin: true,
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
