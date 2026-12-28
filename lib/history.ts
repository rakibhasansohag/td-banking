export type HistoryFilters = { q: string; from: string; to: string };

export function readFilters(params: URLSearchParams): HistoryFilters {
  const date = (key: string) => {
    const value = params.get(key) || "";
    if (!/^[1-9]\d{3}-\d\d-\d\d$/.test(value)) return "";
    const parsed = new Date(value);
    return Number.isFinite(+parsed) && parsed.toISOString().startsWith(value) ? value : "";
  };
  return { q: (params.get("q") || "").trim().slice(0, 120), from: date("from"), to: date("to") };
}

export function historyQuery(filters: HistoryFilters, id?: string) {
  const params = new URLSearchParams();
  if (id) params.set("id", id);
  for (const [name, value] of Object.entries(filters)) {
    if (value) params.set(name, value);
  }
  return params.toString();
}

export function dhakaDate(iso: string) {
  return new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Asia/Dhaka" });
}
