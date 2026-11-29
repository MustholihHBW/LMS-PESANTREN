import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";
import { PROTECTED_PREFIXES, ROLE_HOME } from "@/lib/roles";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const path = req.nextUrl.pathname;
  const match = PROTECTED_PREFIXES.find(
    (item) => path === item.prefix || path.startsWith(`${item.prefix}/`),
  );

  if (!match) return NextResponse.next();

  const user = req.auth?.user;
  if (!user) {
    const loginUrl = new URL("/login", req.nextUrl);
    loginUrl.searchParams.set("from", path);
    return NextResponse.redirect(loginUrl);
  }

  if (user.role !== match.role) {
    return NextResponse.redirect(new URL(ROLE_HOME[user.role], req.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*", "/guru/:path*", "/siswa/:path*"],
};
