import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ContactRequest, FilterId, Project } from "./types";
import { projects as allProjects } from "./data/projects";
import { sectionIds } from "./data/site";
import { sound } from "./lib/audio";
import { isTypingTarget, pad2, prefersReducedMotion } from "./lib/dom";
import {
  useRevealOnScroll,
  useScrollSpy,
} from "./lib/hooks";
import { About } from "./components/About";
import { BootOverlay } from "./components/BootOverlay";
import { CaseStudyDialog } from "./components/CaseStudyDialog";
import { Contact } from "./components/Contact";
import { Devlog, type DevlogOpenRequest } from "./components/Devlog";
import { EasterEggs } from "./components/EasterEggs";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Marquee } from "./components/Marquee";
import { PipCursor } from "./components/PipCursor";
import { ScrollProgress } from "./components/ScrollProgress";
import { TargetCursor } from "./components/TargetCursor";
import { TerminalFrame } from "./components/TerminalFrame";
import { VatsOverlay } from "./components/VatsOverlay";
import { Work } from "./components/Work";

interface CaseStudyState {
  project: Project;
  trigger: HTMLElement | null;
}

const uiSelector =
  'a[href], button:not([disabled]), summary, [role="tab"], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), label';

const uiTarget = (target: EventTarget | null): Element | null =>
  target instanceof Element ? target.closest(uiSelector) : null;

function useUiSounds() {
  useEffect(() => {
    const hoverable = window.matchMedia("(hover: hover)");
    let hoverTarget: Element | null = null;

    const onPointerOver = (event: PointerEvent) => {
      if (
        event.pointerType &&
        event.pointerType !== "mouse" &&
        event.pointerType !== "pen"
      ) {
        return;
      }

      const target = uiTarget(event.target);
      if (!target || target === hoverTarget) return;
      hoverTarget = target;

      if (
        target.closest("[data-boot]") ||
        target.closest("[data-vats-target]")
      ) {
        return;
      }

      sound.hover();
    };

    const onPointerOut = (event: PointerEvent) => {
      if (!hoverTarget) return;
      if (!event.relatedTarget || !hoverTarget.contains(event.relatedTarget as Node)) {
        hoverTarget = null;
      }
    };

    const onClick = (event: MouseEvent) => {
      const target = uiTarget(event.target);
      if (!target || target.closest("[data-sound-toggle]")) return;

      if (target.closest("[data-vats-target]")) {
        sound.vatsHit();
      } else if (target.closest("[role='tab'], .pip-tab")) {
        sound.tab();
      } else {
        sound.click();
      }
    };

    if (hoverable.matches) {
      document.addEventListener("pointerover", onPointerOver, {
        passive: true,
      });
      document.addEventListener("pointerout", onPointerOut, { passive: true });
    }
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("click", onClick);
    };
  }, []);
}

function useGlobalShortcuts() {
  useEffect(() => {
    const unlockSound = () => sound.unlock();

    document.addEventListener("pointerdown", unlockSound, {
      passive: true,
      capture: true,
    });
    document.addEventListener("keydown", unlockSound, { capture: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) {
        return;
      }

      if (event.key.toLowerCase() !== "m" || isTypingTarget(event.target)) {
        return;
      }

      event.preventDefault();
      sound.toggle();
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", unlockSound);
      document.removeEventListener("keydown", unlockSound);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);
}

export function App() {
  const [filter, setFilter] = useState<FilterId>("all");
  const [nudgeSignal, setNudgeSignal] = useState(0);
  const [caseStudy, setCaseStudy] = useState<CaseStudyState | null>(null);
  const [devlogRequest, setDevlogRequest] =
    useState<DevlogOpenRequest | null>(null);
  const [contactRequest, setContactRequest] = useState<ContactRequest | null>(
    null,
  );

  const [vatsActive, setVatsActive] = useState(false);
  const [vatsStatus, setVatsStatus] = useState("");
  const [vatsLive, setVatsLive] = useState("");
  const [vatsHitId, setVatsHitId] = useState<string | null>(null);
  const vatsOpeningRef = useRef(false);
  const vatsTimerRef = useRef(0);

  const activeSection = useScrollSpy(sectionIds);
  useRevealOnScroll();
  useUiSounds();
  useGlobalShortcuts();

  /* Deep links (#contact, #log-05) need a post-render scroll because the
     target does not exist yet when the browser resolves the fragment. */
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;

    const target = document.getElementById(hash);
    if (!target) return;

    window.requestAnimationFrame(() => {
      if (target instanceof HTMLDetailsElement) target.open = true;
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
    });
  }, []);

  const visibleProjects = useMemo(
    () =>
      filter === "all"
        ? allProjects
        : allProjects.filter((project) => project.card.status === filter),
    [filter],
  );

  const vatsCount = visibleProjects.length;
  const defaultVatsStatus = `${pad2(vatsCount)} TARGETS IN RANGE // SELECT A TARGET`;

  useEffect(
    () => () => {
      window.clearTimeout(vatsTimerRef.current);
    },
    [],
  );

  const openProject = useCallback(
    (projectId: string, trigger: HTMLElement | null) => {
      const project = allProjects.find((item) => item.id === projectId);
      if (!project) return;
      setCaseStudy({ project, trigger });
    },
    [],
  );

  const closeProject = useCallback(() => setCaseStudy(null), []);

  const openLog = useCallback((logId: string) => {
    setDevlogRequest((current) => ({
      id: logId,
      token: (current?.token ?? 0) + 1,
    }));
  }, []);

  const askAboutProject = useCallback((projectTitle: string) => {
    setContactRequest({ project: projectTitle, token: Date.now() });
    window.requestAnimationFrame(() => {
      document.getElementById("contact")?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
    });
  }, []);

  const nudgeSound = useCallback(() => {
    setNudgeSignal((value) => value + 1);
  }, []);

  const exitVats = useCallback(
    ({
      restoreFocus = true,
      silent = false,
    }: {
      restoreFocus?: boolean;
      silent?: boolean;
    } = {}) => {
      setVatsActive(false);
      setVatsHitId(null);
      setVatsLive("");
      if (!silent) sound.vatsExit();

      if (restoreFocus) {
        window.requestAnimationFrame(() => {
          document
            .querySelector<HTMLElement>("[data-vats-toggle]")
            ?.focus({ preventScroll: true });
        });
      }
    },
    [],
  );

  const enterVats = useCallback(
    (reason: "toggle" | "shortcut") => {
      if (vatsCount === 0) return;

      setVatsHitId(null);
      setVatsStatus(defaultVatsStatus);
      setVatsLive(
        `V.A.T.S. active. ${vatsCount} targets in range. Press Escape to exit.`,
      );
      setVatsActive(true);
      sound.vatsEnter();

      if (reason === "shortcut") {
        const work = document.getElementById("work");
        if (work) {
          const rect = work.getBoundingClientRect();
          const visible = rect.top < window.innerHeight && rect.bottom > 0;
          if (!visible) {
            work.scrollIntoView({
              behavior: prefersReducedMotion() ? "auto" : "smooth",
              block: "start",
            });
          }
        }
      }
    },
    [defaultVatsStatus, vatsCount],
  );

  /* Apply the overlay state after render, including the first-target focus. */
  useEffect(() => {
    document.body.classList.toggle("is-vats", vatsActive);
    if (!vatsActive) return;

    const frame = window.requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>(
          ".project:not([hidden]) [data-vats-target]",
        )
        ?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [vatsActive]);

  /* Everything outside the work grid is inert while V.A.T.S. is open. */
  useEffect(() => {
    if (!vatsActive) return;

    const items = new Set<HTMLElement>();
    [
      ".skip-link",
      "[data-header]",
      ".hero",
      ".marquee",
      "#about",
      "#devlog",
      "#contact",
      ".site-footer",
      ".filters",
    ].forEach((selector) => {
      document.querySelectorAll<HTMLElement>(selector).forEach((item) => {
        items.add(item);
      });
    });
    document
      .querySelectorAll<HTMLElement>(".project-hit, .project-ext")
      .forEach((item) => items.add(item));

    items.forEach((item) => {
      if (item.hasAttribute("inert")) return;
      item.setAttribute("inert", "");
      item.dataset.vatsInert = "true";
    });

    return () => {
      items.forEach((item) => {
        if (item.dataset.vatsInert) {
          item.removeAttribute("inert");
          delete item.dataset.vatsInert;
        }
      });
    };
  }, [vatsActive]);

  const toggleVats = useCallback(() => {
    if (vatsActive) {
      exitVats();
      return;
    }
    enterVats("toggle");
  }, [enterVats, exitVats, vatsActive]);

  /* Escape and V are handled at the document level so they work from any
     target. Escape is ignored while a native dialog owns the keystroke. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) {
        return;
      }

      if (event.key === "Escape") {
        const dialogOpen = Boolean(
          document.querySelector<HTMLDialogElement>("dialog[open]"),
        );
        if (!vatsActive || dialogOpen) return;
        event.preventDefault();
        exitVats();
        return;
      }

      if (
        event.key.toLowerCase() !== "v" ||
        event.repeat ||
        isTypingTarget(event.target)
      ) {
        return;
      }

      if (
        document.querySelector("dialog[open]") ||
        document.body.classList.contains("is-locked") ||
        document.documentElement.classList.contains("is-booting")
      ) {
        return;
      }

      event.preventDefault();
      if (vatsActive) exitVats();
      else enterVats("shortcut");
    };

    document.addEventListener("keydown", onKeyDown, { capture: true });
    return () => document.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [enterVats, exitVats, vatsActive]);

  const handleVatsEnter = useCallback(
    (projectId: string, partName: "head" | "torso" = "head") => {
      if (!vatsActive) return;
      const project = allProjects.find((item) => item.id === projectId);
      const part = project?.vats?.[partName];
      if (!project || !part) {
        setVatsStatus(defaultVatsStatus);
        return;
      }

      setVatsStatus(
        `TARGET // ${project.title.toUpperCase()} // ${partName.toUpperCase()} — ${part.label.toUpperCase()} // ${part.chance}% TO HIT`,
      );
    },
    [defaultVatsStatus, vatsActive],
  );

  const handleVatsLeave = useCallback(() => {
    if (!vatsActive) return;
    setVatsStatus(defaultVatsStatus);
  }, [defaultVatsStatus, vatsActive]);

  const handleVatsTarget = useCallback(
    (projectId: string, trigger: HTMLElement) => {
      if (!vatsActive || vatsOpeningRef.current) return;

      const card = trigger.closest("[data-project]");
      const fallback =
        card?.querySelector<HTMLElement>(".project-hit") ??
        document.querySelector<HTMLElement>("[data-vats-toggle]");

      vatsOpeningRef.current = true;
      setVatsHitId(projectId);

      const finish = () => {
        vatsTimerRef.current = 0;
        vatsOpeningRef.current = false;
        setVatsHitId(null);
        exitVats({ restoreFocus: false, silent: true });
        openProject(projectId, fallback);
      };

      if (prefersReducedMotion()) {
        finish();
      } else {
        vatsTimerRef.current = window.setTimeout(finish, 160);
      }
    },
    [exitVats, openProject, vatsActive],
  );

  const handleFilterChange = (nextFilter: FilterId) => {
    setFilter(nextFilter);
  };

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <BootOverlay />
      <TerminalFrame />
      <div className="crt" aria-hidden="true">
        <span className="crt-sweep" />
        <span className="crt-noise" />
      </div>
      <ScrollProgress />

      <Header activeSection={activeSection} nudgeSignal={nudgeSignal} />

      <main id="main" tabIndex={-1}>
        <Hero
          onOpenProject={openProject}
          onOpenLog={openLog}
          onSoundNudge={nudgeSound}
        />
        <Marquee />
        <Work
          projects={allProjects}
          filter={filter}
          onFilterChange={handleFilterChange}
          vatsActive={vatsActive}
          vatsHitId={vatsHitId}
          onToggleVats={toggleVats}
          onOpenProject={openProject}
          onVatsTarget={handleVatsTarget}
          onVatsEnter={handleVatsEnter}
          onVatsLeave={handleVatsLeave}
        />
        <About />
        <Devlog openRequest={devlogRequest} />
        <Contact request={contactRequest} />
      </main>

      <Footer />

      <EasterEggs />

      <PipCursor vatsActive={vatsActive} />
      <TargetCursor vatsActive={vatsActive} />

      {vatsActive ? (
        <VatsOverlay
          count={vatsCount}
          status={vatsStatus}
          liveMessage={vatsLive}
          onExit={() => exitVats()}
        />
      ) : null}

      <CaseStudyDialog
        project={caseStudy?.project ?? null}
        trigger={caseStudy?.trigger ?? null}
        onClose={closeProject}
        onAskAboutProject={askAboutProject}
      />
    </>
  );
}
