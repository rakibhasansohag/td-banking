import HeaderBox from "@/components/HeaderBox";
import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingBanks() {
  return (
    <section className="my-banks" aria-busy="true" aria-label="Loading bank accounts">
      <HeaderBox title="My Bank Accounts" subtext="To receive a demo transfer, give the sender your email and the share code for the account below." />
      <div className="space-y-5">
        <div className="dashboard-actions flex-wrap justify-between max-sm:items-start">
          <div className="space-y-2">
            <h2 className="header-2">Your accounts</h2>
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="h-10 w-28 rounded-lg" />
        </div>
        <div className="bank-account-grid">
          {[0, 1, 2].map((card) => (
            <div key={card} className="min-w-0 space-y-3">
              <Skeleton className="h-44 rounded-xl" />
              <Skeleton className="h-11 rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
