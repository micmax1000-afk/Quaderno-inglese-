const OPENROUTER_KEY = "quaderno.openrouter";
const OPENROUTER_MODEL = "quaderno.openrouter.model";
const NVIDIA_KEY = "quaderno.nvidia";
const NVIDIA_MODEL = "quaderno.nvidia.model";
const TUTOR_API = "quaderno.tutor";

export type ModelPreset = {
  id: string;
  label: string;
  note: string;
};

// Solo modelli verificati il 2026-12-10 nel catalogo live del provider
// (OpenRouter: GET https://openrouter.ai/api/v1/models;
// NVIDIA: GET https://integrate.api.nvidia.com/v1/models).
// Un modello fuori da questa lista non è "funzionante": va riverificato
// con "Prova connessione" prima di aggiungerlo.
export const OPENROUTER_MODEL_PRESETS: readonly ModelPreset[] = [
  {
    id: "google/gemini-2.5-flash-lite",
    label: "Gemini 2.5 Flash Lite",
    note: "Veloce ed economico",
  },
  {
    id: "meta-llama/llama-4-scout",
    label: "Llama 4 Scout",
    note: "Buon equilibrio tra qualità e costo",
  },
  { id: "openai/gpt-5.2-chat", label: "GPT-5.2 Chat", note: "Veloce, per chat brevi" },
  {
    id: "deepseek/deepseek-chat-v3.1",
    label: "DeepSeek V3.1",
    note: "Ragionamento ibrido, economico",
  },
];

export const NVIDIA_MODEL_PRESETS: readonly ModelPreset[] = [
  { id: "nvidia/nemotron-3-ultra-550b-a55b", label: "Nemotron 3 Ultra", note: "Il più capace" },
  {
    id: "nvidia/nemotron-3.5-lightning-30b-a3b",
    label: "Nemotron 3.5 Lightning",
    note: "Il più veloce e leggero",
  },
  {
    id: "mistralai/mistral-large-4-1t-a52b",
    label: "Mistral Large 4",
    note: "Multilingue, buono in italiano",
  },
  { id: "google/gemma-3-12b-it", label: "Gemma 3 12B", note: "Leggero e veloce" },
];

export const DEFAULT_OPENROUTER_MODEL = OPENROUTER_MODEL_PRESETS[0].id;
export const DEFAULT_NVIDIA_MODEL = NVIDIA_MODEL_PRESETS[0].id;

/**
 * Opzioni del menù a tendina: i preset verificati, più il modello salvato
 * se non è nella lista, così un valore vecchio o importato non va perso
 * in silenzio e resta selezionabile e testabile con "Prova connessione".
 */
export function modelOptions(presets: readonly ModelPreset[], saved: string): ModelPreset[] {
  const value = saved.trim();
  if (!value || presets.some((preset) => preset.id === value)) return [...presets];
  return [
    ...presets,
    {
      id: value,
      label: `Modello salvato (${value})`,
      note: "Non è nella lista dei modelli verificati",
    },
  ];
}

export type TutorApi = "nvidia" | "openrouter";

function read(key: string) {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(key)?.trim() ?? "";
  } catch {
    return "";
  }
}

function write(key: string, value: string) {
  const next = value.trim();
  if (!next) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, next);
}

export function readApiKey() {
  return read(OPENROUTER_KEY);
}

export function writeApiKey(value: string) {
  write(OPENROUTER_KEY, value);
}

export function readOpenRouterKey() {
  return read(OPENROUTER_KEY);
}

export function writeOpenRouterKey(value: string) {
  write(OPENROUTER_KEY, value);
}

export function readOpenRouterModel() {
  return read(OPENROUTER_MODEL) || DEFAULT_OPENROUTER_MODEL;
}

export function writeOpenRouterModel(value: string) {
  write(OPENROUTER_MODEL, value);
}

export function readNvidiaKey() {
  return read(NVIDIA_KEY);
}

export function writeNvidiaKey(value: string) {
  write(NVIDIA_KEY, value);
}

export function readNvidiaModel() {
  return read(NVIDIA_MODEL) || DEFAULT_NVIDIA_MODEL;
}

export function writeNvidiaModel(value: string) {
  write(NVIDIA_MODEL, value);
}

export function readTutorApi(): TutorApi {
  const saved = read(TUTOR_API);
  if (saved === "nvidia" || saved === "openrouter") return saved;
  // Vecchie preferenze xAI: Grok è stato rimosso, si ricade su OpenRouter/NVIDIA.
  if (read(NVIDIA_KEY)) return "nvidia";
  if (read(OPENROUTER_KEY)) return "openrouter";
  return "nvidia";
}

export function writeTutorApi(value: TutorApi) {
  write(TUTOR_API, value);
}
