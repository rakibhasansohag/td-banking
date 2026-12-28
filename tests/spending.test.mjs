import test from "node:test";
import assert from "node:assert/strict";
import { purchaseRows, spendingWindow, summarizeSpending } from "../lib/spending.ts";

test("month comparisons handle leap days and the year boundary", () => {
  assert.equal(spendingWindow("2024-03-31").previousEnd, "2024-02-29");
  assert.equal(spendingWindow("2025-03-29").previousEnd, "2025-02-28");
  assert.equal(spendingWindow("2025-01-05").previousStart, "2024-12-01");
  assert.equal(spendingWindow("2025-01-05").previousEnd, "2024-12-05");
});

test("purchases use Dhaka dates, exact cents and matching comparison days", () => {
  const activity = {
    date: "2025-02-28T18:00:00Z", amount: 1.01, direction: "debit", category: "Travel", transferId: null,
  };
  const rows = purchaseRows([
    activity,
    { ...activity, direction: "credit" },
    { ...activity, transferId: "transfer" },
    { ...activity, date: "2025-02-28T17:59:59Z" },
    { ...activity, date: "2025-02-01T00:00:00Z" },
  ]);
  const summary = summarizeSpending(spendingWindow("2025-03-01"), [
    ...rows, { day: "2025-03-01", category: "Travel", cents: "99" },
    { day: "2025-03-01", category: "Books", cents: "500" },
  ]);
  assert.equal(summary.previous, 101);
  assert.equal(summary.current, 700);
  assert.deepEqual(summary.categories, [["Books", 500], ["Travel", 200]]);
});
