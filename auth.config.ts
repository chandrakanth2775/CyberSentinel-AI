import type { NextAuthConfig } from "next-auth";

// Keep middleware configuration Edge-compatible: no Prisma or Node-only imports here.
export const authConfig = {
  trustHost: true,
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      if (request.nextUrl.pathname.startsWith("/login")) return true;
      return Boolean(auth?.user);
    },
  },
} satisfies NextAuthConfig;
