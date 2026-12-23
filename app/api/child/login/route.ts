import { cookies } from "next/headers";
import { childLogin } from "@/lib/family";
import {
  CHILD_COOKIE, CHILD_SESSION_SECONDS, cookieBase, deviceContext, fail, failFrom, ok, readJson, sessionSecret, str,
} from "@/lib/http";
import { normalizeLang } from "@/lib/i18n/lang";
import { signChildSession } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ctx = await deviceContext();
  if ("error" in ctx) return ctx.error;
  const secret = sessionSecret();
  if (!secret) return fail("not_configured");
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  try {
    const child = await childLogin(ctx.db, ctx.device, str(body.childId), str(body.pin));
    const exp = Math.floor(Date.now() / 1000) + CHILD_SESSION_SECONDS;
    const token = signChildSession(
      { childId: child.id, familyId: child.family_id, deviceId: ctx.device.id, exp }, secret);
    (await cookies()).set(CHILD_COOKIE, token, { ...cookieBase, maxAge: CHILD_SESSION_SECONDS });
    return ok({ child: { id: child.id, nickname: child.nickname, avatar: child.avatar, grade: child.grade, lang: normalizeLang(child.lang) } });
  } catch (err) {
    return failFrom(err);
  }
}

export async function DELETE() {
  (await cookies()).delete(CHILD_COOKIE);
  return ok({ ok: true });
}
