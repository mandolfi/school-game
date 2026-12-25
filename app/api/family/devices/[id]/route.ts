import { revokeDevice, updateDevice } from "@/lib/family";
import { failFrom, ok, parentContext, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  try {
    await revokeDevice(ctx.db, ctx.user.userId, (await params).id);
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}

/** Rinomina o assegna a un bambino: { label?, childId? } (childId null = tutti). */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  if (!body) return failFrom(null);
  try {
    await updateDevice(ctx.db, ctx.user.userId, (await params).id, {
      label: typeof body.label === "string" ? body.label : undefined,
      childId: body.childId === null ? null : typeof body.childId === "string" ? body.childId || null : undefined,
    });
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}
