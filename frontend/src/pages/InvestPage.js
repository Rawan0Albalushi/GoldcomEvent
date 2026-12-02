import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { CalendarDays, Coins, Minus, Percent, Plus, Scale, TrendingDown, TrendingUp, UserRound, Users, Wallet } from "lucide-react";
import { ExperienceFoot } from "../components/ExperienceFoot";
import { GoldChart } from "../components/GoldChart";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "../i18n/context";
import { fill } from "../i18n/messages";
import { api, track } from "../lib/api";
import { formatMoney, formatMonth, formatNumber, formatPercent, formatSignedMoney, formatYear } from "../lib/format";
import { simulateSeries } from "../lib/gold";
const openedOn = new Date();
const thisYear = openedOn.getFullYear();
const thisMonth = openedOn.getMonth() + 1;
const startYears = Array.from({ length: 16 }, (_, index) => thisYear - index);
function monthName(month, lang) {
    return new Intl.DateTimeFormat(lang === "ar" ? "ar-SA" : "en-US", {
        numberingSystem: "latn",
        month: "long",
    }).format(new Date(2020, month - 1, 1));
}
export function InvestPage() {
    const { lang, t } = useLanguage();
    const copy = t.invest;
    const [who, setWho] = useState("me");
    const [child, setChild] = useState("");
    const [year, setYear] = useState(thisYear - 2);
    const [month, setMonth] = useState(1);
    const [grams, setGrams] = useState(1);
    const [series, setSeries] = useState(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        track("invest");
    }, []);
    useEffect(() => {
        let cancelled = false;
        const timer = window.setTimeout(() => {
            const from = `${year}-${String(month).padStart(2, "0")}`;
            api(`/api/prices/monthly?from=${from}`)
                .then((payload) => {
                if (!cancelled) {
                    setSeries(payload);
                    setFailed(false);
                }
            })
                .catch(() => {
                if (!cancelled)
                    setFailed(true);
            });
        }, 250);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [year, month]);
    const result = series?.now && grams > 0
        ? simulateSeries({
            startYear: year,
            startMonth: month,
            gramsPerMonth: grams,
            nowAsk: series.now.ask,
            quotes: series.months,
            now: openedOn,
        })
        : null;
    const owner = who === "child"
        ? child.trim()
            ? fill(copy.ownerNamed, { name: child.trim() })
            : copy.ownerChild
        : copy.ownerMe;
    const monthsInYear = year === thisYear ? thisMonth : 12;
    const money = lang === "ar" ? "ر.ع." : "OMR";
    function setGramCount(next) {
        setGrams(Math.min(1000, Math.max(0.1, Math.round(next * 10) / 10)));
    }
    return (_jsxs("div", { className: "experience", children: [_jsxs("div", { className: "intro", children: [_jsx("h1", { children: copy.title }), _jsx("p", { children: copy.lead })] }), _jsxs("form", { className: "layout", onSubmit: (event) => event.preventDefault(), children: [_jsxs("div", { className: "panel", children: [_jsxs("div", { className: "field", children: [_jsx("p", { className: "control-label", id: "invest-who", children: copy.who }), _jsxs("div", { className: "choices", role: "group", "aria-labelledby": "invest-who", children: [_jsxs("button", { type: "button", className: who === "me" ? "choice choice-on" : "choice", "aria-pressed": who === "me", onClick: () => setWho("me"), children: [_jsx(UserRound, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.me] }), _jsxs("button", { type: "button", className: who === "child" ? "choice choice-on" : "choice", "aria-pressed": who === "child", onClick: () => setWho("child"), children: [_jsx(Users, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.child] })] })] }), who === "child" ? (_jsxs("div", { className: "field", children: [_jsxs(Label, { htmlFor: "child-name", children: [_jsx(UserRound, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.childName] }), _jsx(Input, { id: "child-name", value: child, maxLength: 40, placeholder: copy.childPlaceholder, onChange: (event) => setChild(event.target.value) })] })) : null, _jsxs("div", { className: "field", children: [_jsxs(Label, { children: [_jsx(CalendarDays, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.start] }), _jsxs("span", { className: "choices", children: [_jsx("select", { "aria-label": copy.startMonth, value: month, onChange: (event) => setMonth(Number(event.target.value)), children: Array.from({ length: monthsInYear }, (_, index) => index + 1).map((item) => (_jsx("option", { value: item, children: monthName(item, lang) }, item))) }), _jsx("select", { "aria-label": copy.startYear, value: year, onChange: (event) => {
                                                    const nextYear = Number(event.target.value);
                                                    setYear(nextYear);
                                                    if (nextYear === thisYear)
                                                        setMonth((current) => Math.min(current, thisMonth));
                                                }, children: startYears.map((item) => (_jsx("option", { value: item, children: formatYear(item, lang) }, item))) })] })] }), _jsxs("div", { className: "field", children: [_jsxs(Label, { htmlFor: "grams", children: [_jsx(Scale, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.grams] }), _jsxs("div", { className: "stepper", children: [_jsx("button", { type: "button", className: "control", "aria-label": "-", onClick: () => setGramCount(grams - 0.5), children: _jsx(Minus, { "aria-hidden": "true", strokeWidth: 1.75 }) }), _jsx(Input, { id: "grams", type: "number", min: 0.1, max: 1000, step: 0.1, value: grams, onChange: (event) => setGramCount(Number(event.target.value) || 0.1) }), _jsx("button", { type: "button", className: "control", "aria-label": "+", onClick: () => setGramCount(grams + 0.5), children: _jsx(Plus, { "aria-hidden": "true", strokeWidth: 1.75 }) })] })] }), _jsx("p", { className: "note", children: copy.note }), series?.clamped ? _jsx("p", { className: "note", children: copy.capped }) : null, result?.estimated ? _jsx("p", { className: "note", children: copy.estimated }) : null, failed ? _jsx("p", { className: "note text-bad", children: t.unavailable }) : null] }), _jsxs("div", { className: "stage", children: [_jsxs("h2", { children: [_jsx(Coins, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.worthToday] }), _jsxs("p", { className: "stage-figure", children: [result ? formatNumber(result.value, lang, 3) : "—", result ? _jsxs("span", { className: "unit", children: [" ", money] }) : null] }), result ? (_jsx("p", { className: "note", children: fill(copy.story, {
                                    owner,
                                    grams: formatNumber(grams, lang, 1),
                                    start: formatMonth(year, month, lang),
                                    total: formatNumber(result.grams, lang, 1),
                                    value: formatMoney(result.value, lang),
                                }) })) : null, _jsxs("div", { className: "metrics", children: [_jsxs("div", { children: [_jsxs("small", { children: [result && result.profit < 0 ? _jsx(TrendingDown, { "aria-hidden": "true", strokeWidth: 1.75 }) : _jsx(TrendingUp, { "aria-hidden": "true", strokeWidth: 1.75 }), result && result.profit < 0 ? copy.loss : copy.profit] }), _jsx("b", { children: result ? formatSignedMoney(result.profit, lang) : "—" })] }), _jsxs("div", { children: [_jsxs("small", { children: [_jsx(Percent, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.roi] }), _jsx("b", { children: result ? formatPercent(result.roi, lang, 1, true) : "—" })] }), _jsxs("div", { children: [_jsxs("small", { children: [_jsx(Coins, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.totalGold] }), _jsx("b", { children: result ? `${formatNumber(result.grams, lang, 1)} ${copy.gramUnit}` : "—" })] }), _jsxs("div", { children: [_jsxs("small", { children: [_jsx(Wallet, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.totalPaid] }), _jsx("b", { children: result ? formatMoney(result.cost, lang) : "—" })] }), _jsxs("div", { children: [_jsxs("small", { children: [_jsx(CalendarDays, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.months] }), _jsx("b", { children: result ? formatNumber(result.months, lang, 0) : "—" })] })] }), result ? (_jsxs(_Fragment, { children: [_jsx(GoldChart, { points: result.points }), _jsxs("ul", { className: "legend", children: [_jsxs("li", { children: [_jsx("i", { className: "swatch value" }), copy.seriesValue] }), _jsxs("li", { children: [_jsx("i", { className: "swatch cost" }), copy.seriesPaid] })] }), _jsxs("details", { className: "year-summary", children: [_jsx("summary", { children: copy.tableTitle }), _jsx("div", { className: "tablewrap", children: _jsxs("table", { className: "summary", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { scope: "col", children: copy.year }), _jsx("th", { scope: "col", children: copy.yearGrams }), _jsx("th", { scope: "col", children: copy.yearPaid }), _jsx("th", { scope: "col", children: copy.yearValue })] }) }), _jsx("tbody", { children: result.years.map((row) => (_jsxs("tr", { children: [_jsx("th", { scope: "row", children: formatYear(row.year, lang) }), _jsx("td", { children: formatNumber(row.grams, lang, 1) }), _jsx("td", { children: formatMoney(row.paid, lang) }), _jsx("td", { children: formatMoney(row.value, lang) })] }, row.year))) })] }) })] })] })) : null] })] }), _jsx(ExperienceFoot, {})] }));
}
