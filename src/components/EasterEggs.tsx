import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { EasterEgg } from "../data/easterEggs";
import { sound } from "../lib/audio";
import { isTypingTarget, prefersReducedMotion } from "../lib/dom";
import {
  easterEggById,
  markEggDiscovered,
  subscribeEggEvents,
} from "../lib/easterEggs";
import { EasterEggTerminal } from "./EasterEggTerminal";
import { ThumbIcon } from "./EggIcons";

interface ToastItem {
  key: number;
  egg: EasterEgg;
}

/* Keep in sync with the eggToastOut animation in styles.css. */
const TOAST_EXIT_MS = 380;

const KONAMI_CODE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
] as const;

/* Typed phrases are checked against the tail of a short key buffer. Keep
   them free of the site's single-key shortcuts (M for mute, V for V.A.T.S.). */
const TYPED_EGGS = [
  { sequence: "okiedokie", id: "okie-dokie" },
  { sequence: "lottery", id: "lottery" },
] as const;

export function EasterEggs() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const toastKeyRef = useRef(0);
  const lastPlayedRef = useRef(new Map<string, number>());
  const terminalOpenRef = useRef(terminalOpen);
  terminalOpenRef.current = terminalOpen;

  const dismissToast = useCallback((key: number) => {
    setToasts((current) => current.filter((toast) => toast.key !== key));
  }, []);

  const play = useCallback((id: string) => {
    const egg = easterEggById.get(id);
    if (!egg) return;

    const now = performance.now();
    const last = lastPlayedRef.current.get(id) ?? 0;
    if (now - last < 900) return;
    lastPlayedRef.current.set(id, now);

    markEggDiscovered(id);
    sound.morale(egg.tone ?? "liked");

    /* The archive shows its own playback panel, so a toast behind the
       native dialog would only be hidden. */
    if (terminalOpenRef.current) return;

    toastKeyRef.current += 1;
    const key = toastKeyRef.current;

    setToasts((current) => [
      ...current.filter((toast) => toast.egg.id !== id).slice(-1),
      { key, egg },
    ]);
  }, []);

  /* Warm the holotape artwork after mount so the first recovered program
     does not appear as a label floating on nothing. */
  useEffect(() => {
    const tape = new Image();
    tape.src = "assets/img/holotape.webp";
  }, []);

  useEffect(
    () =>
      subscribeEggEvents((event) => {
        if (event.type === "open") {
          setToasts([]);
          setTerminalOpen(true);
          return;
        }

        play(event.id);
      }),
    [play],
  );

  useEffect(() => {
    let konamiIndex = 0;
    let typedBuffer = "";

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        isTypingTarget(event.target) ||
        document.documentElement.classList.contains("is-booting") ||
        document.body.classList.contains("is-modal-open") ||
        document.body.classList.contains("is-locked") ||
        document.body.classList.contains("is-vats")
      ) {
        return;
      }

      const key = event.key;
      const normalized = key.length === 1 ? key.toLowerCase() : key;

      if (normalized === KONAMI_CODE[konamiIndex]) {
        konamiIndex += 1;
        if (konamiIndex === KONAMI_CODE.length) {
          konamiIndex = 0;
          play("mojave");
        }
      } else {
        konamiIndex = normalized === KONAMI_CODE[0] ? 1 : 0;
      }

      if (key.length === 1 && /^[a-z]$/i.test(key)) {
        typedBuffer = `${typedBuffer}${key.toLowerCase()}`.slice(-24);
        const trigger = TYPED_EGGS.find(({ sequence }) =>
          typedBuffer.endsWith(sequence),
        );

        if (trigger) {
          typedBuffer = "";
          play(trigger.id);
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [play]);

  return (
    <>
      <div className="egg-toasts" aria-live="polite" aria-relevant="additions">
        {toasts.map((toast) => (
          <EggToast
            key={toast.key}
            toastKey={toast.key}
            egg={toast.egg}
            onDismiss={dismissToast}
          />
        ))}
      </div>

      <EasterEggTerminal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        onPlay={play}
      />
    </>
  );
}

interface EggToastProps {
  toastKey: number;
  egg: EasterEgg;
  onDismiss: (key: number) => void;
}

function EggToast({ toastKey, egg, onDismiss }: EggToastProps) {
  const duration = egg.kind === "reaction" ? 4800 : 7600;
  const [hovered, setHovered] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const paused = hovered;

  useEffect(() => {
    if (paused || leaving) return;

    const timer = window.setTimeout(() => setLeaving(true), duration);
    return () => window.clearTimeout(timer);
  }, [duration, leaving, paused]);

  /* Let the tape drop out of frame before the toast unmounts. */
  useEffect(() => {
    if (!leaving) return;

    const timer = window.setTimeout(
      () => onDismiss(toastKey),
      prefersReducedMotion() ? 0 : TOAST_EXIT_MS,
    );
    return () => window.clearTimeout(timer);
  }, [leaving, onDismiss, toastKey]);

  return (
    <article
      className={`egg-toast egg-toast--${egg.kind}${
        egg.tone ? ` egg-toast--${egg.tone}` : ""
      }${leaving ? " is-leaving" : ""}`}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="egg-toast-labels">
        <div className="egg-toast-tape egg-toast-tape--title">
          <div className="egg-toast-head">
            <span className="egg-toast-label mono">
              {egg.kind === "reaction"
                ? "Morale register"
                : "Holotape recovered"}
            </span>
            <button
              className="egg-toast-close"
              type="button"
              aria-label={`Dismiss ${egg.code.toLowerCase()} message`}
              onClick={() => setLeaving(true)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path
                  d="m4 4 8 8M12 4l-8 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <p className="egg-toast-title mono" aria-hidden="true">
            {egg.code}
          </p>
        </div>

        <div className="egg-toast-tape egg-toast-tape--body">
          <p className="sr-only">
            {egg.code} — {egg.quote} — {egg.speaker}, {egg.source}.
          </p>

          <p className="egg-toast-quote" aria-hidden="true">
            {egg.kind === "reaction" ? (
              <span className="egg-toast-reaction">
                <ThumbIcon down={egg.tone === "disliked"} />
                <span>{egg.quote}</span>
              </span>
            ) : (
              <>
                <span className="egg-toast-mark" aria-hidden="true">
                  “
                </span>
                {egg.quote}
                <span className="egg-toast-mark" aria-hidden="true">
                  ”
                </span>
              </>
            )}
          </p>

          <p className="egg-toast-foot mono" aria-hidden="true">
            <span>{egg.speaker}</span>
            <span>{egg.source}</span>
          </p>

          {egg.note ? <p className="egg-toast-note">{egg.note}</p> : null}
        </div>
      </div>
    </article>
  );
}
