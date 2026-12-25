import { auth } from "./lib/auth/server";

/**
 * Neon Auth middleware: finalizes OAuth callbacks (redeems the
 * `neon_auth_session_verifier` query parameter). Pages stay public here; the
 * API routes enforce parent / device / child sessions themselves, so they must
 * not be redirected to /login.
 */
export default auth.middleware({
  loginUrl: "/login",
  publicRoutes: ["/", "/login", "/signup", "/genitore", "/bambino", "/abbina", "/api/family", "/api/child", "/api/google", "/api/tts"],
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
