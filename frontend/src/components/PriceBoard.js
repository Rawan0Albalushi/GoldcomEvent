import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/context";
import { fill } from "../i18n/messages";
import { api } from "../lib/api";
import { formatNumber } from "../lib/format";
const CYCLE_MS = 10_000;
/** The visitor buys at the dealer ask and sells at the dealer bid. */
function buyOf(purity) {
    return purity.ask;
}
function sellOf(purity) {
    return purity.bid;
}
function sortPurities(purities) {
    return [...purities].sort((a, b) => a.fineness - b.fineness);
}
function purityTitle(label, lang, karat) {
    const digits = label.match(/\d+(?:\.\d+)?/)?.[0];
    if (lang === "ar" && digits)
        return `${karat} ${digits}`;
    return label;
}
function unitWord(count, lang, copy) {
    if (lang === "en")
        return count === 1 ? copy.unitSecond : copy.unitSeconds;
    if (count === 2)
        return copy.unitTwoSeconds;
    if (count >= 3 && count <= 10)
        return copy.unitSeconds;
    return copy.unitSecond;
}
export function PriceBoard({ prices, onPrices, unavailable }) {
    const { lang, dir, t } = useLanguage();
    const copy = t.homePage;
    const [selected, setSelected] = useState(null);
    const [secondsLeft, setSecondsLeft] = useState(10);
    const [fresh, setFresh] = useState(false);
    const [status, setStatus] = useState("");
    const barRef = useRef(null);
    const dotRef = useRef(null);
    const buttonRefs = useRef([]);
    const dirRef = useRef(dir);
    const onPricesRef = useRef(onPrices);
    const announced = useRef(null);
    dirRef.current = dir;
    onPricesRef.current = onPrices;
    useEffect(() => {
        const media = window.matchMedia("(prefers-reduced-motion: reduce)");
        let start = performance.now();
        let frame = 0;
        let timer = 0;
        let flash = 0;
        let cancelled = false;
        let lastSecond = 10;
        const paint = (ratio) => {
            const bar = barRef.current;
            const dot = dotRef.current;
            if (bar) {
                bar.style.transformOrigin = dirRef.current === "rtl" ? "right center" : "left center";
                bar.style.transform = `scaleX(${ratio})`;
            }
            if (dot)
                dot.style.insetInlineStart = `${ratio * 100}%`;
        };
        const refresh = () => {
            window.clearTimeout(flash);
            setFresh(true);
            flash = window.setTimeout(() => {
                if (!cancelled)
                    setFresh(false);
            }, 520);
            void api("/api/prices")
                .then((next) => {
                if (!cancelled)
                    onPricesRef.current(next);
            })
                .catch(() => undefined);
        };
        const publish = (left) => {
            if (left === lastSecond)
                return;
            lastSecond = left;
            setSecondsLeft(left);
        };
        if (media.matches) {
            paint(0);
            timer = window.setInterval(() => {
                setSecondsLeft((current) => {
                    if (current <= 1) {
                        paint(0);
                        refresh();
                        lastSecond = 10;
                        return 10;
                    }
                    paint((10 - (current - 1)) / 10);
                    lastSecond = current - 1;
                    return current - 1;
                });
            }, 1000);
            return () => {
                cancelled = true;
                window.clearInterval(timer);
                window.clearTimeout(flash);
            };
        }
        const loop = (now) => {
            if (cancelled)
                return;
            const elapsed = now - start;
            if (elapsed >= CYCLE_MS) {
                start = now;
                paint(0);
                publish(10);
                refresh();
            }
            else {
                paint(elapsed / CYCLE_MS);
                publish(Math.max(1, Math.ceil((CYCLE_MS - elapsed) / 1000)));
            }
            frame = window.requestAnimationFrame(loop);
        };
        paint(0);
        frame = window.requestAnimationFrame(loop);
        return () => {
            cancelled = true;
            window.cancelAnimationFrame(frame);
            window.clearTimeout(flash);
        };
    }, []);
    const purities = prices ? sortPurities(prices.purities) : [];
    const active = purities.find((purity) => purity.label === selected) ??
        purities.find((purity) => purity.label === "24K") ??
        purities[purities.length - 1];
    const currency = lang === "ar" ? "ر.ع." : "OMR";
    const unitLabel = lang === "ar" ? `${currency} / ${copy.perGram}` : `${currency} ${copy.perGram}`;
    const countLabel = formatNumber(secondsLeft, lang, 0);
    const refreshText = fill(copy.refresh, {
        count: countLabel,
        unit: unitWord(secondsLeft, lang, copy),
    });
    const quoteText = active
        ? `${purityTitle(active.label, lang, copy.karat)}، ${copy.buy} ${formatNumber(buyOf(active), lang, 3)} ${currency} ${copy.perGram}، ${copy.sell} ${formatNumber(sellOf(active), lang, 3)} ${currency} ${copy.perGram}`
        : "";
    useEffect(() => {
        if (!quoteText || announced.current === quoteText)
            return;
        const first = announced.current === null;
        announced.current = quoteText;
        if (!first)
            setStatus(quoteText);
    }, [quoteText]);
    if (!active) {
        return (_jsx("section", { className: "market", "aria-label": copy.prices, children: _jsx("p", { className: "note", children: unavailable }) }));
    }
    const title = purityTitle(active.label, lang, copy.karat);
    const activeIndex = purities.findIndex((purity) => purity.label === active.label);
    const move = (index, delta) => {
        const next = (index + delta + purities.length) % purities.length;
        setSelected(purities[next].label);
        buttonRefs.current[next]?.focus();
    };
    return (_jsxs("section", { className: "market", "aria-label": copy.prices, children: [_jsx("p", { className: "sr-only", role: "status", "aria-atomic": "true", children: status }), _jsxs("div", { className: `quote-figures${fresh ? " is-fresh" : ""}`, children: [_jsxs("div", { className: "quote-id", children: [_jsx("span", { className: "quote-karat", children: title }), _jsx("span", { className: "quote-side", children: copy.buy })] }), _jsxs("p", { className: "quote-line", children: [_jsx("span", { className: "price", children: formatNumber(buyOf(active), lang, 3) }), _jsx("span", { className: "unit", children: unitLabel })] }), _jsxs("div", { className: "sell-line", children: [_jsx("span", { className: "sell-name", children: copy.sell }), _jsx("span", { className: "sell-figure", children: formatNumber(sellOf(active), lang, 3) }), _jsx("span", { className: "unit", children: unitLabel })] })] }), _jsxs("div", { className: "meter", children: [_jsx("p", { className: "meter-label", id: "price-refresh", children: refreshText }), _jsxs("div", { className: "meter-track", role: "progressbar", "aria-labelledby": "price-refresh", "aria-valuemin": 0, "aria-valuemax": 10, "aria-valuenow": 10 - secondsLeft, children: [_jsx("div", { className: "meter-fill", ref: barRef }), _jsx("div", { className: "meter-dot", ref: dotRef })] })] }), _jsx("div", { className: "rates", role: "radiogroup", "aria-label": copy.prices, children: purities.map((purity, index) => {
                    const checked = purity.label === active.label;
                    const name = purityTitle(purity.label, lang, copy.karat);
                    return (_jsxs("button", { ref: (node) => {
                            buttonRefs.current[index] = node;
                        }, className: "rate", type: "button", role: "radio", "aria-checked": checked, tabIndex: checked || (activeIndex < 0 && index === 0) ? 0 : -1, "data-karat": purity.label, onClick: () => setSelected(purity.label), onKeyDown: (event) => {
                            if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                                event.preventDefault();
                                move(index, 1);
                            }
                            else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                                event.preventDefault();
                                move(index, -1);
                            }
                        }, children: [_jsx("span", { className: "rate-karat", children: name }), _jsxs("span", { className: "rate-row", children: [_jsx("span", { className: "rate-tag", children: copy.buy }), _jsx("b", { className: "rate-buy", children: formatNumber(buyOf(purity), lang, 3) })] }), _jsxs("span", { className: "rate-row", children: [_jsx("span", { className: "rate-tag", children: copy.sell }), _jsx("b", { className: "rate-sell", children: formatNumber(sellOf(purity), lang, 3) })] })] }, purity.label));
                }) })] }));
}
