import { familyIdOf, FamilyError } from "@/lib/family";
import { fail, failFrom, ok, parentContext, readJson } from "@/lib/http";
import { childPath, updatePath } from "@/lib/path/state";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  try {
    const childId = (await params).id;
    const familyId = await familyIdOf(ctx.db, ctx.user.userId);
    if (!familyId) throw new FamilyError("not_a_member");
    const row = (await ctx.db.query<{ grade: number }>(
      "SELECT grade FROM mt_children WHERE id = $1 AND family_id = $2 AND archived_at IS NULL", [childId, familyId]))[0];
    if (!row) throw new FamilyError("not_found");
    return ok(await childPath(ctx.db, { childId, familyId }, row.grade));
  } catch (err) {
    return failFrom(err);
  }
}

/** { subject, classAt } = «in classe siamo qui»; { stepId, skipped } = escludi/riammetti. */
export async function PUT(request: Request, { params }: Ctx) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  try {
    await updatePath(ctx.db, ctx.user.userId, (await params).id, {
      subject: typeof body.subject === "string" ? body.subject : undefined,
      classAt: typeof body.classAt === "string" && body.classAt ? body.classAt : null,
      stepId: typeof body.stepId === "string" ? body.stepId : undefined,
      skipped: body.skipped === true,
    });
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}
