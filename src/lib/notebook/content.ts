import type { Level } from "./types";
import wordsA1Json from "./data/words-a1.json" with { type: "json" };
import wordsA2Json from "./data/words-a2.json" with { type: "json" };
import wordsB1Json from "./data/words-b1.json" with { type: "json" };
import wordsB2Json from "./data/words-b2.json" with { type: "json" };
import writePromptsJson from "./data/write-prompts.json" with { type: "json" };
import listenItemsJson from "./data/listen-items.json" with { type: "json" };
import dialoguesJson from "./data/dialogues.json" with { type: "json" };

export type SeedWord = {
  en: string;
  it: string;
  example: string;
  level: Level;
};

export type WritePrompt = {
  id: string;
  level: Level;
  title: string;
  promptIt: string;
  tips: string[];
  keywords: string[];
  example: string;
};

export type ListenItem = {
  id: string;
  level: Level;
  it: string;
  en: string;
};

export type DialogueChoice = { label: string; en: string };

export type DialogueBeat = {
  tutor: string;
  tutorIt: string;
  choices: DialogueChoice[];
};

export type DialoguePack = {
  id: string;
  title: string;
  beats: DialogueBeat[];
};

// I contenuti didattici vivono in src/lib/notebook/data/ come JSON, un file
// per collezione (parole per livello). Per aggiungere parole basta
// modificare un JSON: la forma è controllata dai test in content.test.ts.
// I cast qui sotto sono sicuri perché quei test validano ogni file.
export const SEED_WORDS: SeedWord[] = [
  ...(wordsA1Json as unknown as SeedWord[]),
  ...(wordsA2Json as unknown as SeedWord[]),
  ...(wordsB1Json as unknown as SeedWord[]),
  ...(wordsB2Json as unknown as SeedWord[]),
];

export const WRITE_PROMPTS: WritePrompt[] = writePromptsJson as unknown as WritePrompt[];

export const LISTEN_ITEMS: ListenItem[] = listenItemsJson as unknown as ListenItem[];

export const DIALOGUES: DialoguePack[] = dialoguesJson as unknown as DialoguePack[];

export function promptsFor(level: Level) {
  return WRITE_PROMPTS.filter((p) => p.level === level);
}

export function listenFor(level: Level) {
  return LISTEN_ITEMS.filter((item) => item.level === level);
}
