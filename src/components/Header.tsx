import {
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type FocusEvent,
} from "react";
import { navItems } from "../data/site";
import { sound } from "../lib/audio";
import { triggerEasterEgg } from "../lib/easterEggs";
import {
  usePhosphorTheme,
  usePrefersReducedMotion,
  useScrolled,
  useSoundEnabled,
} from "../lib/hooks";
import { nextPhosphorTheme } from "../lib/theme";

interface HeaderProps {
  activeSection: string;
  nudgeSignal: number;
}

const BRAND_FRAMES = 7;
const BRAND_FRAME_MS = 100;

export function Header({ activeSection, nudgeSignal }: HeaderProps) {
  const scrolled = useScrolled();
  const soundEnabled = useSoundEnabled();
  const reducedMotion = usePrefersReducedMotion();
  const { theme, cycleTheme } = usePhosphorTheme();
  const nextTheme = nextPhosphorTheme(theme);
  const [navOpen, setNavOpen] = useState(false);
  const [boop, setBoop] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const navToggleRef = useRef<HTMLButtonElement>(null);
  const soundToggleRef = useRef<HTMLButtonElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const brandMarkRef = useRef<HTMLSpanElement>(null);
  const frameTimerRef = useRef(0);
  const brandEggClicksRef = useRef(0);
  const brandEggTimerRef = useRef(0);

  /* Mobile navigation. */
  useEffect(() => {
    document.body.classList.toggle("is-locked", navOpen);

    if (!navOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNavOpen(false);
        navToggleRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [navOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 901px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setNavOpen(false);
    };

    desktopQuery.addEventListener("change", onChange);
    return () => desktopQuery.removeEventListener("change", onChange);
  }, []);

  useEffect(
    () => () => {
      document.body.classList.remove("is-locked");
    },
    [],
  );

  /* A muted radio nudges this switch. */
  useEffect(() => {
    if (!nudgeSignal) return;
    const toggle = soundToggleRef.current;
    if (!toggle) return;

    toggle.classList.remove("is-nudge");
    void toggle.offsetWidth;
    toggle.classList.add("is-nudge");
    const timer = window.setTimeout(() => {
      toggle.classList.remove("is-nudge");
    }, 900);

    return () => window.clearTimeout(timer);
  }, [nudgeSignal]);

  /* Vault Boy sprite animation. */
  const setFrame = (index: number) => {
    const mark = brandMarkRef.current;
    if (!mark) return;
    const frame = Math.min(Math.max(index, 0), BRAND_FRAMES - 1);
    const frameWidth = mark.offsetWidth || 32;
    mark.style.setProperty("--vault-boy-shift", `${frame * -frameWidth}px`);
  };

  const stopFrames = () => {
    if (!frameTimerRef.current) return;
    window.clearInterval(frameTimerRef.current);
    frameTimerRef.current = 0;
  };

  const playFrames = () => {
    if (!brandMarkRef.current) return;
    if (reducedMotion) {
      setFrame(BRAND_FRAMES - 1);
      return;
    }

    stopFrames();
    setFrame(0);
    let frame = 0;
    frameTimerRef.current = window.setInterval(() => {
      frame += 1;
      setFrame(frame);
      if (frame >= BRAND_FRAMES - 1) stopFrames();
    }, BRAND_FRAME_MS);
  };

  const resetFrames = () => {
    if (!brandMarkRef.current || reducedMotion) return;
    const brand = brandRef.current;
    if (
      brand &&
      (brand.matches(":hover") || brand.contains(document.activeElement))
    ) {
      return;
    }
    stopFrames();
    setFrame(0);
  };

  const handleBrandBlur = (event: FocusEvent<HTMLAnchorElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      resetFrames();
    }
  };

  const handleBrandClick = () => {
    playFrames();

    /* Five quick taps on the lucky Vault Boy open the lottery holotape. */
    const blocked =
      document.documentElement.classList.contains("is-booting") ||
      document.body.classList.contains("is-vats") ||
      document.body.classList.contains("is-modal-open") ||
      document.body.classList.contains("is-locked");

    if (!blocked) {
      brandEggClicksRef.current += 1;
      window.clearTimeout(brandEggTimerRef.current);
      brandEggTimerRef.current = window.setTimeout(() => {
        brandEggClicksRef.current = 0;
      }, 2200);

      if (brandEggClicksRef.current >= 5) {
        brandEggClicksRef.current = 0;
        window.clearTimeout(brandEggTimerRef.current);
        triggerEasterEgg("lottery");
      }
    }

    if (reducedMotion) return;
    setBoop(false);
    window.requestAnimationFrame(() => setBoop(true));
  };

  const handleBrandAnimationEnd = (event: AnimationEvent<HTMLAnchorElement>) => {
    if (event.animationName === "brandClick") setBoop(false);
  };

  useEffect(
    () => () => {
      stopFrames();
      window.clearTimeout(brandEggTimerRef.current);
    },
    [],
  );

  return (
    <header
      className={`site-header${scrolled ? " is-scrolled" : ""}`}
      data-header
    >
      <div className="system-bar">
        <div className="container system-bar-inner mono">
          <span className="system-status">
            <i aria-hidden="true" /> Vault-Tec // system online
          </span>
          <span className="system-build">RobCo termlink // build 2026.10</span>
          <span className="system-loc">Ascea, IT — UTC+1</span>
        </div>
      </div>
      <div className="container header-inner">
        <a
          ref={brandRef}
          className={`brand${boop ? " is-boop" : ""}`}
          href="#top"
          aria-label="Adriano Amato, back to top"
          onMouseEnter={playFrames}
          onFocus={playFrames}
          onMouseLeave={resetFrames}
          onBlur={handleBrandBlur}
          onClick={handleBrandClick}
          onAnimationEnd={handleBrandAnimationEnd}
        >
          <span className="brand-frame">
            <span
              ref={brandMarkRef}
              className="brand-mark brand-mark--vaultboy"
              aria-hidden="true"
            />
          </span>
          <span className="brand-text">
            <span className="brand-name">Adriano Amato</span>
            <span className="brand-role">game developer · unity &amp; xr</span>
          </span>
        </a>

        <nav
          ref={navRef}
          className={`site-nav${navOpen ? " is-open" : ""}`}
          id="siteNav"
          aria-label="Main"
        >
          {navItems.map((item) => (
            <a
              key={item.id}
              className="nav-link"
              href={`#${item.id}`}
              aria-current={activeSection === item.id ? "location" : undefined}
              onClick={() => setNavOpen(false)}
            >
              <span className="nav-index mono">{item.index}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="header-cta">
          <button
            className="theme-toggle"
            type="button"
            data-theme-toggle
            aria-label={`Phosphor ${theme}. Switch to ${nextTheme}.`}
            title={`Phosphor ${theme} — click for ${nextTheme}`}
            onClick={cycleTheme}
          >
            <span className="theme-toggle-dot" aria-hidden="true" />
            <span className="theme-toggle-label mono">Phosphor</span>
            <span className="theme-toggle-state mono" aria-live="polite">
              {theme}
            </span>
          </button>
          <button
            ref={soundToggleRef}
            className="sound-toggle"
            type="button"
            data-sound-toggle
            aria-pressed={soundEnabled}
            aria-keyshortcuts="M"
            aria-label={soundEnabled ? "Mute sound" : "Enable sound"}
            title={
              soundEnabled
                ? "Sound on — click to mute (M)"
                : "Sound off — click to enable (M)"
            }
            onClick={() => sound.toggle()}
          >
            <svg
              className="sound-toggle-icon sound-toggle-icon--on"
              viewBox="0 0 16 16"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M2.6 6h2.1L7.8 3.7v8.6L4.7 10H2.6z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
              <path
                d="M9.6 5.7a3 3 0 0 1 0 4.6M11.5 4.1a5.2 5.2 0 0 1 0 7.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeLinecap="round"
              />
            </svg>
            <svg
              className="sound-toggle-icon sound-toggle-icon--off"
              viewBox="0 0 16 16"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M2.6 6h2.1L7.8 3.7v8.6L4.7 10H2.6z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
              <path
                d="m9.7 6.1 3.4 3.8M13.1 6.1l-3.4 3.8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeLinecap="round"
              />
            </svg>
            <span className="sound-toggle-label mono">SFX</span>
            <span className="sound-toggle-state mono">
              {soundEnabled ? "on" : "off"}
            </span>
          </button>
          <a className="btn btn--primary btn--sm header-hire" href="#contact">
            Get in touch
          </a>
          <button
            ref={navToggleRef}
            className="nav-toggle"
            type="button"
            aria-expanded={navOpen}
            aria-controls="siteNav"
            aria-label={navOpen ? "Close menu" : "Open menu"}
            onClick={() => setNavOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
