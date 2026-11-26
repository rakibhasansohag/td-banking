import BankCard from "@/components/BankCard";
import HeaderBox from "@/components/HeaderBox";
import AddDemoBank from "@/components/AddDemoBank";
import { getBankingPageData } from "@/lib/banking-data";
import { formatAmount } from "@/lib/utils";

export default async function MyBanks() {
  const { user, accounts } = await getBankingPageData();
  const userName = user?.name || "User";
  const totalBalance = accounts.reduce((total, account) => total + account.currentBalance, 0);

  return (
    <section className="flex min-w-0">
      <div className="my-banks min-w-0">
        <HeaderBox
          title="My Bank Accounts"
          subtext="Manage your simulated bank accounts."
        />

        <div className="my-banks-section">
          <div className="my-banks-section-heading">
            <div>
              <h2 className="header-2">Your accounts</h2>
              <p className="my-banks-summary">
                {accounts.length} {accounts.length === 1 ? "account" : "accounts"}
                {accounts.length > 0 && <> · {formatAmount(totalBalance)} total</>}
              </p>
            </div>
            {accounts.length > 0 && <AddDemoBank variant="ghost" label="Add account" />}
          </div>
          {accounts.length ? (
            <div className="bank-account-grid">
              {accounts.map((account) => (
                <BankCard key={account.id} account={account} userName={userName} />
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
      </div>
    </section>
  );
}
