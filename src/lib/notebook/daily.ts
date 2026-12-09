import type { Card, Level } from "./types";

export const NEW_PER_DAY = 5;

export function todayKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

/**
 * Carte nuove già viste oggi per livello. Una carta conta come "vista" solo
 * dopo la prima recensione (`firstSeen`): le carte seed nascono già nel mazzo
 * ma non risultano viste finché non le apri, così il primo giorno non è
 * esaurito e i giorni successivi ripartono puliti.
 */
export function newSeenToday(
  cards: Card[],
  level: Level,
  now = Date.now(),
): number {
  const day = todayKey(now);
  return cards.filter(
    (card) =>
      card.level === level &&
      typeof card.firstSeen === "number" &&
      todayKey(card.firstSeen) === day,
  ).length;
}

export function newAllowance(cards: Card[], level: Level, now = Date.now()): number {
  return Math.max(0, NEW_PER_DAY - newSeenToday(cards, level, now));
}

/**
 * Sessione di oggi: prima le carte già iniziate in scadenza, poi al massimo
 * NEW_PER_DAY carte nuove del livello scelto. Le altre nuove restano nel
 * mazzo e compaiono nei giorni seguenti.
 */
export function todaysCards(cards: Card[], level: Level, now = Date.now()): Card[] {
  const due = cards
    .filter((card) => card.due <= now)
    .sort((a, b) => a.due - b.due || a.lapses - b.lapses);
  const started = due.filter((card) => card.reps > 0 || card.firstSeen !== undefined);
  const fresh = due.filter((card) => card.reps === 0 && card.firstSeen === undefined && card.level === level);
  const allowance = newAllowance(cards, level, now);
  return [...started, ...fresh.slice(0, allowance)];
}

export function isNewLimitReached(
  cards: Card[],
  level: Level,
  now = Date.now(),
): boolean {
  return newAllowance(cards, level, now) <= 0;
}

/** Bozze di Scrivi, salvate per id del tema. */
export function draftKey(promptId: string): string {
  return `draft:${promptId}`;
}

export function readDraft(
  drafts: Record<string, string>,
  promptId: string,
): string {
  return drafts[draftKey(promptId)] ?? "";
}

export function withDraft(
  drafts: Record<string, string>,
  promptId: string,
  text: string,
): Record<string, string> {
  const key = draftKey(promptId);
  if (!text.trim()) {
    if (!(key in drafts)) return drafts;
    const next = { ...drafts };
    delete next[key];
    return next;
  }
  return { ...drafts, [key]: text };
}
