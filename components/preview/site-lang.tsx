"use client";

import { useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import type { SiteLang } from "@/engine/systems/categories";

/* ------------------------------------------------------------------ *
 * Language of the category sample sites. `?lang=fa` turns a page Persian
 * and right-to-left; everything else is English. The same design system
 * styles both: fonts in the presets fall back to Vazirmatn for Persian.
 * ------------------------------------------------------------------ */

const LangCtx = createContext<SiteLang>("en");
export const useSiteLang = () => useContext(LangCtx);

/** Pick the string for the current language: t({ en: "Cart", fa: "سبد خرید" }). */
export function useT() {
  const lang = useSiteLang();
  return <T,>(v: { en: T; fa: T }) => v[lang];
}

/** Persian digits for numbers shown on fa pages. */
export function faDigits(s: string | number) {
  return String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

export function SiteRoot({ children }: { children: ReactNode }) {
  const lang: SiteLang = useSearchParams().get("lang") === "fa" ? "fa" : "en";
  useEffect(() => {
    const d = document.documentElement;
    const prev = { dir: d.dir, lang: d.lang };
    d.dir = lang === "fa" ? "rtl" : "ltr";
    d.lang = lang;
    return () => {
      d.dir = prev.dir;
      d.lang = prev.lang;
    };
  }, [lang]);
  return (
    <LangCtx.Provider value={lang}>
      <div dir={lang === "fa" ? "rtl" : "ltr"} lang={lang} data-site-lang={lang}>
        {children}
      </div>
    </LangCtx.Provider>
  );
}
