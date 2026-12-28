"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, UserRound, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "./ui/dialog";
import { formatAmount } from "@/lib/utils";
import type { TransferActionResult } from "@/lib/actions/transfer.actions";
import { useForm, useWatch } from "react-hook-form";
import * as z from "zod";

import { submitBankingTransfer } from "@/lib/actions/transfer.actions";
import { AccountPicker, type AccountPickerOption } from "./AccountPicker";
import RecipientSearch from "./RecipientSearch";
import type { TransferRecipient } from "@/lib/actions/recipient.actions";
import { Button } from "./ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

const amountPattern = /^(?:0|[1-9]\d{0,8})(?:\.\d{1,2})?$/;
const formSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
  name: z.string().trim().max(120, "Keep the transfer note under 120 characters.").optional(),
  amount: z.string().trim()
    .regex(amountPattern, "Enter an amount such as 5, 5.2, or 5.20.")
    .refine((value) => value.replace(".", "").replace(/^0+/, "") !== "", "Amount must be greater than zero."),
  senderBank: z.string().min(1, "Select a source account."),
  sharableId: z.string().trim().min(12, "Enter the recipient's share code.").max(100),
});

type FormValues = z.infer<typeof formSchema>;
const transferKeyStorage = "td-banking-transfer-idempotency-key";

type TransferProps = {
  accounts: (AccountPickerOption & { code: string })[];
  recipients: TransferRecipient[];
  preview?: boolean;
};

const PaymentTransferForm = ({ accounts, recipients, preview }: TransferProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<TransferActionResult | null>(null);
  const [review, setReview] = useState<FormValues | null>(null);
  const sending = useRef(false);
  const reviewButton = useRef<HTMLButtonElement>(null);
  const source = accounts.find(account => account.id === review?.senderBank);
  const requestKey = useRef<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      amount: "",
      senderBank: accounts[0]?.id ?? "",
      sharableId: "",
    },
  });
  const [senderId, recipientCode, recipientEmail] = useWatch({
    control: form.control, name: ["senderBank", "sharableId", "email"],
  });
  const sender = accounts.find(account => account.id === senderId);
  const choices = recipients.filter(recipient => recipient.code !== sender?.code);
  const destination = accounts.find(account => account.code === review?.sharableId);

  const submit = async (data: FormValues) => {
    if (sending.current || status?.ok) return;
    sending.current = true;
    setIsLoading(true);
    setStatus(null);
    try {
      if (!requestKey.current) {
        const savedKey = sessionStorage.getItem(transferKeyStorage);
        requestKey.current = savedKey && z.string().uuid().safeParse(savedKey).success
          ? savedKey
          : crypto.randomUUID();
        sessionStorage.setItem(transferKeyStorage, requestKey.current);
      }

      const result = await submitBankingTransfer({
        sourceAccountId: data.senderBank,
        recipientCode: data.sharableId,
        recipientEmail: data.email,
        amount: data.amount,
        note: data.name?.trim() || undefined,
        idempotencyKey: requestKey.current,
      });

      setStatus(result);
      if (result.ok) {
        form.reset({ name: "", email: "", amount: "", senderBank: accounts[0]?.id ?? "", sharableId: "" });
        requestKey.current = null;
        sessionStorage.removeItem(transferKeyStorage);
        router.refresh();
      }
    } catch {
      setStatus({ ok: false, message: "Transfer could not be completed. Please try again." });
    } finally {
      sending.current = false;
      setIsLoading(false);
    }
  };

  const handleFormSubmit = form.handleSubmit(data => {
    if (isLoading) return;
    setStatus(null);
    setReview(data);
  });

  function selectRecipient({ email, code }: TransferRecipient) {
    form.setValue("email", email, { shouldValidate: true, shouldDirty: true });
    form.setValue("sharableId", code, { shouldValidate: true, shouldDirty: true });
  }

  return (
    <Form {...form}>
      <form onSubmit={handleFormSubmit} className="flex flex-col" aria-busy={isLoading}>
        <FormField
          control={form.control}
          name="senderBank"
          render={({ field }) => (
            <FormItem className="border-t border-gray-200">
              <div className="payment-transfer_form-item pb-6 pt-5">
                <div className="payment-transfer_form-content">
                  <FormLabel className="text-14 font-medium text-gray-700">From</FormLabel>
                  <FormDescription className="text-12 font-normal text-gray-600">
                    {sender?.currentBalance !== undefined && `${formatAmount(sender.currentBalance)} available`}
                  </FormDescription>
                </div>
                <div className="flex min-w-0 w-full flex-col">
                  <FormControl>
                    <AccountPicker
                      accounts={accounts}
                      showWallet
                      className="min-h-14"
                      value={field.value}
                      onValueChange={(id) => {
                        field.onChange(id);
                        if (accounts.find(account => account.id === id)?.code === recipientCode) {
                          form.setValue("email", "");
                          form.setValue("sharableId", "");
                        }
                      }}
                      onBlur={field.onBlur}
                      ref={field.ref}
                    />
                  </FormControl>
                  <FormMessage className="text-12 text-red-500" />
                </div>
              </div>
            </FormItem>
          )}
        />

        <div className="payment-transfer_form-item border-t border-gray-200 py-5">
          <div className="payment-transfer_form-content">
            <h2 id="recipient-heading" className="text-14 font-medium text-gray-700">To</h2>
            <p className="text-12 text-gray-600">
              {preview ? "Choose a demo recipient or another account of yours." : choices.length ? "Choose a saved recipient or enter new details below." : "Ask for the recipient’s email and share code from My Banks."}
            </p>
          </div>
          <div className="min-w-0 w-full">
            {!!choices.length && (
              <div role="group" aria-labelledby="recipient-heading" className="grid max-h-64 gap-2 overflow-auto overscroll-contain p-1 xl:grid-cols-2">
                {choices.map(recipient => {
                  const own = accounts.find(account => account.code === recipient.code);
                  const selected = recipientCode === recipient.code && recipientEmail === recipient.email;
                  const Icon = own ? Wallet : UserRound;
                  return (
                    <Button key={recipient.code} type="button" variant="outline"
                      aria-pressed={selected} onClick={() => selectRecipient(recipient)}
                      className="h-auto min-h-14 min-w-0 justify-start gap-3 rounded-lg border-gray-300 bg-white px-3 py-2 text-left text-gray-900 hover:bg-gray-50 aria-pressed:border-blue-700 aria-pressed:bg-blue-50">
                      <Icon aria-hidden className="size-5 shrink-0 text-blue-700" />
                      <span className="min-w-0 flex-1">
                        <span className="block whitespace-normal [overflow-wrap:anywhere]">{own?.name ?? recipient.email}</span>
                        <span className="block text-xs text-gray-600">{own ? "Your account" : "Account"} · {recipient.mask}</span>
                      </span>
                      {selected && <Check aria-hidden className="size-4 shrink-0 text-blue-700" />}
                    </Button>
                  );
                })}
              </div>
            )}
            {preview && form.formState.errors.sharableId && (
              <p role="alert" className="mt-2 text-sm text-red-700">Choose a recipient to continue.</p>
            )}
          </div>
        </div>

        {!preview && (
          <>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="border-t border-gray-200">
                  <div className="payment-transfer_form-item py-5">
                    <FormLabel className="text-14 w-full max-w-[280px] font-medium text-gray-700">Recipient&apos;s Email Address</FormLabel>
                    <div className="flex min-w-0 w-full flex-col">
                      <FormControl><RecipientSearch type="email" autoComplete="off" placeholder="name@example.com" maxLength={254} className="input-class" onSelectRecipient={selectRecipient} {...field} /></FormControl>
                      <FormMessage className="text-12 text-red-500" />
                    </div>
                  </div>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sharableId"
              render={({ field }) => (
                <FormItem className="border-t border-gray-200">
                  <div className="payment-transfer_form-item pb-5 pt-6">
                    <FormLabel className="text-14 w-full max-w-[280px] font-medium text-gray-700">Recipient Share Code</FormLabel>
                    <div className="flex min-w-0 w-full flex-col">
                      <FormControl><RecipientSearch autoComplete="off" placeholder="Enter the recipient's share code" maxLength={100} className="input-class" onSelectRecipient={selectRecipient} {...field} /></FormControl>
                      <FormMessage className="text-12 text-red-500" />
                    </div>
                  </div>
                </FormItem>
              )}
            />
          </>
        )}

        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem className="border-t border-gray-200">
              <div className="payment-transfer_form-item py-5">
                <FormLabel className="text-14 w-full max-w-[280px] font-medium text-gray-700">Amount (USD)</FormLabel>
                <div className="flex min-w-0 w-full flex-col">
                  <FormControl><Input inputMode="decimal" autoComplete="off" placeholder="0.00" className="input-class" {...field} /></FormControl>
                  <FormMessage className="text-12 text-red-500" />
                </div>
              </div>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="border-t border-gray-200">
              <div className="payment-transfer_form-item pb-6 pt-5">
                <div className="payment-transfer_form-content">
                  <FormLabel className="text-14 font-medium text-gray-700">Note (optional)</FormLabel>
                  <FormDescription className="text-12 font-normal text-gray-600">
                    Up to 120 characters.
                  </FormDescription>
                </div>
                <div className="flex min-w-0 w-full flex-col">
                  <FormControl>
                    <Textarea placeholder="e.g. Dinner on Friday" className="input-class" maxLength={120} {...field} />
                  </FormControl>
                  <FormMessage className="text-12 text-red-500" />
                </div>
              </div>
            </FormItem>
          )}
        />

        <div className="payment-transfer_btn-box !mt-0 border-t border-gray-200">
          <Button ref={reviewButton} type="submit" className="payment-transfer_btn" disabled={isLoading}>
            Review transfer
          </Button>
        </div>
      </form>
      <Dialog open={!!review} onOpenChange={open => { if (!open && !sending.current) setReview(null); }}>
        <DialogContent className="max-w-md" onCloseAutoFocus={event => {
          event.preventDefault();
          reviewButton.current?.focus();
        }}>
          <DialogTitle className="text-xl font-semibold text-gray-950">
            {status?.ok ? "Transfer complete" : "Review transfer"}
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm text-gray-600">
            {status?.ok ? "You can download this receipt again from Transaction History." : "Check these details before sending simulated funds."}
          </DialogDescription>
          {review && (
            <>
              <p className="my-5 text-3xl font-semibold tabular-nums text-gray-950">{formatAmount(Number(review.amount))}</p>
              <dl className="divide-y divide-gray-100 border-y border-gray-200 text-sm">
                {[
                  ["From", source ? `${source.name} · ${source.mask}` : "Selected account"],
                  ["Recipient", destination ? `${destination.name} · ${destination.mask}` : review.email],
                  ["Share code", preview ? "" : "Ending in " + review.sharableId.slice(-6)],
                  ["Note", review.name],
                  ["Transfer ID", status?.ok ? status.transferId : ""],
                ].map(([label, value]) => value ? (
                  <div key={label} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-2 py-3">
                    <dt className="text-gray-600">{label}</dt>
                    <dd className="text-right font-medium text-gray-950 [overflow-wrap:anywhere]">{value}</dd>
                  </div>
                ) : null)}
              </dl>
              {status && !status.ok && <p role="alert" className="mt-4 text-sm text-red-700">{status.message}</p>}
              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <DialogClose asChild>
                  <Button type="button" variant="outline" className="h-11 border-gray-300" disabled={isLoading}>
                    {status?.ok ? "Done" : "Edit details"}
                  </Button>
                </DialogClose>
                {status?.ok ? (
                  <Button asChild className="h-11 bg-blue-700 text-white hover:bg-blue-800">
                    <a href={`/transaction-history/receipt?id=${status.transferId}`} download>Download receipt (PDF)</a>
                  </Button>
                ) : (
                  <Button type="button" className="h-11 gap-2 bg-blue-700 text-white hover:bg-blue-800"
                    disabled={isLoading} onClick={() => submit(review)}>
                    {isLoading ? <><Loader2 size={18} className="animate-spin" /> Sending…</> : "Confirm transfer"}
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Form>
  );
};

export default PaymentTransferForm;
