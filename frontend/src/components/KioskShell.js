import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { House, Languages, Maximize2, Minimize2, RefreshCw, Timer } from "lucide-react";
import { FallingBars } from "./FallingBars";
import { brandLogo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useKiosk } from "../kiosk/context";
import { useLanguage } from "../i18n/context";
import { api } from "../lib/api";
import { MAZE_LEAVE_EVENT, readRun, writeRun } from "../lib/maze";
export function KioskShell() {
    const { boot, error, reload } = useKiosk();
    const { lang, setLang, t } = useLanguage();
    const location = useLocation();
    const navigate = useNavigate();
    const [full, setFull] = useState(Boolean(document.fullscreenElement));
    const [idleLeft, setIdleLeft] = useState(null);
    const [stamp, setStamp] = useState(0);
    const appliedLanguage = useRef(false);
    const home = location.pathname === "/";
    const pageTitle = location.pathname.startsWith("/maze") ? t.maze.title
        : location.pathname.startsWith("/journey") ? t.journey.title
            : location.pathname.startsWith("/invest") ? t.invest.title
                : location.pathname.startsWith("/sharia") ? t.sharia.title
                    : t.brand;
    const idleSeconds = boot?.settings.idleSeconds ?? 90;
    const languages = boot?.settings.languages ?? ["ar", "en"];
    useEffect(() => {
        const layout = boot?.settings.layout ?? "auto";
        document.documentElement.classList.toggle("layout-wide", layout === "wide");
        document.documentElement.classList.toggle("layout-tall", layout === "tall");
    }, [boot?.settings.layout]);
    useEffect(() => {
        if (!boot || appliedLanguage.current)
            return;
        appliedLanguage.current = true;
        try {
            const stored = localStorage.getItem("goldcom-lang");
            if (!stored)
                setLang(boot.settings.defaultLang);
            else if (!boot.settings.languages.includes(stored === "en" ? "en" : "ar"))
                setLang(boot.settings.defaultLang);
        }
        catch {
            setLang(boot.settings.defaultLang);
        }
    }, [boot, setLang]);
    useEffect(() => {
        document.title = home ? t.brand : `${pageTitle} — ${t.brand}`;
    }, [home, pageTitle, t]);
    useEffect(() => {
        const onChange = () => setFull(Boolean(document.fullscreenElement));
        document.addEventListener("fullscreenchange", onChange);
        return () => document.removeEventListener("fullscreenchange", onChange);
    }, []);
    useEffect(() => {
        if (home)
            return;
        let idleAt = Date.now() + idleSeconds * 1000;
        const bump = () => {
            idleAt = Date.now() + idleSeconds * 1000;
            setIdleLeft(null);
        };
        const tick = window.setInterval(() => {
            const left = Math.ceil((idleAt - Date.now()) / 1000);
            setIdleLeft(left <= 15 ? Math.max(left, 0) : null);
            if (left <= 0) {
                const run = readRun();
                writeRun(null);
                if (run) {
                    void api(`/api/maze/${run.id}/finish`, {
                        method: "POST",
                        body: JSON.stringify({ steps: run.steps, won: false }),
                    }).catch(() => undefined);
                }
                navigate("/", { replace: true });
            }
        }, 500);
        const events = ["pointerdown", "keydown"];
        events.forEach((event) => window.addEventListener(event, bump));
        return () => {
            window.clearInterval(tick);
            events.forEach((event) => window.removeEventListener(event, bump));
        };
    }, [home, idleSeconds, location.pathname, navigate]);
    function holdActiveRun(event) {
        if (!location.pathname.startsWith("/maze") || !readRun())
            return;
        event.preventDefault();
        window.dispatchEvent(new Event(MAZE_LEAVE_EVENT));
    }
    async function toggleFull() {
        try {
            if (document.fullscreenElement)
                await document.exitFullscreen();
            else
                await document.documentElement.requestFullscreen();
        }
        catch {
            /* the browser may refuse without a gesture */
        }
    }
    return (_jsxs("div", { className: "kiosk", children: [_jsx(FallingBars, {}), _jsx("a", { className: "skip-link", href: "#content", children: t.skip }), _jsxs("header", { className: "beam", children: [_jsx(Link, { className: "beam-logo shrink-0", to: "/", "aria-label": t.brand, onClick: (event) => {
                            if (location.pathname.startsWith("/maze") && readRun()) {
                                holdActiveRun(event);
                                return;
                            }
                            setStamp((value) => value + 1);
                        }, children: _jsx("img", { src: brandLogo(boot?.content.logoUrl, "dark"), alt: "" }) }), _jsxs("div", { className: "beam-tools", children: [home ? null : (_jsx(Link, { className: "stamp stamp-icon", to: "/", "aria-label": t.home, onClick: holdActiveRun, children: _jsx(House, { "aria-hidden": "true", strokeWidth: 1.75 }) })), languages.length > 1 ? (_jsx("button", { type: "button", className: "stamp stamp-icon", "aria-label": lang === "ar" ? "English" : "العربية", onClick: () => {
                                    const next = languages.find((code) => code !== lang) ?? languages[0];
                                    setLang(next === "en" ? "en" : "ar");
                                }, children: _jsx(Languages, { "aria-hidden": "true", strokeWidth: 1.75 }) })) : null, _jsx("button", { type: "button", className: "stamp stamp-icon", "aria-label": full ? t.exitFullscreen : t.fullscreen, onClick: () => void toggleFull(), children: full ? _jsx(Minimize2, { "aria-hidden": "true", strokeWidth: 1.75 }) : _jsx(Maximize2, { "aria-hidden": "true", strokeWidth: 1.75 }) })] })] }), _jsx("main", { id: "content", className: "flex min-h-0 flex-1 flex-col", children: error && !boot ? (_jsxs("div", { className: "mx-auto flex w-full max-w-xl flex-col items-start gap-4 px-5 py-16", children: [_jsx("p", { className: "font-display text-3xl", children: t.unavailable }), _jsxs(Button, { className: "kiosk-retry", type: "button", size: "lg", onClick: reload, children: [_jsx(RefreshCw, { "aria-hidden": "true", strokeWidth: 1.75 }), t.retry] })] })) : (_jsx(Outlet, {}, `${location.pathname}-${stamp}`)) }), idleLeft != null && !home ? (_jsxs("div", { className: "idle-bar", role: "status", children: [_jsxs("p", { className: "with-icon m-0", children: [_jsx(Timer, { "aria-hidden": "true", strokeWidth: 1.75 }), t.idle] }), _jsx("button", { type: "button", className: "stamp stamp-fill", onClick: () => setIdleLeft(null), children: t.stay })] })) : null] }));
}
