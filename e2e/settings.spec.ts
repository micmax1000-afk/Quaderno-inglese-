import { expect, type Page, test } from "@playwright/test";

async function openSettings(page: Page) {
  const button = page.getByRole("button", { name: "Impostazioni" });
  const heading = page.getByRole("heading", { name: "Impostazioni" });
  // Il dev server a freddo idrata lentamente: un click può perdersi
  // prima dell'hydration, quindi riprovo finché la schermata si apre.
  await expect(async () => {
    await button.click();
    await expect(heading).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 20000 });
}

test("le impostazioni hanno un menù a tendina per i modelli", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);

  await expect(page.locator("text=Versione 1.2.0 installata.").first()).toBeVisible();

  const openRouter = page.getByLabel("Modello OpenRouter", { exact: true });
  await expect(openRouter).toBeVisible();
  // La lista è live: con rete ci sono centinaia di modelli, senza rete
  // restano i 4 consigliati. In entrambi i casi i preset ci sono.
  await expect(openRouter.locator('option[value="google/gemini-2.5-flash-lite"]')).toHaveCount(1);
  await expect(openRouter).toHaveValue("google/gemini-2.5-flash-lite");
  await expect(openRouter.locator('option[value="google/gemini-2.5-flash-lite"]')).toHaveText(
    "Gemini 2.5 Flash Lite",
  );
  await expect(openRouter.locator('option[value="openai/gpt-5.2-chat"]')).toHaveText(
    "GPT-5.2 Chat",
  );
  await expect(page.locator("text=google/gemini-2.5-flash-lite").first()).toBeVisible();

  const nvidia = page.getByLabel("Modello NVIDIA", { exact: true });
  await expect(nvidia).toBeVisible();
  await expect(nvidia.locator('option[value="nvidia/nemotron-3-ultra-550b-a55b"]')).toHaveCount(1);
  await expect(nvidia).toHaveValue("nvidia/nemotron-3-ultra-550b-a55b");
  await expect(nvidia.locator('option[value="nvidia/nemotron-3.5-lightning-30b-a3b"]')).toHaveText(
    "Nemotron 3.5 Lightning",
  );
  await expect(page.locator("text=nvidia/nemotron-3-ultra-550b-a55b").first()).toBeVisible();
});

test("il modello si può anche scrivere a mano", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);

  const manual = page.getByLabel("Modello OpenRouter scritto a mano");
  await expect(manual).toBeVisible();
  await manual.fill("test/modello-manuale");
  await page.getByRole("button", { name: "Usa", exact: true }).first().click();
  const openRouter = page.getByLabel("Modello OpenRouter", { exact: true });
  await expect(openRouter).toHaveValue("test/modello-manuale");
  await expect(
    openRouter.locator('option[value="test/modello-manuale"]'),
  ).toHaveText("Modello salvato (test/modello-manuale)");
});
