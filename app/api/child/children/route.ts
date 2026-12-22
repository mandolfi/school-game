import { pickerChildren } from "@/lib/family";
import { deviceContext, failFrom, ok } from "@/lib/http";

export const dynamic = "force-dynamic";

/** «Chi studia?» picker: nickname and avatar only, for an authorised device. */
export async function GET() {
  const ctx = await deviceContext();
  if ("error" in ctx) return ctx.error;
  try {
    return ok({ children: await pickerChildren(ctx.db, ctx.device) });
  } catch (err) {
    return failFrom(err);
  }
}
