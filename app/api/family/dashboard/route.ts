import { parentDashboard } from "@/lib/dashboard";
import { failFrom, ok, parentContext } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  try {
    return ok(await parentDashboard(ctx.db, ctx.user.userId));
  } catch (err) {
    return failFrom(err);
  }
}
