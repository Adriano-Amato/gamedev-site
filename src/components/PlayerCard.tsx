import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { devlogEntries } from "../data/devlog";
import { sound } from "../lib/audio";
import { scrollToSection } from "../lib/dom";
import { RadioPanel } from "./RadioPanel";

interface PlayerCardProps {
  activeSection: string;
  onOpenProject: (projectId: string, trigger: HTMLElement) => void;
  onOpenLog: (logId: string) => void;
  onSoundNudge: () => void;
}

type PipTabId = "stat" | "inv" | "data" | "map" | "radio";

const pipTabs: Array<{ id: PipTabId; label: string; panelId: string }> = [
  { id: "stat", label: "STAT", panelId: "pip-panel-stat" },
  { id: "inv", label: "INV", panelId: "pip-panel-inv" },
  { id: "data", label: "DATA", panelId: "pip-panel-data" },
  { id: "map", label: "MAP", panelId: "pip-panel-map" },
  { id: "radio", label: "RADIO", panelId: "pip-panel-radio" },
];

const skills = [
  { name: "Unity / C#", value: "92%", label: "primary" },
  { name: "Unreal Engine", value: "30%", label: "starter" },
  { name: "Godot", value: "25%", label: "starter" },
];

const tools = [
  {
    glyph: "U",
    name: "Unity / C#",
    rarity: "Primary",
    note: "Engine · gameplay · XR",
    stats: [
      ["Cond", "92%"],
      ["Wt", "3.2"],
      ["Val", "1,200"],
    ],
    condition: "92%",
  },
  {
    glyph: "UE",
    name: "Unreal Engine",
    rarity: "Starter",
    note: "Engine · prototyping",
    stats: [
      ["Cond", "30%"],
      ["Wt", "5.8"],
      ["Val", "640"],
    ],
    condition: "30%",
  },
  {
    glyph: "G",
    name: "Godot",
    rarity: "Starter",
    note: "Engine · 2D · tools",
    stats: [
      ["Cond", "25%"],
      ["Wt", "2.1"],
      ["Val", "420"],
    ],
    condition: "25%",
  },
  {
    glyph: "GIT",
    name: "Git",
    rarity: "Maintained",
    note: "Version control · tooling",
    stats: [
      ["Cond", "88%"],
      ["Wt", "1.0"],
      ["Val", "300"],
    ],
    condition: "88%",
  },
  {
    glyph: "XR",
    name: "XR Toolkit",
    rarity: "Active",
    note: "Unity XR · current quest",
    stats: [
      ["Cond", "76%"],
      ["Wt", "2.4"],
      ["Val", "850"],
    ],
    condition: "76%",
  },
];

interface LootItem {
  name: string;
  rarity: string;
  tier: string;
  meta: string;
  value: string;
  href?: string;
  projectId?: string;
  ariaLabel: string;
}

const loot: LootItem[] = [
  {
    name: "Gladiator Imperium",
    rarity: "★★★",
    tier: "legendary",
    meta: "Legendary · Studio · 2025",
    value: "2,400c",
    href: "https://apps.apple.com/app/gladiator-imperium/id6745550481",
    ariaLabel: "Open Gladiator Imperium on the App Store",
  },
  {
    name: "Baseball Home Run",
    rarity: "★★",
    tier: "epic",
    meta: "Epic · Studio · 2022–24",
    value: "1,900c",
    href: "https://www.youtube.com/watch?v=YI7q1x0HCAM",
    ariaLabel: "Watch the Baseball Home Run trailer on YouTube",
  },
  {
    name: "BBall Shootout",
    rarity: "★★",
    tier: "rare",
    meta: "Rare · Personal · 2025",
    value: "900c",
    projectId: "bball-shootout",
    ariaLabel: "Open case study: BBall Shootout",
  },
  {
    name: "Tower of Color",
    rarity: "★",
    tier: "rare",
    meta: "Rare · Personal · 2023",
    value: "750c",
    projectId: "tower-of-color",
    ariaLabel: "Open case study: Tower of Color",
  },
  {
    name: "Clumsy Spaceships",
    rarity: "★",
    tier: "uncommon",
    meta: "Uncommon · Prototype · Unity",
    value: "350c",
    projectId: "clumsy-spaceships",
    ariaLabel: "Open case study: Clumsy Spaceships",
  },
  {
    name: "MedQueue",
    rarity: "·",
    tier: "common",
    meta: "Common · University · 2020–21",
    value: "200c",
    projectId: "medqueue",
    ariaLabel: "Open case study: MedQueue",
  },
];

const career = [
  {
    year: "2018",
    title: "Technical diploma · 95/100",
    detail: "Computer Science, University of Salerno",
  },
  {
    year: "2022",
    title: "Game Developer at Miniclip",
    detail: "Genova · commercial studio development",
  },
  {
    year: "2024",
    title: "Game Developer at Spicy Sparks",
    detail: "Games and mobile apps with an Italian studio",
  },
  {
    year: "2026",
    title: "Unity XR Developer at Youbiquo",
    detail: "Unity XR for wearable AR/XR hardware",
  },
];

const mapMarkers = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "devlog", label: "Devlog" },
  { id: "contact", label: "Contact" },
];

export function PlayerCard({
  activeSection,
  onOpenProject,
  onOpenLog,
  onSoundNudge,
}: PlayerCardProps) {
  const [activeTab, setActiveTab] = useState<PipTabId>("stat");
  const [mapStatus, setMapStatus] = useState("SELECT DESTINATION");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const radMeterRef = useRef<HTMLDivElement>(null);

  const activateTab = (tabId: PipTabId, moveFocus = false) => {
    sound.geigerStop();
    setActiveTab(tabId);

    if (moveFocus) {
      window.requestAnimationFrame(() => {
        const index = pipTabs.findIndex((tab) => tab.id === tabId);
        tabRefs.current[index]?.focus();
      });
    }
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    tabId: PipTabId,
  ) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const index = pipTabs.findIndex((tab) => tab.id === tabId);
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % pipTabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + pipTabs.length) % pipTabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = pipTabs.length - 1;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    sound.tab();
    activateTab(pipTabs[nextIndex].id, true);
  };

  /* Geiger counter: the closer the pointer to the RAD meter, the faster the
     clicks. It rests after a couple of seconds without movement, and stops
     while scrolling, during the boot, or with a dialog open. */
  useEffect(() => {
    const radMeter = radMeterRef.current;
    if (!radMeter) return;

    let lastMove = 0;
    let holdTimer = 0;

    const measure = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      if (!sound.isEnabled()) {
        sound.geigerStop();
        return;
      }

      if (
        document.documentElement.classList.contains("is-booting") ||
        document.body.classList.contains("is-modal-open")
      ) {
        sound.geigerStop();
        return;
      }

      const rect = radMeter.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        sound.geigerStop();
        return;
      }

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distance = Math.hypot(
        event.clientX - centerX,
        event.clientY - centerY,
      );
      const radius = Math.min(
        400,
        Math.max(
          190,
          Math.min(window.innerWidth, window.innerHeight) * 0.42,
        ),
      );

      if (distance >= radius) {
        sound.geigerStop();
        return;
      }

      const intensity = Math.pow(1 - distance / radius, 1.35);
      sound.geiger(intensity);

      lastMove = performance.now();
      window.clearTimeout(holdTimer);
      holdTimer = window.setTimeout(() => {
        if (performance.now() - lastMove >= 2400) sound.geigerStop();
      }, 2400);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "touch") measure(event);
    };
    const onScroll = () => sound.geigerStop();
    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) sound.geigerStop();
    };
    const onBlur = () => sound.geigerStop();
    const onPageHide = () => sound.geigerStop();

    window.addEventListener("pointermove", measure, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerout", onPointerOut);
    window.addEventListener("blur", onBlur);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      window.clearTimeout(holdTimer);
      sound.geigerStop();
      window.removeEventListener("pointermove", measure);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, []);

  const handleFastTravel = (
    event: MouseEvent<HTMLAnchorElement>,
    targetId: string,
    label: string,
  ) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (!document.getElementById(targetId)) return;
    event.preventDefault();

    setMapStatus(`FAST TRAVEL // ${label.toUpperCase()}`);
    scrollToSection(targetId);
  };

  const handleQuickLog = (
    event: MouseEvent<HTMLAnchorElement>,
    logId: string,
  ) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    onOpenLog(logId);
  };

  return (
    <aside className="player-card" aria-label="Player profile">
      <span className="hud-corners" aria-hidden="true" />
      <div className="pip-tabs mono" role="tablist" aria-label="Pip-Boy sections">
        {pipTabs.map((tab, index) => {
          const selected = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              className={`pip-tab${selected ? " is-active" : ""}`}
              id={`pip-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={tab.panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => activateTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div className="player-bar">
        <span className="player-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="mono player-bar-label">PIP-BOY 3000 // AA-01</span>
        <span className="player-online">
          <i aria-hidden="true" /> linked
        </span>
      </div>

      <div
        className="pip-panel pip-panel--stat"
        id="pip-panel-stat"
        role="tabpanel"
        aria-labelledby="pip-tab-stat"
        tabIndex={0}
        hidden={activeTab !== "stat"}
      >
        <div className="player-body">
          <div className="player-avatar">
            <img
              src="assets/img/avatar.svg"
              alt="Adriano Amato's player sigil: a geometric letter A inside an orbit ring"
              width="128"
              height="128"
            />
          </div>
          <div className="player-id">
            <p className="player-name">Adriano Amato</p>
            <p className="player-class mono">game developer / unity xr</p>
            <p className="player-location mono">
              Ascea, IT · UTC+1 · since 2022
            </p>
          </div>
        </div>

        <div className="player-skills">
          {skills.map((skill) => (
            <div className="skill" key={skill.name}>
              <span className="skill-name mono">{skill.name}</span>
              <span className="skill-track">
                <span
                  className="skill-fill"
                  style={{ "--value": skill.value } as CSSProperties}
                />
              </span>
              <span className="skill-value mono">{skill.label}</span>
            </div>
          ))}
        </div>

        <dl className="vitals" aria-label="Operator vitals">
          <div className="vital">
            <div className="vital-head mono">
              <dt>HP</dt>
              <dd>100/100</dd>
            </div>
            <span className="vital-track" aria-hidden="true">
              <span
                className="vital-fill"
                style={{ "--value": "100%" } as CSSProperties}
              />
            </span>
          </div>
          <div className="vital vital--rad" ref={radMeterRef} data-rad-meter>
            <div className="vital-head mono">
              <dt>RAD</dt>
              <dd>014</dd>
            </div>
            <span className="vital-track" aria-hidden="true">
              <span
                className="vital-fill"
                style={{ "--value": "14%" } as CSSProperties}
              />
            </span>
          </div>
          <div className="vital vital--ap">
            <div className="vital-head mono">
              <dt>AP</dt>
              <dd>086</dd>
            </div>
            <span className="vital-track" aria-hidden="true">
              <span
                className="vital-fill"
                style={{ "--value": "86%" } as CSSProperties}
              />
            </span>
          </div>
        </dl>

        <div className="player-quest">
          <div className="quest-top">
            <span className="mono quest-label">ACTIVE QUEST</span>
            <span className="mono quest-pct">ACTIVE</span>
          </div>
          <p className="quest-name">
            Unity XR Developer <span>— Youbiquo</span>
          </p>
          <ul className="quest-tags mono" aria-label="Focus areas">
            <li>Unity</li>
            <li>XR</li>
            <li>C#</li>
          </ul>
          <div className="quest-foot mono">
            <span>APR 2026</span>
            <span>PRESENT</span>
          </div>
        </div>
      </div>

      <div
        className="pip-panel pip-panel--sheet"
        id="pip-panel-inv"
        role="tabpanel"
        aria-labelledby="pip-tab-inv"
        tabIndex={0}
        hidden={activeTab !== "inv"}
      >
        <div className="pip-readout mono">
          <span>Carry weight</span>
          <span>
            <b>14.5</b> / 75.0
          </span>
        </div>

        <section className="pip-block" aria-labelledby="pip-inv-tools">
          <div className="pip-block-head">
            <h3 className="pip-block-title mono" id="pip-inv-tools">
              Tools
            </h3>
            <span className="pip-block-meta mono">05 equipped</span>
          </div>
          <ul className="pip-inventory">
            {tools.map((tool) => (
              <li className="pip-item" key={tool.name}>
                <span className="pip-item-glyph mono" aria-hidden="true">
                  {tool.glyph}
                </span>
                <div className="pip-item-body">
                  <div className="pip-item-line">
                    <span className="pip-item-name">{tool.name}</span>
                    <span className="pip-rarity mono">{tool.rarity}</span>
                  </div>
                  <p className="pip-item-note mono">{tool.note}</p>
                  <dl className="pip-item-stats mono">
                    {tool.stats.map(([term, value]) => (
                      <div key={term}>
                        <dt>{term}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <span className="pip-condition" aria-hidden="true">
                    <i
                      style={
                        { "--value": tool.condition } as CSSProperties
                      }
                    />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="pip-block" aria-labelledby="pip-inv-loot">
          <div className="pip-block-head">
            <h3 className="pip-block-title mono" id="pip-inv-loot">
              Loot
            </h3>
            <span className="pip-block-meta mono">06 recovered</span>
          </div>
          <ul className="pip-loot-list">
            {loot.map((item) => (
              <li key={item.name}>
                {item.href ? (
                  <a
                    className={`pip-loot pip-loot--${item.tier}`}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.ariaLabel}
                  >
                    <span className="pip-loot-rarity mono" aria-hidden="true">
                      {item.rarity}
                    </span>
                    <span className="pip-loot-body">
                      <span className="pip-loot-name">{item.name}</span>
                      <span className="pip-loot-meta mono">{item.meta}</span>
                    </span>
                    <span className="pip-loot-value mono">{item.value}</span>
                  </a>
                ) : (
                  <button
                    className={`pip-loot pip-loot--${item.tier}`}
                    type="button"
                    onClick={(event) =>
                      onOpenProject(item.projectId ?? "", event.currentTarget)
                    }
                    aria-haspopup="dialog"
                    aria-label={item.ariaLabel}
                  >
                    <span className="pip-loot-rarity mono" aria-hidden="true">
                      {item.rarity}
                    </span>
                    <span className="pip-loot-body">
                      <span className="pip-loot-name">{item.name}</span>
                      <span className="pip-loot-meta mono">{item.meta}</span>
                    </span>
                    <span className="pip-loot-value mono">{item.value}</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div
        className="pip-panel pip-panel--sheet"
        id="pip-panel-data"
        role="tabpanel"
        aria-labelledby="pip-tab-data"
        tabIndex={0}
        hidden={activeTab !== "data"}
      >
        <div className="pip-readout mono">
          <span>Resident archive</span>
          <span>04 nodes · 07 entries</span>
        </div>

        <section className="pip-block" aria-labelledby="pip-data-career">
          <div className="pip-block-head">
            <h3 className="pip-block-title mono" id="pip-data-career">
              Career timeline
            </h3>
            <span className="pip-block-meta mono">2018 — 2026</span>
          </div>
          <ol className="pip-timeline">
            {career.map((entry) => (
              <li key={entry.year}>
                <span className="pip-timeline-year mono">{entry.year}</span>
                <div>
                  <p className="pip-timeline-title">{entry.title}</p>
                  <p className="pip-timeline-desc mono">{entry.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="pip-block" aria-labelledby="pip-data-devlog">
          <div className="pip-block-head">
            <h3 className="pip-block-title mono" id="pip-data-devlog">
              Devlog entries
            </h3>
            <span className="pip-block-meta mono">07 transmissions</span>
          </div>
          <ul className="pip-data-logs">
            {devlogEntries.map((entry) => (
              <li key={entry.id}>
                <a
                  className="pip-data-log"
                  href={`#${entry.id}`}
                  onClick={(event) => handleQuickLog(event, entry.id)}
                >
                  <span className="pip-data-log-id mono">{entry.label}</span>
                  <span className="pip-data-log-title">{entry.title}</span>
                  <span className="pip-data-log-tag mono">{entry.tag}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div
        className="pip-panel pip-panel--sheet pip-panel--map"
        id="pip-panel-map"
        role="tabpanel"
        aria-labelledby="pip-tab-map"
        tabIndex={0}
        hidden={activeTab !== "map"}
      >
        <div className="pip-map-head mono">
          <span className="pip-map-status" aria-live="polite">
            {mapStatus}
          </span>
          <span className="pip-map-coords" aria-hidden="true">
            36.9°N / 15.2°E
          </span>
        </div>

        <div className="pip-map">
          <svg
            className="pip-map-art"
            viewBox="0 0 400 260"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <pattern
                id="pipMapGrid"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M20 0H0V20"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.08"
                  strokeWidth="0.7"
                />
              </pattern>
              <radialGradient id="pipMapGlow" cx="50%" cy="50%" r="70%">
                <stop
                  offset="0%"
                  style={{ stopColor: "var(--accent)" }}
                  stopOpacity="0.07"
                />
                <stop
                  offset="100%"
                  style={{ stopColor: "var(--accent)" }}
                  stopOpacity="0"
                />
              </radialGradient>
            </defs>
            <rect width="400" height="260" fill="url(#pipMapGrid)" />
            <rect width="400" height="260" fill="url(#pipMapGlow)" />
            <path
              className="map-region"
              d="M32 52 150 30 250 44 350 24 388 110 370 210 280 238 160 224 60 238 20 152Z"
            />
            <path
              className="map-contour"
              d="M-10 216C62 178 102 196 152 168S244 126 310 150S366 172 414 142"
            />
            <path
              className="map-contour"
              d="M-12 178C50 148 96 174 138 142S222 94 284 122S352 128 414 104"
            />
            <path
              className="map-contour"
              d="M-18 112C52 82 94 108 142 78S244 36 306 62S370 72 414 48"
            />
            <path
              className="map-contour"
              d="M-14 60C48 36 88 52 126 34S200 12 260 28S342 34 414 8"
            />
            <path
              className="map-river"
              d="M-10 150C52 142 82 164 126 150S196 120 252 138S338 158 414 134"
            />
            <path
              className="map-road"
              d="M40 230C62 212 62 204 68 188C84 166 148 138 180 120C220 102 250 80 280 60C304 44 344 38 376 42"
            />
            <path
              className="map-road map-road--minor"
              d="M180 120C236 124 292 130 336 135"
            />
            <path
              className="map-road map-road--minor"
              d="M180 120C192 156 200 182 220 203"
            />
            <path
              className="map-road map-road--minor"
              d="M68 188C104 214 154 218 220 203"
            />
            <g className="map-ruins">
              <path d="M58 76h9v9h-9zM70 84h5v5h-5zM84 70h6v6h-6z" />
              <path d="M316 216h9v9h-9zM330 208h6v6h-6zM342 220h5v5h-5z" />
              <path d="M268 148h7v7h-7zM280 154h4v4h-4z" />
            </g>
            <circle className="map-crater" cx="106" cy="100" r="13" />
            <circle className="map-crater" cx="356" cy="192" r="10" />
            <circle className="map-crater" cx="240" cy="210" r="7" />
          </svg>

          {mapMarkers.map((marker) => (
            <a
              key={marker.id}
              className={`map-marker map-marker--${marker.id}`}
              href={`#${marker.id}`}
              data-fast-travel
              data-map-target={marker.id}
              aria-label={`Fast travel to ${marker.label}`}
              aria-current={
                activeSection === marker.id ? "location" : undefined
              }
              onClick={(event) =>
                handleFastTravel(event, marker.id, marker.label)
              }
            >
              <span className="map-pin" aria-hidden="true" />
              <span className="map-label mono">{marker.label}</span>
            </a>
          ))}
          <a
            className="map-marker map-marker--ascea map-marker--home"
            href="#top"
            data-fast-travel
            data-map-target="top"
            aria-label="Fast travel to Ascea, back to top"
            aria-current={activeSection === "top" ? "location" : undefined}
            onClick={(event) => handleFastTravel(event, "top", "Ascea")}
          >
            <span className="map-pin" aria-hidden="true" />
            <span className="map-label mono">Ascea</span>
          </a>
        </div>

        <div className="pip-map-legend mono">
          <span>
            <i className="pip-map-dot" aria-hidden="true" /> Destination
          </span>
          <span>
            <i className="pip-map-dot pip-map-dot--home" aria-hidden="true" />{" "}
            Home
          </span>
          <span className="pip-map-hint">Select a marker</span>
        </div>
      </div>

      <RadioPanel hidden={activeTab !== "radio"} onSoundNudge={onSoundNudge} />

      <div className="player-foot mono">
        <span>VAULT-TEC // C# · UNREAL · GODOT</span>
        <span className="player-foot-accent">open comms</span>
      </div>
    </aside>
  );
}
