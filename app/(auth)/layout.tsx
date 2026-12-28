import Image from "next/image";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { formatAmount } from "@/lib/utils";

const activity = [
  { name: "Opening balance", amount: 1250 },
  { name: "Grocery purchase", amount: -24.5 },
  { name: "Cash deposit", amount: 24.5 },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh bg-white font-inter lg:grid-cols-2">
      <div className="flex min-w-0 flex-col justify-center px-5 py-8 sm:px-10 sm:py-12">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-9 flex items-center gap-2 font-ibm-plex-serif text-2xl font-bold text-gray-950">
            <Image src="/icons/logo.svg" width={34} height={34} alt="" />
            TD Banking
          </div>
          {children}
        </div>
      </div>
      <aside aria-label="Sample account" className="hidden items-center justify-center bg-[#edf4fc] p-12 lg:flex">
        <div className="w-full max-w-[420px]">
          <div className="bank-card !min-h-56 !p-7">
            <div className="flex items-center justify-between text-sm">
              <span>Demo checking</span>
              <span>•••• 4821</span>
            </div>
            <div>
              <p className="text-sm text-white/90">Available balance</p>
              <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">
                {formatAmount(activity.reduce((sum, item) => sum + item.amount, 0))}
              </p>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-gray-200 bg-white px-6 py-5">
            <h2 className="mb-2 font-semibold text-gray-900">Sample transactions</h2>
            <ul className="divide-y divide-gray-100">
              {activity.map(({ name, amount }) => {
                const Icon = amount > 0 ? ArrowDownLeft : ArrowUpRight;
                return (
                  <li key={name} className="flex items-center gap-3 py-4 text-sm text-gray-700 last:pb-1">
                    <Icon size={17} aria-hidden />
                    {name}
                    <span className={`ml-auto font-semibold tabular-nums ${amount > 0 ? "text-emerald-700" : "text-gray-950"}`}>
                      {amount > 0 ? "+" : "−"}{formatAmount(Math.abs(amount))}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </aside>
    </main>
  );
}
