import { useCallback, useEffect, useSyncExternalStore, useState } from "react";
import { sound } from "./audio";
import {
  applyPhosphorTheme,
  getPhosphorTheme,
  nextPhosphorTheme,
  type PhosphorTheme,
} from "./theme";

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(
    sound.onChange,
    sound.isEnabled,
    sound.isEnabled,
  );
}

export function usePhosphorTheme(): [PhosphorTheme, () => void] {
  const [theme, setTheme] = useState<PhosphorTheme>(getPhosphorTheme);

  const cycle = useCallback(() => {
    setTheme((current) => nextPhosphorTheme(current));
  }, []);

  useEffect(() => {
    applyPhosphorTheme(theme);
  }, [theme]);

  return [theme, cycle];
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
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
    const update = () => setScrolled(window.scrollY > threshold);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [threshold]);

  return scrolled;
}
