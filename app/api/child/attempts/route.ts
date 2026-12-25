import { childClaims, fail, failFrom, ok, readJson, readyDb, str } from "@/lib/http";
import { submitAttempt } from "@/lib/study";

export const dynamic = "force-dynamic";

/** The child submits an answer; the server grades it and writes the XP ledger. */
export async function POST(request: Request) {
  const claims = await childClaims();
  if (!claims) return fail("unauthorized");
  const body = await readJson(request);
  if (!body) return fail("invalid_input");
  try {
    const db = await readyDb();
    if (!db) return fail("not_configured");
    const result = await submitAttempt(db, { childId: claims.childId, familyId: claims.familyId }, {
      exerciseType: str(body.exerciseType),
      level: Number(body.level),
      seed: Number(body.seed),
      answer: Number(body.answer),
      response: typeof body.response === "string" ? body.response : undefined,
      stepId: str(body.stepId) || undefined,
      durationMs: Number(body.durationMs),
    });
    return ok(result);
  } catch (err) {
    return failFrom(err);
  }
}
