import HeaderBox from "@/components/HeaderBox";
import { Skeleton, TransactionRowsSkeleton } from "@/components/ui/skeleton";

export default function LoadingHistory() {
  return (
    <section className="transactions" aria-busy="true" aria-label="Loading transaction history">
      <HeaderBox title="Transaction History" subtext="See activity for your simulated bank accounts." />
      <div className="space-y-6">
        <div className="@container space-y-4">
          <div className="grid gap-3 @min-[520px]:grid-cols-2 @min-[880px]:grid-cols-[1fr_1.2fr_10rem_10rem]">
            {["Account", "Search transactions", "From", "To"].map(label => (
              <div key={label} className="space-y-2">
                <p className="text-sm font-medium text-gray-700">{label}</p>
                <Skeleton className="h-11 w-full rounded-lg" />
              </div>
            ))}
          </div>
          <div className="flex justify-between gap-2"><Skeleton className="h-11 w-32" /><Skeleton className="h-11 w-32" /></div>
          <Skeleton className="h-5 w-52" />
        </div>
        <div className="transactions-account border-transparent bg-gray-100">
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-16 w-full md:w-36" />
        </div>
        <TransactionRowsSkeleton />
      </div>
    </section>
  );
}
