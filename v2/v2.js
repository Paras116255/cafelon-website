(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rupee = n => n == null ? '—' : '₹' + n.toLocaleString('en-IN');
const WA_CAFE = 'https://wa.me/919665144661?text=';
const WA_SALON = 'https://wa.me/91966534461?text=';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const animated = !!(window.gsap && window.ScrollTrigger && window.Lenis) && !reduce;
document.documentElement.classList.add(animated ? 'anim' : 'static');

/* ======================= IMAGES (Figma AI renders on flat colour) ======================= */
// [background colour sampled from the render, dark?]
const IMG = {
  cappuccino: ['#462111', 1], 'iced-latte': ['#F09C3C'], 'cold-brew': ['#251108', 1], 'iced-matcha': ['#F5EAD8'],
  'hot-matcha': ['#D9E4BA'], frappe: ['#EFD3AE'], shake: ['#F2BDC3'], 'iced-tea': ['#CDDBB7'],
};
const ph = key => `<div class="ph" data-key="${key}"><img src="assets/${key}.jpg" alt="" loading="lazy"></div>`;

/* ======================= DATA (from the current menu & salon pages) ======================= */
const MENU = [
  { id: 'hot', label: 'Hot Coffee', word: 'Hot', img: 'cappuccino', items: [
    ['Espresso Shot (Single / Double)', 119, 149], ['Americano', 179, 209], ['Hazelnut Latte', 199, 229], ['Caramel Latte', 199, 229], ['Irish Latte', 199, 229], ['Vanilla Latte', 199, 229], ['Cappuccino', 179, 209], ['Latte', 179, 209], ['Flat White', 189, 219], ['Affogato', 139, null], ['Caramel Macchiato', 189, 219], ['Cortado', 169, 199], ['Matcha Latte', 209, 239], ['Mocha', 189, 219], ['Hot Chocolate', 199, 229]] },
  { id: 'iced', label: 'Iced Coffee', word: 'Iced', img: 'iced-latte', items: [
    ['Iced Americano', 179, 209], ['Iced Latte', 179, 209], ['Iced Hazelnut Latte', 199, 229], ['Iced Caramel Latte', 199, 229], ['Iced Irish Latte', 199, 229], ['Iced Vanilla Latte', 199, 229], ['Iced Cappuccino', 179, 209], ['Iced Mocha', 189, 219], ['Vietnamese Cold Coffee', 189, 219], ['Espresso Matcha Fusion', 219, 249], ['Matcha Cold Foam Latte', 209, 239], ['Ube Honey Latte', 219, 249]] },
  { id: 'brewed', label: 'Brewed', word: 'Brewed', img: 'cold-brew', items: [
    ['Cold Brew', 199, 229], ['Ginger Cold Brew', 219, 249], ['Vanilla Cream Cold Brew', 219, 249], ['Tonic Cold Brew', 219, 249], ['Pour Over', null, 299], ['French Press', null, 299], ['Cold Orange Brew', 219, 249], ['Cranberry 2.0', 219, 249], ['Litchi Espresso Fizz', 219, 249]] },
  { id: 'frappe', label: 'Frappé', word: 'Frappé', img: 'frappe', items: [
    ['Java Chips Frappé', 219, 249], ['Cold Coffee Frappé', 189, 219], ['Hazelnut Frappé', 209, 239], ['Caramel Frappé', 209, 239], ['Irish Frappé', 209, 239], ['Tiramisu Creamy Frappé', 209, 239], ['Mocha Frappé', 209, 239]] },
  { id: 'shakes', label: 'Shakes', word: 'Shakes', img: 'shake', items: [
    ['Mixberry Shake', 229, 259], ['Biscoff Cookies Shake', 219, 249], ['Salted Caramel Shake', 219, 249], ['Cookies & Cream Shake', 229, 259], ['Protein Shake', 229, 259]] },
  { id: 'tea', label: 'Tea', word: 'Tea', img: 'iced-tea', items: [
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
const esc = s => s.replace(/&/g, '&amp;');

/* ======================= SALON TABLES ======================= */
const ptable = rows => '<thead><tr><th>Service</th><th>Men</th><th>Women</th></tr></thead><tbody>' +
  rows.map(r => `<tr><td>${r[0]}</td><td>${rupee(r[1])}</td><td>${rupee(r[2])}</td></tr>`).join('') + '</tbody>';
$('[data-table="cuts"]').innerHTML = ptable(CUTS);
$('[data-table="spa"]').innerHTML = ptable(SPA);
$('.facials').innerHTML = FACIALS.map(f => `<li><span>${f[0]}<span class="tier">${f[2]}</span></span><span>${rupee(f[1])}</span></li>`).join('');

/* ======================= FULL MENU (tabs) ======================= */
const tabs = $('.tabs'), list = $('.menu-list');
tabs.innerHTML = MENU.map((c, i) => `<button class="tab" role="tab" id="tab-${c.id}" aria-selected="${i === 0}" data-i="${i}">${c.label} <span>${String(c.items.length).padStart(2, '0')}</span></button>`).join('');
function setMenu(i, first) {
  $$('.tab', tabs).forEach((t, j) => t.setAttribute('aria-selected', j === i));
  list.setAttribute('aria-labelledby', 'tab-' + MENU[i].id);
  list.innerHTML = MENU[i].items.map(it => `<li><span class="nm">${esc(it[0])}</span><span class="pr">${rupee(it[1])}</span><span class="pr">${rupee(it[2])}</span></li>`).join('');
  if (animated && !first) gsap.from($$('li', list), { y: 20, opacity: 0, duration: .5, stagger: .025, ease: 'power3.out' });
}
tabs.addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) setMenu(+b.dataset.i); });
tabs.addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const cur = $$('.tab', tabs).findIndex(t => t.getAttribute('aria-selected') === 'true');
  const n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + MENU.length) % MENU.length;
  setMenu(n); $$('.tab', tabs)[n].focus();
});
setMenu(0, true);

/* ======================= SHOWCASE (one shelf at a time) ======================= */
const show = $('.show'), showImgs = $('.show-imgs'), showTabs = $('.show-tabs');
showImgs.innerHTML = MENU.map(c => ph(c.img)).join('');
showTabs.innerHTML = MENU.map((c, i) => `<button role="tab" aria-selected="${i === 0}" data-i="${i}">${c.label}</button>`).join('');
let showIdx = -1, showTl;
function setShow(i) {
  if (i === showIdx) return;
  const prev = showIdx; showIdx = i;
  const c = MENU[i], [bg, dark] = IMG[c.img], phs = $$('.ph', showImgs);
  const apply = () => {
    show.style.setProperty('--bg', bg); show.style.setProperty('--fg', dark ? '#F5EAD8' : '#1A0E08');
    $('.show-i').textContent = String(i + 1).padStart(2, '0');
    $('.show-name').textContent = c.label;
    $$('.show-word span').forEach(sp => sp.textContent = c.word);
    $('.show-top').innerHTML = c.items.slice(0, 5).map(it => `<li><span>${esc(it[0])}</span><span>${rupee(it[1] ?? it[2])}</span></li>`).join('');
  };
  $$('button', showTabs).forEach((b, j) => b.setAttribute('aria-selected', j === i));
  if (!animated || prev < 0) {
    apply();
    if (animated) gsap.set(phs, { autoAlpha: (j) => j === i ? 1 : 0 }); else phs.forEach((p, j) => p.classList.toggle('on', j === i));
    return;
  }
  // old drink leaves, a circle of the new colour wipes in, then the new drink lands on a matching background
  if (showTl) showTl.progress(1).kill();
  const dir = prev < i ? 1 : -1, wipe = $('.show-wipe', show);
  showTl = gsap.timeline()
    .to(phs[prev], { autoAlpha: 0, yPercent: -25 * dir, rotate: -10 * dir, scale: .88, duration: .35, ease: 'power2.in' }, 0)
    .to('.show-info, .show-word', { opacity: 0, duration: .25 }, 0)
    .set(wipe, { backgroundColor: bg }, 0)
    .fromTo(wipe, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: .65, ease: 'power3.inOut' }, .1)
    .add(apply, .75)
    .set(wipe, { clipPath: 'circle(0% at 50% 50%)' }, .76)
    .fromTo(phs[i], { autoAlpha: 0, yPercent: 35 * dir, rotate: 12 * dir, scale: .85 }, { autoAlpha: 1, yPercent: 0, rotate: 0, scale: 1, duration: 1.1, ease: 'expo.out' }, .55)
    .fromTo('.show-word', { opacity: 0 }, { opacity: 1, duration: .4 }, .76)
    .fromTo($$('.show-word span'), { yPercent: 18 * dir }, { yPercent: 0, duration: .9, ease: 'expo.out' }, .76)
    .fromTo('.show-info', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out' }, .8);
}
setShow(0);

/* ======================= COFFEE BUILDER ======================= */
const STEPS = [
  { key: 'base', title: 'Pick your base', text: 'Espresso, cold brew or matcha. Everything else builds on it.', opts: [['espresso', 'Espresso'], ['coldbrew', 'Cold brew'], ['matcha', 'Matcha']] },
  { key: 'milk', title: 'Pour the milk', text: 'Dairy as standard. Oat, almond or soy for ₹50 more.', opts: [['dairy', 'Dairy'], ['oat', 'Oat', '+₹50'], ['almond', 'Almond', '+₹50'], ['soy', 'Soy', '+₹50'], ['none', 'No milk']] },
  { key: 'flavour', title: 'Add a flavour', text: 'House syrups. Or keep it honest.', opts: [['none', 'Plain'], ['hazelnut', 'Hazelnut'], ['caramel', 'Caramel'], ['vanilla', 'Vanilla'], ['irish', 'Irish']] },
  { key: 'temp', title: 'Hot or iced?', text: 'Pune afternoons usually vote iced.', opts: [['iced', 'Iced'], ['hot', 'Hot']] },
  { key: 'finish', title: 'Finish it', text: 'A last touch, if you want one.', opts: [['none', 'As it is'], ['foam', 'Milk foam'], ['shot', 'Extra shot', '+₹30'], ['icecream', 'Ice cream', '+₹40']] },
];
const choice = { base: 'espresso', milk: 'dairy', flavour: 'hazelnut', temp: 'iced', finish: 'none' };
let size = 0, active = -1;
const labelOf = (k, v) => STEPS.find(s => s.key === k).opts.find(o => o[0] === v)[1];
const builder = $('.builder'), bImgs = $('.b-imgs'), ghost = $('.b-ghost span');
bImgs.innerHTML = ['iced-latte', 'cappuccino', 'cold-brew', 'iced-matcha', 'hot-matcha'].map(ph).join('');

$('.b-rail').innerHTML = STEPS.map((s, i) => `<li><button type="button" data-step="${i}" aria-label="Step ${i + 1}: ${s.title}">${String(i + 1).padStart(2, '0')}</button></li>`).join('');
$('.b-steps').innerHTML = STEPS.map((s, i) => `<div class="b-step" data-i="${i}"><h3>${s.title}</h3><p>${s.text}</p><div class="chips" role="group" aria-label="${s.title}">` +
  s.opts.map(o => `<button type="button" class="chip" data-k="${s.key}" data-v="${o[0]}" aria-pressed="${choice[s.key] === o[0]}">${o[1]}${o[2] ? ` <small>${o[2]}</small>` : ''}</button>`).join('') + '</div></div>').join('');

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
  if (c.finish === 'foam') lines.push(['Milk foam', 0]);
  return { name, base: price[size], lines };
}
// self-check: menu matching stays tied to real menu items
console.assert((() => { const s = { ...choice }; Object.assign(choice, { base: 'coldbrew', milk: 'oat', flavour: 'vanilla', temp: 'hot', finish: 'none' }); const r = resolve(); Object.assign(choice, s); return r.name === 'Vanilla Cream Cold Brew' && r.lines[0][1] === 50; })(), 'builder resolve');

function updateDrink(animate) {
  const r = resolve();
  $('.ticket-name').textContent = r.name;
  $('.ticket-lines').innerHTML = [[`${r.name} ${size ? 350 : 250}ml`, r.base], ...r.lines].map(l => `<li><span>${l[0]}</span><span>${l[1] ? rupee(l[1]) : 'incl.'}</span></li>`).join('');
  $('.ticket-sum').textContent = rupee(r.base + r.lines.reduce((s, l) => s + l[1], 0));
  const extras = r.lines.map(l => l[0].toLowerCase()).join(', ');
  $('.ticket-cta').href = WA_CAFE + encodeURIComponent(`Hi Cafelon Café! I'd like to order: ${r.name} (${size ? 350 : 250} ml)${extras ? ' with ' + extras : ''}.`);
  $('.chip[data-k="temp"][data-v="hot"]').disabled = choice.base === 'coldbrew'; // cold brew is always iced
  const key = drinkKey(), [bg, dark] = IMG[key];
  builder.style.setProperty('--bg', bg); builder.style.setProperty('--fg', dark ? '#F5EAD8' : '#1A0E08');
  const cur = $('.ph.on', bImgs), next = $(`.ph[data-key="${key}"]`, bImgs);
  if (cur !== next) {
    cur && cur.classList.remove('on'); next.classList.add('on');
    if (animated && animate) gsap.fromTo(next, { scale: .8, rotate: 8, yPercent: 8 }, { scale: 1, rotate: 0, yPercent: 0, duration: 1.1, ease: 'elastic.out(1,.65)' });
  }
}
function setGhost(i) {
  const s = STEPS[i], v = choice[s.key];
  ghost.textContent = v === 'none' ? (s.key === 'milk' ? 'Black' : 'Plain') : labelOf(s.key, v);
}
function setActive(i) {
  if (i === active) return;
  active = i;
  $$('.b-step').forEach((el, j) => el.classList.toggle('on', j === i));
  $$('.b-rail li').forEach((el, j) => { el.classList.toggle('on', j === i); el.classList.toggle('done', j < i); });
  setGhost(i);
  if (animated) {
    gsap.fromTo(ghost, { yPercent: 25, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .9, ease: 'expo.out', overwrite: true });
    gsap.fromTo(bImgs, { rotate: i % 2 ? -5 : 5, scale: .95 }, { rotate: 0, scale: 1, duration: 1.2, ease: 'elastic.out(1,.6)', overwrite: true });
  }
}
$('.b-steps').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b || b.disabled) return;
  choice[b.dataset.k] = b.dataset.v;
  if (b.dataset.k === 'base' && b.dataset.v === 'coldbrew') choice.temp = 'iced';
  $$('.b-steps .chip').forEach(ch => ch.setAttribute('aria-pressed', choice[ch.dataset.k] === ch.dataset.v));
  updateDrink(true); setGhost(Math.max(active, 0));
  if (animated) gsap.fromTo(b, { scale: .9 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
});
$('.size').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  size = +b.dataset.size;
  $$('.size button').forEach(x => x.setAttribute('aria-pressed', x === b));
  updateDrink();
});
updateDrink(); setActive(0);
if (!animated) $$('.b-step').forEach(el => el.classList.add('on'));

/* ======================= HAIR LENGTH TOOL ======================= */
const range = $('#lenRange'), lenPh = $('.length-ph');
const CUT_Y = [.22, .35, .58, .86]; // hair length lines as a fraction of the photo height
let treat = 1;
$('.treat-chips').innerHTML = TREATMENTS.map((t, i) => `<button type="button" class="chip" data-t="${i}" aria-pressed="${i === treat}">${t[0]}</button>`).join('');
function renderHair() {
  const v = +range.value, i = Math.min(2, Math.floor(v)), idx = Math.round(v);
  lenPh.style.setProperty('--cut', (lerp(CUT_Y[i], CUT_Y[i + 1], v - i) * 100) + '%');
  range.style.setProperty('--p', (v / 3 * 100) + '%');
  range.setAttribute('aria-valuetext', LENGTHS[idx]);
  const [tn, prices] = TREATMENTS[treat], pr = prices[idx];
  $('.lp-treat').textContent = tn; $('.lp-len').textContent = LENGTHS[idx]; $('.len-label').textContent = LENGTHS[idx];
  $('.lp-value').textContent = pr == null ? 'Ask us' : rupee(pr);
  $('.lp-cta').href = WA_SALON + encodeURIComponent(`Hi Cafelon Salon! I'd like to book ${tn} (${LENGTHS[idx].toLowerCase()} hair).`);
}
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

/* ======================= BOOK MENU & FOOTER ======================= */
const bookBtn = $('.book-toggle'), bookMenu = $('#bookMenu');
const closeBook = () => { bookMenu.hidden = true; bookBtn.setAttribute('aria-expanded', false); };
bookBtn.addEventListener('click', () => { const o = bookMenu.hidden; bookMenu.hidden = !o; bookBtn.setAttribute('aria-expanded', o); });
document.addEventListener('click', e => { if (!e.target.closest('.book')) closeBook(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeBook(); });
const footer = $('.footer'), main = $('main');
new ResizeObserver(() => main.style.setProperty('--fh', footer.offsetHeight + 'px')).observe(footer);

if (!animated) {
  $('.show-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setShow(+b.dataset.i); });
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

// --- loader (arch fills) + intro (animates inner pieces the scroll timeline never touches) ---
lenis.stop();
const counter = { v: 0 };
const thread = $('.thread path'), threadLen = thread.getTotalLength();
gsap.set(thread, { strokeDasharray: threadLen, strokeDashoffset: threadLen });
gsap.set('.track', { xPercent: -50 });
const intro = gsap.timeline({ paused: true });
intro.to(counter, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { $('.ld-n span').textContent = String(Math.round(counter.v)).padStart(3, '0'); $('.ld-fill').setAttribute('y', 130 - 1.3 * counter.v); } })
  .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' })
  .from('.row', { yPercent: 110, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out' }, '-=.45')
  .to(thread, { strokeDashoffset: threadLen * .45, duration: 1.8, ease: 'power2.inOut' }, '<')
  .from('.obj img', { scale: .4, opacity: 0, rotate: -60, duration: 1.3, stagger: .08, ease: 'back.out(1.6)' }, '<.3')
  .from('.script', { opacity: 0, y: 20, duration: .8, ease: 'power3.out' }, '<.4')
  .from('.hero-foot > *', { opacity: 0, y: 20, duration: .8, stagger: .08, ease: 'power3.out' }, '<')
  .add(() => { $('.loader').remove(); lenis.start(); }, '-=1.2');
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]).then(() => { ScrollTrigger.refresh(); intro.play(); });

// idle float on the imgs (the wrappers belong to the scroll timeline)
gsap.to('.obj-bean img', { y: -14, rotation: 6, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 3 });
gsap.to('.obj-scissors img', { y: 12, rotation: -5, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 3.2 });
gsap.to('.obj-bean2 img, .obj-bean3 img', { y: -10, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 3.4 });

// depth: nearer layers travel further with the mouse
if (matchMedia('(pointer:fine)').matches) {
  const layers = [['.obj-bean2 img', -10], ['.rows > span', -8], ['.obj-bean img', 22], ['.obj-scissors img', 30], ['.obj-bean3 img', 60]]
    .map(([s, d]) => [gsap.quickTo(s, 'x', { duration: 1, ease: 'power3.out' }), d]);
  $('.hero').addEventListener('pointermove', e => { const m = e.clientX / innerWidth - .5; layers.forEach(([q, d]) => q(m * d)); });
}

// --- hero scroll: rows slide apart, CAFE + SALON -> CAFÉLON, objects tumble, the yellow thread keeps drawing ---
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

// --- cursor: scissors where we talk coffee, a coffee bean where we talk salon (mouse only) ---
if (matchMedia('(pointer:fine)').matches) {
  const cur = $('.cursor');
  document.documentElement.classList.add('has-cursor');
  const qx = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3.out' }), qy = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3.out' });
  addEventListener('pointermove', e => {
    qx(e.clientX); qy(e.clientY);
    const zone = e.target.closest && e.target.closest('[data-cursor]');
    cur.classList.toggle('on', !!zone);
    if (zone) cur.dataset.type = zone.dataset.cursor;
    cur.classList.toggle('hot', !!(e.target.closest && e.target.closest('a, button, input, label')));
  });
  document.documentElement.addEventListener('pointerleave', () => cur.classList.remove('on'));
  addEventListener('pointerdown', () => { cur.classList.add('snip'); setTimeout(() => cur.classList.remove('snip'), 220); });
}

// --- tapes: two marquees in opposite directions, kicked faster by scroll velocity ---
const tapeA = gsap.to('.tape-a .tape-track', { xPercent: -50, duration: 36, ease: 'none', repeat: -1 });
const tapeB = gsap.fromTo('.tape-b .tape-track', { xPercent: -50 }, { xPercent: 0, duration: 40, ease: 'none', repeat: -1 });
ScrollTrigger.create({ onUpdate: s => {
  const k = 1 + Math.min(Math.abs(s.getVelocity()) / 220, 9);
  [tapeA, tapeB].forEach(t => { t.timeScale(k); gsap.to(t, { timeScale: 1, duration: .9, overwrite: true }); });
} });

// --- the yellow thread keeps drawing through the idea section; the underline scribbles itself in ---
const ideaThread = $('.thread-idea path'), ideaLen = ideaThread.getTotalLength();
gsap.fromTo(ideaThread, { strokeDasharray: ideaLen, strokeDashoffset: ideaLen }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.idea', start: 'top 80%', end: 'bottom 40%', scrub: 1 } });
const scrib = $('.scribble path'), scribLen = scrib.getTotalLength();
gsap.fromTo(scrib, { strokeDasharray: scribLen, strokeDashoffset: scribLen }, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut', scrollTrigger: { trigger: '.idea-text', start: 'top 55%' } });

// --- idea statement: words rise in, image pills pop ---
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
gsap.from($$('.iw', idea), { yPercent: 60, opacity: 0, rotate: 3, duration: 1, stagger: .035, ease: 'expo.out', scrollTrigger: { trigger: idea, start: 'top 80%' } });
gsap.from($$('.pill-img', idea), { width: 0, duration: 1.2, ease: 'expo.inOut', scrollTrigger: { trigger: idea, start: 'top 70%' } });
$$('[data-reveal]').forEach(el => gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
$$('.menu-head, .pairs > h2, .visit h2, .length-ui h2').forEach(el => gsap.from(el, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
$$('.chapter-title').forEach(t => gsap.fromTo(t, { yPercent: 12, scale: .92 }, { yPercent: -8, scale: 1, ease: 'none', scrollTrigger: { trigger: t.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

// --- a day at Cafelon: horizontal + sky ---
const track = $('.day-track'), sun = $('.sun'), dayEl = $('.day'), dayHead = $('.day-head');
const sky = gsap.utils.interpolate(['#F7E3B8', '#FBEBC9', '#F6C98A', '#E98E5A', '#251108']);
const dist = () => track.scrollWidth - innerWidth;
gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: {
  trigger: dayEl, start: 'top top', end: () => '+=' + Math.max(dist(), innerHeight), pin: true, scrub: 1, invalidateOnRefresh: true,
  onUpdate: s => {
    const p = s.progress, night = p > .82;
    dayEl.style.background = sky(p); dayHead.style.color = night ? '#F5EAD8' : '';
    sun.style.left = lerp(12, 88, p) + '%'; sun.style.top = (38 - 22 * Math.sin(Math.PI * p)) + '%';
    sun.style.background = night ? '#F5EAD8' : ''; sun.style.boxShadow = night ? '0 0 80px 20px rgba(245,234,216,.25)' : '';
  } } });

// --- coffee builder: scroll walks the steps ---
const builderST = ScrollTrigger.create({
  trigger: '.builder', start: 'top top', end: '+=400%', pin: true,
  onUpdate: s => setActive(Math.min(4, Math.floor(s.progress * 5)))
});
$('.b-rail').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  lenis.scrollTo(builderST.start + (builderST.end - builderST.start) * ((+b.dataset.step + .5) / 5), { duration: 1.2 });
});

// --- showcase: scroll flips through the shelves ---
const showST = ScrollTrigger.create({
  trigger: '.show', start: 'top top', end: '+=' + MENU.length * 70 + '%', pin: true,
  onUpdate: s => setShow(Math.min(MENU.length - 1, Math.floor(s.progress * MENU.length)))
});
showTabs.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  lenis.scrollTo(showST.start + (showST.end - showST.start) * ((+b.dataset.i + .5) / MENU.length), { duration: 1.2 });
});
gsap.to('.show-imgs', { y: -14, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });

// --- bridge: cold brew dissolves into the salon ---
gsap.timeline({ scrollTrigger: { trigger: '.bridge', start: 'top top', end: '+=170%', pin: true, scrub: 1 } })
  .fromTo('.bridge-a .bridge-t', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .2 }, 0)
  .fromTo('.bridge-a .ph', { scale: 1 }, { scale: 1.35, duration: .7, ease: 'none' }, 0)
  .fromTo('.bridge-b', { clipPath: 'circle(0% at 50% 55%)' }, { clipPath: 'circle(80% at 50% 55%)', duration: .45, ease: 'power2.inOut' }, .35)
  .to('.bridge-a .bridge-t', { yPercent: -30, opacity: 0, duration: .2 }, .45)
  .fromTo('.bridge-b .ph', { scale: 1.4, rotate: -12 }, { scale: 1, rotate: 0, duration: .55, ease: 'power2.out' }, .35)
  .fromTo('.bridge-b .bridge-t', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .2 }, .72);

// --- salon cards stack ---
const cards = $$('.scard');
cards.forEach((c, i) => {
  if (i < cards.length - 1) gsap.to(c, { scale: .92, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 92%', end: 'top 20%', scrub: true } });
  gsap.fromTo($('.scard-ph img', c), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 15%', scrub: true } });
});

// --- hair grows into place on first view ---
ScrollTrigger.create({ trigger: '.length', start: 'top 65%', once: true, onEnter: () => gsap.fromTo(range, { value: 0 }, { value: 1, duration: 1.4, ease: 'power3.inOut', onUpdate: renderHair }) });

// --- counters ---
$$('.num-n').forEach(n => {
  const o = { v: 0 };
  gsap.to(o, { v: +n.dataset.count, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%' }, onUpdate: () => n.textContent = Math.round(o.v) });
});
gsap.from('.footer-word', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: main, start: 'bottom bottom', end: () => '+=' + footer.offsetHeight, scrub: true } });

addEventListener('load', () => ScrollTrigger.refresh());
})();
