import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_NVIDIA_MODEL,
  DEFAULT_OPENROUTER_MODEL,
  NVIDIA_MODEL_PRESETS,
  OPENROUTER_MODEL_PRESETS,
  modelOptions,
} from "./api-key.ts";

function checkPresets(presets: readonly { id: string; label: string; note: string }[]) {
  assert.ok(presets.length >= 2, "almeno due modelli per provider");
  const ids = presets.map((preset) => preset.id);
  assert.equal(new Set(ids).size, ids.length, "id dei modelli unici");
  for (const preset of presets) {
    assert.ok(preset.id.includes("/"), `id con provider: ${preset.id}`);
    assert.ok(preset.label.trim(), `etichetta per ${preset.id}`);
    assert.ok(preset.note.trim(), `nota per ${preset.id}`);
  }
}

describe("preset dei modelli del tutor", () => {
  it("i modelli predefiniti sono nella lista verificata", () => {
    checkPresets(OPENROUTER_MODEL_PRESETS);
    checkPresets(NVIDIA_MODEL_PRESETS);
    assert.ok(OPENROUTER_MODEL_PRESETS.some((preset) => preset.id === DEFAULT_OPENROUTER_MODEL));
    assert.ok(NVIDIA_MODEL_PRESETS.some((preset) => preset.id === DEFAULT_NVIDIA_MODEL));
  });

  it("il primo preset è il modello predefinito", () => {
    assert.equal(OPENROUTER_MODEL_PRESETS[0].id, DEFAULT_OPENROUTER_MODEL);
    assert.equal(NVIDIA_MODEL_PRESETS[0].id, DEFAULT_NVIDIA_MODEL);
  });

  it("un modello salvato fuori lista resta come opzione extra", () => {
    const options = modelOptions(OPENROUTER_MODEL_PRESETS, "openai/gpt-5-mini");
    assert.equal(options.length, OPENROUTER_MODEL_PRESETS.length + 1);
    const saved = options.at(-1);
    assert.equal(saved?.id, "openai/gpt-5-mini");
    assert.match(saved?.label ?? "", /Modello salvato/);
  });

  it("un modello salvato in lista non viene duplicato", () => {
    const options = modelOptions(NVIDIA_MODEL_PRESETS, DEFAULT_NVIDIA_MODEL);
    assert.equal(options.length, NVIDIA_MODEL_PRESETS.length);
  });

  it("un modello salvato vuoto non aggiunge opzioni", () => {
    assert.equal(
      modelOptions(OPENROUTER_MODEL_PRESETS, "  ").length,
      OPENROUTER_MODEL_PRESETS.length,
    );
  });
});
