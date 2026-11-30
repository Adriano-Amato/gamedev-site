import { useEffect, useRef } from "react";
import type {
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import type { Project } from "../types";
import { sound } from "../lib/audio";
import { VatsReticle } from "./VatsReticle";

interface ProjectCardProps {
  project: Project;
  index: number;
  visible: boolean;
  vatsActive: boolean;
  vatsHit: boolean;
  onOpenProject: (projectId: string, trigger: HTMLElement) => void;
  onVatsTarget: (projectId: string, trigger: HTMLElement) => void;
  onVatsEnter: (projectId: string, part?: "head" | "torso") => void;
  onVatsLeave: () => void;
}

const categoryLabel = {
  studio: "Studio",
  personal: "Personal",
  university: "University",
} as const;

const chanceTier = (chance: number) =>
  chance >= 85 ? "high" : chance >= 65 ? "mid" : "low";

const toolsTagCards = new Set(["tower-of-color", "medqueue"]);

export function ProjectCard({
  project,
  index,
  visible,
  vatsActive,
  vatsHit,
  onOpenProject,
  onVatsTarget,
  onVatsEnter,
  onVatsLeave,
}: ProjectCardProps) {
  const { card } = project;
  const logNumber = String(index + 1).padStart(2, "0");
  const vats = project.vats;
  const cardRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const scanFrameRef = useRef(0);
  const scanPointRef = useRef<{ x: number; y: number } | null>(null);
  const scanningRef = useRef(false);

  /* Reveal-on-scroll adds is-visible imperatively. Keep the hit flash and the
     scanner class out of React's className so a re-render cannot wipe that
     class and hide the card. */
  useEffect(() => {
    cardRef.current?.classList.toggle("is-vats-hit", vatsHit);
  }, [vatsHit]);

  const startScan = () => {
    if (scanningRef.current) return;
    scanningRef.current = true;
    cardRef.current?.classList.add("is-scanning");
  };

  const stopScan = () => {
    if (scanFrameRef.current) {
      window.cancelAnimationFrame(scanFrameRef.current);
      scanFrameRef.current = 0;
    }
    scanPointRef.current = null;
    if (!scanningRef.current) return;
    scanningRef.current = false;
    cardRef.current?.classList.remove("is-scanning");
  };

  const updateScan = (event: ReactPointerEvent<HTMLElement>) => {
    const media = mediaRef.current;
    if (!media) return;

    const rect = media.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
      stopScan();
      return;
    }

    /* Put the first spotlight under the pointer before the class reveals it,
       then throttle the following moves to one write per frame. */
    if (!scanningRef.current) {
      media.style.setProperty("--scan-x", `${x}px`);
      media.style.setProperty("--scan-y", `${y}px`);
      startScan();
      return;
    }

    scanPointRef.current = { x, y };
    if (scanFrameRef.current) return;

    scanFrameRef.current = window.requestAnimationFrame(() => {
      scanFrameRef.current = 0;
      const point = scanPointRef.current;
      if (!point) return;
      media.style.setProperty("--scan-x", `${point.x}px`);
      media.style.setProperty("--scan-y", `${point.y}px`);
    });
  };

  const handlePointerEnter = (event: ReactPointerEvent<HTMLElement>) => {
    if (vatsActive) {
      if ((event.target as Element).closest("[data-vats-target]")) return;
      onVatsEnter(project.id, "head");
      return;
    }

    if (event.pointerType === "touch") return;
    updateScan(event);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (vatsActive || event.pointerType === "touch") return;
    updateScan(event);
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLElement>) => {
    stopScan();
    if (!vatsActive) return;
    if (event.currentTarget.contains(document.activeElement)) return;
    onVatsLeave();
  };

  const handlePointerCancel = () => {
    stopScan();
  };

  /* V.A.T.S. owns the covers while it is open; drop any scanner left on. */
  useEffect(() => {
    if (!vatsActive) return;
    stopScan();
  }, [vatsActive]);

  /* A filtered-out card must not keep the scanner class for its next reveal. */
  useEffect(() => {
    if (visible) return;
    stopScan();
  }, [visible]);

  useEffect(
    () => () => {
      if (scanFrameRef.current) {
        window.cancelAnimationFrame(scanFrameRef.current);
      }
    },
    [],
  );

  const vatsSummary = vats
    ? (["head", "torso"] as const)
        .filter((partName) => vats[partName])
        .map(
          (partName) =>
            `${partName}: ${vats[partName].label}, ${vats[partName].chance} percent`,
        )
        .join(". ")
    : "";

  const handleCardClick = (event: ReactMouseEvent<HTMLElement>) => {
    if (!vatsActive) return;
    if ((event.target as Element).closest("[data-vats-target]")) return;

    const target = event.currentTarget.querySelector<HTMLButtonElement>(
      "[data-vats-target]",
    );
    if (!target) return;

    event.preventDefault();
    event.stopPropagation();
    target.click();
  };

  return (
    <article
      ref={cardRef}
      className={`project project--${card.size} reveal`}
      data-status={card.status}
      data-project={project.id}
      style={
        {
          "--delay": `${(index % 2) * 80}ms`,
        } as CSSProperties
      }
      hidden={!visible}
      onClick={handleCardClick}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerCancel}
    >
      <span className="hud-corners" aria-hidden="true" />
      <div className="project-media media-frame" ref={mediaRef}>
        <img
          className="project-cover"
          src={project.image}
          alt={project.imageAlt}
          width="1200"
          height="675"
          loading="lazy"
          style={
            {
              "--media-focus": project.imageFocus,
            } as CSSProperties
          }
        />
        <span className="project-scan" aria-hidden="true">
          <img
            src={project.image}
            alt=""
            width="1200"
            height="675"
            loading="lazy"
            draggable={false}
            style={
              {
                "--media-focus": project.imageFocus,
              } as CSSProperties
            }
          />
        </span>
        <span className="project-scan-ring" aria-hidden="true" />
        <span className="project-scan-label mono" aria-hidden="true">
          Scan {logNumber} <span>//</span> spectrum
        </span>
        <span className="project-stage mono">Log {logNumber}</span>
        <span className="project-type mono">
          {categoryLabel[card.status]}
        </span>
        <span className="project-cta mono">
          {card.cta} <span aria-hidden="true">↗</span>
        </span>

        {vats && vatsActive ? (
          <button
            className={`vats-target${vatsHit ? " is-hit" : ""}`}
            type="button"
            data-vats-target={project.id}
            style={
              {
                "--vats-stagger": `${index * 40}ms`,
              } as CSSProperties
            }
            aria-haspopup="dialog"
            aria-label={`${project.title}. ${vatsSummary}. Open the case study.`}
            onPointerEnter={(event) => {
              sound.vatsLock();
              if (event.target === event.currentTarget) {
                onVatsEnter(project.id, "head");
              }
            }}
            onPointerLeave={(event) => {
              if (document.activeElement === event.currentTarget) return;
              onVatsLeave();
            }}
            onFocus={() => onVatsEnter(project.id, "head")}
            onBlur={onVatsLeave}
            onClick={(event) =>
              onVatsTarget(project.id, event.currentTarget)
            }
          >
            {(["head", "torso"] as const).map((partName) => {
              const part = vats[partName];
              return (
                <span
                  key={partName}
                  className={`vats-target-part vats-target-part--${partName}`}
                  data-tier={chanceTier(part.chance)}
                  data-vats-part={partName}
                  onPointerEnter={() => onVatsEnter(project.id, partName)}
                >
                  <VatsReticle />
                  <span className="vats-tag mono">
                    <span className="vats-tag-part">
                      {partName.toUpperCase()}
                    </span>
                    <span className="vats-tag-row">
                      <span className="vats-tag-label">{part.label}</span>
                      <span className="vats-chance">{part.chance}%</span>
                    </span>
                  </span>
                </span>
              );
            })}
            <span className="vats-lock mono" aria-hidden="true">
              Target lock // {project.title.toUpperCase()}
            </span>
          </button>
        ) : null}
      </div>

      <div className="project-body">
        <div className="project-top">
          <h3 className="project-title">{project.title}</h3>
          <span className="project-year mono">{card.year}</span>
        </div>
        <p className="project-desc">{card.description}</p>
        <ul
          className="tags"
          aria-label={toolsTagCards.has(project.id) ? "Tools used" : "Focus areas"}
        >
          {card.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <p className="project-meta mono">
          {card.meta.map((item) => (
            <span key={item}>{item}</span>
          ))}
          {card.metaLink ? (
            <a
              className="project-ext"
              href={card.metaLink.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {card.metaLink.label} <span aria-hidden="true">↗</span>
            </a>
          ) : null}
        </p>
      </div>

      {card.hit.kind === "link" ? (
        <a
          className="project-hit"
          href={card.hit.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={card.hit.label}
        />
      ) : (
        <button
          className="project-hit"
          type="button"
          aria-haspopup="dialog"
          aria-label={card.hit.label}
          onClick={(event) => onOpenProject(project.id, event.currentTarget)}
        />
      )}
    </article>
  );
}
