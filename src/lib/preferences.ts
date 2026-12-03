/* ==========================================================================
   Adriano Amato — terminal preferences
   Persists audio levels, CRT intensity and the UI-level motion preference.
   Values are applied to the document root so CSS can react immediately.
   ========================================================================== */

export interface SitePreferences {
  uiVolume: number;
  radioVolume: number;
  crtIntensity: number;
  reducedMotion: boolean;
  pipCursor: boolean;
  targetCursor: boolean;
}

export const DEFAULT_PREFERENCES: SitePreferences = {
  uiVolume: 100,
  radioVolume: 50,
  crtIntensity: 100,
  reducedMotion: false,
  pipCursor: true,
  targetCursor: true,
};

const STORAGE_KEYS = {
  uiVolume: "aa-ui-volume",
  radioVolume: "aa-radio-volume",
  crtIntensity: "aa-crt-intensity",
  reducedMotion: "aa-reduced-motion",
  pipCursor: "aa-pip-cursor",
  targetCursor: "aa-target-cursor",
} as const;

type PreferenceKey = keyof typeof STORAGE_KEYS;
type PreferenceListener = (preferences: SitePreferences) => void;

const listeners = new Set<PreferenceListener>();

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const readNumber = (key: PreferenceKey, fallback: number): number => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS[key]);
    if (stored === null) return fallback;
    const value = Number(stored);
    return Number.isFinite(value) ? value : fallback;
  } catch {
    return fallback;
  }
};

const readBoolean = (key: PreferenceKey, fallback: boolean): boolean => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS[key]);
    if (stored === null) return fallback;
    return stored === "1";
  } catch {
    return fallback;
  }
};

const normalize = (preferences: SitePreferences): SitePreferences => ({
  uiVolume: Math.round(clamp(preferences.uiVolume, 0, 100)),
  radioVolume: Math.round(clamp(preferences.radioVolume, 0, 100)),
  crtIntensity: Math.round(clamp(preferences.crtIntensity, 0, 100)),
  reducedMotion: Boolean(preferences.reducedMotion),
  pipCursor: Boolean(preferences.pipCursor),
  targetCursor: Boolean(preferences.targetCursor),
});

const loadPreferences = (): SitePreferences =>
  normalize({
    uiVolume: readNumber("uiVolume", DEFAULT_PREFERENCES.uiVolume),
    radioVolume: readNumber("radioVolume", DEFAULT_PREFERENCES.radioVolume),
    crtIntensity: readNumber(
      "crtIntensity",
      DEFAULT_PREFERENCES.crtIntensity,
    ),
    reducedMotion: readBoolean(
      "reducedMotion",
      DEFAULT_PREFERENCES.reducedMotion,
    ),
    pipCursor: readBoolean("pipCursor", DEFAULT_PREFERENCES.pipCursor),
    targetCursor: readBoolean(
      "targetCursor",
      DEFAULT_PREFERENCES.targetCursor,
    ),
  });

const equal = (a: SitePreferences, b: SitePreferences): boolean =>
  a.uiVolume === b.uiVolume &&
  a.radioVolume === b.radioVolume &&
  a.crtIntensity === b.crtIntensity &&
  a.reducedMotion === b.reducedMotion &&
  a.pipCursor === b.pipCursor &&
  a.targetCursor === b.targetCursor;

const persist = (preferences: SitePreferences) => {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.uiVolume,
      String(preferences.uiVolume),
    );
    window.localStorage.setItem(
      STORAGE_KEYS.radioVolume,
      String(preferences.radioVolume),
    );
    window.localStorage.setItem(
      STORAGE_KEYS.crtIntensity,
      String(preferences.crtIntensity),
    );
    window.localStorage.setItem(
      STORAGE_KEYS.reducedMotion,
      preferences.reducedMotion ? "1" : "0",
    );
    window.localStorage.setItem(
      STORAGE_KEYS.pipCursor,
      preferences.pipCursor ? "1" : "0",
    );
    window.localStorage.setItem(
      STORAGE_KEYS.targetCursor,
      preferences.targetCursor ? "1" : "0",
    );
  } catch {
    /* Preferences still apply for this page view. */
  }
};

const applyPreferences = (preferences: SitePreferences) => {
  const root = document.documentElement;
  root.style.setProperty(
    "--crt-strength",
    String(preferences.crtIntensity / 100),
  );

  if (preferences.crtIntensity <= 0) root.dataset.crt = "off";
  else delete root.dataset.crt;

  if (preferences.reducedMotion) root.dataset.motion = "reduced";
  else delete root.dataset.motion;
};

const notify = (preferences: SitePreferences) => {
  listeners.forEach((listener) => {
    try {
      listener(preferences);
    } catch {
      /* A broken listener must not stop the others. */
    }
  });
};

let preferences = loadPreferences();
applyPreferences(preferences);

export const getPreferences = (): SitePreferences => preferences;

export const subscribePreferences = (
  listener: PreferenceListener,
): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function setPreferences(patch: Partial<SitePreferences>): void {
  const next = normalize({ ...preferences, ...patch });
  if (equal(next, preferences)) return;

  preferences = next;
  persist(preferences);
  applyPreferences(preferences);
  notify(preferences);
}

export function resetPreferences(): void {
  preferences = { ...DEFAULT_PREFERENCES };

  try {
    (Object.values(STORAGE_KEYS) as string[]).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    /* Preferences still reset for this page view. */
  }

  applyPreferences(preferences);
  notify(preferences);
}

/* Keep tabs in sync when another tab changes the same preferences. */
window.addEventListener("storage", (event) => {
  if (
    !event.key ||
    !(Object.values(STORAGE_KEYS) as string[]).includes(event.key)
  ) {
    return;
  }

  const next = loadPreferences();
  if (equal(next, preferences)) return;
  preferences = next;
  applyPreferences(preferences);
  notify(preferences);
});
