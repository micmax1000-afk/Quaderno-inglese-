import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  NEW_PER_DAY,
  isNewLimitReached,
  newAllowance,
  newSeenToday,
  readDraft,
  todaysCards,
  withDraft,
} from "./daily.ts";
import type { Card } from "./types.ts";

const NOW = Date.UTC(2024, 0, 15, 12, 0, 0);
const DAY = 86_400_000;

function card(partial: Partial<Card>): Card {
  return {
    id: "x",
    en: "word",
    it: "parola",
    example: "",
    level: "A1",
    ease: 2.5,
    interval: 0,
    due: NOW,
    reps: 0,
    lapses: 0,
    source: "seed",
    ...partial,
  };
}

describe("limite giornaliero di parole nuove", () => {
  it("mostra al massimo 5 parole nuove del livello scelto", () => {
    const cards = Array.from({ length: 12 }, (_, i) =>
      card({ id: `n${i}`, due: NOW - i * 1000 }),
    );
    const session = todaysCards(cards, "A1", NOW);
    assert.equal(session.length, NEW_PER_DAY);
  });

  it("le carte già iniziate passano prima e non consumano il limite", () => {
    const cards = [
      ...Array.from({ length: 8 }, (_, i) =>
        card({ id: `n${i}`, due: NOW - 5000 + i }),
      ),
      card({ id: "old", reps: 3, due: NOW - 1000 }),
    ];
    const session = todaysCards(cards, "A1", NOW);
    assert.equal(session[0].id, "old");
    assert.equal(session.length, 1 + NEW_PER_DAY);
  });

  it("le parole nuove degli altri livelli non entrano nella sessione", () => {
    const cards = [
      card({ id: "a1", level: "A1" }),
      card({ id: "b2", level: "B2" }),
    ];
    const session = todaysCards(cards, "A1", NOW);
    assert.deepEqual(
      session.map((c) => c.id),
      ["a1"],
    );
  });

  it("conta solo le nuove viste oggi, non quelle di ieri", () => {
    const cards = [
      card({ id: "today", firstSeen: NOW }),
      card({ id: "yesterday", firstSeen: NOW - DAY }),
      card({ id: "started", reps: 2, firstSeen: NOW - DAY }),
    ];
    assert.equal(newSeenToday(cards, "A1", NOW), 1);
    assert.equal(newAllowance(cards, "A1", NOW), NEW_PER_DAY - 1);
    assert.equal(isNewLimitReached(cards, "A1", NOW), false);
  });

  it("segnala il limite raggiunto dopo 5 nuove viste oggi", () => {
    const cards = Array.from({ length: NEW_PER_DAY }, (_, i) =>
      card({ id: `n${i}`, firstSeen: NOW - i }),
    );
    assert.equal(isNewLimitReached(cards, "A1", NOW), true);
    assert.equal(newAllowance(cards, "A1", NOW), 0);
  });
});

describe("bozze di Scrivi", () => {
  it("salva e rilegge la bozza per tema", () => {
    const drafts = withDraft({}, "p1", "My text");
    assert.equal(readDraft(drafts, "p1"), "My text");
    assert.equal(readDraft(drafts, "p2"), "");
  });

  it("toglie la bozza quando il testo viene svuotato", () => {
    const drafts = withDraft(withDraft({}, "p1", "My text"), "p1", "   ");
    assert.equal(readDraft(drafts, "p1"), "");
    assert.equal("draft:p1" in drafts, false);
  });
});
