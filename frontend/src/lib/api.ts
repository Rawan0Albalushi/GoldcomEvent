export class ApiError extends Error {
  status: number;
  code?: string;
  errors: Record<string, string[]>;
  body: unknown;

  constructor(status: number, body: unknown) {
    const record = body && typeof body === "object" ? (body as { message?: string; code?: string; errors?: Record<string, string[]> }) : {};
    super(record.message || record.code || "request_failed");
    this.status = status;
    this.body = body;
    this.code = record.code;
    this.errors = record.errors ?? {};
  }
}

function readCookie(name: string) {
  const prefix = `${name}=`;
  const parts = document.cookie.split(";").map((part) => part.trim());
  const found = parts.find((part) => part.startsWith(prefix));
  return found ? decodeURIComponent(found.slice(prefix.length)) : "";
}

async function ensureCsrf() {
  if (readCookie("XSRF-TOKEN")) return;
  await fetch("/api/bootstrap", {
    credentials: "same-origin",
    headers: { Accept: "application/json" },
  });
}

export async function api<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") await ensureCsrf();

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const token = readCookie("XSRF-TOKEN");
  if (token) headers.set("X-XSRF-TOKEN", token);

  const response = await fetch(path, { ...init, headers, credentials: "same-origin" });
  if (response.status === 419 && retry) {
    document.cookie = "XSRF-TOKEN=; Max-Age=0; path=/";
    return api<T>(path, init, false);
  }

  const text = await response.text();
  const body = text ? (JSON.parse(text) as unknown) : null;
  if (!response.ok) throw new ApiError(response.status, body);
  return body as T;
}

export type LangCode = "ar" | "en";

export type SpotPrice = {
  currency: string;
  source: string;
  timestamp: string;
  ask: number;
  bid: number;
  label: string;
  purities: { label: string; fineness: number; bid: number; ask: number }[];
};

export type Bootstrap = {
  content: {
    about: Record<LangCode, string>;
    appUrl: string;
    iosUrl: string;
    androidUrl: string;
    logoUrl: string;
  };
  settings: {
    idleSeconds: number;
    defaultLang: LangCode;
    languages: LangCode[];
    showPrices: boolean;
    showQr: boolean;
    layout: "auto" | "wide" | "tall";
    privacy: Record<LangCode, string>;
  };
  maze: { cols: number; rows: number; timeLimitSeconds: number };
  prices: SpotPrice | null;
};

export type MazeStart = {
  attempt: {
    id: number;
    seed: number;
    cols: number;
    rows: number;
    timeLimitSeconds: number;
    startedAt: string;
    startedUnixMs: number;
  };
};

export type AttemptView = {
  id: number;
  attemptId?: number;
  name: string;
  phone?: string;
  marketing?: boolean;
  startedAt: string | null;
  finishedAt: string | null;
  steps: number | null;
  timeMs: number | null;
  won: boolean | null;
  rank: number | null;
  deletedAt?: string | null;
};

export type MonthlyPrices = {
  currency: string;
  clamped: boolean;
  from: string;
  now: { ask: number; bid: number; at: string; source: string } | null;
  months: { year: number; month: number; ask: number; estimated: boolean }[];
};

const VISITOR_KEY = "goldcom-visitor";

export function visitorId() {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing && /^[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing;
    const created = crypto.randomUUID().replace(/-/g, "");
    localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return "visitor-local";
  }
}

export function track(type: "home" | "journey" | "invest") {
  void api("/api/activity", {
    method: "POST",
    body: JSON.stringify({ visitorId: visitorId(), type }),
  }).catch(() => undefined);
}
