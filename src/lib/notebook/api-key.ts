const OPENROUTER_KEY = "quaderno.openrouter";
const OPENROUTER_MODEL = "quaderno.openrouter.model";
const NVIDIA_KEY = "quaderno.nvidia";
const NVIDIA_MODEL = "quaderno.nvidia.model";
const TUTOR_API = "quaderno.tutor";

export const DEFAULT_OPENROUTER_MODEL = "google/gemini-2.5-flash-lite";
export const DEFAULT_NVIDIA_MODEL = "nvidia/nemotron-3-ultra-550b-a55b";

export const OPENROUTER_MODEL_PRESETS = [
  "google/gemini-2.5-flash-lite",
  "meta-llama/llama-4-scout",
  "openai/gpt-5-mini",
  "deepseek/deepseek-chat-v3.1",
] as const;

export const NVIDIA_MODEL_PRESETS = [
  "nvidia/nemotron-3-ultra-550b-a55b",
  "meta/llama-3.3-70b-instruct",
  "deepseek-ai/deepseek-v4-flash",
  "qwen/qwen3-235b-a22b",
] as const;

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
