/* WanDrone Moment — Theme-Aware Ambient Music Engine + Mute Toggle
 * Supports custom client MP3 via <audio id="bg-music" src="...">
 * AND built-in zero-copyright Web Audio ambient fallback when musicUrl is empty.
 */
(function () {
  "use strict";

  const audioEl = document.getElementById("bg-music");
  const btn = document.getElementById("music-toggle");
  if (!btn) return;

  const hasMp3 = Boolean(audioEl && (audioEl.getAttribute("src") || "").trim());
  btn.hidden = false;

  const ICON_ON =
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const ICON_MUTE =
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>';

  let isPlaying = false;
  let userMuted = false;

  // Web Audio gentle ambient state
  let ctx = null;
  let masterGain = null;
  let loopTimer = null;
  let stepIdx = 0;

  const tpl = document.body.dataset.tpl || "";
  const isHeritage = /songket|jawa|minang|bali|sunda/.test(tpl) || /songket|jawa|minang|bali|sunda/.test(document.body.className);

  // Soft romantic chord progressions (frequencies in Hz)
  const heritageChords = [
    [220.0, 261.63, 329.63, 440.0], // Am / peaceful pentatonic
    [196.0, 261.63, 329.63, 392.0], // C/G
    [174.61, 220.0, 261.63, 392.0], // Fadd9
    [196.0, 246.94, 293.66, 392.0], // G
  ];
  const modernChords = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0],  // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0],  // G
  ];
  const chords = isHeritage ? heritageChords : modernChords;

  function updateBtn() {
    btn.classList.toggle("is-playing", isPlaying);
    btn.classList.toggle("is-muted", !isPlaying);
    btn.setAttribute("aria-pressed", String(isPlaying));
    btn.setAttribute("aria-label", isPlaying ? "Bisukan musik" : "Putar musik");
    btn.setAttribute("title", isPlaying ? "Bisukan musik" : "Putar musik");
    btn.innerHTML = isPlaying ? ICON_ON : ICON_MUTE;
  }

  function ensureAudioCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0;
      masterGain.connect(ctx.destination);
    }
    return true;
  }

  function playNote(freq, start, duration, peak, wave) {
    if (!ctx || !masterGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave || "sine";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  function scheduleChord() {
    if (!ctx || !isPlaying) return;
    const now = ctx.currentTime;
    const chord = chords[stepIdx % chords.length];
    stepIdx += 1;

    // Warm soft pad bed
    chord.forEach((f) => playNote(f * 0.5, now, 3.6, 0.05, "sine"));

    // Gentle plucked melody arpeggio
    chord.forEach((f, i) => {
      const noteFreq = isHeritage ? f * (i === 3 ? 2 : 1) : f;
      playNote(noteFreq, now + i * 0.55, 2.2, isHeritage ? 0.08 : 0.065, isHeritage ? "triangle" : "sine");
    });
  }

  function startMusic() {
    if (hasMp3) {
      audioEl.play().then(() => {
        isPlaying = true;
        updateBtn();
      }).catch(() => {
        isPlaying = false;
        updateBtn();
      });
      return;
    }
    if (!ensureAudioCtx()) return;
    if (ctx.state === "suspended") ctx.resume();
    isPlaying = true;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(0.45, now, 0.25);
    scheduleChord();
    clearInterval(loopTimer);
    loopTimer = setInterval(scheduleChord, 3400);
    updateBtn();
  }

  function stopMusic() {
    isPlaying = false;
    if (hasMp3 && audioEl) {
      audioEl.pause();
    } else {
      clearInterval(loopTimer);
      loopTimer = null;
      if (ctx && masterGain) {
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      }
    }
    updateBtn();
  }

  // Toggle mute / unmute on click
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isPlaying) {
      userMuted = true;
      stopMusic();
    } else {
      userMuted = false;
      startMusic();
    }
  });

  // Auto-start cleanly when "Buka Undangan" cover button is clicked
  const openBtn = document.getElementById("open-invitation");
  if (openBtn) {
    openBtn.addEventListener("click", () => {
      if (!userMuted) startMusic();
    });
  }

  // Pause politely when tab is hidden, resume when visible if user didn't mute
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (isPlaying) {
        if (hasMp3 && audioEl) audioEl.pause();
        else clearInterval(loopTimer);
      }
    } else if (isPlaying && !userMuted) {
      if (hasMp3 && audioEl) audioEl.play().catch(() => {});
      else {
        clearInterval(loopTimer);
        loopTimer = setInterval(scheduleChord, 3400);
      }
    }
  });

  updateBtn();
})();
