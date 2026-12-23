import { listDevices } from "@/lib/family";
import { failFrom, ok, parentContext } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Child devices paired with this family. (Pairing itself: POST /api/family/pairings.) */
export async function GET() {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  try {
    return ok({ devices: await listDevices(ctx.db, ctx.user.userId) });
  } catch (err) {
    return failFrom(err);
  }
}
