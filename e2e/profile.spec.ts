import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page.getByRole("heading", { name: "Monthly spending" })).toBeVisible();
});

test("reset restores the demo profile but keeps the browser theme", async ({ page }) => {
  await page.goto("/settings");
  const name = page.getByLabel("Display name", { exact: true });
  const dark = page.getByRole("button", { name: "Dark", exact: true });
  await expect(name).toHaveValue("Alex Morgan");
  await name.fill("Riley Chen");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Display name saved.")).toBeVisible();
  await dark.click();
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(name).toHaveValue("Riley Chen");
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Reset demo" }).click();
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await page.goto("/settings");
  await expect(name).toHaveValue("Alex Morgan");
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Light", exact: true }).click();
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
});

test("monthly spending opens the matching category and month in history", async ({ page }) => {
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" });
  await page.getByRole("link", { name: /Groceries/ }).click();
  await expect(page.getByLabel("Search transactions")).toHaveValue("Groceries");
  await expect(page.getByLabel("From", { exact: true })).toHaveValue(today.slice(0, 8) + "01");
  await expect(page.getByLabel("To", { exact: true })).toHaveValue(today);
  await expect(page.getByRole("button", { name: /View details for Corner market/ })).toBeVisible();
  await expect(page.getByText("Greenway Market")).toHaveCount(0);
});
