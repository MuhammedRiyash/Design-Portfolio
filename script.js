/* =================================================================
   Jai Kumar — Graphic Designer
   script.js
   GSAP + ScrollTrigger + Lenis. Reduced-motion aware.
   ================================================================= */

(() => {
  "use strict";

  const PREFERS_REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const IS_TOUCH = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Mark JS-ready early so reveal initial-states apply
  document.documentElement.setAttribute("data-js", "ready");

  // Cache common refs
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---------------------------------------------------------------
  // 1. Theme toggle (persisted)
  // ---------------------------------------------------------------
  const themeToggle = $(".theme-toggle");
  const storedTheme = localStorage.getItem("jk-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const initialTheme = storedTheme || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", initialTheme);
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(initialTheme === "dark"));
    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      themeToggle.setAttribute("aria-pressed", String(next === "dark"));
      localStorage.setItem("jk-theme", next);
    });
  }

  // ---------------------------------------------------------------
  // 2. Mobile menu
  // ---------------------------------------------------------------
  const hamburger = $(".hamburger");
  const menu = $(".mobile-menu");
  if (hamburger && menu) {
    const setOpen = (open) => {
      hamburger.setAttribute("aria-expanded", String(open));
      menu.setAttribute("data-open", String(open));
      menu.setAttribute("aria-hidden", String(!open));
      if (open) menu.removeAttribute("hidden"); else menu.setAttribute("hidden", "");
      document.body.style.overflow = open ? "hidden" : "";
      hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    hamburger.addEventListener("click", () => {
      const open = hamburger.getAttribute("aria-expanded") !== "true";
      setOpen(open);
    });
    menu.addEventListener("click", (e) => {
      if (e.target.tagName === "A") setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && hamburger.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        hamburger.focus();
      }
    });
  }

  // ---------------------------------------------------------------
  // 3. Wrap hero lines so they can clip+stagger
  // ---------------------------------------------------------------
  $$(".hero__line").forEach((line) => {
    if (line.firstElementChild?.classList.contains("hero__line-inner")) return;
    const inner = document.createElement("span");
    inner.className = "hero__line-inner";
    inner.style.display = "inline-block";
    inner.innerHTML = line.innerHTML;
    line.innerHTML = "";
    line.appendChild(inner);
  });

  // ---------------------------------------------------------------
  // 4. Live clock (IST, footer)
  // ---------------------------------------------------------------
  const clock = $(".footer__clock");
  if (clock) {
    const tick = () => {
      const now = new Date();
      const ist = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(now);
      clock.textContent = ist;
      clock.setAttribute("datetime", now.toISOString());
    };
    tick();
    setInterval(tick, 1000);
  }

  // ---------------------------------------------------------------
  // 5. Contact form (decorative)
  // ---------------------------------------------------------------
  const form = $(".contact__form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      // eslint-disable-next-line no-console
      console.log("[contact]", data);
      const success = form.querySelector(".form-success");
      if (success) {
        success.hidden = false;
        form.querySelector("button[type=submit]").disabled = true;
      }
      form.reset();
    });
  }

  // ---------------------------------------------------------------
  // 6. Custom cursor (desktop only)
  // ---------------------------------------------------------------
  if (!IS_TOUCH && !PREFERS_REDUCED) {
    const cursor = $(".cursor");
    const dot = $(".cursor-dot");
    if (cursor && dot) {
      let x = window.innerWidth / 2;
      let y = window.innerHeight / 2;
      let tx = x, ty = y;
      window.addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; });
      const loop = () => {
        x += (tx - x) * 0.18;
        y += (ty - y) * 0.18;
        cursor.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        dot.style.transform = `translate(${tx}px, ${ty}px) translate(-50%, -50%)`;
        requestAnimationFrame(loop);
      };
      loop();
      const hoverable = "a, button, .work-card, [data-hover], input, select, textarea";
      document.addEventListener("mouseover", (e) => {
        if (e.target.closest(hoverable)) cursor.classList.add("is-hovering");
      });
      document.addEventListener("mouseout", (e) => {
        if (e.target.closest(hoverable)) cursor.classList.remove("is-hovering");
      });
    }
  }

  // ---------------------------------------------------------------
  // 7. Page transitions (work case study links)
  // ---------------------------------------------------------------
  // Fade in on arrival — opacity only (no transform!). A transform on body
  // creates a stacking context and breaks position:fixed children + mix-blend.
  if (!PREFERS_REDUCED) {
    document.body.style.opacity = "0";
    requestAnimationFrame(() => {
      document.body.style.transition = "opacity 400ms cubic-bezier(.22,1,.36,1)";
      document.body.style.opacity = "1";
    });
  }
  // Fade out on internal work nav
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href) return;
    if (link.target === "_blank") return;
    if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
    if (link.hostname && link.hostname !== window.location.hostname) return;
    const isWorkNav = href.includes("work/") || href === "index.html" || href === "../index.html";
    if (!isWorkNav) return;
    if (PREFERS_REDUCED) return;
    e.preventDefault();
    document.body.style.transition = "opacity 400ms cubic-bezier(.22,1,.36,1)";
    document.body.style.opacity = "0";
    setTimeout(() => { window.location.href = href; }, 380);
  });

  // ---------------------------------------------------------------
  // 8. GSAP, ScrollTrigger, Lenis  (graceful fail if CDN missing)
  // ---------------------------------------------------------------
  const hasGSAP = typeof window.gsap !== "undefined";
  const hasST = typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";

  if (!hasGSAP || !hasST) {
    // No GSAP — make sure content is visible
    document.documentElement.removeAttribute("data-js");
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  // ---- Lenis smooth scroll
  let lenis = null;
  if (hasLenis && !PREFERS_REDUCED) {
    lenis = new window.Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
      smoothWheel: true,
      syncTouch: false,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // Smooth scroll for in-page anchor links — hand the target to Lenis
    document.addEventListener("click", (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href === "#" || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -20 });
    });
  } else if (!hasLenis) {
    // eslint-disable-next-line no-console
    console.warn("[jk] Lenis not loaded — falling back to native scroll.");
  }

  // ---- If reduced motion: opacity-only fallback, then exit
  if (PREFERS_REDUCED) {
    gsap.set("[data-reveal]", { opacity: 1, y: 0, clearProps: "all" });
    gsap.set(".hero__line > *", { opacity: 1, y: 0, clearProps: "all" });
    gsap.set(".hero__media img", { scale: 1, clearProps: "all" });
    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      gsap.fromTo(el, { opacity: 0 }, {
        opacity: 1, duration: 0.4, ease: "power1.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    });
    return;
  }

  // ---------------------------------------------------------------
  // 9. Page-load timeline
  // ---------------------------------------------------------------
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

  intro
    .from(".nav", { y: -30, opacity: 0, duration: 0.6 }, 0)
    .to(".hero__line > *", {
      y: 0, opacity: 1, duration: 1.05, stagger: 0.08, ease: "power4.out",
    }, 0.2)
    .from(".hero__top .eyebrow", { opacity: 0, y: 12, duration: 0.6 }, 0.1)
    .from(".hero__sub", { opacity: 0, y: 12, duration: 0.6 }, 0.6)
    .from(".hero__aside > *", { opacity: 0, y: 16, duration: 0.7, stagger: 0.1, ease: "power3.out" }, 0.8)
    .to(".hero__media img", { scale: 1, duration: 1.2, ease: "power2.out" }, 0.2)
    .from(".hero__scroll", { opacity: 0, y: 10, duration: 0.6 }, 0.9);

  // ---------------------------------------------------------------
  // 10. Hero parallax (0.85x scroll)
  // ---------------------------------------------------------------
  const heroImg = $(".hero__media img");
  if (heroImg) {
    gsap.to(heroImg, {
      yPercent: 15,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  }

  // ---------------------------------------------------------------
  // 11. Scroll reveals — generic blocks (excludes work cards, which
  //     have their own alternating reveal in §17)
  // ---------------------------------------------------------------
  $$("[data-reveal]:not(.work-card):not(.case-section__title):not(.case-title)").forEach((el) => {
    gsap.fromTo(el,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 80%", once: true },
      }
    );
  });

  // Section labels (the small mono eyebrow next to each section head)
  $$(".section-head").forEach((head) => {
    const label = head.querySelector(".section-head__label");
    if (label) {
      gsap.fromTo(label,
        { opacity: 0, y: 20 },
        {
          opacity: 1, y: 0, duration: 0.9, ease: "power3.out",
          scrollTrigger: { trigger: head, start: "top 80%", once: true },
        }
      );
    }
  });

  // ---------------------------------------------------------------
  // 12. Project image clip-path reveal
  // ---------------------------------------------------------------
  $$(".work-card__media img, .case-media img").forEach((img) => {
    gsap.fromTo(img,
      { clipPath: "inset(100% 0% 0% 0%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: img, start: "top 85%", once: true },
      }
    );
  });

  // ---------------------------------------------------------------
  // 13. Case-study cover parallax (case study pages)
  // ---------------------------------------------------------------
  $$(".case-cover img").forEach((img) => {
    gsap.to(img, {
      yPercent: 15,
      ease: "none",
      scrollTrigger: {
        trigger: img,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  });

  // ---------------------------------------------------------------
  // 14. Stats count-up
  // ---------------------------------------------------------------
  $$("[data-count-to]").forEach((el) => {
    const target = parseInt(el.getAttribute("data-count-to"), 10) || 0;
    const suffix = el.getAttribute("data-count-suffix") || "";
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.6,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
      onUpdate() { el.textContent = Math.round(obj.v) + suffix; },
    });
  });

  // ---------------------------------------------------------------
  // 15. Footer wordmark — subtle scale-in
  // ---------------------------------------------------------------
  const footerMark = $(".footer__wordmark");
  if (footerMark) {
    gsap.fromTo(footerMark,
      { opacity: 0, scale: 0.96 },
      {
        opacity: 1, scale: 1, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: footerMark, start: "top 90%", once: true },
      }
    );
  }

  // ---------------------------------------------------------------
  // 16. Word-by-word reveal on big headings (preserves inline tags)
  // ---------------------------------------------------------------
  function splitWords(el) {
    if (!el || el.dataset.split === "true") return [];
    const out = [];
    const walk = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = node.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) {
            frag.appendChild(document.createTextNode(p));
          } else {
            const w = document.createElement("span");
            w.style.cssText = "display:inline-block;overflow:hidden;vertical-align:bottom;line-height:inherit";
            const i = document.createElement("span");
            i.style.cssText = "display:inline-block;will-change:transform";
            i.textContent = p;
            w.appendChild(i);
            frag.appendChild(w);
            out.push(i);
          }
        });
        node.replaceWith(frag);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        Array.from(node.childNodes).forEach(walk);
      }
    };
    walk(el);
    el.dataset.split = "true";
    return out;
  }

  $$(".section-head__title, .case-section__title, .contact__heading, .case-title").forEach((title) => {
    const inners = splitWords(title);
    if (!inners.length) return;
    gsap.set(inners, { yPercent: 110, opacity: 0 });
    gsap.to(inners, {
      yPercent: 0,
      opacity: 1,
      duration: 1.0,
      stagger: 0.06,
      ease: "power4.out",
      scrollTrigger: { trigger: title, start: "top 82%", once: true },
    });
  });

  // ---------------------------------------------------------------
  // 17. Work cards — alternating slide-in by grid column
  // ---------------------------------------------------------------
  $$(".work-card[data-reveal]").forEach((card, idx) => {
    // On desktop the grid is 2-col → even idx = left column, odd = right.
    // The x offset is symmetric and small enough to feel natural on mobile too.
    const fromX = idx % 2 === 0 ? -24 : 24;
    gsap.fromTo(card,
      { opacity: 0, y: 60, x: fromX },
      {
        opacity: 1, y: 0, x: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: card, start: "top 85%", once: true },
      }
    );
  });

  // ---------------------------------------------------------------
  // 18. Marquee — hand off from CSS keyframes to GSAP
  // ---------------------------------------------------------------
  $$(".marquee__track").forEach((track, idx) => {
    track.style.animation = "none"; // kill CSS keyframe
    const reverse = track.parentElement.classList.contains("marquee__row--reverse");
    const baseDuration = 32 + idx * 8;
    const tween = reverse
      ? gsap.fromTo(track, { xPercent: -50 }, {
          xPercent: 0, ease: "none", duration: baseDuration, repeat: -1,
        })
      : gsap.fromTo(track, { xPercent: 0 }, {
          xPercent: -50, ease: "none", duration: baseDuration, repeat: -1,
        });

    const row = track.parentElement;
    let target = 1;
    const ease = (current) => current + (target - current) * 0.12;
    let ts = 1;
    const tick = () => {
      ts = ease(ts);
      tween.timeScale(ts);
      if (Math.abs(ts - target) > 0.01) requestAnimationFrame(tick);
    };
    row.addEventListener("mouseenter", () => { target = 0; requestAnimationFrame(tick); });
    row.addEventListener("mouseleave", () => { target = 1; requestAnimationFrame(tick); });
  });

  // ---------------------------------------------------------------
  // 19. Magnetic email link in contact section
  // ---------------------------------------------------------------
  const emailLink = $(".contact__email a");
  if (emailLink && !IS_TOUCH) {
    const setX = gsap.quickTo(emailLink, "x", { duration: 0.6, ease: "power3.out" });
    const setY = gsap.quickTo(emailLink, "y", { duration: 0.6, ease: "power3.out" });
    const hit = emailLink.parentElement; // larger hit area: the .contact__email <p>
    hit.addEventListener("mousemove", (e) => {
      const r = emailLink.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
      setX(dx);
      setY(dy);
    });
    hit.addEventListener("mouseleave", () => { setX(0); setY(0); });
  }

  // ---------------------------------------------------------------
  // 20. Project card image — subtle parallax inside the card
  // ---------------------------------------------------------------
  $$(".work-card__media img").forEach((img) => {
    gsap.to(img, {
      yPercent: -6,
      ease: "none",
      scrollTrigger: {
        trigger: img.closest(".work-card"),
        start: "top bottom",
        end: "bottom top",
        scrub: 1,
      },
    });
  });

  // ---------------------------------------------------------------
  // 21. Testimonials — auto-sliding carousel
  // ---------------------------------------------------------------
  const tTrack = $(".testimonials__track");
  if (tTrack) {
    const slides = Array.from(tTrack.children);
    if (slides.length > 1) {
      let idx = 0;
      let paused = false;
      let manualScroll = false;
      let scrollTimer = null;

      const goTo = (i) => {
        const target = slides[i];
        if (!target) return;
        gsap.to(tTrack, {
          scrollLeft: target.offsetLeft,
          duration: 1.1,
          ease: "power3.inOut",
          overwrite: true,
        });
      };

      tTrack.addEventListener("mouseenter", () => { paused = true; });
      tTrack.addEventListener("mouseleave", () => { paused = false; });
      tTrack.addEventListener("focusin",   () => { paused = true; });
      tTrack.addEventListener("focusout",  () => { paused = false; });

      // Resync index after manual scroll
      tTrack.addEventListener("scroll", () => {
        manualScroll = true;
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          let closest = 0, min = Infinity;
          slides.forEach((s, i) => {
            const d = Math.abs(s.offsetLeft - tTrack.scrollLeft);
            if (d < min) { min = d; closest = i; }
          });
          idx = closest;
          manualScroll = false;
        }, 220);
      });

      setInterval(() => {
        if (paused || manualScroll) return;
        idx = (idx + 1) % slides.length;
        goTo(idx);
      }, 4500);
    }
  }

  // ---------------------------------------------------------------
  // 22. Section titles — subtle scroll-scrub drift
  // ---------------------------------------------------------------
  $$(".section-head__title").forEach((title) => {
    gsap.to(title, {
      yPercent: -10,
      ease: "none",
      scrollTrigger: {
        trigger: title.closest("section, header") || title,
        start: "top bottom",
        end: "bottom top",
        scrub: 1.2,
      },
    });
  });

  // ---------------------------------------------------------------
  // 23. About portrait — gentle scrub-scale on enter
  // ---------------------------------------------------------------
  const portrait = $(".about__portrait-frame");
  if (portrait) {
    gsap.fromTo(portrait,
      { scale: 0.94, transformOrigin: "center center" },
      {
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: portrait,
          start: "top bottom",
          end: "center center",
          scrub: 1,
        },
      }
    );
  }

  // ---------------------------------------------------------------
  // 24. Service cards — alternating slide-in on entry
  // ---------------------------------------------------------------
  $$(".service-card[data-reveal]").forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, y: 50, x: i % 2 === 0 ? -18 : 18 },
      {
        opacity: 1, y: 0, x: 0,
        duration: 1.0,
        ease: "power3.out",
        scrollTrigger: { trigger: card, start: "top 85%", once: true },
      }
    );
  });

  // ---------------------------------------------------------------
  // 25. About copy — paragraph word reveal on scroll
  // ---------------------------------------------------------------
  $$(".about__body p:not(.eyebrow)").forEach((p) => {
    const inners = splitWords(p);
    if (!inners.length) return;
    gsap.set(inners, { yPercent: 100, opacity: 0 });
    gsap.to(inners, {
      yPercent: 0,
      opacity: 1,
      duration: 0.7,
      stagger: 0.015,
      ease: "power3.out",
      scrollTrigger: { trigger: p, start: "top 82%", once: true },
    });
  });

  // Final refresh after fonts load (avoids ScrollTrigger trigger drift)
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
})();
