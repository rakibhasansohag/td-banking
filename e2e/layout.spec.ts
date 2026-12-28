import { expect, test } from "@playwright/test";

test("navigate the responsive dashboard and create a savings account", async ({ page, isMobile, viewport }) => {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  const narrow = isMobile || (viewport?.width ?? 0) < 768;
  if (narrow) {
    await page.getByRole("button", { name: "Open navigation" }).click();
  } else {
    await page.getByRole("button", { name: "Collapse sidebar" }).click();
    await expect(page.locator(".sidebar")).toHaveCSS("width", "80px");
    await page.getByRole("button", { name: "Expand sidebar" }).click();
    await expect(page.locator(".sidebar")).toHaveCSS("width", "264px");
  }
  await page.getByRole("navigation", { name: "Banking" }).getByRole("link", { name: "My Banks" }).click();
  await expect(page.locator(".bank-card")).toHaveCount(2);
  await page.getByRole("button", { name: "Add account", exact: true }).click();
  await page.getByPlaceholder("e.g. Everyday spending").fill("Kitchen remodel");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("combobox").first().click();
  await page.getByRole("option", { name: "Savings" }).click();
  await dialog.getByRole("button", { name: "Create account" }).click();
  await expect(page.locator(".bank-card")).toHaveCount(3);
  await expect(page.locator(".bank-card").filter({ hasText: "Kitchen remodel" })).toContainText(/savings/i);
  for (const path of ["/", "/transaction-history", "/payment-transfer", "/settings"]) {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
