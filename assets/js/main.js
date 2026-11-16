/* ==========================================================================
   Adriano Amato — portfolio interactions
   Vanilla JS. No dependencies.
   ========================================================================== */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const contactEmail =
    $("[data-copy-email]")?.dataset.copyEmail || "adrianoamato23@gmail.com";

  /* -------------------------------- Sound -------------------------------- */
  /* Every cue except the Termlink success clip and the radio broadcasts is
     synthesized with WebAudio, so the page adds no audio files.

     Rules:
     - the AudioContext is only created or resumed from a real gesture;
     - the master switch persists in localStorage;
     - muting stops anything already running and never restarts it silently. */
  const sound = (() => {
    const STORAGE_KEY = "aa-sound-enabled";
    const AudioContextCtor =
      window.AudioContext || window.webkitAudioContext;
    const listeners = new Set();

    let enabled = true;
    let ctx = null;
    let master = null;
    let noiseBuffer = null;
    let hoverNote = 0;
    let ambient = null;
    let geigerTimer = 0;
    let geigerDue = 0;
    let geigerActive = false;
    let geigerIntensity = 0;

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "0") enabled = false;
    } catch {
      /* Private browsing can reject storage access. */
    }

    const clamp01 = (value) => Math.min(Math.max(value, 0), 1);

    const ensureContext = () => {
      if (!AudioContextCtor) return null;

      if (!ctx) {
        try {
          ctx = new AudioContextCtor();
        } catch {
          return null;
        }

        master = ctx.createGain();
        master.gain.value = enabled ? 1 : 0;

        /* A gentle limiter keeps layered cues from clipping. */
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -20;
        compressor.knee.value = 16;
        compressor.ratio.value = 4;
        compressor.attack.value = 0.003;
        compressor.release.value = 0.25;

        master.connect(compressor);
        compressor.connect(ctx.destination);
      }

      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    };

    const getNoiseBuffer = () => {
      if (!ctx) return null;
      if (!noiseBuffer) {
        const length = Math.floor(ctx.sampleRate * 1.5);
        noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < length; i += 1) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      return noiseBuffer;
    };

    const tone = ({
      freq,
      endFreq = freq,
      duration = 0.05,
      type = "sine",
      volume = 0.02,
      delay = 0,
    }) => {
      if (!enabled || !ctx || !master) return;

      const start = ctx.currentTime + delay;
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(Math.max(freq, 1), start);
      if (endFreq !== freq) {
        oscillator.frequency.exponentialRampToValueAtTime(
          Math.max(endFreq, 1),
          start + duration
        );
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(
        Math.max(volume, 0.0002),
        start + 0.004
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    };

    const noiseBurst = ({
      duration = 0.02,
      volume = 0.03,
      frequency = 1400,
      type = "bandpass",
      q = 0.8,
    }) => {
      if (!enabled || !ctx || !master) return;

      const buffer = getNoiseBuffer();
      if (!buffer) return;

      const now = ctx.currentTime;
      const source = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      source.buffer = buffer;
      filter.type = type;
      filter.frequency.value = frequency;
      filter.Q.value = q;

      gain.gain.setValueAtTime(Math.max(volume, 0.0002), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);

      const offset = Math.random() * Math.max(buffer.duration - duration, 0);
      source.start(now, offset, duration + 0.01);
    };

    const playHover = () => {
      if (!enabled || !ctx) return;
      const notes = [1046.5, 1174.7, 1318.5];
      const freq = notes[hoverNote % notes.length];
      hoverNote += 1;
      tone({ freq, duration: 0.03, type: "sine", volume: 0.022 });
    };

    const playClick = () => {
      if (!enabled || !ctx) return;
      tone({
        freq: 205,
        endFreq: 132,
        duration: 0.045,
        type: "square",
        volume: 0.032,
      });
      noiseBurst({
        duration: 0.018,
        volume: 0.028,
        frequency: 1350,
        type: "bandpass",
        q: 0.9,
      });
    };

    const playTab = () => {
      if (!enabled || !ctx) return;
      tone({
        freq: 560,
        endFreq: 840,
        duration: 0.055,
        type: "triangle",
        volume: 0.028,
      });
      tone({
        freq: 1120,
        duration: 0.035,
        type: "sine",
        volume: 0.018,
        delay: 0.06,
      });
    };

    const playGeigerClick = () => {
      if (!enabled || !ctx) return;
      noiseBurst({
        duration: 0.012,
        volume: 0.06,
        frequency: 1900,
        type: "highpass",
        q: 0.7,
      });
      tone({
        freq: 2100,
        endFreq: 640,
        duration: 0.022,
        type: "triangle",
        volume: 0.014,
      });
    };

    const geigerInterval = () => 780 - geigerIntensity * 720;

    const scheduleGeiger = () => {
      const wait = Math.max(
        45,
        geigerInterval() * (0.68 + Math.random() * 0.64)
      );
      geigerDue = performance.now() + wait;
      window.clearTimeout(geigerTimer);
      geigerTimer = window.setTimeout(geigerTick, wait);
    };

    const geigerTick = () => {
      geigerTimer = 0;
      if (!enabled || !ctx) {
        geigerActive = false;
        return;
      }
      playGeigerClick();
      scheduleGeiger();
    };

    const geiger = (intensity) => {
      if (!enabled || !ctx) return;

      geigerIntensity = clamp01(intensity);

      if (!geigerActive) {
        geigerActive = true;
        playGeigerClick();
        scheduleGeiger();
        return;
      }

      /* When the pointer moves much closer, pull the next click forward. */
      const target = geigerInterval();
      if (geigerDue - performance.now() > target * 1.5) {
        scheduleGeiger();
      }
    };

    const stopGeiger = () => {
      geigerActive = false;
      geigerIntensity = 0;
      geigerDue = 0;
      if (geigerTimer) {
        window.clearTimeout(geigerTimer);
        geigerTimer = 0;
      }
    };

    const startAmbient = () => {
      if (!enabled || !ctx || ambient) return;

      const buffer = getNoiseBuffer();
      if (!buffer) return;

      const now = ctx.currentTime;
      const bus = ctx.createGain();
      bus.gain.setValueAtTime(0.0001, now);
      bus.gain.exponentialRampToValueAtTime(0.6, now + 0.7);
      bus.connect(master);

      const hiss = ctx.createBufferSource();
      hiss.buffer = buffer;
      hiss.loop = true;

      const hissFilter = ctx.createBiquadFilter();
      hissFilter.type = "bandpass";
      hissFilter.frequency.value = 1250;
      hissFilter.Q.value = 0.55;

      const hissGain = ctx.createGain();
      hissGain.gain.value = 0.028;

      hiss.connect(hissFilter);
      hissFilter.connect(hissGain);
      hissGain.connect(bus);

      const hum = ctx.createOscillator();
      hum.type = "sine";
      hum.frequency.value = 58;

      const humGain = ctx.createGain();
      humGain.gain.value = 0.012;

      hum.connect(humGain);
      humGain.connect(bus);

      const humHarmonic = ctx.createOscillator();
      humHarmonic.type = "triangle";
      humHarmonic.frequency.value = 116;

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.value = 0.004;

      humHarmonic.connect(harmonicGain);
      harmonicGain.connect(bus);

      /* Slow wobble on the hiss so the static does not read as a flat loop. */
      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 0.23;

      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.006;

      lfo.connect(lfoGain);
      lfoGain.connect(hissGain.gain);

      hiss.start(now);
      hum.start(now);
      humHarmonic.start(now);
      lfo.start(now);

      ambient = {
        bus,
        sources: [hiss, hum, humHarmonic, lfo],
      };
    };

    const stopAmbient = (fade = 0.5) => {
      if (!ambient || !ctx) return;

      const node = ambient;
      ambient = null;
      const now = ctx.currentTime;

      node.bus.gain.cancelScheduledValues(now);
      node.bus.gain.setValueAtTime(
        Math.max(node.bus.gain.value, 0.0001),
        now
      );
      node.bus.gain.exponentialRampToValueAtTime(0.0001, now + fade);

      node.sources.forEach((source) => {
        try {
          source.stop(now + fade + 0.05);
        } catch {
          /* The node may already have stopped. */
        }
      });
    };

    const setEnabled = (next) => {
      const value = Boolean(next);
      if (value === enabled) return;
      enabled = value;

      try {
        window.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
      } catch {
        /* Preference still applies for this page view. */
      }

      if (enabled) {
        const context = ensureContext();
        if (master && context) {
          const now = context.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setTargetAtTime(1, now, 0.02);
        }
        playTab();
      } else {
        stopGeiger();
        stopAmbient(0.2);
        if (ctx && master) {
          const now = ctx.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setTargetAtTime(0, now, 0.02);
        }
      }

      listeners.forEach((listener) => {
        try {
          listener(enabled);
        } catch {
          /* A broken listener must not stop the others. */
        }
      });
    };

    const onChange = (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopGeiger();
    });

    return {
      isEnabled: () => enabled,
      setEnabled,
      toggle: () => setEnabled(!enabled),
      onChange,
      unlock: () => {
        if (enabled) ensureContext();
      },
      hover: playHover,
      click: playClick,
      tab: playTab,
      geiger,
      geigerStop: stopGeiger,
      ambientStart: startAmbient,
      ambientStop: stopAmbient,
    };
  })();

  /* ------------------------------ Vault boot ----------------------------- */
  const bootOverlay = $("[data-boot]");

  if (document.documentElement.classList.contains("is-booting")) {
    if (!bootOverlay) {
      document.documentElement.classList.remove("is-booting");
    } else {
      let bootDone = false;
      const bootTimers = [];
      const later = (fn, delay) => {
        bootTimers.push(window.setTimeout(fn, delay));
      };

      const endBoot = () => {
        if (bootDone) return;
        bootDone = true;
        bootTimers.forEach((timer) => window.clearTimeout(timer));
        bootOverlay.classList.add("is-done");
        document.documentElement.classList.remove("is-booting");
        if (!reduceMotion.matches) {
          document.documentElement.classList.add("is-slide-change");
          window.setTimeout(
            () => document.documentElement.classList.remove("is-slide-change"),
            1100
          );
        }
        window.setTimeout(() => {
          stopHackSound();
          unsubscribeHackSound();
          bootOverlay.remove();
        }, 820);
      };

      /* Build a full-screen Termlink dump with password words hidden in the
         gibberish, then play a short crack sequence on those words. */
      const bootGlass = $("[data-boot-glass]", bootOverlay);
      const hackDump = $("[data-boot-dump]", bootOverlay);
      const hackBody = $("[data-boot-body]", bootOverlay);
      const hackStatus = $("[data-boot-status]", bootOverlay);
      const hackStatusText = $("[data-boot-status-text]", bootOverlay);
      const hackHint = $("[data-boot-hint]", bootOverlay);
      const hackFuses = $$(".hack-fuses i", bootOverlay);
      const hackSound = new Audio(
        "assets/audio/Fallout - Terminal Hack Success Sound.mp3"
      );
      hackSound.preload = "auto";
      hackSound.volume = 0.5;
      const stopHackSound = () => {
        hackSound.pause();
        hackSound.currentTime = 0;
        hackSound.muted = true;
      };
      const unsubscribeHackSound = sound.onChange((on) => {
        if (!on) stopHackSound();
      });
      const hackAttemptsText = $("[data-boot-attempts-text]", bootOverlay);
      const passwords = [
        "RENDER",
        "ENGINE",
        "SHADER",
        "PLAYER",
        "SPRITE",
        "LEVELS",
        "MEMORY",
        "PIXELS",
        "SCREEN",
        "SCRIPT",
      ];
      const hackWords = [];

      if (hackDump) {
        /* Only the embedded passwords contain letters: everything else is
           punctuation and digits, so a guessable word is never hidden by
           random letter runs. */
        const glyphs = "0123456789!@#$%^&*()-_=+[]{}<>/|;:.,?";
        const randomGlyph = () => glyphs[Math.floor(Math.random() * glyphs.length)];
        let address = 0x8c00 + Math.floor(Math.random() * 0x300);
        const fragment = document.createDocumentFragment();

        /* Words stay in the first 30 blocks so narrow layouts can trim the
           filler rows at the bottom without hiding a candidate. */
        const slots = Array.from({ length: 30 }, (_, index) => index);
        for (let i = slots.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [slots[i], slots[j]] = [slots[j], slots[i]];
        }
        const wordSlots = new Map();
        passwords.forEach((word, index) => wordSlots.set(slots[index], word));

        for (let i = 0; i < 42; i += 1) {
          const block = document.createElement("span");
          block.className = "hack-block";

          const addressEl = document.createElement("em");
          addressEl.textContent = `0x${address.toString(16).toUpperCase()}`;

          const charsEl = document.createElement("span");
          charsEl.className = "hack-chars";

          const word = wordSlots.get(i);
          if (word) {
            const offset = Math.floor(Math.random() * (12 - word.length + 1));
            charsEl.append(
              document.createTextNode(Array.from({ length: offset }, randomGlyph).join(""))
            );

            const wordEl = document.createElement("span");
            wordEl.className = "hack-word";
            wordEl.dataset.word = word;
            wordEl.textContent = word;
            charsEl.append(wordEl);
            charsEl.append(
              document.createTextNode(
                Array.from(
                  { length: 12 - offset - word.length },
                  randomGlyph
                ).join("")
              )
            );
            hackWords.push(wordEl);
          } else {
            charsEl.textContent = Array.from({ length: 12 }, randomGlyph).join("");
          }

          block.append(addressEl, charsEl);
          fragment.append(block);
          address += 0x0c;
        }

        hackDump.append(fragment);
      }

      const hackAnswer = hackWords.find((word) => word.dataset.word === "RENDER");
      let hackStarted = false;
      let soundCueStarted = false;
      let standbyTimer = 0;

      /* Prime the sound inside the opening gesture, but keep it muted so the
         success cue itself only plays when RENDER is selected. */
      const unlockSound = () => {
        hackSound.muted = true;
        const unlock = hackSound.play();
        if (unlock?.then) {
          unlock
            .then(() => {
              if (soundCueStarted) return;
              hackSound.pause();
              hackSound.currentTime = 0;
            })
            .catch(() => {})
            .finally(() => {
              if (!soundCueStarted) hackSound.muted = false;
            });
        } else {
          hackSound.pause();
          hackSound.currentTime = 0;
          hackSound.muted = false;
        }
      };

      const startHack = (withSound) => {
        if (hackStarted) return;
        hackStarted = true;
        window.clearTimeout(standbyTimer);
        window.removeEventListener("keydown", startFromGesture);
        bootOverlay.removeEventListener("pointerdown", startFromGesture);

        if (withSound) unlockSound();

        hackBody?.classList.remove("is-standby");
        if (hackStatusText) hackStatusText.textContent = "SCANNING MEMORY...";
        if (hackHint) hackHint.textContent = "> PRESS ANY KEY TO SKIP";

        if (hackWords.length && hackAnswer) {
          const setActive = (word) => {
            hackWords.forEach((item) =>
              item.classList.toggle("is-active", item === word)
            );
          };
          let fusesLeft = hackFuses.length;

          const deny = (word, likeness) => {
            word.classList.remove("is-active");
            word.classList.add("is-denied");
            if (fusesLeft > 0) {
              fusesLeft -= 1;
              hackFuses[fusesLeft]?.classList.add("is-spent");
            }
            if (hackAttemptsText) {
              hackAttemptsText.textContent = `${fusesLeft} ATTEMPT(S) LEFT`;
            }
            if (hackStatusText) {
              hackStatusText.textContent = `${word.dataset.word} · ENTRY DENIED · LIKENESS ${String(likeness).padStart(2, "0")}`;
            }
          };

          const wrongWords = hackWords.filter((word) => word !== hackAnswer);
          const takeWrong = () => {
            const index = Math.floor(Math.random() * wrongWords.length);
            return wrongWords.splice(index, 1)[0];
          };
          const firstWrong = takeWrong();
          const secondWrong = takeWrong();

          later(() => setActive(firstWrong), 850);
          later(() => deny(firstWrong, 2), 1180);
          later(() => setActive(secondWrong), 1520);
          later(() => deny(secondWrong, 1), 1850);
          later(() => {
            setActive(hackAnswer);
            if (hackStatusText) {
              hackStatusText.textContent = `${hackAnswer.dataset.word} · EXACT MATCH`;
            }
            if (hackHint) hackHint.textContent = "> DECRYPTING...";

            soundCueStarted = true;
            /* An auto-started boot is silent by design: without the opening
               gesture the cue is never played or even attempted. */
            if (withSound && sound.isEnabled()) {
              hackSound.muted = false;
              hackSound.currentTime = 0;
              const playback = hackSound.play();
              if (playback?.catch) playback.catch(() => {});
            }
          }, 2200);
          later(() => {
            if (hackStatus) {
              hackStatus.classList.add("is-granted");
              if (hackStatusText) hackStatusText.textContent = "PASSWORD ACCEPTED.";
            }
            hackBody?.classList.add("is-accessed");
            bootGlass?.classList.add("is-cracked");
            if (hackHint) hackHint.textContent = "> PRESS ANY KEY TO CONTINUE";
          }, 2600);
        }

        later(endBoot, 3800);
        window.addEventListener("keydown", endBoot, { once: true });
        window.addEventListener("pagehide", endBoot, { once: true });
        bootOverlay.addEventListener("pointerdown", endBoot, { once: true });
      };

      const startFromGesture = () => startHack(true);
      window.addEventListener("keydown", startFromGesture, { once: true });
      bootOverlay.addEventListener("pointerdown", startFromGesture, { once: true });
      standbyTimer = window.setTimeout(() => startHack(false), 2200);
      bootTimers.push(standbyTimer);
    }
  }

  /* --------------------------- Sound controls ---------------------------- */
  const soundToggle = $("[data-sound-toggle]");

  if (soundToggle) {
    const soundState = $("[data-sound-state]", soundToggle);

    const syncSoundToggle = (enabled) => {
      soundToggle.setAttribute("aria-pressed", String(enabled));
      soundToggle.setAttribute(
        "aria-label",
        enabled ? "Mute sound" : "Enable sound"
      );
      soundToggle.title = enabled
        ? "Sound on — click to mute (M)"
        : "Sound off — click to enable (M)";
      if (soundState) soundState.textContent = enabled ? "on" : "off";
    };

    syncSoundToggle(sound.isEnabled());
    soundToggle.addEventListener("click", () => sound.toggle());
    sound.onChange(syncSoundToggle);
  }

  const isTypingTarget = (target) =>
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

  const unlockSound = () => sound.unlock();
  document.addEventListener("pointerdown", unlockSound, {
    passive: true,
    capture: true,
  });
  document.addEventListener("keydown", unlockSound, { capture: true });

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    if (event.key.toLowerCase() !== "m" || isTypingTarget(event.target)) {
      return;
    }
    event.preventDefault();
    sound.toggle();
  });

  /* Short UI cues. Hover is deduplicated by the nearest interactive ancestor,
     so moving across nested spans only fires one blip. */
  const uiSelector =
    'a[href], button:not([disabled]), summary, [role="tab"], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), label';
  const uiTarget = (target) =>
    target instanceof Element ? target.closest(uiSelector) : null;

  let hoverTarget = null;

  if (window.matchMedia("(hover: hover)").matches) {
    document.addEventListener(
      "pointerover",
      (event) => {
        if (
          event.pointerType &&
          event.pointerType !== "mouse" &&
          event.pointerType !== "pen"
        ) {
          return;
        }

        const target = uiTarget(event.target);
        if (!target || target === hoverTarget) return;
        hoverTarget = target;

        if (target.closest("[data-boot]")) return;

        sound.hover();
      },
      { passive: true }
    );

    document.addEventListener(
      "pointerout",
      (event) => {
        if (!hoverTarget) return;
        if (!event.relatedTarget || !hoverTarget.contains(event.relatedTarget)) {
          hoverTarget = null;
        }
      },
      { passive: true }
    );
  }

  document.addEventListener("click", (event) => {
    const target = uiTarget(event.target);
    if (!target || target.closest("[data-sound-toggle]")) return;

    if (target.closest("[role='tab'], .pip-tab")) {
      sound.tab();
    } else {
      sound.click();
    }
  });

  /* Geiger counter: the closer the pointer to the RAD meter, the faster the
     clicks. It rests after a couple of seconds without movement, and stops
     while scrolling, during the boot, or with a dialog open. */
  const radMeter = $("[data-rad-meter]");

  if (radMeter) {
    let geigerLastMove = 0;
    let geigerHoldTimer = 0;

    const measureGeiger = (event) => {
      if (event.pointerType === "touch") return;

      if (!sound.isEnabled()) {
        sound.geigerStop();
        return;
      }

      if (
        document.documentElement.classList.contains("is-booting") ||
        document.body.classList.contains("is-modal-open")
      ) {
        sound.geigerStop();
        return;
      }

      const rect = radMeter.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        sound.geigerStop();
        return;
      }

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distance = Math.hypot(
        event.clientX - centerX,
        event.clientY - centerY
      );
      const radius = Math.min(
        400,
        Math.max(190, Math.min(window.innerWidth, window.innerHeight) * 0.42)
      );

      if (distance >= radius) {
        sound.geigerStop();
        return;
      }

      const intensity = Math.pow(1 - distance / radius, 1.35);
      sound.geiger(intensity);

      geigerLastMove = performance.now();
      window.clearTimeout(geigerHoldTimer);
      geigerHoldTimer = window.setTimeout(() => {
        if (performance.now() - geigerLastMove >= 2400) {
          sound.geigerStop();
        }
      }, 2400);
    };

    window.addEventListener("pointermove", measureGeiger, { passive: true });
    window.addEventListener(
      "pointerdown",
      (event) => {
        if (event.pointerType !== "touch") measureGeiger(event);
      },
      { passive: true }
    );
    window.addEventListener("scroll", () => sound.geigerStop(), {
      passive: true,
    });
    window.addEventListener("pointerout", (event) => {
      if (!event.relatedTarget) sound.geigerStop();
    });
    window.addEventListener("blur", () => sound.geigerStop());
    window.addEventListener("pagehide", () => sound.geigerStop());
  }

  /* ----------------------------- Footer year ----------------------------- */
  const yearEl = $("[data-year]");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------------- Header -------------------------------- */
  const header = $("[data-header]");
  const updateHeader = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* --------------------------- Brand animation --------------------------- */
  const brand = $(".brand");
  if (brand) {
    const brandMark = $(".brand-mark--vaultboy", brand);
    const frameCount = 7;
    const frameDuration = 100;
    let frameTimer = 0;
    let frame = 0;

    const setFrame = (index) => {
      frame = Math.min(Math.max(index, 0), frameCount - 1);
      if (brandMark) {
        const frameWidth = brandMark.offsetWidth || 32;
        brandMark.style.setProperty("--vault-boy-shift", `${frame * -frameWidth}px`);
      }
    };

    const stopFrames = () => {
      if (!frameTimer) return;
      window.clearInterval(frameTimer);
      frameTimer = 0;
    };

    const playFrames = () => {
      if (!brandMark) return;
      if (reduceMotion.matches) {
        setFrame(frameCount - 1);
        return;
      }

      stopFrames();
      setFrame(0);
      frameTimer = window.setInterval(() => {
        if (frame >= frameCount - 1) {
          stopFrames();
          return;
        }
        setFrame(frame + 1);
      }, frameDuration);
    };

    const resetFrames = () => {
      if (!brandMark || reduceMotion.matches) return;
      if (brand.matches(":hover") || brand.contains(document.activeElement)) return;
      stopFrames();
      setFrame(0);
    };

    brand.addEventListener("mouseenter", playFrames);
    brand.addEventListener("focusin", playFrames);
    brand.addEventListener("mouseleave", resetFrames);
    brand.addEventListener("focusout", resetFrames);

    brand.addEventListener("click", () => {
      playFrames();
      if (reduceMotion.matches) return;
      brand.classList.remove("is-boop");
      void brand.offsetWidth;
      brand.classList.add("is-boop");
    });

    brand.addEventListener("animationend", (event) => {
      if (event.animationName === "brandClick") {
        brand.classList.remove("is-boop");
      }
    });
  }

  /* --------------------------- Scroll progress --------------------------- */
  const progressBar = $("[data-scroll-progress] span");
  const updateProgress = () => {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const value = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    progressBar.style.transform = `scaleX(${value})`;
  };
  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  /* ----------------------------- Mobile nav ------------------------------ */
  const navToggle = $("[data-nav-toggle]");
  const nav = $("#siteNav");

  if (navToggle && nav) {
    const setNavOpen = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("is-locked", open);
    };

    navToggle.addEventListener("click", () => {
      setNavOpen(navToggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setNavOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setNavOpen(false);
        navToggle.focus();
      }
    });

    const desktopQuery = window.matchMedia("(min-width: 901px)");
    desktopQuery.addEventListener("change", (event) => {
      if (event.matches) setNavOpen(false);
    });
  }

  /* ----------------------------- Scroll spy ------------------------------ */
  const navLinks = $$(".nav-link");
  const pipMapMarkers = $$("[data-map-target]");
  const spySections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  let spyFrame = 0;

  const setActiveSection = (section) => {
    const activeId = section ? section.id : "top";

    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${activeId}`) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    pipMapMarkers.forEach((marker) => {
      if (marker.dataset.mapTarget === activeId) {
        marker.setAttribute("aria-current", "true");
      } else {
        marker.removeAttribute("aria-current");
      }
    });
  };

  const updateSpy = () => {
    spyFrame = 0;
    if (spySections.length === 0) return;

    /* The final section can be too short to reach the marker, so at the end of
       the document the last link wins instead of leaving the previous one lit. */
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;

    if (atBottom) {
      setActiveSection(spySections[spySections.length - 1]);
      return;
    }

    const marker = window.scrollY + window.innerHeight * 0.42;
    const passed = spySections.filter(
      (section) =>
        section.getBoundingClientRect().top + window.scrollY <= marker
    );

    setActiveSection(passed.length > 0 ? passed[passed.length - 1] : null);
  };

  const requestSpyUpdate = () => {
    if (spyFrame) return;
    spyFrame = window.requestAnimationFrame(updateSpy);
  };

  updateSpy();
  window.addEventListener("scroll", requestSpyUpdate, { passive: true });
  window.addEventListener("resize", requestSpyUpdate);

  /* ---------------------------- Pip-Boy tabs ----------------------------- */
  const pipTablist = $(".pip-tabs[role='tablist']");

  if (pipTablist) {
    const pipTabs = $$("[role='tab']", pipTablist);

    const activatePipTab = (tab, moveFocus = false) => {
      sound.geigerStop();

      pipTabs.forEach((item) => {
        const selected = item === tab;
        const panel = document.getElementById(item.getAttribute("aria-controls"));

        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
        item.classList.toggle("is-active", selected);

        if (panel) panel.hidden = !selected;
      });

      if (moveFocus) tab.focus();
    };

    pipTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activatePipTab(tab));

      tab.addEventListener("keydown", (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;

        let nextIndex = null;

        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % pipTabs.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (index - 1 + pipTabs.length) % pipTabs.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = pipTabs.length - 1;
        }

        if (nextIndex === null) return;
        event.preventDefault();
        sound.tab();
        activatePipTab(pipTabs[nextIndex], true);
      });
    });
  }

  /* ---------------------------- Fast travel ------------------------------ */
  const pipMapStatus = $("[data-map-status]");
  const fastTravelLinks = $$("[data-fast-travel]");

  fastTravelLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const targetId = link.dataset.mapTarget;
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;

      event.preventDefault();

      if (pipMapStatus) {
        const label = $(".map-label", link)?.textContent || targetId.toUpperCase();
        pipMapStatus.textContent = `FAST TRAVEL // ${label.toUpperCase()}`;
      }

      target.scrollIntoView({
        behavior: reduceMotion.matches ? "auto" : "smooth",
        block: "start",
      });

      if (!target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
      }
      target.focus({ preventScroll: true });

      try {
        window.history.pushState(null, "", `#${targetId}`);
      } catch {
        /* file:// and other opaque origins may disallow history updates. */
      }
    });
  });

  /* -------------------------- Devlog quick links ------------------------- */
  $$("[data-pip-devlog]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = document.getElementById(link.dataset.pipDevlog);
      if (target && target.tagName === "DETAILS") target.open = true;
    });
  });

  /* ------------------------------- Radio --------------------------------- */
  const radioPanel = $("#pip-panel-radio");

  if (radioPanel) {
    const radioToggle = $("[data-radio-toggle]", radioPanel);
    const radioToggleLabel = $("[data-radio-toggle-label]", radioPanel);
    const radioLed = $("[data-radio-led]", radioPanel);
    const radioNow = $("[data-radio-now]", radioPanel);
    const radioAudio = $("[data-radio-audio]", radioPanel);
    const radioTransition = $("[data-radio-transition]", radioPanel);
    const radioStations = $$("[data-station]", radioPanel);

    const RADIO_VOLUME = 0.25;
    const TRANSITION_VOLUME = 0.3;
    const TRANSITION_MS = 850;
    const TRANSITION_FADE_MS = 320;

    let radioOn = false;
    let radioAttempt = 0;
    let radioTransitionTimer = 0;
    let radioTransitionFrame = 0;
    let radioStation =
      radioStations.find(
        (station) => station.getAttribute("aria-pressed") === "true"
      ) || radioStations[0];

    if (radioAudio) radioAudio.volume = RADIO_VOLUME;
    if (radioTransition) radioTransition.volume = TRANSITION_VOLUME;

    const stationName = () =>
      radioStation?.dataset.station || "Galaxy News Radio";

    const updateRadioReadout = () => {
      if (!radioNow) return;
      if (!sound.isEnabled()) {
        radioNow.textContent = `AUDIO MUTED // ${stationName()}`;
        return;
      }
      radioNow.textContent = radioOn
        ? `NOW PLAYING // ${stationName()}`
        : `RADIO OFFLINE // ${stationName()}`;
    };

    const syncRadioUi = () => {
      radioToggle?.setAttribute("aria-checked", String(radioOn));
      if (radioToggleLabel) {
        radioToggleLabel.textContent = radioOn ? "on" : "off";
      }
      radioLed?.classList.toggle("is-on", radioOn);
      radioPanel.classList.toggle("is-on", radioOn);
      updateRadioReadout();
    };

    const tuneRadio = () => {
      if (!radioAudio) return false;

      const src = radioStation?.dataset.src;
      if (!src) return false;

      if (radioAudio.getAttribute("src") !== src) {
        radioAudio.src = src;
      }

      return true;
    };

    const resetTransition = () => {
      window.clearTimeout(radioTransitionTimer);

      if (radioTransitionFrame) {
        window.cancelAnimationFrame(radioTransitionFrame);
        radioTransitionFrame = 0;
      }

      if (!radioTransition) return;

      radioTransition.pause();
      radioTransition.volume = TRANSITION_VOLUME;

      try {
        radioTransition.currentTime = 0;
      } catch {
        /* The clip may not have loaded its metadata yet. */
      }
    };

    const fadeTransitionOut = () => {
      if (!radioTransition || radioTransition.paused) return;

      const startVolume = radioTransition.volume;
      const startTime = performance.now();

      const fade = (now) => {
        const progress = Math.min(
          (now - startTime) / TRANSITION_FADE_MS,
          1
        );
        radioTransition.volume = Math.max(
          0,
          startVolume * (1 - progress)
        );

        if (progress < 1) {
          radioTransitionFrame = window.requestAnimationFrame(fade);
          return;
        }

        radioTransition.pause();
        radioTransition.currentTime = 0;
        radioTransition.volume = TRANSITION_VOLUME;
        radioTransitionFrame = 0;
      };

      radioTransitionFrame = window.requestAnimationFrame(fade);
    };

    const failRadio = () => {
      radioOn = false;
      sound.ambientStop(0.35);
      syncRadioUi();

      if (radioAudio?.error && radioNow) {
        radioNow.textContent = `SIGNAL LOST // ${stationName()}`;
      }
    };

    const beginStation = (attempt) => {
      if (attempt !== radioAttempt || !radioOn) return;

      const playback = radioAudio.play();

      playback?.catch(() => {
        if (attempt !== radioAttempt) return;
        failRadio();
      });
    };

    const startRadio = () => {
      if (!sound.isEnabled()) {
        if (radioNow) {
          radioNow.textContent = "AUDIO MUTED // ENABLE SFX IN THE HEADER";
        }
        if (soundToggle) {
          soundToggle.classList.remove("is-nudge");
          void soundToggle.offsetWidth;
          soundToggle.classList.add("is-nudge");
          window.setTimeout(() => soundToggle.classList.remove("is-nudge"), 900);
        }
        return;
      }

      if (!tuneRadio()) return;

      const attempt = ++radioAttempt;
      radioOn = true;
      sound.ambientStart();
      syncRadioUi();

      if (radioNow) {
        radioNow.textContent = `TUNING // ${stationName()}`;
      }

      radioAudio.pause();
      resetTransition();

      if (!radioTransition) {
        beginStation(attempt);
        return;
      }

      const transitionPlayback = radioTransition.play();
      transitionPlayback?.catch(() => {});

      radioTransitionTimer = window.setTimeout(() => {
        if (attempt !== radioAttempt || !radioOn) return;
        beginStation(attempt);
        fadeTransitionOut();
      }, TRANSITION_MS);
    };

    const stopRadio = () => {
      radioAttempt += 1;
      resetTransition();
      radioAudio?.pause();
      sound.ambientStop(0.45);
      radioOn = false;
      syncRadioUi();
    };

    const setRadioPower = (on) => {
      if (on) {
        startRadio();
      } else {
        stopRadio();
      }
    };

    radioToggle?.addEventListener("click", () => setRadioPower(!radioOn));

    radioAudio?.addEventListener("playing", () => {
      if (radioOn) updateRadioReadout();
    });

    radioAudio?.addEventListener("error", () => {
      if (!radioOn) return;
      radioAttempt += 1;
      failRadio();
    });

    radioStations.forEach((station) => {
      station.addEventListener("click", () => {
        const changed = station !== radioStation;
        radioStation = station;

        radioStations.forEach((item) => {
          const selected = item === station;
          item.classList.toggle("is-active", selected);
          item.setAttribute("aria-pressed", String(selected));
        });

        if (changed && radioOn) {
          startRadio();
        } else {
          updateRadioReadout();
        }
      });
    });

    sound.onChange((enabled) => {
      if (!enabled && radioOn) {
        stopRadio();
        return;
      }
      updateRadioReadout();
    });

    updateRadioReadout();
  }

  /* --------------------------- Scroll reveal ----------------------------- */
  const revealItems = $$(".reveal");

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* ---------------------------- Hero canvas ------------------------------ */
  const canvas = $("[data-hero-canvas]");

  if (canvas) {
    const ctx = canvas.getContext("2d");
    const palette = [
      "rgba(216,255,225,",
      "rgba(77,255,136,",
      "rgba(255,200,87,",
      "rgba(176,255,198,",
    ];
    const random = (min, max) => Math.random() * (max - min) + min;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let frameId = null;
    let lastTime = 0;
    let visible = true;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;

    const buildParticles = () => {
      const count = Math.min(118, Math.max(26, Math.round((width * height) / 14000)));
      particles = Array.from({ length: count }, () => {
        const depth = random(0.3, 1);
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          size: depth > 0.85 ? 3 : depth > 0.62 ? 2 : 1,
          depth,
          speed: random(4, 15) * depth,
          drift: random(-4, 4),
          alpha: random(0.22, 0.72) * depth,
          twinkle: random(0.5, 2.1),
          phase: Math.random() * Math.PI * 2,
          color: palette[Math.floor(Math.random() * palette.length)],
        };
      });
    };

    const paintStatic = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        ctx.fillStyle = `${p.color}${p.alpha.toFixed(3)})`;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
      if (reduceMotion.matches) paintStatic();
    };

    const frame = (time) => {
      const delta = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      pointerX += (targetX - pointerX) * 0.045;
      pointerY += (targetY - pointerY) * 0.045;

      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.y -= p.speed * delta;
        p.x += Math.sin(time / 4200 + p.phase) * p.drift * delta;

        if (p.y < -4) {
          p.y = height + 4;
          p.x = Math.random() * width;
        }
        if (p.x < -6) p.x = width + 6;
        else if (p.x > width + 6) p.x = -6;

        const twinkle = 0.68 + Math.sin(time / 950 * p.twinkle + p.phase) * 0.32;
        ctx.fillStyle = `${p.color}${(p.alpha * twinkle).toFixed(3)})`;
        ctx.fillRect(
          p.x + pointerX * 14 * p.depth,
          p.y + pointerY * 10 * p.depth,
          p.size,
          p.size
        );
      });

      frameId = window.requestAnimationFrame(frame);
    };

    const start = () => {
      if (frameId !== null || reduceMotion.matches) return;
      lastTime = performance.now();
      frameId = window.requestAnimationFrame(frame);
    };

    const stop = () => {
      if (frameId === null) return;
      window.cancelAnimationFrame(frameId);
      frameId = null;
    };

    resize();
    start();

    const hero = canvas.closest(".hero");
    if (hero && "IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          if (visible && !document.hidden) start();
          else stop();
        },
        { threshold: 0 }
      ).observe(hero);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else if (visible) start();
    });

    window.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "touch") return;
        targetX = (event.clientX / window.innerWidth - 0.5) * 2;
        targetY = (event.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    let resizeTimer;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    });

    reduceMotion.addEventListener("change", () => {
      stop();
      if (reduceMotion.matches) paintStatic();
      else start();
    });
  }

  /* --------------------------- Project filter ---------------------------- */
  const filterButtons = $$("[data-filter]");
  const projectCards = $$("[data-project]");
  const filterStatus = $("[data-filter-status]");
  const filterNames = {
    all: "all work",
    studio: "studio projects",
    personal: "personal projects",
    university: "university projects",
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      let shown = 0;

      filterButtons.forEach((other) => {
        const active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });

      projectCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.status === filter;
        card.hidden = !matches;
        if (matches) {
          shown += 1;
          card.classList.add("is-visible");
        }
      });

      if (filterStatus) {
        const noun = shown === 1 ? "entry" : "entries";
        filterStatus.textContent =
          filter === "all"
            ? `Showing all ${shown} ${noun}`
            : `Showing ${shown} ${noun} — ${filterNames[filter]}`;
      }

      requestSpyUpdate();
    });
  });

  /* --------------------------- Case studies ------------------------------ */
  /* Media contract: every cover and capture is a 16:9 master.
     Add store/trailer stills to `gallery` as { src, alt, label?, focus? }.
     `focus` is optional and maps to CSS object-position, e.g. "50% 35%". */
  const projects = {
    "bball-shootout": {
      title: "BBall Shootout",
      eyebrow: "Personal / 01 — 2025",
      status: "Personal project",
      year: "2025",
      image: "assets/img/cover-bball-shootout.svg",
      imageAlt: "BBall Shootout cover art: a basketball arcing toward a hoop above a court line",
      imageFocus: "50% 45%",
      gallery: [],
      lead: "A one-thumb basketball game for Android: drag to shoot, sink shots, unlock skins and protect a streak with rewarded ads.",
      facts: [
        ["Role", "Solo developer"],
        ["Platform", "Android"],
        ["Engine", "Unity"],
        ["Store", "Google Play"],
      ],
      body: [
        "BBall Shootout is a small basketball game for Android. Drag the ball, release to shoot, and unlock skins by reaching score and “on a roll” thresholds. It was a deliberate excuse to get comfortable with Unity beyond tutorials: gameplay, UI, local saves, ads and the store build.",
        "The shooting model keeps the gesture simple without making it automatic. Launch elevation is fixed; a ballistic solver computes the speed needed to reach the rim from wherever the ball was released, and drag length decides whether the shot lands in the exact band or fades short or long.",
        "Around the shot, the project is a set of small single-owner systems: two triggers for scoring, one save owner for progress, table-driven unlock rules, runtime toasts and a rewarded-ad rollback for streaks. The result is a complete Play Store loop rather than a prototype scene.",
      ],
      highlights: [
        "Built the complete Android loop: drag-to-shoot input, scoring, skin unlocks, local saves and rewarded ads.",
        "Solved launch speed from the release point with a pure ballistic helper, so every court shares one control model instead of per-scene force constants.",
        "Split power from aim: drag length sets the speed through a wide exact band, drag angle yaws the shot, and misses stay readable.",
        "Made only descending balls through the rim count, with an upper trigger arming a lower one.",
        "Kept progress in one save owner with a defensive, version-tolerant file format.",
        "Moved unlock rules into per-mode tables, so a new skin milestone is one data row.",
        "Replaced Android-only toasts with a runtime uGUI/TMP canvas that also works on iOS and WebGL.",
        "Turned rewarded ads into a streak rollback that restores the previous on-a-roll value.",
      ],
      tags: ["Unity", "C#", "Android", "Physics", "Google Play"],
      devlog: true,
      build: {
        url: "https://play.google.com/store/apps/details?id=com.AdrLVD.BBallShootout",
        label: "Open on Google Play",
      },
      codeIntro:
        "Four excerpts: the ballistic solve, the drag-band power curve, the two-trigger score, and the per-mode unlock table. Each is a small piece with a single job, which is the shape the rest of the project follows.",
      code: [
        {
          path: "Assets/Scripts/GameLogic/BallisticSolver.cs",
          language: "C#",
          label: "Ballistic solver",
          note: "Given a start, a target and a fixed launch elevation, the helper solves the speed that makes the arc pass through the rim. Returning 0 for unreachable targets lets the shot code reject the attempt instead of launching something broken.",
          snippet: `
public static float SpeedToReach(Vector3 from, Vector3 to, float elevationDegrees)
{
    Vector3 delta = to - from;
    float distance = new Vector2(delta.x, delta.z).magnitude;
    float height = delta.y;

    if (distance < 0.0001f || Physics.gravity.sqrMagnitude < 0.0001f)
        return 0f;

    float angle = elevationDegrees * Mathf.Deg2Rad;
    float cos = Mathf.Cos(angle);
    float denominator = 2f * cos * cos * (distance * Mathf.Tan(angle) - height);

    if (denominator <= 0.0001f)
        return 0f;

    return Mathf.Sqrt(Physics.gravity.magnitude * distance * distance / denominator);
}
`,
        },
        {
          path: "Assets/Scripts/GameLogic/SwipeScriptD.cs",
          language: "C#",
          label: "Green band",
          note: "Drag length is normalised to 0–1 between a minimum and maximum swipe. The middle 55% uses the solved speed exactly; outside the band the multiplier eases to ±12%, so weak and strong shots miss short or long without feeling random.",
          snippet: `
float ComputeSpeedScale(float t)
{
    t = Mathf.Clamp01(t);

    float halfGreen = Mathf.Clamp(greenWidth, 0.01f, 0.99f) * 0.5f;
    float distanceFromCentre = Mathf.Abs(t - 0.5f);

    if (distanceFromCentre <= halfGreen)
        return 1f;

    float u = Mathf.InverseLerp(halfGreen, 0.5f, distanceFromCentre);
    u = Mathf.SmoothStep(0f, 1f, u);

    float sign = t < 0.5f ? -1f : 1f;
    return 1f + sign * Mathf.Max(0f, maxSpeedError) * u;
}
`,
        },
        {
          path: "Assets/Scripts/GameLogic/Score.cs",
          language: "C#",
          label: "Two-gate score",
          note: "The upper trigger arms the lower one only while the ball is falling and not held. A basket increments both counters and clears the arm; anything else marks the sequence invalid, so rim rattles and balls dragged through the hoop do not count.",
          snippet: `
Score above = scoreAbove != null ? scoreAbove.GetComponent<Score>() : null;

if (above != null && above.getScoreActive() && !isInvalid)
{
    score++;
    scoreOnARoll++;

    if (scoreOnARoll > 5 && effectObject != null)
        effectObject.Play();

    above.setScoreActive(false);
}
else
{
    isInvalid = true;
}
`,
        },
        {
          path: "Assets/Scripts/GameLogic/UnlockSkins.cs",
          language: "C#",
          label: "Unlock rules",
          note: "Each mode owns a table of rules: a metric, a threshold and the skin to grant. The update loop reads the score or the on-a-roll counter and calls the same Unlock for every row, so adding a milestone is data rather than control flow.",
          snippet: `
static readonly UnlockRule[] FreeThrowRules =
{
    new UnlockRule(Metric.Score, 10, 1),
    new UnlockRule(Metric.Score, 15, 2),
    new UnlockRule(Metric.Score, 20, 3),
    new UnlockRule(Metric.Score, 30, 4),
    new UnlockRule(Metric.Roll,  5, 5),
    new UnlockRule(Metric.Roll, 10, 6),
};

void Update()
{
    for (int i = 0; i < rules.Length; i++)
    {
        UnlockRule rule = rules[i];
        int value = rule.metric == Metric.Score ? scoreB.score : scoreB.scoreOnARoll;

        if (value >= rule.threshold)
            CarryOver.Unlock(rule.skinIndex);
    }
}
`,
        },
      ],
    },
    "clumsy-spaceships": {
      title: "Clumsy Spaceships",
      eyebrow: "Personal / 02 — Prototype",
      status: "Personal project",
      year: "Prototype",
      image: "assets/img/cover-clumsy-spaceships.svg",
      imageAlt: "Clumsy Spaceships cover art: a small spaceship following a dotted A-star path through asteroids",
      imageFocus: "50% 45%",
      gallery: [],
      lead: "An endless 2D space scroller built as an interview prototype: pointer steering, escalating enemy waves and power-ups, plus an A* navigation experiment kept alongside the playable build.",
      facts: [
        ["Role", "Solo developer"],
        ["Context", "Interview prototype"],
        ["Engine", "Unity"],
        ["Build", "HTML5"],
      ],
      body: [
        "Clumsy Spaceships is an endless side-scrolling shooter: dodge asteroids, fight enemy waves, grab shield and shockwave pickups and keep the score climbing. I built it as an interview prototype and published the Unity WebGL build on itch.io.",
        "The gameplay is deliberately compact. The ship follows the pointer inside camera bounds, one weapon controller covers primary fire, the permanent double shot and the one-use shockwave, and a single Death component branches on tag to handle shield hits, enemy kills and scoring.",
        "Enemies combine direct chase with boids-style separation, so a swarm spreads around obstacles and each other instead of stacking into a line. The repository also keeps an A* Pathfinding Project experiment — a grid graph, throttled repathing and waypoint steering — but the spawned enemy prefab uses the simpler chase-and-separation controller.",
      ],
      highlights: [
        "Implemented pointer-following movement with camera clamping and Rigidbody2D.MovePosition, so mouse and touch share one control path.",
        "Built a single weapon controller for primary fire, the permanent double shot and the one-use shockwave.",
        "Kept one Death component on both player and enemies, branching on tag so shield hits, kills and scoring share a trigger path.",
        "Added boids-style separation steering so enemy swarms spread around obstacles and each other instead of stacking into a line.",
        "Ran obstacles, enemies and both pickups from four inspector-configured spawners on one GameManager object.",
        "Drove score, HUD state, difficulty and the 100-point double-shot unlock from one UIManager loop.",
        "Kept music position across the Menu and HowToPlay scenes through a small static audio holder.",
        "Bundled an A* Pathfinding Project prototype with a 2D grid graph, throttled repathing and waypoint steering.",
      ],
      tags: ["Unity", "C#", "2D", "Gameplay systems", "A* Pathfinding Project", "Rigidbody2D"],
      devlog: true,
      build: {
        url: "https://adrianolvd.itch.io/clumbsy-spaceships",
        label: "Play on itch.io",
      },
      codeIntro:
        "The excerpts cover the systems the playable build actually runs: pointer movement, enemy separation and tag-driven damage. The last note is the A* prototype kept in the repository — a 2D grid graph with throttled repathing and waypoint steering — which the spawned enemy prefab does not use.",
      code: [
        {
          path: "Assets/Scripts/Player/Movement.cs",
          language: "C#",
          label: "Pointer movement",
          note: "Every frame the pointer is projected into world space and blended toward; FixedUpdate clamps the target inside the camera bounds and hands it to Rigidbody2D.MovePosition. The same script also stores the shield, shockwave and double-shot flags that the HUD and weapon read.",
          snippet: `
void Update(){
    UpdateShield();
    Input.simulateMouseWithTouches = true;

    touchPosition = Input.mousePosition;
    touchPosition = Camera.main.ScreenToWorldPoint(touchPosition);
    direction = Vector2.Lerp(transform.position, touchPosition, moveSpeed); // moveSpeed = 0.2
}

private void FixedUpdate(){
    direction.x = Mathf.Clamp(direction.x, screenBounds.x * -1 + objectWidth, screenBounds.x - objectWidth);
    direction.y = Mathf.Clamp(direction.y, screenBounds.y * -1 + objectHeight, screenBounds.y - objectHeight);
    rb.MovePosition(direction);
}
`,
        },
        {
          path: "Assets/Scripts/Enemy/EnemyMove.cs",
          language: "C#",
          label: "Separation steering",
          note: "Each enemy scans a short radius for other enemies and obstacles. Closer neighbours contribute a stronger inverse-distance push; when none are nearby it falls back to chasing the player. The result is a loose swarm rather than a single-file line.",
          snippet: `
var hits = Physics2D.OverlapCircleAll(transform.position, separateRadius);
foreach (var hit in hits){
    if ((hit.GetComponent<EnemyMove>() != null || hit.GetComponent<MoveObstacle>() != null) && hit.transform != transform){
        Vector2 difference = transform.position - hit.transform.position;
        difference = difference.normalized / Mathf.Abs(difference.magnitude); // closer = stronger
        sum += difference;
        count++;
    }
}

if (count > 0){
    sum /= count;
    sum = sum.normalized * separateSpeed;
    transform.position = Vector2.MoveTowards(transform.position, transform.position + (Vector3)sum, separateSpeed * Time.deltaTime);
} else if (target != null){
    transform.position = Vector2.MoveTowards(transform.position, target.position, speed * Time.deltaTime);
}
`,
        },
        {
          path: "Assets/Scripts/Player/Death.cs",
          language: "C#",
          label: "Tag-driven damage",
          note: "The same component is attached to the player and to enemies. The player's branch spends a shield or deactivates the ship; the enemy branch ignores power-ups, awards score for bullets and shockwaves, then explodes.",
          snippet: `
void OnTriggerEnter2D(Collider2D collider2D){
    if (tag.Equals("Player")){
        if (collider2D.tag.Equals("Enemy") || collider2D.tag.Equals("Obstacle") || collider2D.tag.Equals("Bullet")){
            if (GetComponent<Movement>().getShield()){
                Instantiate(explosion, transform.position, transform.rotation);
                GetComponent<Movement>().setShield(false);      // shield absorbs one hit
            } else {
                Instantiate(bigExplosion, transform.position, transform.rotation);
                gameObject.SetActive(false);                    // deactivation = game over
            }
        }
    } else if (!collider2D.tag.Equals("Powerup")) {
        if (collider2D.tag.Equals("ShockWave") || collider2D.tag.Equals("Bullet"))
            gameManager.GetComponent<UIManager>().EnemyKilled(); // +5 score

        Instantiate(bigExplosion, transform.position, transform.rotation);
        Destroy(gameObject);
    }
}
`,
        },
        {
          path: "Assets/Scripts/Enemy/EnemyAI.cs",
          language: "C#",
          label: "A* prototype",
          note: "This alternative controller requests a new path only when the seeker is idle, then pushes the rigidbody toward one waypoint at a time. It remains in the repository as the A* experiment; the spawned Enemy prefab uses EnemyMove.",
          snippet: `
void UpdatePath()
{
    if (seeker.IsDone())
        seeker.StartPath(rb.position, target.position, OnPathComplete);
}

void OnPathComplete(Path p)
{
    if (!p.error) {
        path = p;
        currentWaypoint = 0;
    }
}
`,
        },
      ],
    },
    "tower-of-color": {
      title: "Tower of Color",
      eyebrow: "Personal / 03 — 2023",
      status: "Personal project",
      year: "2023",
      image: "assets/img/cover-tower-of-color.svg",
      imageAlt: "Tower of Color cover art: a stack of glowing isometric blocks",
      imageFocus: "50% 45%",
      gallery: [],
      lead: "A Unity tower-builder built for a HOMA technical test, with pooled tile spawning, a data-driven mission system and rewards designed to stay cheap to add.",
      facts: [
        ["Role", "Solo developer"],
        ["Type", "Technical test"],
        ["Engine", "Unity"],
        ["Year", "2023"],
      ],
      body: [
        "Tower of Color is a small Unity project built for a HOMA Games technical test. The brief was a tower builder, but the interesting part was everything around the core loop: keeping tile spawning cheap, making missions data-driven, and making new rewards almost free to add.",
        "Tiles are pulled from a pooled TileSpawner singleton with configurable minimum and maximum sizes, then returned when destroyed. Barrel materials use GPU instancing, and non-interactive UI images no longer block raycasts — small changes that keep the frame budget for things players can actually see.",
        "The mission layer uses ScriptableObjects for static data and a runtime Mission class for state, with an EventManager broadcasting mission events. Progress is serialized to PlayerPrefs as JSON. If I revisited it, I would replace that with a dedicated, encrypted save system.",
      ],
      highlights: [
        "Built a pooled tile-spawning system with configurable minimum and maximum pool sizes.",
        "Designed a data-driven mission system using ScriptableObjects, events and step-based state.",
        "Removed UI raycast overhead and enabled GPU instancing for barrel materials.",
      ],
      tags: ["Unity", "C#", "ScriptableObjects", "Object pooling", "PlayerPrefs"],
      url: "https://github.com/Adriano-Amato/ToC",
      devlog: true,
    },
    "medqueue": {
      title: "MedQueue",
      eyebrow: "University / 01 — 2020–21",
      status: "University project",
      year: "2020–21",
      image: "assets/img/cover-medqueue.svg",
      imageAlt: "MedQueue cover art: an appointment card and a queue of dots resolving into check marks",
      imageFocus: "50% 45%",
      gallery: [],
      lead: "A software engineering project for a healthcare booking and queue-management system: patients reserve a slot online, staff manage the queue.",
      facts: [
        ["Role", "Team project"],
        ["Context", "Software engineering"],
        ["Stack", "Java"],
        ["Year", "2020–21"],
      ],
      body: [
        "MedQueue was built for the Software Engineering course at the University of Salerno. The goal was to reduce crowding in healthcare offices by letting patients book an available slot online, while giving staff a queue-management application.",
        "It was a team project. The repository holds the project documentation, Java source, JavaDoc, SQL and the desktop application, so the analysis and design material sits next to the implementation.",
      ],
      highlights: [
        "Contributed to a Java booking and queue-management application.",
        "Built the project as part of a university team.",
        "Repository includes design documents, JavaDoc, SQL and the desktop app.",
      ],
      tags: ["Java", "Software engineering", "Object-oriented design", "Documentation"],
      url: "https://github.com/Adriano-Amato/FRAA",
      devlog: false,
    },
  };

  const dialog = $("#projectDialog");

  if (dialog && typeof dialog.showModal === "function") {
    const caseImage = $("[data-case-image]", dialog);
    const caseStatus = $("[data-case-status]", dialog);
    const caseYear = $("[data-case-year]", dialog);
    const caseEyebrow = $("[data-case-eyebrow]", dialog);
    const caseTitle = $("[data-case-title]", dialog);
    const caseLead = $("[data-case-lead]", dialog);
    const caseFacts = $("[data-case-facts]", dialog);
    const caseBody = $("[data-case-body]", dialog);
    const caseHighlights = $("[data-case-highlights]", dialog);
    const caseTags = $("[data-case-tags]", dialog);
    const caseAsk = $("[data-case-ask]", dialog);
    const caseBuild = $("[data-case-build]", dialog);
    const caseBuildLabel = $("[data-case-build-label]", dialog);
    const caseRepo = $("[data-case-repo]", dialog);
    const caseDevlog = $("[data-case-devlog]", dialog);
    const caseCode = $("[data-case-code]", dialog);
    const caseCodeIntro = $("[data-case-code-intro]", dialog);
    const caseCodeList = $("[data-case-code-list]", dialog);
    const caseGallery = $("[data-case-gallery]", dialog);
    const caseGalleryWrap = $("[data-case-gallery-wrap]", dialog);
    const closeButtons = $$("[data-close-dialog]", dialog);
    let lastTrigger = null;
    let pendingHashTarget = null;

    const fillCode = (project) => {
      if (!caseCode || !caseCodeList) return;

      const notes = project.code || [];
      caseCodeList.replaceChildren();

      if (caseCodeIntro) {
        caseCodeIntro.textContent = project.codeIntro || "";
        caseCodeIntro.hidden = !project.codeIntro;
      }

      notes.forEach((note) => {
        const figure = document.createElement("figure");
        figure.className = "code-note";

        const caption = document.createElement("figcaption");
        caption.className = "code-note-head";

        const path = document.createElement("span");
        path.className = "code-path mono";
        path.textContent = note.path;

        const language = document.createElement("span");
        language.className = "code-lang mono";
        language.textContent = note.label || note.language || "Code";

        caption.append(path, language);

        const description = document.createElement("p");
        description.className = "code-note-text";
        description.textContent = note.note;

        const pre = document.createElement("pre");
        pre.tabIndex = 0;
        pre.setAttribute("role", "region");
        pre.setAttribute("aria-label", `Code excerpt: ${note.path}`);

        const code = document.createElement("code");
        code.textContent = (note.snippet || "").trim();
        pre.append(code);

        figure.append(caption, description, pre);
        caseCodeList.append(figure);
      });

      caseCode.hidden = notes.length === 0;
    };

    const setCaseImage = (src, alt, focus) => {
      if (!caseImage) return;
      caseImage.src = src;
      caseImage.alt = alt;
      if (focus) caseImage.style.setProperty("--media-focus", focus);
      else caseImage.style.removeProperty("--media-focus");
    };

    const fillGallery = (project) => {
      if (!caseGallery || !caseGalleryWrap) return;

      const shots = project.gallery || [];
      caseGallery.replaceChildren();
      caseGalleryWrap.hidden = shots.length === 0;

      shots.forEach((shot, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "case-thumb";
        button.setAttribute(
          "aria-label",
          `Show screenshot ${index + 1}${shot.label ? `: ${shot.label}` : ""}`
        );

        const image = document.createElement("img");
        image.src = shot.src;
        image.alt = "";
        image.width = 480;
        image.height = 270;
        image.loading = "lazy";
        button.append(image);

        if (shot.label) {
          const label = document.createElement("span");
          label.className = "case-thumb-label mono";
          label.textContent = shot.label;
          button.append(label);
        }

        button.addEventListener("click", () => {
          setCaseImage(shot.src, shot.alt || project.imageAlt, shot.focus);
          $$(".case-thumb", caseGallery).forEach((thumb) => {
            thumb.removeAttribute("aria-current");
          });
          button.setAttribute("aria-current", "true");
        });

        caseGallery.append(button);
      });
    };

    const fillDialog = (project) => {
      if (caseImage) {
        setCaseImage(project.image, project.imageAlt, project.imageFocus);
      }
      if (caseStatus) caseStatus.textContent = project.status;
      if (caseYear) caseYear.textContent = project.year;
      if (caseEyebrow) caseEyebrow.textContent = project.eyebrow;
      if (caseTitle) caseTitle.textContent = project.title;
      if (caseLead) caseLead.textContent = project.lead;

      if (caseFacts) {
        caseFacts.innerHTML = project.facts
          .map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`)
          .join("");
      }
      if (caseBody) {
        caseBody.innerHTML = project.body.map((paragraph) => `<p>${paragraph}</p>`).join("");
      }
      if (caseHighlights) {
        caseHighlights.innerHTML = project.highlights
          .map((item) => `<li>${item}</li>`)
          .join("");
      }
      if (caseTags) {
        caseTags.innerHTML = project.tags.map((tag) => `<li>${tag}</li>`).join("");
      }
      if (caseAsk) {
        caseAsk.href = `mailto:${contactEmail}?subject=${encodeURIComponent(
          `Question about ${project.title}`
        )}`;
      }
      if (caseRepo) {
        if (project.url) {
          caseRepo.href = project.url;
          caseRepo.hidden = false;
        } else {
          caseRepo.removeAttribute("href");
          caseRepo.hidden = true;
        }
      }
      if (caseBuild) {
        if (project.build && project.build.url) {
          caseBuild.href = project.build.url;
          if (caseBuildLabel) {
            caseBuildLabel.textContent = project.build.label || "Open build";
          }
          caseBuild.hidden = false;
        } else {
          caseBuild.removeAttribute("href");
          caseBuild.hidden = true;
        }
      }
      if (caseDevlog) caseDevlog.hidden = !project.devlog;
      fillCode(project);
      fillGallery(project);
    };

    const closeCase = () => {
      document.body.classList.remove("is-modal-open");
      if (dialog.open) dialog.close();
    };

    const openCase = (id, trigger) => {
      const project = projects[id];
      if (!project) return;

      fillDialog(project);
      lastTrigger = trigger || null;
      sound.geigerStop();
      dialog.showModal();
      document.body.classList.add("is-modal-open");

      const content = $(".case-content", dialog);
      if (content) content.scrollTop = 0;

      const closeButton = $(".case-close", dialog);
      if (closeButton) closeButton.focus({ preventScroll: true });
    };

    $$("[data-open-project]").forEach((button) => {
      button.addEventListener("click", () => {
        openCase(button.dataset.openProject, button);
      });
    });

    closeButtons.forEach((button) => {
      button.addEventListener("click", (event) => {
        const href = button.getAttribute("href");

        if (href && href.startsWith("#") && href.length > 1) {
          const target = document.querySelector(href);
          if (target) {
            event.preventDefault();
            pendingHashTarget = target;
          }
        }

        closeCase();
      });
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeCase();
    });

    dialog.addEventListener("close", () => {
      document.body.classList.remove("is-modal-open");

      const hashTarget = pendingHashTarget;
      pendingHashTarget = null;

      if (hashTarget) {
        if (!hashTarget.hasAttribute("tabindex")) {
          hashTarget.setAttribute("tabindex", "-1");
        }
        hashTarget.focus({ preventScroll: true });
        hashTarget.scrollIntoView({
          behavior: reduceMotion.matches ? "auto" : "smooth",
          block: "start",
        });
        try {
          window.history.pushState(null, "", `#${hashTarget.id}`);
        } catch {
          /* file:// and other opaque origins may disallow history updates. */
        }
        return;
      }

      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && dialog.open) closeCase();
    });
  }

  /* ----------------------------- Copy email ------------------------------ */
  const copyButton = $("[data-copy-email]");

  if (copyButton) {
    const copyLabel = $("[data-copy-label]", copyButton);
    const originalLabel = copyLabel ? copyLabel.textContent : "";
    let resetTimer;

    copyButton.addEventListener("click", async () => {
      const email = copyButton.dataset.copyEmail || "";

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          throw new Error("Clipboard API unavailable");
        }
      } catch {
        const field = document.createElement("textarea");
        field.value = email;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.top = "-1000px";
        document.body.appendChild(field);
        field.select();
        try {
          document.execCommand("copy");
        } catch {
          /* no-op */
        }
        field.remove();
      }

      if (copyLabel) copyLabel.textContent = "Copied!";
      copyButton.classList.add("is-copied");
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        if (copyLabel) copyLabel.textContent = originalLabel;
        copyButton.classList.remove("is-copied");
      }, 2200);
    });
  }
})();
