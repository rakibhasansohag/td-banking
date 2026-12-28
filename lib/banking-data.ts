import { dhakaDate, type HistoryFilters } from "./history";
import { getDemoBanking, previewActive } from "./demo";
import "server-only";

import { getDatabase } from "@/lib/database";
import {
  listAccountActivity,
  listBankingAccounts,
  type BankingAccount,
  type BankingActivity,
} from "@/lib/banking";
import { getLoggedInUser } from "@/lib/actions/auth.actions";
import type { AuthUserView } from "@/lib/auth.types";

export type UiTransaction = BankingActivity & {
  type: "debit" | "credit";
  pending: boolean;
  image: string;
};

export type CashFlowDay = { day: string; moneyIn: number; moneyOut: number };

export async function getWeeklyCashFlow(ownerUserId: string): Promise<CashFlowDay[]> {
  if (await previewActive()) return (await getDemoBanking()).days;
  const result = await getDatabase().query<{ day: string; incoming: string; outgoing: string }>(`
    WITH period AS (
      SELECT (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Dhaka')::date AS today
    ), daily AS (
      SELECT (entry.created_at AT TIME ZONE 'Asia/Dhaka')::date AS day,
        SUM(entry.signed_cents) FILTER (WHERE entry.signed_cents > 0) AS incoming,
        SUM(-entry.signed_cents) FILTER (WHERE entry.signed_cents < 0) AS outgoing
      FROM banking_accounts account
      JOIN banking_ledger_entries entry ON entry.account_id = account.id
      CROSS JOIN period
      WHERE account.owner_user_id = $1
        AND entry.created_at >= ((period.today - 6)::timestamp AT TIME ZONE 'Asia/Dhaka')
        AND entry.created_at < ((period.today + 1)::timestamp AT TIME ZONE 'Asia/Dhaka')
      GROUP BY 1
    )
    SELECT to_char(period.today - days.offset_days, 'YYYY-MM-DD') AS day,
      COALESCE(daily.incoming, 0)::text AS incoming,
      COALESCE(daily.outgoing, 0)::text AS outgoing
    FROM period CROSS JOIN generate_series(0, 6) AS days(offset_days)
    LEFT JOIN daily ON daily.day = period.today - days.offset_days
    ORDER BY day`, [ownerUserId]);

  return result.rows.map(({ day, incoming, outgoing }) => ({
    day,
    moneyIn: Number(incoming) / 100,
    moneyOut: Number(outgoing) / 100,
  }));
}

export async function getBankingPageData() {
  const user: AuthUserView | null = await getLoggedInUser();
  if (!user) return { user: null, accounts: [] as BankingAccount[] };

  if (user.preview) return { user, accounts: (await getDemoBanking()).accounts };
  const db = getDatabase();
  const accounts = await listBankingAccounts(db, user.$id);
  return { user, accounts };
}

export async function getAccountActivityPage({
  ownerUserId,
  accountId,
  page = 1,
  limit = 10,
  filters,
}: {
  ownerUserId: string;
  accountId?: string;
  page?: number;
  limit?: number;
  filters?: HistoryFilters;
}) {
  const result = await previewActive()
    ? await previewActivity(accountId, filters, page, limit)
    : await listAccountActivity(getDatabase(), { ownerUserId, accountId, page, limit, filters });
  return {
    ...result,
    transactions: result.transactions.map((transaction) => ({
      ...transaction,
      type: transaction.direction,
      pending: false,
      image: "",
    })),
  };
}

async function previewActivity(accountId: string | undefined, filters: HistoryFilters | undefined, page: number, limit: number) {
  const { accounts, activity } = await getDemoBanking();
  const selected = accounts.find(account => account.id === accountId);
  const rows = activity.filter(row => {
    if (selected && row.accountId !== selected.id) return false;
    if (!filters) return true;
    const day = dhakaDate(row.date);
    if ((filters.from && day < filters.from) || (filters.to && day > filters.to)) return false;
    return [row.name, row.category, row.paymentChannel].some(value => value.toLowerCase().includes(filters.q.toLowerCase()));
  });
  const totalPages = Math.ceil(rows.length / limit);
  const current = Math.min(page, Math.max(1, totalPages));
  return { page: current, totalPages, totalRows: rows.length, transactions: rows.slice((current - 1) * limit, current * limit) };
}
