import { SEED_WORDS } from "./content";
import type { Card, Level, Settings, Snapshot, Stats, TutorErrorEntry, Writing } from "./types";
import { SCHEMA } from "./types";

const DB_NAME = "quaderno";
const STORE = "kv";
const KEY = "notebook";

export function defaultSettings(): Settings {
  return {
    level: "A1",
    aiEnabled: true,
    speechRate: 0.92,
    autoSpeak: true,
    theme: "paper",
    dailyGoalMinutes: 10,
  };
}

export function emptyStats(): Stats {
  return {
    minutes: 0,
    streak: 0,
    lastDay: "",
    days: {},
    writeDone: 0,
    talkTurns: 0,
    reviews: 0,
    speakDone: 0,
  };
}

export function seedCards(now = Date.now()): Card[] {
  const day = 86_400_000;
  const rank: Record<Level, number> = { A1: 0, A2: 1, B1: 2, B2: 3 };
  return SEED_WORDS.map((word, index) => ({
    id: `seed-${index}`,
    en: word.en,
    it: word.it,
    example: word.example,
    level: word.level,
    ease: 2.5,
    interval: 0,
    reps: 0,
    lapses: 0,
    source: "seed" as const,
    due: now + rank[word.level] * day,
  }));
}

export function freshSnapshot(now = Date.now()): Snapshot {
  return {
    schema: SCHEMA,
    settings: defaultSettings(),
    cards: seedCards(now),
    stats: emptyStats(),
    writings: [],
    drafts: {},
    errors: [],
  };
}

function isLevel(value: unknown): value is Level {
  return value === "A1" || value === "A2" || value === "B1" || value === "B2";
}

export function migrateSnapshot(raw: unknown, now = Date.now()): Snapshot {
  const base = freshSnapshot(now);
  if (!raw || typeof raw !== "object") return base;
  const data = raw as Partial<Snapshot>;
  const settingsIn = (data.settings ?? {}) as Partial<Settings>;
  const settings: Settings = {
    level: isLevel(settingsIn.level) ? settingsIn.level : base.settings.level,
    aiEnabled: settingsIn.aiEnabled !== false,
    speechRate:
      typeof settingsIn.speechRate === "number"
        ? Math.min(1.15, Math.max(0.75, settingsIn.speechRate))
        : base.settings.speechRate,
    autoSpeak: settingsIn.autoSpeak !== false,
    theme: settingsIn.theme === "night" ? "night" : "paper",
    dailyGoalMinutes:
      typeof settingsIn.dailyGoalMinutes === "number" && settingsIn.dailyGoalMinutes > 0
        ? Math.min(60, Math.max(5, Math.round(settingsIn.dailyGoalMinutes)))
        : base.settings.dailyGoalMinutes,
  };
  const storedCards = Array.isArray(data.cards)
    ? data.cards.filter((card): card is Card => {
        if (!card || typeof card !== "object") return false;
        const c = card as Card;
        return typeof c.id === "string" && typeof c.en === "string" && typeof c.it === "string";
      })
    : [];
  // Merge any seed cards missing from an existing snapshot (e.g. newly added
  // vocabulary) without touching the user's progress on cards already saved.
  const storedIds = new Set(storedCards.map((c) => c.id));
  const storedEn = new Set(storedCards.map((c) => c.en.toLowerCase()));
  const missingSeedCards = seedCards(now).filter(
    (c) => !storedIds.has(c.id) && !storedEn.has(c.en.toLowerCase()),
  );
  const cards = storedCards.length || missingSeedCards.length ? [...storedCards, ...missingSeedCards] : seedCards(now);
  const statsIn = (data.stats ?? {}) as Partial<Stats>;
  const stats: Stats = {
    ...emptyStats(),
    minutes: Number(statsIn.minutes) || 0,
    streak: Number(statsIn.streak) || 0,
    lastDay: typeof statsIn.lastDay === "string" ? statsIn.lastDay : "",
    days: statsIn.days && typeof statsIn.days === "object" ? statsIn.days : {},
    writeDone: Number(statsIn.writeDone) || 0,
    talkTurns: Number(statsIn.talkTurns) || 0,
    reviews: Number(statsIn.reviews) || 0,
    speakDone: Number(statsIn.speakDone) || 0,
  };
  const writings = Array.isArray(data.writings)
    ? data.writings.filter((item): item is Writing => {
        if (!item || typeof item !== "object") return false;
        const w = item as Writing;
        return typeof w.id === "string" && typeof w.text === "string";
      })
    : [];
  const draftsIn =
    data.drafts && typeof data.drafts === "object" && !Array.isArray(data.drafts)
      ? (data.drafts as Record<string, unknown>)
      : {};
  const drafts: Record<string, string> = {};
  for (const [key, value] of Object.entries(draftsIn)) {
    if (typeof value === "string" && value.trim()) drafts[key] = value;
  }
  const errors = Array.isArray(data.errors)
    ? data.errors.filter((item): item is TutorErrorEntry => {
        if (!item || typeof item !== "object") return false;
        const e = item as TutorErrorEntry;
        return (
          typeof e.id === "string" &&
          typeof e.original === "string" &&
          typeof e.correction === "string" &&
          (e.source === "write" || e.source === "speak" || e.source === "talk")
        );
      }).map((e) => ({
        id: e.id,
        at: typeof e.at === "number" ? e.at : 0,
        source: e.source,
        original: e.original,
        correction: e.correction,
        rule: typeof e.rule === "string" ? e.rule : "",
        context: typeof e.context === "string" ? e.context : "",
        done: e.done === true,
      })).slice(0, 300)
    : [];
  return {
    schema: SCHEMA,
    settings,
    cards: cards.length ? cards : base.cards,
    stats,
    writings: writings.slice(0, 40),
    drafts,
    errors,
  };
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadSnapshot(): Promise<Snapshot> {
  if (typeof indexedDB === "undefined") return freshSnapshot();
  const db = await openDb();
  const raw = await new Promise<unknown>((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const request = tx.objectStore(STORE).get(KEY);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return migrateSnapshot(raw);
}

export async function saveSnapshot(snapshot: Snapshot): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put({ ...snapshot, schema: SCHEMA }, KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}
