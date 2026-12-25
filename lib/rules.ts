// Regola giornaliera e «giorno di studio» della famiglia: servono sia allo studio sia al percorso.
import type { Db } from "./db.ts";
import { dayKey, DEFAULT_RULE, parseRule, type DailyRule } from "./economy.ts";
import { FamilyError } from "./family.ts";

/** The child's own rule, else the family rule, else the default. */
export async function getRule(db: Db, familyId: string, childId?: string): Promise<DailyRule> {
  if (childId) {
    const own = await db.query<{ params: unknown }>(
      "SELECT params FROM mt_child_rules WHERE child_id = $1 AND family_id = $2", [childId, familyId]);
    const rule = own[0] && parseRule(own[0].params);
    if (rule) return rule;
  }
  const rows = await db.query<{ params: unknown }>("SELECT params FROM mt_rules WHERE family_id = $1", [familyId]);
  return (rows[0] && parseRule(rows[0].params)) || DEFAULT_RULE;
}

export async function familyClock(db: Db, familyId: string, now: Date) {
  const f = (await db.query<{ timezone: string; reset_hour: number }>(
    "SELECT timezone, reset_hour FROM mt_families WHERE id = $1", [familyId]))[0];
  if (!f) throw new FamilyError("not_found");
  return dayKey(now, f.timezone, f.reset_hour);
}
