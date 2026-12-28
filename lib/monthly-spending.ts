import "server-only";
import { getDatabase } from "./database";
import { getDemoBanking } from "./demo";
import { dhakaDate } from "./history";
import { purchaseRows, spendingWindow, summarizeSpending } from "./spending";
import type { AuthUserView } from "./auth.types";

export async function getMonthlySpending(user: AuthUserView) {
  const period = spendingWindow(dhakaDate(new Date().toISOString()));
  if (user.preview) {
    return summarizeSpending(period, purchaseRows((await getDemoBanking()).activity));
  }
  const { rows } = await getDatabase().query<{ day: string; category: string; cents: string }>(`
    SELECT to_char(e.created_at AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD') AS day,
      e.category, SUM(-e.signed_cents) AS cents
    FROM banking_accounts a
    JOIN banking_ledger_entries e ON a.id = e.account_id
    WHERE a.owner_user_id = $1 AND e.signed_cents < 0 AND e.transfer_id IS NULL
      AND e.created_at >= ($2::date::timestamp AT TIME ZONE 'Asia/Dhaka')
      AND e.created_at <= CURRENT_TIMESTAMP
    GROUP BY 1, 2`, [user.$id, period.previousStart]);
  return summarizeSpending(period, rows);
}
