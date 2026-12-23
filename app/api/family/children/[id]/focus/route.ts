import { setFocus } from "@/lib/focus";
import { fail, failFrom, ok, parentContext, readJson, str } from "@/lib/http";

export const dynamic = "force-dynamic";

/** «Rinforza»: il genitore consiglia un argomento al bambino. */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  const type = body ? str(body.exerciseType) : "";
  if (!type) return fail("invalid_input");
  try {
    await setFocus(ctx.db, ctx.user.userId, (await params).id, type);
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}

/** Toglie il consiglio. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  try {
    await setFocus(ctx.db, ctx.user.userId, (await params).id, null);
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}
