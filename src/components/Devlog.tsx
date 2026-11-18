import { useEffect, useRef } from "react";
import { devlogEntries } from "../data/devlog";
import { prefersReducedMotion } from "../lib/dom";

export interface DevlogOpenRequest {
  id: string;
  token: number;
}

interface DevlogProps {
  openRequest: DevlogOpenRequest | null;
}

export function Devlog({ openRequest }: DevlogProps) {
  const firstLogRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (firstLogRef.current) firstLogRef.current.open = true;
  }, []);

  useEffect(() => {
    if (!openRequest) return;

    const target = document.getElementById(openRequest.id);
    if (!(target instanceof HTMLDetailsElement)) return;

    target.open = true;

    window.requestAnimationFrame(() => {
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });

      const summary = target.querySelector<HTMLElement>("summary");
      summary?.focus({ preventScroll: true });

      try {
        window.history.pushState(null, "", `#${openRequest.id}`);
      } catch {
        /* file:// and other opaque origins may disallow history updates. */
      }
    });
  }, [openRequest]);

  return (
    <section className="section devlog" id="devlog">
      <div className="container">
        <header className="section-head reveal">
          <div>
            <p className="eyebrow">
              03 <span>/</span> Terminal log
            </p>
            <h2 className="section-title">
              Notes from
              <br />
              <span className="muted">the terminal.</span>
            </h2>
          </div>
          <p className="section-aside mono">
            07 entries
            <br />
            RobCo termlink
          </p>
        </header>

        <div className="log-terminal reveal">
          <div className="log-terminal-bar mono" aria-hidden="true">
            <span className="terminal-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="terminal-path">ROBCO://TERMLINK/DEVLOG</span>
            <span className="terminal-count">07 entries</span>
          </div>
          <div className="log-list">
            {devlogEntries.map((entry, index) => (
              <details
                className="log"
                id={entry.id}
                name="devlog"
                ref={index === 0 ? firstLogRef : undefined}
                key={entry.id}
              >
                <summary>
                  <span className="log-date mono">{entry.label}</span>
                  <span className="log-title">{entry.title}</span>
                  <span className="log-tag mono">{entry.tag}</span>
                  <span className="log-time mono">{entry.source}</span>
                  <span className="log-icon" aria-hidden="true" />
                </summary>
                <div className="log-body">
                  {entry.paragraphs.map((segments, paragraphIndex) => (
                    <p key={paragraphIndex}>
                      {segments.map((segment, segmentIndex) =>
                        typeof segment === "string" ? (
                          segment
                        ) : (
                          <code key={segmentIndex}>{segment.code}</code>
                        ),
                      )}
                    </p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
