import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { ExperienceFoot } from "../components/ExperienceFoot";
import { PriceBoard } from "../components/PriceBoard";
import { useKiosk } from "../kiosk/context";
import { useLanguage } from "../i18n/context";
import { track } from "../lib/api";
export function HomePage() {
    const { boot } = useKiosk();
    const { lang, dir, t } = useLanguage();
    const [prices, setPrices] = useState(boot?.prices ?? null);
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
        { to: "/maze", title: copy.maze, lead: copy.mazeLead, image: "/brand/identity/متاهه.png" },
        { to: "/journey", title: copy.journey, lead: copy.journeyLead, image: "/brand/identity/sabika.png" },
        { to: "/invest", title: copy.invest, lead: copy.investLead, image: "/brand/identity/محاكاة.png" },
    ];
    return (_jsxs("div", { className: "experience", children: [_jsxs("div", { className: "intro intro-home", children: [_jsx("img", { className: "intro-bar", src: "/brand/identity/sabika.png", alt: copy.bar }), _jsxs("div", { className: "intro-copy", children: [_jsx("h1", { children: copy.headline }), _jsx("p", { children: about })] }), _jsx("img", { className: "intro-bar intro-bar-mirror", src: "/brand/identity/sabika.png", alt: "", "aria-hidden": "true" })] }), boot && showPrices ? (_jsx(PriceBoard, { prices: prices, onPrices: setPrices, unavailable: t.unavailable })) : null, _jsxs(Link, { className: "knowledge", to: "/sharia", children: [_jsx("span", { className: "knowledge-mark", "aria-hidden": "true", children: _jsx(BookOpen, { strokeWidth: 1.75 }) }), _jsxs("span", { className: "knowledge-copy", children: [_jsx("strong", { children: copy.knowledge }), _jsx("span", { children: copy.knowledgeLead })] }), _jsx("span", { className: "arrow", "aria-hidden": "true", children: dir === "rtl" ? _jsx(ArrowLeft, { strokeWidth: 1.75 }) : _jsx(ArrowRight, { strokeWidth: 1.75 }) })] }), _jsxs("div", { className: "choices-block", children: [_jsx("div", { className: "sectionhead", children: _jsx("h2", { children: copy.choose }) }), _jsx("nav", { className: "experiences", "aria-label": copy.experiences, children: experiences.map((item) => (_jsxs(Link, { className: "tile", to: item.to, children: [_jsx("div", { className: "tile-stage", children: _jsx("img", { className: "tile-art", src: item.image, alt: "" }) }), _jsxs("div", { className: "tile-copy", children: [_jsx("h3", { children: item.title }), _jsx("p", { children: item.lead }), _jsx("span", { className: "arrow", "aria-hidden": "true", children: dir === "rtl" ? _jsx(ArrowLeft, { strokeWidth: 1.75 }) : _jsx(ArrowRight, { strokeWidth: 1.75 }) })] })] }, item.to))) })] }), _jsx(ExperienceFoot, {})] }));
}
