import { useEffect, useMemo, useState } from "react";
import { Banknote, CalendarDays, Coins, Gift, Layers, Minus, Pause, PiggyBank, Play, Plus, Scale, Sparkles, Users } from "lucide-react";
import { ExperienceFoot } from "../components/ExperienceFoot";
import { useKiosk } from "../kiosk/context";
import { useLanguage } from "../i18n/context";
import { fill } from "../i18n/messages";
import { api, track, type SpotPrice } from "../lib/api";
import { formatMoney, formatNumber } from "../lib/format";
import { planJourney, type JourneyGoal, type JourneyMode } from "../lib/journey";

const goals: { id: JourneyGoal; icon: typeof PiggyBank }[] = [
  { id: "savings", icon: PiggyBank },
  { id: "gift", icon: Gift },
  { id: "wedding", icon: Sparkles },
  { id: "children", icon: Users },
];

export function JourneyPage() {
  const { boot } = useKiosk();
  const { lang, t } = useLanguage();
  const copy = t.journey;
  const [goal, setGoal] = useState<JourneyGoal>("savings");
  const [mode, setMode] = useState<JourneyMode>("money");
  const [monthly, setMonthly] = useState(20);
  const [months, setMonths] = useState(24);
  const [shown, setShown] = useState(24);
  const [playing, setPlaying] = useState(false);
  const [ask, setAsk] = useState(boot?.prices?.ask ?? 0);

  useEffect(() => {
    track("journey");
  }, []);

  useEffect(() => {
    if (boot?.prices?.ask) setAsk(boot.prices.ask);
    void api<SpotPrice>("/api/prices")
      .then((price) => setAsk(price.ask))
      .catch(() => undefined);
  }, [boot?.prices?.ask]);

  useEffect(() => {
    setShown((current) => Math.min(current, months));
  }, [months]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setShown((current) => {
        if (current >= months) {
          setPlaying(false);
          return months;
        }
        return current + 1;
      });
    }, 450);
    return () => window.clearInterval(timer);
  }, [playing, months]);

  const shownPlan = useMemo(
    () => planJourney({ mode, monthly, months: shown, ask }),
    [mode, monthly, shown, ask],
  );
  const barCount = ask > 0 ? Math.min(24, Math.ceil(shownPlan.totalGrams / 2)) : 0;

  function bump(setter: (value: number) => void, value: number, delta: number, min: number, max: number) {
    setter(Math.min(max, Math.max(min, Math.round((value + delta) * 10) / 10)));
  }

  function setDuration(next: number) {
    const value = Math.min(360, Math.max(1, next));
    setMonths(value);
    setShown(value);
    setPlaying(false);
  }

  return (
    <div className="experience">
      <div className="intro">
        <h1>{copy.title}</h1>
        <p>{copy.lead}</p>
      </div>

      <div className="layout">
        <div className="panel">
          <div className="field">
            <p className="control-label" id="journey-goal">{copy.goal}</p>
            <div className="choices" role="group" aria-labelledby="journey-goal">
              {goals.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={goal === item.id ? "choice choice-on" : "choice"}
                  aria-pressed={goal === item.id}
                  onClick={() => setGoal(item.id)}
                >
                  <item.icon aria-hidden="true" strokeWidth={1.75} />
                  {copy.goals[item.id]}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <p className="control-label" id="journey-measure">{copy.measure}</p>
            <div className="choices" role="group" aria-labelledby="journey-measure">
              <button type="button" className={mode === "money" ? "choice choice-on" : "choice"} aria-pressed={mode === "money"} onClick={() => setMode("money")}>
                <Banknote aria-hidden="true" strokeWidth={1.75} />
                {copy.money}
              </button>
              <button type="button" className={mode === "grams" ? "choice choice-on" : "choice"} aria-pressed={mode === "grams"} onClick={() => setMode("grams")}>
                <Scale aria-hidden="true" strokeWidth={1.75} />
                {copy.grams}
              </button>
            </div>
          </div>

          <Stepper
            label={mode === "money" ? copy.monthlyMoney : copy.monthlyGrams}
            value={formatNumber(monthly, lang, mode === "money" ? 0 : 1)}
            onDecrease={() => bump(setMonthly, monthly, mode === "money" ? -5 : -0.5, mode === "money" ? 5 : 0.5, mode === "money" ? 500 : 50)}
            onIncrease={() => bump(setMonthly, monthly, mode === "money" ? 5 : 0.5, mode === "money" ? 5 : 0.5, mode === "money" ? 500 : 50)}
          />
          <Stepper
            label={copy.duration}
            value={`${formatNumber(months, lang, 0)} ${copy.monthUnit}`}
            onDecrease={() => setDuration(months - 1)}
            onIncrease={() => setDuration(months + 1)}
          />
          <button
            type="button"
            className="primary"
            onClick={() => {
              if (!playing) setShown(1);
              setPlaying((value) => !value);
            }}
          >
            {playing ? <Pause aria-hidden="true" strokeWidth={1.75} /> : <Play aria-hidden="true" strokeWidth={1.75} />}
            {playing ? copy.pause : copy.play}
          </button>
        </div>

        <section className="stage">
          <h2>
            <Layers aria-hidden="true" strokeWidth={1.75} />
            {copy.bars}
          </h2>
          <div className="metrics">
            <div>
              <small>
                <Banknote aria-hidden="true" strokeWidth={1.75} />
                {copy.totalMoney}
              </small>
              <b>{ask > 0 ? formatMoney(shownPlan.totalMoney, lang) : "—"}</b>
            </div>
            <div>
              <small>
                <Coins aria-hidden="true" strokeWidth={1.75} />
                {copy.totalGold}
              </small>
              <b>{ask > 0 ? `${formatNumber(shownPlan.totalGrams, lang, 2)} ${copy.gramUnit}` : "—"}</b>
            </div>
            <div>
              <small>
                <CalendarDays aria-hidden="true" strokeWidth={1.75} />
                {copy.perMonth}
              </small>
              <b>{ask > 0 ? `${formatNumber(shownPlan.gramsPerMonth, lang, 2)} ${copy.gramUnit}` : "—"}</b>
            </div>
          </div>
          <div className="stack" aria-hidden="true">
            {Array.from({ length: barCount }, (_, index) => (
              <div key={index} className="bullion" style={{ animationDelay: `${(index % 6) * 25}ms` }}>
                999.9
              </div>
            ))}
          </div>
          <input
            className="journey-range"
            type="range"
            min={1}
            max={months}
            value={shown}
            aria-label={copy.bars}
            onChange={(event) => {
              setPlaying(false);
              setShown(Number(event.target.value));
            }}
          />
          <div className="progress-label">{fill(copy.after, { months: formatNumber(shown, lang, 0) })}</div>
          <p className="note">
            {ask > 0
              ? `${formatNumber(ask, lang, 3)} ${lang === "ar" ? "ر.ع." : "OMR"}/${copy.gramUnit}. ${t.disclaimer}`
              : t.disclaimer}
          </p>
        </section>
      </div>
      <ExperienceFoot />
    </div>
  );
}

function Stepper({
  label,
  value,
  onDecrease,
  onIncrease,
}: {
  label: string;
  value: string;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <div className="field">
      <p className="control-label">{label}</p>
      <div className="stepper">
        <button type="button" className="control" onClick={onDecrease} aria-label="-">
          <Minus aria-hidden="true" strokeWidth={1.75} />
        </button>
        <strong>{value}</strong>
        <button type="button" className="control" onClick={onIncrease} aria-label="+">
          <Plus aria-hidden="true" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
