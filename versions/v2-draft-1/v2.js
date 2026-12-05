(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeBack = t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rupee = n => n == null ? '—' : '₹' + n.toLocaleString('en-IN');
const mix = (a, b, t) => { // hex colour mix
  const pa = a.match(/\w\w/g).map(h => parseInt(h, 16)), pb = b.match(/\w\w/g).map(h => parseInt(h, 16));
  return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], t)).toString(16).padStart(2, '0')).join('');
};
const WA_CAFE = 'https://wa.me/919665144661?text=';
const WA_SALON = 'https://wa.me/91966534461?text=';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const animated = !!(window.gsap && window.ScrollTrigger && window.Lenis) && !reduce;
document.documentElement.classList.add(animated ? 'anim' : 'static');

/* ======================= DATA (from the current menu & salon pages) ======================= */
const MENU = [
  { id: 'hot', label: 'Hot Coffee', bg: '#4A2A1A', fg: '#F6EEDF', liquid: '#7A4A2E', layer: '#7A4A2E', accent: '#E8B07A', parts: ['steam', 'handle'], items: [
    ['Espresso Shot (Single / Double)', 119, 149], ['Americano', 179, 209], ['Hazelnut Latte', 199, 229], ['Caramel Latte', 199, 229], ['Irish Latte', 199, 229], ['Vanilla Latte', 199, 229], ['Cappuccino', 179, 209], ['Latte', 179, 209], ['Flat White', 189, 219], ['Affogato', 139, null], ['Caramel Macchiato', 189, 219], ['Cortado', 169, 199], ['Matcha Latte', 209, 239], ['Mocha', 189, 219], ['Hot Chocolate', 199, 229]] },
  { id: 'iced', label: 'Iced Coffee', bg: '#E9CFA6', fg: '#2A1810', liquid: '#8A5634', layer: '#F3E6D3', accent: '#F6EEDF', parts: ['ice', 'straw'], items: [
    ['Iced Americano', 179, 209], ['Iced Latte', 179, 209], ['Iced Hazelnut Latte', 199, 229], ['Iced Caramel Latte', 199, 229], ['Iced Irish Latte', 199, 229], ['Iced Vanilla Latte', 199, 229], ['Iced Cappuccino', 179, 209], ['Iced Mocha', 189, 219], ['Vietnamese Cold Coffee', 189, 219], ['Espresso Matcha Fusion', 219, 249], ['Matcha Cold Foam Latte', 209, 239], ['Ube Honey Latte', 219, 249]] },
  { id: 'brewed', label: 'Brewed', bg: '#1F1712', fg: '#F6EEDF', liquid: '#3A1E10', layer: '#3A1E10', accent: '#D9893A', parts: ['ice', 'straw'], items: [
    ['Cold Brew', 199, 229], ['Ginger Cold Brew', 219, 249], ['Vanilla Cream Cold Brew', 219, 249], ['Tonic Cold Brew', 219, 249], ['Pour Over', null, 299], ['French Press', null, 299], ['Cold Orange Brew', 219, 249], ['Cranberry 2.0', 219, 249], ['Litchi Espresso Fizz', 219, 249]] },
  { id: 'frappe', label: 'Frappé', bg: '#F2D7B6', fg: '#2A1810', liquid: '#B78457', layer: '#B78457', accent: '#FBF6EE', parts: ['whip', 'straw'], items: [
    ['Cold Coffee Frappé', 189, 219], ['Hazelnut Frappé', 209, 239], ['Caramel Frappé', 209, 239], ['Irish Frappé', 209, 239], ['Tiramisu Creamy Frappé', 209, 239], ['Mocha Frappé', 209, 239], ['Java Chips Frappé', 219, 249]] },
  { id: 'shakes', label: 'Shakes', bg: '#F3C1C6', fg: '#4A2230', liquid: '#DC8FA0', layer: '#F6D3DA', accent: '#FBF6EE', parts: ['whip', 'straw'], items: [
    ['Biscoff Cookies Shake', 219, 249], ['Salted Caramel Shake', 219, 249], ['Mixberry Shake', 229, 259], ['Cookies & Cream Shake', 229, 259], ['Protein Shake', 229, 259]] },
  { id: 'tea', label: 'Tea', bg: '#CFE0B8', fg: '#2A1810', liquid: '#B5652E', layer: '#B5652E', accent: '#FBF6EE', parts: ['steam', 'handle'], items: [
    ['Green Honey Tea', null, 129], ['Spiced Chai Latte', null, 149], ['Blue Pea Tea', null, 149], ['Hibiscus Tea', null, 149], ['Yuzu Lemon Iced Tea', 179, 199], ['Rose Petal Iced Tea', 179, 199], ['Mint Mojito Iced Tea', 179, 199], ['Peach Barrel Iced Tea', 179, 199]] },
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

/* ======================= SALON TABLES ======================= */
const ptable = (rows) => '<thead><tr><th>Service</th><th>Men</th><th>Women</th></tr></thead><tbody>' +
  rows.map(r => `<tr><td>${r[0]}</td><td>${rupee(r[1])}</td><td>${rupee(r[2])}</td></tr>`).join('') + '</tbody>';
$('[data-table="cuts"]').innerHTML = ptable(CUTS);
$('[data-table="spa"]').innerHTML = ptable(SPA);
$('.facials').innerHTML = FACIALS.map(f => `<li><span>${f[0]}<span class="tier">${f[2]}</span></span><span>${rupee(f[1])}</span></li>`).join('');

/* ======================= MENU SHELF ======================= */
const menuEl = $('.menu'), tabs = $('.tabs'), list = $('.menu-list'), cup = $('.menu-cup');
tabs.innerHTML = MENU.map((c, i) => `<button class="tab" role="tab" id="tab-${c.id}" aria-selected="${i === 0}" data-i="${i}">${c.label}</button>`).join('');
function setCat(i, first) {
  const c = MENU[i];
  $$('.tab', tabs).forEach((t, j) => t.setAttribute('aria-selected', j === i));
  list.setAttribute('aria-labelledby', 'tab-' + c.id);
  Object.entries({ '--bg': c.bg, '--fg': c.fg, '--liquid': c.liquid, '--layer': c.layer, '--accent': c.accent }).forEach(([k, v]) => menuEl.style.setProperty(k, v));
  ['steam', 'handle', 'ice', 'straw', 'whip'].forEach(p => { const el = $('.mc-' + p, cup); if (el) el.style.opacity = c.parts.includes(p) ? 1 : 0; });
  $('.mc-layer', cup).setAttribute('y', c.id === 'iced' ? 250 : 130);
  $('.mc-liquid', cup).setAttribute('y', c.parts.includes('whip') ? 100 : 130);
  $('.menu-count-n').textContent = c.items.length;
  list.innerHTML = c.items.map(it => `<li><span class="nm">${it[0].replace('&', '&amp;')}</span><span class="pr">${rupee(it[1])}</span><span class="pr">${rupee(it[2])}</span></li>`).join('');
  if (animated && !first) {
    gsap.fromTo(cup, { rotate: -8, scale: .9, y: 20 }, { rotate: 0, scale: 1, y: 0, duration: .9, ease: 'elastic.out(1,.6)' });
    gsap.from($$('li', list), { y: 24, opacity: 0, duration: .5, stagger: .03, ease: 'power3.out' });
  }
}
tabs.addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) setCat(+b.dataset.i); });
tabs.addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
  const cur = $$('.tab', tabs).findIndex(t => t.getAttribute('aria-selected') === 'true');
  const n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + MENU.length) % MENU.length;
  setCat(n); $$('.tab', tabs)[n].focus();
});
setCat(0, true);

/* ======================= COFFEE BUILDER ======================= */
const STEPS = [
  { key: 'base', title: 'Pick your base', text: 'Espresso, cold brew or matcha. Everything else builds on it.', opts: [
    ['espresso', 'Espresso', '#3B2014'], ['coldbrew', 'Cold brew', '#24130B'], ['matcha', 'Matcha', '#7FA650']] },
  { key: 'milk', title: 'Pour the milk', text: 'Dairy as standard. Oat, almond or soy for ₹50 more.', opts: [
    ['dairy', 'Dairy', '#F3E6D3'], ['oat', 'Oat', '#E8D2AC', '+₹50'], ['almond', 'Almond', '#EFDCC2', '+₹50'], ['soy', 'Soy', '#F2E8CF', '+₹50'], ['none', 'No milk', '#8A5A3C']] },
  { key: 'flavour', title: 'Add a flavour', text: 'House syrups, drizzled down the glass.', opts: [
    ['none', 'Keep it plain', '#FBF6EE'], ['hazelnut', 'Hazelnut', '#9C5B2C'], ['caramel', 'Caramel', '#D08A2E'], ['vanilla', 'Vanilla', '#EBCB85'], ['irish', 'Irish', '#6E3F22']] },
  { key: 'temp', title: 'Hot or iced?', text: 'Pune afternoons usually vote iced.', opts: [
    ['iced', 'Iced', '#CFE6EE'], ['hot', 'Hot', '#E0703A']] },
  { key: 'finish', title: 'Finish it', text: 'A last touch, if you want one.', opts: [
    ['none', 'As it is', '#FBF6EE'], ['foam', 'Milk foam', '#F7EBDA'], ['shot', 'Extra shot', '#3B2014', '+₹30'], ['icecream', 'Ice cream', '#FCEFD9', '+₹40']] },
];
const choice = { base: 'espresso', milk: 'dairy', flavour: 'hazelnut', temp: 'iced', finish: 'none' };
let size = 0, stepP = [0, 0, 0, 0, 0], active = 0;
const colorOf = (k, v) => STEPS.find(s => s.key === k).opts.find(o => o[0] === v)[2];
const labelOf = (k, v) => STEPS.find(s => s.key === k).opts.find(o => o[0] === v)[1];

$('.b-rail').innerHTML = STEPS.map((s, i) => `<li><button type="button" data-step="${i}" aria-label="Step ${i + 1}: ${s.title}">${i + 1}</button></li>`).join('');
$('.b-steps').innerHTML = STEPS.map((s, i) => `<div class="b-step" data-i="${i}"><h3>${s.title}</h3><p>${s.text}</p><div class="chips" role="group" aria-label="${s.title}">` +
  s.opts.map(o => `<button type="button" class="chip" data-k="${s.key}" data-v="${o[0]}" aria-pressed="${choice[s.key] === o[0]}"><i style="background:${o[2]}"></i>${o[1]}${o[3] ? ` <small>${o[3]}</small>` : ''}</button>`).join('') + '</div></div>').join('');

function resolve() {
  const c = choice, iced = c.temp === 'iced' || c.base === 'coldbrew', F = c.flavour === 'none' ? '' : labelOf('flavour', c.flavour);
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
  return { name, base: price[size], lines, iced };
}

function updateTicket() {
  const r = resolve();
  $('.ticket-name').textContent = r.name;
  $('.ticket-lines').innerHTML = [[r.name + ` (${size ? 350 : 250} ml)`, r.base], ...r.lines].map(l => `<li><span>${l[0]}</span><span>${l[1] ? rupee(l[1]) : 'incl.'}</span></li>`).join('');
  const total = r.base + r.lines.reduce((s, l) => s + l[1], 0);
  $('.ticket-sum').textContent = rupee(total);
  const extras = r.lines.map(l => l[0].toLowerCase()).join(', ');
  $('.ticket-cta').href = WA_CAFE + encodeURIComponent(`Hi Cafelon Café! I'd like to order: ${r.name} (${size ? 350 : 250} ml)${extras ? ' with ' + extras : ''}.`);
  // cold brew is always served iced
  const hotChip = $('.chip[data-k="temp"][data-v="hot"]');
  hotChip.disabled = choice.base === 'coldbrew';
}

const svgEl = id => document.getElementById(id);
const bBase = svgEl('bBase'), bMilk = svgEl('bMilk'), bShot = svgEl('bShot'), bFoam = svgEl('bFoam'), bSurf = svgEl('bSurface'),
  bSyrup = svgEl('bSyrup'), bIce = svgEl('bIce'), bScoop = svgEl('bScoop'), bSteam = svgEl('bSteam'), bStraw = svgEl('bStraw'), bStream = svgEl('bStream');
bIce.innerHTML = [0, 1, 2, 3].map(() => '<rect width="44" height="44" rx="9" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-width="3"/>').join('');
const cubes = $$('rect', bIce);
const hw = y => 92 - (y - 110) / 312 * 18; // half-width of the glass at height y
const setR = (el, y, h, fill) => { el.setAttribute('y', y); el.setAttribute('height', Math.max(0, h)); if (fill) el.setAttribute('fill', fill); };

function renderCup() {
  const c = choice, p = stepP, iced = c.temp === 'iced' || c.base === 'coldbrew', hot = !iced;
  const baseC = colorOf('base', c.base);
  let milkC = c.milk === 'none' ? (c.base === 'matcha' ? '#9DBE73' : '#5A3320') : colorOf('milk', c.milk);
  if (c.milk !== 'none') milkC = mix(milkC, baseC, hot ? .45 * p[3] + .06 : .06);
  if (c.flavour !== 'none') milkC = mix(milkC, colorOf('flavour', c.flavour), .12 * p[2]);
  let top = 436;
  const h0 = 104 * easeOut(p[0]); setR(bBase, top - h0, h0 + 10, baseC); top -= h0;
  const h1 = (c.milk === 'none' ? 140 : 168) * easeOut(p[1]); setR(bMilk, top - h1, h1, milkC); top -= h1;
  const h2 = c.finish === 'shot' ? 22 * p[4] : 0; setR(bShot, top - h2, h2, '#3B2014'); top -= h2;
  const h3 = c.finish === 'foam' ? 30 * p[4] : 0; setR(bFoam, top - h3, h3); top -= h3;
  const topC = h3 > 1 ? '#FFF8EE' : h2 > 1 ? '#5A3320' : h1 > 1 ? mix(milkC, '#ffffff', .15) : mix(baseC, '#ffffff', .12);
  bSurf.setAttribute('cy', top); bSurf.setAttribute('rx', hw(top)); bSurf.setAttribute('fill', topC); bSurf.style.opacity = top < 434 ? 1 : 0;
  bSyrup.setAttribute('stroke', c.flavour === 'none' ? 'transparent' : colorOf('flavour', c.flavour));
  bSyrup.style.strokeDashoffset = 340 * (1 - p[2]);
  const xs = [150, 206, 244, 178];
  cubes.forEach((cb, i) => {
    const q = iced ? easeOut(clamp((p[3] - i * .12) / .5)) : 0;
    const ty = Math.max(top - 14, 130) + (i % 2) * 34 + (i > 1 ? 10 : 0);
    cb.setAttribute('transform', `translate(${xs[i] - 22} ${lerp(-120, ty, q)}) rotate(${lerp(-40, (i % 2 ? 14 : -10), q)} 22 22)`);
    cb.style.opacity = q > 0 ? 1 : 0;
  });
  bSteam.style.opacity = hot ? p[3] : 0;
  bStraw.style.opacity = iced ? clamp(p[3] * 2 - 1) : 0;
  const s = c.finish === 'icecream' ? easeBack(p[4]) : 0;
  bScoop.style.opacity = s > 0 ? 1 : 0;
  bScoop.setAttribute('transform', `translate(200 ${top - 12}) scale(${Math.max(s, .001)}) translate(-200 0)`);
  // pour stream
  const lp = p[active];
  const pours = active === 0 || active === 1 || (active === 2 && c.flavour !== 'none') || (active === 4 && (c.finish === 'shot' || c.finish === 'foam'));
  const on = animated && pours && lp > .02 && lp < .9;
  const streamC = active === 0 ? baseC : active === 1 ? (c.milk === 'none' ? '#5A3320' : colorOf('milk', c.milk)) : active === 2 ? colorOf('flavour', c.flavour) : c.finish === 'shot' ? '#3B2014' : '#F7EBDA';
  bStream.setAttribute('fill', streamC); bStream.setAttribute('width', active === 2 ? 6 : 10); bStream.setAttribute('x', active === 2 ? 197 : 195);
  bStream.setAttribute('height', on ? top + 60 : 0);
}

function setActive(i) {
  active = i;
  $$('.b-step').forEach((el, j) => el.classList.toggle('on', j === i));
  $$('.b-rail li').forEach((el, j) => { el.classList.toggle('on', j === i); el.classList.toggle('done', j < i); });
}

$('.b-steps').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b || b.disabled) return;
  choice[b.dataset.k] = b.dataset.v;
  if (b.dataset.k === 'base' && b.dataset.v === 'coldbrew') choice.temp = 'iced';
  $$('.chip').forEach(ch => ch.setAttribute('aria-pressed', choice[ch.dataset.k] === ch.dataset.v));
  updateTicket(); renderCup();
});
$('.size').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  size = +b.dataset.size;
  $$('.size button').forEach(x => x.setAttribute('aria-pressed', x === b));
  updateTicket();
});
updateTicket();
if (!animated) { stepP = [1, 1, 1, 1, 1]; active = 4; $$('.b-step').forEach(el => el.classList.add('on')); $('.b-rail').hidden = true; renderCup(); }

/* ======================= HAIR LENGTH TOOL ======================= */
const range = $('#lenRange'), hairPath = svgEl('hairPath'), hairClip = svgEl('hairClipPath'), strands = svgEl('hairStrands');
const STOPS = [258, 350, 455, 565];
let treat = 1;
$('.treat-chips').innerHTML = TREATMENTS.map((t, i) => `<button type="button" class="chip" data-t="${i}" aria-pressed="${i === treat}">${t[0]}</button>`).join('');
function hairD(b) {
  const xr = 290 + (b - 258) * .07, xl = 400 - xr, n = 6, st = (xr - xl) / n;
  let d = `M200 70 C264 70 294 116 292 178 C${xr + 4} ${b - 110} ${xr} ${b - 60} ${xr} ${b - 14}`;
  for (let i = 0; i < n; i++) { const x1 = xr - st * (i + 1); d += ` Q${x1 + st / 2} ${b + (i % 2 ? 4 : 16)} ${x1} ${b - 14}`; }
  return d + ` C${xl} ${b - 60} ${xl - 4} ${b - 110} 108 178 C106 116 136 70 200 70Z`;
}
function renderHair() {
  const v = +range.value, i = Math.min(2, Math.floor(v)), b = lerp(STOPS[i], STOPS[i + 1], v - i), idx = Math.round(v);
  const d = hairD(b); hairPath.setAttribute('d', d); hairClip.setAttribute('d', d);
  strands.innerHTML = [-50, -24, 0, 26, 52].map((o, k) => `<path d="M${200 + o * .4} 86 C${200 + o * 1.3} 170 ${200 + o * 1.1 + (k % 2 ? 14 : -14)} ${b * .7} ${200 + o * 1.25} ${b - 22}"/>`).join('');
  range.style.setProperty('--p', (v / 3 * 100) + '%');
  range.setAttribute('aria-valuetext', LENGTHS[idx]);
  const [tn, prices] = TREATMENTS[treat], pr = prices[idx];
  $('.lp-treat').textContent = tn; $('.lp-len').textContent = LENGTHS[idx];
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
  $$('.chip', $('.treat-chips')).forEach(x => x.setAttribute('aria-pressed', x === b));
  renderHair();
  if (animated) gsap.fromTo('.lp-value', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .4, ease: 'power3.out' });
});
renderHair();

/* ======================= BOOK MENU & FOOTER ======================= */
const bookBtn = $('.book-toggle'), bookMenu = $('#bookMenu');
bookBtn.addEventListener('click', () => { const o = bookMenu.hidden; bookMenu.hidden = !o; bookBtn.setAttribute('aria-expanded', o); });
document.addEventListener('click', e => { if (!e.target.closest('.book')) { bookMenu.hidden = true; bookBtn.setAttribute('aria-expanded', false); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { bookMenu.hidden = true; bookBtn.setAttribute('aria-expanded', false); } });
const footer = $('.footer');
new ResizeObserver(() => document.querySelector('main').style.setProperty('--fh', footer.offsetHeight + 'px')).observe(footer);

if (!animated) return;

/* ======================= MOTION ======================= */
gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis({ lerp: .1 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
const nav = $('.nav');
lenis.on('scroll', ({ direction, scroll }) => nav.classList.toggle('hide', direction === 1 && scroll > 300));
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const t = a.getAttribute('href'); if (t.length < 2) return;
  e.preventDefault(); lenis.scrollTo(t === '#top' ? 0 : t, { duration: 1.6 });
}));

// split headings into words
$$('.split').forEach(h => {
  h.setAttribute('aria-label', h.textContent.trim());
  h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="wd" aria-hidden="true"><span>${w}</span></span>`).join(' ');
});

// --- loader + intro ---
lenis.stop();
const intro = gsap.timeline({ paused: true });
intro.to('.loader', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' })
  .from('.word', { yPercent: 30, opacity: 0, duration: 1.1, ease: 'expo.out' }, '-=.45')
  .from('.door-face > *', { y: 30, opacity: 0, duration: .9, stagger: .05, ease: 'expo.out' }, '<.1')
  .add(() => { $('.loader').remove(); lenis.start(); });
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]).then(() => setTimeout(() => { ScrollTrigger.refresh(); intro.play(); }, 900));

// --- hero: CAFÉ + SALON -> CAFÉLON, then the doors open ---
const word = $('.word'), spacer = $('.int-spacer');
const heroTl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=230%', pin: true, scrub: 1, invalidateOnRefresh: true } });
heroTl
  .fromTo('.hero-hint', { opacity: 1 }, { opacity: 0, duration: .06, immediateRender: false }, 0)
  .fromTo('.w-plus', { maxWidth: '1em' }, { rotate: 180, scale: 0, opacity: 0, maxWidth: '0em', marginLeft: 0, marginRight: 0, duration: .22, ease: 'power2.in' }, .02)
  .to('.w-sa span', { yPercent: 140, rotate: i => i ? 24 : -30, opacity: 0, duration: .22, stagger: .04, ease: 'power2.in' }, .06)
  .fromTo('.w-sa', { maxWidth: '1.6em' }, { maxWidth: '0em', duration: .2, ease: 'power3.inOut' }, .14)
  .fromTo('.w-bean', { yPercent: -260, rotate: -120, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: .14, ease: 'back.out(2.2)' }, .24)
  .fromTo('.door-cap, .door-tag', { opacity: 1, y: 0 }, { opacity: 0, y: -20, duration: .12, immediateRender: false }, .2)
  .to('.door-l', { rotationY: 96, '--shade': .35, duration: .45, ease: 'power2.inOut' }, .38)
  .to('.door-r', { rotationY: -96, '--shade': .35, duration: .45, ease: 'power2.inOut' }, .38)
  .to('.door-art', { scale: .8, duration: .45 }, .38)
  .set('.door', { autoAlpha: 0 }, .84)
  .to(word, { y: () => { const s = spacer.getBoundingClientRect(), st = $('.hero-stage').getBoundingClientRect(); return s.top + s.height / 2 - st.top - word.offsetTop; }, scale: .86, duration: .4, ease: 'power2.inOut' }, .45)
  .fromTo('.eyebrow, .int-lede, .int-cta', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .25, stagger: .05 }, .62)
  .fromTo('.int-art-l', { xPercent: -80, rotate: -30, opacity: 0 }, { xPercent: 0, rotate: 0, opacity: 1, duration: .3 }, .6)
  .fromTo('.int-art-r', { xPercent: 80, rotate: 30, opacity: 0 }, { xPercent: 0, rotate: 0, opacity: 1, duration: .3 }, .6);

// --- marquee speeds up with scroll velocity ---
const marq = gsap.to('.band-track', { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
ScrollTrigger.create({ onUpdate: s => { marq.timeScale(1 + Math.min(Math.abs(s.getVelocity()) / 250, 8)); gsap.to(marq, { timeScale: 1, duration: .8, overwrite: true }); } });

// --- generic reveals ---
$$('.split').forEach(h => gsap.from($$('.wd > span', h), { yPercent: 110, duration: 1.1, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } }));
$$('[data-reveal]').forEach(el => gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
gsap.from('.idea-plus', { rotate: -180, scale: 0, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.idea-split', start: 'top 80%' } });
$$('.chapter').forEach(ch => gsap.fromTo($('.chapter-title', ch), { scale: .82 }, { scale: 1.06, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: true } }));

// --- a day at Cafelon: horizontal + sky ---
const track = $('.day-track'), sun = $('.sun'), dayEl = $('.day');
const sky = gsap.utils.interpolate(['#F7E3B8', '#FCEBC6', '#F8D7A0', '#EBA275', '#2A1810']);
const ink = gsap.utils.interpolate(['#2A1810', '#2A1810', '#2A1810', '#2A1810', '#F6EEDF']);
const dist = () => track.scrollWidth - innerWidth;
gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: {
  trigger: dayEl, start: 'top top', end: () => '+=' + Math.max(dist(), innerHeight), pin: true, scrub: 1, invalidateOnRefresh: true,
  onUpdate: s => {
    const p = s.progress;
    dayEl.style.background = sky(p); $('.day-head').style.color = ink(p);
    sun.style.left = lerp(8, 92, p) + '%'; sun.style.top = (40 - 26 * Math.sin(Math.PI * p)) + '%';
    const night = p > .82;
    sun.style.background = night ? '#F6EEDF' : ''; sun.style.boxShadow = night ? '0 0 60px 10px rgba(246,238,223,.25)' : '';
  } } });

// --- coffee builder: scroll pours each step ---
const builderST = ScrollTrigger.create({
  trigger: '.builder', start: 'top top', end: '+=500%', pin: true, scrub: true,
  onUpdate: s => {
    const f = s.progress * 5;
    stepP = stepP.map((_, i) => clamp((f - i) / .85));
    const a = Math.min(4, Math.floor(f));
    if (a !== active || !$('.b-step.on')) setActive(a);
    renderCup();
  } });
setActive(0); renderCup();
$('.b-rail').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const i = +b.dataset.step;
  lenis.scrollTo(builderST.start + (builderST.end - builderST.start) * ((i + .9) / 5), { duration: 1.2 });
});

// --- bridge: coffee becomes hair ---
const strandPaths = $$('.bridge-strands path');
strandPaths.forEach(p => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
gsap.timeline({ scrollTrigger: { trigger: '.bridge', start: 'top top', end: '+=160%', pin: true, scrub: 1 } })
  .to(strandPaths, { strokeDashoffset: 0, duration: .7, stagger: .05, ease: 'none' }, 0)
  .from('.bridge-a', { yPercent: 60, opacity: 0, duration: .25 }, .05)
  .from('.bridge-b', { yPercent: 60, opacity: 0, duration: .25 }, .3)
  .to('.bridge', { backgroundColor: '#4A2230', duration: .4 }, .2)
  .to('.bridge', { backgroundColor: '#F3C1B6', color: '#4A2230', duration: .3 }, .7);

// --- salon cards stack ---
const cards = $$('.scard');
cards.forEach((c, i) => {
  if (i < cards.length - 1) gsap.to(c, { scale: .92, rotate: i % 2 ? .8 : -.8, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 90%', end: 'top 20%', scrub: true } });
  gsap.from($('.scard-art', c), { rotate: -14, scale: .8, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 20%', scrub: true } });
});

// --- hair grows in on first view ---
ScrollTrigger.create({ trigger: '.length', start: 'top 70%', once: true, onEnter: () => {
  gsap.fromTo(range, { value: 0 }, { value: 1, duration: 1.4, ease: 'power3.inOut', onUpdate: renderHair });
} });

// --- counters ---
$$('.num-n').forEach(n => {
  const to = +n.dataset.count, o = { v: 0 };
  gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%' }, onUpdate: () => n.textContent = Math.round(o.v) });
});

addEventListener('load', () => ScrollTrigger.refresh());
})();
