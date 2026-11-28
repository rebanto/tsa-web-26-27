const KEY = "syw:quest:lost-and-found:v1";
const UPDATED = "syw:quest-choices-updated";

let fallback: string | undefined;

export function readQuestChoices(): string {
  try {
    return fallback ?? localStorage.getItem(KEY) ?? "{}";
  } catch {
    return "{}";
  }
}

export function subscribeToQuestChoices(notify: () => void): () => void {
  const storageChanged = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) {
      fallback = undefined;
      notify();
    }
  };
  window.addEventListener("storage", storageChanged);
  window.addEventListener(UPDATED, notify);
  return () => {
    window.removeEventListener("storage", storageChanged);
    window.removeEventListener(UPDATED, notify);
  };
}

export function writeQuestChoices(value: string | null): boolean {
  try {
    if (value === null) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, value);
    fallback = undefined;
  } catch {
    fallback = value ?? "{}";
  }
  window.dispatchEvent(new Event(UPDATED));
  return fallback === undefined;
}
