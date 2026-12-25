import { familyIdOf, FamilyError } from "@/lib/family";
// ?childId=… = regola di quel bambino; senza = regola di famiglia.
import { failFrom, fail, ok, parentContext, readJson, str } from "@/lib/http";
import { getRule, setRule } from "@/lib/study";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  try {
    const familyId = await familyIdOf(ctx.db, ctx.user.userId);
    if (!familyId) throw new FamilyError("not_a_member");
    return ok({ rule: await getRule(ctx.db, familyId, new URL(request.url).searchParams.get("childId") || undefined) });
  } catch (err) {
    return failFrom(err);
  }
}

export async function PUT(request: Request) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  try {
    const familyId = await familyIdOf(ctx.db, ctx.user.userId);
    if (!familyId) throw new FamilyError("not_a_member");
    return ok({ rule: await setRule(ctx.db, familyId, ctx.user.userId, body, str(body.childId) || undefined) });
  } catch (err) {
    return failFrom(err);
  }
}
