import { useEffect, useState } from "react";

type BootPhase = "booting" | "done" | "removed";

export function BootOverlay() {
  const [phase, setPhase] = useState<BootPhase>(() =>
    document.documentElement.classList.contains("is-booting")
      ? "booting"
      : "removed",
  );

  useEffect(() => {
    if (!document.documentElement.classList.contains("is-booting")) {
      setPhase("removed");
      return;
    }

    let done = false;
    let bootTimer = 0;
    let removeTimer = 0;
    let slideTimer = 0;

    const endBoot = () => {
      if (done) return;
      done = true;
      window.clearTimeout(bootTimer);

      setPhase("done");
      document.documentElement.classList.remove("is-booting");

      if (
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        document.documentElement.classList.add("is-slide-change");
        slideTimer = window.setTimeout(() => {
          document.documentElement.classList.remove("is-slide-change");
        }, 1100);
      }

      removeTimer = window.setTimeout(() => setPhase("removed"), 820);
    };

    bootTimer = window.setTimeout(endBoot, 2400);
    window.addEventListener("keydown", endBoot, { once: true });
    window.addEventListener("pagehide", endBoot, { once: true });

    const root = document.querySelector<HTMLElement>("[data-boot]");
    root?.addEventListener("pointerdown", endBoot, { once: true });

    return () => {
      window.clearTimeout(bootTimer);
      window.clearTimeout(removeTimer);
      window.clearTimeout(slideTimer);
      document.documentElement.classList.remove("is-slide-change");
      window.removeEventListener("keydown", endBoot);
      window.removeEventListener("pagehide", endBoot);
      root?.removeEventListener("pointerdown", endBoot);
    };
  }, []);

  if (phase === "removed") return null;

  return (
    <div
      className={`boot${phase === "done" ? " is-done" : ""}`}
      data-boot
      aria-hidden="true"
    >
      <div className="boot-monitor">
        <div className="boot-bezel">
          <div className="boot-glass">
            <div className="boot-screen">
              <p className="boot-line">ROBCO INDUSTRIES (TM) TERMLINK PROTOCOL</p>
              <p className="boot-line">VAULT-TEC UNIFIED OPERATING SYSTEM</p>
              <p className="boot-line">COPYRIGHT 2075-2077 ROBCO INDUSTRIES</p>
              <p className="boot-line boot-line--server">-SERVER 1-</p>
              <ul className="boot-log">
                <li>
                  <span>LOADING PIP-BOY 3000</span>
                  <em>OK</em>
                </li>
                <li>
                  <span>MOUNTING VAULT 01 PERSONNEL FILE</span>
                  <em>OK</em>
                </li>
                <li>
                  <span>CALIBRATING GEIGER COUNTER</span>
                  <em>OK</em>
                </li>
                <li>
                  <span>LINKING OPERATOR AA-01</span>
                  <em>OK</em>
                </li>
              </ul>
              <p className="boot-hint">PRESS ANY KEY TO CONTINUE</p>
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
