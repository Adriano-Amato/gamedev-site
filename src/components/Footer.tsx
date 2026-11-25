import { openEasterEggTerminal } from "../lib/easterEggs";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <svg
            className="brand-mark brand-mark--sm"
            viewBox="0 0 32 32"
            aria-hidden="true"
            focusable="false"
          >
            <circle cx="16" cy="16" r="15" fill="currentColor" />
            <circle cx="16" cy="16" r="11.4" fill="#040a05" />
            <circle
              cx="16"
              cy="16"
              r="8.2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              opacity="0.85"
            />
            <g
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            >
              <path d="M16 8.2v3.4M16 20.4v3.4M8.2 16h3.4M20.4 16h3.4" />
            </g>
            <circle cx="16" cy="16" r="3.1" fill="currentColor" />
            <circle cx="16" cy="16" r="1.1" fill="#040a05" />
            <g fill="#040a05">
              <circle cx="16" cy="2.8" r="1" />
              <circle cx="25.3" cy="6.7" r="1" />
              <circle cx="29.2" cy="16" r="1" />
              <circle cx="25.3" cy="25.3" r="1" />
              <circle cx="16" cy="29.2" r="1" />
              <circle cx="6.7" cy="25.3" r="1" />
              <circle cx="2.8" cy="16" r="1" />
              <circle cx="6.7" cy="6.7" r="1" />
            </g>
          </svg>
          <span>
            © <span data-year>{new Date().getFullYear()}</span> Adriano Amato
          </span>
        </div>
        <p className="footer-note mono">
          RobCo termlink // React // TypeScript // Vite — component build
        </p>
        <a className="footer-top mono" href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
      <div className="container footer-legal-row">
        <p className="footer-legal mono">
          <button
            className="footer-egg"
            type="button"
            aria-label="Open the Vault-Tec morale archive"
            aria-haspopup="dialog"
            title="Vault-Tec morale archive"
            onClick={openEasterEggTerminal}
          >
            <span aria-hidden="true">☢</span>
          </button>{" "}
          Unofficial fan tribute to Fallout. Not affiliated with Bethesda
          Softworks.
        </p>
      </div>
    </footer>
  );
}
