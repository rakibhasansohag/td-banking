"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { resetDemo } from "@/lib/actions/auth.actions";
import { Button } from "./ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "./ui/dialog";

export default function DemoBar({ remainingMs }: { remainingMs: number }) {
  const [busy, setBusy] = useState(false);
  const [minutes, setMinutes] = useState<number>();

  useEffect(() => {
    const expiresAt = Date.now() + remainingMs;
    const update = () => setMinutes(Math.max(0, Math.ceil((expiresAt - Date.now()) / 60000)));
    const clock = window.setInterval(update, 10000);
    const first = window.setTimeout(update, 0);
    const expiry = window.setTimeout(() => window.location.reload(), Math.max(1000, remainingMs));
    return () => {
      window.clearInterval(clock);
      window.clearTimeout(first);
      window.clearTimeout(expiry);
    };
  }, [remainingMs]);

  async function restart() {
    setBusy(true);
    try {
      await resetDemo();
      window.location.replace("/");
    } catch {
      setBusy(false);
      toast.error("Couldn’t reset the demo. Please try again.");
    }
  }

  return (
    <aside aria-label="Demo session" className="flex shrink-0 items-center justify-between gap-2 border-b border-blue-100 bg-blue-50 px-4 text-xs text-blue-950 sm:px-8 sm:text-sm">
      <p className="tabular-nums"><strong>Demo</strong><span className="hidden sm:inline"> · Simulated money</span> · Resets in {minutes ?? 30} min</p>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="ghost" className="h-11 shrink-0 gap-1.5 px-2 text-xs font-semibold text-blue-800 hover:bg-blue-100 sm:text-sm">
            <RotateCcw size={15} aria-hidden /> Reset demo
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-sm">
          <DialogTitle className="text-xl font-semibold">Reset this demo?</DialogTitle>
          <DialogDescription className="mt-2 text-sm leading-6 text-gray-600">Your transfers, new accounts and profile edits will be cleared. You’ll start again with the original sample balances.</DialogDescription>
          <div className="mt-6 flex justify-end gap-2">
            <DialogClose asChild><Button variant="outline" disabled={busy}>Cancel</Button></DialogClose>
            <Button className="bg-blue-700 text-white hover:bg-blue-800" onClick={restart} disabled={busy}>{busy ? "Resetting…" : "Start over"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
