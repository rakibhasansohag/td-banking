"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-gray-25 px-5">
      <section role="alert" className="max-w-md rounded-2xl border border-gray-200 bg-white p-6">
        <h1 className="text-xl font-semibold">We couldn’t load this page</h1>
        <p className="my-4 text-sm leading-6 text-gray-600">Try again in a moment. If you just sent a transfer, check Transaction History before sending it again.</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={reset} className="bg-blue-700 text-white hover:bg-blue-800">Try again</Button>
          <Button asChild variant="outline"><a href="/transaction-history">Transaction History</a></Button>
        </div>
      </section>
    </main>
  );
}
