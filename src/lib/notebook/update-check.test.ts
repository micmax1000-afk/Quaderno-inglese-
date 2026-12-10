import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { APP_VERSION, checkForUpdate, compareVersions, isNewerVersion } from "./update-check.ts";

describe("confronto versioni", () => {
  it("ordina le versioni per numero", () => {
    assert.ok(compareVersions("1.2.0", "1.1.0") > 0);
    assert.ok(compareVersions("1.1.0", "1.2.0") < 0);
    assert.equal(compareVersions("1.2.0", "1.2.0"), 0);
    assert.ok(compareVersions("1.10.0", "1.2.0") > 0, "10 > 2, non confronto di stringhe");
    assert.ok(compareVersions("1.2", "1.2.0") === 0, "parti mancanti valgono 0");
  });

  it("isNewerVersion è vera solo per versioni maggiori", () => {
    assert.equal(isNewerVersion("1.2.0", "1.1.0"), true);
    assert.equal(isNewerVersion("1.1.0", "1.2.0"), false);
    assert.equal(isNewerVersion("1.2.0", "1.2.0"), false);
  });

  it("la versione dell'app è 1.2.0", () => {
    assert.equal(APP_VERSION, "1.2.0");
  });
});

describe("controllo aggiornamenti", () => {
  it("restituisce la versione nuova quando c'è", async () => {
    const fetchFn = async () =>
      new Response(JSON.stringify({ version: "1.3.0" }), { status: 200 });
    assert.equal(await checkForUpdate(fetchFn as typeof fetch, "1.2.0"), "1.3.0");
  });

  it("restituisce null se l'app è aggiornata", async () => {
    const fetchFn = async () =>
      new Response(JSON.stringify({ version: "1.2.0" }), { status: 200 });
    assert.equal(await checkForUpdate(fetchFn as typeof fetch, "1.2.0"), null);
  });

  it("restituisce null senza rete o con file non valido", async () => {
    const failing = async () => {
      throw new Error("offline");
    };
    assert.equal(await checkForUpdate(failing as typeof fetch, "1.2.0"), null);
    const badJson = async () => new Response(JSON.stringify({ version: 42 }), { status: 200 });
    assert.equal(await checkForUpdate(badJson as typeof fetch, "1.2.0"), null);
    const notFound = async () => new Response("no", { status: 404 });
    assert.equal(await checkForUpdate(notFound as typeof fetch, "1.2.0"), null);
  });
});
