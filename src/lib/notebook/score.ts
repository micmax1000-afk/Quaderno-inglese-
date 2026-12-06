import type { WritePrompt } from "./content";

const STOP = new Set([
  "the", "a", "an", "to", "of", "and", "or", "in", "on", "at", "is", "are", "am",
  "i", "you", "he", "she", "it", "we", "they", "my", "your", "for", "with", "from",
]);

export function similarity(heard: string, target: string) {
  const a = tokens(heard);
  const b = tokens(target).filter((w) => !STOP.has(w) && w.length > 1);
  if (!a.length || !b.length) return 0;
  let hit = 0;
  for (const word of b) {
    if (a.some((x) => x === word || x.startsWith(word) || word.startsWith(x))) hit += 1;
  }
  return Math.round((hit / b.length) * 100);
}

export function offlineWrite(prompt: WritePrompt, text: string) {
  const raw = text.trim();
  const lower = raw.toLowerCase();
  const words = tokens(raw);
  const keys = prompt.keywords.map((k) => k.toLowerCase());
  const hit: string[] = [];
  const miss: string[] = [];
  for (const key of keys) {
    if (!key) continue;
    if (lower.includes(key)) hit.push(key);
    else miss.push(key);
  }
  const exampleWords = tokens(prompt.example).filter((w) => !STOP.has(w) && w.length > 2);
  let overlap = 0;
  for (const word of exampleWords) {
    if (words.some((x) => x === word || x.includes(word) || word.includes(x))) overlap += 1;
  }
  const keyRatio = keys.length ? hit.length / keys.length : 0.5;
  const overlapRatio = exampleWords.length ? overlap / exampleWords.length : 0;
  const sentences = raw.split(/[.!?]+/).filter((s) => s.trim().length > 2);
  let structure = 0;
  if (words.length >= 6) structure += 8;
  if (words.length >= 14) structure += 6;
  if (sentences.length >= 2) structure += 6;
  if (/[A-Z]/.test(raw)) structure += 3;
  if (/[.!?]\s*$/.test(raw)) structure += 2;
  let score = Math.round(keyRatio * 55 + overlapRatio * 25 + Math.min(structure, 20));
  score = Math.max(5, Math.min(100, score));
  if (words.length < 3) score = Math.min(score, 25);
  if (words.length < 6 && keys.length >= 3) score = Math.min(score, 48);

  let message = "Troppo breve o fuori tema. Usa i consigli e prova con tre frasi.";
  if (score >= 75) message = "Hai coperto il tema. Confronta l'esempio per arricchire il lessico.";
  else if (score >= 50) message = "Buon inizio. Allunga un po' e usa le strutture dei consigli.";
  else if (score >= 30) message = "Parziale: rileggi i consigli e inserisci le parole che mancano.";

  return { score, message, hit, miss, words: words.length };
}

function tokens(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}
