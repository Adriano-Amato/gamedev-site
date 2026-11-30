import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { prefersReducedMotion } from "../lib/dom";
import { subscribePreferences } from "../lib/preferences";

/* Horizontal adaptation of React Bits' Slosh Gauge
   (reactbits.dev/micro/slosh-gauge). The spring, tilt and splash model is the
   same; the tank is rotated into the RAD bar so the liquid surface sits at the
   right edge instead of the top. */

const BASE_LEVEL = 14;
const HIGH_LEVEL = 95;
const OSCILLATION = 5;
const SURFACE_GAIN = 0.06;
const SURFACE_MAX = 1.8;
const REST_POS = 0.05;
const REST_VEL = 0.5;
const STEP = 1 / 120;
const DT_MAX = 0.05;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

interface Sim {
  x: number;
  v: number;
  L: number;
  raf: number;
  last: number;
  proximity: number;
  targetProximity: number;
  phase: number;
  shown: number;
}

export interface RadGaugeHandle {
  setProximity: (intensity: number) => void;
}

export const RadGauge = forwardRef<RadGaugeHandle>(function RadGauge(_, ref) {
  const trackRef = useRef<HTMLSpanElement>(null);
  const liquidRef = useRef<HTMLSpanElement>(null);
  const surfaceRef = useRef<HTMLSpanElement>(null);
  const readoutRef = useRef<HTMLElement>(null);
  const sizeRef = useRef({ width: 100, height: 5 });
  const reducedRef = useRef(false);
  const sim = useRef<Sim>({
    x: BASE_LEVEL,
    v: 0,
    L: BASE_LEVEL,
    raf: 0,
    last: 0,
    proximity: 0,
    targetProximity: 0,
    phase: 0,
    shown: BASE_LEVEL,
  });

  const paint = () => {
    const s = sim.current;
    const { width, height } = sizeRef.current;
    const level = clamp(s.x, 0, 100);
    const lean = reducedRef.current
      ? 0
      : clamp(s.v * SURFACE_GAIN, -SURFACE_MAX, SURFACE_MAX);

    if (liquidRef.current) {
      if (level <= 0.01) {
        liquidRef.current.style.clipPath =
          "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)";
      } else if (level >= 99.99) {
        liquidRef.current.style.clipPath = "none";
      } else {
        const top = level + (lean / width) * 100;
        const bottom = level - (lean / width) * 100;
        liquidRef.current.style.clipPath = `polygon(0 0, ${top.toFixed(
          2,
        )}% 0, ${bottom.toFixed(2)}% 100%, 0 100%)`;
      }
    }

    if (surfaceRef.current) {
      const surfaceAngle =
        (Math.atan2(2 * lean, height || 1) * 180) / Math.PI;
      surfaceRef.current.style.left = `${level.toFixed(2)}%`;
      surfaceRef.current.style.transform = `translateX(-50%) rotate(${surfaceAngle.toFixed(
        2,
      )}deg)`;
      surfaceRef.current.style.opacity =
        level > 0.5 && level < 99.5 ? "1" : "0";
    }

    /* Warm amber at rest, the theme phosphor near the top: orange -> green in
       the P1 theme, with the same shift following the other phosphors. */
    const mix = smoothstep(0.42, 0.9, level / 100).toFixed(3);
    trackRef.current?.style.setProperty("--rad-mix", mix);
    readoutRef.current?.style.setProperty("--rad-mix", mix);

    const shown = Math.round(level);
    if (shown !== s.shown) {
      s.shown = shown;
      if (readoutRef.current) {
        readoutRef.current.textContent = String(shown).padStart(3, "0");
      }
      trackRef.current?.setAttribute("aria-valuenow", String(shown));
    }
  };

  const tick = (now: number) => {
    const s = sim.current;
    const dt = s.last ? Math.min((now - s.last) / 1000, DT_MAX) : STEP;
    s.last = now;
    const reduced = reducedRef.current;

    const targetProximity = smoothstep(0.16, 0.66, s.targetProximity);
    const ease = reduced
      ? 1
      : 1 -
        Math.exp(
          -dt / (targetProximity > s.proximity ? 0.16 : 0.7),
        );
    s.proximity += (targetProximity - s.proximity) * ease;
    if (s.proximity < 0.0005) s.proximity = 0;

    const p = s.proximity;
    let target = BASE_LEVEL + (HIGH_LEVEL - BASE_LEVEL) * p;
    if (!reduced && p > 0.001) {
      s.phase += dt * (3.4 + 3.4 * p);
      target += Math.sin(s.phase) * OSCILLATION * p;
    }
    s.L = clamp(target, 0, 100);

    if (reduced) {
      s.x = s.L;
      s.v = 0;
    } else {
      const viscosity = 0.18;
      const stiffness = 1224 - 1044 * viscosity;
      const zeta = 0.26 - 0.17 * viscosity;
      const damping = 2 * zeta * Math.sqrt(stiffness);
      const splash = 0.48;
      const steps = Math.max(1, Math.ceil(dt / STEP));
      const h = dt / steps;

      for (let step = 0; step < steps; step += 1) {
        s.v = s.v * Math.exp(-damping * h) + stiffness * (s.L - s.x) * h;
        s.x += s.v * h;
        if (s.x > 100) {
          s.x = 100;
          s.v = -s.v * splash;
        } else if (s.x < 0) {
          s.x = 0;
          s.v = -s.v * splash;
        }
      }
    }

    if (
      !s.targetProximity &&
      Math.abs(s.L - s.x) < REST_POS &&
      Math.abs(s.v) < REST_VEL
    ) {
      s.x = s.L;
      s.v = 0;
    }

    paint();

    const parked =
      s.targetProximity <= 0 &&
      s.proximity <= 0 &&
      Math.abs(s.x - BASE_LEVEL) < 0.01 &&
      Math.abs(s.v) < 0.01;

    if (parked) {
      s.x = BASE_LEVEL;
      s.v = 0;
      s.L = BASE_LEVEL;
      paint();
      s.raf = 0;
      s.last = 0;
    } else {
      s.raf = window.requestAnimationFrame(tick);
    }
  };

  const wake = () => {
    const s = sim.current;
    if (s.raf) return;
    s.last = 0;
    s.raf = window.requestAnimationFrame(tick);
  };

  useImperativeHandle(
    ref,
    () => ({
      setProximity: (intensity: number) => {
        const s = sim.current;
        s.targetProximity = clamp(intensity, 0, 1);
        if (
          s.targetProximity > 0.001 ||
          s.proximity > 0.001 ||
          Math.abs(s.x - BASE_LEVEL) > 0.01 ||
          Math.abs(s.v) > 0.01
        ) {
          wake();
        }
      },
    }),
    [],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const measure = () => {
      const rect = track.getBoundingClientRect();
      const width = rect.width - track.clientLeft * 2;
      const height = rect.height - track.clientTop * 2;
      if (width && height) {
        sizeRef.current = { width, height };
        paint();
      }
    };
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedRef.current = prefersReducedMotion();
      paint();
    };
    sync();
    media.addEventListener("change", sync);
    const unsubscribe = subscribePreferences(sync);
    return () => {
      media.removeEventListener("change", sync);
      unsubscribe();
    };
  }, []);

  useEffect(
    () => () => {
      window.cancelAnimationFrame(sim.current.raf);
      sim.current.raf = 0;
    },
    [],
  );

  return (
    <>
      <div className="vital-head mono">
        <dt>RAD</dt>
        <dd ref={readoutRef}>014</dd>
      </div>
      <span
        className="vital-track rad-gauge"
        ref={trackRef}
        role="meter"
        aria-label="Radiation level"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={BASE_LEVEL}
      >
        <span
          className="rad-gauge__liquid"
          ref={liquidRef}
          aria-hidden="true"
        />
        <span
          className="rad-gauge__surface"
          ref={surfaceRef}
          aria-hidden="true"
        />
      </span>
    </>
  );
});
