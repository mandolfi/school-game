import { createInvite } from "@/lib/family";
import { failFrom, ok, parentContext } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST() {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  try {
    return ok(await createInvite(ctx.db, ctx.user.userId), 201);
  } catch (err) {
    return failFrom(err);
  }
}
