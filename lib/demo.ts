import "server-only";
import { cookies } from "next/headers";
import type { TransferFundsInput } from "./banking";
import { addAccount, demoEmail, demoRecipients, newDemo, openDemo, sampleBanking, sealDemo, sendTransfer, type DemoState } from "./demo-ledger";

export { sampleBanking };
export const demoCookie = "td-preview";
const ledgerCookie = "td-demo-ledger";
const cookieOptions = { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" } as const;

export async function previewActive() {
  return (await cookies()).get(demoCookie)?.value === "1";
}

async function readDemo() {
  const jar = await cookies();
  if (jar.get(demoCookie)?.value !== "1") throw new Error("Start a demo first.");
  return openDemo(jar.get(ledgerCookie)?.value, process.env.BETTER_AUTH_SECRET ?? "");
}

async function saveDemo(state: DemoState) {
  const value = sealDemo(state, process.env.BETTER_AUTH_SECRET ?? "");
  (await cookies()).set(ledgerCookie, value, { ...cookieOptions, expires: new Date(state.expiresAt) });
}

export async function beginDemo() {
  await saveDemo(newDemo());
  (await cookies()).set(demoCookie, "1", cookieOptions);
}

export async function endDemo() {
  const jar = await cookies();
  jar.delete(demoCookie);
  jar.delete(ledgerCookie);
}

export async function getDemoUser() {
  const { name } = await readDemo();
  const [firstName, ...rest] = name.split(/\s+/);
  return { $id: "preview", userId: "preview", firstName, lastName: rest.join(" "), name, email: demoEmail, preview: true };
}

export async function updateDemoName(name: string) {
  if (!name.trim() || name.length > 100) throw new Error("Choose a shorter name.");
  const state = await readDemo();
  await saveDemo({ ...state, name: name.trim() });
}

export async function getDemoBanking() {
  return sampleBanking(await readDemo());
}

export async function demoTimeRemaining() {
  const { expiresAt } = await readDemo();
  return Math.max(0, expiresAt - Date.now());
}

export async function getDemoRecipients() {
  return demoRecipients(await readDemo());
}

export async function createDemoAccount(id: string, options: Parameters<typeof addAccount>[2]) {
  const state = await readDemo();
  addAccount(state, id, options);
  await saveDemo(state);
  return { accountId: id };
}

export async function transferDemoFunds(input: TransferFundsInput) {
  const state = await readDemo();
  const transferId = sendTransfer(state, input);
  await saveDemo(state);
  return { transferId };
}

export async function getDemoReceipt(id: string) {
  const state = await readDemo();
  const transfer = state.transfers.find(t => t.id === id);
  if (!transfer) return;
  const source = sampleBanking(state).accounts.find(a => a.id === transfer.from);
  const destination = demoRecipients(state).find(r => r.code === transfer.to);
  if (!source || !destination) return;
  return {
    amount_cents: String(transfer.cents), created_at: new Date(transfer.date),
    source_mask: source.mask, destination_mask: destination.mask,
  };
}
