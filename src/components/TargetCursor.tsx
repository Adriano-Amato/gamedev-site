import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { isTypingTarget } from "../lib/dom";
import { usePreferences, usePrefersReducedMotion } from "../lib/hooks";

/* ==========================================================================
   V.A.T.S.-style target cursor
   Corner brackets track the pointer, then spring out and snap around the
   hovered V.A.T.S. target. Unlike the React Bits reference, the idle reticle
   does not spin: it stays a static square of brackets until a target locks.
   The reticle is only mounted while V.A.T.S. is open.
   ========================================================================== */

type Spring = { x: number; v: number };

const CORNER_ANGLES = [0, 90, 180, 270] as const;

/* V.A.T.S. only: the target cover and the HUD Exit control. Hovering a body
   part resolves to its enclosing [data-vats-target] button. */
const TARGET_SELECTOR = ["[data-vats-target]", ".vats-exit"].join(",");

const IGNORE_SELECTOR = "[data-cursor-ignore]";

interface TargetCursorProps {
  vatsActive: boolean;
}

/* Bracket geometry, in CSS pixels. */
const IDLE_HALF = 13;
const TARGET_PADDING = 7;
const SNAP_DURATION = 0.2;
const PARALLAX = 0.08;

const spring = (
  state: Spring,
  goal: number,
  stiffness: number,
  damping: number,
  dt: number,
) => {
  /* Explicit Euler is only stable at these stiffness values with a small
     fixed step. Long frames (and the first frame after waking) can otherwise
     launch the spring toward infinity. */
  const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / steps;
  for (let index = 0; index < steps; index += 1) {
    state.v += (stiffness * (goal - state.x) - damping * state.v) * h;
    state.x += state.v * h;
  }
};

const blocked = () =>
  document.documentElement.classList.contains("is-booting") ||
  document.body.classList.contains("is-modal-open");

const setNativeCursorHidden = (hidden: boolean) => {
  document.documentElement.classList.toggle("has-target-cursor", hidden);
};

export function TargetCursor({ vatsActive }: TargetCursorProps) {
  const reducedMotion = usePrefersReducedMotion();
  const { targetCursor } = usePreferences();
  const [finePointer, setFinePointer] = useState(false);
  const [host, setHost] = useState<HTMLElement | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const cornerRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const dotRef = useRef<HTMLSpanElement>(null);
  const lastPointerRef = useRef({ x: 0, y: 0, seen: false });

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    setHost(document.body);
  }, []);

  /* Remember the pointer position while V.A.T.S. is closed so the reticle can
     appear immediately under the mouse when the overlay opens. */
  useEffect(() => {
    const remember = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      lastPointerRef.current = {
        x: event.clientX,
        y: event.clientY,
        seen: true,
      };
    };

    window.addEventListener("pointermove", remember, { passive: true });
    return () => window.removeEventListener("pointermove", remember);
  }, []);

  const enabled = vatsActive && finePointer && targetCursor && !reducedMotion;

  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root) return;

    const remembered = lastPointerRef.current;
    const pointer = {
      x: remembered.seen ? remembered.x : window.innerWidth / 2,
      y: remembered.seen ? remembered.y : window.innerHeight / 2,
      overWindow: true,
      inside: false,
      seen: false,
      pressed: false,
    };
    const centerX: Spring = { x: 0, v: 0 };
    const centerY: Spring = { x: 0, v: 0 };
    const halfW: Spring = { x: IDLE_HALF, v: 0 };
    const halfH: Spring = { x: IDLE_HALF, v: 0 };
    const radius: Spring = { x: 1, v: 0 };
    const lock: Spring = { x: 0, v: 0 };
    const press: Spring = { x: 0, v: 0 };
    const presence: Spring = { x: 0, v: 0 };

    const snapW = 4.6 / SNAP_DURATION;
    const snapK = snapW * snapW;
    const snapC = 2 * 0.62 * snapW;

    let target: Element | null = null;
    let targetRadius = 0;
    let wasBlocked = blocked();
    let raf = 0;
    let last = 0;
    let lastLocked = false;

    const findTarget = (
      x: number,
      y: number,
      element?: Element | null,
    ): Element | null => {
      const node = element ?? document.elementFromPoint(x, y);
      if (!(node instanceof Element)) return null;
      if (node.closest(IGNORE_SELECTOR)) return null;
      return node.closest(TARGET_SELECTOR);
    };

    const lockOn = (next: Element | null) => {
      if (next === target) return;
      target = next;
      if (!target) return;

      targetRadius =
        Number.parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;
    };

    const wake = () => {
      if (!raf) raf = window.requestAnimationFrame(frame);
    };

    const refresh = (element?: Element | null) => {
      wasBlocked = blocked();
      const typing = element
        ? isTypingTarget(element)
        : isTypingTarget(document.elementFromPoint(pointer.x, pointer.y));

      pointer.inside = pointer.overWindow && !wasBlocked && !typing;
      setNativeCursorHidden(pointer.inside);
      lockOn(pointer.inside ? findTarget(pointer.x, pointer.y, element) : null);
      wake();
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last
        ? Math.max(0, Math.min(0.05, (now - last) / 1000))
        : 1 / 60;
      last = now;

      if (target && !target.isConnected) lockOn(null);
      const rect = target?.getBoundingClientRect() ?? null;
      const locked = Boolean(rect) && pointer.inside;

      spring(presence, pointer.inside ? 1 : 0, 260, 32, dt);
      spring(lock, locked ? 1 : 0, snapK, snapC, dt);
      spring(press, pointer.pressed ? 1 : 0, 900, 40, dt);

      let goalX = pointer.x;
      let goalY = pointer.y;
      let goalW = IDLE_HALF;
      let goalH = IDLE_HALF;
      let goalR = 1;

      if (locked && rect) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        goalX = cx + (pointer.x - cx) * PARALLAX;
        goalY = cy + (pointer.y - cy) * PARALLAX;
        goalW = rect.width / 2 + TARGET_PADDING;
        goalH = rect.height / 2 + TARGET_PADDING;
        goalR = Math.min(targetRadius + TARGET_PADDING, 8);
      }

      if (!pointer.inside && presence.x < 0.01) pointer.seen = false;
      if (!pointer.seen) {
        centerX.x = goalX;
        centerY.x = goalY;
        halfW.x = goalW;
        halfH.x = goalH;
        radius.x = goalR;
        pointer.seen = pointer.inside;
      }

      const follow = locked ? snapK : 2200;
      const followC = locked ? snapC : 2 * Math.sqrt(2200);
      spring(centerX, goalX, follow, followC, dt);
      spring(centerY, goalY, follow, followC, dt);
      spring(halfW, goalW, snapK, snapC, dt);
      spring(halfH, goalH, snapK, snapC, dt);
      spring(radius, goalR, snapK, 2 * snapW, dt);

      const squeeze = 1 - press.x * 0.14;
      const w = Math.max(0, halfW.x) * squeeze;
      const h = Math.max(0, halfH.x) * squeeze;
      const r = Math.max(0, Math.min(radius.x, 10));

      const corners = [
        [-w, -h, 0],
        [w, -h, 90],
        [w, h, 180],
        [-w, h, 270],
      ] as const;

      cornerRefs.current.forEach((corner, index) => {
        if (!corner) return;
        const [localX, localY, angle] = corners[index];
        const x = centerX.x + localX;
        const y = centerY.x + localY;
        corner.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${angle}deg)`;
        corner.style.borderTopLeftRadius = `${r.toFixed(2)}px`;
      });

      const dot = dotRef.current;
      if (dot) {
        const dotScale = 1 - press.x * 0.35;
        dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%) scale(${dotScale.toFixed(3)})`;
      }

      if (locked !== lastLocked) {
        root.classList.toggle("is-locked", locked);
        lastLocked = locked;
      }

      root.style.opacity = Math.max(0, Math.min(1, presence.x)).toFixed(3);

      const resting =
        !pointer.inside &&
        presence.x < 0.002 &&
        Math.abs(presence.v) < 0.002 &&
        Math.abs(lock.x) < 0.002 &&
        Math.abs(press.x) < 0.002;
      const moving =
        Math.abs(centerX.v) +
          Math.abs(centerY.v) +
          Math.abs(halfW.v) +
          Math.abs(halfH.v) +
          Math.abs(lock.v) +
          Math.abs(press.v) >
          0.01 ||
        Math.abs(goalX - centerX.x) + Math.abs(goalY - centerY.x) > 0.05 ||
        Math.abs(presence.v) > 0.001;

      if (!resting && (moving || locked)) raf = window.requestAnimationFrame(frame);
      else last = 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.overWindow = true;
      refresh(event.target instanceof Element ? event.target : null);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      pointer.pressed = true;
      wake();
    };

    const onPointerUp = () => {
      pointer.pressed = false;
      wake();
    };

    const onLeave = () => {
      pointer.overWindow = false;
      pointer.inside = false;
      pointer.pressed = false;
      setNativeCursorHidden(false);
      lockOn(null);
      wake();
    };

    const onScroll = () => {
      if (!pointer.overWindow) return;
      refresh(document.elementFromPoint(pointer.x, pointer.y));
    };

    /* The boot overlay and native dialogs take the cursor back. Watch the
       body and root class lists instead of polling on every frame. */
    const onMutation = () => {
      const nextBlocked = blocked();
      if (nextBlocked === wasBlocked) return;
      wasBlocked = nextBlocked;

      if (wasBlocked) {
        pointer.inside = false;
        setNativeCursorHidden(false);
        lockOn(null);
        wake();
        return;
      }

      if (pointer.overWindow) {
        refresh(document.elementFromPoint(pointer.x, pointer.y));
      }
    };

    const observer = new MutationObserver(onMutation);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("blur", onLeave);
    document.documentElement.addEventListener("pointerleave", onLeave);

    /* Place the reticle under the last known mouse position immediately, so
       opening V.A.T.S. does not leave the native pointer visible until the
       next mouse move. */
    refresh(document.elementFromPoint(pointer.x, pointer.y));

    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      setNativeCursorHidden(false);
      root.classList.remove("is-locked");
      root.style.opacity = "0";
      last = 0;
    };
  }, [enabled, host]);

  if (!enabled || !host) return null;

  return createPortal(
    <div ref={rootRef} className="target-cursor" aria-hidden="true">
      {CORNER_ANGLES.map((angle, index) => (
        <span
          key={angle}
          ref={(element) => {
            cornerRefs.current[index] = element;
          }}
          className="target-cursor__corner"
        />
      ))}
      <span ref={dotRef} className="target-cursor__dot" />
    </div>,
    host,
  );
}
