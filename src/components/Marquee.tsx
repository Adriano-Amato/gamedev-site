import { Fragment } from "react";

const marqueeItems = [
  "Unity",
  "C#",
  "Unreal Engine",
  "Godot",
  "XR",
  "C",
  "Git",
  "Gameplay systems",
];

export function Marquee() {
  return (
    <div className="marquee" aria-label="Engines and tools I use">
      <div className="marquee-track">
        {[false, true].map((hidden, groupIndex) => (
          <div
            className="marquee-group"
            key={groupIndex}
            aria-hidden={hidden ? "true" : undefined}
          >
            {marqueeItems.map((item) => (
              <Fragment key={item}>
                <span>{item}</span>
                <i aria-hidden={hidden ? "true" : undefined}>☢</i>
              </Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
