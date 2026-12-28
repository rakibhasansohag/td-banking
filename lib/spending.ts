import { dhakaDate } from "./history.ts";
import type { BankingActivity } from "./banking.ts";

export function spendingWindow(today: string) {
  const [year, month, day] = today.split("-").map(Number);
  const previousDays = new Date(Date.UTC(year, month - 1, 0)).getUTCDate();
  const previousDate = (d: number) => new Date(Date.UTC(year, month - 2, d)).toISOString().slice(0, 10);
  return {
    today,
    start: today.slice(0, 8) + "01",
    previousStart: previousDate(1),
    previousEnd: previousDate(Math.min(day, previousDays)),
  };
}

export function purchaseRows(activity: BankingActivity[]) {
  return activity.filter(row => row.direction === "debit" && !row.transferId)
    .map(row => ({ day: dhakaDate(row.date), category: row.category, cents: Math.round(row.amount * 100) }));
}

export function summarizeSpending(period: ReturnType<typeof spendingWindow>, rows: { day: string; category: string; cents: number | string }[]) {
  let current = 0;
  let previous = 0;
  const totals = new Map<string, number>();
  for (const { day, category, cents } of rows) {
    if (day >= period.start && day <= period.today) {
      current += Number(cents);
      totals.set(category, (totals.get(category) ?? 0) + Number(cents));
    } else if (day >= period.previousStart && day <= period.previousEnd) {
      previous += Number(cents);
    }
  }
  return { ...period, current, previous, categories: Array.from(totals).sort((a, b) => b[1] - a[1]) };
}
