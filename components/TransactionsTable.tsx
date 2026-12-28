import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatAmount, formatDateTime } from "@/lib/utils";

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
                <span className="transaction-name">{transaction.name}</span>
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
