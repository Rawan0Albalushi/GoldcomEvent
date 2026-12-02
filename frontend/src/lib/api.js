export class ApiError extends Error {
    status;
    code;
    errors;
    body;
    constructor(status, body) {
        const record = body && typeof body === "object" ? body : {};
        super(record.message || record.code || "request_failed");
        this.status = status;
        this.body = body;
        this.code = record.code;
        this.errors = record.errors ?? {};
    }
}
function readCookie(name) {
    const prefix = `${name}=`;
    const parts = document.cookie.split(";").map((part) => part.trim());
    const found = parts.find((part) => part.startsWith(prefix));
    return found ? decodeURIComponent(found.slice(prefix.length)) : "";
}
async function ensureCsrf() {
    if (readCookie("XSRF-TOKEN"))
        return;
    await fetch("/api/bootstrap", {
        credentials: "same-origin",
        headers: { Accept: "application/json" },
    });
}
export async function api(path, init = {}, retry = true) {
    const method = (init.method ?? "GET").toUpperCase();
    if (method !== "GET" && method !== "HEAD")
        await ensureCsrf();
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (init.body && !(init.body instanceof FormData))
        headers.set("Content-Type", "application/json");
    const token = readCookie("XSRF-TOKEN");
    if (token)
        headers.set("X-XSRF-TOKEN", token);
    const response = await fetch(path, { ...init, headers, credentials: "same-origin" });
    if (response.status === 419 && retry) {
        document.cookie = "XSRF-TOKEN=; Max-Age=0; path=/";
        return api(path, init, false);
    }
    const text = await response.text();
    const body = text ? JSON.parse(text) : null;
    if (!response.ok)
        throw new ApiError(response.status, body);
    return body;
}
const VISITOR_KEY = "goldcom-visitor";
export function visitorId() {
    try {
        const existing = localStorage.getItem(VISITOR_KEY);
        if (existing && /^[A-Za-z0-9_-]{8,64}$/.test(existing))
            return existing;
        const created = crypto.randomUUID().replace(/-/g, "");
        localStorage.setItem(VISITOR_KEY, created);
        return created;
    }
    catch {
        return "visitor-local";
    }
}
export function track(type) {
    void api("/api/activity", {
        method: "POST",
        body: JSON.stringify({ visitorId: visitorId(), type }),
    }).catch(() => undefined);
}
