import { expect, type Page, test } from "@playwright/test";

async function openScreen(page: Page, name: string) {
  const button = page.getByRole("button", { name, exact: true });
  const heading = page.getByRole("heading", { name, exact: true });
  // Il dev server a freddo idrata lentamente: un click può perdersi
  // prima dell'hydration, quindi riprovo finché la schermata si apre.
  await expect(async () => {
    await button.click();
    await expect(heading).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 20000 });
}

test("ripasso: mostra il significato e valuta la parola", async ({ page }) => {
  await page.goto("/");
  await openScreen(page, "Parole");

  await expect(page.getByRole("heading", { name: "Parole", exact: true })).toBeVisible();
  const show = page.getByRole("button", { name: "Mostra il significato" });
  await expect(show).toBeVisible();
  await show.click();
  // Dopo "Mostra il significato" compaiono traduzione ed esempio
  // (la prima carta in scadenza è "hello" -> "ciao").
  await expect(page.locator("text=ciao").first()).toBeVisible();
  const word = await page.locator("h2.font-display").first().textContent();
  await page.getByRole("button", { name: "Bene", exact: true }).click();
  // Dopo la valutazione la carta cambia o il ripasso finisce.
  await expect(async () => {
    const now = await page.locator("h2.font-display").first().textContent();
    const done = await page
      .getByRole("heading", { name: /Niente in scadenza|Otto parole bastano/ })
      .count();
    expect(now !== word || done > 0).toBe(true);
  }).toPass({ timeout: 5000 });
});

test("ripasso: il mazzo si cerca e si sfoglia", async ({ page }) => {
  await page.goto("/");
  await openScreen(page, "Parole");

  await page.getByRole("button", { name: "Mazzo", exact: true }).click();
  await page.getByLabel("Cerca nel mazzo").fill("hello");
  await expect(page.locator("li", { hasText: "hello" }).first()).toBeVisible();
  await expect(page.locator("li", { hasText: "hello" }).first()).toContainText("ciao");
});

test("scrittura: il voto sul dispositivo arriva senza chiave", async ({ page }) => {
  await page.goto("/");
  await openScreen(page, "Scrivi");

  await expect(page.getByRole("heading", { name: "Scrivi", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Presentati" })).toBeVisible();
  await page.getByPlaceholder("Scrivi in inglese…").fill("I am Giulia. I am from Naples. I like the sea.");
  await page.getByRole("button", { name: "Chiedi a Tutor" }).click();
  await expect(page.locator("text=Sul dispositivo").first()).toBeVisible();
});

test("ascolto: il confronto locale mostra il punteggio", async ({ page }) => {
  await page.goto("/");
  await openScreen(page, "Ascolta");

  await expect(page.getByRole("heading", { name: "Ascolta", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Mi chiamo Anna/ })).toBeVisible();
  await page.getByPlaceholder("Scrivi o detta in inglese").fill("My name is Anna and I live in Turin.");
  await page.getByRole("button", { name: "Confronta", exact: true }).click();
  await expect(page.locator("text=Vicino al modello").first()).toBeVisible();
  await expect(page.locator("text=My name is Anna and I live in Turin.").first()).toBeVisible();
});

test("dialoghi: la scena guidata avanza con le scelte", async ({ page }) => {
  await page.goto("/");
  await openScreen(page, "Dialoghi");

  await expect(page.getByRole("heading", { name: "Dialoghi", exact: true })).toBeVisible();
  await expect(page.locator("text=Hi. Where are you going today?").first()).toBeVisible();
  await page.getByRole("button", { name: "A Roma, in treno" }).click();
  await expect(page.locator("text=I am going to Rome by train.").first()).toBeVisible();
  await expect(page.locator("text=Do you have a ticket already?").first()).toBeVisible();
});
