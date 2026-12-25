import { setChildGrade, setChildPin } from "@/lib/family";
import { fail, failFrom, ok, parentContext, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Il genitore cambia la classe del bambino (decide quali esercizi vede). */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  try {
    const { id } = await params;
    if (typeof body.pin === "string") await setChildPin(ctx.db, ctx.user.userId, id, body.pin);
    else await setChildGrade(ctx.db, ctx.user.userId, id, Number(body.grade));
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}
