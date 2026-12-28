import { expect, test } from "@playwright/test";

test("correct an invalid amount and transfer between demo accounts", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: "Try the demo" }).click();
  await page.getByRole("link", { name: "Transfer funds", exact: true }).click();

  const review = page.getByRole("button", { name: "Review transfer" });
  const amount = page.getByLabel("Amount (USD)");
  await amount.fill("0");
  await review.click();
  await expect(page.getByText("Choose a recipient to continue.")).toBeVisible();
  await expect(page.getByText("Amount must be greater than zero.")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  const choices = page.getByRole("group", { name: "To", exact: true });
  await expect(choices.getByRole("button", { name: /Everyday checking/ })).toHaveCount(0);
  await choices.getByRole("button", { name: /Travel savings/ }).click();
  await page.getByLabel("Note (optional)").fill("Train tickets");
  await amount.fill("999999");
  await review.click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Confirm transfer" }).click();
  await expect(dialog.getByRole("alert")).toContainText("does not have enough funds");
  await dialog.getByRole("button", { name: "Edit details" }).click();
  await amount.fill("15.25");
  await review.click();
  await expect(dialog).toContainText("Travel savings");
  await dialog.getByRole("button", { name: "Confirm transfer" }).click();
  await expect(dialog).toContainText("Transfer complete");
  const receipt = await dialog.getByRole("link", { name: /Download receipt/ }).getAttribute("href");
  expect(receipt).toBeTruthy();
  await dialog.getByRole("button", { name: "Done" }).click();

  await page.goto("/transaction-history");
  const entries = page.getByRole("button", { name: /View details for Train tickets/ });
  await expect(entries).toHaveCount(2);
  for (const [sign, mask] of [["−", "4821"], ["+", "9074"]]) {
    await page.getByRole("button", { name: `View details for Train tickets, ${sign}$15.25` }).click();
    await expect(dialog).toContainText(`Ending in ${mask}`);
    await expect(dialog.getByRole("link", { name: /Download receipt/ })).toHaveAttribute("href", receipt!);
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();
  }
});
