import { withAuth, type NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  (req: NextRequestWithAuth) => {
    const { pathname } = req.nextUrl;

    if (pathname.startsWith("/admin/login")) return NextResponse.next();

    if (!req.nextauth.token) {
      const url = new URL("/admin/login", req.url);
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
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
