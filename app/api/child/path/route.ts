import { FamilyError } from "@/lib/family";
import { childClaims, fail, failFrom, ok, readyDb } from "@/lib/http";
import { hasPath } from "@/lib/path";
import { childPath } from "@/lib/path/state";

export const dynamic = "force-dynamic";

/** Il percorso del bambino (solo classi che ne hanno uno). */
export async function GET() {
  const claims = await childClaims();
  if (!claims) return fail("unauthorized");
  try {
    const db = await readyDb();
    if (!db) return fail("not_configured");
    const scope = { childId: claims.childId, familyId: claims.familyId };
    const row = (await db.query<{ grade: number }>(
      "SELECT grade FROM mt_children WHERE id = $1 AND family_id = $2 AND archived_at IS NULL", [scope.childId, scope.familyId]))[0];
    if (!row) throw new FamilyError("not_found");
    return ok(hasPath(row.grade) ? await childPath(db, scope, row.grade) : { subjects: [], openTypes: null });
  } catch (err) {
    return failFrom(err);
  }
}
