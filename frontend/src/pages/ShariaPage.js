import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { Coins, Fingerprint, HandCoins, Scale, Warehouse } from "lucide-react";
import { useLanguage } from "../i18n/context";
const topics = [
    { id: "possession", icon: HandCoins },
    { id: "allocation", icon: Fingerprint },
    { id: "zakat", icon: Coins },
    { id: "storage", icon: Warehouse },
    { id: "sale", icon: Scale },
];
export function ShariaPage() {
    const { dir, t } = useLanguage();
    const copy = t.sharia;
    const baseId = useId();
    const [topic, setTopic] = useState("possession");
    const selected = topics.find((item) => item.id === topic) ?? topics[0];
    const answers = copy.entries[selected.id];
    function onTopicKey(event, index) {
        const nextKey = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
        const prevKey = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
        let next = index;
        if (event.key === "Home")
            next = 0;
        else if (event.key === "End")
            next = topics.length - 1;
        else if (event.key === "ArrowDown" || event.key === nextKey)
            next = (index + 1) % topics.length;
        else if (event.key === "ArrowUp" || event.key === prevKey)
            next = (index - 1 + topics.length) % topics.length;
        else
            return;
        event.preventDefault();
        const id = topics[next].id;
        setTopic(id);
        document.getElementById(`${baseId}-${id}`)?.focus();
    }
    return (_jsxs("div", { className: "experience sharia-page", children: [_jsxs("div", { className: "intro", children: [_jsx("h1", { children: copy.title }), _jsx("p", { children: copy.lead })] }), _jsxs("div", { className: "sharia-desk", children: [_jsx("div", { className: "sharia-topics", role: "tablist", "aria-label": copy.topicsLabel, "aria-orientation": "vertical", children: topics.map((item, index) => {
                            const active = item.id === selected.id;
                            const Icon = item.icon;
                            return (_jsxs("button", { id: `${baseId}-${item.id}`, type: "button", role: "tab", className: "sharia-topic", "aria-selected": active, "aria-controls": `${baseId}-panel`, tabIndex: active ? 0 : -1, onClick: () => setTopic(item.id), onKeyDown: (event) => onTopicKey(event, index), children: [_jsx(Icon, { "aria-hidden": "true", strokeWidth: 1.75 }), copy.topics[item.id]] }, item.id));
                        }) }), _jsxs("div", { id: `${baseId}-panel`, className: "sharia-sheet", role: "tabpanel", "aria-labelledby": `${baseId}-${selected.id}`, tabIndex: 0, children: [_jsx("h2", { children: copy.topics[selected.id] }), answers.map((item) => (_jsxs("article", { className: "sharia-qa", children: [_jsx("h3", { children: item.question }), _jsx("p", { children: item.answer })] }, item.question)))] }, selected.id)] })] }));
}
