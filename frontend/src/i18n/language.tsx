import { useEffect, useMemo, useState, type ReactNode } from "react";
import { LanguageContext, type Lang } from "./context";
import { messages } from "./messages";

const STORAGE_KEY = "goldcom-lang";

function readLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* private mode */
    }
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      dir: lang === "ar" ? ("rtl" as const) : ("ltr" as const),
      t: messages[lang],
      setLang,
    }),
    [lang],
  );

  return <LanguageContext value={value}>{children}</LanguageContext>;
}
