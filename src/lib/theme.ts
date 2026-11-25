/* ==========================================================================
   Adriano Amato — phosphor theme
   Cycles the terminal between P1 green, P3 amber and P4 blue by flipping
   the data-theme attribute the CSS tokens hang off.
   ========================================================================== */

export const PHOSPHOR_THEMES = ["green", "amber", "blue"] as const;

export type PhosphorTheme = (typeof PHOSPHOR_THEMES)[number];

export const PHOSPHOR_EVENT = "aa-phosphor-change";

type ThemeListener = (theme: PhosphorTheme) => void;

const STORAGE_KEY = "aa-phosphor-theme";
const listeners = new Set<ThemeListener>();

const isTheme = (value: unknown): value is PhosphorTheme =>
  typeof value === "string" &&
  (PHOSPHOR_THEMES as readonly string[]).includes(value);

export function getPhosphorTheme(): PhosphorTheme {
  const current = document.documentElement.dataset.theme;
  if (isTheme(current)) return current;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isTheme(stored)) return stored;
  } catch {
    /* Private browsing can reject storage access. */
  }

  return "green";
}

export function subscribePhosphorTheme(
  listener: ThemeListener,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const commit = (theme: PhosphorTheme, persist: boolean) => {
  document.documentElement.dataset.theme = theme;

  try {
    if (persist) window.localStorage.setItem(STORAGE_KEY, theme);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* Preference still applies for this page view. */
  }

  listeners.forEach((listener) => {
    try {
      listener(theme);
    } catch {
      /* A broken listener must not stop the others. */
    }
  });

  window.dispatchEvent(new CustomEvent(PHOSPHOR_EVENT, { detail: theme }));
};

export function applyPhosphorTheme(theme: PhosphorTheme): void {
  commit(theme, true);
}

export function resetPhosphorTheme(): void {
  commit("green", false);
}

export function nextPhosphorTheme(theme: PhosphorTheme): PhosphorTheme {
  const index = PHOSPHOR_THEMES.indexOf(theme);
  return PHOSPHOR_THEMES[(index + 1) % PHOSPHOR_THEMES.length];
}
