export function VatsReticle() {
  return (
    <span className="vats-reticle" aria-hidden="true">
      <svg viewBox="0 0 100 100" focusable="false">
        <circle className="vats-reticle-ring" cx="50" cy="50" r="46" />
        <circle className="vats-reticle-ring2" cx="50" cy="50" r="33" />
        <path className="vats-reticle-ticks" d="M50 1v13M50 86v13M1 50h13M86 50h13" />
        <circle className="vats-reticle-dot" cx="50" cy="50" r="2.1" />
      </svg>
    </span>
  );
}
