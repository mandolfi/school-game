import { buildMail, EMAIL_RE, MailError } from "@/lib/email";
import { mailAvailable, sendMailAs } from "@/lib/gmail";
import {
  auditEmailSent, createPairing, emailBudgetLeft, FamilyError, PAIRING_TTL_MINUTES,
} from "@/lib/family";
import { fail, failFrom, ok, readJson, parentContext, str } from "@/lib/http";
import { normalizeLang } from "@/lib/i18n/lang";
import { appOrigin } from "@/lib/links";

export const dynamic = "force-dynamic";

/**
 * A parent (signed in on THEIR phone, PIN confirmed) creates a one-time pairing code for a child's
 * device. Optionally the link is e-mailed to the child: `{ email, consent: true }`.
 * The address is used for this one message and is neither stored nor logged.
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
    const { code, expiresAt } = await createPairing(ctx.db, ctx.user.userId, str(body.label) || null, str(body.childId) || null);
    let emailed = false;
    if (email) {
      const link = `${appOrigin(request)}/abbina#code=${encodeURIComponent(code)}`;
      try {
        await sendMailAs(ctx.db, ctx.user.userId, buildMail("child", normalizeLang(str(body.lang)), email, link,
          { min: PAIRING_TTL_MINUTES, hours: 0 }));
        await auditEmailSent(ctx.db, ctx.user.userId, "child_link");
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
