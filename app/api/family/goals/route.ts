import { createGoal } from "@/lib/goals";
import { fail, failFrom, ok, sensitiveContext, readJson, str } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ctx = await sensitiveContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  try {
    const goal = await createGoal(ctx.db, ctx.user.userId, {
      childId: str(body.childId) || null,
      label: str(body.label),
      targetXp: Number(body.targetXp),
      period: str(body.period) || "total",
      reward: str(body.reward),
    });
    return ok({ goal }, 201);
  } catch (err) {
    return failFrom(err);
  }
}
