import { convexAuthNextjsProxy } from "@/lib/convexAuth";

// The public site has no account pages. The proxy still refreshes the session
// cookie so the hidden /admin editor can authenticate; authorization itself is
// enforced inside every Convex admin function.
export default convexAuthNextjsProxy(async () => {});

export const config = {
  // Everything except the /auth handlers (they own their cookies), Next
  // internals and static files.
  matcher: ["/((?!auth(?:/|$)|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|ico|webp|txt|xml)$).*)"],
};
