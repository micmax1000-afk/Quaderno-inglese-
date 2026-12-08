import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SEED_WORDS } from "./content.ts";
import { normalizeEn } from "./srs.ts";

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
