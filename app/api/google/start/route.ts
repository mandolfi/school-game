import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { cookieBase, fail, parentContext } from "@/lib/http";
import { authUrl, googleConfigured } from "@/lib/gmail";
import { appOrigin } from "@/lib/links";

export const dynamic = "force-dynamic";
const GSTATE_COOKIE = "sg_gstate";

/** Parent taps "Collega Gmail": send them to Google's consent screen (send-only permission). */
export async function GET(request: Request) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  if (!googleConfigured()) return fail("not_configured");
  const state = randomBytes(24).toString("base64url");
  const res = NextResponse.redirect(authUrl(appOrigin(request), state));
  res.cookies.set(GSTATE_COOKIE, state, { ...cookieBase, maxAge: 600 });
  return res;
}
