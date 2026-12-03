import { useEffect, useRef } from "react";

/* The site lives inside a RobCo terminal once the boot POST is done. The
   bezel is fixed furniture around the viewport; --frame-* tokens in the
   stylesheet reserve the matching room in the page flow. Everything here is
   decorative, so the whole shell stays out of the accessibility tree. */
export function TerminalFrame() {
  const gaugeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const gauge = gaugeRef.current;
    if (!gauge) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value =
        max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      gauge.style.transform = `scaleY(${value})`;
    };

    /* Coalesce scroll and layout notifications into one paint. */
    const requestUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("load", requestUpdate);

    let observer: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(requestUpdate);
      observer.observe(document.body);
    }

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      window.removeEventListener("load", requestUpdate);
      observer?.disconnect();
    };
  }, []);

  return (
    <div className="robco-frame" data-terminal-frame aria-hidden="true">
      <span className="robco-frame__rail robco-frame__rail--top">
        <span className="robco-frame__etch">
          RobCo Industries (TM) // Termlink Protocol
        </span>
        <span className="robco-frame__top-meta">
          <i className="robco-frame__pip" />
          Vault-Tec unified OS · model 4000
        </span>
      </span>

      <span className="robco-frame__rail robco-frame__rail--left" />
      <span className="robco-frame__rail robco-frame__rail--right">
        <span className="robco-frame__gauge">
          <span ref={gaugeRef} className="robco-frame__gauge-fill" />
        </span>
      </span>

      <span className="robco-frame__glass" />

      <span className="robco-frame__chin">
        <span className="robco-frame__maker">
          <span className="robco-frame__logo">RobCo</span>
          <span className="robco-frame__model">
            Industries · Termlink 4000
          </span>
        </span>

        <span className="robco-frame__vent" />

        <span className="robco-frame__controls">
          <span className="robco-frame__readout">CH 01 · 2077</span>
          <span className="robco-frame__leds">
            <i className="robco-frame__led is-power" />
            <i className="robco-frame__led is-link" />
            <i className="robco-frame__led" />
          </span>
          <span className="robco-frame__power" />
        </span>
      </span>

      <span className="robco-frame__screw robco-frame__screw--tl" />
      <span className="robco-frame__screw robco-frame__screw--tr" />
      <span className="robco-frame__screw robco-frame__screw--bl" />
      <span className="robco-frame__screw robco-frame__screw--br" />
    </div>
  );
}
