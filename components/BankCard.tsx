import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { BankingAccount } from "@/lib/banking";
import { formatAmount } from "@/lib/utils";
import Copy from "./Copy";

export default function BankCard({ account, preview }: { preview?: boolean; account: BankingAccount }) {
  return (
    <article className="min-w-0 space-y-3">
      <Link href={`/transaction-history?id=${account.id}`} className="bank-card group" data-type={account.subtype}>
        <div>
          <p className="mb-1 text-sm tabular-nums text-white/90">
            <span className="capitalize">{account.subtype}</span> · Ending in {account.mask}
          </p>
          <h3 className="break-words text-lg font-semibold">{account.name}</h3>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs text-white/90">Available balance</p>
            <p className="text-2xl font-semibold tabular-nums">{formatAmount(account.availableBalance)}</p>
          </div>
          <span className="flex items-center gap-1 py-1 text-sm font-medium group-hover:underline">
            History <ArrowUpRight className="size-4" aria-hidden />
          </span>
        </div>
      </Link>
      {!preview && <Copy title={account.shareableId} mask={account.mask} />}
    </article>
  );
}
