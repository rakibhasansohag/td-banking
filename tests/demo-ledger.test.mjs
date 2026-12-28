import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import {
  addAccount, demoRecipients, newDemo, openDemo, sampleBanking, sealDemo, sendTransfer,
} from "../lib/demo-ledger.ts";

function example(state, index = 0) {
  const { code, email } = demoRecipients(state)[index];
  return {
    sourceAccountId: "checking", recipientCode: code, recipientEmail: email,
    amountCents: 1234, idempotencyKey: randomUUID(), note: "Brunch",
  };
}

test("a cookie round trip preserves changes and the original reset time", () => {
  const started = Date.now();
  const state = newDemo(started);
  const secret = randomBytes(32).toString("hex");
  const other = newDemo(started);
  state.name = "Jamie";
  sendTransfer(state, example(state));
  const encoded = sealDemo(state, secret);
  const deadline = started + 30 * 60 * 1000;
  assert.equal(state.expiresAt, deadline);
  assert.deepEqual(openDemo(encoded, secret, deadline - 1), state);
  assert.deepEqual(openDemo(encoded, secret, deadline), newDemo(deadline));
  assert.deepEqual(openDemo(undefined, secret, started), other);
  assert.equal(sampleBanking(other).activity.some(row => row.transferId), false);
});

test("demo sends post once, preserve ledger totals in cents and reject bad details", () => {
  const state = newDemo();
  const before = sampleBanking(state);
  const input = example(state);
  const id = sendTransfer(state, input);
  assert.equal(sendTransfer(state, input), id);
  assert.throws(() => sendTransfer(state, { ...input, amountCents: 1200 }), { code: "IDEMPOTENCY_CONFLICT" });
  const after = sampleBanking(state);
  assert.equal(after.activity.filter(row => row.transferId === id).length, 1);
  assert.equal(Math.round((before.accounts[0].currentBalance - after.accounts[0].currentBalance) * 100), 1234);
  assert.equal(Math.round((after.days[6].moneyOut - before.days[6].moneyOut) * 100), 1234);
  for (const [details, code] of [
    [{ amountCents: 0 }, "INVALID_AMOUNT"],
    [{ amountCents: 50000000 }, "INSUFFICIENT_FUNDS"],
    [{ recipientCode: "unknown" }, "RECIPIENT_NOT_FOUND"],
    [{ recipientEmail: "other@example.com" }, "RECIPIENT_EMAIL_MISMATCH"],
    [{ sourceAccountId: "other" }, "ACCOUNT_NOT_FOUND"],
    [{ recipientEmail: "alex@example.com", recipientCode: "sample-checking" }, "SELF_TRANSFER"],
  ]) assert.throws(() => sendTransfer(state, { ...example(state), ...details }), { code });
  assert.equal(state.transfers.length, 1);
});

test("additional accounts and internal transfers post balanced entries", () => {
  const state = newDemo();
  const key = randomUUID();
  for (let i = 0; i < 2; i++) addAccount(state, key, { name: "Bike", openingBalanceCents: 25000 });
  const accounts = sampleBanking(state).accounts;
  assert.equal(accounts.length, 3);
  const transfer = sendTransfer(state, example(state, 4));
  const result = sampleBanking(state);
  assert.equal(result.accounts[2].currentBalance, 262.34);
  assert.equal(result.activity.filter(row => row.transferId === transfer).length, 2);
  assert.equal(demoRecipients(state)[0].code, result.accounts[2].shareableId);
  const total = rows => rows.reduce((sum, a) => sum + Math.round(a.currentBalance * 100), 0);
  assert.equal(total(result.accounts), total(accounts));
});

test("full demos reject extra changes without discarding earlier accounts or transfers", () => {
  const state = newDemo();
  for (let i = 0; i < 10; i++) addAccount(state, randomUUID(), {});
  assert.throws(() => addAccount(state, randomUUID(), {}), { code: "DEMO_FULL" });
  assert.equal(state.accounts.length, 10);
  for (let i = 0; i < 30; i++) sendTransfer(state, example(state));
  assert.throws(() => sendTransfer(state, example(state)), { code: "DEMO_FULL" });
  assert.equal(state.transfers.length, 30);
  const secret = randomBytes(32).toString("hex");
  for (const transfer of state.transfers) transfer.note = randomBytes(90).toString("base64");
  assert.throws(() => sealDemo(state, secret), { code: "DEMO_FULL" });
});
