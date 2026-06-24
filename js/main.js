/* ============================================================
   SORANNO'S — shared interaction engine
   Lenis smooth scroll + GSAP/ScrollTrigger, custom cursor,
   nav, fullscreen menu, marquee fill, reveals, 3D card tilt,
   count-up, parallax, form (mailto) handling.
   Loads after GSAP, ScrollTrigger and Lenis (CDN) in <head> defer.
   ============================================================ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";
  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------------- Lenis smooth scroll ---------------- */
  let lenis = null;
  if (typeof window.Lenis !== "undefined" && !reduceMotion) {
    lenis = new Lenis({ duration: 1.25, smoothWheel: true, lerp: 0.075, wheelMultiplier: 0.95 });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    if (hasGSAP && window.ScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
    }
  }
  // Smooth anchor jumps (works with or without Lenis)
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(el, { offset: -80 });
      else el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ---------------- Navigation ---------------- */
  const nav = document.querySelector(".nav");
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- Fullscreen menu ---------------- */
  const burger = document.querySelector(".nav__burger");
  const overlay = document.querySelector(".menu-overlay");
  if (overlay && !overlay.id) overlay.id = "menu-overlay";
  if (burger && overlay) burger.setAttribute("aria-controls", "menu-overlay");
  let lastFocus = null;

  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    if (burger) {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    if (open) {
      lastFocus = document.activeElement;
      const first = overlay && overlay.querySelector(".menu-overlay__link");
      if (first) setTimeout(() => first.focus(), 80);
    } else if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }
  function closeMenu() { setMenu(false); }

  if (burger) {
    burger.addEventListener("click", () =>
      setMenu(!document.body.classList.contains("menu-open"))
    );
  }
  // Trap Tab within the overlay while it is open
  if (overlay) {
    overlay.addEventListener("keydown", (e) => {
      if (e.key !== "Tab" || !document.body.classList.contains("menu-open")) return;
      const f = overlay.querySelectorAll('a[href], button');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  document.querySelectorAll(".menu-overlay__link").forEach((l) =>
    l.addEventListener("click", () => {
      // same-page anchors handled above; for cross-page links just close
      if (!l.getAttribute("href").startsWith("#")) closeMenu();
    })
  );
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ---------------- Custom cursor ---------------- */
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine && !reduceMotion) {
    const dot = document.createElement("div");
    const ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px) translate(-50%,-50%)";
    });
    function ringRaf() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
      requestAnimationFrame(ringRaf);
    }
    ringRaf();
    const hoverSel = 'a, button, .btn, .filter__btn, [data-cursor], .card, .dish, .delivery__card';
    document.querySelectorAll(hoverSel).forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
    });
  }

  /* ---------------- Marquee: duplicate track to fill ---------------- */
  document.querySelectorAll(".marquee").forEach((m) => {
    const track = m.querySelector(".marquee__track");
    if (!track) return;
    const clone = track.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    m.appendChild(clone);
  });

  /* ---------------- Reveal on scroll ---------------- */
  const revealEls = document.querySelectorAll("[data-reveal], .reveal-lines");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------------- Parallax (hero + chapter media) via GSAP ---------------- */
  if (hasGSAP && window.ScrollTrigger && !reduceMotion) {
    gsap.utils.toArray(".hero__media img").forEach((img) => {
      gsap.to(img, {
        yPercent: 16, scale: 1.18, ease: "none",
        scrollTrigger: { trigger: img.closest(".hero"), start: "top top", end: "bottom top", scrub: 1.1},
      });
    });
    gsap.utils.toArray(".chapter").forEach((ch) => {
      const img = ch.querySelector(".chapter__media img");
      if (!img) return;
      gsap.fromTo(img, { yPercent: -8 }, {
        yPercent: 8, ease: "none",
        scrollTrigger: { trigger: ch, start: "top bottom", end: "bottom top", scrub: 1.1},
      });
    });
    gsap.utils.toArray(".pagehead__media img").forEach((img) => {
      gsap.to(img, {
        yPercent: 14, ease: "none",
        scrollTrigger: { trigger: img.closest(".pagehead"), start: "top top", end: "bottom top", scrub: 1.1},
      });
    });
    // "Settle" zoom on split feature images — scale stays >=1 so the frame never gaps
    gsap.utils.toArray(".split__media img").forEach((img) => {
      gsap.fromTo(img, { scale: 1.14 }, {
        scale: 1, ease: "none",
        scrollTrigger: { trigger: img.closest(".split__media"), start: "top bottom", end: "center center", scrub: 1.1},
      });
    });
  }

  /* ---------------- 3D tilt on hover (cards) ---------------- */
  if (fine && !reduceMotion) {
    document.querySelectorAll(".dish, .delivery__card, .card").forEach((card) => {
      card.addEventListener("mouseenter", () => { card.style.transition = "transform 0.1s ease-out"; });
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "perspective(820px) rotateY(" + (px * 5).toFixed(2) + "deg) rotateX(" +
          (-py * 5).toFixed(2) + "deg) translateY(-6px)";
      });
      card.addEventListener("mouseleave", () => { card.style.transition = ""; card.style.transform = ""; });
    });
  }

  /* ---------------- Count-up numbers ---------------- */
  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const dec = (el.dataset.count.split(".")[1] || "").length;
    if (reduceMotion || !hasGSAP) { el.textContent = target + suffix; return; }
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target, duration: 1.6, ease: "power2.out",
      onUpdate() { el.textContent = obj.v.toFixed(dec) + suffix; },
    });
  }
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.5 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------------- Menu category filter (menu page) ---------------- */
  const filterBtns = document.querySelectorAll(".filter__btn");
  if (filterBtns.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll("[data-cat]").forEach((sec) => {
          const show = cat === "all" || sec.dataset.cat === cat;
          sec.style.display = show ? "" : "none";
        });
        if (lenis) lenis.resize();
        ScrollTrigger && ScrollTrigger.refresh();
      });
    });
  }

  /* ---------------- Click-to-expand "known for" cards ---------------- */
  document.querySelectorAll(".known__bar").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".known");
      if (!card) return;
      const open = card.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      const panel = card.querySelector(".known__panel");
      if (panel) panel.setAttribute("aria-hidden", String(!open));
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });

  /* ---------------- Forms → mailto compose ---------------- */
  document.querySelectorAll("form[data-mailto]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (typeof form.checkValidity === "function" && !form.checkValidity()) {
        if (form.reportValidity) form.reportValidity();
        return;
      }
      const to = form.dataset.mailto;
      const subjTpl = form.dataset.subject || "Website enquiry";
      const data = new FormData(form);
      let body = "";
      data.forEach((val, key) => { if (val) body += key + ": " + val + "\n"; });
      const link =
        "mailto:" + to +
        "?subject=" + encodeURIComponent(subjTpl) +
        "&body=" + encodeURIComponent(body);
      window.location.href = link;
      const note = form.querySelector(".form__status");
      if (note) note.textContent = "Opening your email app… if nothing happens, call us at (905) 990-6746.";
    });
  });

  /* ---------------- Year stamp ---------------- */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------------- Block past dates on date inputs (local time) ---------------- */
  const _now = new Date();
  const _today =
    _now.getFullYear() + "-" +
    String(_now.getMonth() + 1).padStart(2, "0") + "-" +
    String(_now.getDate()).padStart(2, "0");
  document.querySelectorAll('input[type="date"]').forEach((d) => { if (!d.min) d.min = _today; });

  /* ---------------- Hours: live open-now badge + highlight today ---------------- */
  (function () {
    const pill = document.querySelector("[data-open-pill]");
    const rows = document.querySelectorAll("[data-hours-list] [data-day]");
    if (!pill && !rows.length) return;
    // [open, close] in 24h decimal hours; null = closed.
    // KEEP IN SYNC with the displayed hours rows in index.html (.hours-list li[data-day]).
    const sched = { 0: [12, 22.5], 1: null, 2: [16, 22.5], 3: [16, 22.5], 4: [16, 22.5], 5: [12, 23.5], 6: [12, 23.5] };
    const now = new Date();
    const day = now.getDay();
    const t = now.getHours() + now.getMinutes() / 60;
    rows.forEach((r) => { if (Number(r.dataset.day) === day) r.classList.add("is-today"); });
    const today = sched[day];
    const open = !!(today && t >= today[0] && t < today[1]);
    if (pill) {
      pill.textContent = open ? "Open now" : "Closed now";
      pill.classList.toggle("is-open", open);
    }
  })();


  /* ---------------- Refresh ScrollTrigger after full load ---------------- */
  window.addEventListener("load", function () {
    if (hasGSAP && window.ScrollTrigger) ScrollTrigger.refresh();
  });
})();
