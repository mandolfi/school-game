import { cookies } from "next/headers";
import { redeemPairing } from "@/lib/family";
import { cookieBase, DEVICE_COOKIE, fail, failFrom, ok, readJson, readyDb, sessionSecret, str } from "@/lib/http";
import { hashClient } from "@/lib/security";

export const dynamic = "force-dynamic";

/** Nome leggibile del dispositivo se il genitore non ne ha scritto uno. */
function deviceName(ua: string): string {
  const hw = /iPad/.test(ua) ? "iPad" : /iPhone/.test(ua) ? "iPhone" : /Silk|Kindle/.test(ua) ? "Fire Tablet"
    : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android-Handy" : "Android-Tablet")
    : /Macintosh/.test(ua) ? "Mac / iPad" : /Windows/.test(ua) ? "Windows-PC" : "Gerät";
  const browser = /Edg\//.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox\//.test(ua) ? "Firefox"
    : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  return browser ? `${hw} (${browser})` : hw;
}

/**
 * The child's device redeems a one-time code (typed or from the e-mailed link). No account, no
 * parent session: the response only sets the child-device cookie.
 */
export async function POST(request: Request) {
  const secret = sessionSecret();
  if (!secret) return fail("not_configured");
  const db = await readyDb();
  if (!db) return fail("not_configured");
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  try {
    const { deviceId, token } = await redeemPairing(db, str(body.code), hashClient(ip, secret),
      deviceName(request.headers.get("user-agent") ?? ""));
    (await cookies()).set(DEVICE_COOKIE, token, { ...cookieBase, maxAge: 60 * 60 * 24 * 90 });
    return ok({ deviceId }, 201);
  } catch (err) {
    return failFrom(err);
  }
}
