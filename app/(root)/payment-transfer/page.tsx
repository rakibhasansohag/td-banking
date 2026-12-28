import { redirect } from "next/navigation";

import AddDemoBank from "@/components/AddDemoBank";
import HeaderBox from "@/components/HeaderBox";
import PaymentTransferForm from "@/components/PaymentTransferForm";
import { getBankingPageData } from "@/lib/banking-data";
import { searchTransferRecipients } from "@/lib/actions/recipient.actions";

export default async function Transfer() {
  const [{ user, accounts }, recipients] = await Promise.all([
    getBankingPageData(),
    searchTransferRecipients(""),
  ]);
  if (!user) redirect("/sign-in");

  return (
    <section className="payment-transfer">
      <div className="w-full min-w-0">
        <HeaderBox
          title="Payment Transfer"
          subtext="Send funds between simulated TD Banking accounts."
        />
        <section className="w-full pt-5">
          {accounts.length > 0 ? (
            <PaymentTransferForm
              preview={user.preview}
              recipients={recipients}
              accounts={accounts.map(({ id, name, mask, currentBalance, shareableId }) => ({
                id, name, mask, currentBalance, code: shareableId,
              }))}
            />
          ) : (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-white p-6 text-center text-gray-600">
              <p className="text-lg">Add a simulated account before sending a transfer.</p>
              <AddDemoBank />
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
