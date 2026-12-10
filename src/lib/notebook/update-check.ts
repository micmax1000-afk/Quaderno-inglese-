import pkg from "../../../package.json" with { type: "json" };

/**
 * Versione dell'app: unica fonte è `version` in package.json.
 * `public/version.json` è lo specchio pubblicato su main, letto per
 * sapere se esiste una versione più nuova da scaricare.
 */
export const APP_VERSION: string = pkg.version;

export const VERSION_URL =
  "https://raw.githubusercontent.com/micmax1000-afk/Quaderno-inglese-/main/public/version.json";
export const APK_PAGE_URL =
  "https://github.com/micmax1000-afk/Quaderno-inglese-/actions/workflows/apk.yml";

/** Confronto versioni "1.2.0": <0 se a < b, 0 se uguali, >0 se a > b. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const pb = b.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function isNewerVersion(latest: string, current: string): boolean {
  return compareVersions(latest.trim(), current.trim()) > 0;
}

type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;

/**
 * Controlla se su main c'è una versione più nuova. Restituisce la versione
 * nuova, oppure null se l'app è aggiornata o se il controllo non riesce
 * (senza rete, timeout, file non valido): il controllo non deve mai
 * rompere le Impostazioni. Non scarica né installa nulla.
 */
export async function checkForUpdate(
  fetchFn: FetchFn = fetch,
  current: string = APP_VERSION,
): Promise<string | null> {
  let res: Response;
  try {
    res = await fetchFn(VERSION_URL, { signal: AbortSignal.timeout(8000) });
  } catch {
    return null;
  }
  if (!res.ok) return null;
  try {
    const data = (await res.json()) as { version?: unknown };
    if (typeof data.version !== "string" || !data.version.trim()) return null;
    const latest = data.version.trim();
    return isNewerVersion(latest, current) ? latest : null;
  } catch {
    return null;
  }
}
