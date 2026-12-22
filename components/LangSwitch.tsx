"use client";

import { usePathname } from "next/navigation";
import { useI18n } from "@/components/I18nProvider";
import { LANGS } from "@/lib/i18n/lang";

/** Selettore DE | IT. Nell'area di studio salva la scelta anche sul profilo del bambino. */
export default function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  const inChildArea = usePathname().startsWith("/bambino/studia");
  return (
    <div className="langswitch" role="group" aria-label={t("lang.label")}>
      {LANGS.map((l) => (
        <button key={l} type="button" className={l === lang ? "on" : ""} aria-pressed={l === lang}
          lang={l} title={t(`lang.${l}`)} onClick={() => setLang(l, { persist: inChildArea })}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
