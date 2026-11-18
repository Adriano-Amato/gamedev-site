import { pad2 } from "../lib/dom";

interface VatsOverlayProps {
  count: number;
  status: string;
  liveMessage: string;
  onExit: () => void;
}

export function VatsOverlay({
  count,
  status,
  liveMessage,
  onExit,
}: VatsOverlayProps) {
  return (
    <div className="vats" data-vats>
      <div className="vats-veil" data-vats-veil aria-hidden="true" onClick={onExit} />
      <div className="vats-frame" aria-hidden="true" />
      <div className="vats-scan" aria-hidden="true" />
      <section
        className="vats-hud"
        data-vats-hud
        aria-label="V.A.T.S. targeting controls"
      >
        <div className="vats-hud-brand">
          <span className="vats-hud-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none" focusable="false">
              <circle
                cx="16"
                cy="16"
                r="11.5"
                stroke="currentColor"
                strokeWidth="1.1"
                strokeDasharray="2 3"
              />
              <circle
                cx="16"
                cy="16"
                r="5.8"
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.55"
              />
              <path
                d="M16 2v5M16 25v5M2 16h5M25 16h5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <circle cx="16" cy="16" r="1.6" fill="currentColor" />
            </svg>
          </span>
          <span className="vats-hud-name">
            <b>V.A.T.S.</b>
            <small>Vault-Tec assisted targeting system</small>
          </span>
        </div>
        <div className="vats-hud-readout mono">
          <span className="vats-hud-count" data-vats-count>
            {pad2(count)} targets
          </span>
          <span className="vats-hud-ap">
            AP{" "}
            <span className="vats-ap-track" aria-hidden="true">
              <i />
            </span>{" "}
            86/86
          </span>
        </div>
        <p className="vats-hud-status mono" data-vats-status aria-hidden="true">
          {status}
        </p>
        <button className="vats-exit mono" type="button" data-vats-exit onClick={onExit}>
          <span>Exit</span>
          <kbd>Esc</kbd>
        </button>
        <p className="sr-only" data-vats-live aria-live="polite">
          {liveMessage}
        </p>
      </section>
    </div>
  );
}
