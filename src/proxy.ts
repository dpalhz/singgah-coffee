import { withAuth, type NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export const proxy = withAuth(
  (req: NextRequestWithAuth) => {
    const { pathname } = req.nextUrl;

    if (pathname.startsWith("/admin/login")) return NextResponse.next();

    if (!req.nextauth.token) {
      const url = new URL("/admin/login", req.url);
      return NextResponse.redirect(url);
    }

    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-admin-pathname", pathname);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  },
  {
    callbacks: {
      authorized: ({ token }) => Boolean(token),
    },
    pages: {
      signIn: "/admin/login",
    },
  },
);

export const config = { matcher: ["/admin/:path*"] };
