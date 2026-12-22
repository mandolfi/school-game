import { cookies } from "next/headers";
import { authorizeDevice } from "@/lib/family";
import { cookieBase, DEVICE_COOKIE, fail, failFrom, ok, parentContext, readJson, sessionSecret, str } from "@/lib/http";

export const dynamic = "force-dynamic";

/** The parent authorises THIS browser for child logins (sets an httpOnly device cookie). */
export async function POST(request: Request) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  if (!sessionSecret()) return fail("not_configured");
  const body = (await readJson(request)) ?? {};
  try {
    const { deviceId, token } = await authorizeDevice(ctx.db, ctx.user.userId, str(body.label) || null);
    (await cookies()).set(DEVICE_COOKIE, token, { ...cookieBase, maxAge: 60 * 60 * 24 * 365 });
    return ok({ deviceId }, 201);
  } catch (err) {
    return failFrom(err);
  }
}
