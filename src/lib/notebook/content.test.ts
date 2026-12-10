import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LISTEN_ITEMS, SEED_WORDS, WRITE_PROMPTS } from "./content.ts";
import { normalizeEn } from "./srs.ts";
import wordsA1 from "./data/words-a1.json" with { type: "json" };
import wordsA2 from "./data/words-a2.json" with { type: "json" };
import wordsB1 from "./data/words-b1.json" with { type: "json" };
import wordsB2 from "./data/words-b2.json" with { type: "json" };
import writePrompts from "./data/write-prompts.json" with { type: "json" };
import listenItems from "./data/listen-items.json" with { type: "json" };
import dialogues from "./data/dialogues.json" with { type: "json" };
import { LEVELS, type Level } from "./types.ts";

const LEVELS_SET = new Set<string>(LEVELS);

function assertUniqueIds(ids: string[], what: string) {
  assert.equal(new Set(ids).size, ids.length, `${what}: id duplicati`);
}

describe("SEED_WORDS", () => {
  it("has no duplicate English words (case-insensitive)", () => {
    const seen = new Map<string, number>();
    for (const word of SEED_WORDS) {
      const key = normalizeEn(word.en);
      seen.set(key, (seen.get(key) ?? 0) + 1);
    }
    const duplicates = [...seen.entries()]
      .filter(([, count]) => count > 1)
      .map(([word]) => word);
    assert.deepEqual(duplicates, []);
  });

  it("has non-empty en, it and example for every word", () => {
    for (const word of SEED_WORDS) {
      assert.ok(word.en.trim(), `missing en: ${JSON.stringify(word)}`);
      assert.ok(word.it.trim(), `missing it: ${JSON.stringify(word)}`);
      assert.ok(word.example.trim(), `missing example: ${JSON.stringify(word)}`);
    }
  });
});

describe("contenuti in JSON (src/lib/notebook/data)", () => {
  it("ogni file di parole contiene solo il suo livello, con campi validi", () => {
    const files: [string, Level, unknown][] = [
      ["words-a1", "A1", wordsA1],
      ["words-a2", "A2", wordsA2],
      ["words-b1", "B1", wordsB1],
      ["words-b2", "B2", wordsB2],
    ];
    for (const [name, level, data] of files) {
      assert.ok(Array.isArray(data) && data.length > 0, `${name}: file vuoto`);
      for (const word of data as { en: string; it: string; example: string; level: string }[]) {
        assert.equal(word.level, level, `${name}: livello sbagliato in ${word.en}`);
        assert.ok(word.en.trim() && word.it.trim() && word.example.trim(), `${name}: campi vuoti`);
      }
    }
  });

  it("ogni livello ha parole, temi e frasi d'ascolto", () => {
    for (const level of LEVELS) {
      assert.ok(SEED_WORDS.some((word) => word.level === level), `parole ${level}`);
      assert.ok(WRITE_PROMPTS.some((prompt) => prompt.level === level), `temi ${level}`);
      assert.ok(LISTEN_ITEMS.some((item) => item.level === level), `ascolto ${level}`);
    }
  });

  it("i temi di scrittura hanno id unici, livelli validi e campi non vuoti", () => {
    const prompts = writePrompts as { id: string; level: string; title: string; promptIt: string; tips: string[]; keywords: string[]; example: string }[];
    assertUniqueIds(
      prompts.map((prompt) => prompt.id),
      "temi",
    );
    for (const prompt of prompts) {
      assert.ok(LEVELS_SET.has(prompt.level), `tema ${prompt.id}: livello non valido`);
      assert.ok(prompt.title.trim() && prompt.promptIt.trim() && prompt.example.trim());
      assert.ok(prompt.tips.length > 0 && prompt.keywords.length > 0);
      assert.ok(prompt.tips.every((tip) => tip.trim()));
      assert.ok(prompt.keywords.every((keyword) => keyword.trim()));
    }
  });

  it("le frasi d'ascolto hanno id unici, livelli validi e campi non vuoti", () => {
    const items = listenItems as { id: string; level: string; it: string; en: string }[];
    assertUniqueIds(
      items.map((item) => item.id),
      "ascolto",
    );
    for (const item of items) {
      assert.ok(LEVELS_SET.has(item.level), `ascolto ${item.id}: livello non valido`);
      assert.ok(item.it.trim() && item.en.trim());
    }
  });

  it("i dialoghi hanno id unici e ogni battuta ha testo e almeno una scelta", () => {
    const packs = dialogues as { id: string; title: string; beats: { tutor: string; tutorIt: string; choices: { label: string; en: string }[] }[] }[];
    assertUniqueIds(
      packs.map((pack) => pack.id),
      "dialoghi",
    );
    for (const pack of packs) {
      assert.ok(pack.title.trim());
      assert.ok(pack.beats.length > 0, `dialogo ${pack.id}: senza battute`);
      for (const beat of pack.beats) {
        assert.ok(beat.tutor.trim() && beat.tutorIt.trim());
        assert.ok(beat.choices.length > 0, `dialogo ${pack.id}: battuta senza scelte`);
        for (const choice of beat.choices) {
          assert.ok(choice.label.trim() && choice.en.trim());
        }
      }
    }
  });
});
