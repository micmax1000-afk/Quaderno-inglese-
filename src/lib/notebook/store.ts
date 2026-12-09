import { create } from "zustand";
import { loadSnapshot, migrateSnapshot, saveSnapshot, seedCards } from "./db";
import { withDraft } from "./daily";
import { dueCards, normalizeEn, schedule } from "./srs";
import type { Card, Grade, Level, Screen, Settings, Snapshot, Stats, TutorError, TutorErrorEntry } from "./types";

type Notebook = Snapshot & {
  ready: boolean;
  screen: Screen;
  sessionReviews: number;
  hydrate: () => Promise<void>;
  setScreen: (screen: Screen) => void;
  patchSettings: (patch: Partial<Settings>) => void;
  review: (id: string, grade: Grade) => void;
  addCard: (input: { en: string; it: string; example?: string; level: Level }) => boolean;
  record: (kind: "write" | "talk" | "speak", text?: { promptId: string; text: string; offlineScore: number }) => void;
  logTutorErrors: (source: TutorErrorEntry["source"], context: string, errors: TutorError[]) => void;
  markErrorDone: (id: string, done: boolean) => void;
  clearErrors: () => void;
  setDraft: (promptId: string, text: string) => void;
  addMinutes: (minutes: number) => void;
  replaceAll: (raw: unknown) => string | null;
  reset: () => void;
};

let persistTimer = 0;

function persist(get: () => Notebook) {
  if (typeof window === "undefined") return;
  window.clearTimeout(persistTimer);
  persistTimer = window.setTimeout(() => {
    const state = get();
    void saveSnapshot({
      schema: state.schema,
      settings: state.settings,
      cards: state.cards,
      stats: state.stats,
      writings: state.writings,
      drafts: state.drafts,
      errors: state.errors,
    });
  }, 80);
}

function touch(stats: Stats, kind?: "write" | "talk" | "speak" | "review", minutes = 0): Stats {
  const day = new Date().toISOString().slice(0, 10);
  const next: Stats = { ...stats, days: { ...stats.days } };
  if (next.lastDay && next.lastDay !== day) {
    const prev = new Date(`${next.lastDay}T12:00:00`).getTime();
    const cur = new Date(`${day}T12:00:00`).getTime();
    const diff = Math.round((cur - prev) / 86_400_000);
    next.streak = diff === 1 ? (next.streak || 0) + 1 : 1;
  } else if (!next.lastDay) {
    next.streak = 1;
  }
  next.lastDay = day;
  if (minutes > 0) {
    next.minutes += minutes;
    next.days[day] = (next.days[day] || 0) + minutes;
  } else if (next.days[day] == null) {
    next.days[day] = 0;
  }
  if (kind === "write") next.writeDone += 1;
  if (kind === "talk") next.talkTurns += 1;
  if (kind === "speak") next.speakDone += 1;
  if (kind === "review") next.reviews += 1;
  return next;
}

const blank = migrateSnapshot(null);

export const useNotebook = create<Notebook>((set, get) => ({
  ...blank,
  ready: false,
  screen: "home",
  sessionReviews: 0,
  hydrate: async () => {
    const snapshot = await loadSnapshot();
    set({ ...snapshot, ready: true });
  },
  setScreen: (screen) => set({ screen }),
  patchSettings: (patch) => {
    set({ settings: { ...get().settings, ...patch } });
    persist(get);
  },
  review: (id, grade) => {
    const cards = get().cards.map((card) => (card.id === id ? schedule(card, grade) : card));
    set({
      cards,
      sessionReviews: get().sessionReviews + 1,
      stats: touch(get().stats, "review"),
    });
    persist(get);
  },
  addCard: (input) => {
    const en = input.en.trim();
    const it = input.it.trim();
    if (!en || !it) return false;
    const key = normalizeEn(en);
    if (get().cards.some((card) => normalizeEn(card.en) === key)) return false;
    const card: Card = {
      id: `user-${Date.now()}`,
      en,
      it,
      example: (input.example || "").trim(),
      level: input.level,
      ease: 2.5,
      interval: 0,
      reps: 0,
      lapses: 0,
      source: input.example ? "saved" : "user",
      due: Date.now(),
    };
    set({ cards: [card, ...get().cards] });
    persist(get);
    return true;
  },
  record: (kind, writing) => {
    const writings = writing
      ? [
          {
            id: `w-${Date.now()}`,
            at: Date.now(),
            promptId: writing.promptId,
            text: writing.text,
            offlineScore: writing.offlineScore,
          },
          ...get().writings,
        ].slice(0, 40)
      : get().writings;
    set({ writings, stats: touch(get().stats, kind) });
    persist(get);
  },
  logTutorErrors: (source, context, errors) => {
    const clean = errors.filter((e) => e.original?.trim() && e.correction?.trim());
    if (!clean.length) return;
    const now = Date.now();
    const existing = new Set(
      get().errors.filter((e) => !e.done).map((e) => `${e.source}|${e.original.trim().toLowerCase()}|${e.correction.trim().toLowerCase()}`),
    );
    const seen = new Set<string>();
    const entries: TutorErrorEntry[] = [];
    for (const [index, error] of clean.entries()) {
      const key = `${source}|${error.original.trim().toLowerCase()}|${error.correction.trim().toLowerCase()}`;
      if (existing.has(key) || seen.has(key)) continue;
      seen.add(key);
      entries.push({
        id: `err-${now}-${index}-${Math.random().toString(36).slice(2, 8)}`,
        at: now,
        source,
        original: error.original.trim(),
        correction: error.correction.trim(),
        rule: (error.rule || "").trim(),
        context: (context || "").trim().slice(0, 160),
        done: false,
      });
    }
    if (!entries.length) return;
    set({ errors: [...entries, ...get().errors].slice(0, 300) });
    persist(get);
  },
  markErrorDone: (id, done) => {
    set({ errors: get().errors.map((e) => (e.id === id ? { ...e, done } : e)) });
    persist(get);
  },
  clearErrors: () => {
    set({ errors: [] });
    persist(get);
  },
  setDraft: (promptId, text) => {
    set({ drafts: withDraft(get().drafts, promptId, text) });
    persist(get);
  },
  addMinutes: (minutes) => {
    if (minutes <= 0) return;
    set({ stats: touch(get().stats, undefined, minutes) });
    persist(get);
  },
  replaceAll: (raw) => {
    try {
      const snapshot = migrateSnapshot(raw);
      if (!snapshot.cards.length) return "Il file non contiene un quaderno valido.";
      set({ ...snapshot });
      persist(get);
      return null;
    } catch {
      return "Non riesco a leggere questo file.";
    }
  },
  reset: () => {
    const snapshot = migrateSnapshot(null);
    snapshot.cards = seedCards();
    set({ ...snapshot, sessionReviews: 0, screen: "home" });
    persist(get);
  },
}));

export function selectDue(cards: Card[]) {
  return dueCards(cards);
}
