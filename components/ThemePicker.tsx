"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "./ui/button";

const subscribe = (update: () => void) => {
  window.addEventListener("themechange", update);
  return () => window.removeEventListener("themechange", update);
};

export default function ThemePicker() {
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.classList.contains("dark"), () => false);
  function select(value: string) {
    document.documentElement.classList.toggle("dark", value === "Dark");
    document.cookie = `td-theme=${value}; Max-Age=31536000; Path=/; SameSite=Lax`;
    window.dispatchEvent(new Event("themechange"));
  }

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div>
        <h2 className="font-semibold">Appearance</h2>
        <p className="mt-1 text-sm text-gray-600">Saved on this browser.</p>
      </div>
      <div role="group" aria-label="Color theme" className="flex gap-1 rounded-xl bg-gray-100 p-1">
        {(["Light", "Dark"] as const).map(value => {
          const Icon = value === "Light" ? Sun : Moon;
          return (
            <Button key={value} variant="ghost" aria-pressed={dark === (value === "Dark")}
              onClick={() => select(value)}
              className="gap-2 rounded-lg text-gray-600 aria-pressed:bg-white aria-pressed:text-blue-700 aria-pressed:shadow-sm">
              <Icon size={16} aria-hidden />{value}
            </Button>
          );
        })}
      </div>
    </section>
  );
}
