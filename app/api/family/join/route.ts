import { acceptInvite } from "@/lib/family";
import { failFrom, fail, ok, parentContext, readJson, str } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  try {
    return ok({ family: await acceptInvite(ctx.db, ctx.user, str(body.code)) });
  } catch (err) {
    return failFrom(err);
  }
}
