import { createContext, useContext } from "react";
import type { Lang, Messages } from "./messages";

export type { Lang };

type LanguageValue = {
  lang: Lang;
  dir: "rtl" | "ltr";
  t: Messages;
  setLang: (lang: Lang) => void;
};

export const LanguageContext = createContext<LanguageValue | null>(null);

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return value;
}
