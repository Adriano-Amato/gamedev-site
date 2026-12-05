import { useCallback, useEffect, useSyncExternalStore, useState } from "react";
import { sound } from "./audio";
import {
  getDiscoveredEggs,
  subscribeDiscoveredEggs,
} from "./easterEggs";
import {
  getPreferences,
  subscribePreferences,
  type SitePreferences,
} from "./preferences";
import {
  applyPhosphorTheme,
  getPhosphorTheme,
  nextPhosphorTheme,
  subscribePhosphorTheme,
  type PhosphorTheme,
} from "./theme";

const reducedMotionQuery = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)");

const subscribeSystemReducedMotion = (listener: () => void) => {
  const query = reducedMotionQuery();
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};

const getSystemReducedMotion = () => reducedMotionQuery().matches;

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(
    sound.onChange,
    sound.isEnabled,
    sound.isEnabled,
  );
}

export function usePreferences(): SitePreferences {
  return useSyncExternalStore(
    subscribePreferences,
    getPreferences,
    getPreferences,
  );
}

export function usePhosphorTheme() {
  const theme = useSyncExternalStore(
    subscribePhosphorTheme,
    getPhosphorTheme,
    () => "green" as PhosphorTheme,
  );

  const setTheme = useCallback((next: PhosphorTheme) => {
    applyPhosphorTheme(next);
  }, []);

  const cycleTheme = useCallback(() => {
    applyPhosphorTheme(nextPhosphorTheme(getPhosphorTheme()));
  }, []);

  return { theme, setTheme, cycleTheme };
}

export function usePrefersReducedMotion(): boolean {
  const preferences = usePreferences();
  const systemReduced = useSyncExternalStore(
    subscribeSystemReducedMotion,
    getSystemReducedMotion,
    () => false,
  );

  return preferences.reducedMotion || systemReduced;
}

export function useDiscoveredEggs(): ReadonlySet<string> {
  return useSyncExternalStore(
    subscribeDiscoveredEggs,
    getDiscoveredEggs,
    getDiscoveredEggs,
  );
}

const DECRYPT_GLYPHS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+[]{}<>/|;:.,?";
const DECRYPT_LEAD = 6;

/* React Bits-style decrypted text: random glyphs resolve left to right.
   Reduced motion shows the final copy immediately. */
export function useDecryptedText(text: string, speed = 26): string {
  const reducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(() =>
    reducedMotion ? text : "",
  );

  useEffect(() => {
    if (!text || reducedMotion) {
      setDisplay(text);
      return;
    }

    let frame = 0;
    let timer = 0;
    const total = text.length + DECRYPT_LEAD;

    const tick = () => {
      frame += 1;

      if (frame >= total) {
        setDisplay(text);
        window.clearInterval(timer);
        return;
      }

      const revealed = Math.max(frame - DECRYPT_LEAD, 0);
      let next = "";

      for (let index = 0; index < text.length; index += 1) {
        const char = text[index];
        if (char === " ") {
          next += " ";
        } else if (index < revealed) {
          next += char;
        } else {
          next +=
            DECRYPT_GLYPHS[
              Math.floor(Math.random() * DECRYPT_GLYPHS.length)
            ];
        }
      }

      setDisplay(next);
    };

    setDisplay("");
    timer = window.setInterval(tick, speed);

    return () => window.clearInterval(timer);
  }, [text, speed, reducedMotion]);

  return display;
}

export function useRevealOnScroll(): void {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          instance.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
}

export function useScrollSpy(sectionIds: string[]): string {
  const [activeId, setActiveId] = useState("top");

  useEffect(() => {
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));

    let frame = 0;

    const update = () => {
      frame = 0;
      if (sections.length === 0) return;

      /* The final section can be too short to reach the marker, so at the end
         of the document the last link wins instead of leaving the previous
         one lit. */
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;

      if (atBottom) {
        setActiveId(sections[sections.length - 1].id);
        return;
      }

      const marker = window.scrollY + window.innerHeight * 0.42;
      const passed = sections.filter(
        (section) =>
          section.getBoundingClientRect().top + window.scrollY <= marker,
      );

      setActiveId(passed.length > 0 ? passed[passed.length - 1].id : "top");
    };

    const requestUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [sectionIds]);

  return activeId;
}

export function useScrolled(threshold = 12): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const next = window.scrollY > threshold;
      setScrolled((current) => (current === next ? current : next));
    };

    const requestUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
    };
  }, [threshold]);

  return scrolled;
}
