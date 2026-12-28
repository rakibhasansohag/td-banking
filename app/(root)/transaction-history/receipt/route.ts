import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getDemoReceipt } from "@/lib/demo";
import { getLoggedInUser } from "@/lib/actions/auth.actions";
import { getDatabase } from "@/lib/database";
import { formatAmount } from "@/lib/utils";

export async function GET(request: Request) {
  const user = await getLoggedInUser();
  if (!user) return new Response(null, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) return new Response(null, { status: 404 });

  const transfer = user.preview ? await getDemoReceipt(id) : (await getDatabase().query<{
    amount_cents: string; created_at: Date; source_mask: string; destination_mask: string;
  }>(`
    SELECT t.amount_cents, t.created_at, s.mask AS source_mask, d.mask AS destination_mask
    FROM banking_transfers t
    JOIN banking_accounts s ON s.id = t.source_account_id
    JOIN banking_accounts d ON d.id = t.destination_account_id
    WHERE t.id = $1 AND (s.owner_user_id = $2 OR d.owner_user_id = $2)
  `, [id, user.$id])).rows[0];
  if (!transfer) return new Response(null, { status: 404 });

  const pdf = await PDFDocument.create();
  pdf.setTitle("TD Banking | Simulated transfer receipt");
  const page = pdf.addPage([540, 610]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(0.05, 0.15, 0.3);
  const muted = rgb(0.29, 0.36, 0.46);
  const blue = rgb(0.08, 0.32, 0.75);
  page.drawRectangle({ x: 0, y: 602, width: 540, height: 8, color: blue });
  page.drawText("TD Banking", { x: 40, y: 552, font: bold, size: 19, color: blue });
  page.drawText("Simulated transfer receipt", { x: 40, y: 498, font: bold, size: 25, color: navy });
  page.drawText(formatAmount(Number(transfer.amount_cents) / 100) + " USD", {
    x: 40, y: 442, font: bold, size: 32, color: navy,
  });
  const date = new Date(transfer.created_at).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "medium",
  });
  const details = [
    ["Status", "Complete"],
    ["Date (Dhaka time)", date],
    ["From", "Account ending in " + transfer.source_mask],
    ["To", "Account ending in " + transfer.destination_mask],
    ["Transfer ID", id],
  ];
  details.forEach(([label, value], index) => {
    const y = 375 - 52 * index;
    page.drawLine({ start: { x: 40, y: y + 28 }, end: { x: 500, y: y + 28 }, color: rgb(0.88, 0.9, 0.94) });
    page.drawText(label, { x: 40, y, font: regular, size: 12, color: muted });
    page.drawText(value, { x: 185, y, font: bold, size: 12, color: navy });
  });
  page.drawText("Demo only. No real money was transferred.", { x: 40, y: 54, font: regular, size: 12, color: muted });
  return new Response(new Uint8Array(await pdf.save()), { headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="td-transfer-${id}.pdf"`,
    "Cache-Control": "private, no-store",
  } });
}
