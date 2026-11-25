import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
} from "react";
import type { EasterEgg } from "../data/easterEggs";
import { sound } from "../lib/audio";
import { isTypingTarget } from "../lib/dom";
import {
  easterEggById,
  markEggDiscovered,
  subscribeEggEvents,
} from "../lib/easterEggs";
import { useDecryptedText } from "../lib/hooks";
import { EasterEggTerminal } from "./EasterEggTerminal";
import { ThumbIcon } from "./EggIcons";

interface ToastItem {
  key: number;
  egg: EasterEgg;
}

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
      ...current.filter((toast) => toast.egg.id !== id).slice(-2),
      { key, egg },
    ]);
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
  const decrypted = useDecryptedText(egg.quote, 24);
  const duration = egg.kind === "reaction" ? 4800 : 7600;
  const typing = decrypted !== egg.quote;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;

  useEffect(() => {
    if (paused) return;

    const timer = window.setTimeout(() => onDismiss(toastKey), duration);
    return () => window.clearTimeout(timer);
  }, [duration, onDismiss, paused, toastKey]);

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (
      !event.currentTarget.contains(event.relatedTarget as Node | null)
    ) {
      setFocused(false);
    }
  };

  return (
    <article
      className={`egg-toast egg-toast--${egg.kind}${
        egg.tone ? ` egg-toast--${egg.tone}` : ""
      }`}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={handleBlur}
    >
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
          onClick={() => onDismiss(toastKey)}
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

      <p className="sr-only">
        {egg.quote} — {egg.speaker}, {egg.source}.
      </p>

      <p className="egg-toast-quote" aria-hidden="true">
        {egg.kind === "reaction" ? (
          <span className="egg-toast-reaction">
            <ThumbIcon down={egg.tone === "disliked"} />
            <span>{decrypted}</span>
          </span>
        ) : (
          <>
            <span className="egg-toast-mark" aria-hidden="true">
              “
            </span>
            {decrypted}
            {typing ? (
              <span className="egg-toast-caret" aria-hidden="true" />
            ) : (
              <span className="egg-toast-mark" aria-hidden="true">
                ”
              </span>
            )}
          </>
        )}
        {egg.kind === "reaction" && typing ? (
          <span className="egg-toast-caret" aria-hidden="true" />
        ) : null}
      </p>

      <p className="egg-toast-foot mono">
        <span>{egg.speaker}</span>
        <span>{egg.source}</span>
      </p>

      {egg.note ? <p className="egg-toast-note">{egg.note}</p> : null}
    </article>
  );
}
