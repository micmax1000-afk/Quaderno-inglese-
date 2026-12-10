import { expect, test } from "@playwright/test";

test("la home si monta", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/Quaderno/);
  await expect(page.getByRole("banner").getByText("Quaderno", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Oggi" })).toBeVisible();
});
