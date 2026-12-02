import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionSecret, readSessionToken } from "@/lib/auth";

function isPublic(pathname: string): boolean {
  return (
    pathname === "/login" ||
    pathname === "/manifest.json" ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/icons/") ||
    /\.(?:png|svg|ico|webp)$/.test(pathname)
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isPublic(pathname)) return NextResponse.next();

  const secret = getSessionSecret();
  const token = request.cookies.get("session")?.value;
  const session = secret && token ? await readSessionToken(token, secret) : null;
  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!login$|manifest\\.json$|_next/|icons/|favicon\\.ico$|.*\\.(?:png|svg|ico|webp)$).*)",
  ],
};
