import type { Card, Level } from "./types";

export const NEW_PER_DAY = 5;

export function todayKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

/**
 * Carte nuove già viste oggi per livello: una carta è "nuova" se non è mai
 * stata ripassata (reps === 0) ed è entrata oggi. Le carte seed nascono già
 * tutte nel mazzo: contano solo quelle il cui `due` cade oggi, così il primo
 * giorno non risulta tutto esaurito e i giorni successivi partono puliti.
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
      card.reps === 0 &&
      todayKey(card.due) === day,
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
  const started = due.filter((card) => card.reps > 0);
  const fresh = due.filter((card) => card.reps === 0 && card.level === level);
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
