import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { devlogEntries } from "../data/devlog";
import { easterEggs } from "../data/easterEggs";
import { sound } from "../lib/audio";
import { pad2 } from "../lib/dom";
import { openEasterEggTerminal } from "../lib/easterEggs";
import { useDiscoveredEggs } from "../lib/hooks";
import { CareerMap } from "./CareerMap";
import { OptionsPanel } from "./OptionsPanel";
import { RadGauge, type RadGaugeHandle } from "./RadGauge";
import { RadioPanel } from "./RadioPanel";

interface PlayerCardProps {
  onOpenProject: (projectId: string, trigger: HTMLElement) => void;
  onOpenLog: (logId: string) => void;
  onSoundNudge: () => void;
}

type PipTabId = "stat" | "inv" | "data" | "map" | "radio" | "options";

const pipTabs: Array<{ id: PipTabId; label: string; panelId: string }> = [
  { id: "stat", label: "STAT", panelId: "pip-panel-stat" },
  { id: "inv", label: "INV", panelId: "pip-panel-inv" },
  { id: "data", label: "DATA", panelId: "pip-panel-data" },
  { id: "map", label: "MAP", panelId: "pip-panel-map" },
  { id: "radio", label: "RADIO", panelId: "pip-panel-radio" },
  { id: "options", label: "OPTIONS", panelId: "pip-panel-options" },
];

/* The gauge reacts across the card, while the Geiger clicks only start when
   the pointer is right next to the RAD bar. Both are measured from the bar's
   edge, not its centre, so the horizontal strip has a natural hit zone. */
const RAD_GAUGE_RADIUS = 240;
const GEIGER_RADIUS = 80;

const distanceToRect = (
  rect: DOMRect,
  x: number,
  y: number,
): number => {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  return Math.hypot(dx, dy);
};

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

export function PlayerCard({
  onOpenProject,
  onOpenLog,
  onSoundNudge,
}: PlayerCardProps) {
  const [activeTab, setActiveTab] = useState<PipTabId>("stat");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const radMeterRef = useRef<HTMLDivElement>(null);
  const radGaugeRef = useRef<RadGaugeHandle>(null);
  const discoveredEggs = useDiscoveredEggs();
  const discoveredEggCount = easterEggs.filter((egg) =>
    discoveredEggs.has(egg.id),
  ).length;

  const activateTab = (tabId: PipTabId, moveFocus = false) => {
    sound.geigerStop();
    radGaugeRef.current?.setProximity(0);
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

  /* Geiger counter: the gauge rises as the pointer nears the RAD bar, while
     the clicks only start when it is right next to it. Audio rests after a
     couple of seconds without movement. Both stop while scrolling, during the
     boot, or with a dialog open. */
  useEffect(() => {
    const radMeter = radMeterRef.current;
    if (!radMeter) return;

    let lastMove = 0;
    let holdTimer = 0;
    let moveFrame = 0;
    let pendingMove: PointerEvent | null = null;

    const resetGauge = () => radGaugeRef.current?.setProximity(0);

    /* Reuse one timeout instead of clearing and recreating it on every
       pointer move. */
    const scheduleGeigerStop = () => {
      lastMove = performance.now();
      if (holdTimer) return;

      const check = () => {
        const idle = performance.now() - lastMove;
        if (idle >= 2400) {
          holdTimer = 0;
          sound.geigerStop();
        } else {
          holdTimer = window.setTimeout(check, 2400 - idle);
        }
      };

      holdTimer = window.setTimeout(check, 2400);
    };

    const measureNow = (event: PointerEvent) => {
      if (
        document.documentElement.classList.contains("is-booting") ||
        document.body.classList.contains("is-modal-open")
      ) {
        sound.geigerStop();
        resetGauge();
        return;
      }

      const rect = radMeter.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        sound.geigerStop();
        resetGauge();
        return;
      }

      const distance = distanceToRect(rect, event.clientX, event.clientY);
      const gaugeIntensity =
        distance >= RAD_GAUGE_RADIUS
          ? 0
          : Math.pow(1 - distance / RAD_GAUGE_RADIUS, 1.35);
      radGaugeRef.current?.setProximity(gaugeIntensity);

      if (!sound.isEnabled()) {
        sound.geigerStop();
        return;
      }

      if (distance >= GEIGER_RADIUS) {
        sound.geigerStop();
        return;
      }

      const intensity = Math.pow(1 - distance / GEIGER_RADIUS, 1.35);
      sound.geiger(intensity);
      scheduleGeigerStop();
    };

    /* Coalesce high-frequency mouse input into one measurement per frame. */
    const measure = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      pendingMove = event;
      if (moveFrame) return;

      moveFrame = window.requestAnimationFrame(() => {
        moveFrame = 0;
        const next = pendingMove;
        pendingMove = null;
        if (next) measureNow(next);
      });
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "touch") measure(event);
    };
    const onScroll = () => {
      sound.geigerStop();
      resetGauge();
    };
    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) {
        sound.geigerStop();
        resetGauge();
      }
    };
    const onBlur = () => {
      sound.geigerStop();
      resetGauge();
    };
    const onPageHide = () => {
      sound.geigerStop();
      resetGauge();
    };

    window.addEventListener("pointermove", measure, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerout", onPointerOut);
    window.addEventListener("blur", onBlur);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      if (moveFrame) window.cancelAnimationFrame(moveFrame);
      pendingMove = null;
      window.clearTimeout(holdTimer);
      sound.geigerStop();
      resetGauge();
      window.removeEventListener("pointermove", measure);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, []);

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
            <RadGauge ref={radGaugeRef} />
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

        <section className="pip-block" aria-labelledby="pip-data-morale">
          <div className="pip-block-head">
            <h3 className="pip-block-title mono" id="pip-data-morale">
              Morale archive
            </h3>
            <span className="pip-block-meta mono">
              {pad2(discoveredEggCount)} / {pad2(easterEggs.length)}
            </span>
          </div>
          <button
            className="pip-data-log pip-data-log--button"
            type="button"
            aria-haspopup="dialog"
            onClick={openEasterEggTerminal}
          >
            <span className="pip-data-log-id mono">SECRET</span>
            <span className="pip-data-log-title">
              Vault-Tec morale subroutine
            </span>
            <span className="pip-data-log-tag mono">OPEN</span>
          </button>
          <p className="pip-morale-note mono">
            Holotapes, companion reactions and one very lucky lottery winner.
          </p>
        </section>
      </div>

      <CareerMap
        hidden={activeTab !== "map"}
        onOpenProject={onOpenProject}
      />

      <RadioPanel hidden={activeTab !== "radio"} onSoundNudge={onSoundNudge} />

      <OptionsPanel hidden={activeTab !== "options"} />

      <div className="player-foot mono">
        <span>VAULT-TEC // C# · UNREAL · GODOT</span>
        <span className="player-foot-accent">open comms</span>
      </div>
    </aside>
  );
}
