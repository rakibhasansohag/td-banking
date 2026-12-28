"use client";

import { useState } from "react";
import { saveDisplayName } from "@/lib/actions/profile.actions";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export default function ProfileForm({ name, email, preview }: { name: string; email: string; preview?: boolean }) {
  const [draft, setDraft] = useState(name);
  const [savedName, setSavedName] = useState(name);
  if (name !== savedName) {
    setSavedName(name);
    setDraft(name);
  }
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessage("");
    setError("");
    try {
      const result = await saveDisplayName(draft);
      if (result.name) {
        setDraft(result.name);
        setMessage("Display name saved.");
      } else {
        setError(result.error ?? "Check your display name.");
      }
    } catch {
      setError("We couldn’t save your name. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={save} aria-busy={pending} className="grid min-w-0 gap-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 lg:grid-cols-[minmax(12rem,1fr)_2fr] lg:gap-10">
      <div>
        <h2 className="font-semibold text-gray-900">Profile</h2>
        <p className="mt-1 text-sm leading-6 text-gray-600">
          {preview ? "Use a fictional name. Changes last until the demo resets." : "Your display name appears in the sidebar. Your sign-in email stays the same."}
        </p>
      </div>
      <div className="min-w-0 space-y-5">
        <div>
          <Label htmlFor="display-name" className="text-gray-800">Display name</Label>
          <Input id="display-name" autoComplete={preview ? "off" : "name"} className="mt-2 h-11 border-gray-300 text-base sm:text-sm"
            maxLength={100} required disabled={pending} value={draft} onChange={event => {
              setDraft(event.target.value);
              setMessage("");
              setError("");
            }} />
        </div>
        <dl className="text-sm">
          <dt className="font-medium text-gray-800">{preview ? "Demo email" : "Sign-in email"}</dt>
          <dd className="mt-1 text-gray-600 [overflow-wrap:anywhere]">{email}</dd>
        </dl>
        <div className="flex flex-wrap items-center gap-3 border-t border-gray-200 pt-5">
          <Button type="submit" className="h-11 bg-blue-700 text-white hover:bg-blue-800 max-sm:w-full" disabled={pending || !draft.trim() || draft.trim() === name}>
            {pending ? "Saving…" : "Save changes"}
          </Button>
          <p role="status" className="text-sm text-gray-700">{message}</p>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        </div>
      </div>
    </form>
  );
}
