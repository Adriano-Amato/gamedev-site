import { useState } from "react";
import { careerRoute } from "../data/careerRoute";

interface CareerMapProps {
  hidden: boolean;
  onOpenProject: (projectId: string, trigger: HTMLElement) => void;
}

const italyPath =
  "M96 46 L120 40 L145 36 L170 34 L195 36 L220 34 L242 38 L250 46 " +
  "L252 58 L246 70 L252 82 L264 94 L278 106 L292 118 L306 128 L316 136 " +
  "L310 144 L298 150 L288 158 L276 168 L264 178 L252 188 L244 198 L238 206 " +
  "L232 212 L226 206 L228 196 L232 186 L235 176 L235 164 " +
  "L225 150 L218 140 L210 130 L200 120 L188 110 L175 100 L160 92 L148 86 L140 78 " +
  "L128 72 L115 66 L104 58 L98 52 Z";

const sicilyPath = "M194 212 L214 210 L230 216 L234 224 L222 229 L204 226 L192 220 Z";

const sardiniaPath = "M88 130 L102 132 L108 144 L102 158 L92 168 L82 160 L80 144 Z";

const corsicaPath = "M92 106 L102 108 L104 118 L98 124 L90 118 Z";

const routePath =
  "M235 164 C231 160 228 155 225 150 C205 130 165 95 140 78 " +
  "C153 71 170 66 190 70 C207 93 220 120 232 142";

export function CareerMap({ hidden, onOpenProject }: CareerMapProps) {
  const [selectedStopId, setSelectedStopId] = useState(
    () =>
      careerRoute.find((stop) => stop.kind === "current")?.id ??
      careerRoute[0].id,
  );

  const selectedStop =
    careerRoute.find((stop) => stop.id === selectedStopId) ?? careerRoute[0];

  return (
    <div
      className="pip-panel pip-panel--sheet pip-panel--map"
      id="pip-panel-map"
      role="tabpanel"
      aria-labelledby="pip-tab-map"
      tabIndex={0}
      hidden={hidden}
    >
      <div className="pip-map-head mono">
        <span className="pip-map-status">
          ROUTE {selectedStop.step}/05 // {selectedStop.place.toUpperCase()}
        </span>
        <span className="pip-map-coords" aria-hidden="true">
          {selectedStop.coords}
        </span>
      </div>

      <div className="pip-map">
        <svg
          className="pip-map-art"
          viewBox="0 0 400 230"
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
            <marker
              id="pipMapArrow"
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="5"
              markerHeight="5"
              orient="auto"
            >
              <path d="M0 0 L8 4 L0 8 Z" fill="var(--amber)" />
            </marker>
          </defs>

          <rect width="400" height="230" fill="url(#pipMapGrid)" />
          <rect width="400" height="230" fill="url(#pipMapGlow)" />

          <path className="map-coast" d={corsicaPath} />
          <path className="map-coast" d={sardiniaPath} />
          <path className="map-coast" d={sicilyPath} />
          <path className="map-coast map-coast--main" d={italyPath} />

          <path
            className="map-contour"
            d="M-10 198C50 170 95 190 145 160S235 120 300 140S365 155 410 130"
          />
          <path
            className="map-contour"
            d="M-10 158C45 135 90 155 135 125S225 85 285 110S360 120 410 95"
          />
          <path className="map-river" d="M150 62C180 54 210 60 245 52" />

          <g className="map-region-labels">
            <text className="map-region-label" x="158" y="96" textAnchor="middle">
              LIGURIA
            </text>
            <text className="map-region-label" x="262" y="188" textAnchor="middle">
              CAMPANIA
            </text>
            <text className="map-region-label" x="212" y="222" textAnchor="middle">
              SICILY
            </text>
          </g>

          <path className="map-route-glow" d={routePath} />
          <path
            className="map-route-line"
            d={routePath}
            markerEnd="url(#pipMapArrow)"
          />

          <g className="map-compass" transform="translate(362 44)">
            <path className="map-compass-needle" d="M0 -13 L4 0 L0 3 L-4 0 Z" />
            <path d="M0 13 L4 0 L0 -3 L-4 0 Z" />
            <text className="map-compass-label" x="0" y="-18" textAnchor="middle">
              N
            </text>
          </g>

          <g className="map-scale" transform="translate(24 210)">
            <path d="M0 0h22M0 -3v6M22 -3v6" />
            <text className="map-scale-label" x="11" y="-7" textAnchor="middle">
              100 KM
            </text>
          </g>
        </svg>

        {careerRoute.map((stop) => {
          const selected = stop.id === selectedStop.id;
          return (
            <button
              key={stop.id}
              className={`map-marker map-marker--${stop.kind}`}
              type="button"
              style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
              data-label={stop.labelSide}
              aria-pressed={selected}
              aria-controls="pip-map-dossier"
              aria-label={`Open dossier: stop ${stop.step}, ${stop.place} — ${stop.role} at ${stop.org}`}
              onClick={() => setSelectedStopId(stop.id)}
            >
              <span className="map-pin" aria-hidden="true" />
              <span className="map-label mono">
                <span className="map-label-step">{stop.step}</span>
                <span className="map-label-place">{stop.mapLabel}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="pip-map-legend mono">
        <span>
          <i className="pip-map-line" aria-hidden="true" /> Route
        </span>
        <span>
          <i className="pip-map-dot pip-map-dot--home" aria-hidden="true" /> Home
        </span>
        <span>
          <i className="pip-map-dot pip-map-dot--current" aria-hidden="true" />{" "}
          Current
        </span>
        <span className="pip-map-hint">Select a stop</span>
      </div>

      <article
        className="pip-map-dossier"
        id="pip-map-dossier"
        data-kind={selectedStop.kind}
        aria-live="polite"
      >
        <div className="pip-map-dossier-head mono">
          <span className="pip-map-dossier-step">
            STOP {selectedStop.step} // {selectedStop.region.toUpperCase()}
          </span>
          <span className="pip-map-dossier-status">{selectedStop.status}</span>
        </div>
        <h3 className="pip-map-dossier-place">{selectedStop.place}</h3>
        <p className="pip-map-dossier-role">
          {selectedStop.role} <span>· {selectedStop.org}</span>
        </p>
        <p className="pip-map-dossier-note">{selectedStop.note}</p>
        <div className="pip-map-dossier-foot mono">
          <span className="pip-map-dossier-period">{selectedStop.period}</span>
          {selectedStop.projects?.length ? (
            <span className="pip-map-dossier-projects">
              <span className="pip-map-dossier-projects-label">Dossiers</span>
              {selectedStop.projects.map((project) => (
                <button
                  key={project.id}
                  className="pip-map-project"
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`Open case study: ${project.label}`}
                  onClick={(event) =>
                    onOpenProject(project.id, event.currentTarget)
                  }
                >
                  {project.label}
                </button>
              ))}
            </span>
          ) : null}
        </div>
      </article>
    </div>
  );
}
