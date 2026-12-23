import { buildMail, EMAIL_RE, MailError } from "@/lib/email";
import { mailAvailable, sendMailAs } from "@/lib/gmail";
import { auditEmailSent, createInvite, emailBudgetLeft, FamilyError, INVITE_TTL_HOURS } from "@/lib/family";
import { fail, failFrom, ok, readJson, parentContext, str } from "@/lib/http";
import { normalizeLang } from "@/lib/i18n/lang";
import { appOrigin } from "@/lib/links";

export const dynamic = "force-dynamic";

/**
 * Invite the other parent. With `{ email, consent: true }` the one-time link is e-mailed
 * (`/genitore#invito=CODE`); the address is used once and never stored. The invitee then signs in
 * with their OWN account and joins with the code: they are a parent, with their own PIN.
 */
export async function POST(request: Request) {
  const ctx = await parentContext();
  if ("error" in ctx) return ctx.error;
  const body = (await readJson(request)) ?? {};
  const email = str(body.email).trim();
  try {
    if (email) {
      if (body.consent !== true) throw new FamilyError("consent_required");
      if (!EMAIL_RE.test(email)) throw new FamilyError("invalid_input");
      if (!(await mailAvailable(ctx.db, ctx.user.userId))) return fail("not_configured");
      if ((await emailBudgetLeft(ctx.db, ctx.user.userId)) <= 0) throw new FamilyError("rate_limited");
    }
    const { code, expiresAt } = await createInvite(ctx.db, ctx.user.userId);
    let emailed = false;
    if (email) {
      const link = `${appOrigin(request)}/genitore#invito=${encodeURIComponent(code)}`;
      try {
        await sendMailAs(ctx.db, ctx.user.userId, buildMail("parent", normalizeLang(str(body.lang)), email, link,
          { min: 0, hours: INVITE_TTL_HOURS }));
        await auditEmailSent(ctx.db, ctx.user.userId, "parent_invite");
        emailed = true;
      } catch (err) {
        // Real reason for the signed-in parent (no secrets, no address); logged without the address.
        const reason = err instanceof MailError ? err.reason : "Unexpected error while sending.";
        console.error("email send failed:", reason);
        return ok({ code, expiresAt, emailed: false, emailError: true, emailErrorReason: reason }, 201);
      }
    }
    return ok({ code, expiresAt, emailed }, 201);
  } catch (err) {
    return failFrom(err);
  }
}
