import { cookies } from "next/headers";
import { LANG_COOKIE, normalizeLang, type Lang } from "./lang.ts";
import { makeT, type TFn } from "./messages.ts";

/** Lingua del dispositivo dal cookie; tedesco se assente. */
export async function getLang(): Promise<Lang> {
  return normalizeLang((await cookies()).get(LANG_COOKIE)?.value);
}

export async function getT(): Promise<{ lang: Lang; t: TFn }> {
  const lang = await getLang();
  return { lang, t: makeT(lang) };
}
