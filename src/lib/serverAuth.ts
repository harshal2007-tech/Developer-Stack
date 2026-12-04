import { setupConvexAuthServer } from "@convex-dev/auth/ssr";
import { api } from "../../convex/_generated/api";

// Framework-agnostic auth handlers mounted under app/auth/. The refresh token
// is kept in an httpOnly cookie; `secure` is on in production.
export const auth = setupConvexAuthServer({
  convexUrl: process.env.NEXT_PUBLIC_CONVEX_URL!,
  refreshSession: api.auth.refreshSession,
  signOut: api.auth.signOut,
  // The sign-in route refuses any function not listed here.
  signIn: [api.auth.signInWithUsernamePassword, api.auth.signUpWithUsernamePassword],
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
});
