import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { easterEggs, type EasterEgg } from "../data/easterEggs";
import { pad2, prefersReducedMotion } from "../lib/dom";
import { useDecryptedText, useDiscoveredEggs } from "../lib/hooks";
import { ThumbIcon } from "./EggIcons";

interface EasterEggTerminalProps {
  open: boolean;
  onClose: () => void;
  onPlay: (id: string) => void;
}

export function EasterEggTerminal({
  open,
  onClose,
  onPlay,
}: EasterEggTerminalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const discovered = useDiscoveredEggs();
  const [preview, setPreview] = useState<EasterEgg | null>(null);
  const decrypted = useDecryptedText(preview?.quote ?? "", 20);

  const quotes = easterEggs.filter((egg) => egg.kind === "quote");
  const reactions = easterEggs.filter((egg) => egg.kind === "reaction");
  const foundCount = easterEggs.filter((egg) => discovered.has(egg.id)).length;
  const allFound = foundCount === easterEggs.length;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      document.body.classList.remove("is-modal-open");
      lastFocusRef.current?.focus({ preventScroll: true });
      onCloseRef.current();
    };

    dialog.addEventListener("close", handleClose);

    return () => {
      dialog.removeEventListener("close", handleClose);
      document.body.classList.remove("is-modal-open");
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }

    if (dialog.open) return;

    lastFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    try {
      dialog.showModal();
    } catch {
      /* A browser without showModal support keeps the archive readable. */
      dialog.setAttribute("open", "");
    }

    document.body.classList.add("is-modal-open");
    setPreview(null);
    bodyRef.current?.scrollTo({ top: 0 });
    closeRef.current?.focus({ preventScroll: true });
  }, [open]);

  const handlePlay = (egg: EasterEgg) => {
    setPreview(egg);
    onPlay(egg.id);
    bodyRef.current?.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) dialogRef.current?.close();
  };

  return (
    <dialog
      className="egg-dialog"
      ref={dialogRef}
      aria-labelledby="eggTitle"
      onClick={handleBackdropClick}
    >
      <div className="egg-shell">
        <span className="hud-corners" aria-hidden="true" />
        <button
          ref={closeRef}
          className="case-close"
          type="button"
          aria-label="Close morale archive"
          onClick={() => dialogRef.current?.close()}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path
              d="m5 5 10 10M15 5 5 15"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <header className="egg-head">
          <p className="egg-kicker mono">
            RobCo Industries (TM) Termlink Protocol
          </p>
          <h2 className="egg-title" id="eggTitle">
            Vault-Tec morale archive
          </h2>
          <p className="egg-sub mono">
            Hidden personnel subroutine · clearance: resident
          </p>
        </header>

        <div className="egg-body" ref={bodyRef}>
          <div className="egg-readout mono">
            <span>Morale programs</span>
            <span>
              <b>{pad2(foundCount)}</b> / {pad2(easterEggs.length)} recovered
            </span>
          </div>

          <div
            className={`egg-playback${
              preview ? ` egg-playback--${preview.tone ?? "liked"}` : " is-idle"
            }`}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {preview ? (
              <>
                <p className="egg-playback-label mono">
                  &gt; PLAYBACK // {preview.code}
                </p>
                <p className="sr-only">
                  {preview.quote} — {preview.speaker}, {preview.source}.
                </p>
                <p className="egg-playback-quote" aria-hidden="true">
                  {decrypted}
                  {decrypted !== preview.quote ? (
                    <span className="egg-toast-caret" aria-hidden="true" />
                  ) : null}
                </p>
                <p className="egg-playback-meta mono">
                  {preview.speaker} · {preview.source}
                </p>
                {preview.note ? (
                  <p className="egg-playback-note">{preview.note}</p>
                ) : null}
              </>
            ) : (
              <p className="egg-playback-idle mono">
                &gt; SELECT A MORALE PROGRAM TO BEGIN PLAYBACK
                <span className="egg-toast-caret" aria-hidden="true" />
              </p>
            )}
          </div>

          <section className="egg-section" aria-labelledby="eggTapesTitle">
            <div className="egg-section-head">
              <h3 className="egg-section-title mono" id="eggTapesTitle">
                Holotape archive
              </h3>
              <span className="egg-section-meta mono">
                {pad2(quotes.length)} programs
              </span>
            </div>

            <ul className="egg-list">
              {quotes.map((egg) => {
                const found = discovered.has(egg.id);
                return (
                  <li key={egg.id}>
                    <button
                      className="egg-entry"
                      type="button"
                      data-found={found ? "true" : "false"}
                      onClick={() => handlePlay(egg)}
                    >
                      <span className="egg-entry-code mono">{egg.code}</span>
                      <span className="egg-entry-body">
                        <span className="egg-entry-quote">
                          {found
                            ? egg.quote
                            : "Signal encrypted. Play to decrypt."}
                        </span>
                        <span className="egg-entry-hint mono">
                          {found
                            ? `${egg.speaker} · ${egg.source}`
                            : egg.hint}
                        </span>
                      </span>
                      <span className="egg-entry-play mono" aria-hidden="true">
                        {found ? "Replay" : "Play"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="egg-section" aria-labelledby="eggSurveyTitle">
            <div className="egg-section-head">
              <h3 className="egg-section-title mono" id="eggSurveyTitle">
                Resident satisfaction survey
              </h3>
              <span className="egg-section-meta mono">
                {pad2(reactions.length)} responses
              </span>
            </div>

            <p className="egg-survey-copy">
              How is your stay in Vault 01 so far?
            </p>

            <div className="egg-survey-actions">
              {reactions.map((egg) => {
                const found = discovered.has(egg.id);
                const disliked = egg.tone === "disliked";

                return (
                  <button
                    key={egg.id}
                    className={`egg-survey-button egg-survey-button--${
                      egg.tone ?? "liked"
                    }`}
                    type="button"
                    data-found={found ? "true" : "false"}
                    onClick={() => handlePlay(egg)}
                  >
                    <span className="egg-survey-icon" aria-hidden="true">
                      <ThumbIcon down={disliked} />
                    </span>
                    <span className="egg-survey-label">{egg.quote}</span>
                    <span className="egg-survey-state mono">
                      {found ? "recovered" : "respond"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <p className={`egg-note mono${allFound ? " is-complete" : ""}`}>
            {allFound
              ? "> ALL MORALE PROGRAMS RECOVERED. VAULT-TEC THANKS YOU FOR YOUR SERVICE."
              : "> SOME PROGRAMS ARE STILL ENCRYPTED. THE WASTELAND REWARDS THE CURIOUS."}
          </p>
        </div>

        <footer className="egg-foot mono">
          <span>aa-morale.sys // build 2026.11</span>
          <span>Esc to close</span>
        </footer>
      </div>
    </dialog>
  );
}
