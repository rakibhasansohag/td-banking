import Link from "next/link";
import type { summarizeSpending } from "@/lib/spending";
import { formatAmount } from "@/lib/utils";

const calendar = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export default function MonthlySpending({ summary }: { summary: ReturnType<typeof summarizeSpending> }) {
  const { current, previous, start, today, previousStart, previousEnd, categories } = summary;
  const change = current - previous;
  const comparison = change === 0 ? "Same as" : formatAmount(Math.abs(change) / 100) + (change < 0 ? " less than" : " more than");

  return (
    <section aria-labelledby="spending-title" className="grid min-w-0 gap-5 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 lg:grid-cols-[2fr_3fr] lg:gap-8">
      <div>
        <h2 id="spending-title" className="text-sm font-semibold text-gray-900">Monthly spending</h2>
        <p className="mt-1 text-xs text-gray-600">{calendar.formatRange(new Date(start), new Date(today))} · All accounts, excluding transfers</p>
        <p className="mt-3 text-2xl font-semibold tabular-nums text-gray-900">{formatAmount(current / 100)}</p>
        <p className="mt-1 text-sm text-gray-600">{comparison} {calendar.formatRange(new Date(previousStart), new Date(previousEnd))} ({formatAmount(previous / 100)})</p>
      </div>
      {current ? (
        <ul className="grid min-w-0 content-center gap-3 sm:grid-cols-2 sm:gap-x-6">
          {categories.map(([category, cents]) => (
            <li key={category} className="min-w-0">
              <Link href={`/transaction-history?${new URLSearchParams({ from: start, to: today, q: category })}`}
                className="flex flex-wrap justify-between gap-x-2 rounded-sm py-1 text-sm hover:underline focus-visible:outline-2 focus-visible:outline-blue-600">
                <span className="font-medium text-blue-700">{category}</span>
                <span className="font-semibold tabular-nums text-gray-900">{formatAmount(cents / 100)}</span>
              </Link>
              <div aria-hidden="true" className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-blue-600" style={{ width: `${100 * cents / current}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="self-center text-sm text-gray-600">No purchases yet this month.</p>}
    </section>
  );
}
