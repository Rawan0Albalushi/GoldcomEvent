import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Trophy, X } from "lucide-react";
import { ExperienceFoot } from "../components/ExperienceFoot";
import { PriceBoard } from "../components/PriceBoard";
import { WinnerBoard } from "../components/WinnerBoard";
import { useKiosk } from "../kiosk/context";
import { useLanguage } from "../i18n/context";
import { api, track, type AttemptView, type SpotPrice } from "../lib/api";
import type { Lang } from "../i18n/messages";

export function HomePage() {
  const { boot } = useKiosk();
  const { lang, dir, t } = useLanguage();
  const [prices, setPrices] = useState<SpotPrice | null>(boot?.prices ?? null);
  const [winnersOpen, setWinnersOpen] = useState(false);
  const copy = t.homePage;
  const showPrices = boot?.settings.showPrices !== false;
  const about = boot?.content.about[lang]?.trim() || copy.intro;

  useEffect(() => {
    track("home");
  }, []);

  useEffect(() => {
    setPrices(boot?.prices ?? null);
  }, [boot]);

  const experiences = [
    { to: "/maze", title: copy.maze, lead: copy.mazeLead, image: "/brand/identity/maze.png", winners: true },
    { to: "/journey", title: copy.journey, lead: copy.journeyLead, image: "/brand/identity/sabika.png", winners: false },
    { to: "/invest", title: copy.invest, lead: copy.investLead, image: "/brand/identity/invest.png", winners: false },
  ];

  return (
    <div className="experience">
      <div className="intro intro-home">
        <img className="intro-bar" src="/brand/identity/sabika.png" alt={copy.bar} />
        <div className="intro-copy">
          <h1>{copy.headline}</h1>
          <p>{about}</p>
        </div>
        <img className="intro-bar intro-bar-mirror" src="/brand/identity/sabika.png" alt="" aria-hidden="true" />
      </div>

      {boot && showPrices ? (
        <PriceBoard prices={prices} onPrices={setPrices} unavailable={t.unavailable} />
      ) : null}

      <Link className="knowledge" to="/sharia">
        <span className="knowledge-mark" aria-hidden="true">
          <BookOpen strokeWidth={1.75} />
        </span>
        <span className="knowledge-copy">
          <strong>{copy.knowledge}</strong>
          <span>{copy.knowledgeLead}</span>
        </span>
        <span className="arrow" aria-hidden="true">
          {dir === "rtl" ? <ArrowLeft strokeWidth={1.75} /> : <ArrowRight strokeWidth={1.75} />}
        </span>
      </Link>

      <div className="choices-block">
        <div className="sectionhead">
          <h2>{copy.choose}</h2>
        </div>
        <nav className="experiences" aria-label={copy.experiences}>
          {experiences.map((item) => (
            <div key={item.to} className="tile">
              <div className="tile-stage">
                <img className="tile-art" src={item.image} alt="" />
              </div>
              <div className="tile-copy">
                <h3>
                  <Link className="tile-link" to={item.to} aria-label={`${item.title}. ${item.lead}`}>
                    {item.title}
                  </Link>
                </h3>
                <p>{item.lead}</p>
                <div className="tile-end">
                  {item.winners ? (
                    <button
                      type="button"
                      className="tile-winners"
                      aria-haspopup="dialog"
                      aria-expanded={winnersOpen}
                      aria-controls={winnersOpen ? "maze-winners-dialog" : undefined}
                      aria-label={copy.winners}
                      onClick={() => setWinnersOpen(true)}
                    >
                      <Trophy aria-hidden="true" strokeWidth={1.75} />
                    </button>
                  ) : null}
                  <span className="arrow" aria-hidden="true">
                    {dir === "rtl" ? <ArrowLeft strokeWidth={1.75} /> : <ArrowRight strokeWidth={1.75} />}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </nav>
      </div>
      <ExperienceFoot />
      {winnersOpen ? (
        <WinnersDialog
          lang={lang}
          title={t.maze.board}
          empty={t.maze.emptyBoard}
          closeLabel={copy.close}
          loading={t.loading}
          unavailable={t.unavailable}
          retry={t.retry}
          onClose={() => setWinnersOpen(false)}
        />
      ) : null}
    </div>
  );
}

function WinnersDialog({
  lang,
  title,
  empty,
  closeLabel,
  loading,
  unavailable,
  retry,
  onClose,
}: {
  lang: Lang;
  title: string;
  empty: string;
  closeLabel: string;
  loading: string;
  unavailable: string;
  retry: string;
  onClose: () => void;
}) {
  const titleId = useId();
  const statusId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [board, setBoard] = useState<AttemptView[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    api<{ data: AttemptView[] }>("/api/maze/leaderboard", { signal: controller.signal })
      .then((payload) => {
        if (!controller.signal.aborted) setBoard(payload.data);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof DOMException && error.name === "AbortError")) return;
        setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () =>
      [...root.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])")];
    const focusTimer = window.setTimeout(() => {
      root.querySelector<HTMLElement>("#maze-winners-close")?.focus();
    }, 0);
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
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
  }, []);

  let body: ReactNode;
  if (failed) {
    body = (
      <div className="winners-status">
        <p id={statusId} className="maze-dialog-lead" role="alert">{unavailable}</p>
        <button
          className="primary"
          type="button"
          onClick={() => {
            setFailed(false);
            setBoard(null);
            setAttempt((value) => value + 1);
          }}
        >
          {retry}
        </button>
      </div>
    );
  } else if (board === null) {
    body = <p id={statusId} className="maze-dialog-lead" role="status">{loading}</p>;
  } else if (board.length === 0) {
    body = <p id={statusId} className="maze-dialog-lead">{empty}</p>;
  } else {
    body = <WinnerBoard board={board} lang={lang} />;
  }

  return createPortal(
    <div
      className="maze-scrim"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCloseRef.current();
      }}
    >
      <div
        ref={ref}
        id="maze-winners-dialog"
        className="maze-dialog winners-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={board && board.length > 0 && !failed ? undefined : statusId}
      >
        <div className="winners-head">
          <h2 id={titleId}>
            <Trophy aria-hidden="true" strokeWidth={1.75} />
            {title}
          </h2>
          <button id="maze-winners-close" type="button" className="winners-close" aria-label={closeLabel} onClick={() => onCloseRef.current()}>
            <X aria-hidden="true" strokeWidth={1.75} />
          </button>
        </div>
        {body}
      </div>
    </div>,
    document.body,
  );
}
