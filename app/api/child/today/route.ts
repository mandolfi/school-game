import { childClaims, fail, failFrom, ok, readyDb } from "@/lib/http";
import { todayStatus } from "@/lib/study";

export const dynamic = "force-dynamic";

export async function GET() {
  const claims = await childClaims();
  if (!claims) return fail("unauthorized");
  try {
    const db = await readyDb();
    if (!db) return fail("not_configured");
    return ok({ today: await todayStatus(db, { childId: claims.childId, familyId: claims.familyId }) });
  } catch (err) {
    return failFrom(err);
  }
}
