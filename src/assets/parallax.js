/* WanDrone Moment — Smooth GPU-Composited Full Parallax Engine */
(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) return;

  // Scroll progress bar
  const progressBar = document.querySelector(".scroll-progress-bar");
  const parallaxItems = Array.from(document.querySelectorAll("[data-parallax]"));
  const scaleItems = Array.from(document.querySelectorAll("[data-parallax-scale]"));
  const tiltStage = document.querySelector("[data-tilt-stage]");
  const isDesktop = () => window.innerWidth >= 960;

  let ticking = false;
  let pointerX = 0;
  let pointerY = 0;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function updateParallax() {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight || 800;
    const docHeight = Math.max(1, document.documentElement.scrollHeight - vh);

    // 1. Hairline scroll progress
    if (progressBar) {
      const ratio = clamp(scrollY / docHeight, 0, 1);
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    // 2. Depth-offset elements relative to viewport center
    for (let i = 0; i < parallaxItems.length; i++) {
      const el = parallaxItems[i];
      if (el.dataset.parallaxDesktopOnly === "true" && !isDesktop()) {
        el.style.transform = "";
        continue;
      }
      const speed = parseFloat(el.dataset.parallax || "0.1");
      const mode = el.dataset.parallaxMode || "center";
      let offset = 0;

      if (mode === "scroll") {
        // Direct scroll-driven (best for hero & ambient planes)
        offset = scrollY * speed;
      } else {
        const rect = el.getBoundingClientRect();
        const elCenter = rect.top + rect.height * 0.5;
        const delta = elCenter - vh * 0.5;
        offset = clamp(delta * speed, -72, 72);
      }

      const rot = parseFloat(el.dataset.parallaxRotate || "0");
      const rotVal = rot ? ` rotate(${(offset * rot).toFixed(3)}deg)` : "";
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)${rotVal}`;
    }

    // 3. Hero subtle scale depth on inner cover image
    for (let i = 0; i < scaleItems.length; i++) {
      const el = scaleItems[i];
      const maxZoom = parseFloat(el.dataset.parallaxScale || "0.08");
      const progress = clamp(scrollY / (vh * 1.1), 0, 1);
      const scale = 1 + progress * maxZoom;
      el.style.transform = `translate3d(0, ${(progress * 28).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    }
  }

  function requestTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateParallax);
    }
  }

  // 4. Desktop subtle 3D tilt on hero phone stage
  if (tiltStage) {
    const phone = tiltStage.querySelector(".phone-frame");
    const backdrop = tiltStage.querySelector(".stage-backdrop");

    tiltStage.addEventListener("pointermove", (e) => {
      if (!isDesktop() || !phone) return;
      const rect = tiltStage.getBoundingClientRect();
      pointerX = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
      pointerY = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
      phone.style.transform = `perspective(1000px) rotateY(${(pointerX * 8).toFixed(2)}deg) rotateX(${(-pointerY * 7).toFixed(2)}deg) translate3d(${(pointerX * 8).toFixed(1)}px, ${(pointerY * 6).toFixed(1)}px, 0)`;
      if (backdrop) {
        backdrop.style.transform = `translate3d(${(18 - pointerX * 20).toFixed(1)}px, ${(16 - pointerY * 16).toFixed(1)}px, 0)`;
      }
    });

    tiltStage.addEventListener("pointerleave", () => {
      if (phone) phone.style.transform = "";
      if (backdrop) backdrop.style.transform = "";
    });
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });
  updateParallax();
})();
