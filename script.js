/* Cafelon — shared site script
   Works without GSAP/Lenis (content stays visible); adds 3D scroll effects when they load. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const body = document.body;
  const now = new Date();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (!hasGsap) root.classList.add("no-gsap");
  const store = {
    get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} },
  };

  // Always start at the top (the scroll story should play from the beginning)
  if ("scrollRestoration" in history && !location.hash) {
    history.scrollRestoration = "manual";
    scrollTo(0, 0);
  }

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && hasGsap && !reduced) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const stopScroll = () => lenis?.stop();
  const startScroll = () => lenis?.start();

  // same-page anchors
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const t = a.getAttribute("href");
      if (t.length < 2 || !$(t)) return;
      e.preventDefault();
      lenis ? lenis.scrollTo(t, { offset: -90 }) : $(t).scrollIntoView({ behavior: "smooth" });
    })
  );
  if (location.hash && lenis) {
    const t = $(location.hash);
    if (t) setTimeout(() => lenis.scrollTo(t, { offset: -90, immediate: true }), 50);
  }

  /* ---------- Section themes (home page colour shifts) ---------- */
  const themed = $$("[data-theme]").filter((el) => el !== body);
  if (themed.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (body.dataset.theme = e.target.dataset.theme)),
      { rootMargin: "-50% 0px -50% 0px" }
    );
    themed.forEach((s) => io.observe(s));
  }

  /* ---------- Nav: hide on scroll down, mobile overlay ---------- */
  const nav = $("#nav");
  let lastY = scrollY;
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("is-hidden", y > lastY && y > 300 && !overlay.classList.contains("is-open"));
    lastY = y;
  }, { passive: true });

  const toggle = $("#navToggle");
  const overlay = $("#menuOverlay");
  const setMenu = (open) => {
    overlay.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
    overlay.setAttribute("aria-hidden", String(!open));
    open ? stopScroll() : startScroll();
  };
  toggle.addEventListener("click", () => setMenu(!overlay.classList.contains("is-open")));
  document.addEventListener("keydown", (e) => e.key === "Escape" && overlay.classList.contains("is-open") && setMenu(false));

  /* ---------- Page transitions ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (a.target === "_blank" || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.protocol !== location.protocol || url.host !== location.host) return;
    if (!/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page / anchor
    e.preventDefault();
    root.classList.add("is-leaving");
    setTimeout(() => (location.href = url.href), reduced ? 0 : 560);
  });
  addEventListener("pageshow", (e) => e.persisted && root.classList.remove("is-leaving"));

  /* ---------- Loader / ready ---------- */
  const curtain = $(".curtain");
  const ready = new Promise((resolve) => {
    if (!curtain?.classList.contains("curtain--loader")) return setTimeout(resolve, 250);
    const count = $(".curtain__count", curtain);
    const seen = store.get("cafelon-seen");
    const minTime = seen ? 300 : 1500;
    const start = performance.now();
    let sceneDone = !!window.__sceneDone;
    addEventListener("scene:done", () => (sceneDone = true), { once: true });
    const tick = () => {
      const t = performance.now() - start;
      const pct = Math.min(100, Math.round((t / minTime) * (sceneDone ? 100 : 88)));
      if (count) count.textContent = String(pct).padStart(3, "0") + "%";
      if ((sceneDone && t >= minTime) || t > 2400) {
        if (count) count.textContent = "100%";
        curtain.classList.add("is-done");
        store.set("cafelon-seen", "1");
        setTimeout(resolve, 200);
      } else requestAnimationFrame(tick);
    };
    tick();
  });

  /* ---------- Custom cursor ---------- */
  if (finePointer && !reduced) {
    const c = document.createElement("div");
    c.className = "cursor";
    c.innerHTML = "<span></span>";
    body.appendChild(c);
    const label = c.firstChild;
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
    document.addEventListener("pointerleave", () => c.classList.add("is-hidden"));
    document.addEventListener("pointerenter", () => c.classList.remove("is-hidden"));
    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      c.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("pointerover", (e) => {
      const l = e.target.closest("[data-cursor]");
      const h = e.target.closest("a, button, label, select, input, textarea");
      c.classList.toggle("is-label", !!l);
      c.classList.toggle("is-hover", !l && !!h);
      label.textContent = l ? l.dataset.cursor : "";
    });
  }

  /* ---------- 3D tilt + magnetic buttons ---------- */
  if (finePointer && !reduced) {
    $$("[data-tilt]").forEach((el) => {
      const max = +el.dataset.tilt || 10;
      if (!$(".tilt__glare", el)) el.insertAdjacentHTML("beforeend", '<span class="tilt__glare"></span>');
      el.classList.add("tilt");
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.transition = "transform 0.15s ease-out";
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateZ(10px)`;
        el.style.setProperty("--gx", px * 100 + "%");
        el.style.setProperty("--gy", py * 100 + "%");
      });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)";
        el.style.transform = "";
        setTimeout(() => (el.style.transition = ""), 700);
      });
    });
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }

  /* ---------- Split headings into words ---------- */
  const split = (el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(" "));
            const w = document.createElement("span");
            w.className = "w";
            w.innerHTML = `<span class="w__i"></span>`;
            w.firstChild.textContent = part;
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    };
    walk(el);
    return $$(".w__i", el);
  };

  /* ---------- Scroll animations (GSAP) ---------- */
  ready.then(() => {
    if (!hasGsap || reduced) return;

    // Headlines: words flip up in 3D
    $$("[data-split]").forEach((el) => {
      const words = split(el);
      gsap.from(words, {
        yPercent: 115, rotateX: -75, opacity: 0, transformPerspective: 600,
        duration: 1.2, ease: "expo.out", stagger: 0.06,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Elements tilt up out of the page as they scroll in
    // (the trigger must not be the transformed element, or its tilted start
    //  position would be measured instead of its real one)
    $$("[data-depth]").forEach((el) => {
      let trigger = el;
      let targets = [...el.children];
      if (el.dataset.depth !== "children") {
        trigger = document.createElement("div");
        trigger.className = "depth-wrap";
        el.parentNode.insertBefore(trigger, el);
        trigger.appendChild(el);
        targets = [el];
      }
      gsap.from(targets, {
        rotateX: 24, y: 80, z: -140, opacity: 0, transformPerspective: 1300, transformOrigin: "50% 0%",
        ease: "power2.out", stagger: 0.08,
        scrollTrigger: { trigger, start: "top 92%", end: "top 50%", scrub: 0.9 },
      });
    });

    // Cards swing in from the sides
    $$("[data-swing]").forEach((el) => {
      [...el.children].forEach((card, i, all) => {
        const mid = (all.length - 1) / 2;
        const side = i - mid;
        gsap.from(card, {
          rotateY: side * -38 || 0, rotateX: side === 0 ? 30 : 0, x: side * 120, z: -260, opacity: 0,
          transformPerspective: 1500,
          scrollTrigger: { trigger: el, start: "top 90%", end: "top 40%", scrub: 1 },
        });
      });
    });

    // Image parallax
    $$("[data-parallax]").forEach((img) => {
      gsap.fromTo(img, { yPercent: -7, scale: 1.12 }, {
        yPercent: 7, scale: 1.12, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    // Inner-page hero: image tips back and recedes as you scroll away
    $$(".phero").forEach((h) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: "top top", end: "bottom top", scrub: true } });
      tl.to($(".phero__media", h), { rotateX: 14, scale: 1.18, yPercent: 12, ease: "none" }, 0)
        .to($(".phero__content", h), { yPercent: -35, opacity: 0, z: -200, ease: "none" }, 0);
    });

    // Home hero copy drifts back into depth
    const hero = $(".hero");
    if (hero) {
      gsap.to($(".hero__inner", hero), {
        yPercent: -18, opacity: 0, scale: 0.92, transformPerspective: 1200, rotateX: 10, ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
      });
    }

    // Marquee: speeds up with scroll velocity
    $$(".marquee__row").forEach((row, i) => {
      const dir = i % 2 ? 1 : -1;
      const tw = gsap.fromTo(row, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 38 + i * 8, ease: "none", repeat: -1 });
      ScrollTrigger.create({
        trigger: row, start: "top bottom", end: "bottom top",
        onUpdate: (self) => {
          const v = Math.min(Math.abs(self.getVelocity()) / 300, 6);
          gsap.to(tw, { timeScale: 1 + v, duration: 0.2, overwrite: true });
          gsap.to(tw, { timeScale: 1, duration: 1.2, delay: 0.2 });
        },
      });
    });

    // Horizontal 3D scroll (cover-flow) — desktop only, mobile keeps native swipe
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      $$(".hscroll").forEach((sec) => {
        const track = $(".hscroll__track", sec);
        const panels = $$(".hpanel", track);
        sec.classList.add("is-pinned");
        const dist = () => Math.max(0, track.scrollWidth - innerWidth);
        const flow = () => {
          const mid = innerWidth / 2;
          panels.forEach((p) => {
            const r = p.getBoundingClientRect();
            const d = (r.left + r.width / 2 - mid) / innerWidth;
            const ry = Math.max(-40, Math.min(40, -d * 48));
            p.style.transform = `perspective(1400px) rotateY(${ry}deg) translateZ(${-Math.abs(d) * 220}px)`;
          });
        };
        gsap.to(track, {
          x: () => -dist(), ease: "none",
          scrollTrigger: {
            trigger: sec, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8,
            invalidateOnRefresh: true, onUpdate: flow, onRefresh: flow,
          },
        });
        flow();
        return () => {
          sec.classList.remove("is-pinned");
          panels.forEach((p) => (p.style.transform = ""));
        };
      });
    });

    // Stacked review cards sink back as the next one arrives
    const cards = $$(".stack__card");
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.to(card, {
        scale: 0.92, rotateX: 10, filter: "brightness(0.78)", transformPerspective: 1600, ease: "none",
        scrollTrigger: { trigger: next, start: "top bottom", end: "top 20%", scrub: true },
      });
    });

    // Gallery ring
    const ring = $("#ring");
    if (ring) {
      const n = +getComputedStyle(ring).getPropertyValue("--n") || 12;
      const caps = $$(".ring__item", ring).map((it) => it.dataset.caption);
      const capEl = $("#ringCap");
      gsap.to(ring, {
        "--rot": -360, ease: "none",
        scrollTrigger: {
          trigger: ring.closest(".ring-sec"), start: "top top", end: "+=260%", pin: true, scrub: 1,
          onUpdate: (self) => {
            const idx = Math.round(self.progress * n) % n;
            if (capEl && capEl.textContent !== caps[idx]) capEl.textContent = caps[idx];
          },
        },
      });
    }

    // Footer wordmark letters rise in 3D
    $$(".footer__mark").forEach((mark) => {
      gsap.from([...mark.children], {
        yPercent: 100, rotateX: -90, opacity: 0, stagger: 0.05, ease: "power3.out",
        scrollTrigger: { trigger: mark, start: "top bottom", end: "bottom bottom", scrub: 1 },
      });
    });

    ScrollTrigger.refresh();
  });

  /* ---------- Tabs (café menu + salon) ---------- */
  $$("[data-tabgroup]").forEach((group) => {
    const tabs = $$(".tab[data-tab]", group);
    const panels = $$("[data-panel]", group);
    const card = $("[data-tab-card]", group);
    const img = card && $("img", card);
    const cap = $("[data-tab-caption]", group);
    tabs.forEach((tab) =>
      tab.addEventListener("click", () => {
        if (tab.classList.contains("is-active")) return;
        tabs.forEach((t) => {
          t.classList.toggle("is-active", t === tab);
          t.setAttribute("aria-selected", String(t === tab));
        });
        panels.forEach((p) => p.classList.toggle("is-active", p.dataset.panel === tab.dataset.tab));
        if (img && tab.dataset.img) {
          card.classList.add("is-flipping");
          setTimeout(() => {
            img.src = tab.dataset.img;
            img.alt = tab.dataset.alt || "";
            if (cap) cap.textContent = tab.dataset.alt || "";
            card.classList.remove("is-flipping");
          }, 350);
        }
        if (hasGsap) ScrollTrigger.refresh();
      })
    );
  });

  /* ---------- Open / closed status ---------- */
  // Opening hours [open, close] per day, Sunday first — keep in sync with the footer.
  // PLACEHOLDER: real hours not supplied yet.
  const HOURS = [[8, 22], [8, 22], [8, 22], [8, 22], [8, 22], [8, 22], [8, 22]];
  // Use India time regardless of the visitor's own timezone
  const ist = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const day = ist.getDay();
  const hour = ist.getHours() + ist.getMinutes() / 60;
  const [openAt, closeAt] = HOURS[day];
  const isOpen = hour >= openAt && hour < closeAt;
  $$(".js-open-status").forEach((el) => {
    el.textContent = isOpen ? `Open now · until ${closeAt}:00` : `Closed · opens ${openAt}:00`;
    el.classList.add(isOpen ? "open" : "closed");
  });

  /* ---------- Count-up numbers ---------- */
  const counters = $$("[data-count]");
  const fmt = new Intl.NumberFormat();
  const runCount = (el) => {
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || "";
    if (reduced) return (el.textContent = fmt.format(target) + suffix);
    const start = performance.now();
    const step = (t) => {
      const p = Math.min((t - start) / 1800, 1);
      el.textContent = fmt.format(Math.round(target * (1 - Math.pow(1 - p, 4)))) + (p === 1 ? suffix : "");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length && "IntersectionObserver" in window) {
    const co = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { co.unobserve(e.target); runCount(e.target); }
    }), { threshold: 0.4 });
    counters.forEach((c) => co.observe(c));
  } else counters.forEach((c) => (c.textContent = fmt.format(+c.dataset.count) + (c.dataset.suffix || "")));

  /* ---------- Gallery filter + lightbox ---------- */
  const gallery = $("#gallery");
  if (gallery) {
    const items = $$(".g-item", gallery);
    const filters = $$("[data-filter]");
    filters.forEach((btn) =>
      btn.addEventListener("click", () => {
        filters.forEach((b) => b.classList.toggle("is-active", b === btn));
        const f = btn.dataset.filter;
        items.forEach((it) => it.classList.toggle("is-hidden", !(f === "all" || it.dataset.cat === f)));
        if (hasGsap) ScrollTrigger.refresh();
      })
    );
    const lb = $("#lightbox");
    const lbImg = $("#lbImg");
    const lbCap = $("#lbCap");
    let idx = 0;
    const visible = () => items.filter((it) => !it.classList.contains("is-hidden"));
    const show = (i) => {
      const list = visible();
      idx = (i + list.length) % list.length;
      lbImg.src = list[idx].dataset.full;
      lbImg.alt = list[idx].dataset.caption;
      lbCap.textContent = list[idx].dataset.caption;
    };
    items.forEach((it) => it.addEventListener("click", () => {
      show(visible().indexOf(it));
      if (lb.showModal) { lb.showModal(); stopScroll(); } else window.open(it.dataset.full, "_blank");
    }));
    lb.addEventListener("close", startScroll);
    lb.addEventListener("click", (e) => {
      const a = e.target.closest("[data-lb]")?.dataset.lb;
      if (a === "close" || e.target === lb) lb.close();
      else if (a === "prev") show(idx - 1);
      else if (a === "next") show(idx + 1);
    });
    lb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
    let x0 = null;
    lb.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------- Booking / enquiry form ---------- */
  const form = $("#bookingForm");
  if (form) {
    const msg = $("#formMsg");
    const labels = { cafe: "Table reservation", salon: "Salon appointment", event: "Event / private booking", enquiry: "General enquiry" };
    form.elements.date.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split("T")[0];

    const sendLabel = $("#sendLabel");
    // Salon bookings go to the salon's WhatsApp; everything else to the café's
    const target = (type) => (type === "salon" ? "salon" : "cafe");
    const sync = () => {
      const type = form.elements.type.value;
      if (sendLabel) sendLabel.textContent = `Send to ${target(type) === "salon" ? "salon" : "café"} on WhatsApp`;
      $$("[data-show]", form).forEach((el) => {
        const show = el.dataset.show.split(" ").includes(type);
        el.hidden = !show;
        $$("input, select, textarea", el).forEach((input) => {
          if (input.closest("[data-show]") === el) input.disabled = !show;
        });
      });
    };
    $$('input[name="type"]', form).forEach((r) => r.addEventListener("change", sync));

    // Pre-fill from links like contact.html?type=salon&service=Glow%20Facial
    const params = new URLSearchParams(location.search);
    const preType = params.get("type");
    if (preType && labels[preType]) form.elements.type.value = preType;
    const preService = params.get("service");
    if (preService) {
      const opt = [...form.elements.service.options].find((o) => o.text === preService);
      if (opt) { form.elements.type.value = "salon"; opt.selected = true; }
    }
    sync();

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let firstBad = null;
      $$("input, select, textarea", form).forEach((field) => {
        if (field.disabled || field.type === "radio") return;
        const ok = field.checkValidity() && !(field.required && !field.value.trim());
        field.classList.toggle("invalid", !ok);
        if (!ok && !firstBad) firstBad = field;
      });
      if (firstBad) {
        msg.textContent = "Please complete the highlighted fields.";
        msg.className = "form-msg error";
        firstBad.focus();
        return;
      }
      const f = form.elements;
      const type = f.type.value;
      const lines = [`*${labels[type]} — Cafelon*`, `Name: ${f.name.value.trim()}`, `Phone: ${f.phone.value.trim()}`];
      if (!f.service.disabled) lines.push(`Service: ${f.service.value}`);
      if (!f.date.disabled) {
        const d = new Date(f.date.value + "T00:00");
        lines.push(`Date: ${d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}`);
        lines.push(`Time: ${f.time.value}`);
      }
      if (!f.guests.disabled) lines.push(`Guests: ${f.guests.value}`);
      if (f.message.value.trim()) lines.push(`Message: ${f.message.value.trim()}`);
      const text = lines.join("\n");
      const dest = target(type);
      const number = dest === "salon" ? form.dataset.waSalon : form.dataset.waCafe;
      window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      msg.textContent = `Thanks, ${f.name.value.trim().split(" ")[0]}! Hit send in WhatsApp and the ${dest === "salon" ? "salon" : "café"} will confirm shortly.`;
      msg.className = "form-msg success";
    });
    form.addEventListener("input", (e) => e.target.classList.remove("invalid"));
  }

  /* ---------- Floating WhatsApp / Call: Café or Salon chooser ---------- */
  const floatBtns = $$(".float__btn");
  const closeFloats = (except) => floatBtns.forEach((b) => {
    if (b === except) return;
    b.setAttribute("aria-expanded", "false");
    b.parentElement.classList.remove("is-open");
  });
  floatBtns.forEach((btn) =>
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !btn.parentElement.classList.contains("is-open");
      closeFloats(btn);
      btn.parentElement.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    })
  );
  document.addEventListener("click", (e) => !e.target.closest(".float") && closeFloats());
  document.addEventListener("keydown", (e) => e.key === "Escape" && closeFloats());

  $$(".js-year").forEach((el) => (el.textContent = now.getFullYear()));
})();
