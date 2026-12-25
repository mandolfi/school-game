import { setChildLang } from "@/lib/family";
import { childClaims, fail, failFrom, ok, readJson, readyDb, str } from "@/lib/http";
import { isLang, normalizeLang } from "@/lib/i18n/lang";

export const dynamic = "force-dynamic";

/** The signed-in child's own profile. Scoped strictly by the signed session claims. */
export async function GET() {
  const claims = await childClaims();
  if (!claims) return fail("unauthorized");
  try {
    const db = await readyDb();
    if (!db) return fail("not_configured");
    const rows = await db.query(
      `SELECT c.id, c.nickname, c.avatar, c.grade, c.lang FROM mt_children c
       JOIN mt_devices d ON d.id = $3 AND d.family_id = c.family_id AND d.revoked_at IS NULL
         AND (d.child_id IS NULL OR d.child_id = c.id)
       WHERE c.id = $1 AND c.family_id = $2 AND c.archived_at IS NULL`,
      [claims.childId, claims.familyId, claims.deviceId]);
    return rows[0] ? ok({ child: { ...rows[0], lang: normalizeLang(rows[0].lang) } }) : fail("unauthorized");
  } catch (err) {
    return failFrom(err);
  }
}

/** Il bambino cambia la lingua del proprio profilo (solo `lang`, scope dai claim firmati). */
export async function PATCH(request: Request) {
  const claims = await childClaims();
  if (!claims) return fail("unauthorized");
  const body = await readJson(request);
  const lang = str(body?.lang);
  if (!isLang(lang)) return fail("invalid_input");
  try {
    const db = await readyDb();
    if (!db) return fail("not_configured");
    await setChildLang(db, claims.childId, claims.familyId, lang);
    return ok({ lang });
  } catch (err) {
    return failFrom(err);
  }
}
