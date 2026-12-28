import BankCard from "@/components/BankCard";
import HeaderBox from "@/components/HeaderBox";
import AddDemoBank from "@/components/AddDemoBank";
import { getBankingPageData } from "@/lib/banking-data";
import { formatAmount } from "@/lib/utils";

export default async function MyBanks() {
  const { user, accounts } = await getBankingPageData();
  const totalBalance = accounts.reduce((total, account) => total + Math.round(account.currentBalance * 100), 0) / 100;

  return (
    <section className="my-banks">
      <HeaderBox
        title="My Bank Accounts"
        subtext={user?.preview ? "Select a card to see its history. You can move money between these accounts in Transfer Funds." : "To receive a demo transfer, give the sender your email and the share code for the account below."}
      />

      <div className="space-y-5">
        <div className="dashboard-actions flex-wrap justify-between max-sm:items-start">
          <div>
            <h2 className="header-2">Your accounts</h2>
            <p className="mt-1 text-sm tabular-nums text-gray-600">
              {accounts.length} {accounts.length === 1 ? "account" : "accounts"}
              {accounts.length > 0 && <> · {formatAmount(totalBalance)} total</>}
            </p>
          </div>
          {accounts.length > 0 && <AddDemoBank variant="ghost" label="Add account" />}
        </div>
        {accounts.length ? (
          <div className="bank-account-grid">
            {accounts.map((account) => (
              <BankCard key={account.id} account={account} />
            ))}
          </div>
        ) : (
          <div className="flex max-w-xl flex-col items-start gap-4 rounded-xl border border-gray-200 bg-white p-6">
            <p className="text-14 text-gray-600">
              Add a demo account to explore balances and sample activity. These accounts use simulated data.
            </p>
            <AddDemoBank />
          </div>
        )}
      </div>
    </section>
  );
}
