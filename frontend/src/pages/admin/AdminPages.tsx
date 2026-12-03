import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Coins,
  Download,
  Eye,
  FileText,
  Flag,
  Gamepad2,
  LayoutDashboard,
  ChartLine,
  LogIn,
  LogOut,
  Mail,
  Route,
  Settings,
  Trophy,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "../../i18n/context";
import { ApiError, api, type AttemptView } from "../../lib/api";
import { formatClock, formatDateTime, formatNumber } from "../../lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Staff = { id: number; name: string; email: string };
type Stats = {
  visitors: number;
  homeViews: number;
  participants: number;
  mazeFinished: number;
  mazeWon: number;
  journeyUses: number;
  investUses: number;
  marketingOptIn: number;
};
type ParticipantSummary = { current: number; winners: number; deleted: number };
type Page<T> = { data: T[]; meta: { current_page: number; last_page: number; total: number }; summary?: ParticipantSummary };

const selectClass =
  "flex h-12 w-full min-w-0 rounded-md border border-input bg-paper px-3 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25";

function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="m-0 text-3xl font-semibold tracking-tight text-balance">{children}</h1>;
}

function Sheet({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("min-w-0 overflow-hidden rounded-lg border border-border bg-paper", className)}>{children}</div>;
}

function SheetHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
      <h2 className="m-0 text-lg font-semibold">{title}</h2>
      {children}
    </div>
  );
}

function SheetBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("px-5 py-5", className)}>{children}</div>;
}

function Metric({ label, value, icon: Icon }: { label: string; value: string; icon?: LucideIcon }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 bg-paper px-5 py-4">
      <dt className="flex min-w-0 items-center gap-2 text-sm text-bronze">
        {Icon ? <Icon className="size-4 shrink-0" aria-hidden="true" strokeWidth={1.75} /> : null}
        <span className="min-w-0">{label}</span>
      </dt>
      <dd className="m-0 text-3xl font-semibold tabular-nums tracking-tight">{value}</dd>
    </div>
  );
}

function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="m-0 px-5 py-8 text-center text-bronze">{children}</p>;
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

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(false);
    try {
      await api("/api/admin/login", { method: "POST", body: JSON.stringify({ email, password }) });
      navigate("/admin");
    } catch {
      setError(true);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-espresso p-4 sm:p-6">
      <form className="flex w-full max-w-md flex-col gap-5 rounded-lg bg-paper p-6 text-espresso sm:p-8" onSubmit={(event) => void submit(event)}>
        <img className="h-12 w-auto self-start" src="/brand/logo/goldcom-wide-black.png" alt={t.brand} />
        <h1 className="m-0 text-3xl font-semibold tracking-tight text-balance">{t.admin.loginTitle}</h1>
        <div className="flex flex-col gap-2">
          <Label htmlFor="admin-email">{t.admin.email}</Label>
          <Input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="admin-password">{t.admin.password}</Label>
          <Input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </div>
        {error ? <p className="m-0 text-sm text-bad">{t.admin.invalid}</p> : null}
        <Button size="lg" type="submit">
          <LogIn aria-hidden="true" strokeWidth={1.75} />
          {t.admin.signIn}
        </Button>
        <div className="grid grid-cols-2 gap-2" role="group" aria-label={t.language}>
          <Button type="button" variant={lang === "ar" ? "secondary" : "outline"} aria-pressed={lang === "ar"} onClick={() => setLang("ar")}>العربية</Button>
          <Button type="button" variant={lang === "en" ? "secondary" : "outline"} aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</Button>
        </div>
      </form>
    </main>
  );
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
    const titles: Record<string, string> = {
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
    return (
      <main className="grid min-h-dvh place-items-center bg-ivory text-espresso">
        <p>{t.loading}</p>
      </main>
    );
  }

  const links: [string, string, LucideIcon][] = [
    ["", t.admin.dashboard, LayoutDashboard],
    ["participants", t.admin.participants, Users],
    ["game", t.admin.game, Gamepad2],
    ["prices", t.admin.prices, Coins],
    ["content", t.admin.content, FileText],
    ["settings", t.admin.settings, Settings],
  ];

  return (
    <div className="min-h-dvh bg-ivory text-espresso lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-4 border-b border-border bg-paper px-4 py-4 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-e lg:border-b-0 lg:px-4 lg:py-5">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="min-w-0">
            <img className="h-10 w-auto" src="/brand/logo/goldcom-wide-black.png" alt={t.brand} />
          </Link>
          <Button type="button" variant="outline" size="sm" className="lg:hidden" onClick={() => void logout()}>
            <LogOut aria-hidden="true" strokeWidth={1.75} />
            {t.admin.signOut}
          </Button>
        </div>
        <nav className="flex flex-wrap gap-1 lg:flex-1 lg:flex-col lg:flex-nowrap" aria-label={t.admin.nav}>
          {links.map(([path, label, Icon]) => (
            <NavLink
              key={path}
              to={path === "" ? "/admin" : `/admin/${path}`}
              end={path === ""}
              className={({ isActive }) =>
                cn(
                  "flex h-11 items-center gap-2 rounded-md px-3 font-medium no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive ? "bg-primary text-primary-foreground" : "text-bronze hover:bg-secondary",
                )
              }
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" strokeWidth={1.75} />
              {label}
            </NavLink>
          ))}
        </nav>
        <Button type="button" variant="ghost" className="mt-auto hidden self-start lg:inline-flex" onClick={() => void logout()}>
          <LogOut aria-hidden="true" strokeWidth={1.75} />
          {t.admin.signOut}
        </Button>
      </aside>
      <div className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Outlet />
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { t, lang } = useLanguage();
  const [stats, setStats] = useState<Stats | null>(null);
  const copy = t.admin;

  useEffect(() => {
    void api<Stats>("/api/admin/stats").then(setStats).catch(() => undefined);
  }, []);

  const rows: [keyof Stats, string, LucideIcon][] = [
    ["visitors", copy.visitors, Users],
    ["homeViews", copy.views, Eye],
    ["participants", copy.participants, UserRound],
    ["mazeFinished", copy.mazeFinished, Flag],
    ["mazeWon", copy.mazeWon, Trophy],
    ["journeyUses", copy.journeyUses, Route],
    ["investUses", copy.investUses, ChartLine],
    ["marketingOptIn", copy.marketingOptIn, Mail],
  ];

  return (
    <section className="flex min-w-0 flex-col gap-6">
      <PageTitle>{copy.dashboard}</PageTitle>
      <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
        {rows.map(([key, label, Icon]) => (
          <Metric key={key} label={label} icon={Icon} value={stats ? formatNumber(stats[key], lang, 0) : "—"} />
        ))}
      </dl>
    </section>
  );
}

export function ParticipantsPage() {
  const { t, lang } = useLanguage();
  const copy = t.admin;
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Page<AttemptView> | null>(null);
  const [summary, setSummary] = useState<ParticipantSummary | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [view, setView] = useState<"current" | "history">("current");

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const path = view === "history" ? "/api/admin/participants/history" : "/api/admin/participants";
      void api<Page<AttemptView>>(`${path}?q=${encodeURIComponent(query)}&page=${page}`)
        .then((payload) => {
          setRows(payload);
          if (payload.summary) setSummary(payload.summary);
        })
        .catch(() => undefined);
    }, 200);
    return () => window.clearTimeout(handle);
  }, [query, page, reloadKey, view]);

  function show(next: "current" | "history") {
    setView(next);
    setPage(1);
    setPendingId(null);
    setRows(null);
  }

  async function remove(id: number) {
    const aloneOnPage = rows?.data.length === 1;
    try {
      await api(`/api/admin/participants/${id}`, { method: "DELETE" });
      setPendingId(null);
      if (aloneOnPage && page > 1) {
        setPage((current) => current - 1);
      } else {
        setReloadKey((current) => current + 1);
      }
    } catch (error) {
      if (error instanceof ApiError) setPendingId(null);
    }
  }

  const numeric = "whitespace-nowrap tabular-nums";

  return (
    <section className="flex min-w-0 flex-col gap-6">
      <PageTitle>{copy.participants}</PageTitle>
      <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
        <Metric label={copy.participants} value={summary ? formatNumber(summary.current, lang, 0) : "—"} />
        <Metric label={copy.mazeWon} value={summary ? formatNumber(summary.winners, lang, 0) : "—"} />
        <Metric label={copy.deletedList} value={summary ? formatNumber(summary.deleted, lang, 0) : "—"} />
      </dl>
      <Sheet>
        <div className="flex flex-col gap-4 border-b border-border px-5 py-4 lg:flex-row lg:items-end">
          <div className="flex flex-wrap gap-2" role="group" aria-label={copy.participants}>
            <Button type="button" variant={view === "current" ? "default" : "outline"} aria-pressed={view === "current"} onClick={() => show("current")}>{copy.currentList}</Button>
            <Button type="button" variant={view === "history" ? "default" : "outline"} aria-pressed={view === "history"} onClick={() => show("history")}>{copy.deletedList}</Button>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:max-w-sm lg:ms-auto">
            <Label htmlFor="participant-search">{copy.search}</Label>
            <Input id="participant-search" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
          </div>
          {view === "current" ? (
            <Button asChild className="shrink-0">
              <a href={`/api/admin/participants/export?q=${encodeURIComponent(query)}`}>
                <Download aria-hidden="true" strokeWidth={1.75} />
                {copy.export}
              </a>
            </Button>
          ) : null}
        </div>
        <Table className="min-w-[64rem]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>{copy.recordNumber}</TableHead>
              <TableHead>{copy.name}</TableHead>
              <TableHead>{copy.phone}</TableHead>
              {view === "current" ? <TableHead>{copy.participatedAt}</TableHead> : null}
              <TableHead>{copy.steps}</TableHead>
              <TableHead>{copy.time}</TableHead>
              <TableHead>{copy.result}</TableHead>
              <TableHead>{copy.rank}</TableHead>
              <TableHead>{view === "history" ? copy.deletedAt : copy.delete}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows?.data.map((row) => (
              <TableRow key={row.id}>
                <TableCell className={numeric}><bdi dir="ltr">{formatNumber(row.attemptId ?? row.id, lang, 0)}</bdi></TableCell>
                <TableCell className="max-w-56 font-medium">
                  <span className="block truncate" title={row.name}>{row.name}</span>
                </TableCell>
                <TableCell className="whitespace-nowrap"><bdi dir="ltr">{row.phone}</bdi></TableCell>
                {view === "current" ? (
                  <TableCell className={numeric}><bdi dir="ltr">{row.startedAt ? formatDateTime(row.startedAt) : "—"}</bdi></TableCell>
                ) : null}
                <TableCell className={numeric}><bdi dir="ltr">{row.steps != null ? formatNumber(row.steps, lang, 0) : "—"}</bdi></TableCell>
                <TableCell className={numeric}><bdi dir="ltr">{row.timeMs != null ? formatClock(row.timeMs, lang) : "—"}</bdi></TableCell>
                <TableCell>
                  <Badge className="ps-0" variant={row.finishedAt == null ? "secondary" : row.won ? "ok" : "outline"}>
                    {row.finishedAt == null ? copy.open : row.won ? copy.won : copy.lost}
                  </Badge>
                </TableCell>
                <TableCell className={numeric}><bdi dir="ltr">{row.rank != null ? formatNumber(row.rank, lang, 0) : "—"}</bdi></TableCell>
                <TableCell className={view === "history" ? numeric : undefined}>
                  {view === "history" ? (
                    <bdi dir="ltr">{row.deletedAt ? formatDateTime(row.deletedAt) : "—"}</bdi>
                  ) : pendingId === row.id ? (
                    <div className="-ms-3 flex flex-wrap justify-start gap-2">
                      <Button type="button" variant="destructive" size="sm" onClick={() => void remove(row.id)}>{copy.confirmDelete}</Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setPendingId(null)}>{copy.cancel}</Button>
                    </div>
                  ) : (
                    <Button className="-ms-3" type="button" variant="ghost" size="sm" onClick={() => setPendingId(row.id)}>{copy.delete}</Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {rows && rows.data.length === 0 ? <EmptyNote>{copy.empty}</EmptyNote> : null}
        {rows ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3">
            <span className="text-sm text-bronze">{copy.count} {formatNumber(rows.meta.total, lang, 0)}</span>
            {rows.meta.last_page > 1 ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-bronze">{copy.page} {formatNumber(page, lang, 0)}</span>
                <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>{copy.prev}</Button>
                <Button type="button" variant="outline" size="sm" disabled={page >= rows.meta.last_page} onClick={() => setPage((current) => current + 1)}>{copy.next}</Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </Sheet>
    </section>
  );
}

export function GamePage() {
  const { t, lang } = useLanguage();
  const copy = t.admin;
  const [cols, setCols] = useState(12);
  const [rows, setRows] = useState(12);
  const [timeLimit, setTimeLimit] = useState(180);
  const [board, setBoard] = useState<AttemptView[] | null>(null);
  const [saved, setSaved] = useState(false);

  async function load() {
    const payload = await api<{ maze: { cols: number; rows: number; timeLimitSeconds: number }; leaderboard: AttemptView[] }>("/api/admin/game");
    setCols(payload.maze.cols);
    setRows(payload.maze.rows);
    setTimeLimit(payload.maze.timeLimitSeconds);
    setBoard(payload.leaderboard);
  }

  useEffect(() => {
    void load().catch(() => undefined);
    const timer = window.setInterval(() => {
      void api<{ leaderboard: AttemptView[] }>("/api/admin/game")
        .then((payload) => setBoard(payload.leaderboard))
        .catch(() => undefined);
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaved(false);
    await api("/api/admin/game", {
      method: "PUT",
      body: JSON.stringify({ cols, rows, timeLimitSeconds: timeLimit }),
    });
    setSaved(true);
  }

  return (
    <section className="flex min-w-0 flex-col gap-6">
      <header className="flex max-w-2xl flex-col gap-2">
        <PageTitle>{copy.game}</PageTitle>
        <p className="m-0 text-bronze">{copy.oneAttempt}</p>
      </header>
      <Sheet>
        <form onSubmit={(event) => void save(event)}>
          <SheetBody className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <CountInput label={copy.cols} value={cols} min={8} max={20} onChange={setCols} />
              <CountInput label={copy.rows} value={rows} min={8} max={20} onChange={setRows} />
              <CountInput label={copy.timeLimit} value={timeLimit} min={45} max={600} onChange={setTimeLimit} />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit">{copy.save}</Button>
              {saved ? <p className="m-0 text-sm text-ok">{copy.saved}</p> : null}
            </div>
          </SheetBody>
        </form>
      </Sheet>
      <Sheet>
        <SheetHead title={copy.rank} />
        {board == null ? null : board.length === 0 ? <EmptyNote>{copy.empty}</EmptyNote> : (
          <Table className="min-w-[28rem]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-20">{copy.rank}</TableHead>
                <TableHead>{copy.name}</TableHead>
                <TableHead>{copy.time}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {board.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-semibold tabular-nums text-copper">{entry.rank != null ? formatNumber(entry.rank, lang, 0) : "—"}</TableCell>
                  <TableCell className="font-medium">{entry.name}</TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums"><bdi dir="ltr">{entry.timeMs != null ? formatClock(entry.timeMs, lang) : "—"}</bdi></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Sheet>
    </section>
  );
}

export function PricesPage() {
  const { t, lang } = useLanguage();
  const copy = t.admin;
  const [data, setData] = useState<{
    live: { source: string; purities: { label: string; bid: number; ask: number }[] } | null;
    quotes: { id: number; source: string; quotedAt: string | null; ask: number | null; label: string | null }[];
    months: { id: number; year: number; month: number; ask: number; source: string; manual: boolean }[];
  } | null>(null);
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

  async function add(event: FormEvent) {
    event.preventDefault();
    await api("/api/admin/prices/months", {
      method: "POST",
      body: JSON.stringify({ year, month, ask: Number(ask), source }),
    });
    setSource("");
    await load();
  }

  return (
    <section className="flex min-w-0 flex-col gap-6">
      <PageTitle>{copy.prices}</PageTitle>
      <Sheet>
        <SheetHead title={copy.live} />
        {data?.live ? (
          <>
            <p className="m-0 border-b border-border px-5 py-3 text-sm text-bronze">{data.live.source}</p>
            <dl className="grid grid-cols-2 gap-px bg-border lg:grid-cols-4">
              {data.live.purities.map((purity) => (
                <Metric key={purity.label} label={purity.label} value={formatNumber(purity.ask, lang, 3)} />
              ))}
            </dl>
          </>
        ) : <EmptyNote>{t.unavailable}</EmptyNote>}
      </Sheet>
      <Sheet>
        <SheetHead title={copy.history} />
        <form onSubmit={(event) => void add(event)}>
          <SheetBody className="flex flex-col gap-5 border-b border-border">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <CountInput label={copy.year} value={year} min={2000} max={new Date().getFullYear()} onChange={setYear} />
              <CountInput label={copy.month} value={month} min={1} max={12} onChange={setMonth} />
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="month-ask">{copy.ask}</Label>
                <Input id="month-ask" value={ask} inputMode="decimal" onChange={(event) => setAsk(event.target.value)} />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="month-source">{copy.source}</Label>
                <Input id="month-source" value={source} maxLength={120} onChange={(event) => setSource(event.target.value)} required />
              </div>
            </div>
            <div>
              <Button type="submit">{copy.addMonth}</Button>
            </div>
          </SheetBody>
        </form>
        {data == null ? null : data.months.length === 0 ? <EmptyNote>{copy.empty}</EmptyNote> : (
          <Table className="min-w-[40rem]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{copy.year}</TableHead>
                <TableHead>{copy.month}</TableHead>
                <TableHead>{copy.ask}</TableHead>
                <TableHead>{copy.source}</TableHead>
                <TableHead>{copy.remove}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.months.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="whitespace-nowrap font-medium tabular-nums"><bdi dir="ltr">{row.year}</bdi></TableCell>
                  <TableCell className="tabular-nums"><bdi dir="ltr">{row.month}</bdi></TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums"><bdi dir="ltr">{formatNumber(row.ask, lang, 3)}</bdi></TableCell>
                  <TableCell>{row.manual ? copy.manual : row.source}</TableCell>
                  <TableCell>
                    {row.manual ? (
                      <Button className="-ms-3" type="button" variant="ghost" size="sm" onClick={() => void api(`/api/admin/prices/months/${row.id}`, { method: "DELETE" }).then(load)}>
                        {copy.remove}
                      </Button>
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Sheet>
      <Sheet>
        <SheetHead title={copy.source} />
        {data == null ? null : data.quotes.length === 0 ? <EmptyNote>{copy.empty}</EmptyNote> : (
          <Table className="min-w-[36rem]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{t.homePage.updated}</TableHead>
                <TableHead>{copy.ask}</TableHead>
                <TableHead>{copy.source}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.quotes.map((quote) => (
                <TableRow key={quote.id}>
                  <TableCell className="whitespace-nowrap tabular-nums"><bdi dir="ltr">{quote.quotedAt ?? "—"}</bdi></TableCell>
                  <TableCell>
                    <span className="flex flex-col items-start">
                      <span>{quote.label ?? "—"}</span>
                      {quote.ask != null ? <bdi className="tabular-nums text-bronze" dir="ltr">{formatNumber(quote.ask, lang, 3)}</bdi> : null}
                    </span>
                  </TableCell>
                  <TableCell>{quote.source}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Sheet>
    </section>
  );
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
    void api<{ content: { about: { ar: string; en: string }; appUrl: string; iosUrl: string; androidUrl: string; logoUrl: string } }>("/api/bootstrap")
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

  async function save(event: FormEvent) {
    event.preventDefault();
    const payload = await api<{ content: { logoUrl: string } }>("/api/admin/content", {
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

  async function upload(file: File) {
    const body = new FormData();
    body.set("logo", file);
    const payload = await api<{ content: { logoUrl: string } }>("/api/admin/content/logo", { method: "POST", body });
    setLogoUrl(payload.content.logoUrl);
  }

  return (
    <section className="flex min-w-0 max-w-4xl flex-col gap-6">
      <PageTitle>{copy.content}</PageTitle>
      <form className="flex flex-col gap-6" onSubmit={(event) => void save(event)}>
        <Sheet>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4">
            <h2 className="m-0 text-lg font-semibold">{copy.logo}</h2>
            {logoUrl ? <img className="h-12 w-auto max-w-48 object-contain" src={logoUrl} alt="" /> : null}
          </div>
          <SheetBody className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label htmlFor="logo-file">{copy.logo}</Label>
              <Input id="logo-file" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file);
              }} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="about-ar">{copy.aboutAr}</Label>
              <Textarea id="about-ar" dir="rtl" value={aboutAr} maxLength={600} onChange={(event) => setAboutAr(event.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="about-en">{copy.aboutEn}</Label>
              <Textarea id="about-en" dir="ltr" value={aboutEn} maxLength={600} onChange={(event) => setAboutEn(event.target.value)} />
            </div>
          </SheetBody>
        </Sheet>
        <Sheet>
          <SheetBody>
            <div className="grid grid-cols-1 gap-4">
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="app-url">{copy.appUrl}</Label>
                <Input id="app-url" dir="ltr" value={appUrl} onChange={(event) => setAppUrl(event.target.value)} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-2">
                  <Label htmlFor="ios-url">{copy.iosUrl}</Label>
                  <Input id="ios-url" dir="ltr" value={iosUrl} onChange={(event) => setIosUrl(event.target.value)} />
                </div>
                <div className="flex min-w-0 flex-col gap-2">
                  <Label htmlFor="android-url">{copy.androidUrl}</Label>
                  <Input id="android-url" dir="ltr" value={androidUrl} onChange={(event) => setAndroidUrl(event.target.value)} />
                </div>
              </div>
            </div>
          </SheetBody>
        </Sheet>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">{copy.save}</Button>
          {saved ? <p className="m-0 text-sm text-ok">{copy.saved}</p> : null}
        </div>
      </form>
    </section>
  );
}

export function SettingsPage() {
  const { t } = useLanguage();
  const copy = t.admin;
  const [idleSeconds, setIdleSeconds] = useState(90);
  const [languages, setLanguages] = useState<string[]>(["ar", "en"]);
  const [defaultLang, setDefaultLang] = useState("ar");
  const [showPrices, setShowPrices] = useState(true);
  const [showQr, setShowQr] = useState(true);
  const [layout, setLayout] = useState("auto");
  const [privacyAr, setPrivacyAr] = useState("");
  const [privacyEn, setPrivacyEn] = useState("");
  const [users, setUsers] = useState<Staff[] | null>(null);
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState<number | null>(null);

  async function loadUsers() {
    const payload = await api<{ users: Staff[] }>("/api/admin/users");
    setUsers(payload.users);
  }

  useEffect(() => {
    void api<{ settings: {
      idleSeconds: number;
      languages: string[];
      defaultLang: string;
      showPrices: boolean;
      showQr: boolean;
      layout: string;
      privacy: { ar: string; en: string };
    } }>("/api/admin/settings").then((payload) => {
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

  function toggleLanguage(code: string) {
    setLanguages((current) => {
      const next = current.includes(code) ? current.filter((item) => item !== code) : [...current, code];
      return next.length === 0 ? current : next;
    });
  }

  async function save(event: FormEvent) {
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

  async function addAdmin(event: FormEvent) {
    event.preventDefault();
    await api("/api/admin/users", { method: "POST", body: JSON.stringify({ name, email, password }) });
    setName("");
    setEmail("");
    setPassword("");
    await loadUsers();
  }

  async function remove(user: Staff) {
    try {
      await api(`/api/admin/users/${user.id}`, { method: "DELETE" });
      setPending(null);
      await loadUsers();
    } catch (error) {
      if (error instanceof ApiError) setPending(null);
    }
  }

  return (
    <section className="flex min-w-0 max-w-4xl flex-col gap-6">
      <PageTitle>{copy.settings}</PageTitle>
      <Sheet>
        <form onSubmit={(event) => void save(event)}>
          <SheetBody className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CountInput label={copy.idleSeconds} value={idleSeconds} min={30} max={600} onChange={setIdleSeconds} />
              <fieldset className="flex flex-col gap-2 border-0 p-0">
                <legend className="mb-1 text-sm font-medium text-bronze">{copy.languages}</legend>
                <label className="flex min-h-12 items-center gap-3">
                  <Checkbox checked={languages.includes("ar")} onCheckedChange={() => toggleLanguage("ar")} />
                  العربية
                </label>
                <label className="flex min-h-12 items-center gap-3">
                  <Checkbox checked={languages.includes("en")} onCheckedChange={() => toggleLanguage("en")} />
                  English
                </label>
              </fieldset>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="default-lang">{copy.defaultLang}</Label>
                <select id="default-lang" className={selectClass} value={defaultLang} onChange={(event) => setDefaultLang(event.target.value)}>
                  {languages.map((code) => <option key={code} value={code}>{code === "ar" ? "العربية" : "English"}</option>)}
                </select>
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="layout">{copy.layout}</Label>
                <select id="layout" className={selectClass} value={layout} onChange={(event) => setLayout(event.target.value)}>
                  <option value="auto">{copy.layoutAuto}</option>
                  <option value="wide">{copy.layoutWide}</option>
                  <option value="tall">{copy.layoutTall}</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex min-h-12 items-center gap-3">
                <Checkbox checked={showPrices} onCheckedChange={(checked) => setShowPrices(checked === true)} />
                <span>{copy.showPrices}</span>
              </label>
              <label className="flex min-h-12 items-center gap-3">
                <Checkbox checked={showQr} onCheckedChange={(checked) => setShowQr(checked === true)} />
                <span>{copy.showQr}</span>
              </label>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="privacy-ar">{copy.privacyAr}</Label>
                <Textarea id="privacy-ar" dir="rtl" value={privacyAr} maxLength={600} onChange={(event) => setPrivacyAr(event.target.value)} />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="privacy-en">{copy.privacyEn}</Label>
                <Textarea id="privacy-en" dir="ltr" value={privacyEn} maxLength={600} onChange={(event) => setPrivacyEn(event.target.value)} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit">{copy.save}</Button>
              {saved ? <p className="m-0 text-sm text-ok">{copy.saved}</p> : null}
            </div>
          </SheetBody>
        </form>
      </Sheet>
      <Sheet>
        <SheetHead title={copy.admins} />
        {users == null ? null : users.length === 0 ? <EmptyNote>{copy.empty}</EmptyNote> : (
          <Table className="min-w-[32rem]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{copy.name}</TableHead>
                <TableHead>{copy.email}</TableHead>
                <TableHead>{copy.delete}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell className="whitespace-nowrap"><bdi dir="ltr">{user.email}</bdi></TableCell>
                  <TableCell>
                    {pending === user.id ? (
                      <div className="-ms-3 flex flex-wrap justify-start gap-2">
                        <Button type="button" variant="destructive" size="sm" onClick={() => void remove(user)}>{copy.confirmDelete}</Button>
                        <Button type="button" variant="ghost" size="sm" onClick={() => setPending(null)}>{copy.cancel}</Button>
                      </div>
                    ) : (
                      <Button className="-ms-3" type="button" variant="ghost" size="sm" onClick={() => setPending(user.id)}>{copy.delete}</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        <form className="border-t border-border" onSubmit={(event) => void addAdmin(event)}>
          <SheetBody className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="staff-name">{copy.name}</Label>
                <Input id="staff-name" value={name} onChange={(event) => setName(event.target.value)} required />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="staff-email">{copy.email}</Label>
                <Input id="staff-email" type="email" dir="ltr" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="staff-password">{copy.newPassword}</Label>
                <Input id="staff-password" type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
              </div>
            </div>
            <div>
              <Button type="submit">{copy.addAdmin}</Button>
            </div>
          </SheetBody>
        </form>
      </Sheet>
    </section>
  );
}

function CountInput({ label, value, min, max, onChange, className }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void; className?: string }) {
  const id = label.replace(/\s+/g, "-");
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="number" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </div>
  );
}
