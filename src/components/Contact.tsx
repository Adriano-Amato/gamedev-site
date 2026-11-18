import { useEffect, useRef, useState } from "react";
import { CONTACT_EMAIL } from "../data/site";

const emailHref = `mailto:${CONTACT_EMAIL}?subject=Let%27s%20talk%20games`;

export function Contact() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copyEmail = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
      } else {
        throw new Error("Clipboard API unavailable");
      }
    } catch {
      const field = document.createElement("textarea");
      field.value = CONTACT_EMAIL;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.top = "-1000px";
      document.body.appendChild(field);
      field.select();
      try {
        document.execCommand("copy");
      } catch {
        /* Clipboard access can be blocked entirely; leave the label unchanged. */
      }
      field.remove();
    }

    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="section contact" id="contact">
      <div className="container">
        <div className="contact-panel reveal">
          <div className="contact-grid-bg" aria-hidden="true" />
          <span className="hud-corners" aria-hidden="true" />
          <div className="contact-inner">
            <p className="contact-kicker mono">
              <span className="status-dot" aria-hidden="true" />
              Co-op request // comms open
            </p>
            <p className="eyebrow">
              04 <span>/</span> Comms
            </p>
            <h2 className="contact-title">
              Let's build something
              <br />
              <span className="accent">that plays well.</span>
            </h2>
            <p className="contact-copy">
              I'm always happy to talk about game development, Unity, XR, or a
              prototype you're trying to get out of your head. Email is the
              fastest way to reach me.
            </p>

            <div className="contact-actions">
              <a className="btn btn--primary btn--lg" href={emailHref}>
                {CONTACT_EMAIL}
                <svg
                  className="icon"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M4 12 12 4M6 4h6v6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
              <button
                className={`btn btn--ghost btn--lg${copied ? " is-copied" : ""}`}
                type="button"
                data-copy-email={CONTACT_EMAIL}
                onClick={copyEmail}
              >
                <span data-copy-label aria-live="polite">
                  {copied ? "Copied!" : "Copy email"}
                </span>
                <svg
                  className="icon"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  focusable="false"
                >
                  <rect
                    x="5"
                    y="5"
                    width="8"
                    height="8"
                    rx="1.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M3 10.5V3.5A1.5 1.5 0 0 1 4.5 2h7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="contact-meta">
              <p className="availability mono">
                <span className="status-dot" aria-hidden="true" /> Ascea, Italy ·
                UTC+1 · open to a conversation
              </p>
              <ul className="socials" aria-label="Social links">
                <li>
                  <a
                    href="https://github.com/Adriano-Amato"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub <span aria-hidden="true">↗</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/in/adrianoloved"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn <span aria-hidden="true">↗</span>
                  </a>
                </li>
              </ul>
            </div>
            <p className="contact-form mono">
              Form 88-A <span>//</span> Vault-Tec co-op requisition · approved
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
