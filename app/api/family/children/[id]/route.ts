import { setChildGrade } from "@/lib/family";
import { fail, failFrom, ok, parentContext, readJson } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Il genitore cambia la classe del bambino (decide quali esercizi vede). */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  try {
    await setChildGrade(ctx.db, ctx.user.userId, (await params).id, Number(body.grade));
    return ok({ ok: true });
  } catch (err) {
    return failFrom(err);
  }
}
