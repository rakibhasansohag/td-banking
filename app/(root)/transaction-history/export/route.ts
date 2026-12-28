import { getAccountActivityPage, getBankingPageData } from "@/lib/banking-data";
import { dhakaDate, readFilters } from "@/lib/history";

function cell(text: string) {
  // Spreadsheet applications may interpret user-entered notes as formulas.
  const safe = /^[\s\uFEFF]*[=+@-]/u.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export async function GET(request: Request) {
  const { user, accounts } = await getBankingPageData();
  if (!user) return new Response(null, { status: 401 });
  const params = new URL(request.url).searchParams;
  const accountId = params.get("id") || undefined;
  const owned = new Map(accounts.map(account => [account.id, account]));
  if (accountId && !owned.has(accountId)) return new Response(null, { status: 404 });
  const filters = readFilters(params);
  if (filters.from && filters.to && filters.from > filters.to) {
    return new Response("Invalid date range", { status: 400 });
  }

  const encoder = new TextEncoder();
  let page = 1;
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode("\uFEFFDate (Asia/Dhaka),Time (Asia/Dhaka),Account,Last four,Transaction,Amount (USD),Status,Channel,Category\r\n"));
    },
    async pull(controller) {
      const result = await getAccountActivityPage({ ownerUserId: user.$id, accountId, filters, page, limit: 100 });
      if (result.page !== page) return controller.close();
      const lines = result.transactions.map(row => {
        const account = owned.get(row.accountId);
        const time = new Date(row.date).toLocaleTimeString("en-GB", { timeZone: "Asia/Dhaka" });
        const amount = (row.direction === "debit" ? -row.amount : row.amount).toFixed(2);
        return [dhakaDate(row.date), time, cell(account?.name ?? ""), cell("Ending in " + account?.mask),
          cell(row.name), amount, row.pending ? "Processing" : "Complete", cell(row.paymentChannel), cell(row.category)].join(",") + "\r\n";
      });
      controller.enqueue(encoder.encode(lines.join("")));
      if (++page > result.totalPages) controller.close();
    },
  });
  return new Response(stream, { headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": 'attachment; filename="td-banking-transactions.csv"',
    "Cache-Control": "private, no-store",
  } });
}
