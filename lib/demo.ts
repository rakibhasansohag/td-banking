import "server-only";
import { cookies } from "next/headers";
import type { BankingAccount, BankingActivity } from "./banking";

export const demoCookie = "td-preview";
export const demoUser = {
  $id: "preview", userId: "preview", firstName: "Alex", lastName: "Morgan",
  name: "Alex Morgan", email: "alex@example.com", preview: true,
};

export async function previewActive() {
  return (await cookies()).get(demoCookie)?.value === "1";
}

// This public fixture is separate from authenticated users and never queries PostgreSQL.
export function sampleBanking() {
  const now = new Date();
  const today = Date.parse(now.toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" }) + "T00:00:00+06:00");
  const entries: [string, number, string, number, string][] = [
    ["checking", 0, "Corner market", -3650, "Groceries"],
    ["checking", 1, "Design invoice", 84000, "Deposit"],
    ["savings", 2, "Monthly deposit", 60000, "Deposit"],
    ["checking", 3, "Metro pass", -4500, "Travel"],
    ["checking", 4, "Bookshop", -2875, "Shopping"],
    ["checking", 5, "Coffee roasters", -925, "Dining"],
    ["checking", 6, "Payroll", 225000, "Deposit"],
    ["savings", 9, "Opening balance", 420000, "Deposit"],
    ["checking", 12, "Opening balance", 125000, "Deposit"],
  ];
  const activity: BankingActivity[] = entries.map(([accountId, days, name, cents, category], index) => ({
    id: String(index), accountId, name, amount: Math.abs(cents) / 100,
    direction: cents > 0 ? "credit" : "debit", category, transferId: null,
    paymentChannel: cents > 0 ? "online" : "in store",
    date: new Date(days ? today - days * 86400000 + 36000000 : today + Math.floor((now.getTime() - today) / 2)).toISOString(),
  }));
  const accounts: BankingAccount[] = ["checking", "savings"].map(id => {
    const balance = entries.reduce((sum, row) => sum + (row[0] === id ? row[3] : 0), 0) / 100;
    const name = id === "checking" ? "Everyday checking" : "Travel savings";
    return { id, name, officialName: name, subtype: id, type: "depository", institutionId: "preview",
      mask: id === "checking" ? "4821" : "9074", shareableId: "sample-" + id,
      currentBalance: balance, availableBalance: balance };
  });
  const days = Array.from({ length: 7 }, (_, i) => {
    const rows = entries.filter(row => row[1] === 6 - i);
    return {
      day: new Date(today + 21600000 - (6 - i) * 86400000).toISOString().slice(0, 10),
      moneyIn: rows.reduce((sum, row) => sum + Math.max(row[3], 0), 0) / 100,
      moneyOut: rows.reduce((sum, row) => sum + Math.max(-row[3], 0), 0) / 100,
    };
  });
  return { accounts, activity, days };
}
