import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatAmount, formatDateTime } from "@/lib/utils";
import { ChevronRight, Download } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { Button } from "./ui/button";

type TableTransaction = {
  id: string;
  name: string;
  amount: number;
  date: string;
  type: string;
  pending: boolean;
  paymentChannel: string;
  category: string;
  accountMask?: string;
  transferId?: string | null;
};

function TransactionDetails({ entry, amount }: { entry: TableTransaction; amount: string }) {
  const date = formatDateTime(new Date(entry.date));
  const details = [
    ["Status", entry.pending ? "Processing" : "Complete"],
    ["Account", entry.accountMask && `Ending in ${entry.accountMask}`],
    ["Date", date.dateOnly],
    ["Dhaka time", date.timeOnly],
    ["Channel", entry.paymentChannel],
    ["Category", entry.category],
    ["Transfer ID", entry.transferId],
  ];

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button type="button" aria-label={`View details for ${entry.name}, ${amount}`}
          className="flex w-full items-center gap-1 rounded text-left hover:underline focus-visible:outline-2 focus-visible:outline-blue-700">
          <span className="transaction-name">{entry.name}</span>
          <ChevronRight className="size-4 shrink-0 text-gray-500" aria-hidden />
        </button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto border-gray-200 bg-white sm:max-w-md">
        <SheetHeader className="pr-8 text-left">
          <SheetTitle className="text-gray-950">Transaction details</SheetTitle>
          <SheetDescription className="text-sm text-gray-600">Simulated account activity</SheetDescription>
        </SheetHeader>
        <div className="my-8">
          <p className="text-base font-medium text-gray-700 [overflow-wrap:anywhere]">{entry.name}</p>
          <p className={`mt-1 text-3xl font-semibold tabular-nums [overflow-wrap:anywhere] ${entry.type === "credit" ? "text-emerald-700" : "text-gray-950"}`}>{amount}</p>
        </div>
        <dl className="divide-y divide-gray-100 border-y border-gray-200 text-sm">
          {details.map(([label, value]) => value && (
            <div key={label} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2 py-4">
              <dt className="text-gray-600">{label}</dt>
              <dd className="text-right font-medium text-gray-900 [overflow-wrap:anywhere]">{value}</dd>
            </div>
          ))}
        </dl>
        {entry.transferId && (
          <Button asChild className="mt-6 min-h-11 w-full gap-2 bg-blue-700 text-white hover:bg-blue-800">
            <a href={`/transaction-history/receipt?id=${entry.transferId}`} download>
              <Download className="size-4" aria-hidden /> Download receipt (PDF)
            </a>
          </Button>
        )}
      </SheetContent>
    </Sheet>
  );
}

const TransactionsTable = ({ transactions, showAccount = false }: { transactions: TableTransaction[]; showAccount?: boolean }) => (
  <div className="transactions-table-wrap">
    <Table className="transactions-table">
      <TableHeader className="transactions-table-header">
        <TableRow>
          <TableHead>Transaction</TableHead>
          {showAccount && <TableHead className="max-lg:hidden">Account</TableHead>}
          <TableHead className="text-right">Amount</TableHead>
          <TableHead className="max-lg:hidden">Status</TableHead>
          <TableHead className="max-lg:hidden">Date</TableHead>
          <TableHead className="table-wide-column">Channel</TableHead>
          <TableHead className="table-wide-column">Category</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((transaction) => {
          const isDebit = transaction.type === "debit";
          const signedAmount = `${isDebit ? "−" : "+"}${formatAmount(Math.abs(transaction.amount))}`;
          const date = formatDateTime(new Date(transaction.date)).dateTime;

          return (
            <TableRow key={transaction.id} className="transactions-table-row">
              <TableCell className="transaction-name-cell">
                <TransactionDetails entry={transaction} amount={signedAmount} />
                {transaction.transferId && (
                  <a href={`/transaction-history/receipt?id=${transaction.transferId}`} download
                    className="mt-1 inline-flex py-1 text-xs font-semibold text-blue-700 underline-offset-4 hover:underline">
                    Download receipt (PDF)
                  </a>
                )}
                {showAccount && transaction.accountMask && (
                  <span className="mt-1 block text-xs font-medium text-gray-600 lg:hidden">Ending in {transaction.accountMask}</span>
                )}
                <span className="transaction-mobile-detail lg:hidden">
                  {date} · {transaction.category} · {transaction.pending ? "Processing" : "Complete"}
                </span>
              </TableCell>
              {showAccount && <TableCell className="whitespace-nowrap text-gray-600 max-lg:hidden">{transaction.accountMask ? `Ending in ${transaction.accountMask}` : "—"}</TableCell>}
              <TableCell className={`transaction-amount ${isDebit ? "is-debit" : "is-credit"}`}>
                {signedAmount}
              </TableCell>
              <TableCell className="max-lg:hidden">
                <span className="transaction-status">
                  <span className={`transaction-status-dot ${transaction.pending ? "is-pending" : ""}`} />
                  {transaction.pending ? "Processing" : "Complete"}
                </span>
              </TableCell>
              <TableCell className="whitespace-nowrap text-gray-600 max-lg:hidden">{date}</TableCell>
              <TableCell className="table-wide-column capitalize text-gray-600">{transaction.paymentChannel}</TableCell>
              <TableCell className="table-wide-column text-gray-600">{transaction.category}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  </div>
);

export default TransactionsTable;
