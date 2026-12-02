import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { LanguageContext } from "./context";
import { messages } from "./messages";
const STORAGE_KEY = "goldcom-lang";
function readLang() {
    try {
        return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "ar";
    }
    catch {
        return "ar";
    }
}
export function LanguageProvider({ children }) {
    const [lang, setLang] = useState(readLang);
    useEffect(() => {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
        try {
            localStorage.setItem(STORAGE_KEY, lang);
        }
        catch {
            /* private mode */
        }
    }, [lang]);
    const value = useMemo(() => ({
        lang,
        dir: lang === "ar" ? "rtl" : "ltr",
        t: messages[lang],
        setLang,
    }), [lang]);
    return _jsx(LanguageContext, { value: value, children: children });
}
