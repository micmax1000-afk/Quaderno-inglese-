const STORAGE_KEY = "quaderno.xai";

export function readApiKey() {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(STORAGE_KEY)?.trim() ?? "";
  } catch {
    return "";
  }
}

export function writeApiKey(value: string) {
  const next = value.trim();
  if (!next) window.localStorage.removeItem(STORAGE_KEY);
  else window.localStorage.setItem(STORAGE_KEY, next);
}
