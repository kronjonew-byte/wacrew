"use client";

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_LOCALE,
  getMessages,
  isValidLocale,
  LOCALE_LABELS,
  LOCALE_SHORT,
  LOCALES,
  type Locale,
  type Messages,
  translatePhrase,
} from "@/lib/i18n";

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: Messages;
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: getMessages(DEFAULT_LOCALE),
});

const STORAGE_KEY = "wac-lang";

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidLocale(saved)) {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      /* ignore storage errors */
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof document !== "undefined") {
      document.documentElement.lang = next;
      document.cookie = `${STORAGE_KEY}=${next};path=/;max-age=31536000;SameSite=Lax`;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore storage errors */
    }
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t: getMessages(locale) }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}

/** Pemilih bahasa ringkas (ID / EN / PT) untuk menu akun & layar login. */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useI18n();
  return (
    <div className="flex items-center justify-between gap-2 px-3 py-1.5" aria-label={t.menu.language}>
      {!compact && <span className="text-[12.5px] text-fg-dim">{t.menu.language}</span>}
      <div className="inline-flex rounded-[8px] border border-line bg-bg p-0.5">
        {LOCALES.map((loc) => {
          const active = locale === loc;
          return (
            <button
              key={loc}
              type="button"
              onClick={() => setLocale(loc)}
              title={LOCALE_LABELS[loc]}
              className={`rounded-[6px] px-2 py-0.5 text-[11px] font-medium transition-colors ${
                active
                  ? "bg-surface text-fg shadow-xs"
                  : "text-fg-faint hover:text-fg"
              }`}
            >
              {LOCALE_SHORT[loc]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function useTx(): (ptText: string) => string {
  const { locale } = useI18n();
  return useCallback((ptText: string) => translatePhrase(locale, ptText), [locale]);
}

export function Tx({ children }: { children: string }) {
  const tx = useTx();
  return <>{tx(children)}</>;
}
