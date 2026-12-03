import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Coins, Download, Eye, FileText, Flag, Gamepad2, LayoutDashboard, ChartLine, LogIn, LogOut, Mail, Route, Settings, Trophy, UserRound, Users, } from "lucide-react";
import { useLanguage } from "../../i18n/context";
import { ApiError, api } from "../../lib/api";
import { formatClock, formatDateTime, formatNumber } from "../../lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
const selectClass = "flex h-12 w-full min-w-0 rounded-md border border-input bg-paper px-3 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25";
function PageTitle({ children }) {
    return _jsx("h1", { className: "m-0 text-3xl font-semibold tracking-tight text-balance", children: children });
}
function Sheet({ children, className }) {
    return _jsx("div", { className: cn("min-w-0 overflow-hidden rounded-lg border border-border bg-paper", className), children: children });
}
function SheetHead({ title, children }) {
    return (_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4", children: [_jsx("h2", { className: "m-0 text-lg font-semibold", children: title }), children] }));
}
function SheetBody({ children, className }) {
    return _jsx("div", { className: cn("px-5 py-5", className), children: children });
}
function Metric({ label, value, icon: Icon }) {
    return (_jsxs("div", { className: "flex min-w-0 flex-col gap-2 bg-paper px-5 py-4", children: [_jsxs("dt", { className: "flex min-w-0 items-center gap-2 text-sm text-bronze", children: [Icon ? _jsx(Icon, { className: "size-4 shrink-0", "aria-hidden": "true", strokeWidth: 1.75 }) : null, _jsx("span", { className: "min-w-0", children: label })] }), _jsx("dd", { className: "m-0 text-3xl font-semibold tabular-nums tracking-tight", children: value })] }));
}
function EmptyNote({ children }) {
    return _jsx("p", { className: "m-0 px-5 py-8 text-center text-bronze", children: children });
}
export function LoginPage() {
    const { t, lang, setLang } = useLanguage();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(false);
    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
        document.title = `${t.admin.loginTitle} — ${t.brand}`;
    }, [lang, t]);
    async function submit(event) {
        event.preventDefault();
        setError(false);
        try {
            await api("/api/admin/login", { method: "POST", body: JSON.stringify({ email, password }) });
            navigate("/admin");
        }
        catch {
            setError(true);
        }
    }
    return (_jsx("main", { className: "grid min-h-dvh place-items-center bg-espresso p-4 sm:p-6", children: _jsxs("form", { className: "flex w-full max-w-md flex-col gap-5 rounded-lg bg-paper p-6 text-espresso sm:p-8", onSubmit: (event) => void submit(event), children: [_jsx("img", { className: "h-12 w-auto self-start", src: "/brand/logo/goldcom-wide-black.png", alt: t.brand }), _jsx("h1", { className: "m-0 text-3xl font-semibold tracking-tight text-balance", children: t.admin.loginTitle }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Label, { htmlFor: "admin-email", children: t.admin.email }), _jsx(Input, { id: "admin-email", type: "email", autoComplete: "username", value: email, onChange: (event) => setEmail(event.target.value) })] }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Label, { htmlFor: "admin-password", children: t.admin.password }), _jsx(Input, { id: "admin-password", type: "password", autoComplete: "current-password", value: password, onChange: (event) => setPassword(event.target.value) })] }), error ? _jsx("p", { className: "m-0 text-sm text-bad", children: t.admin.invalid }) : null, _jsxs(Button, { size: "lg", type: "submit", children: [_jsx(LogIn, { "aria-hidden": "true", strokeWidth: 1.75 }), t.admin.signIn] }), _jsxs("div", { className: "grid grid-cols-2 gap-2", role: "group", "aria-label": t.language, children: [_jsx(Button, { type: "button", variant: lang === "ar" ? "secondary" : "outline", "aria-pressed": lang === "ar", onClick: () => setLang("ar"), children: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629" }), _jsx(Button, { type: "button", variant: lang === "en" ? "secondary" : "outline", "aria-pressed": lang === "en", onClick: () => setLang("en"), children: "English" })] })] }) }));
}
export function AdminShell() {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const location = useLocation();
    const [ready, setReady] = useState(false);
    useEffect(() => {
        api("/api/admin/me")
            .then(() => setReady(true))
            .catch(() => navigate("/admin/login"));
    }, [navigate]);
    useEffect(() => {
        const titles = {
            "/admin": t.admin.dashboard,
            "/admin/participants": t.admin.participants,
            "/admin/game": t.admin.game,
            "/admin/prices": t.admin.prices,
            "/admin/content": t.admin.content,
            "/admin/settings": t.admin.settings,
        };
        document.title = `${titles[location.pathname] ?? t.admin.dashboard} — ${t.brand}`;
    }, [location.pathname, t]);
    async function logout() {
        await api("/api/admin/logout", { method: "POST" }).catch(() => undefined);
        navigate("/admin/login");
    }
    if (!ready) {
        return (_jsx("main", { className: "grid min-h-dvh place-items-center bg-ivory text-espresso", children: _jsx("p", { children: t.loading }) }));
    }
    const links = [
        ["", t.admin.dashboard, LayoutDashboard],
        ["participants", t.admin.participants, Users],
        ["game", t.admin.game, Gamepad2],
        ["prices", t.admin.prices, Coins],
        ["content", t.admin.content, FileText],
        ["settings", t.admin.settings, Settings],
    ];
    return (_jsxs("div", { className: "min-h-dvh bg-ivory text-espresso lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]", children: [_jsxs("aside", { className: "flex flex-col gap-4 border-b border-border bg-paper px-4 py-4 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-e lg:border-b-0 lg:px-4 lg:py-5", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx(Link, { to: "/", className: "min-w-0", children: _jsx("img", { className: "h-10 w-auto", src: "/brand/logo/goldcom-wide-black.png", alt: t.brand }) }), _jsxs(Button, { type: "button", variant: "outline", size: "sm", className: "lg:hidden", onClick: () => void logout(), children: [_jsx(LogOut, { "aria-hidden": "true", strokeWidth: 1.75 }), t.admin.signOut] })] }), _jsx("nav", { className: "flex flex-wrap gap-1 lg:flex-1 lg:flex-col lg:flex-nowrap", "aria-label": t.admin.nav, children: links.map(([path, label, Icon]) => (_jsxs(NavLink, { to: path === "" ? "/admin" : `/admin/${path}`, end: path === "", className: ({ isActive }) => cn("flex h-11 items-center gap-2 rounded-md px-3 font-medium no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", isActive ? "bg-primary text-primary-foreground" : "text-bronze hover:bg-secondary"), children: [_jsx(Icon, { className: "size-4 shrink-0", "aria-hidden": "true", strokeWidth: 1.75 }), label] }, path))) }), _jsxs(Button, { type: "button", variant: "ghost", className: "mt-auto hidden self-start lg:inline-flex", onClick: () => void logout(), children: [_jsx(LogOut, { "aria-hidden": "true", strokeWidth: 1.75 }), t.admin.signOut] })] }), _jsx("div", { className: "min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8", children: _jsx(Outlet, {}) })] }));
}
export function DashboardPage() {
    const { t, lang } = useLanguage();
    const [stats, setStats] = useState(null);
    const copy = t.admin;
    useEffect(() => {
        void api("/api/admin/stats").then(setStats).catch(() => undefined);
    }, []);
    const rows = [
        ["visitors", copy.visitors, Users],
        ["homeViews", copy.views, Eye],
        ["participants", copy.participants, UserRound],
        ["mazeFinished", copy.mazeFinished, Flag],
        ["mazeWon", copy.mazeWon, Trophy],
        ["journeyUses", copy.journeyUses, Route],
        ["investUses", copy.investUses, ChartLine],
        ["marketingOptIn", copy.marketingOptIn, Mail],
    ];
    return (_jsxs("section", { className: "flex min-w-0 flex-col gap-6", children: [_jsx(PageTitle, { children: copy.dashboard }), _jsx("dl", { className: "grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 xl:grid-cols-4", children: rows.map(([key, label, Icon]) => (_jsx(Metric, { label: label, icon: Icon, value: stats ? formatNumber(stats[key], lang, 0) : "—" }, key))) })] }));
}
export function ParticipantsPage() {
    const { t, lang } = useLanguage();
    const copy = t.admin;
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [rows, setRows] = useState(null);
    const [summary, setSummary] = useState(null);
    const [pendingId, setPendingId] = useState(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [view, setView] = useState("current");
    useEffect(() => {
        const handle = window.setTimeout(() => {
            const path = view === "history" ? "/api/admin/participants/history" : "/api/admin/participants";
            void api(`${path}?q=${encodeURIComponent(query)}&page=${page}`)
                .then((payload) => {
                setRows(payload);
                if (payload.summary)
                    setSummary(payload.summary);
            })
                .catch(() => undefined);
        }, 200);
        return () => window.clearTimeout(handle);
    }, [query, page, reloadKey, view]);
    function show(next) {
        setView(next);
        setPage(1);
        setPendingId(null);
        setRows(null);
    }
    async function remove(id) {
        const aloneOnPage = rows?.data.length === 1;
        try {
            await api(`/api/admin/participants/${id}`, { method: "DELETE" });
            setPendingId(null);
            if (aloneOnPage && page > 1) {
                setPage((current) => current - 1);
            }
            else {
                setReloadKey((current) => current + 1);
            }
        }
        catch (error) {
            if (error instanceof ApiError)
                setPendingId(null);
        }
    }
    const numeric = "whitespace-nowrap tabular-nums";
    return (_jsxs("section", { className: "flex min-w-0 flex-col gap-6", children: [_jsx(PageTitle, { children: copy.participants }), _jsxs("dl", { className: "grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3", children: [_jsx(Metric, { label: copy.participants, value: summary ? formatNumber(summary.current, lang, 0) : "—" }), _jsx(Metric, { label: copy.mazeWon, value: summary ? formatNumber(summary.winners, lang, 0) : "—" }), _jsx(Metric, { label: copy.deletedList, value: summary ? formatNumber(summary.deleted, lang, 0) : "—" })] }), _jsxs(Sheet, { children: [_jsxs("div", { className: "flex flex-col gap-4 border-b border-border px-5 py-4 lg:flex-row lg:items-end", children: [_jsxs("div", { className: "flex flex-wrap gap-2", role: "group", "aria-label": copy.participants, children: [_jsx(Button, { type: "button", variant: view === "current" ? "default" : "outline", "aria-pressed": view === "current", onClick: () => show("current"), children: copy.currentList }), _jsx(Button, { type: "button", variant: view === "history" ? "default" : "outline", "aria-pressed": view === "history", onClick: () => show("history"), children: copy.deletedList })] }), _jsxs("div", { className: "flex min-w-0 flex-1 flex-col gap-2 sm:max-w-sm lg:ms-auto", children: [_jsx(Label, { htmlFor: "participant-search", children: copy.search }), _jsx(Input, { id: "participant-search", value: query, onChange: (event) => { setQuery(event.target.value); setPage(1); } })] }), view === "current" ? _jsx(Button, { asChild: true, className: "shrink-0", children: _jsxs("a", { href: `/api/admin/participants/export?q=${encodeURIComponent(query)}`, children: [_jsx(Download, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.export] }) }) : null] }), _jsxs(Table, { className: "min-w-[64rem]", children: [_jsx(TableHeader, { children: _jsxs(TableRow, { className: "hover:bg-transparent", children: [_jsx(TableHead, { children: copy.recordNumber }), _jsx(TableHead, { children: copy.name }), _jsx(TableHead, { children: copy.phone }), view === "current" ? _jsx(TableHead, { children: copy.participatedAt }) : null, _jsx(TableHead, { children: copy.steps }), _jsx(TableHead, { children: copy.time }), _jsx(TableHead, { children: copy.result }), _jsx(TableHead, { children: copy.rank }), _jsx(TableHead, { children: view === "history" ? copy.deletedAt : copy.delete })] }) }), _jsx(TableBody, { children: rows?.data.map((row) => (_jsxs(TableRow, { children: [_jsx(TableCell, { className: numeric, children: _jsx("bdi", { dir: "ltr", children: formatNumber(row.attemptId ?? row.id, lang, 0) }) }), _jsx(TableCell, { className: "max-w-56 font-medium", children: _jsx("span", { className: "block truncate", title: row.name, children: row.name }) }), _jsx(TableCell, { className: "whitespace-nowrap", children: _jsx("bdi", { dir: "ltr", children: row.phone }) }), view === "current" ? _jsx(TableCell, { className: numeric, children: _jsx("bdi", { dir: "ltr", children: row.startedAt ? formatDateTime(row.startedAt) : "—" }) }) : null, _jsx(TableCell, { className: numeric, children: _jsx("bdi", { dir: "ltr", children: row.steps != null ? formatNumber(row.steps, lang, 0) : "—" }) }), _jsx(TableCell, { className: numeric, children: _jsx("bdi", { dir: "ltr", children: row.timeMs != null ? formatClock(row.timeMs, lang) : "—" }) }), _jsx(TableCell, { children: _jsx(Badge, { className: "ps-0", variant: row.finishedAt == null ? "secondary" : row.won ? "ok" : "outline", children: row.finishedAt == null ? copy.open : row.won ? copy.won : copy.lost }) }), _jsx(TableCell, { className: numeric, children: _jsx("bdi", { dir: "ltr", children: row.rank != null ? formatNumber(row.rank, lang, 0) : "—" }) }), _jsx(TableCell, { className: view === "history" ? numeric : undefined, children: view === "history" ? (_jsx("bdi", { dir: "ltr", children: row.deletedAt ? formatDateTime(row.deletedAt) : "—" })) : pendingId === row.id ? (_jsxs("div", { className: "-ms-3 flex flex-wrap justify-start gap-2", children: [_jsx(Button, { type: "button", variant: "destructive", size: "sm", onClick: () => void remove(row.id), children: copy.confirmDelete }), _jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: () => setPendingId(null), children: copy.cancel })] })) : (_jsx(Button, { className: "-ms-3", type: "button", variant: "ghost", size: "sm", onClick: () => setPendingId(row.id), children: copy.delete })) })] }, row.id))) })] }), rows && rows.data.length === 0 ? _jsx(EmptyNote, { children: copy.empty }) : null, rows ? (_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3", children: [_jsxs("span", { className: "text-sm text-bronze", children: [copy.count, " ", formatNumber(rows.meta.total, lang, 0)] }), rows.meta.last_page > 1 ? (_jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("span", { className: "text-sm text-bronze", children: [copy.page, " ", formatNumber(page, lang, 0)] }), _jsx(Button, { type: "button", variant: "outline", size: "sm", disabled: page <= 1, onClick: () => setPage((current) => current - 1), children: copy.prev }), _jsx(Button, { type: "button", variant: "outline", size: "sm", disabled: page >= rows.meta.last_page, onClick: () => setPage((current) => current + 1), children: copy.next })] })) : null] })) : null] })] }));
}
export function GamePage() {
    const { t, lang } = useLanguage();
    const copy = t.admin;
    const [cols, setCols] = useState(12);
    const [rows, setRows] = useState(12);
    const [timeLimit, setTimeLimit] = useState(180);
    const [board, setBoard] = useState(null);
    const [saved, setSaved] = useState(false);
    async function load() {
        const payload = await api("/api/admin/game");
        setCols(payload.maze.cols);
        setRows(payload.maze.rows);
        setTimeLimit(payload.maze.timeLimitSeconds);
        setBoard(payload.leaderboard);
    }
    useEffect(() => {
        void load().catch(() => undefined);
        const timer = window.setInterval(() => {
            void api("/api/admin/game")
                .then((payload) => setBoard(payload.leaderboard))
                .catch(() => undefined);
        }, 4000);
        return () => window.clearInterval(timer);
    }, []);
    async function save(event) {
        event.preventDefault();
        setSaved(false);
        await api("/api/admin/game", {
            method: "PUT",
            body: JSON.stringify({ cols, rows, timeLimitSeconds: timeLimit }),
        });
        setSaved(true);
    }
    return (_jsxs("section", { className: "flex min-w-0 flex-col gap-6", children: [_jsxs("header", { className: "flex max-w-2xl flex-col gap-2", children: [_jsx(PageTitle, { children: copy.game }), _jsx("p", { className: "m-0 text-bronze", children: copy.oneAttempt })] }), _jsx(Sheet, { children: _jsx("form", { onSubmit: (event) => void save(event), children: _jsxs(SheetBody, { className: "flex flex-col gap-5", children: [_jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-3", children: [_jsx(CountInput, { label: copy.cols, value: cols, min: 8, max: 20, onChange: setCols }), _jsx(CountInput, { label: copy.rows, value: rows, min: 8, max: 20, onChange: setRows }), _jsx(CountInput, { label: copy.timeLimit, value: timeLimit, min: 45, max: 600, onChange: setTimeLimit })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx(Button, { type: "submit", children: copy.save }), saved ? _jsx("p", { className: "m-0 text-sm text-ok", children: copy.saved }) : null] })] }) }) }), _jsxs(Sheet, { children: [_jsx(SheetHead, { title: copy.rank }), board == null ? null : board.length === 0 ? _jsx(EmptyNote, { children: copy.empty }) : (_jsxs(Table, { className: "min-w-[28rem]", children: [_jsx(TableHeader, { children: _jsxs(TableRow, { className: "hover:bg-transparent", children: [_jsx(TableHead, { className: "w-20", children: copy.rank }), _jsx(TableHead, { children: copy.name }), _jsx(TableHead, { children: copy.time })] }) }), _jsx(TableBody, { children: board.map((entry) => (_jsxs(TableRow, { children: [_jsx(TableCell, { className: "font-semibold tabular-nums text-copper", children: entry.rank != null ? formatNumber(entry.rank, lang, 0) : "—" }), _jsx(TableCell, { className: "font-medium", children: entry.name }), _jsx(TableCell, { className: "whitespace-nowrap tabular-nums", children: _jsx("bdi", { dir: "ltr", children: entry.timeMs != null ? formatClock(entry.timeMs, lang) : "—" }) })] }, entry.id))) })] }))] })] }));
}
export function PricesPage() {
    const { t, lang } = useLanguage();
    const copy = t.admin;
    const [data, setData] = useState(null);
    const [year, setYear] = useState(new Date().getFullYear());
    const [month, setMonth] = useState(1);
    const [ask, setAsk] = useState("20");
    const [source, setSource] = useState("");
    async function load() {
        setData(await api("/api/admin/prices"));
    }
    useEffect(() => {
        void load().catch(() => undefined);
    }, []);
    async function add(event) {
        event.preventDefault();
        await api("/api/admin/prices/months", {
            method: "POST",
            body: JSON.stringify({ year, month, ask: Number(ask), source }),
        });
        setSource("");
        await load();
    }
    return (_jsxs("section", { className: "flex min-w-0 flex-col gap-6", children: [_jsx(PageTitle, { children: copy.prices }), _jsxs(Sheet, { children: [_jsx(SheetHead, { title: copy.live }), data?.live ? (_jsxs(_Fragment, { children: [_jsx("p", { className: "m-0 border-b border-border px-5 py-3 text-sm text-bronze", children: data.live.source }), _jsx("dl", { className: "grid grid-cols-2 gap-px bg-border lg:grid-cols-4", children: data.live.purities.map((purity) => (_jsx(Metric, { label: purity.label, value: formatNumber(purity.ask, lang, 3) }, purity.label))) })] })) : _jsx(EmptyNote, { children: t.unavailable })] }), _jsxs(Sheet, { children: [_jsx(SheetHead, { title: copy.history }), _jsx("form", { onSubmit: (event) => void add(event), children: _jsxs(SheetBody, { className: "flex flex-col gap-5 border-b border-border", children: [_jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4", children: [_jsx(CountInput, { label: copy.year, value: year, min: 2000, max: new Date().getFullYear(), onChange: setYear }), _jsx(CountInput, { label: copy.month, value: month, min: 1, max: 12, onChange: setMonth }), _jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "month-ask", children: copy.ask }), _jsx(Input, { id: "month-ask", value: ask, inputMode: "decimal", onChange: (event) => setAsk(event.target.value) })] }), _jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "month-source", children: copy.source }), _jsx(Input, { id: "month-source", value: source, maxLength: 120, onChange: (event) => setSource(event.target.value), required: true })] })] }), _jsx("div", { children: _jsx(Button, { type: "submit", children: copy.addMonth }) })] }) }), data == null ? null : data.months.length === 0 ? _jsx(EmptyNote, { children: copy.empty }) : (_jsxs(Table, { className: "min-w-[40rem]", children: [_jsx(TableHeader, { children: _jsxs(TableRow, { className: "hover:bg-transparent", children: [_jsx(TableHead, { children: copy.year }), _jsx(TableHead, { children: copy.month }), _jsx(TableHead, { children: copy.ask }), _jsx(TableHead, { children: copy.source }), _jsx(TableHead, { children: copy.remove })] }) }), _jsx(TableBody, { children: data?.months.map((row) => (_jsxs(TableRow, { children: [_jsx(TableCell, { className: "whitespace-nowrap font-medium tabular-nums", children: _jsx("bdi", { dir: "ltr", children: row.year }) }), _jsx(TableCell, { className: "tabular-nums", children: _jsx("bdi", { dir: "ltr", children: row.month }) }), _jsx(TableCell, { className: "whitespace-nowrap tabular-nums", children: _jsx("bdi", { dir: "ltr", children: formatNumber(row.ask, lang, 3) }) }), _jsx(TableCell, { children: row.manual ? copy.manual : row.source }), _jsx(TableCell, { children: row.manual ? (_jsx(Button, { className: "-ms-3", type: "button", variant: "ghost", size: "sm", onClick: () => void api(`/api/admin/prices/months/${row.id}`, { method: "DELETE" }).then(load), children: copy.remove })) : null })] }, row.id))) })] }))] }), _jsxs(Sheet, { children: [_jsx(SheetHead, { title: copy.source }), data == null ? null : data.quotes.length === 0 ? _jsx(EmptyNote, { children: copy.empty }) : (_jsxs(Table, { className: "min-w-[36rem]", children: [_jsx(TableHeader, { children: _jsxs(TableRow, { className: "hover:bg-transparent", children: [_jsx(TableHead, { children: t.homePage.updated }), _jsx(TableHead, { children: copy.ask }), _jsx(TableHead, { children: copy.source })] }) }), _jsx(TableBody, { children: data?.quotes.map((quote) => (_jsxs(TableRow, { children: [_jsx(TableCell, { className: "whitespace-nowrap tabular-nums", children: _jsx("bdi", { dir: "ltr", children: quote.quotedAt ?? "—" }) }), _jsx(TableCell, { children: _jsxs("span", { className: "flex flex-col items-start", children: [_jsx("span", { children: quote.label ?? "—" }), quote.ask != null ? _jsx("bdi", { className: "tabular-nums text-bronze", dir: "ltr", children: formatNumber(quote.ask, lang, 3) }) : null] }) }), _jsx(TableCell, { children: quote.source })] }, quote.id))) })] }))] })] }));
}
export function ContentPage() {
    const { t } = useLanguage();
    const copy = t.admin;
    const [aboutAr, setAboutAr] = useState("");
    const [aboutEn, setAboutEn] = useState("");
    const [appUrl, setAppUrl] = useState("");
    const [iosUrl, setIosUrl] = useState("");
    const [androidUrl, setAndroidUrl] = useState("");
    const [logoUrl, setLogoUrl] = useState("");
    const [saved, setSaved] = useState(false);
    useEffect(() => {
        void api("/api/bootstrap")
            .then((payload) => {
            setAboutAr(payload.content.about.ar);
            setAboutEn(payload.content.about.en);
            setAppUrl(payload.content.appUrl);
            setIosUrl(payload.content.iosUrl);
            setAndroidUrl(payload.content.androidUrl);
            setLogoUrl(payload.content.logoUrl);
        })
            .catch(() => undefined);
    }, []);
    async function save(event) {
        event.preventDefault();
        const payload = await api("/api/admin/content", {
            method: "PUT",
            body: JSON.stringify({
                about: { ar: aboutAr, en: aboutEn },
                appUrl,
                iosUrl,
                androidUrl,
            }),
        });
        setLogoUrl(payload.content.logoUrl);
        setSaved(true);
    }
    async function upload(file) {
        const body = new FormData();
        body.set("logo", file);
        const payload = await api("/api/admin/content/logo", { method: "POST", body });
        setLogoUrl(payload.content.logoUrl);
    }
    return (_jsxs("section", { className: "flex min-w-0 max-w-4xl flex-col gap-6", children: [_jsx(PageTitle, { children: copy.content }), _jsxs("form", { className: "flex flex-col gap-6", onSubmit: (event) => void save(event), children: [_jsxs(Sheet, { children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4", children: [_jsx("h2", { className: "m-0 text-lg font-semibold", children: copy.logo }), logoUrl ? _jsx("img", { className: "h-12 w-auto max-w-48 object-contain", src: logoUrl, alt: "" }) : null] }), _jsxs(SheetBody, { className: "flex flex-col gap-5", children: [_jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Label, { htmlFor: "logo-file", children: copy.logo }), _jsx(Input, { id: "logo-file", type: "file", accept: "image/png,image/jpeg,image/webp", onChange: (event) => {
                                                    const file = event.target.files?.[0];
                                                    if (file)
                                                        void upload(file);
                                                } })] }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Label, { htmlFor: "about-ar", children: copy.aboutAr }), _jsx(Textarea, { id: "about-ar", dir: "rtl", value: aboutAr, maxLength: 600, onChange: (event) => setAboutAr(event.target.value) })] }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Label, { htmlFor: "about-en", children: copy.aboutEn }), _jsx(Textarea, { id: "about-en", dir: "ltr", value: aboutEn, maxLength: 600, onChange: (event) => setAboutEn(event.target.value) })] })] })] }), _jsx(Sheet, { children: _jsx(SheetBody, { children: _jsxs("div", { className: "grid grid-cols-1 gap-4", children: [_jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "app-url", children: copy.appUrl }), _jsx(Input, { id: "app-url", dir: "ltr", value: appUrl, onChange: (event) => setAppUrl(event.target.value) })] }), _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [_jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "ios-url", children: copy.iosUrl }), _jsx(Input, { id: "ios-url", dir: "ltr", value: iosUrl, onChange: (event) => setIosUrl(event.target.value) })] }), _jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "android-url", children: copy.androidUrl }), _jsx(Input, { id: "android-url", dir: "ltr", value: androidUrl, onChange: (event) => setAndroidUrl(event.target.value) })] })] })] }) }) }), _jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx(Button, { type: "submit", children: copy.save }), saved ? _jsx("p", { className: "m-0 text-sm text-ok", children: copy.saved }) : null] })] })] }));
}
export function SettingsPage() {
    const { t } = useLanguage();
    const copy = t.admin;
    const [idleSeconds, setIdleSeconds] = useState(90);
    const [languages, setLanguages] = useState(["ar", "en"]);
    const [defaultLang, setDefaultLang] = useState("ar");
    const [showPrices, setShowPrices] = useState(true);
    const [showQr, setShowQr] = useState(true);
    const [layout, setLayout] = useState("auto");
    const [privacyAr, setPrivacyAr] = useState("");
    const [privacyEn, setPrivacyEn] = useState("");
    const [users, setUsers] = useState(null);
    const [saved, setSaved] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [pending, setPending] = useState(null);
    async function loadUsers() {
        const payload = await api("/api/admin/users");
        setUsers(payload.users);
    }
    useEffect(() => {
        void api("/api/admin/settings").then((payload) => {
            const settings = payload.settings;
            setIdleSeconds(settings.idleSeconds);
            setLanguages(settings.languages);
            setDefaultLang(settings.defaultLang);
            setShowPrices(settings.showPrices);
            setShowQr(settings.showQr);
            setLayout(settings.layout);
            setPrivacyAr(settings.privacy.ar);
            setPrivacyEn(settings.privacy.en);
        }).catch(() => undefined);
        void loadUsers().catch(() => undefined);
    }, []);
    function toggleLanguage(code) {
        setLanguages((current) => {
            const next = current.includes(code) ? current.filter((item) => item !== code) : [...current, code];
            return next.length === 0 ? current : next;
        });
    }
    async function save(event) {
        event.preventDefault();
        await api("/api/admin/settings", {
            method: "PUT",
            body: JSON.stringify({
                idleSeconds,
                languages,
                defaultLang,
                showPrices,
                showQr,
                layout,
                privacy: { ar: privacyAr, en: privacyEn },
            }),
        });
        setSaved(true);
    }
    async function addAdmin(event) {
        event.preventDefault();
        await api("/api/admin/users", { method: "POST", body: JSON.stringify({ name, email, password }) });
        setName("");
        setEmail("");
        setPassword("");
        await loadUsers();
    }
    async function remove(user) {
        try {
            await api(`/api/admin/users/${user.id}`, { method: "DELETE" });
            setPending(null);
            await loadUsers();
        }
        catch (error) {
            if (error instanceof ApiError)
                setPending(null);
        }
    }
    return (_jsxs("section", { className: "flex min-w-0 max-w-4xl flex-col gap-6", children: [_jsx(PageTitle, { children: copy.settings }), _jsx(Sheet, { children: _jsx("form", { onSubmit: (event) => void save(event), children: _jsxs(SheetBody, { className: "flex flex-col gap-5", children: [_jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [_jsx(CountInput, { label: copy.idleSeconds, value: idleSeconds, min: 30, max: 600, onChange: setIdleSeconds }), _jsxs("fieldset", { className: "flex flex-col gap-2 border-0 p-0", children: [_jsx("legend", { className: "mb-1 text-sm font-medium text-bronze", children: copy.languages }), _jsxs("label", { className: "flex min-h-12 items-center gap-3", children: [_jsx(Checkbox, { checked: languages.includes("ar"), onCheckedChange: () => toggleLanguage("ar") }), "\u0627\u0644\u0639\u0631\u0628\u064A\u0629"] }), _jsxs("label", { className: "flex min-h-12 items-center gap-3", children: [_jsx(Checkbox, { checked: languages.includes("en"), onCheckedChange: () => toggleLanguage("en") }), "English"] })] }), _jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "default-lang", children: copy.defaultLang }), _jsx("select", { id: "default-lang", className: selectClass, value: defaultLang, onChange: (event) => setDefaultLang(event.target.value), children: languages.map((code) => _jsx("option", { value: code, children: code === "ar" ? "العربية" : "English" }, code)) })] }), _jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "layout", children: copy.layout }), _jsxs("select", { id: "layout", className: selectClass, value: layout, onChange: (event) => setLayout(event.target.value), children: [_jsx("option", { value: "auto", children: copy.layoutAuto }), _jsx("option", { value: "wide", children: copy.layoutWide }), _jsx("option", { value: "tall", children: copy.layoutTall })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 gap-2 sm:grid-cols-2", children: [_jsxs("label", { className: "flex min-h-12 items-center gap-3", children: [_jsx(Checkbox, { checked: showPrices, onCheckedChange: (checked) => setShowPrices(checked === true) }), _jsx("span", { children: copy.showPrices })] }), _jsxs("label", { className: "flex min-h-12 items-center gap-3", children: [_jsx(Checkbox, { checked: showQr, onCheckedChange: (checked) => setShowQr(checked === true) }), _jsx("span", { children: copy.showQr })] })] }), _jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-2", children: [_jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "privacy-ar", children: copy.privacyAr }), _jsx(Textarea, { id: "privacy-ar", dir: "rtl", value: privacyAr, maxLength: 600, onChange: (event) => setPrivacyAr(event.target.value) })] }), _jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "privacy-en", children: copy.privacyEn }), _jsx(Textarea, { id: "privacy-en", dir: "ltr", value: privacyEn, maxLength: 600, onChange: (event) => setPrivacyEn(event.target.value) })] })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx(Button, { type: "submit", children: copy.save }), saved ? _jsx("p", { className: "m-0 text-sm text-ok", children: copy.saved }) : null] })] }) }) }), _jsxs(Sheet, { children: [_jsx(SheetHead, { title: copy.admins }), users == null ? null : users.length === 0 ? _jsx(EmptyNote, { children: copy.empty }) : (_jsxs(Table, { className: "min-w-[32rem]", children: [_jsx(TableHeader, { children: _jsxs(TableRow, { className: "hover:bg-transparent", children: [_jsx(TableHead, { children: copy.name }), _jsx(TableHead, { children: copy.email }), _jsx(TableHead, { children: copy.delete })] }) }), _jsx(TableBody, { children: users.map((user) => (_jsxs(TableRow, { children: [_jsx(TableCell, { className: "font-medium", children: user.name }), _jsx(TableCell, { className: "whitespace-nowrap", children: _jsx("bdi", { dir: "ltr", children: user.email }) }), _jsx(TableCell, { children: pending === user.id ? (_jsxs("div", { className: "-ms-3 flex flex-wrap justify-start gap-2", children: [_jsx(Button, { type: "button", variant: "destructive", size: "sm", onClick: () => void remove(user), children: copy.confirmDelete }), _jsx(Button, { type: "button", variant: "ghost", size: "sm", onClick: () => setPending(null), children: copy.cancel })] })) : (_jsx(Button, { className: "-ms-3", type: "button", variant: "ghost", size: "sm", onClick: () => setPending(user.id), children: copy.delete })) })] }, user.id))) })] })), _jsx("form", { className: "border-t border-border", onSubmit: (event) => void addAdmin(event), children: _jsxs(SheetBody, { className: "flex flex-col gap-5", children: [_jsxs("div", { className: "grid grid-cols-1 gap-4 sm:grid-cols-3", children: [_jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "staff-name", children: copy.name }), _jsx(Input, { id: "staff-name", value: name, onChange: (event) => setName(event.target.value), required: true })] }), _jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "staff-email", children: copy.email }), _jsx(Input, { id: "staff-email", type: "email", dir: "ltr", value: email, onChange: (event) => setEmail(event.target.value), required: true })] }), _jsxs("div", { className: "flex min-w-0 flex-col gap-2", children: [_jsx(Label, { htmlFor: "staff-password", children: copy.newPassword }), _jsx(Input, { id: "staff-password", type: "password", minLength: 8, value: password, onChange: (event) => setPassword(event.target.value), required: true })] })] }), _jsx("div", { children: _jsx(Button, { type: "submit", children: copy.addAdmin }) })] }) })] })] }));
}
function CountInput({ label, value, min, max, onChange, className }) {
    const id = label.replace(/\s+/g, "-");
    return (_jsxs("div", { className: cn("flex min-w-0 flex-col gap-2", className), children: [_jsx(Label, { htmlFor: id, children: label }), _jsx(Input, { id: id, type: "number", min: min, max: max, value: value, onChange: (event) => onChange(Number(event.target.value)) })] }));
}
