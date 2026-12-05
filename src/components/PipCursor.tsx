import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePreferences, usePrefersReducedMotion } from "../lib/hooks";

/* ==========================================================================
   Pip-Boy pointer
   A site-wide phosphor arrow that stands in for the native pointer. It is
   deliberately separate from the V.A.T.S. reticle in TargetCursor: this one
   follows the hotspot exactly, labels interactive controls and steps aside
   whenever V.A.T.S., a dialog, the boot sequence or a text field needs the
   native cursor.
   ========================================================================== */

const HOVER_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "summary",
  "label",
  "select:not([disabled])",
  "input:not([disabled])",
  "textarea:not([disabled])",
  "[role='tab']",
  "[role='button']",
  "[role='switch']",
  "[role='checkbox']",
  "[role='radio']",
  "[data-cursor-hover]",
].join(",");

const IGNORE_SELECTOR = "[data-cursor-ignore]";

const TEXT_INPUT_TYPES = new Set([
  "text",
  "search",
  "email",
  "url",
  "tel",
  "password",
  "number",
  "date",
  "datetime-local",
  "month",
  "time",
  "week",
]);

const isTextEntry = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target.tagName === "TEXTAREA") return true;
  if (target.tagName !== "INPUT") return false;

  const type = (target as HTMLInputElement).type.toLowerCase();
  return type === "" || TEXT_INPUT_TYPES.has(type);
};

const CASE_DIALOG_SELECTOR = "dialog.case-dialog[open]";
const OTHER_DIALOG_SELECTOR = "dialog[open]:not(.case-dialog)";

const isBlocked = () => {
  if (document.documentElement.classList.contains("is-booting")) return true;
  if (document.body.classList.contains("is-vats")) return true;
  if (document.body.classList.contains("is-locked")) return true;

  /* The project dossier keeps the Pip-Boy pointer. Every other modal,
     including the morale archive, takes the native pointer back. */
  return Boolean(document.querySelector(OTHER_DIALOG_SELECTOR));
};

const setNativeCursorHidden = (hidden: boolean) => {
  document.documentElement.classList.toggle("has-pip-cursor", hidden);
};

const hoverLabel = (element: Element | null): string => {
  if (!element) return "";

  if (element.closest("summary")) return "EXPAND";
  if (element.closest("[role='tab']")) return "TAB";
  if (element.closest("[role='switch']")) return "TOGGLE";
  if (
    element.closest("input[type='range']") ||
    element.querySelector("input[type='range']")
  ) {
    return "ADJUST";
  }
  if (
    element.closest("input[type='checkbox'], input[type='radio']") ||
    element.querySelector("input[type='checkbox'], input[type='radio']")
  ) {
    return "TOGGLE";
  }

  const anchor = element.closest("a[href]");
  if (anchor) {
    const href = anchor.getAttribute("href") ?? "";
    if (/^mailto:/i.test(href)) return "MAIL";
    if (/^tel:/i.test(href)) return "CALL";
    return /^https?:/i.test(href) ? "LINK" : "OPEN";
  }

  return "SELECT";
};

const findHover = (
  x: number,
  y: number,
  element?: Element | null,
): Element | null => {
  const node = element ?? document.elementFromPoint(x, y);
  if (!(node instanceof Element)) return null;
  if (node.closest(IGNORE_SELECTOR)) return null;
  return node.closest(HOVER_SELECTOR);
};

interface PipCursorProps {
  vatsActive: boolean;
}

export function PipCursor({ vatsActive }: PipCursorProps) {
  const reducedMotion = usePrefersReducedMotion();
  const { pipCursor } = usePreferences();
  const [finePointer, setFinePointer] = useState(false);
  const [host, setHost] = useState<HTMLElement | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const lastPointerRef = useRef({ x: 0, y: 0, seen: false });

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  /* The native project dialog sits in the browser's top layer, so a pointer
     portaled to <body> would be painted underneath it. Host the arrow inside
     the open dossier instead; every other dialog keeps the native pointer. */
  useEffect(() => {
    const resolveHost = () => {
      const dialog = document.querySelector<HTMLElement>(CASE_DIALOG_SELECTOR);
      const otherDialog = document.querySelector(OTHER_DIALOG_SELECTOR);
      setHost(dialog && !otherDialog ? dialog : document.body);
    };

    resolveHost();
    const observer = new MutationObserver(resolveHost);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["open"],
      subtree: true,
    });
    return () => observer.disconnect();
  }, []);

  /* Remember the pointer while the cursor is disabled so it can reappear
     under the mouse after V.A.T.S. closes. */
  useEffect(() => {
    const remember = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      const last = lastPointerRef.current;
      last.x = event.clientX;
      last.y = event.clientY;
      last.seen = true;
    };

    window.addEventListener("pointermove", remember, { passive: true });
    return () => window.removeEventListener("pointermove", remember);
  }, []);

  const enabled = finePointer && pipCursor && !reducedMotion && !vatsActive;

  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root) return;

    const remembered = lastPointerRef.current;
    const pointer = {
      x: remembered.seen ? remembered.x : window.innerWidth / 2,
      y: remembered.seen ? remembered.y : window.innerHeight / 2,
      overWindow: remembered.seen,
      inside: false,
    };

    let wasBlocked = isBlocked();
    let hoverElement: Element | null = null;
    let moveFrame = 0;
    let scrollFrame = 0;
    let pendingMove: PointerEvent | null = null;

    const place = () => {
      root.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
      root.classList.toggle(
        "is-flipped-x",
        pointer.x > window.innerWidth - 96,
      );
      root.classList.toggle(
        "is-flipped-y",
        pointer.y > window.innerHeight - 64,
      );
    };

    const setHover = (next: Element | null) => {
      if (next === hoverElement) return;
      hoverElement = next;
      root.classList.toggle("is-interactive", Boolean(next));
      if (labelRef.current) {
        labelRef.current.textContent = next ? hoverLabel(next) : "";
      }
    };

    const refresh = (element?: Element | null) => {
      wasBlocked = isBlocked();
      const target =
        element ??
        (document.elementFromPoint(pointer.x, pointer.y) as Element | null);
      const typing = isTextEntry(target);

      pointer.inside = pointer.overWindow && !wasBlocked && !typing;
      setNativeCursorHidden(pointer.inside);
      root.classList.toggle("is-active", pointer.inside);
      setHover(pointer.inside ? findHover(pointer.x, pointer.y, target) : null);
    };

    const pulse = () => {
      const node = pulseRef.current;
      if (!node || typeof node.animate !== "function") return;

      node.getAnimations().forEach((animation) => animation.cancel());
      node.animate(
        [
          { transform: "translate(-50%, -50%) scale(0.4)", opacity: 0.85 },
          { transform: "translate(-50%, -50%) scale(1.8)", opacity: 0 },
        ],
        { duration: 320, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
      );
    };

    /* Pointer moves can arrive far faster than the screen refreshes. Store
       the latest position and do the hit-testing and DOM writes once per
       frame so the arrow stays in sync instead of queueing work. */
    const flushMove = () => {
      moveFrame = 0;
      const event = pendingMove;
      pendingMove = null;
      if (!event) return;

      place();
      refresh(event.target instanceof Element ? event.target : null);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;

      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.overWindow = true;
      const last = lastPointerRef.current;
      last.x = pointer.x;
      last.y = pointer.y;
      last.seen = true;

      pendingMove = event;
      if (!moveFrame) moveFrame = window.requestAnimationFrame(flushMove);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== "mouse") return;

      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.overWindow = true;
      const last = lastPointerRef.current;
      last.x = pointer.x;
      last.y = pointer.y;
      last.seen = true;

      pendingMove = null;
      if (moveFrame) {
        window.cancelAnimationFrame(moveFrame);
        moveFrame = 0;
      }

      place();
      refresh(event.target instanceof Element ? event.target : null);
      if (!pointer.inside) return;

      root.classList.add("is-pressed");
      pulse();
    };

    const onPointerUp = () => {
      root.classList.remove("is-pressed");
    };

    const onLeave = () => {
      pointer.overWindow = false;
      pointer.inside = false;
      pendingMove = null;
      if (moveFrame) {
        window.cancelAnimationFrame(moveFrame);
        moveFrame = 0;
      }
      setNativeCursorHidden(false);
      root.classList.remove("is-active", "is-interactive", "is-pressed");
      hoverElement = null;
      if (labelRef.current) labelRef.current.textContent = "";
    };

    const onScroll = () => {
      if (!pointer.overWindow || scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        refresh(document.elementFromPoint(pointer.x, pointer.y));
      });
    };

    /* The boot overlay and dialogs take the cursor back. Watch the body and
       root class lists instead of polling on every frame. */
    const onMutation = () => {
      const nextBlocked = isBlocked();
      if (nextBlocked === wasBlocked) return;
      wasBlocked = nextBlocked;

      if (wasBlocked) {
        pointer.inside = false;
        pendingMove = null;
        if (moveFrame) {
          window.cancelAnimationFrame(moveFrame);
          moveFrame = 0;
        }
        setNativeCursorHidden(false);
        root.classList.remove("is-active", "is-interactive", "is-pressed");
        hoverElement = null;
        if (labelRef.current) labelRef.current.textContent = "";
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
    window.addEventListener("scroll", onScroll, {
      passive: true,
      capture: true,
    });
    window.addEventListener("resize", place, { passive: true });
    window.addEventListener("blur", onLeave);
    document.documentElement.addEventListener("pointerleave", onLeave);

    /* Place the arrow under the last known mouse position immediately, so
       closing V.A.T.S. does not leave the native pointer visible until the
       next mouse move. */
    place();
    refresh(document.elementFromPoint(pointer.x, pointer.y));

    return () => {
      observer.disconnect();
      if (moveFrame) window.cancelAnimationFrame(moveFrame);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", place);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      setNativeCursorHidden(false);
      root.classList.remove(
        "is-active",
        "is-interactive",
        "is-pressed",
        "is-flipped-x",
        "is-flipped-y",
      );
    };
  }, [enabled, host]);

  if (!enabled || !host) return null;

  return createPortal(
    <div ref={rootRef} className="pip-cursor" aria-hidden="true">
      <span ref={pulseRef} className="pip-cursor__pulse" />

      <span className="pip-cursor__reticle">
        <span className="pip-cursor__corner" />
        <span className="pip-cursor__corner" />
        <span className="pip-cursor__corner" />
        <span className="pip-cursor__corner" />
      </span>

      <svg
        className="pip-cursor__arrow"
        viewBox="0 0 18 24"
        aria-hidden="true"
        focusable="false"
      >
        <path
          className="pip-cursor__arrow-body"
          d="M1 1v18l4.4-4.1 3.5 7.1 3.2-1.6-3.4-6.9h6.7L1 1Z"
        />
        <path className="pip-cursor__arrow-line" d="M2.7 5.2v8.2" />
      </svg>

      <span ref={labelRef} className="pip-cursor__label" />
    </div>,
    host,
  );
}
