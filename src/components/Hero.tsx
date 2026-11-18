import { HeroCanvas } from "./HeroCanvas";
import { PlayerCard } from "./PlayerCard";

interface HeroProps {
  activeSection: string;
  onOpenProject: (projectId: string, trigger: HTMLElement) => void;
  onOpenLog: (logId: string) => void;
  onSoundNudge: () => void;
}

export function Hero({
  activeSection,
  onOpenProject,
  onOpenLog,
  onSoundNudge,
}: HeroProps) {
  return (
    <section className="hero" id="top">
      <HeroCanvas />
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />

      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="hero-kicker mono">
            <span>Vault 01 // resident</span>
            <span className="hero-kicker-line" aria-hidden="true" />
            <span>Unity · XR · C#</span>
          </div>

          <p className="status-pill">
            <span className="status-dot" aria-hidden="true" />
            Unity XR Developer at Youbiquo
          </p>

          <h1 className="hero-title">
            Gameplay code.
            <br />
            <span className="accent">XR systems.</span>
            <br />
            Player first.
          </h1>

          <p className="hero-lead">
            I'm Adriano, a game developer based in Ascea, Italy. I've worked as
            a game developer at Miniclip and Spicy Sparks, and I now build
            Unity XR experiences at Youbiquo. C#, Unity, Unreal Engine, Godot —
            with a soft spot for systems that make the next idea faster to test.
          </p>

          <div className="hero-actions">
            <a className="btn btn--primary" href="#work">
              View selected work
              <svg
                className="icon"
                viewBox="0 0 16 16"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <a className="btn btn--ghost" href="#about">
              More about me
            </a>
          </div>

          <dl className="hero-stats">
            <div>
              <dt>Resident since</dt>
              <dd>2022</dd>
            </div>
            <div>
              <dt>Engines in loadout</dt>
              <dd>03</dd>
            </div>
            <div>
              <dt>Vault location</dt>
              <dd>Ascea</dd>
            </div>
          </dl>
        </div>

        <PlayerCard
          activeSection={activeSection}
          onOpenProject={onOpenProject}
          onOpenLog={onOpenLog}
          onSoundNudge={onSoundNudge}
        />
      </div>

      <a className="scroll-cue" href="#work">
        <span className="mono">Scroll</span>
        <span className="scroll-line" aria-hidden="true" />
      </a>
    </section>
  );
}
