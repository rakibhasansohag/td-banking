"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, Search } from "lucide-react";
import { AccountPicker, type AccountPickerOption } from "@/components/AccountPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { historyQuery, type HistoryFilters } from "@/lib/history";

type Props = {
  accounts: AccountPickerOption[];
  selectedAccountId?: string;
  filters: HistoryFilters;
  count: number;
};

const field = "h-11 min-w-0 rounded-lg border-gray-300 bg-white text-base focus-visible:ring-blue-500 sm:text-sm";
const empty = { q: "", from: "", to: "" };

export default function HistoryAccountFilter({ accounts, selectedAccountId, filters, count }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [draft, setDraft] = useState(filters);
  const [accountId, setAccountId] = useState(selectedAccountId);
  const applied = historyQuery(filters, selectedAccountId);
  const dirty = applied !== historyQuery(draft, accountId);
  const invalid = Boolean(draft.from && draft.to && draft.from > draft.to);

  function apply(values: HistoryFilters, id?: string) {
    const normalized = { ...values, q: values.q.trim() };
    setDraft(normalized);
    setAccountId(id);
    if (normalized.from && normalized.to && normalized.from > normalized.to) return;
    const query = historyQuery(normalized, id);
    startTransition(() => router.push(query ? "/transaction-history?" + query : "/transaction-history", { scroll: false }));
  }

  return (
    <form className="@container space-y-4" aria-label="Transaction filters" aria-busy={pending}
      onSubmit={event => { event.preventDefault(); if (!pending) apply(draft, accountId); }}>
      <fieldset disabled={pending} className="grid min-w-0 gap-3 @min-[520px]:grid-cols-2 @min-[880px]:grid-cols-[1fr_1.2fr_10rem_10rem]">
        <div className="min-w-0 space-y-2">
          <Label htmlFor="history-account-filter">Account</Label>
          <AccountPicker id="history-account-filter" showAll accounts={accounts} value={accountId ?? "all"}
            className="min-h-11" onValueChange={id => apply(draft, id === "all" ? undefined : id)} />
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor="history-search">Search transactions</Label>
          <div className="relative">
            <Search aria-hidden className="absolute left-3 top-3.5 size-4 text-gray-500" />
            <Input id="history-search" type="search" maxLength={120} placeholder="Name, category or channel"
              className={field + " pl-9"} value={draft.q} onChange={e => setDraft({ ...draft, q: e.target.value })} />
          </div>
        </div>
        <div className="col-span-full grid gap-3 @min-[320px]:grid-cols-2 @min-[880px]:contents">
          {(["from", "to"] as const).map(key => (
            <div className="min-w-0 space-y-2" key={key}>
              <Label htmlFor={"history-" + key}>{key === "from" ? "From" : "To"}</Label>
              <Input id={"history-" + key} className={field + " px-2"} type="date" min="1000-01-01" max="9999-12-31"
                value={draft[key]} aria-invalid={invalid} onChange={e => setDraft({ ...draft, [key]: e.target.value })} />
            </div>
          ))}
        </div>
      </fieldset>
      {invalid && <p role="alert" className="text-sm text-red-700">The end date must be on or after the start date.</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={invalid || pending} className="h-11 rounded-lg bg-blue-700 text-white hover:bg-blue-800">
          {pending ? "Filtering…" : "Apply filters"}
        </Button>
        <Button type="button" variant="ghost" disabled={pending || (!applied && !dirty)}
          className="h-11 text-gray-700 hover:bg-gray-100" onClick={() => apply(empty)}>Reset</Button>
        <Button type="button" asChild={!!count && !dirty && !pending} variant="outline" disabled={!count || dirty || pending}
          className="h-11 w-full gap-2 rounded-lg border-gray-300 bg-white hover:bg-gray-50 @min-[410px]:ml-auto @min-[410px]:w-auto">
          {count && !dirty && !pending ? (
            <a href={"/transaction-history/export?" + applied} download><Download size={16} aria-hidden />Export CSV</a>
          ) : <span className="flex items-center gap-2"><Download size={16} aria-hidden />Export CSV</span>}
        </Button>
      </div>
      <p role="status" className="text-sm text-gray-600">
        {dirty && !pending ? "Apply filters to update results and export." :
          `${count} ${count === 1 ? "transaction" : "transactions"} · Dates in Dhaka time`}
      </p>
    </form>
  );
}
