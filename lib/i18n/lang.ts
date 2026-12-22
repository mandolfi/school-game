/** Lingue dell'interfaccia. Il tedesco è la lingua predefinita. */
export type Lang = "de" | "it";
export const LANGS: readonly Lang[] = ["de", "it"];
export const DEFAULT_LANG: Lang = "de";
/** Cookie (leggibile dal client) con la lingua scelta su questo dispositivo. */
export const LANG_COOKIE = "sg_lang";
export const LANG_COOKIE_MAX_AGE = 365 * 24 * 3600;

/** Qualsiasi valore sconosciuto (anche «en» vecchio nel DB) torna al tedesco. */
export function normalizeLang(v: unknown): Lang {
  return v === "it" ? "it" : v === "de" ? "de" : DEFAULT_LANG;
}

export function isLang(v: unknown): v is Lang {
  return v === "de" || v === "it";
}
