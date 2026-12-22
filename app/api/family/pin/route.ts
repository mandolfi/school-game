import { cookies } from "next/headers";
import { hasParentPin, setParentPin, verifyParentPin } from "@/lib/family";
import {
  cookieBase, ELEVATION_COOKIE, ELEVATION_SECONDS, fail, failFrom, ok, parentContext, readJson, sessionSecret, str,
} from "@/lib/http";
import { signElevation, verifyElevation } from "@/lib/security";

export const dynamic = "force-dynamic";

/** Whether this parent has a PIN and whether it was confirmed recently. */
export async function GET() {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  const secret = sessionSecret();
  const token = (await cookies()).get(ELEVATION_COOKIE)?.value;
  const claims = secret && token ? verifyElevation(token, secret) : null;
  try {
    return ok({
      hasPin: await hasParentPin(ctx.db, ctx.user.userId),
      elevated: claims?.userId === ctx.user.userId,
    });
  } catch (err) {
    return failFrom(err);
  }
}

/** Set (or change, with `currentPin`) the parent PIN, 4 to 8 digits. Setting it also confirms it. */
export async function PUT(request: Request) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  try {
    await setParentPin(ctx.db, ctx.user.userId, str(body.pin), str(body.currentPin));
    await grant(ctx.user.userId);
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}

/** Confirm the PIN: unlocks sensitive actions for ELEVATION_SECONDS. */
export async function POST(request: Request) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  try {
    await verifyParentPin(ctx.db, ctx.user.userId, str(body.pin));
    await grant(ctx.user.userId);
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}

async function grant(userId: string) {
  const secret = sessionSecret();
  if (!secret) throw new Error("no_secret");
  const exp = Math.floor(Date.now() / 1000) + ELEVATION_SECONDS;
  (await cookies()).set(ELEVATION_COOKIE, signElevation({ userId, exp }, secret), { ...cookieBase, maxAge: ELEVATION_SECONDS });
}

/** Leave "sensitive mode" right away (e.g. «lock»). */
export async function DELETE() {
  (await cookies()).delete(ELEVATION_COOKIE);
  return ok({ ok: true });
}
