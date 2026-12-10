import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  fetchNvidiaModels,
  fetchOpenRouterModels,
  mergeLiveModels,
  parseNvidiaCatalog,
  parseOpenRouterCatalog,
} from "./model-catalog.ts";
import { OPENROUTER_MODEL_PRESETS } from "./api-key.ts";

const NOW = Date.parse("2026-12-10T00:00:00Z");

const openRouterSample = {
  data: [
    {
      id: "google/gemini-2.5-flash-lite",
      name: "Google: Gemini 2.5 Flash Lite",
      architecture: { output_modalities: ["text"] },
    },
    {
      id: "openai/gpt-5.2-chat",
      name: "OpenAI: GPT-5.2 Chat",
      architecture: { output_modalities: ["text"] },
    },
    {
      id: "openai/gpt-5-mini",
      name: "OpenAI: GPT-5 Mini",
      expiration_date: "2026-12-11",
      architecture: { output_modalities: ["text"] },
    },
    {
      id: "openai/gpt-4o-mini",
      name: "OpenAI: GPT-4o Mini",
      expiration_date: "2026-12-09",
      architecture: { output_modalities: ["text"] },
    },
    {
      id: "openai/gpt-4o-mini:free",
      name: "OpenAI: GPT-4o Mini (free)",
      architecture: { output_modalities: ["text"] },
    },
    {
      id: "openai/text-embedding-3-small",
      name: "OpenAI: Text Embedding 3 Small",
      architecture: { output_modalities: ["embedding"] },
    },
    { id: "deepseek/deepseek-chat-v3.1", name: "DeepSeek: DeepSeek V3.1" },
  ],
};

describe("catalogo live OpenRouter", () => {
  it("tiene i modelli di testo, toglie scaduti, :free e non-testo", () => {
    const models = parseOpenRouterCatalog(openRouterSample, NOW);
    const ids = models.map((model) => model.id);
    assert.ok(ids.includes("google/gemini-2.5-flash-lite"));
    assert.ok(ids.includes("openai/gpt-5.2-chat"));
    assert.ok(ids.includes("openai/gpt-5-mini"), "non ancora scaduto il 10 dicembre");
    assert.ok(!ids.includes("openai/gpt-4o-mini"), "scaduto il 9 dicembre");
    assert.ok(!ids.includes("openai/gpt-4o-mini:free"), "variante :free");
    assert.ok(!ids.includes("openai/text-embedding-3-small"), "non è testo in uscita");
    assert.ok(ids.includes("deepseek/deepseek-chat-v3.1"), "senza architecture non si scarta");
  });

  it("usa il nome del catalogo come etichetta", () => {
    const models = parseOpenRouterCatalog(openRouterSample, NOW);
    assert.equal(
      models.find((model) => model.id === "openai/gpt-5.2-chat")?.label,
      "OpenAI: GPT-5.2 Chat",
    );
  });

  it("dati non validi danno lista vuota", () => {
    assert.deepEqual(parseOpenRouterCatalog(null, NOW), []);
    assert.deepEqual(parseOpenRouterCatalog({ data: "no" }, NOW), []);
  });
});

describe("catalogo live NVIDIA", () => {
  it("legge gli id e li ordina per etichetta", () => {
    const models = parseNvidiaCatalog({
      data: [
        { id: "nvidia/nemotron-3-ultra-550b-a55b" },
        { id: "google/gemma-3-12b-it" },
        { id: 42 },
        {},
      ],
    });
    assert.deepEqual(
      models.map((model) => model.id),
      ["google/gemma-3-12b-it", "nvidia/nemotron-3-ultra-550b-a55b"],
    );
    assert.equal(
      models.find((model) => model.id === "nvidia/nemotron-3-ultra-550b-a55b")?.label,
      "Nemotron 3 Ultra 550b A55b",
    );
  });

  it("dati non validi danno lista vuota", () => {
    assert.deepEqual(parseNvidiaCatalog({}), []);
  });
});

describe("unione preset + live", () => {
  it("preset per primi, live dopo, senza duplicati", () => {
    const live = parseOpenRouterCatalog(openRouterSample, NOW);
    const merged = mergeLiveModels(OPENROUTER_MODEL_PRESETS, live);
    assert.deepEqual(
      merged.slice(0, OPENROUTER_MODEL_PRESETS.length).map((model) => model.id),
      OPENROUTER_MODEL_PRESETS.map((model) => model.id),
    );
    const ids = merged.map((model) => model.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.includes("openai/gpt-5-mini"), "il live aggiunge modelli fuori dai preset");
  });
});

describe("scaricamento dei cataloghi", () => {
  it("OpenRouter: risposta ok diventa lista", async () => {
    const fetchFn = async () =>
      new Response(JSON.stringify(openRouterSample), { status: 200 });
    const models = await fetchOpenRouterModels(fetchFn as typeof fetch);
    assert.ok(models.some((model) => model.id === "openai/gpt-5.2-chat"));
  });

  it("NVIDIA: errore HTTP diventa errore", async () => {
    const fetchFn = async () => new Response("no", { status: 500 });
    await assert.rejects(fetchNvidiaModels(fetchFn as typeof fetch));
  });
});
