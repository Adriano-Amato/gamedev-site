import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { radioStations } from "../data/site";
import { sound } from "../lib/audio";
import { usePreferences, useSoundEnabled } from "../lib/hooks";

interface RadioPanelProps {
  hidden: boolean;
  onSoundNudge: () => void;
}

type ReadoutMode =
  | "offline"
  | "muted"
  | "playing"
  | "tuning"
  | "lost"
  | "header-muted";

interface Readout {
  mode: ReadoutMode;
  station: string;
}

const RADIO_MAX_VOLUME = 0.5;
const TRANSITION_MAX_VOLUME = 0.6;
const TRANSITION_MS = 850;
const TRANSITION_FADE_MS = 320;

const waveBars = [28, 52, 38, 74, 46, 90, 62, 34, 80, 48, 66, 36];

const readoutText = ({ mode, station }: Readout) => {
  switch (mode) {
    case "muted":
      return `AUDIO MUTED // ${station}`;
    case "header-muted":
      return "AUDIO MUTED // ENABLE SFX IN THE HEADER";
    case "playing":
      return `NOW PLAYING // ${station}`;
    case "tuning":
      return `TUNING // ${station}`;
    case "lost":
      return `SIGNAL LOST // ${station}`;
    default:
      return `RADIO OFFLINE // ${station}`;
  }
};

export function RadioPanel({ hidden, onSoundNudge }: RadioPanelProps) {
  const soundEnabled = useSoundEnabled();
  const { radioVolume } = usePreferences();
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const [station, setStation] = useState(radioStations[0]);
  const [radioOn, setRadioOn] = useState(false);
  const [readout, setReadout] = useState<Readout>({
    mode: "offline",
    station: radioStations[0].name,
  });

  const stationRef = useRef(station);
  const radioOnRef = useRef(radioOn);
  const radioVolumeRef = useRef(radioVolume);
  const radioAttemptRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const transitionRef = useRef<HTMLAudioElement>(null);
  const transitionTimerRef = useRef(0);
  const transitionFrameRef = useRef(0);

  stationRef.current = station;
  radioOnRef.current = radioOn;
  radioVolumeRef.current = radioVolume;

  const radioOutput = (max: number) =>
    Math.min(Math.max((radioVolumeRef.current / 100) * max, 0), 1);

  const ambientLevel = () =>
    Math.min(Math.max(radioVolumeRef.current / 50, 0), 1.5);

  const resetTransition = () => {
    window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = 0;

    if (transitionFrameRef.current) {
      window.cancelAnimationFrame(transitionFrameRef.current);
      transitionFrameRef.current = 0;
    }

    const transition = transitionRef.current;
    if (!transition) return;

    transition.pause();
    transition.volume = radioOutput(TRANSITION_MAX_VOLUME);
    try {
      transition.currentTime = 0;
    } catch {
      /* The clip may not have loaded its metadata yet. */
    }
  };

  const fadeTransitionOut = () => {
    const transition = transitionRef.current;
    if (!transition || transition.paused) return;

    const startVolume = transition.volume;
    const startTime = performance.now();

    const fade = (now: number) => {
      const progress = Math.min(
        (now - startTime) / TRANSITION_FADE_MS,
        1,
      );
      transition.volume = Math.max(0, startVolume * (1 - progress));

      if (progress < 1) {
        transitionFrameRef.current = window.requestAnimationFrame(fade);
        return;
      }

      transition.pause();
      transition.currentTime = 0;
      transition.volume = radioOutput(TRANSITION_MAX_VOLUME);
      transitionFrameRef.current = 0;
    };

    transitionFrameRef.current = window.requestAnimationFrame(fade);
  };

  const failRadio = () => {
    radioOnRef.current = false;
    setRadioOn(false);
    sound.ambientStop(0.35);

    const audio = audioRef.current;
    setReadout({
      mode: audio?.error ? "lost" : "offline",
      station: stationRef.current.name,
    });
  };

  const beginStation = (attempt: number) => {
    if (attempt !== radioAttemptRef.current || !radioOnRef.current) return;

    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = radioOutput(RADIO_MAX_VOLUME);
    void audio.play().catch(() => {
      if (attempt !== radioAttemptRef.current) return;
      failRadio();
    });
  };

  const startRadio = () => {
    if (!soundEnabledRef.current) {
      setReadout({
        mode: "header-muted",
        station: stationRef.current.name,
      });
      onSoundNudge();
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    const nextStation = stationRef.current;
    if (audio.getAttribute("src") !== nextStation.src) {
      audio.setAttribute("src", nextStation.src);
    }

    const attempt = radioAttemptRef.current + 1;
    radioAttemptRef.current = attempt;
    radioOnRef.current = true;
    setRadioOn(true);
    sound.ambientStart(ambientLevel());
    setReadout({ mode: "tuning", station: nextStation.name });

    audio.pause();
    resetTransition();

    const transition = transitionRef.current;
    if (!transition) {
      beginStation(attempt);
      return;
    }

    void transition.play().catch(() => {});
    transitionTimerRef.current = window.setTimeout(() => {
      if (attempt !== radioAttemptRef.current || !radioOnRef.current) return;
      beginStation(attempt);
      fadeTransitionOut();
    }, TRANSITION_MS);
  };

  const stopRadio = () => {
    radioAttemptRef.current += 1;
    resetTransition();
    audioRef.current?.pause();
    sound.ambientStop(0.45);
    radioOnRef.current = false;
    setRadioOn(false);
    setReadout({
      mode: soundEnabledRef.current ? "offline" : "muted",
      station: stationRef.current.name,
    });
  };

  const syncReadout = () => {
    if (!soundEnabledRef.current) {
      setReadout({ mode: "muted", station: stationRef.current.name });
      return;
    }
    setReadout({
      mode: radioOnRef.current ? "playing" : "offline",
      station: stationRef.current.name,
    });
  };

  const handleStationClick = (nextStation: (typeof radioStations)[number]) => {
    const changed = nextStation.id !== stationRef.current.id;
    stationRef.current = nextStation;
    setStation(nextStation);

    if (changed && radioOnRef.current) {
      startRadio();
    } else {
      syncReadout();
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    const transition = transitionRef.current;
    if (audio) audio.volume = radioOutput(RADIO_MAX_VOLUME);
    if (transition) transition.volume = radioOutput(TRANSITION_MAX_VOLUME);

    return () => {
      window.clearTimeout(transitionTimerRef.current);
      if (transitionFrameRef.current) {
        window.cancelAnimationFrame(transitionFrameRef.current);
      }
      audio?.pause();
      transition?.pause();
      sound.ambientStop(0.2);
    };
  }, []);

  /* Volume changes apply live without restarting the broadcast. */
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.volume = radioOutput(RADIO_MAX_VOLUME);

    const transition = transitionRef.current;
    if (transition && transition.paused) {
      transition.volume = radioOutput(TRANSITION_MAX_VOLUME);
    }

    if (radioOnRef.current) {
      const level = ambientLevel();
      if (level <= 0) sound.ambientStop(0.2);
      else sound.ambientStart(level);
    }
  }, [radioVolume]);

  useEffect(() => {
    if (!soundEnabled && radioOnRef.current) {
      stopRadio();
      return;
    }

    if (!soundEnabled) {
      setReadout({ mode: "muted", station: stationRef.current.name });
      return;
    }

    setReadout({
      mode: radioOnRef.current ? "playing" : "offline",
      station: stationRef.current.name,
    });
    // stopRadio is intentionally read from the current render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soundEnabled]);

  return (
    <div
      className={`pip-panel pip-panel--sheet pip-panel--radio${
        radioOn ? " is-on" : ""
      }`}
      id="pip-panel-radio"
      role="tabpanel"
      aria-labelledby="pip-tab-radio"
      tabIndex={0}
      hidden={hidden}
    >
      <div className="pip-radio-head">
        <div>
          <p className="pip-radio-now mono" aria-live="polite">
            {readoutText(readout)}
          </p>
          <p className="pip-radio-sub mono">
            RobCo signal array · three stations
          </p>
        </div>
        <button
          className={`pip-radio-toggle mono${radioOn ? " is-on" : ""}`}
          type="button"
          role="switch"
          aria-checked={radioOn}
          onClick={() => {
            if (radioOn) stopRadio();
            else startRadio();
          }}
        >
          <span
            className={`pip-radio-led${radioOn ? " is-on" : ""}`}
            aria-hidden="true"
          />
          <span>Radio sound</span>
          <span className="pip-radio-toggle-state" aria-hidden="true">
            {radioOn ? "on" : "off"}
          </span>
        </button>
      </div>

      <div className="pip-radio-wave" aria-hidden="true">
        {waveBars.map((height, index) => (
          <i
            key={index}
            style={
              {
                "--h": `${height}%`,
                "--i": index,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <audio
        ref={audioRef}
        preload="none"
        loop
        hidden
        onPlaying={() => {
          if (!radioOnRef.current) return;
          setReadout({
            mode: "playing",
            station: stationRef.current.name,
          });
        }}
        onError={() => {
          if (!radioOnRef.current) return;
          radioAttemptRef.current += 1;
          failRadio();
        }}
      />
      {/* Transition: "Radio, frequency sweep #4" by Joseph SARDIN, BigSoundBank (CC0). */}
      <audio
        ref={transitionRef}
        preload="auto"
        src="assets/audio/radio-tuning.mp3"
        hidden
      />

      <ul className="pip-stations" aria-label="Radio stations">
        {radioStations.map((item) => {
          const active = item.id === station.id;
          return (
            <li key={item.id}>
              <button
                className={`pip-station${active ? " is-active" : ""}`}
                type="button"
                data-station={item.name}
                data-src={item.src}
                aria-pressed={active}
                onClick={() => handleStationClick(item)}
              >
                <span className="pip-station-freq mono">{item.frequency}</span>
                <span className="pip-station-body">
                  <span className="pip-station-name">{item.name}</span>
                  <span className="pip-station-meta mono">{item.meta}</span>
                </span>
                <span
                  className="pip-station-signal mono"
                  aria-hidden="true"
                >
                  {item.signal}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="pip-radio-note mono">
        Local broadcasts · no autoplay — master SFX in the header, then toggle
        the radio to tune in. Static and hum are synthesized.
      </p>
    </div>
  );
}
