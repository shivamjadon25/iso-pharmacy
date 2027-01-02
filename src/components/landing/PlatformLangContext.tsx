"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type PlatformLang = "en" | "hi";

interface PlatformLangContextValue {
  lang: PlatformLang;
  setLang: (lang: PlatformLang) => void;
  t: (en: string, hi: string) => string;
}

const STORAGE_KEY = "iso_platform_lang";

const PlatformLangContext = createContext<PlatformLangContextValue>({
  lang: "en",
  setLang: () => {},
  t: (en) => en,
});

export function PlatformLangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<PlatformLang>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "hi" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage access issues
    }
  }, []);

  const setLang = (next: PlatformLang) => {
    setLangState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage access issues
    }
  };

  const t = (en: string, hi: string) => (lang === "hi" ? hi : en);

  return (
    <PlatformLangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </PlatformLangContext.Provider>
  );
}

export function usePlatformLang() {
  return useContext(PlatformLangContext);
}

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { lang, setLang } = usePlatformLang();

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={`inline-flex shrink-0 items-center rounded-full border border-slate-200 bg-slate-50 p-0.5 ${className}`}
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-full px-2 py-1 text-[10px] font-bold transition-all sm:px-2.5 sm:text-[11px] ${
          lang === "en"
            ? "bg-[#073431] text-white shadow-xs"
            : "text-slate-600 hover:text-[#073431]"
        }`}
      >
        ENG
      </button>
      <button
        type="button"
        onClick={() => setLang("hi")}
        className={`rounded-full px-2 py-1 text-[10px] font-bold transition-all sm:px-2.5 sm:text-[11px] ${
          lang === "hi"
            ? "bg-[#073431] text-white shadow-xs"
            : "text-slate-600 hover:text-[#073431]"
        }`}
      >
        हिंदी
      </button>
    </div>
  );
}
