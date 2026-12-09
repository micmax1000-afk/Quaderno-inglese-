import type { Card, Grade } from "./types";

const DAY = 86_400_000;

export function schedule(card: Card, grade: Grade, now = Date.now()): Card {
  let ease = card.ease || 2.5;
  let interval = card.interval || 0;
  let reps = card.reps || 0;
  const lapses = card.lapses || 0;

  if (grade === "again") {
    return {
      ...card,
      ease: Math.max(1.3, ease - 0.2),
      interval: 0,
      reps: 0,
      lapses: lapses + 1,
      firstSeen: card.firstSeen ?? now,
      due: now + 10 * 60 * 1000,
    };
  }

  reps += 1;
  if (reps === 1) interval = grade === "easy" ? 3 : grade === "hard" ? 1 : 2;
  else if (reps === 2) interval = grade === "easy" ? 6 : grade === "hard" ? 2 : 4;
  else {
    const mult = grade === "hard" ? 1.2 : grade === "easy" ? ease * 1.3 : ease;
    interval = Math.max(1, Math.round(interval * mult));
  }
  if (grade === "easy") ease = Math.min(3, ease + 0.08);
  if (grade === "hard") ease = Math.max(1.3, ease - 0.12);

  return { ...card, ease, interval, reps, lapses, firstSeen: card.firstSeen ?? now, due: now + interval * DAY };
}

export function dueCards(cards: Card[], now = Date.now()) {
  return cards
    .filter((c) => c.due <= now)
    .sort((a, b) => a.due - b.due || a.lapses - b.lapses);
}

export function normalizeEn(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
