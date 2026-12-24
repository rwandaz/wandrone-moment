/* WanDrone Moment — Unmistakable Smooth GPU Parallax Engine */
(function () {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) return;

  const progressBar = document.querySelector(".scroll-progress-bar");
  const bgFrames = Array.from(document.querySelectorAll("[data-parallax-bg]"));
  const floatItems = Array.from(document.querySelectorAll("[data-parallax]"));
  const scaleItems = Array.from(document.querySelectorAll("[data-parallax-scale]"));
  const tiltStage = document.querySelector("[data-tilt-stage]");
  const isDesktop = () => window.innerWidth >= 960;

  let ticking = false;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function update() {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight || 800;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

    // 1. Top hairline reading progress
    if (progressBar) {
      progressBar.style.transform = `scaleX(${clamp(scrollY / maxScroll, 0, 1).toFixed(4)})`;
    }

    // 2. Full-bleed scrubbed photo parallax inside overflow:hidden windows
    for (let i = 0; i < bgFrames.length; i++) {
      const img = bgFrames[i];
      const box = img.parentElement;
      if (!box) continue;
      const rect = box.getBoundingClientRect();
      // Skip if completely far off-screen
      if (rect.bottom < -vh || rect.top > vh * 2) continue;
      const strength = parseFloat(img.dataset.parallaxBg || "0.32");
      // Progress from -1 (below) to +1 (above) relative to viewport center
      const progress = clamp((vh * 0.5 - (rect.top + rect.height * 0.5)) / (vh + rect.height), -1, 1);
      const shift = progress * rect.height * strength;
      const zoom = 1.18;
      img.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(${zoom})`;
    }

    // 3. Layered foreground/midground depth drift (visible but UI-safe!)
    for (let i = 0; i < floatItems.length; i++) {
      const el = floatItems[i];
      if (el.dataset.parallaxDesktopOnly === "true" && !isDesktop()) {
        el.style.transform = "";
        continue;
      }
      const speed = parseFloat(el.dataset.parallax || "0.18");
      const mode = el.dataset.parallaxMode || "center";
      let offset = 0;
      if (mode === "scroll") {
        offset = clamp(scrollY * speed, -180, 180);
      } else {
        const rect = el.getBoundingClientRect();
        const delta = rect.top + rect.height * 0.5 - vh * 0.5;
        offset = clamp(delta * speed, -90, 90);
      }
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }

    // 4. Subtle cinematic zoom on focal hero portraits
    for (let i = 0; i < scaleItems.length; i++) {
      const el = scaleItems[i];
      const maxZoom = parseFloat(el.dataset.parallaxScale || "0.1");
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

  // 5. Desktop pointer 3D tilt on hero phone stage
  if (tiltStage) {
    const phone = tiltStage.querySelector(".phone-frame");
    const backdrop = tiltStage.querySelector(".stage-backdrop");
    tiltStage.addEventListener("pointermove", (e) => {
      if (!isDesktop() || !phone) return;
      const rect = tiltStage.getBoundingClientRect();
      const px = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
      const py = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
      phone.style.transform = `perspective(1000px) rotateY(${(px * 10).toFixed(2)}deg) rotateX(${(-py * 8).toFixed(2)}deg) translate3d(${(px * 10).toFixed(1)}px, ${(py * 8).toFixed(1)}px, 0)`;
      if (backdrop) {
        backdrop.style.transform = `translate3d(${(18 - px * 26).toFixed(1)}px, ${(16 - py * 20).toFixed(1)}px, 0)`;
      }
    });
    tiltStage.addEventListener("pointerleave", () => {
      if (phone) phone.style.transform = "";
      if (backdrop) backdrop.style.transform = "";
    });
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });
  window.addEventListener("load", update);
  update();
})();
