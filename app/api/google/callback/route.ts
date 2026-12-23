import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { cookieBase, parentContext } from "@/lib/http";
import { exchangeCode, googleConfigured, saveMailLink } from "@/lib/gmail";
import { appOrigin } from "@/lib/links";

export const dynamic = "force-dynamic";

/** Google sends the parent back here. Stores the encrypted send-only token; shows nothing sensitive. */
export async function GET(request: Request) {
  const origin = appOrigin(request);
  const done = (status: string) => {
    const res = NextResponse.redirect(`${origin}/genitore?gmail=${status}`);
    res.cookies.set("sg_gstate", "", { ...cookieBase, maxAge: 0 });
    return res;
  };
  const ctx = await parentContext();
  if ("error" in ctx || !googleConfigured()) return done("error");
  const url = new URL(request.url);
  const expected = (await cookies()).get("sg_gstate")?.value;
  const code = url.searchParams.get("code");
  if (url.searchParams.get("error")) return done("denied");
  if (!code || !expected || url.searchParams.get("state") !== expected) return done("error");
  try {
    const { refreshToken, email } = await exchangeCode(origin, code);
    await saveMailLink(ctx.db, ctx.user.userId, email, refreshToken);
    return done("ok");
  } catch (err) {
    console.error("gmail connect failed:", err instanceof Error ? err.message : "unknown");
    return done("error");
  }
}
