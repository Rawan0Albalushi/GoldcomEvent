import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleStop, Phone, Play, UserRound } from "lucide-react";
import { ExperienceFoot } from "../components/ExperienceFoot";
import { useKiosk } from "../kiosk/context";
import { useLanguage } from "../i18n/context";
import { ApiError, api, type AttemptView } from "../lib/api";
import { formatClock, formatNumber } from "../lib/format";
import { clampPhoneDigits, EAST, generateMaze, isOmanPhone, MAZE_LEAVE_EVENT, NORTH, readRun, SOUTH, WEST, writeRun, type MazeRun } from "../lib/maze";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Phase = "gate" | "play" | "done" | "blocked";
type Prompt = "stop" | "leave" | null;
type EndReason = "time" | "stop" | "goal";
type Cell = { x: number; y: number };

const STEP_MS = 75;

function lineCells(x0: number, y0: number, x1: number, y1: number): Cell[] {
  const cells: Cell[] = [];
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = Math.sign(x1 - x0);
  const sy = Math.sign(y1 - y0);
  let x = x0;
  let y = y0;
  let err = dx - dy;
  let guard = dx + dy + 2;
  while (guard > 0 && (x !== x1 || y !== y1)) {
    guard -= 1;
    const doubled = err * 2;
    let nextX = x;
    let nextY = y;
    if (doubled > -dy) {
      err -= dy;
      nextX += sx;
    }
    if (doubled < dx) {
      err += dx;
      nextY += sy;
    }
    if (nextX !== x && nextY !== y) {
      cells.push({ x: nextX, y });
    }
    cells.push({ x: nextX, y: nextY });
    x = nextX;
    y = nextY;
  }
  return cells;
}

export function MazePage() {
  const { boot } = useKiosk();
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const copy = t.maze;
  const saved = readRun();
  const [phase, setPhase] = useState<Phase>(saved ? "play" : "gate");
  const [prompt, setPrompt] = useState<Prompt>(null);
  const [endReason, setEndReason] = useState<EndReason | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [run, setRun] = useState<MazeRun | null>(saved);
  const [now, setNow] = useState(() => Date.now());
  const [result, setResult] = useState<AttemptView | null>(null);
  const [totalWinners, setTotalWinners] = useState(0);
  const [board, setBoard] = useState<AttemptView[]>([]);
  const [blocked, setBlocked] = useState<AttemptView | null>(null);
  const finishing = useRef(false);
  const controlMove = useRef<(dx: number, dy: number) => void>(() => undefined);
  const boardRef = useRef<HTMLDivElement>(null);
  const outcomeRef = useRef<HTMLHeadingElement>(null);
  const runRef = useRef(run);
  const gridRef = useRef<ReturnType<typeof generateMaze> | null>(null);
  const phaseRef = useRef(phase);
  const promptRef = useRef(prompt);
  const trail = useRef<Cell[]>([]);
  const lastFinger = useRef<Cell | null>(null);
  const chaseTimer = useRef(0);
  const nextStepAt = useRef(0);
  const activePointer = useRef<number | null>(null);
  if (!run || !runRef.current || run.steps >= runRef.current.steps) runRef.current = run;
  phaseRef.current = phase;
  promptRef.current = prompt;
  const privacy = boot?.settings.privacy[lang] ?? "";

  const cols = run?.cols ?? 0;
  const rows = run?.rows ?? 0;
  const seed = run?.seed ?? 0;
  const grid = useMemo(
    () => (cols > 0 && rows > 0 ? generateMaze(cols, rows, seed) : null),
    [cols, rows, seed],
  );
  gridRef.current = grid;

  useEffect(() => {
    if (phase !== "play") return;
    const timer = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      void api<{ data: AttemptView[] }>("/api/maze/leaderboard")
        .then((payload) => {
          if (!cancelled) setBoard(payload.data);
        })
        .catch(() => undefined);
    };
    load();
    const timer = window.setInterval(load, 5000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const onLeave = () => {
      if (phase === "play") setPrompt("leave");
    };
    window.addEventListener(MAZE_LEAVE_EVENT, onLeave);
    return () => window.removeEventListener(MAZE_LEAVE_EVENT, onLeave);
  }, [phase]);

  useEffect(() => {
    if (phase !== "play" || prompt) stopChase();
    return () => {
      if (!chaseTimer.current) return;
      window.clearTimeout(chaseTimer.current);
      chaseTimer.current = 0;
    };
  }, [phase, prompt]);

  useEffect(() => {
    if (phase === "play" && !prompt) boardRef.current?.focus();
    if (phase === "done") outcomeRef.current?.focus();
  }, [phase, prompt]);

  const elapsed = run ? Math.max(0, now - run.startedUnixMs) : 0;
  const remaining = run ? run.timeLimitSeconds * 1000 - elapsed : 0;
  const lowTime = phase === "play" && remaining <= 10_000;

  async function finish(won: boolean, reason: EndReason, current = run) {
    if (!current || finishing.current) return;
    finishing.current = true;
    setPrompt(null);
    try {
      const payload = await api<{ attempt: AttemptView; totalWinners: number }>(`/api/maze/${current.id}/finish`, {
        method: "POST",
        body: JSON.stringify({ steps: current.steps, won }),
      });
      writeRun(null);
      setResult(payload.attempt);
      setTotalWinners(payload.totalWinners);
      setEndReason(reason);
      setPhase("done");
      void api<{ data: AttemptView[] }>("/api/maze/leaderboard")
        .then((next) => setBoard(next.data))
        .catch(() => undefined);
    } catch {
      writeRun(null);
      setEndReason(reason);
      setPhase("done");
    }
  }

  useEffect(() => {
    if (phase === "play" && run && remaining <= 0) void finish(false, "time");
    // The clock ticks often; the ref guards a second finish.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, remaining, run]);

  function updateRun(next: MazeRun) {
    runRef.current = next;
    setRun(next);
    writeRun(next);
  }

  function stopChase() {
    trail.current = [];
    lastFinger.current = null;
    if (chaseTimer.current) {
      window.clearTimeout(chaseTimer.current);
      chaseTimer.current = 0;
    }
  }

  function move(dx: number, dy: number) {
    const current = runRef.current;
    const maze = gridRef.current;
    if (!current || !maze || phaseRef.current !== "play" || promptRef.current || finishing.current) return false;
    const bit = dx === 1 ? EAST : dx === -1 ? WEST : dy === -1 ? NORTH : dy === 1 ? SOUTH : 0;
    if (bit === 0 || (maze[current.y][current.x] & bit) === 0) return false;
    const next = { ...current, x: current.x + dx, y: current.y + dy, steps: current.steps + 1 };
    updateRun(next);
    if (next.x === next.cols - 1 && next.y === next.rows - 1) {
      stopChase();
      void finish(true, "goal", next);
    }
    return true;
  }

  function moveByControl(dx: number, dy: number) {
    stopChase();
    move(dx, dy);
  }
  controlMove.current = moveByControl;

  useEffect(() => {
    if (phase !== "play") return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (phaseRef.current !== "play" || promptRef.current) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select"))) return;
      const map: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
      };
      const delta = map[event.key];
      if (!delta) return;
      event.preventDefault();
      controlMove.current(delta[0], delta[1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  function chase() {
    if (phaseRef.current !== "play" || promptRef.current || finishing.current) {
      trail.current = [];
      return;
    }
    const wait = nextStepAt.current - performance.now();
    if (wait > 0) {
      if (!chaseTimer.current) {
        chaseTimer.current = window.setTimeout(() => {
          chaseTimer.current = 0;
          chase();
        }, wait);
      }
      return;
    }
    const pos = runRef.current;
    if (!pos) return;
    while (trail.current.length > 0) {
      const next = trail.current[0];
      const dx = next.x - pos.x;
      const dy = next.y - pos.y;
      trail.current.shift();
      if (dx === 0 && dy === 0) continue;
      if (Math.abs(dx) + Math.abs(dy) !== 1) continue;
      if (!move(dx, dy)) continue;
      if (finishing.current) return;
      nextStepAt.current = performance.now() + STEP_MS;
      if (trail.current.length > 0 && !chaseTimer.current) {
        chaseTimer.current = window.setTimeout(() => {
          chaseTimer.current = 0;
          chase();
        }, STEP_MS);
      }
      return;
    }
  }

  function followFinger(cell: Cell) {
    const previous = lastFinger.current;
    if (previous && previous.x === cell.x && previous.y === cell.y) return;
    lastFinger.current = cell;
    const pos = runRef.current;
    if (!pos) return;
    const end = trail.current[trail.current.length - 1];
    if (end) {
      const endDistance = Math.abs(end.x - pos.x) + Math.abs(end.y - pos.y);
      const fingerDistance = Math.abs(cell.x - pos.x) + Math.abs(cell.y - pos.y);
      if (fingerDistance < endDistance) trail.current = [];
    }
    const origin = trail.current[trail.current.length - 1] ?? pos;
    if (origin.x !== cell.x || origin.y !== cell.y) {
      trail.current.push(...lineCells(origin.x, origin.y, cell.x, cell.y));
    }
    if (trail.current.length > 48) trail.current.splice(0, trail.current.length - 48);
    chase();
  }

  function cellFromPoint(board: HTMLDivElement, clientX: number, clientY: number): Cell | null {
    const current = runRef.current;
    if (!current) return null;
    const rect = board.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const x = Math.floor(((clientX - rect.left) / rect.width) * current.cols);
    const y = Math.floor(((clientY - rect.top) / rect.height) * current.rows);
    if (x < 0 || y < 0 || x >= current.cols || y >= current.rows) return null;
    return { x, y };
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (phaseRef.current !== "play" || promptRef.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    activePointer.current = event.pointerId;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* a released pointer cannot be captured */
    }
    lastFinger.current = null;
    const cell = cellFromPoint(event.currentTarget, event.clientX, event.clientY);
    if (cell) followFinger(cell);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (activePointer.current !== event.pointerId) return;
    const cell = cellFromPoint(event.currentTarget, event.clientX, event.clientY);
    if (cell) followFinger(cell);
  }

  function onPointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    lastFinger.current = null;
  }

  async function start(event: FormEvent) {
    event.preventDefault();
    const nextErrors = {
      name: name.trim().length < 2 ? copy.nameError : undefined,
      phone: isOmanPhone(phone) ? undefined : copy.phoneError,
    };
    if (nextErrors.name || nextErrors.phone) {
      setErrors(nextErrors);
      setFormError("");
      document.getElementById(nextErrors.name ? "player-name" : "player-phone")?.focus();
      return;
    }
    setBusy(true);
    setErrors({});
    setFormError("");
    try {
      const payload = await api<{ attempt: MazeRun & { startedUnixMs: number } }>("/api/maze/start", {
        method: "POST",
        body: JSON.stringify({ name, phone, marketing }),
      });
      const next: MazeRun = {
        id: payload.attempt.id,
        seed: payload.attempt.seed,
        cols: payload.attempt.cols,
        rows: payload.attempt.rows,
        timeLimitSeconds: payload.attempt.timeLimitSeconds,
        startedUnixMs: payload.attempt.startedUnixMs,
        x: 0,
        y: 0,
        steps: 0,
      };
      finishing.current = false;
      updateRun(next);
      setPhase("play");
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        const body = error.body as { attempt?: AttemptView };
        setBlocked(body.attempt ?? null);
        setPhase("blocked");
      } else if (error instanceof ApiError) {
        const nextErrors = {
          name: error.errors.name?.[0],
          phone: error.errors.phone?.[0],
        };
        setErrors(nextErrors);
        const fieldId = nextErrors.name ? "player-name" : nextErrors.phone ? "player-phone" : "";
        if (fieldId) document.getElementById(fieldId)?.focus();
      } else {
        setFormError(t.unavailable);
      }
    } finally {
      setBusy(false);
    }
  }

  async function leaveMaze() {
    const current = run;
    if (!current || finishing.current) {
      navigate("/", { replace: true });
      return;
    }
    finishing.current = true;
    setLeaving(true);
    try {
      await api(`/api/maze/${current.id}/finish`, {
        method: "POST",
        body: JSON.stringify({ steps: current.steps, won: false }),
      });
    } catch {
      /* home still wins; the phone cannot start a second attempt */
    }
    writeRun(null);
    navigate("/", { replace: true });
  }

  const clock =
    phase === "play" && run
      ? formatClock(Math.max(remaining, 0), lang)
      : result?.timeMs != null
        ? formatClock(result.timeMs, lang)
        : "—";
  const stepCount =
    phase === "play" && run
      ? formatNumber(run.steps, lang, 0)
      : result?.steps != null
        ? formatNumber(result.steps, lang, 0)
        : "—";
  const outcome =
    phase !== "done"
      ? ""
      : result?.won
        ? copy.won
        : endReason === "stop"
          ? copy.stopped
          : copy.lost;
  const tone: "win" | "loss" | "stop" = result?.won ? "win" : endReason === "stop" ? "stop" : endReason === "goal" ? "win" : "loss";
  const overlay = phase === "gate" || phase === "blocked" || prompt !== null;

  return (
    <div className="experience maze-page">
      <div className="maze-body" inert={overlay ? true : undefined}>
        {phase === "gate" || phase === "blocked" ? null : (
        <>
        <header className="maze-head">
          <div>
            <h1>{copy.title}</h1>
            <p>{copy.lead}</p>
          </div>
          {phase === "play" ? (
            <button type="button" className="maze-stop" onClick={() => setPrompt("stop")}>
              <CircleStop aria-hidden="true" strokeWidth={1.75} />
              {copy.stop}
            </button>
          ) : null}
        </header>

        {phase === "play" ? (
          <p className="maze-readout">
            <span>
              {copy.remaining}
              <strong className={lowTime ? "is-low" : undefined}>{clock}</strong>
            </span>
            <span>
              {copy.steps}
              <strong>{stepCount}</strong>
            </span>
          </p>
        ) : null}

        {phase === "play" && run && grid ? (
          <div className="mazegrid">
            <div
              ref={boardRef}
              className="maze-board"
              dir="ltr"
              tabIndex={0}
              role="application"
              aria-label={copy.title}
              style={{ gridTemplateColumns: `repeat(${run.cols}, 1fr)` }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerEnd}
              onPointerCancel={onPointerEnd}
              onContextMenu={(event) => event.preventDefault()}
            >
              {grid.map((row, y) =>
                row.map((open, x) => {
                  const walls = [
                    y === 0 ? "wall-n" : "",
                    x === run.cols - 1 || (open & EAST) === 0 ? "wall-e" : "",
                    y === run.rows - 1 || (open & SOUTH) === 0 ? "wall-s" : "",
                    x === 0 ? "wall-w" : "",
                  ].filter(Boolean);
                  return (
                    <div key={`${x}-${y}`} className={`cell ${walls.join(" ")}`}>
                      {x === run.cols - 1 && y === run.rows - 1 ? <span className="prize" /> : null}
                    </div>
                  );
                }),
              )}
              <span
                className="token"
                style={{
                  width: `${100 / run.cols}%`,
                  height: `${100 / run.rows}%`,
                  transform: `translate(${run.x * 100}%, ${run.y * 100}%)`,
                }}
              />
            </div>
            <div className="dpad" dir="ltr" role="group" aria-label={copy.move}>
              <button type="button" className="plate up" onClick={() => moveByControl(0, -1)} aria-label={copy.up}>
                <ChevronUp aria-hidden="true" strokeWidth={1.75} />
              </button>
              <button type="button" className="plate left" onClick={() => moveByControl(-1, 0)} aria-label={copy.left}>
                <ChevronLeft aria-hidden="true" strokeWidth={1.75} />
              </button>
              <button type="button" className="plate right" onClick={() => moveByControl(1, 0)} aria-label={copy.right}>
                <ChevronRight aria-hidden="true" strokeWidth={1.75} />
              </button>
              <button type="button" className="plate down" onClick={() => moveByControl(0, 1)} aria-label={copy.down}>
                <ChevronDown aria-hidden="true" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        ) : phase === "done" ? (
          <div className={`maze-result is-${tone}`}>
            <div className="maze-mark" aria-hidden="true">
              {tone === "loss" ? (
                <svg className="maze-arc" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" />
                </svg>
              ) : null}
              {tone === "win" ? <span className="maze-halo" /> : null}
              <span className="maze-coin" />
            </div>
            <div className="maze-copy">
              <h2 ref={outcomeRef} tabIndex={-1}>{outcome}</h2>
              {result?.name ? <p className="maze-player">{result.name}</p> : null}
              <p className="maze-score">
                <span>
                  {copy.elapsed}
                  <strong>{clock}</strong>
                </span>
                <span>
                  {copy.steps}
                  <strong>{stepCount}</strong>
                </span>
              </p>
              {result?.won && result.rank ? (
                <p className="maze-rankline">
                  {copy.rank} {formatNumber(result.rank, lang, 0)} {copy.of} {formatNumber(totalWinners, lang, 0)}
                </p>
              ) : null}
              {result && !result.won ? <p className="maze-rankline">{copy.noRank}</p> : null}
              <Link className="primary" to="/">
                {t.backHome}
              </Link>
            </div>
          </div>
        ) : (
          <div className="maze-well" aria-hidden="true" />
        )}

        {phase === "play" ? <p className="maze-hint">{copy.hint}</p> : null}

        <section className="maze-ranking" aria-labelledby="maze-ranking-title">
          <h2 id="maze-ranking-title">{copy.board}</h2>
          {board.length === 0 ? (
            <p className="maze-hint">{copy.emptyBoard}</p>
          ) : (
            <WinnerBoard board={board} lang={lang} />
          )}
        </section>
        <ExperienceFoot />
        </>
        )}
      </div>

      {phase === "gate" ? (
        <MazeDialog titleId="maze-gate-title" descriptionId="maze-gate-lead" initialFocus="#player-name" onEscape={() => navigate("/", { replace: true })}>
          <form className="assay-form" onSubmit={(event) => void start(event)} aria-busy={busy}>
            <h2 id="maze-gate-title">{copy.title}</h2>
            <p id="maze-gate-lead" className="maze-dialog-lead">{copy.gateLead}</p>
            <div className="field">
              <Label htmlFor="player-name">
                <UserRound aria-hidden="true" strokeWidth={1.75} />
                {copy.name}
              </Label>
              <Input
                id="player-name"
                value={name}
                autoComplete="name"
                maxLength={80}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "player-name-error" : undefined}
                onChange={(event) => setName(event.target.value)}
              />
              {errors.name ? <p id="player-name-error" className="field-error" role="alert">{copy.nameError}</p> : null}
            </div>
            <div className="field">
              <Label htmlFor="player-phone">
                <Phone aria-hidden="true" strokeWidth={1.75} />
                {copy.phone}
              </Label>
              <Input
                id="player-phone"
                value={phone}
                dir="ltr"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={8}
                placeholder="91234567"
                aria-invalid={errors.phone ? true : undefined}
                aria-describedby={errors.phone ? "player-phone-error" : undefined}
                onChange={(event) => setPhone(clampPhoneDigits(event.target.value))}
              />
              {errors.phone ? <p id="player-phone-error" className="field-error" role="alert">{copy.phoneError}</p> : null}
            </div>
            <label className="consent">
              <Checkbox checked={marketing} onCheckedChange={(checked) => setMarketing(checked === true)} />
              <span>{copy.marketing}</span>
            </label>
            {privacy ? <p className="note">{privacy}</p> : null}
            {formError ? <p className="field-error" role="alert">{formError}</p> : null}
            <div className="maze-actions">
              <button className="primary" type="submit" disabled={busy}>
                <Play aria-hidden="true" strokeWidth={1.75} />
                {busy ? t.loading : copy.start}
              </button>
              <button className="maze-quiet" type="button" onClick={() => navigate("/", { replace: true })}>
                {copy.cancel}
              </button>
            </div>
          </form>
        </MazeDialog>
      ) : null}

      {phase === "blocked" ? (
        <MazeDialog titleId="maze-blocked-title" descriptionId="maze-blocked-lead" initialFocus="#maze-blocked-home" onEscape={() => navigate("/", { replace: true })}>
          <h2 id="maze-blocked-title">{copy.already}</h2>
          <div id="maze-blocked-lead">
            <p className="maze-dialog-lead">{copy.previous}</p>
            {blocked?.name ? <p className="maze-player">{blocked.name}</p> : null}
            <p className="maze-rankline">{blockedDetail(blocked, copy, lang)}</p>
          </div>
          <div className="maze-actions">
            <button id="maze-blocked-home" className="primary" type="button" onClick={() => navigate("/", { replace: true })}>
              {t.backHome}
            </button>
          </div>
        </MazeDialog>
      ) : null}

      {prompt ? (
        <MazeDialog
          titleId="maze-prompt-title"
          descriptionId="maze-prompt-body"
          initialFocus="#maze-keep"
          onEscape={() => setPrompt(null)}
        >
          <h2 id="maze-prompt-title">{prompt === "leave" ? copy.leaveTitle : copy.stopTitle}</h2>
          <p id="maze-prompt-body" className="maze-dialog-lead">{prompt === "leave" ? copy.leaveBody : copy.stopBody}</p>
          <div className="maze-actions">
            <button id="maze-keep" className="primary" type="button" disabled={leaving} onClick={() => setPrompt(null)}>
              {copy.keep}
            </button>
            <button
              className="maze-danger"
              type="button"
              disabled={leaving}
              onClick={() => {
                if (prompt === "leave") void leaveMaze();
                else void finish(false, "stop");
              }}
            >
              {leaving ? t.loading : prompt === "leave" ? copy.leaveNow : copy.stopNow}
            </button>
          </div>
        </MazeDialog>
      ) : null}
    </div>
  );
}

function WinnerBoard({ board, lang }: { board: AttemptView[]; lang: "ar" | "en" }) {
  const labels: Record<number, string> = {
    1: lang === "ar" ? "بطل التحدي" : "Challenge champion",
    2: lang === "ar" ? "المركز الثاني" : "Second place",
    3: lang === "ar" ? "المركز الثالث" : "Third place",
  };
  const tone: Record<number, string> = { 1: "is-first", 2: "is-second", 3: "is-third" };
  const top = board.slice(0, 3).map((entry, index) => ({
    entry,
    place: entry.rank ?? index + 1,
  }));
  const visual = [3, 1, 2]
    .map((place) => top.find((item) => item.place === place))
    .filter((item): item is (typeof top)[number] => item != null);

  return (
    <div className="maze-podium">
      <ol className="maze-podium-row">
        {visual.map(({ entry, place }) => (
          <li key={entry.id} className={tone[place] ?? "is-second"}>
            <span className="maze-medal">{formatNumber(place, lang, 0)}</span>
            <span className="maze-tag">{labels[place] ?? ""}</span>
            <span className="maze-who">{entry.name}</span>
            <bdi className="maze-time" dir="ltr">{entry.timeMs != null ? formatClock(entry.timeMs, lang) : ""}</bdi>
            <span className="maze-step" aria-hidden="true">
              <span>{String(place).padStart(2, "0")}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="maze-podium-base" aria-hidden="true" />
    </div>
  );
}

function blockedDetail(
  blocked: AttemptView | null,
  copy: { rank: string; lost: string; playing: string; noRank: string },
  lang: "ar" | "en",
) {
  if (!blocked) return "";
  const time = blocked.timeMs != null ? formatClock(blocked.timeMs, lang) : "";
  const detail =
    blocked.won && blocked.rank
      ? `${copy.rank} ${formatNumber(blocked.rank, lang, 0)}`
      : blocked.won === false
        ? copy.playing
        : blocked.won === null
          ? copy.playing
          : copy.noRank;
  return time ? `${detail} ${time}` : detail;
}

function MazeDialog({
  titleId,
  descriptionId,
  initialFocus,
  onEscape,
  children,
}: {
  titleId: string;
  descriptionId: string;
  initialFocus: string;
  onEscape: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () =>
      [...root.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])")];
    const focusTimer = window.setTimeout(() => {
      const target = root.querySelector<HTMLElement>(initialFocus) ?? focusable()[0];
      target?.focus();
    }, 0);
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onEscapeRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [initialFocus]);

  return createPortal(
    <div
      className="maze-scrim"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) event.preventDefault();
      }}
    >
      <div
        ref={ref}
        className="maze-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
