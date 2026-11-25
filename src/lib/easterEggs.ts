/* ==========================================================================
   Adriano Amato — Vault-Tec morale archive
   A tiny event bus plus persisted discovery state for the site easter eggs.
   Add content in src/data/easterEggs.ts; trigger it from anywhere with
   triggerEasterEgg(id) or open the archive with openEasterEggTerminal().
   ========================================================================== */

import { easterEggs } from "../data/easterEggs";

const STORAGE_KEY = "aa-easter-eggs";

export const easterEggById = new Map(
  easterEggs.map((egg) => [egg.id, egg] as const),
);

export type EasterEggEvent =
  | { type: "open" }
  | { type: "play"; id: string };

type DiscoveryListener = () => void;
type EventListener = (event: EasterEggEvent) => void;

const discoveryListeners = new Set<DiscoveryListener>();
const eventListeners = new Set<EventListener>();

const readDiscovered = (): ReadonlySet<string> => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();

    return new Set(
      parsed.filter(
        (id): id is string =>
          typeof id === "string" && easterEggById.has(id),
      ),
    );
  } catch {
    return new Set();
  }
};

let discovered: ReadonlySet<string> = readDiscovered();

const persist = () => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...discovered]));
  } catch {
    /* Discovery still applies for this page view. */
  }
};

const notifyDiscovery = () => {
  discoveryListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      /* A broken listener must not stop the others. */
    }
  });
};

const dispatch = (event: EasterEggEvent) => {
  eventListeners.forEach((listener) => {
    try {
      listener(event);
    } catch {
      /* A broken listener must not stop the others. */
    }
  });
};

export const getDiscoveredEggs = (): ReadonlySet<string> => discovered;

export const isEggDiscovered = (id: string): boolean => discovered.has(id);
export function markEggDiscovered(id: string): void {
  if (!easterEggById.has(id) || discovered.has(id)) return;

  discovered = new Set([...discovered, id]);
  persist();
  notifyDiscovery();
}

export function subscribeDiscoveredEggs(
  listener: DiscoveryListener,
): () => void {
  discoveryListeners.add(listener);
  return () => {
    discoveryListeners.delete(listener);
  };
}

export function subscribeEggEvents(listener: EventListener): () => void {
  eventListeners.add(listener);
  return () => {
    eventListeners.delete(listener);
  };
}

/** Open the hidden morale archive from any component. */
export function openEasterEggTerminal(): void {
  /* Never stack the archive under/over the boot screen, V.A.T.S. or another
     native dialog. The persistent buttons are already inert in those modes. */
  if (
    document.documentElement.classList.contains("is-booting") ||
    document.body.classList.contains("is-vats") ||
    document.body.classList.contains("is-locked") ||
    document.body.classList.contains("is-modal-open") ||
    document.querySelector("dialog[open]")
  ) {
    return;
  }

  dispatch({ type: "open" });
}

/** Play one program, showing a notification unless the archive is open. */
export function triggerEasterEgg(id: string): void {
  if (!easterEggById.has(id)) return;
  dispatch({ type: "play", id });
}

/* Keep the discovered count in sync when another tab finds a program. */
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;

  const next = readDiscovered();
  const unchanged =
    next.size === discovered.size &&
    [...next].every((id) => discovered.has(id));
  if (unchanged) return;

  discovered = next;
  notifyDiscovery();
});
