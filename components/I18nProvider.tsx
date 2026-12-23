"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LANG_COOKIE, LANG_COOKIE_MAX_AGE, type Lang } from "@/lib/i18n/lang";
import { makeT, type TFn } from "@/lib/i18n/messages";

interface Ctx {
  lang: Lang;
  t: TFn;
  /** Cambia lingua su questo dispositivo; con `persist` la salva anche sul profilo bambino (se c'è una sessione). */
  setLang: (lang: Lang, opts?: { persist?: boolean }) => void;
}

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ initialLang, children }: { initialLang: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const router = useRouter();

  const setLang = useCallback((next: Lang, opts?: { persist?: boolean }) => {
    if (next === lang) return;
    document.cookie = `${LANG_COOKIE}=${next}; Path=/; Max-Age=${LANG_COOKIE_MAX_AGE}; SameSite=Lax`;
    document.documentElement.lang = next;
    setLangState(next);
    if (opts?.persist) {
      void fetch("/api/child/me", {
        method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang: next }),
      }).catch(() => undefined);
    }
    router.refresh(); // ricalcola le pagine server (home, login)
  }, [lang, router]);

  const value = useMemo<Ctx>(() => ({ lang, t: makeT(lang), setLang }), [lang, setLang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): Ctx {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n fuori da I18nProvider");
  return ctx;
}
