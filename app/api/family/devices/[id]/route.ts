import { revokeDevice } from "@/lib/family";
import { failFrom, ok, sensitiveContext } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await sensitiveContext();
  if ("error" in ctx) return ctx.error;
  try {
    await revokeDevice(ctx.db, ctx.user.userId, (await params).id);
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}
