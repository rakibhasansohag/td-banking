import { createCipheriv, createDecipheriv, hkdfSync, randomBytes, randomInt, randomUUID } from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { BankingError, type BankingAccount, type BankingActivity, type TransferFundsInput } from "./banking.ts";
import { dhakaDate } from "./history.ts";

const duration = 30 * 60 * 1000;
const oneDay = 86_400_000;
export const demoEmail = "alex@example.com";
const contacts = [
  { email: "mia@example.com", code: "demo-mia-5261", mask: "5261" },
  { email: "noah@example.com", code: "demo-noah-1832", mask: "1832" },
];

type Account = { id: string; name: string; subtype: string; mask: string; cents: number; date: number };
type Transfer = { id: string; key: string; from: string; to: string; cents: number; note?: string; date: number };
export type DemoState = {
  expiresAt: number;
  name: string;
  accounts: Account[];
  transfers: Transfer[];
};

export function newDemo(now = Date.now()): DemoState {
  return { expiresAt: now + duration, name: "Alex Morgan", accounts: [], transfers: [] };
}

// Keep only visitor changes in the cookie. The opening ledger is reconstructed per session.
function key(secret: string) {
  if (secret.length < 32) throw new Error("A configured auth secret is required for demo sessions.");
  return Buffer.from(hkdfSync("sha256", secret, "", "td-banking/demo/v1", 32));
}

export function sealDemo(state: DemoState, secret: string) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(secret), nonce);
  const body = cipher.update(deflateRawSync(Buffer.from(JSON.stringify(state))));
  const encoded = Buffer.concat([nonce, body, cipher.final(), cipher.getAuthTag()]).toString("base64url");
  if (encoded.length > 3700) throw new BankingError("DEMO_FULL", "Reset the demo to make more changes.");
  return encoded;
}

export function openDemo(value: string | undefined, secret: string, now = Date.now()) {
  if (!value || value.length > 3700) return newDemo(now);
  try {
    const data = Buffer.from(value, "base64url");
    const cipher = createDecipheriv("aes-256-gcm", key(secret), data.subarray(0, 12), { authTagLength: 16 });
    cipher.setAuthTag(data.subarray(-16));
    const body = Buffer.concat([cipher.update(data.subarray(12, -16)), cipher.final()]);
    const state: DemoState = JSON.parse(inflateRawSync(body, { maxOutputLength: 65536 }).toString());
    if (state.expiresAt > now) return state;
  } catch {
    // A malformed cookie or changed deployment secret should give a fresh demo.
  }
  return newDemo(now);
}

export function sampleBanking(state = newDemo()) {
  const start = state.expiresAt - duration;
  const today = Date.parse(dhakaDate(new Date(start).toISOString()) + "T00:00:00+06:00");
  const previousMonthEnd = Date.parse(dhakaDate(new Date(start).toISOString()).slice(0, 7) + "-01T00:00:00+06:00") - oneDay;
  const entries: [string, number, string, number, string][] = [
    ["checking", 0, "Corner market", -3650, "Groceries"],
    ["checking", 1, "Design invoice", 84000, "Deposit"],
    ["savings", 2, "Monthly deposit", 60000, "Deposit"],
    ["checking", 3, "Metro pass", -4500, "Travel"],
    ["checking", 4, "Bookshop", -2875, "Shopping"],
    ["checking", 5, "Coffee roasters", -925, "Dining"],
    ["checking", 6, "Payroll", 225000, "Deposit"],
  ];
  const prior = (today - previousMonthEnd) / oneDay;
  const previousMonthDays = new Date(previousMonthEnd + 21600000).getUTCDate();
  entries.push(
    ["checking", prior + 7, "Greenway Market", -8700, "Groceries"],
    ["checking", prior + 10, "City transit", -3950, "Travel"],
    ["checking", prior + 13, "Harbor Kitchen", -4250, "Dining"],
    ["checking", prior + previousMonthDays - 1, "Harbor Cafe", -1295, "Dining"],
    ["savings", prior + previousMonthDays, "Opening balance", 420000, "Deposit"],
    ["checking", prior + previousMonthDays, "Opening balance", 125000, "Deposit"],
  );
  const activity: BankingActivity[] = entries.map(([accountId, days, name, cents, category], index) => ({
    id: String(index), accountId, name, amount: Math.abs(cents) / 100,
    direction: cents > 0 ? "credit" : "debit", category, transferId: null,
    paymentChannel: cents > 0 ? "online" : "in store",
    date: new Date(days ? today - days * oneDay + 36000000 : today + Math.floor((start - today) / 2)).toISOString(),
  }));
  for (const account of state.accounts) {
    activity.push({
      id: account.id, accountId: account.id, name: "Opening balance", amount: account.cents / 100,
      direction: "credit", category: "Deposit", transferId: null, paymentChannel: "online",
      date: new Date(account.date).toISOString(),
    });
  }
  const definitions = [
    { id: "checking", name: "Everyday checking", mask: "4821", subtype: "checking" },
    { id: "savings", name: "Travel savings", mask: "9074", subtype: "savings" },
    ...state.accounts,
  ];
  for (const transfer of state.transfers) {
    const destination = definitions.find(a => "sample-" + a.id === transfer.to);
    const common = {
      name: transfer.note || "Bank transfer", amount: transfer.cents / 100, category: "Transfer",
      date: new Date(transfer.date).toISOString(), transferId: transfer.id, paymentChannel: "online",
    };
    activity.push({ ...common, id: transfer.id, accountId: transfer.from, direction: "debit" });
    if (destination) activity.push({ ...common, id: transfer.id + "-in", accountId: destination.id, direction: "credit" });
  }
  activity.sort((a, b) => b.date.localeCompare(a.date));
  const accounts: BankingAccount[] = definitions.map(({id, name, subtype, mask}) => {
    const balance = activity.filter(row => row.accountId === id)
      .reduce((sum, row) => sum + (row.direction === "credit" ? 1 : -1) * Math.round(row.amount * 100), 0) / 100;
    return { id, name, officialName: name, subtype, type: "depository", institutionId: "preview",
      mask, shareableId: "sample-" + id, currentBalance: balance, availableBalance: balance };
  });
  const daily = new Map<string, { incoming: number; outgoing: number }>();
  for (const row of activity) {
    const day = dhakaDate(row.date);
    const amounts = daily.get(day) ?? { incoming: 0, outgoing: 0 };
    amounts[row.direction === "credit" ? "incoming" : "outgoing"] += Math.round(row.amount * 100);
    daily.set(day, amounts);
  }
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = dhakaDate(new Date(Date.now() - (6 - i) * oneDay).toISOString());
    const amounts = daily.get(day);
    return { day, moneyIn: (amounts?.incoming ?? 0) / 100, moneyOut: (amounts?.outgoing ?? 0) / 100 };
  });
  return { accounts, activity, days, expiresAt: state.expiresAt };
}

export function demoRecipients(state: DemoState) {
  const recent = state.transfers.map(t => t.to).reverse();
  const own = sampleBanking(state).accounts.map(a => ({ email: demoEmail, code: a.shareableId, mask: a.mask }));
  const rank = (code: string) => recent.includes(code) ? recent.indexOf(code) : recent.length;
  return [...contacts, ...own].sort((a, b) => rank(a.code) - rank(b.code));
}

export function addAccount(state: DemoState, id: string, options: {
  name?: string; subtype?: string; openingBalanceCents?: number;
}) {
  if (state.accounts.some(a => a.id === id)) return;
  if (state.accounts.length >= 10) throw new BankingError("DEMO_FULL", "Reset the demo to add more accounts.");
  const subtype = options.subtype || "checking";
  const name = options.name || (subtype === "checking" ? "Everyday checking" : "Personal savings");
  const used = demoRecipients(state).map(r => r.mask);
  let mask = String(randomInt(1000, 10000));
  while (used.includes(mask)) mask = String(randomInt(1000, 10000));
  state.accounts.push({ id, name, mask, subtype, cents: options.openingBalanceCents ?? 125000, date: Date.now() });
}

export function sendTransfer(state: DemoState, input: TransferFundsInput) {
  const { sourceAccountId: from, recipientCode: to, amountCents: cents, note, idempotencyKey: request } = input;
  const source = sampleBanking(state).accounts.find(a => a.id === from);
  if (!source) throw new BankingError("ACCOUNT_NOT_FOUND", "Unknown source.");
  const recipient = demoRecipients(state).find(r => r.code === to);
  if (!recipient) throw new BankingError("RECIPIENT_NOT_FOUND", "Unknown destination.");
  if (recipient.email !== input.recipientEmail) throw new BankingError("RECIPIENT_EMAIL_MISMATCH", "Email mismatch.");
  if (source.shareableId === to) throw new BankingError("SELF_TRANSFER", "Choose another account.");
  if (!Number.isSafeInteger(cents) || cents < 1) throw new BankingError("INVALID_AMOUNT", "Invalid amount.");
  const existing = state.transfers.find(t => t.key === request);
  if (existing) {
    if (existing.from !== from || existing.to !== to || existing.cents !== cents || existing.note !== note) {
      throw new BankingError("IDEMPOTENCY_CONFLICT", "Request already used.");
    }
    return existing.id;
  }
  if (Math.round(source.availableBalance * 100) < cents) throw new BankingError("INSUFFICIENT_FUNDS", "Insufficient funds.");
  if (state.transfers.length >= 30) throw new BankingError("DEMO_FULL", "Reset the demo to send more transfers.");
  const id = randomUUID();
  state.transfers.push({ key: request, id, from, to, cents, note, date: Date.now() });
  return id;
}
