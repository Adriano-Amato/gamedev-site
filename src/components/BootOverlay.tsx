import { useEffect, useMemo, useRef, useState } from "react";
import { sound } from "../lib/audio";
import { prefersReducedMotion } from "../lib/dom";
import { getPreferences } from "../lib/preferences";

type BootPhase = "booting" | "done" | "removed";
type HackPhase = "standby" | "scanning" | "accessed";

const BOOT_CUE = "assets/audio/Fallout - Terminal Hack Success Sound.mp3";
const FUSE_COUNT = 4;
const PASSWORDS = [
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
] as const;
const GLYPHS = "0123456789!@#$%^&*()-_=+[]{}<>/|;:.,?";

interface HackToken {
  text: string;
  word?: string;
}

interface HackBlock {
  address: string;
  tokens: HackToken[];
}

const randomGlyphs = (length: number) =>
  Array.from(
    { length },
    () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
  ).join("");

/* Build a full-screen Termlink dump with password words hidden in the
   gibberish. Only the words contain letters, so a guessable candidate is
   never hidden inside a random run of characters. */
const buildBlocks = (): HackBlock[] => {
  const slots = Array.from({ length: 30 }, (_, index) => index);
  for (let i = slots.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }

  const wordSlots = new Map<number, string>();
  PASSWORDS.forEach((word, index) => wordSlots.set(slots[index], word));

  const blocks: HackBlock[] = [];
  let address = 0x8c00 + Math.floor(Math.random() * 0x300);

  for (let i = 0; i < 42; i += 1) {
    const word = wordSlots.get(i);
    const tokens: HackToken[] = [];

    if (word) {
      const offset = Math.floor(Math.random() * (12 - word.length + 1));
      if (offset > 0) tokens.push({ text: randomGlyphs(offset) });
      tokens.push({ text: word, word });
      const tail = 12 - offset - word.length;
      if (tail > 0) tokens.push({ text: randomGlyphs(tail) });
    } else {
      tokens.push({ text: randomGlyphs(12) });
    }

    blocks.push({
      address: `0x${address.toString(16).toUpperCase()}`,
      tokens,
    });
    address += 0x0c;
  }

  return blocks;
};

const takeRandom = (items: string[]): string => {
  const index = Math.floor(Math.random() * items.length);
  return items.splice(index, 1)[0];
};

export function BootOverlay() {
  const [bootPhase, setBootPhase] = useState<BootPhase>(() =>
    document.documentElement.classList.contains("is-booting")
      ? "booting"
      : "removed",
  );
  const [hackPhase, setHackPhase] = useState<HackPhase>("standby");
  const [activeWord, setActiveWord] = useState<string | null>(null);
  const [deniedWords, setDeniedWords] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(FUSE_COUNT);
  const [status, setStatus] = useState("STANDBY");
  const [hint, setHint] = useState("> PRESS ANY KEY TO CONNECT");
  const [cracked, setCracked] = useState(false);

  const blocks = useMemo(buildBlocks, []);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!document.documentElement.classList.contains("is-booting")) {
      setBootPhase("removed");
      return;
    }

    let bootDone = false;
    let hackStarted = false;
    let soundCueStarted = false;
    let standbyTimer = 0;
    const timers: number[] = [];
    const endTimers: number[] = [];

    const later = (fn: () => void, delay: number) => {
      timers.push(window.setTimeout(fn, delay));
    };

    const overlay = overlayRef.current;
    const cue = new Audio(BOOT_CUE);
    cue.preload = "auto";
    cue.volume = 0.5 * (getPreferences().uiVolume / 100);

    const resetCue = () => {
      try {
        cue.currentTime = 0;
      } catch {
        /* The clip may not be seekable yet. */
      }
    };

    const stopCue = () => {
      cue.pause();
      resetCue();
      cue.muted = true;
    };

    const unsubscribe = sound.onChange((on) => {
      if (!on) stopCue();
    });

    const endBoot = () => {
      if (bootDone) return;
      bootDone = true;
      timers.forEach((timer) => window.clearTimeout(timer));
      setBootPhase("done");
      document.documentElement.classList.remove("is-booting");

      if (!prefersReducedMotion()) {
        document.documentElement.classList.add("is-slide-change");
        endTimers.push(
          window.setTimeout(
            () => document.documentElement.classList.remove("is-slide-change"),
            1100,
          ),
        );
      }

      endTimers.push(
        window.setTimeout(() => {
          stopCue();
          unsubscribe();
          setBootPhase("removed");
        }, 820),
      );
    };

    const unlockCue = () => {
      cue.muted = true;
      const playback = cue.play();
      playback
        .then(() => {
          if (soundCueStarted) return;
          cue.pause();
          resetCue();
        })
        .catch(() => {})
        .finally(() => {
          if (!soundCueStarted) cue.muted = false;
        });
    };

    const startFromGesture = () => startHack(true);

    function startHack(withSound: boolean) {
      if (hackStarted) return;
      hackStarted = true;
      window.clearTimeout(standbyTimer);
      window.removeEventListener("keydown", startFromGesture);
      overlay?.removeEventListener("pointerdown", startFromGesture);

      if (withSound) unlockCue();

      setHackPhase("scanning");
      setStatus("SCANNING MEMORY...");
      setHint("> PRESS ANY KEY TO SKIP");

      const wrongWords: string[] = PASSWORDS.filter(
        (word) => word !== "RENDER",
      );
      const firstWrong = takeRandom(wrongWords);
      const secondWrong = takeRandom(wrongWords);

      later(() => setActiveWord(firstWrong), 850);
      later(() => {
        setActiveWord(null);
        setDeniedWords((words) => [...words, firstWrong]);
        setAttempts((left) => Math.max(left - 1, 0));
        setStatus(`${firstWrong} · ENTRY DENIED · LIKENESS 02`);
      }, 1180);

      later(() => setActiveWord(secondWrong), 1520);
      later(() => {
        setActiveWord(null);
        setDeniedWords((words) => [...words, secondWrong]);
        setAttempts((left) => Math.max(left - 1, 0));
        setStatus(`${secondWrong} · ENTRY DENIED · LIKENESS 01`);
      }, 1850);

      later(() => {
        setActiveWord("RENDER");
        setStatus("RENDER · EXACT MATCH");
        setHint("> DECRYPTING...");

        soundCueStarted = true;
        /* An auto-started boot is silent by design: without the opening
           gesture the cue is never played or even attempted. */
        if (withSound && sound.isEnabled()) {
          cue.muted = false;
          resetCue();
          void cue.play().catch(() => {});
        }
      }, 2200);

      later(() => {
        setCracked(true);
        setHackPhase("accessed");
        setStatus("PASSWORD ACCEPTED.");
        setHint("> PRESS ANY KEY TO CONTINUE");
      }, 2600);

      later(endBoot, 3800);
      window.addEventListener("keydown", endBoot, { once: true });
      window.addEventListener("pagehide", endBoot, { once: true });
      overlay?.addEventListener("pointerdown", endBoot, { once: true });
    }

    window.addEventListener("keydown", startFromGesture, { once: true });
    overlay?.addEventListener("pointerdown", startFromGesture, { once: true });
    standbyTimer = window.setTimeout(() => startHack(false), 2200);

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      endTimers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(standbyTimer);
      window.removeEventListener("keydown", startFromGesture);
      overlay?.removeEventListener("pointerdown", startFromGesture);
      window.removeEventListener("keydown", endBoot);
      window.removeEventListener("pagehide", endBoot);
      overlay?.removeEventListener("pointerdown", endBoot);
      stopCue();
      unsubscribe();
      document.documentElement.classList.remove("is-slide-change");
    };
  }, [blocks]);

  if (bootPhase === "removed") return null;

  const bodyClass = `hack-body${
    hackPhase === "standby" ? " is-standby" : ""
  }${hackPhase === "accessed" ? " is-accessed" : ""}`;

  return (
    <div
      ref={overlayRef}
      className={`boot${bootPhase === "done" ? " is-done" : ""}`}
      data-boot
      aria-hidden="true"
    >
      <div className="boot-monitor">
        <div className="boot-bezel">
          <div className={`boot-glass${cracked ? " is-cracked" : ""}`}>
            <div className="boot-screen">
              <div className="hack-head">
                <p className="boot-line">
                  ROBCO INDUSTRIES (TM) TERMLINK PROTOCOL
                </p>
                <p className="boot-line boot-line--server">
                  ENTER PASSWORD NOW
                </p>
              </div>

              <p className="hack-attempts">
                <span>{attempts} ATTEMPT(S) LEFT</span>
                <span className="hack-fuses" aria-hidden="true">
                  {Array.from({ length: FUSE_COUNT }, (_, index) => (
                    <i
                      key={index}
                      className={index >= attempts ? "is-spent" : undefined}
                    />
                  ))}
                </span>
              </p>

              <div className={bodyClass}>
                <div className="hack-dump" aria-hidden="true">
                  {blocks.map((block) => (
                    <span className="hack-block" key={block.address}>
                      <em>{block.address}</em>
                      <span className="hack-chars">
                        {block.tokens.map((token, index) =>
                          token.word ? (
                            <span
                              key={`${token.word}-${index}`}
                              className={`hack-word${
                                token.word === activeWord ? " is-active" : ""
                              }${
                                deniedWords.includes(token.word)
                                  ? " is-denied"
                                  : ""
                              }`}
                              data-word={token.word}
                            >
                              {token.text}
                            </span>
                          ) : (
                            <span key={index}>{token.text}</span>
                          ),
                        )}
                      </span>
                    </span>
                  ))}
                </div>

                <div className="hack-standby" aria-hidden="true">
                  <p className="hack-standby-title">TERMLINK READY</p>
                  <p className="hack-standby-line">
                    &gt; AWAITING INPUT
                    <span className="hack-standby-caret">_</span>
                  </p>
                </div>

                <div className="hack-access" aria-hidden="true">
                  <p className="hack-access-title">WELCOME, OPERATOR</p>
                  <p className="hack-access-line">
                    &gt; ACCESSING PERSONNEL FILE
                    <span className="hack-access-caret">_</span>
                  </p>
                </div>
              </div>

              <div className="hack-foot">
                <p
                  className={`hack-status${
                    hackPhase === "accessed" ? " is-granted" : ""
                  }`}
                  aria-hidden="true"
                >
                  &gt; <span>{status}</span>
                </p>
                <p className="hack-hint">{hint}</p>
              </div>
            </div>

            <span className="boot-glare" aria-hidden="true" />
            <span className="boot-scan" aria-hidden="true" />
          </div>
          <span className="boot-model mono" aria-hidden="true">
            RobCo Ind. · Termlink 4000
          </span>
          <span className="boot-led" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
