import HeaderBox from "@/components/HeaderBox";
import { Skeleton } from "@/components/ui/skeleton";

export default function LoadingBanks() {
  return (
    <section className="flex min-w-0" aria-busy="true" aria-label="Loading bank accounts">
      <div className="my-banks min-w-0">
        <HeaderBox title="My Bank Accounts" subtext="Manage your simulated bank accounts." />
        <div className="my-banks-section">
          <div className="my-banks-section-heading">
            <div className="space-y-2">
              <h2 className="header-2">Your accounts</h2>
              <Skeleton className="h-4 w-40" />
            </div>
            <Skeleton className="h-10 w-28 rounded-lg" />
          </div>
          <div className="bank-account-grid">
            {[0, 1, 2].map((card) => (
              <div key={card} className="bank-account-item space-y-3">
                <Skeleton className="h-[190px] rounded-[20px]" />
                <Skeleton className="h-[58px] rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
