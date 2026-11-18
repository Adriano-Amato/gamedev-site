import { useEffect, useMemo, useRef } from "react";
import type { FilterId, Project } from "../types";
import { pad2 } from "../lib/dom";
import { ProjectCard } from "./ProjectCard";

interface WorkProps {
  projects: Project[];
  filter: FilterId;
  onFilterChange: (filter: FilterId) => void;
  vatsActive: boolean;
  vatsHitId: string | null;
  onToggleVats: () => void;
  onOpenProject: (projectId: string, trigger: HTMLElement) => void;
  onVatsTarget: (projectId: string, trigger: HTMLElement) => void;
  onVatsEnter: (projectId: string, part?: "head" | "torso") => void;
  onVatsLeave: () => void;
}

const filterNames: Record<Exclude<FilterId, "all">, string> = {
  studio: "studio projects",
  personal: "personal projects",
  university: "university projects",
};

export function Work({
  projects,
  filter,
  onFilterChange,
  vatsActive,
  vatsHitId,
  onToggleVats,
  onOpenProject,
  onVatsTarget,
  onVatsEnter,
  onVatsLeave,
}: WorkProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const didMountRef = useRef(false);

  const counts = useMemo(
    () => ({
      all: projects.length,
      studio: projects.filter((project) => project.card.status === "studio")
        .length,
      personal: projects.filter(
        (project) => project.card.status === "personal",
      ).length,
      university: projects.filter(
        (project) => project.card.status === "university",
      ).length,
    }),
    [projects],
  );

  const visibleProjects =
    filter === "all"
      ? projects
      : projects.filter((project) => project.card.status === filter);

  const shown = visibleProjects.length;
  const noun = shown === 1 ? "entry" : "entries";
  const filterStatus =
    filter === "all"
      ? `Showing all ${shown} ${noun}`
      : `Showing ${shown} ${noun} — ${filterNames[filter]}`;

  /* Filtered-in cards may not have been observed yet, so reveal them
     immediately, matching the original filter behaviour. */
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    const grid = gridRef.current;
    if (!grid) return;

    grid
      .querySelectorAll<HTMLElement>("[data-project]:not([hidden])")
      .forEach((card) => card.classList.add("is-visible"));
    window.dispatchEvent(new Event("scroll"));
  }, [filter]);

  const filters: Array<{ id: FilterId; label: string }> = [
    { id: "all", label: "All" },
    { id: "studio", label: "Studio" },
    { id: "personal", label: "Personal" },
    { id: "university", label: "University" },
  ];

  return (
    <section className="section work" id="work">
      <div className="container">
        <header className="section-head reveal">
          <div>
            <p className="eyebrow">
              01 <span>/</span> Quest log
            </p>
            <h2 className="section-title">
              Studio work.
              <br />
              <span className="muted">Personal builds.</span>
            </h2>
          </div>
          <p className="section-aside mono">
            {pad2(projects.length)} entries
            <br />
            2020 — 2025
          </p>
        </header>

        <div className="work-toolbar reveal">
          <div className="filters" role="group" aria-label="Filter work by type">
            {filters.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  className={`filter${active ? " is-active" : ""}`}
                  type="button"
                  data-filter={item.id}
                  aria-pressed={active}
                  onClick={() => onFilterChange(item.id)}
                >
                  {item.label} <span>{pad2(counts[item.id])}</span>
                </button>
              );
            })}
          </div>
          <div className="work-toolbar-side">
            <p
              className="filter-status mono"
              role="status"
              data-filter-status
            >
              {filterStatus}
            </p>
            <button
              className={`vats-toggle${vatsActive ? " is-active" : ""}`}
              type="button"
              data-vats-toggle
              aria-pressed={vatsActive}
              aria-keyshortcuts="V"
              aria-controls="workGrid"
              aria-label={
                vatsActive
                  ? "Exit V.A.T.S. targeting mode"
                  : "Enter V.A.T.S. targeting mode"
              }
              title="V.A.T.S. targeting (V)"
              onClick={onToggleVats}
            >
              <span className="vats-toggle-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" focusable="false">
                  <circle
                    cx="12"
                    cy="12"
                    r="7.4"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeDasharray="2 2.6"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="2.6"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    opacity="0.7"
                  />
                  <path
                    d="M12 2v4.1M12 17.9V22M2 12h4.1M17.9 12H22"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="12" r="0.9" fill="currentColor" />
                </svg>
              </span>
              <span className="vats-toggle-text">
                <span className="vats-toggle-name">V.A.T.S.</span>
                <span className="vats-toggle-sub mono">target lock</span>
              </span>
              <span className="vats-toggle-key mono" aria-hidden="true">
                V
              </span>
            </button>
          </div>
        </div>

        <div className="work-grid" id="workGrid" ref={gridRef} data-work-grid>
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              visible={
                filter === "all" || project.card.status === filter
              }
              vatsActive={vatsActive}
              vatsHit={vatsHitId === project.id}
              onOpenProject={onOpenProject}
              onVatsTarget={onVatsTarget}
              onVatsEnter={onVatsEnter}
              onVatsLeave={onVatsLeave}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
