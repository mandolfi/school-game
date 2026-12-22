import { archiveGoal, markGoalDelivered } from "@/lib/goals";
import { fail, failFrom, ok, sensitiveContext, readJson, str } from "@/lib/http";

export const dynamic = "force-dynamic";

/** PATCH {action: "deliver"} marks the reward handed over. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await sensitiveContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  if (!body || str(body.action) !== "deliver") return fail("invalid_input");
  try {
    await markGoalDelivered(ctx.db, ctx.user.userId, (await params).id);
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await sensitiveContext();
  if ("error" in ctx) return ctx.error;
  try {
    await archiveGoal(ctx.db, ctx.user.userId, (await params).id);
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}
