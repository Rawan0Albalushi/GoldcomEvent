import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useLanguage } from "../i18n/context";
import { formatAxis, formatMoney, formatMonth } from "../lib/format";
const VB_W = 800;
const VB_H = 320;
const PAD_TOP = 16;
const PAD_BOTTOM = 36;
export function GoldChart({ points }) {
    const { lang, dir, t } = useLanguage();
    const [active, setActive] = useState(null);
    if (points.length === 0)
        return null;
    const padStart = dir === "rtl" ? 12 : 92;
    const padEnd = dir === "rtl" ? 92 : 12;
    const max = Math.max(...points.map((point) => Math.max(point.value, point.cost)), 1) * 1.08;
    const span = Math.max(1, points.length - 1);
    const xAt = (index) => dir === "rtl"
        ? VB_W - padEnd - (index / span) * (VB_W - padStart - padEnd)
        : padStart + (index / span) * (VB_W - padStart - padEnd);
    const yAt = (value) => VB_H - PAD_BOTTOM - (value / max) * (VB_H - PAD_TOP - PAD_BOTTOM);
    const line = (key) => points
        .map((point, index) => `${index === 0 ? "M" : "L"}${xAt(index).toFixed(1)} ${yAt(point[key]).toFixed(1)}`)
        .join(" ");
    const last = points.length - 1;
    const area = `${line("value")} L${xAt(last).toFixed(1)} ${yAt(0).toFixed(1)} L${xAt(0).toFixed(1)} ${yAt(0).toFixed(1)} Z`;
    const several = points.length > 1;
    const ticks = [0, 1, 2, 3, 4].map((step) => (max * step) / 4);
    const labelX = dir === "rtl" ? VB_W - padEnd + 8 : padStart - 8;
    const hover = active != null ? points[active] : null;
    const hoverPct = active != null ? (xAt(active) / VB_W) * 100 : 0;
    const tipShift = hoverPct < 18 ? "0%" : hoverPct > 82 ? "-100%" : "-50%";
    function locate(clientX, bounds) {
        const x = ((clientX - bounds.left) / bounds.width) * VB_W;
        let nearest = 0;
        let distance = Infinity;
        for (let index = 0; index < points.length; index += 1) {
            const delta = Math.abs(xAt(index) - x);
            if (delta < distance) {
                distance = delta;
                nearest = index;
            }
        }
        setActive(nearest);
    }
    return (_jsxs("div", { className: "chart", children: [_jsxs("svg", { viewBox: `0 0 ${VB_W} ${VB_H}`, role: "img", "aria-label": t.invest.chartSummary, direction: "ltr", onPointerMove: (event) => locate(event.clientX, event.currentTarget.getBoundingClientRect()), onPointerLeave: () => setActive(null), children: [ticks.map((tick, step) => (_jsxs("g", { children: [_jsx("line", { x1: padStart, x2: VB_W - padEnd, y1: yAt(tick), y2: yAt(tick), className: "grid-line" }), step > 0 ? (_jsx("text", { x: labelX, y: yAt(tick) + 4, textAnchor: dir === "rtl" ? "start" : "end", className: "axis-label", children: formatAxis(tick, lang) })) : null] }, step))), several ? _jsx("path", { d: area, className: "area" }) : null, several ? _jsx("path", { d: line("cost"), className: "series cost" }) : null, several ? _jsx("path", { d: line("value"), className: "series value" }) : null, active != null ? (_jsx("line", { x1: xAt(active), x2: xAt(active), y1: PAD_TOP, y2: VB_H - PAD_BOTTOM, className: "hover-line" })) : null, (several ? [0, last] : [0]).map((index) => {
                        const atStart = index === 0;
                        const anchor = atStart
                            ? dir === "rtl"
                                ? "end"
                                : "start"
                            : dir === "rtl"
                                ? "start"
                                : "end";
                        return (_jsx("text", { x: xAt(index), y: VB_H - 12, textAnchor: anchor, className: "axis-label", children: formatMonth(points[index].year, points[index].month, lang) }, index));
                    }), _jsx("circle", { cx: xAt(0), cy: yAt(points[0].value), r: "3.5", className: "dot value" }), _jsx("rect", { x: xAt(0) - 3.5, y: yAt(points[0].cost) - 3.5, width: "7", height: "7", className: "mark cost" }), _jsx("circle", { cx: xAt(last), cy: yAt(points[last].value), r: "3.5", className: "dot value" }), _jsx("rect", { x: xAt(last) - 3.5, y: yAt(points[last].cost) - 3.5, width: "7", height: "7", className: "mark cost" }), hover && active != null ? (_jsxs(_Fragment, { children: [_jsx("circle", { cx: xAt(active), cy: yAt(hover.value), r: "4.5", className: "dot value" }), _jsx("rect", { x: xAt(active) - 4, y: yAt(hover.cost) - 4, width: "8", height: "8", className: "mark cost" })] })) : null] }), hover ? (_jsxs("div", { className: "tip", style: { left: `${hoverPct}%`, transform: `translateX(${tipShift})` }, children: [_jsx("strong", { children: formatMonth(hover.year, hover.month, lang) }), _jsxs("span", { children: [t.invest.tooltipValue, ": ", formatMoney(hover.value, lang)] }), _jsxs("span", { children: [t.invest.tooltipPaid, ": ", formatMoney(hover.cost, lang)] })] })) : null] }));
}
