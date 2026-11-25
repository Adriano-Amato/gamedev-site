/* ==========================================================================
   Adriano Amato — portfolio sound layer
   Synthesized UI cues, recorded V.A.T.S./Geiger clips and radio ambience.
   The AudioContext is only created or resumed from a real gesture.
   ========================================================================== */

import {
  getPreferences,
  subscribePreferences,
} from "./preferences";

type ClipName = "vats" | "vatsLock" | "vatsHit" | "geiger";
type SoundListener = (enabled: boolean) => void;
type GeigerSlice = { offset: number; duration: number };

interface ToneOptions {
  freq: number;
  endFreq?: number;
  duration?: number;
  type?: OscillatorType;
  volume?: number;
  delay?: number;
}

interface NoiseBurstOptions {
  duration?: number;
  volume?: number;
  frequency?: number;
  type?: BiquadFilterType;
  q?: number;
}

interface PlayClipOptions {
  volume?: number;
  rate?: number;
  offset?: number;
  duration?: number;
  channel?: string | null;
}

interface AmbientNode {
  bus: GainNode;
  sources: AudioScheduledSourceNode[];
}

const STORAGE_KEY = "aa-sound-enabled";
const AudioContextCtor: typeof AudioContext | undefined =
  window.AudioContext ||
  (window as typeof window & { webkitAudioContext?: typeof AudioContext })
    .webkitAudioContext;

const clips: Record<ClipName, string> = {
  vats: "assets/audio/fallout-vats.mp3",
  vatsLock: "assets/audio/fallout-vats-lock.mp3",
  vatsHit: "assets/audio/VATS-Selected.mp3",
  geiger: "assets/audio/geiger-counter-clicking.mp3",
};

const listeners = new Set<SoundListener>();

let enabled = true;
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambientMaster: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let hoverNote = 0;
let ambient: AmbientNode | null = null;
let geigerTimer = 0;
let geigerDue = 0;
let geigerActive = false;
let geigerIntensity = 0;
let geigerSlices: GeigerSlice[] | null = null;

const fileMode = window.location.protocol === "file:";
const fileAudio = new Map<ClipName, HTMLAudioElement>();
let fileGeiger: HTMLAudioElement | null = null;
let fileGeigerTimer = 0;
const clipCache = new Map<ClipName, AudioBuffer>();
const clipLoads = new Map<ClipName, Promise<AudioBuffer | null>>();
const activeClips = new Set<AudioBufferSourceNode>();
const clipChannels = new Map<string, AudioBufferSourceNode>();

try {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "0") enabled = false;
} catch {
  /* Private browsing can reject storage access. */
}

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

let uiVolume = clamp01(getPreferences().uiVolume / 100);
let fileGeigerLevel = 0;

const getFileAudio = (name: ClipName): HTMLAudioElement => {
  if (!fileAudio.has(name)) {
    const audio = new Audio(clips[name]);
    audio.preload = "auto";
    audio.muted = !enabled;
    fileAudio.set(name, audio);
  }
  return fileAudio.get(name) as HTMLAudioElement;
};

/* Opening index.html from disk blocks fetch/decode, but media elements can
   still preload local files, so use them directly in that case. */
if (fileMode) {
  (Object.keys(clips) as ClipName[]).forEach(getFileAudio);
}

const getNoiseBuffer = (): AudioBuffer | null => {
  if (!ctx) return null;
  if (!noiseBuffer) {
    const length = Math.floor(ctx.sampleRate * 1.5);
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return noiseBuffer;
};

const loadClip = (name: ClipName): Promise<AudioBuffer | null> => {
  if (!ctx) return Promise.resolve(null);
  if (clipCache.has(name)) {
    return Promise.resolve(clipCache.get(name) as AudioBuffer);
  }

  if (!clipLoads.has(name)) {
    const request = fetch(clips[name])
      .then((response) => {
        if (!response.ok) throw new Error(`Unable to load ${clips[name]}`);
        return response.arrayBuffer();
      })
      .then((data) => (ctx as AudioContext).decodeAudioData(data))
      .then((buffer) => {
        clipCache.set(name, buffer);
        return buffer;
      })
      .catch(() => null);
    clipLoads.set(name, request);
  }

  return clipLoads.get(name) as Promise<AudioBuffer | null>;
};

const preloadClips = () => {
  if (fileMode) return;
  (Object.keys(clips) as ClipName[]).forEach((name) => {
    void loadClip(name);
  });
};

const ensureContext = (): AudioContext | null => {
  if (!AudioContextCtor) return null;

  if (!ctx) {
    try {
      ctx = new AudioContextCtor();
    } catch {
      return null;
    }

    master = ctx.createGain();
    master.gain.value = enabled ? uiVolume : 0;

    /* A gentle limiter keeps layered cues from clipping. */
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.knee.value = 16;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.25;

    master.connect(compressor);
    compressor.connect(ctx.destination);

    /* Radio ambience gets its own bus so the UI volume does not also
       turn the broadcast static down. */
    ambientMaster = ctx.createGain();
    ambientMaster.gain.value = enabled ? 1 : 0;
    ambientMaster.connect(compressor);
  }

  preloadClips();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
};

const trackClip = (
  source: AudioBufferSourceNode,
  gain: GainNode,
  channel: string | null,
) => {
  activeClips.add(source);
  if (channel) clipChannels.set(channel, source);
  source.onended = () => {
    activeClips.delete(source);
    if (channel && clipChannels.get(channel) === source) {
      clipChannels.delete(channel);
    }
    try {
      source.disconnect();
      gain.disconnect();
    } catch {
      /* The nodes may already be disconnected. */
    }
  };
};

const playFileClip = (
  name: ClipName,
  { volume = 1, rate = 1 }: { volume?: number; rate?: number } = {},
) => {
  if (!enabled) return;

  const audio = getFileAudio(name);
  audio.pause();
  try {
    audio.currentTime = 0;
  } catch {
    /* The source may not be seekable yet. */
  }
  audio.muted = false;
  audio.volume = clamp01(volume * uiVolume);
  audio.playbackRate = Math.min(Math.max(rate, 0.25), 4);
  audio.play().catch(() => {});
};

const playClip = (
  name: ClipName,
  {
    volume = 1,
    rate = 1,
    offset = 0,
    duration = 0,
    channel = null,
  }: PlayClipOptions = {},
) => {
  if (!enabled) return;

  if (fileMode) {
    playFileClip(name, { volume, rate });
    return;
  }

  const context = ensureContext();
  if (!context || !master) return;

  void loadClip(name).then((buffer) => {
    const destination = master;
    if (!enabled || !buffer || !ctx || !destination) return;

    if (channel && clipChannels.has(channel)) {
      try {
        (clipChannels.get(channel) as AudioBufferSourceNode).stop();
      } catch {
        /* The previous cue may already have ended. */
      }
    }

    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const start = ctx.currentTime;

    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = Math.min(Math.max(volume, 0.0001), 1);
    source.connect(gain);
    gain.connect(destination);
    trackClip(source, gain, channel);

    if (duration > 0) {
      source.start(start, offset, duration);
    } else {
      source.start(start, offset);
    }
  });
};

const tone = ({
  freq,
  endFreq = freq,
  duration = 0.05,
  type = "sine",
  volume = 0.02,
  delay = 0,
}: ToneOptions) => {
  if (!enabled || !ctx || !master) return;

  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(Math.max(freq, 1), start);
  if (endFreq !== freq) {
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(endFreq, 1),
      start + duration,
    );
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(
    Math.max(volume, 0.0002),
    start + 0.004,
  );
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gain);
  gain.connect(master);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
};

const noiseBurst = ({
  duration = 0.02,
  volume = 0.03,
  frequency = 1400,
  type = "bandpass",
  q = 0.8,
}: NoiseBurstOptions) => {
  if (!enabled || !ctx || !master) return;

  const buffer = getNoiseBuffer();
  if (!buffer) return;

  const now = ctx.currentTime;
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  source.buffer = buffer;
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;

  gain.gain.setValueAtTime(Math.max(volume, 0.0002), now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(master);

  const offset = Math.random() * Math.max(buffer.duration - duration, 0);
  source.start(now, offset, duration + 0.01);
};

const playHover = () => {
  if (!enabled || !ctx) return;
  const notes = [1046.5, 1174.7, 1318.5];
  const freq = notes[hoverNote % notes.length];
  hoverNote += 1;
  tone({ freq, duration: 0.03, type: "sine", volume: 0.022 });
};

const playClick = () => {
  if (!enabled || !ctx) return;
  tone({
    freq: 205,
    endFreq: 132,
    duration: 0.045,
    type: "square",
    volume: 0.032,
  });
  noiseBurst({
    duration: 0.018,
    volume: 0.028,
    frequency: 1350,
    type: "bandpass",
    q: 0.9,
  });
};

const playTab = () => {
  if (!enabled || !ctx) return;
  tone({
    freq: 560,
    endFreq: 840,
    duration: 0.055,
    type: "triangle",
    volume: 0.028,
  });
  tone({
    freq: 1120,
    duration: 0.035,
    type: "sine",
    volume: 0.018,
    delay: 0.06,
  });
};

/* A short three-note morale sting for recovered holotapes, plus a
   deliberately deflated version for the disliked survey response. */
const playMorale = (mood: "liked" | "disliked" = "liked") => {
  if (!enabled || !ctx) return;

  if (mood === "disliked") {
    tone({
      freq: 392,
      endFreq: 196,
      duration: 0.09,
      type: "square",
      volume: 0.022,
    });
    tone({
      freq: 196,
      endFreq: 130.81,
      duration: 0.16,
      type: "triangle",
      volume: 0.026,
      delay: 0.1,
    });
    noiseBurst({
      duration: 0.04,
      volume: 0.014,
      frequency: 500,
      type: "lowpass",
    });
    return;
  }

  tone({ freq: 523.25, duration: 0.06, type: "triangle", volume: 0.026 });
  tone({
    freq: 659.25,
    duration: 0.06,
    type: "triangle",
    volume: 0.026,
    delay: 0.07,
  });
  tone({
    freq: 783.99,
    duration: 0.12,
    type: "triangle",
    volume: 0.03,
    delay: 0.14,
  });
};

const playVatsEnter = () => {
  playClip("vats", { volume: 0.62, channel: "vats" });
};

const playVatsExit = () => {
  playClip("vats", { volume: 0.42, rate: 0.94, channel: "vats" });
};

const playVatsLock = () => {
  playClip("vatsLock", { volume: 0.78, channel: "vatsLock" });
};

const playVatsHit = () => {
  playClip("vatsHit", {
    volume: 0.9,
    channel: "vatsHit",
  });
};

const buildGeigerSlices = (buffer: AudioBuffer) => {
  const data = buffer.getChannelData(0);
  const step = Math.max(1, Math.floor(buffer.sampleRate * 0.004));
  const levels: number[] = [];

  for (let i = 0; i < data.length; i += step) {
    let peak = 0;
    const end = Math.min(i + step, data.length);
    for (let j = i; j < end; j += 1) {
      const value = Math.abs(data[j]);
      if (value > peak) peak = value;
    }
    levels.push(peak);
  }

  const loudest = levels.reduce(
    (max, level) => Math.max(max, level),
    0.0001,
  );
  const threshold = loudest * 0.12;
  const gapWindows = Math.ceil(0.035 / 0.004);
  const slices: GeigerSlice[] = [];
  let start = -1;
  let quiet = 0;

  levels.forEach((level, index) => {
    if (level > threshold) {
      if (start === -1) start = index;
      quiet = 0;
    } else if (start !== -1) {
      quiet += 1;
      if (quiet >= gapWindows) {
        const end = index - quiet + 1;
        if (end - start >= 2) {
          slices.push({
            offset: (start * step) / buffer.sampleRate,
            duration: Math.min(
              0.12,
              ((end - start) * step) / buffer.sampleRate + 0.02,
            ),
          });
        }
        start = -1;
        quiet = 0;
      }
    }
  });

  if (start !== -1) {
    const offset = (start * step) / buffer.sampleRate;
    slices.push({
      offset,
      duration: Math.min(0.12, buffer.duration - offset),
    });
  }

  geigerSlices = slices.length
    ? slices
    : [{ offset: 0, duration: Math.min(0.12, buffer.duration) }];
};

const playGeigerClick = () => {
  if (!enabled || !ctx) return;

  void loadClip("geiger").then((buffer) => {
    if (!enabled || !buffer || !ctx) return;
    if (!geigerSlices) buildGeigerSlices(buffer);

    const slice =
      (geigerSlices as GeigerSlice[])[
        Math.floor(Math.random() * (geigerSlices as GeigerSlice[]).length)
      ];
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();

    source.buffer = buffer;
    source.playbackRate.value = 0.92 + Math.random() * 0.16;

    const now = ctx.currentTime;
    const volume = 0.2 + geigerIntensity * 0.28;
    const playbackDuration = slice.duration / source.playbackRate.value;
    const fadeStart = now + Math.max(playbackDuration - 0.012, 0);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.setValueAtTime(volume, fadeStart);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + playbackDuration);

    source.connect(gain);
    gain.connect(master as GainNode);
    trackClip(source, gain, null);
    source.start(now, slice.offset, slice.duration);
  });
};

const startFileGeiger = (intensity: number) => {
  if (!enabled) return;

  const audio = getFileAudio("geiger");
  fileGeiger = audio;
  window.clearTimeout(fileGeigerTimer);
  fileGeigerTimer = 0;

  audio.loop = true;
  audio.muted = false;
  fileGeigerLevel = 0.18 + intensity * 0.42;
  audio.volume = clamp01(fileGeigerLevel * uiVolume);
  audio.playbackRate = 0.65 + intensity * 1.05;

  if (audio.paused) {
    try {
      audio.currentTime = 0;
    } catch {
      /* The source may not be seekable yet. */
    }
    audio.play().catch(() => {});
  }
};

const stopFileGeiger = () => {
  if (!fileGeiger) return;

  window.clearTimeout(fileGeigerTimer);
  const audio = fileGeiger;
  const started = performance.now();
  const startVolume = audio.volume;
  fileGeiger = null;

  const fade = () => {
    const progress = Math.min((performance.now() - started) / 220, 1);
    audio.volume = Math.max(startVolume * (1 - progress), 0.0001);
    if (progress < 1) {
      fileGeigerTimer = window.setTimeout(fade, 30);
    } else {
      fileGeigerTimer = 0;
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {
        /* The source may not be seekable yet. */
      }
    }
  };

  fade();
};

const geigerInterval = () => 780 - geigerIntensity * 720;

const scheduleGeiger = () => {
  const wait = Math.max(
    45,
    geigerInterval() * (0.68 + Math.random() * 0.64),
  );
  geigerDue = performance.now() + wait;
  window.clearTimeout(geigerTimer);
  geigerTimer = window.setTimeout(geigerTick, wait);
};

const geigerTick = () => {
  geigerTimer = 0;
  if (!enabled || !ctx) {
    geigerActive = false;
    return;
  }
  playGeigerClick();
  scheduleGeiger();
};

const geiger = (intensity: number) => {
  if (!enabled || !ctx) return;

  geigerIntensity = clamp01(intensity);

  if (fileMode) {
    startFileGeiger(geigerIntensity);
    return;
  }

  if (!geigerActive) {
    geigerActive = true;
    playGeigerClick();
    scheduleGeiger();
    return;
  }

  /* When the pointer moves much closer, pull the next click forward. */
  const target = geigerInterval();
  if (geigerDue - performance.now() > target * 1.5) {
    scheduleGeiger();
  }
};

const stopGeiger = () => {
  if (fileMode) stopFileGeiger();
  geigerActive = false;
  geigerIntensity = 0;
  geigerDue = 0;
  if (geigerTimer) {
    window.clearTimeout(geigerTimer);
    geigerTimer = 0;
  }
};

const startAmbient = (level = 1) => {
  const normalized = Math.min(Math.max(level, 0), 1.5);

  if (normalized <= 0) {
    stopAmbient(0.2);
    return;
  }

  if (!enabled || !ctx) return;

  const target = Math.max(0.6 * normalized, 0.0001);

  if (ambient) {
    const now = ctx.currentTime;
    ambient.bus.gain.cancelScheduledValues(now);
    ambient.bus.gain.setValueAtTime(
      Math.max(ambient.bus.gain.value, 0.0001),
      now,
    );
    ambient.bus.gain.exponentialRampToValueAtTime(target, now + 0.12);
    return;
  }

  const buffer = getNoiseBuffer();
  if (!buffer || !ctx) return;

  const now = ctx.currentTime;
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0.0001, now);
  bus.gain.exponentialRampToValueAtTime(target, now + 0.7);
  bus.connect(ambientMaster as GainNode);

  const hiss = ctx.createBufferSource();
  hiss.buffer = buffer;
  hiss.loop = true;

  const hissFilter = ctx.createBiquadFilter();
  hissFilter.type = "bandpass";
  hissFilter.frequency.value = 1250;
  hissFilter.Q.value = 0.55;

  const hissGain = ctx.createGain();
  hissGain.gain.value = 0.028;

  hiss.connect(hissFilter);
  hissFilter.connect(hissGain);
  hissGain.connect(bus);

  const hum = ctx.createOscillator();
  hum.type = "sine";
  hum.frequency.value = 58;

  const humGain = ctx.createGain();
  humGain.gain.value = 0.012;

  hum.connect(humGain);
  humGain.connect(bus);

  const humHarmonic = ctx.createOscillator();
  humHarmonic.type = "triangle";
  humHarmonic.frequency.value = 116;

  const harmonicGain = ctx.createGain();
  harmonicGain.gain.value = 0.004;

  humHarmonic.connect(harmonicGain);
  harmonicGain.connect(bus);

  /* Slow wobble on the hiss so the static does not read as a flat loop. */
  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 0.23;

  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.006;

  lfo.connect(lfoGain);
  lfoGain.connect(hissGain.gain);

  hiss.start(now);
  hum.start(now);
  humHarmonic.start(now);
  lfo.start(now);

  ambient = {
    bus,
    sources: [hiss, hum, humHarmonic, lfo],
  };
};

const stopAmbient = (fade = 0.5) => {
  if (!ambient || !ctx) return;

  const node = ambient;
  ambient = null;
  const now = ctx.currentTime;

  node.bus.gain.cancelScheduledValues(now);
  node.bus.gain.setValueAtTime(
    Math.max(node.bus.gain.value, 0.0001),
    now,
  );
  node.bus.gain.exponentialRampToValueAtTime(0.0001, now + fade);

  node.sources.forEach((source) => {
    try {
      source.stop(now + fade + 0.05);
    } catch {
      /* The node may already have stopped. */
    }
  });
};

const setEnabled = (next: boolean) => {
  const value = Boolean(next);
  if (value === enabled) return;
  enabled = value;

  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
  } catch {
    /* Preference still applies for this page view. */
  }

  if (enabled) {
    const context = ensureContext();
    if (master && context) {
      const now = context.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(uiVolume, now, 0.02);
      if (ambientMaster) {
        ambientMaster.gain.cancelScheduledValues(now);
        ambientMaster.gain.setTargetAtTime(1, now, 0.02);
      }
    }
    fileAudio.forEach((audio) => {
      audio.muted = false;
    });
    playTab();
  } else {
    stopGeiger();
    stopAmbient(0.2);
    window.clearTimeout(fileGeigerTimer);
    fileGeigerTimer = 0;
    fileGeiger = null;
    fileAudio.forEach((audio) => {
      audio.pause();
      audio.muted = true;
      try {
        audio.currentTime = 0;
      } catch {
        /* The source may not be seekable yet. */
      }
    });
    activeClips.forEach((source) => {
      try {
        source.stop();
      } catch {
        /* The source may already have ended. */
      }
    });
    activeClips.clear();
    clipChannels.clear();
    if (ctx && master) {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(0, now, 0.02);
      if (ambientMaster) {
        ambientMaster.gain.cancelScheduledValues(now);
        ambientMaster.gain.setTargetAtTime(0, now, 0.02);
      }
    }
  }

  listeners.forEach((listener) => {
    try {
      listener(enabled);
    } catch {
      /* A broken listener must not stop the others. */
    }
  });
};

const onChange = (listener: SoundListener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const applyUiVolume = () => {
  if (ctx && master) {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(enabled ? uiVolume : 0, now, 0.02);
  }

  if (fileGeiger) {
    fileGeiger.volume = clamp01(fileGeigerLevel * uiVolume);
  }
};

subscribePreferences((preferences) => {
  const next = clamp01(preferences.uiVolume / 100);
  if (next === uiVolume) return;
  uiVolume = next;
  applyUiVolume();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopGeiger();
});

export const sound = {
  isEnabled: () => enabled,
  setEnabled,
  toggle: () => setEnabled(!enabled),
  onChange,
  unlock: () => {
    if (enabled) ensureContext();
  },
  hover: playHover,
  click: playClick,
  tab: playTab,
  morale: playMorale,
  vatsEnter: playVatsEnter,
  vatsExit: playVatsExit,
  vatsLock: playVatsLock,
  vatsHit: playVatsHit,
  geiger,
  geigerStop: stopGeiger,
  ambientStart: startAmbient,
  ambientStop: stopAmbient,
};
