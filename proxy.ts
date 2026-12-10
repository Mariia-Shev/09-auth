import { NextResponse, type NextRequest } from "next/server";
import { parseSetCookie, type SetCookie } from "cookie";
import { checkSession } from "@/lib/api/serverApi";

const privateRoutes = ["/profile", "/notes"];
const publicRoutes = ["/sign-in", "/sign-up"];

const matchesRoute = (pathname: string, routes: string[]) =>
  routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPrivateRoute = matchesRoute(pathname, privateRoutes);
  const isPublicRoute = matchesRoute(pathname, publicRoutes);

  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  if (accessToken) {
    return isPublicRoute
      ? NextResponse.redirect(new URL("/", request.url))
      : NextResponse.next();
  }

  // The access token has expired: try to renew the session with the refresh token.
  if (refreshToken) {
    try {
      const { data, headers } = await checkSession();
      const setCookie = headers["set-cookie"];

      if (data.success && setCookie) {
        const cookieArray = Array.isArray(setCookie) ? setCookie : [setCookie];
        const parsedCookies = cookieArray
          .map((cookieStr) => parseSetCookie(cookieStr))
          .filter((parsed): parsed is SetCookie & { value: string } =>
            Boolean(parsed.value),
          );

        // Pass the new tokens to the server components of this request
        // through a copy of the request headers (request.cookies is not modified).
        const requestCookies = new Map(
          request.cookies.getAll().map(({ name, value }) => [name, value]),
        );
        parsedCookies.forEach(({ name, value }) =>
          requestCookies.set(name, value),
        );
        const requestHeaders = new Headers(request.headers);
        requestHeaders.set(
          "cookie",
          Array.from(
            requestCookies,
            ([name, value]) => `${name}=${value}`,
          ).join("; "),
        );

        const response = isPublicRoute
          ? NextResponse.redirect(new URL("/", request.url))
          : NextResponse.next({ request: { headers: requestHeaders } });

        // ...and save them in the browser.
        parsedCookies.forEach((parsed) =>
          response.cookies.set(parsed.name, parsed.value, parsed),
        );

        return response;
      }
    } catch {
      // The session could not be renewed: the user is not authenticated.
    }
  }

  return isPrivateRoute
    ? NextResponse.redirect(new URL("/sign-in", request.url))
    : NextResponse.next();
}

export const config = {
  matcher: ["/profile/:path*", "/notes/:path*", "/sign-in", "/sign-up"],
};
