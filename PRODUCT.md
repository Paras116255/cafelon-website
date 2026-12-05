# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: static multi-page HTML/CSS/JS (Home, Café, Salon, Visit) with GSAP + ScrollTrigger and Lenis from CDNs. Chosen because the site is a handful of content pages with heavy scroll motion, needs no backend, and must deploy anywhere (Netlify, Vercel, GitHub Pages) without a build step. Previous versions stay reachable from a versions page.

## Users

The new generation: Gen Z and young millennials in and around Kharadi, Pune. Not aimed at older audiences. Exact segments (IT workers, students, residents) are not confirmed; treat "young, social, trend-aware" as the target and don't narrow further without asking.

## Product Purpose

Cafelon is a coffee bar and a hair & skin salon behind one door at SSR Tower, Kharadi, Pune. The website must make "café + salon" obvious at first glance, separate the two offers clearly, and get visitors to book a table or a salon appointment on WhatsApp, or walk in. Success: a visitor understands the concept within one or two scrolls and acts.

## Positioning

One place where you can order a cold brew and get a haircut, hair spa or facial in the same visit. Neighbouring cafés or salons can't claim both behind one door.

## Operating Context

- Bookings happen on WhatsApp: café +91 96651 44661, salon +91 96653 4461 (salon number has only 9 digits; needs confirming with the owner).
- Open daily 8:00–22:00. Address: Shop Nos. A6 & A7, SSR Tower, South Main Road, Kharadi, next to EON School, Pune 411014. Instagram @thecafelon.
- Menu: 56 drinks across Hot Coffee, Iced Coffee, Brewed, Frappé, Shakes, Tea; two sizes (250/350 ml); oat/almond/soy +₹50, syrups +₹40, ice cream +₹40, extra shot +₹30.
- Salon: 22 services: cuts & grooming (men/women prices), three hair-spa tiers, treatments priced by hair length (Straightening, Keratin, Olaplex, Kera Smoothing, Botoplex), nine facials incl. bridal; body massage/spa and prepaid packages on enquiry.

## Capabilities and Constraints

- Price lists are the source of truth from the original site (`index.html`, `menu.html`, `salon.html` at repo root). Olaplex "up to mid back ₹400" looks like a typo; confirm before publishing.
- Existing interactive pieces worth keeping: a scroll-driven "build your cup" that maps choices to real menu items and prices, a hair-length price tool, WhatsApp order/booking links with prefilled messages.
- The homepage must stay short; detail lives on separate Café, Salon and Visit pages.
- All earlier versions (original site, v2 drafts) must remain accessible.

## Brand Commitments

- Name: Cafelon / Cafélon. Brand colours: green and yellow.
- Locked landing typography: condensed heavy caps "CAFE + SALON" merging into "CAFÉLON" on scroll.
- Final assets: coffee bean and silver scissors cutouts (Figma file "Cafelon — website renders", node 4:3), now `v2/assets/bean.png`, `v2/assets/scissors.png`.
- References the user chose: palmo.co.in, newmixcoffee.com, beevrac.fr, accentboissons.com, banhmivietnam.xyz, mrspringmrsfresh.com, more-nutrition.webflow.io, henrietta.wearetattoodigital.com, nkora.co.uk. Take inspiration, never copy.
- Custom cursor: scissors over café content, coffee bean over salon content.

## Evidence on Hand

- AI-generated product renders in `v2/assets/` (drinks, salon products, hair photo). These are not photos of the real space; no real photography of the café or salon exists yet.
- No testimonials, reviews, press or customer counts exist; never invent them.

## Product Principles

1. Café + salon must read at first glance, before any scroll.
2. Show, don't tell: fewer words, more interaction and imagery.
3. Every path ends in a real action: WhatsApp booking, directions, or the menu.
4. Prices shown are the real menu; no invented offers or claims.
