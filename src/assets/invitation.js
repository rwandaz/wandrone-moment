(function () {
  "use strict";

  const body = document.body;
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2600);
  }

  // 1. Personalize guest name from ?to= query parameter
  const params = new URLSearchParams(window.location.search);
  const rawGuest = params.get("to");
  const guestName = rawGuest ? rawGuest.replace(/\+/g, " ").trim() : "";
  if (guestName) {
    document.querySelectorAll("#guest-name, [data-guest-name]").forEach((el) => { el.textContent = guestName; });
    const rsvpNameEl = document.getElementById("rsvp-name");
    if (rsvpNameEl && !rsvpNameEl.value) rsvpNameEl.value = guestName;
  }

  // 2. Music player (optional, handles missing audio cleanly)
  const audioEl = document.getElementById("bg-music");
  const musicBtn = document.getElementById("music-toggle");
  let isPlaying = false;

  function updateMusicUI() {
    if (!musicBtn) return;
    musicBtn.classList.toggle("is-playing", isPlaying);
    musicBtn.setAttribute("aria-pressed", String(isPlaying));
    musicBtn.setAttribute("aria-label", isPlaying ? "Matikan musik" : "Putar musik");
  }

  function tryPlayMusic() {
    if (!audioEl || !audioEl.getAttribute("src")) return;
    audioEl.play().then(() => {
      isPlaying = true;
      updateMusicUI();
    }).catch(() => {
      isPlaying = false;
      updateMusicUI();
    });
  }

  if (musicBtn) {
    if (!audioEl || !audioEl.getAttribute("src")) {
      musicBtn.hidden = true;
    } else {
      musicBtn.addEventListener("click", () => {
        if (isPlaying) {
          audioEl.pause();
          isPlaying = false;
          updateMusicUI();
        } else {
          tryPlayMusic();
        }
      });
    }
  }

  // 3. Cover overlay open button
  const coverEl = document.getElementById("cover-overlay");
  const openBtn = document.getElementById("open-invitation");
  if (coverEl) {
    body.style.overflow = "hidden";
    if (openBtn) {
      openBtn.addEventListener("click", () => {
        coverEl.classList.add("is-hidden");
        body.style.overflow = "";
        tryPlayMusic();
      });
    }
  }

  // 4. Countdown timer
  const countdownEl = document.getElementById("countdown");
  if (countdownEl) {
    const targetIso = countdownEl.dataset.target;
    const targetTime = targetIso ? new Date(targetIso).getTime() : NaN;
    const els = {
      days: countdownEl.querySelector("[data-unit='days']"),
      hours: countdownEl.querySelector("[data-unit='hours']"),
      minutes: countdownEl.querySelector("[data-unit='minutes']"),
      seconds: countdownEl.querySelector("[data-unit='seconds']"),
    };

    function pad(n) {
      return String(n).padStart(2, "0");
    }

    function tick() {
      if (Number.isNaN(targetTime)) return;
      const diff = Math.max(0, targetTime - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      if (els.days) els.days.textContent = pad(days);
      if (els.hours) els.hours.textContent = pad(hours);
      if (els.minutes) els.minutes.textContent = pad(minutes);
      if (els.seconds) els.seconds.textContent = pad(seconds);
    }

    tick();
    setInterval(tick, 1000);
  }

  // 5. Copy account number buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        showToast("Nomor rekening disalin: " + value);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showToast("Nomor rekening disalin: " + value);
      }
    });
  });

  // 6. Scroll reveal + quick-nav dock active state
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length > 0) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  const dockLinks = Array.from(document.querySelectorAll(".quick-dock a"));
  if ("IntersectionObserver" in window && dockLinks.length > 0) {
    const sectionMap = new Map();
    dockLinks.forEach((a) => {
      const id = a.getAttribute("href")?.slice(1);
      const sec = id ? document.getElementById(id) : null;
      if (sec) sectionMap.set(sec, a);
    });
    const dockObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            dockLinks.forEach((l) => l.classList.remove("is-active"));
            const active = sectionMap.get(entry.target);
            if (active) active.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-40% 0px -45% 0px" }
    );
    sectionMap.forEach((_, sec) => dockObserver.observe(sec));
  }

  // 7. RSVP & Ucapan (Google Sheets live endpoint, atau fallback WhatsApp untuk GitHub Pages)
  const form = document.getElementById("rsvp-form");
  const wishesList = document.getElementById("wishes-list");
  const sheetsUrl = form ? (form.dataset.sheetsUrl || "").trim() : "";
  const waFallback = form ? (form.dataset.waFallback || "").replace(/\D/g, "") : "";

  function appendWish(item, prepend) {
    if (!wishesList) return;
    const card = document.createElement("article");
    card.className = "wish-item";

    const head = document.createElement("div");
    head.className = "wish-head";

    const strong = document.createElement("strong");
    strong.textContent = item.nama || "Tamu";

    const badge = document.createElement("span");
    badge.className = "wish-badge";
    badge.textContent = item.kehadiran || "Hadir";

    head.appendChild(strong);
    head.appendChild(badge);

    const msg = document.createElement("p");
    msg.textContent = item.ucapan || "";

    card.appendChild(head);
    card.appendChild(msg);

    if (prepend && wishesList.firstChild) {
      wishesList.insertBefore(card, wishesList.firstChild);
    } else {
      wishesList.appendChild(card);
    }
  }

  if (sheetsUrl && wishesList) {
    const slug = form.querySelector("input[name='slug']")?.value || "";
    fetch(sheetsUrl + (sheetsUrl.includes("?") ? "&" : "?") + "slug=" + encodeURIComponent(slug))
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (Array.isArray(rows)) {
          rows.slice().reverse().forEach((r) => appendWish(r, false));
        }
      })
      .catch(() => {});
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector("button[type='submit']");
      const origText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Mengirim...";
      }

      const formData = new FormData(form);
      const payload = {
        slug: String(formData.get("slug") || ""),
        nama: String(formData.get("nama") || "").trim(),
        kehadiran: String(formData.get("kehadiran") || "Hadir"),
        jumlah: String(formData.get("jumlah") || "1"),
        ucapan: String(formData.get("ucapan") || "").trim(),
      };

      try {
        if (sheetsUrl) {
          await fetch(sheetsUrl, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          appendWish(payload, true);
          showToast("Terima kasih! RSVP & ucapan Anda tersimpan.");
        } else {
          appendWish(payload, true);
          if (waFallback) {
            const msg =
              "Halo, konfirmasi RSVP undangan (" + payload.slug + "):\n" +
              "Nama: " + payload.nama + "\n" +
              "Kehadiran: " + payload.kehadiran + " (" + payload.jumlah + " orang)\n" +
              "Ucapan: " + payload.ucapan;
            window.open("https://wa.me/" + waFallback + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
          }
          showToast("Ucapan ditampilkan & RSVP siap dikirim via WA.");
        }
        form.reset();
        if (guestName) {
          const rsvpNameEl = document.getElementById("rsvp-name");
          if (rsvpNameEl) rsvpNameEl.value = guestName;
        }
      } catch {
        showToast("Maaf, gagal mengirim. Coba lagi ya.");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origText;
        }
      }
    });
  }
  // 8. Bilingual ID / EN quick toggle
  const i18nDict = {
    id: {
      open: "Buka Undangan",
      days: "Hari",
      hours: "Jam",
      minutes: "Menit",
      seconds: "Detik",
      coupleTitle: "Yang Berbahagia",
      eventsTitle: "Rangkaian Acara",
      eventsLead: "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.",
      rsvpTitle: "RSVP & Ucapan",
      rsvpLead: "Mohon konfirmasi kehadiran dan kirimkan doa terbaik untuk kami.",
    },
    en: {
      open: "Open Invitation",
      days: "Days",
      hours: "Hours",
      minutes: "Min",
      seconds: "Sec",
      coupleTitle: "The Happy Couple",
      eventsTitle: "Event Schedule",
      eventsLead: "It would be an honor and joy for us to have you join our celebration.",
      rsvpTitle: "RSVP & Wishes",
      rsvpLead: "Please confirm your attendance and share your warm wishes with us.",
    },
  };
  const langBtns = document.querySelectorAll(".lang-btn");
  langBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const lang = btn.dataset.lang === "en" ? "en" : "id";
      langBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (i18nDict[lang][key]) el.textContent = i18nDict[lang][key];
      });
    });
  });
})();
