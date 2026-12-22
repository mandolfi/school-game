import { addChild, listChildren } from "@/lib/family";
import { failFrom, fail, ok, parentContext, sensitiveContext, readJson, str } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  try {
    return ok({ children: await listChildren(ctx.db, ctx.user.userId) });
  } catch (err) {
    return failFrom(err);
  }
}

export async function POST(request: Request) {
  const ctx = await sensitiveContext();
  if ("error" in ctx) return ctx.error;
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  try {
    const child = await addChild(ctx.db, ctx.user.userId, {
      nickname: str(body.nickname),
      avatar: str(body.avatar),
      grade: Number(body.grade),
      lang: str(body.lang) || "de",
      pin: str(body.pin),
    });
    return ok({ child }, 201);
  } catch (err) {
    return failFrom(err);
  }
}
