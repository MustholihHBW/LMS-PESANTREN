import type { NextAuthConfig } from "next-auth";
import type { Role } from "@prisma/client";
import { PROTECTED_PREFIXES, ROLE_HOME } from "@/lib/roles";

export const authConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role = token.role as Role;
      }
      return session;
    },
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      const match = PROTECTED_PREFIXES.find(
        (item) => path === item.prefix || path.startsWith(`${item.prefix}/`),
      );

      if (!match) return true;
      if (!auth?.user) return false;
      return auth.user.role === match.role;
    },
  },
} satisfies NextAuthConfig;

export { ROLE_HOME };
