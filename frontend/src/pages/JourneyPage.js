import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { Banknote, CalendarDays, Coins, Gift, Layers, Minus, Pause, PiggyBank, Play, Plus, Scale, Sparkles, Users } from "lucide-react";
import { ExperienceFoot } from "../components/ExperienceFoot";
import { useKiosk } from "../kiosk/context";
import { useLanguage } from "../i18n/context";
import { fill } from "../i18n/messages";
import { api, track } from "../lib/api";
import { formatMoney, formatNumber } from "../lib/format";
import { planJourney } from "../lib/journey";
const goals = [
    { id: "savings", icon: PiggyBank },
    { id: "gift", icon: Gift },
    { id: "wedding", icon: Sparkles },
    { id: "children", icon: Users },
];
export function JourneyPage() {
    const { boot } = useKiosk();
    const { lang, t } = useLanguage();
    const copy = t.journey;
    const [goal, setGoal] = useState("savings");
    const [mode, setMode] = useState("money");
    const [monthly, setMonthly] = useState(20);
    const [months, setMonths] = useState(24);
    const [shown, setShown] = useState(24);
    const [playing, setPlaying] = useState(false);
    const [ask, setAsk] = useState(boot?.prices?.ask ?? 0);
    useEffect(() => {
        track("journey");
    }, []);
    useEffect(() => {
        if (boot?.prices?.ask)
            setAsk(boot.prices.ask);
        void api("/api/prices")
            .then((price) => setAsk(price.ask))
            .catch(() => undefined);
    }, [boot?.prices?.ask]);
    useEffect(() => {
        setShown((current) => Math.min(current, months));
    }, [months]);
    useEffect(() => {
        if (!playing)
            return;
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
    const shownPlan = useMemo(() => planJourney({ mode, monthly, months: shown, ask }), [mode, monthly, shown, ask]);
    const barCount = ask > 0 ? Math.min(24, Math.ceil(shownPlan.totalGrams / 2)) : 0;
    function bump(setter, value, delta, min, max) {
        setter(Math.min(max, Math.max(min, Math.round((value + delta) * 10) / 10)));
    }
    function setDuration(next) {
        const value = Math.min(360, Math.max(1, next));
        setMonths(value);
        setShown(value);
        setPlaying(false);
    }
    return (_jsxs("div", { className: "experience", children: [_jsxs("div", { className: "intro", children: [_jsx("h1", { children: copy.title }), _jsx("p", { children: copy.lead })] }), _jsxs("div", { className: "layout", children: [_jsxs("div", { className: "panel", children: [_jsxs("div", { className: "field", children: [_jsx("p", { className: "control-label", id: "journey-goal", children: copy.goal }), _jsx("div", { className: "choices", role: "group", "aria-labelledby": "journey-goal", children: goals.map((item) => (_jsxs("button", { type: "button", className: goal === item.id ? "choice choice-on" : "choice", "aria-pressed": goal === item.id, onClick: () => setGoal(item.id), children: [_jsx(item.icon, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.goals[item.id]] }, item.id))) })] }), _jsxs("div", { className: "field", children: [_jsx("p", { className: "control-label", id: "journey-measure", children: copy.measure }), _jsxs("div", { className: "choices", role: "group", "aria-labelledby": "journey-measure", children: [_jsxs("button", { type: "button", className: mode === "money" ? "choice choice-on" : "choice", "aria-pressed": mode === "money", onClick: () => setMode("money"), children: [_jsx(Banknote, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.money] }), _jsxs("button", { type: "button", className: mode === "grams" ? "choice choice-on" : "choice", "aria-pressed": mode === "grams", onClick: () => setMode("grams"), children: [_jsx(Scale, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.grams] })] })] }), _jsx(Stepper, { label: mode === "money" ? copy.monthlyMoney : copy.monthlyGrams, value: formatNumber(monthly, lang, mode === "money" ? 0 : 1), onDecrease: () => bump(setMonthly, monthly, mode === "money" ? -5 : -0.5, mode === "money" ? 5 : 0.5, mode === "money" ? 500 : 50), onIncrease: () => bump(setMonthly, monthly, mode === "money" ? 5 : 0.5, mode === "money" ? 5 : 0.5, mode === "money" ? 500 : 50) }), _jsx(Stepper, { label: copy.duration, value: `${formatNumber(months, lang, 0)} ${copy.monthUnit}`, onDecrease: () => setDuration(months - 1), onIncrease: () => setDuration(months + 1) }), _jsxs("button", { type: "button", className: "primary", onClick: () => {
                                    if (!playing)
                                        setShown(1);
                                    setPlaying((value) => !value);
                                }, children: [playing ? _jsx(Pause, { "aria-hidden": "true", strokeWidth: 1.75 }) : _jsx(Play, { "aria-hidden": "true", strokeWidth: 1.75 }), playing ? copy.pause : copy.play] })] }), _jsxs("section", { className: "stage", children: [_jsxs("h2", { children: [_jsx(Layers, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.bars] }), _jsxs("div", { className: "metrics", children: [_jsxs("div", { children: [_jsxs("small", { children: [_jsx(Banknote, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.totalMoney] }), _jsx("b", { children: ask > 0 ? formatMoney(shownPlan.totalMoney, lang) : "—" })] }), _jsxs("div", { children: [_jsxs("small", { children: [_jsx(Coins, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.totalGold] }), _jsx("b", { children: ask > 0 ? `${formatNumber(shownPlan.totalGrams, lang, 2)} ${copy.gramUnit}` : "—" })] }), _jsxs("div", { children: [_jsxs("small", { children: [_jsx(CalendarDays, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.perMonth] }), _jsx("b", { children: ask > 0 ? `${formatNumber(shownPlan.gramsPerMonth, lang, 2)} ${copy.gramUnit}` : "—" })] })] }), _jsx("div", { className: "stack", "aria-hidden": "true", children: Array.from({ length: barCount }, (_, index) => (_jsx("div", { className: "bullion", style: { animationDelay: `${(index % 6) * 25}ms` }, children: "999.9" }, index))) }), _jsx("input", { className: "journey-range", type: "range", min: 1, max: months, value: shown, "aria-label": copy.bars, onChange: (event) => {
                                    setPlaying(false);
                                    setShown(Number(event.target.value));
                                } }), _jsx("div", { className: "progress-label", children: fill(copy.after, { months: formatNumber(shown, lang, 0) }) }), _jsx("p", { className: "note", children: ask > 0
                                    ? `${formatNumber(ask, lang, 3)} ${lang === "ar" ? "ر.ع." : "OMR"}/${copy.gramUnit}. ${t.disclaimer}`
                                    : t.disclaimer })] })] }), _jsx(ExperienceFoot, {})] }));
}
function Stepper({ label, value, onDecrease, onIncrease, }) {
    return (_jsxs("div", { className: "field", children: [_jsx("p", { className: "control-label", children: label }), _jsxs("div", { className: "stepper", children: [_jsx("button", { type: "button", className: "control", onClick: onDecrease, "aria-label": "-", children: _jsx(Minus, { "aria-hidden": "true", strokeWidth: 1.75 }) }), _jsx("strong", { children: value }), _jsx("button", { type: "button", className: "control", onClick: onIncrease, "aria-label": "+", children: _jsx(Plus, { "aria-hidden": "true", strokeWidth: 1.75 }) })] })] }));
}
