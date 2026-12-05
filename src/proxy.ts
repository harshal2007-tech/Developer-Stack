import { convexAuthNextjsProxy, nextjsProxyRedirect } from "@/lib/convexAuth";

// Pages that need a signed-in user. Admin *authorization* is enforced inside
// every Convex admin function; this only avoids rendering private pages for
// signed-out visitors.
const PROTECTED = ["/bookmarks", "/history", "/profile", "/settings", "/admin", "/collections"];
const AUTH_PAGES = ["/signin", "/signup"];

export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const path = request.nextUrl.pathname;
  const needsAuth = PROTECTED.some((p) => path === p || path.startsWith(p + "/"));
  const isAuthPage = AUTH_PAGES.includes(path);
  if (!needsAuth && !isAuthPage) return;

  const authed = await isAuthenticated();
  if (needsAuth && !authed) {
    return nextjsProxyRedirect(request, `/signin?next=${encodeURIComponent(path)}`);
  }
  if (isAuthPage && authed) {
    return nextjsProxyRedirect(request, "/profile");
  }
});

export const config = {
  // Everything except the /auth handlers (they own their cookies), Next
  // internals and static files.
  matcher: ["/((?!auth(?:/|$)|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|ico|webp|txt|xml)$).*)"],
};
