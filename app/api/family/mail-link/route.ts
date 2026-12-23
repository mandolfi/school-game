import { deleteMailLink, getMailLink, googleConfigured } from "@/lib/gmail";
import { failFrom, ok, parentContext } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Is this parent's own Gmail connected? (Only the address is returned, never a token.) */
export async function GET() {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  try {
    const link = await getMailLink(ctx.db, ctx.user.userId);
    return ok({ available: googleConfigured(), connected: Boolean(link), email: link?.email ?? null });
  } catch (err) {
    return failFrom(err);
  }
}

/** Disconnect: forget the stored token. (The parent can also revoke it in their Google account.) */
export async function DELETE() {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  try {
    await deleteMailLink(ctx.db, ctx.user.userId);
    return ok({ connected: false });
  } catch (err) {
    return failFrom(err);
  }
}
