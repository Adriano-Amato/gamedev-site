import type { CSSProperties } from "react";
import {
  aboutCareer,
  aboutIntro,
  aboutParagraphs,
  aboutSkillGroups,
  specialStats,
} from "../data/about";
import { pad2 } from "../lib/dom";

export function About() {
  return (
    <section className="section about" id="about">
      <div className="container">
        <header className="section-head reveal">
          <div>
            <p className="eyebrow">
              02 <span>/</span> Resident file
            </p>
            <h2 className="section-title">
              I build the systems
              <br />
              <span className="accent">behind the game.</span>
            </h2>
          </div>
          <p className="section-aside mono">
            Resident profile
            <br />
            Unity · XR
          </p>
        </header>

        <div className="about-grid">
          <div className="about-visual reveal">
            <div className="portrait-card">
              <span className="hud-corners" aria-hidden="true" />
              <div className="portrait-screen">
                <div className="portrait-stars" aria-hidden="true" />
                <div className="portrait-rings" aria-hidden="true" />
                <div className="portrait-reticle" aria-hidden="true" />
                <img
                  src="assets/img/avatar.svg"
                  alt="Adriano Amato's player sigil: a geometric letter A inside an orbit ring"
                  width="320"
                  height="320"
                />
                <div className="portrait-scanlines" aria-hidden="true" />
                <span className="portrait-badge mono">AA / 01</span>
                <div className="portrait-status mono">
                  <span>
                    <i aria-hidden="true" /> Ascea, IT
                  </span>
                  <span>UTC+1</span>
                </div>
              </div>
              <div className="portrait-plate">
                <p className="mono portrait-id">
                  RESIDENT_01 <span>//</span> ADRIANO AMATO
                </p>
                <dl className="portrait-stats">
                  <div>
                    <dt>Class</dt>
                    <dd>Game developer</dd>
                  </div>
                  <div>
                    <dt>Faction</dt>
                    <dd>Youbiquo</dd>
                  </div>
                  <div>
                    <dt>Server</dt>
                    <dd>UTC+1</dd>
                  </div>
                </dl>
              </div>
              <div className="vault-tag mono" aria-hidden="true">
                <span>☢ Vault-Tec</span>
                <span>Property of Vault 01 · do not remove</span>
              </div>
              <div className="portrait-term mono">
                <span className="term-prompt">&gt;</span> currently_building ={" "}
                <span className="term-string">"Unity XR @ Youbiquo"</span>
                <span className="term-caret" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div
            className="about-copy reveal"
            style={{ "--delay": "100ms" } as CSSProperties}
          >
            <p className="about-intro">{aboutIntro}</p>
            {aboutParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}

            <h3 className="mini-heading mono">Career log</h3>
            <ol className="timeline">
              {aboutCareer.map((entry) => (
                <li key={entry.year}>
                  <span className="timeline-year mono">{entry.year}</span>
                  <div>
                    <p className="timeline-title">{entry.title}</p>
                    <p className="timeline-desc">{entry.detail}</p>
                  </div>
                </li>
              ))}
            </ol>

            <h3 className="mini-heading mono">Loadout</h3>
            <div className="skill-groups">
              {aboutSkillGroups.map((group) => (
                <div className="skill-group" key={group.label}>
                  <p className="skill-group-label mono">{group.label}</p>
                  <ul className="tags">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <h3 className="mini-heading mono">S.P.E.C.I.A.L.</h3>
            <ul
              className="special"
              aria-label="S.P.E.C.I.A.L. attributes, rated out of ten"
            >
              {specialStats.map((stat) => (
                <li
                  key={stat.key}
                  aria-label={`${stat.name}, ${stat.value} out of 10`}
                >
                  <span className="special-key" aria-hidden="true">
                    {stat.key}
                  </span>
                  <span className="special-name mono">{stat.name}</span>
                  <span className="special-track" aria-hidden="true">
                    <span
                      className="special-fill"
                      style={
                        {
                          "--value": `${stat.value * 10}%`,
                        } as CSSProperties
                      }
                    />
                  </span>
                  <span className="special-value mono" aria-hidden="true">
                    {pad2(stat.value)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="special-note">
              Vault-Tec career assessment, self-administered: Perception and
              Intelligence carry the build, Agility keeps the iteration loop
              quick.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
