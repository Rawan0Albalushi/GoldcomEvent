import { useEffect, useState } from "react";
import { CalendarDays, Coins, Minus, Percent, Plus, Scale, TrendingDown, TrendingUp, UserRound, Users, Wallet } from "lucide-react";
import { ExperienceFoot } from "../components/ExperienceFoot";
import { GoldChart } from "../components/GoldChart";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useKiosk } from "../kiosk/context";
import { useLanguage } from "../i18n/context";
import { fill } from "../i18n/messages";
import { api, track, type MonthlyPrices } from "../lib/api";
import { formatMoney, formatMonth, formatNumber, formatPercent, formatSignedMoney, formatYear } from "../lib/format";
import { simulateSeries } from "../lib/gold";

const openedOn = new Date();
const thisYear = openedOn.getFullYear();
const thisMonth = openedOn.getMonth() + 1;
const startYears = Array.from({ length: 16 }, (_, index) => thisYear - index);

function monthName(month: number, lang: "ar" | "en") {
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-SA" : "en-US", {
    numberingSystem: "latn",
    month: "long",
  }).format(
    new Date(2020, month - 1, 1),
  );
}

export function InvestPage() {
  const { boot } = useKiosk();
  const { lang, t } = useLanguage();
  const copy = t.invest;
  const [who, setWho] = useState("me");
  const [child, setChild] = useState("");
  const [year, setYear] = useState(thisYear - 2);
  const [month, setMonth] = useState(1);
  const [grams, setGrams] = useState(1);
  const [series, setSeries] = useState<MonthlyPrices | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    track("invest");
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const from = `${year}-${String(month).padStart(2, "0")}`;
      api<MonthlyPrices>(`/api/prices/monthly?from=${from}`)
        .then((payload) => {
          if (!cancelled) {
            setSeries(payload);
            setFailed(false);
          }
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [year, month]);

  const result =
    series?.now && grams > 0
      ? simulateSeries({
          startYear: year,
          startMonth: month,
          gramsPerMonth: grams,
          nowAsk: series.now.ask,
          quotes: series.months,
          now: openedOn,
        })
      : null;

  const owner =
    who === "child"
      ? child.trim()
        ? fill(copy.ownerNamed, { name: child.trim() })
        : copy.ownerChild
      : copy.ownerMe;
  const monthsInYear = year === thisYear ? thisMonth : 12;
  const money = lang === "ar" ? "ر.ع." : "OMR";

  function setGramCount(next: number) {
    setGrams(Math.min(1000, Math.max(0.1, Math.round(next * 10) / 10)));
  }

  return (
    <div className="experience">
      <div className="intro">
        <h1>{copy.title}</h1>
        <p>{copy.lead}</p>
      </div>

      <form className="layout" onSubmit={(event) => event.preventDefault()}>
        <div className="panel">
          <div className="field">
            <p className="control-label" id="invest-who">{copy.who}</p>
            <div className="choices" role="group" aria-labelledby="invest-who">
              <button type="button" className={who === "me" ? "choice choice-on" : "choice"} aria-pressed={who === "me"} onClick={() => setWho("me")}>
                <UserRound aria-hidden="true" strokeWidth={1.75} />
                {copy.me}
              </button>
              <button type="button" className={who === "child" ? "choice choice-on" : "choice"} aria-pressed={who === "child"} onClick={() => setWho("child")}>
                <Users aria-hidden="true" strokeWidth={1.75} />
                {copy.child}
              </button>
            </div>
          </div>
          {who === "child" ? (
            <div className="field">
              <Label htmlFor="child-name">
                <UserRound aria-hidden="true" strokeWidth={1.75} />
                {copy.childName}
              </Label>
              <Input id="child-name" value={child} maxLength={40} placeholder={copy.childPlaceholder} onChange={(event) => setChild(event.target.value)} />
            </div>
          ) : null}
          <div className="field">
            <Label>
              <CalendarDays aria-hidden="true" strokeWidth={1.75} />
              {copy.start}
            </Label>
            <span className="choices">
              <select
                aria-label={copy.startMonth}
                value={month}
                onChange={(event) => setMonth(Number(event.target.value))}
              >
                {Array.from({ length: monthsInYear }, (_, index) => index + 1).map((item) => (
                  <option key={item} value={item}>{monthName(item, lang)}</option>
                ))}
              </select>
              <select
                aria-label={copy.startYear}
                value={year}
                onChange={(event) => {
                  const nextYear = Number(event.target.value);
                  setYear(nextYear);
                  if (nextYear === thisYear) setMonth((current) => Math.min(current, thisMonth));
                }}
              >
                {startYears.map((item) => (
                  <option key={item} value={item}>{formatYear(item, lang)}</option>
                ))}
              </select>
            </span>
          </div>
          <div className="field">
            <Label htmlFor="grams">
              <Scale aria-hidden="true" strokeWidth={1.75} />
              {copy.grams}
            </Label>
            <div className="stepper">
              <button type="button" className="control" aria-label="-" onClick={() => setGramCount(grams - 0.5)}>
                <Minus aria-hidden="true" strokeWidth={1.75} />
              </button>
              <Input
                id="grams"
                type="number"
                min={0.1}
                max={1000}
                step={0.1}
                value={grams}
                onChange={(event) => setGramCount(Number(event.target.value) || 0.1)}
              />
              <button type="button" className="control" aria-label="+" onClick={() => setGramCount(grams + 0.5)}>
                <Plus aria-hidden="true" strokeWidth={1.75} />
              </button>
            </div>
          </div>
          <p className="note">{copy.note}</p>
          {series?.clamped ? <p className="note">{copy.capped}</p> : null}
          {result?.estimated ? <p className="note">{copy.estimated}</p> : null}
          {failed ? <p className="note text-bad">{t.unavailable}</p> : null}
        </div>

        <div className="stage">
          <h2>
            <Coins aria-hidden="true" strokeWidth={1.75} />
            {copy.worthToday}
          </h2>
          <p className="stage-figure">
            {result ? formatNumber(result.value, lang, 3) : "—"}
            {result ? <span className="unit"> {money}</span> : null}
          </p>
          {result ? (
            <p className="note">
              {fill(copy.story, {
                owner,
                grams: formatNumber(grams, lang, 1),
                start: formatMonth(year, month, lang),
                total: formatNumber(result.grams, lang, 1),
                value: formatMoney(result.value, lang),
              })}
            </p>
          ) : null}
          <div className="metrics">
            <div>
              <small>
                {result && result.profit < 0 ? <TrendingDown aria-hidden="true" strokeWidth={1.75} /> : <TrendingUp aria-hidden="true" strokeWidth={1.75} />}
                {result && result.profit < 0 ? copy.loss : copy.profit}
              </small>
              <b>{result ? formatSignedMoney(result.profit, lang) : "—"}</b>
            </div>
            <div>
              <small>
                <Percent aria-hidden="true" strokeWidth={1.75} />
                {copy.roi}
              </small>
              <b>{result ? formatPercent(result.roi, lang, 1, true) : "—"}</b>
            </div>
            <div>
              <small>
                <Coins aria-hidden="true" strokeWidth={1.75} />
                {copy.totalGold}
              </small>
              <b>{result ? `${formatNumber(result.grams, lang, 1)} ${copy.gramUnit}` : "—"}</b>
            </div>
            <div>
              <small>
                <Wallet aria-hidden="true" strokeWidth={1.75} />
                {copy.totalPaid}
              </small>
              <b>{result ? formatMoney(result.cost, lang) : "—"}</b>
            </div>
            <div>
              <small>
                <CalendarDays aria-hidden="true" strokeWidth={1.75} />
                {copy.months}
              </small>
              <b>{result ? formatNumber(result.months, lang, 0) : "—"}</b>
            </div>
          </div>
          {result ? (
            <>
              <GoldChart points={result.points} />
              <ul className="legend">
                <li><i className="swatch value" />{copy.seriesValue}</li>
                <li><i className="swatch cost" />{copy.seriesPaid}</li>
              </ul>
              <details className="year-summary">
                <summary>{copy.tableTitle}</summary>
                <div className="tablewrap">
                  <table className="summary">
                    <thead>
                      <tr>
                        <th scope="col">{copy.year}</th>
                        <th scope="col">{copy.yearGrams}</th>
                        <th scope="col">{copy.yearPaid}</th>
                        <th scope="col">{copy.yearValue}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.years.map((row) => (
                        <tr key={row.year}>
                          <th scope="row">{formatYear(row.year, lang)}</th>
                          <td>{formatNumber(row.grams, lang, 1)}</td>
                          <td>{formatMoney(row.paid, lang)}</td>
                          <td>{formatMoney(row.value, lang)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          ) : null}
        </div>
      </form>
      <ExperienceFoot />
    </div>
  );
}
