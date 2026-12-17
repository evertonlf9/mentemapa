import { test, expect } from "@playwright/test";

test("deve carregar a aplicação MenteMapa", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/MenteMapa/i);
});
