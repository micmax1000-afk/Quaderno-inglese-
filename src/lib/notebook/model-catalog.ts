import type { ModelPreset } from "./api-key";

export const OPENROUTER_MODELS_URL = "https://openrouter.ai/api/v1/models";
export const NVIDIA_MODELS_URL = "https://integrate.api.nvidia.com/v1/models";

/**
 * Cataloghi live dei modelli, senza chiave: gli endpoint pubblici dei
 * provider. I preset in api-key.ts restano la lista consigliata e il
 * ripiego quando non c'è rete; la lista live li mette per primi e poi
 * aggiunge gli altri modelli del catalogo, così un modello nuovo o
 * rinominato arriva senza reinstallare l'app.
 */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function humanizeId(id: string): string {
  const last = id.split("/").at(-1) ?? id;
  return last
    .replace(/[-_]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function isExpired(item: Record<string, unknown>, now: number): boolean {
  const raw = item.expiration_date;
  if (typeof raw !== "string" || !raw.trim()) return false;
  const date = Date.parse(raw);
  return !Number.isNaN(date) && date <= now;
}

/** Modelli OpenRouter da una risposta di GET /v1/models. */
export function parseOpenRouterCatalog(data: unknown, now = Date.now()): ModelPreset[] {
  if (!isRecord(data) || !Array.isArray(data.data)) return [];
  const out: ModelPreset[] = [];
  for (const item of data.data) {
    if (!isRecord(item) || typeof item.id !== "string" || !item.id.trim()) continue;
    const id = item.id.trim();
    // Le varianti :free sono duplicati con limiti: la lista live
    // mostra il modello normale.
    if (id.endsWith(":free")) continue;
    if (isExpired(item, now)) continue;
    const arch = isRecord(item.architecture) ? item.architecture : {};
    const outputs = Array.isArray(arch.output_modalities) ? arch.output_modalities : [];
    // Se il catalogo dichiara le modalità, tengo solo i modelli che
    // rispondono in testo: niente embedding, immagini o audio.
    if (outputs.length > 0 && !outputs.includes("text")) continue;
    const name = typeof item.name === "string" && item.name.trim() ? item.name.trim() : "";
    out.push({ id, label: name || humanizeId(id), note: "Catalogo live" });
  }
  return out.sort((a, b) => a.label.localeCompare(b.label));
}

/** Modelli NVIDIA da una risposta di GET /v1/models (solo id). */
export function parseNvidiaCatalog(data: unknown): ModelPreset[] {
  if (!isRecord(data) || !Array.isArray(data.data)) return [];
  const out: ModelPreset[] = [];
  for (const item of data.data) {
    if (!isRecord(item) || typeof item.id !== "string" || !item.id.trim()) continue;
    const id = item.id.trim();
    out.push({ id, label: humanizeId(id), note: "Catalogo live" });
  }
  return out.sort((a, b) => a.label.localeCompare(b.label));
}

/**
 * Lista da mostrare: i preset consigliati per primi, nell'ordine in cui
 * stanno in api-key.ts, poi gli altri modelli live in ordine alfabetico,
 * senza duplicati.
 */
export function mergeLiveModels(
  presets: readonly ModelPreset[],
  live: readonly ModelPreset[],
): ModelPreset[] {
  const seen = new Set(presets.map((preset) => preset.id));
  const extra = live.filter((model) => !seen.has(model.id));
  return [...presets, ...extra];
}

type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;

async function fetchCatalog(
  url: string,
  parse: (data: unknown) => ModelPreset[],
  fetchFn: FetchFn,
): Promise<ModelPreset[]> {
  let res: Response;
  try {
    res = await fetchFn(url, { signal: AbortSignal.timeout(10000) });
  } catch {
    throw new Error("Non riesco a raggiungere il catalogo.");
  }
  if (!res.ok) throw new Error("Il catalogo non è disponibile adesso.");
  return parse(await res.json());
}

export function fetchOpenRouterModels(fetchFn: FetchFn = fetch): Promise<ModelPreset[]> {
  return fetchCatalog(OPENROUTER_MODELS_URL, (data) => parseOpenRouterCatalog(data), fetchFn);
}

export function fetchNvidiaModels(fetchFn: FetchFn = fetch): Promise<ModelPreset[]> {
  return fetchCatalog(NVIDIA_MODELS_URL, parseNvidiaCatalog, fetchFn);
}
