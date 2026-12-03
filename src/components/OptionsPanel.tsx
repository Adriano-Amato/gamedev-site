import { useState, type CSSProperties } from "react";
import {
  usePhosphorTheme,
  usePreferences,
  useSoundEnabled,
} from "../lib/hooks";
import {
  DEFAULT_PREFERENCES,
  resetPreferences,
  setPreferences,
} from "../lib/preferences";
import {
  PHOSPHOR_THEMES,
  resetPhosphorTheme,
  type PhosphorTheme,
} from "../lib/theme";

interface OptionsPanelProps {
  hidden: boolean;
}

const themeMeta: Record<
  PhosphorTheme,
  { code: string; name: string; description: string }
> = {
  green: { code: "P1", name: "Green", description: "P1 phosphor green" },
  amber: { code: "P3", name: "Amber", description: "P3 phosphor amber" },
  blue: { code: "P4", name: "Blue", description: "P4 phosphor blue" },
};

const percentText = (value: number) => (value <= 0 ? "Off" : `${value}%`);

const sliderStyle = (value: number) =>
  ({ "--pip-value": `${value}%` }) as CSSProperties;

export function OptionsPanel({ hidden }: OptionsPanelProps) {
  const {
    uiVolume,
    radioVolume,
    crtIntensity,
    reducedMotion,
    pipCursor,
    targetCursor,
  } = usePreferences();
  const { theme, setTheme } = usePhosphorTheme();
  const soundEnabled = useSoundEnabled();
  const [status, setStatus] = useState("Preferences save automatically.");

  const atDefaults =
    theme === "green" &&
    uiVolume === DEFAULT_PREFERENCES.uiVolume &&
    radioVolume === DEFAULT_PREFERENCES.radioVolume &&
    crtIntensity === DEFAULT_PREFERENCES.crtIntensity &&
    reducedMotion === DEFAULT_PREFERENCES.reducedMotion &&
    pipCursor === DEFAULT_PREFERENCES.pipCursor &&
    targetCursor === DEFAULT_PREFERENCES.targetCursor;

  const handleReset = () => {
    resetPreferences();
    resetPhosphorTheme();
    setStatus("All preferences reset to defaults.");
  };

  return (
    <div
      className="pip-panel pip-panel--sheet pip-panel--options"
      id="pip-panel-options"
      role="tabpanel"
      aria-labelledby="pip-tab-options"
      tabIndex={0}
      hidden={hidden}
    >
      <div className="pip-readout mono">
        <span>Terminal preferences</span>
        <span>{atDefaults ? "Defaults" : "Modified"}</span>
      </div>

      <section className="pip-block" aria-labelledby="pip-options-audio">
        <div className="pip-block-head">
          <h3 className="pip-block-title mono" id="pip-options-audio">
            Audio
          </h3>
          <span className="pip-block-meta mono">
            SFX {soundEnabled ? "on" : "off"}
          </span>
        </div>

        <div className="pip-options-stack">
          <label className="pip-option">
            <span className="pip-option-head">
              <span className="pip-option-label">UI volume</span>
              <span className="pip-option-value mono">{uiVolume}%</span>
            </span>
            <input
              className="pip-range"
              type="range"
              min={0}
              max={100}
              step={5}
              value={uiVolume}
              style={sliderStyle(uiVolume)}
              aria-label="UI volume"
              aria-valuetext={`${uiVolume} percent`}
              onChange={(event) =>
                setPreferences({ uiVolume: Number(event.target.value) })
              }
            />
            <span className="pip-option-hint">
              Hover blips, tab cues, V.A.T.S. recordings and Geiger clicks.
            </span>
          </label>

          <label className="pip-option">
            <span className="pip-option-head">
              <span className="pip-option-label">Radio volume</span>
              <span className="pip-option-value mono">{radioVolume}%</span>
            </span>
            <input
              className="pip-range"
              type="range"
              min={0}
              max={100}
              step={5}
              value={radioVolume}
              style={sliderStyle(radioVolume)}
              aria-label="Radio volume"
              aria-valuetext={`${radioVolume} percent`}
              onChange={(event) =>
                setPreferences({ radioVolume: Number(event.target.value) })
              }
            />
            <span className="pip-option-hint">
              Broadcast, tuning sweep and synthesized static in the RADIO tab.
            </span>
          </label>
        </div>

        {!soundEnabled ? (
          <p className="pip-option-note mono">
            SFX master is off. Enable the switch in the header to hear these
            levels.
          </p>
        ) : null}
      </section>

      <section className="pip-block" aria-labelledby="pip-options-display">
        <div className="pip-block-head">
          <h3 className="pip-block-title mono" id="pip-options-display">
            Display
          </h3>
          <span className="pip-block-meta mono">Phosphor {theme}</span>
        </div>

        <div
          className="pip-theme-row"
          role="group"
          aria-label="Phosphor theme"
        >
          {PHOSPHOR_THEMES.map((option) => {
            const meta = themeMeta[option];
            const active = option === theme;
            return (
              <button
                key={option}
                className={`pip-theme pip-theme--${option}${
                  active ? " is-active" : ""
                }`}
                type="button"
                aria-pressed={active}
                aria-label={meta.description}
                onClick={() => setTheme(option)}
              >
                <span className="pip-theme-dot" aria-hidden="true" />
                <span className="pip-theme-code mono">{meta.code}</span>
                <span className="pip-theme-name">{meta.name}</span>
              </button>
            );
          })}
        </div>

        <label className="pip-option pip-option--crt">
          <span className="pip-option-head">
            <span className="pip-option-label">CRT intensity</span>
            <span className="pip-option-value mono">
              {percentText(crtIntensity)}
            </span>
          </span>
          <input
            className="pip-range"
            type="range"
            min={0}
            max={100}
            step={10}
            value={crtIntensity}
            style={sliderStyle(crtIntensity)}
            aria-label="CRT intensity"
            aria-valuetext={percentText(crtIntensity)}
            onChange={(event) =>
              setPreferences({ crtIntensity: Number(event.target.value) })
            }
          />
          <span className="pip-option-hint">
            Scanlines, vignette, flicker and the rolling beam. Set to 0% for a
            clean panel.
          </span>
        </label>

        <button
          className="pip-option-switch pip-option-switch--cursor"
          type="button"
          role="switch"
          aria-checked={pipCursor}
          aria-labelledby="pip-options-pip-cursor-label"
          aria-describedby="pip-options-pip-cursor-hint"
          onClick={() => setPreferences({ pipCursor: !pipCursor })}
        >
          <span className="pip-option-switch-main">
            <span
              className="pip-option-switch-label"
              id="pip-options-pip-cursor-label"
            >
              Pip-Boy pointer
            </span>
            <span
              className="pip-option-switch-hint"
              id="pip-options-pip-cursor-hint"
            >
              Swaps the native pointer for a phosphor arrow across the
              terminal. Text fields keep the I-beam; touch screens and Reduce
              motion keep the native pointer.
            </span>
          </span>
          <span className="pip-option-switch-state mono" aria-hidden="true">
            {pipCursor ? "on" : "off"}
          </span>
        </button>

        <button
          className="pip-option-switch pip-option-switch--cursor"
          type="button"
          role="switch"
          aria-checked={targetCursor}
          aria-labelledby="pip-options-cursor-label"
          aria-describedby="pip-options-cursor-hint"
          onClick={() =>
            setPreferences({ targetCursor: !targetCursor })
          }
        >
          <span className="pip-option-switch-main">
            <span
              className="pip-option-switch-label"
              id="pip-options-cursor-label"
            >
              V.A.T.S. target cursor
            </span>
            <span
              className="pip-option-switch-hint"
              id="pip-options-cursor-hint"
            >
              Replaces the pointer with target brackets while V.A.T.S. is
              open. Outside V.A.T.S., the site-wide Pip-Boy pointer takes over
              when enabled.
            </span>
          </span>
          <span className="pip-option-switch-state mono" aria-hidden="true">
            {targetCursor ? "on" : "off"}
          </span>
        </button>
      </section>

      <section className="pip-block" aria-labelledby="pip-options-motion">
        <div className="pip-block-head">
          <h3 className="pip-block-title mono" id="pip-options-motion">
            Motion
          </h3>
          <span className="pip-block-meta mono">
            {reducedMotion ? "Reduced" : "Full"}
          </span>
        </div>

        <button
          className="pip-option-switch"
          type="button"
          role="switch"
          aria-checked={reducedMotion}
          aria-labelledby="pip-options-motion-label"
          aria-describedby="pip-options-motion-hint"
          onClick={() =>
            setPreferences({ reducedMotion: !reducedMotion })
          }
        >
          <span className="pip-option-switch-main">
            <span
              className="pip-option-switch-label"
              id="pip-options-motion-label"
            >
              Reduce motion &amp; effects
            </span>
            <span
              className="pip-option-switch-hint"
              id="pip-options-motion-hint"
            >
              Pauses particles, flicker, the rolling beam, V.A.T.S. animation
              and the boot replay, and restores the native pointer. The OS
              reduced-motion setting still applies when this is off.
            </span>
          </span>
          <span className="pip-option-switch-state mono" aria-hidden="true">
            {reducedMotion ? "on" : "off"}
          </span>
        </button>
      </section>

      <div className="pip-options-foot">
        <p className="pip-options-status mono" role="status" aria-live="polite">
          {status}
        </p>
        <button
          className="pip-options-reset"
          type="button"
          onClick={handleReset}
        >
          Reset preferences
        </button>
      </div>
    </div>
  );
}
