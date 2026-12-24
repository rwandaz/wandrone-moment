/* WanDrone Moment — Material Design 3 Scroll Parallax, Reveal, Dock & Ripple Engine */
(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop = () => window.innerWidth >= 960;

  // 1. Universal Material Ink Ripple on interactive buttons & dock links
  if (!reduced) {
    document.addEventListener("pointerdown", (e) => {
      const target = e.target.closest("button, .btn, .md-dock a, .occasion-chip, .theme-pill, .filter-pill");
      if (!target || target.disabled) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.4;
      const ripple = document.createElement("span");
      ripple.className = "md-ripple";
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size * 0.5}px`;
      ripple.style.top = `${e.clientY - rect.top - size * 0.5}px`;
      const prevPos = getComputedStyle(target).position;
      if (prevPos === "static") target.style.position = "relative";
      if (getComputedStyle(target).overflow === "visible") target.style.overflow = "hidden";
      target.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove());
    });
  }

  // 2. Auto-tag sections & visual cards across ALL 10 bespoke templates for rich Material Motion
  const revealTargets = Array.from(
    document.querySelectorAll(
      "section, .inv-section, .chapter, .scene, .band, .jawa-sec, .gadang-sec, .porcelain, .mist-sec, .mag-band, .garden-sec, .cream-band, .sand-band, .book-section, .event-card, .timeline-item, .gift-card, .gallery-grid img, .portrait-frame, .feature-cell, .pricing-col, .process-step, .showcase-item"
    )
  );

  // Exclude hero/cover sections from hiding initially so above-the-fold stays instant
  const filteredReveals = revealTargets.filter((el) => {
    if (el.closest("#cover-overlay") || el.classList.contains("cover-overlay")) return false;
    if (el.matches(".inv-hero, .lp-hero, .reel-hero, .pendopo-hero, .gadang-hero, .mega-hero, .mag-cover, .garden-hero, .villa-hero, .book-hero, .frontpage")) return false;
    return true;
  });

  if (!reduced && "IntersectionObserver" in window) {
    filteredReveals.forEach((el, idx) => {
      el.classList.add("md-reveal");
      const siblingDelay = (idx % 4) * 55;
      el.style.transitionDelay = `${siblingDelay}ms`;
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("md-in-view");
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );
    filteredReveals.forEach((el) => io.observe(el));
  }

  // 3. Auto-assign Material Scroll Parallax layers to headings, portraits, cards & gallery
  const autoParallax = [];
  if (!reduced) {
    document.querySelectorAll("[data-parallax]").forEach((el) => {
      autoParallax.push({
        el,
        speed: parseFloat(el.dataset.parallax || "0.14"),
        mode: el.dataset.parallaxMode || "center",
        desktopOnly: el.dataset.parallaxDesktopOnly === "true",
      });
    });

    // Give alternating subtle parallax drift to gallery photos & couple portraits
    document.querySelectorAll(".gallery-grid img").forEach((el, i) => {
      if (el.hasAttribute("data-parallax")) return;
      autoParallax.push({ el, speed: i % 2 === 0 ? -0.09 : 0.09, mode: "center", desktopOnly: false });
    });
    document.querySelectorAll(".portrait-frame").forEach((el, i) => {
      if (el.hasAttribute("data-parallax")) return;
      autoParallax.push({ el, speed: i % 2 === 0 ? -0.07 : 0.07, mode: "center", desktopOnly: false });
    });
    document.querySelectorAll(".section-title, .chapter h2, .jawa-sec h2, .gadang-sec h2, .porcelain h2, .mist-sec h2, .mag-band h2, .garden-sec h2, .cream-band h2, .book-section h2, .band-title h3").forEach((el) => {
      if (el.hasAttribute("data-parallax")) return;
      autoParallax.push({ el, speed: -0.08, mode: "center", desktopOnly: false });
    });
  }

  const progressBar = document.querySelector(".scroll-progress-bar");
  const bgFrames = Array.from(document.querySelectorAll("[data-parallax-bg]"));
  const scaleItems = Array.from(document.querySelectorAll("[data-parallax-scale]"));
  const tiltStage = document.querySelector("[data-tilt-stage]");

  let ticking = false;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function update() {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight || 800;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

    if (progressBar) {
      progressBar.style.transform = `scaleX(${clamp(scrollY / maxScroll, 0, 1).toFixed(4)})`;
    }

    if (reduced) return;

    // Full-bleed scrubbed background photo parallax
    for (let i = 0; i < bgFrames.length; i++) {
      const img = bgFrames[i];
      const box = img.parentElement;
      if (!box) continue;
      const rect = box.getBoundingClientRect();
      if (rect.bottom < -vh || rect.top > vh * 2) continue;
      const strength = parseFloat(img.dataset.parallaxBg || "0.34");
      const progress = clamp((vh * 0.5 - (rect.top + rect.height * 0.5)) / (vh + rect.height), -1, 1);
      const shift = progress * rect.height * strength;
      img.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.22)`;
    }

    // Continuous Material parallax depth on every section element
    for (let i = 0; i < autoParallax.length; i++) {
      const item = autoParallax[i];
      if (item.desktopOnly && !isDesktop()) {
        item.el.style.transform = "";
        continue;
      }
      const rect = item.el.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) continue;
      let offset = 0;
      if (item.mode === "scroll") {
        offset = clamp(scrollY * item.speed, -140, 140);
      } else {
        const delta = rect.top + rect.height * 0.5 - vh * 0.5;
        offset = clamp(delta * item.speed, -42, 42);
      }
      item.el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }

    // Focal zoom
    for (let i = 0; i < scaleItems.length; i++) {
      const el = scaleItems[i];
      const maxZoom = parseFloat(el.dataset.parallaxScale || "0.08");
      const progress = clamp(scrollY / vh, 0, 1);
      el.style.transform = `scale(${(1 + progress * maxZoom).toFixed(4)})`;
    }
  }

  function requestTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  // 4. Desktop subtle 3D pointer tilt on landing hero stage
  if (tiltStage && !reduced) {
    const phone = tiltStage.querySelector(".phone-frame");
    const backdrop = tiltStage.querySelector(".stage-backdrop");
    tiltStage.addEventListener("pointermove", (e) => {
      if (!isDesktop() || !phone) return;
      const rect = tiltStage.getBoundingClientRect();
      const px = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
      const py = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
      phone.style.transform = `perspective(1000px) rotateY(${(px * 8).toFixed(2)}deg) rotateX(${(-py * 7).toFixed(2)}deg) translate3d(${(px * 6).toFixed(1)}px, ${(py * 6).toFixed(1)}px, 0)`;
      if (backdrop) {
        backdrop.style.transform = `translate3d(${(16 - px * 22).toFixed(1)}px, ${(14 - py * 18).toFixed(1)}px, 0)`;
      }
    });
    tiltStage.addEventListener("pointerleave", () => {
      if (phone) phone.style.transform = "";
      if (backdrop) backdrop.style.transform = "";
    });
  }

  // 5. Material Floating Bottom Dock active state highlighting on scroll
  const dockLinks = Array.from(document.querySelectorAll(".md-dock a"));
  if (dockLinks.length > 0 && "IntersectionObserver" in window) {
    const map = new Map();
    dockLinks.forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (!href.startsWith("#")) return;
      const el = document.querySelector(href);
      if (el) map.set(el, a);
    });
    const dockIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            dockLinks.forEach((l) => l.classList.remove("is-active"));
            const link = map.get(entry.target);
            if (link) link.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-38% 0px -48% 0px" }
    );
    map.forEach((_, sec) => dockIo.observe(sec));
  }

  // 6. Universal "Buka Undangan" button support for any template cover overlay
  const universalCover = document.getElementById("cover-overlay");
  const openBtn = document.getElementById("open-invitation");
  if (universalCover && openBtn && !document.body.dataset.coverBound) {
    document.body.dataset.coverBound = "1";
    document.body.style.overflow = "hidden";
    openBtn.addEventListener("click", () => {
      universalCover.classList.add("is-hidden");
      document.body.style.overflow = "";
      const audio = document.getElementById("bg-music");
      if (audio && audio.getAttribute("src")) {
        audio.play().catch(() => {});
      }
    });
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });
  window.addEventListener("load", update);
  update();
})();
