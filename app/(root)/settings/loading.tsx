import HeaderBox from "@/components/HeaderBox";
import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsLoading() {
  return (
    <section className="transactions" aria-busy="true" aria-label="Loading settings">
      <HeaderBox title="Settings" subtext="Manage your profile and appearance." />
      <div className="grid gap-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 lg:grid-cols-[minmax(12rem,1fr)_2fr] lg:gap-10">
        <div className="space-y-3"><Skeleton className="h-5 w-20" /><Skeleton className="h-12 w-full" /></div>
        <div className="space-y-5">
          <Skeleton className="h-5 w-32" /><Skeleton className="h-11 w-full" />
          <Skeleton className="h-12 w-48 max-w-full" /><Skeleton className="h-11 w-32 max-sm:w-full" />
        </div>
      </div>
      <Skeleton className="h-32 w-full rounded-2xl" />
    </section>
  );
}
