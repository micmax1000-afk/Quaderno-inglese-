const XAI_KEY = "quaderno.xai";
const NVIDIA_KEY = "quaderno.nvidia";
const NVIDIA_MODEL = "quaderno.nvidia.model";

export const DEFAULT_NVIDIA_MODEL = "meta/llama-3.3-70b-instruct";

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
  return read(XAI_KEY);
}

export function writeApiKey(value: string) {
  write(XAI_KEY, value);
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
