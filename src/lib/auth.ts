import type { NextAuthOptions, User } from "next-auth";
import { getServerSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";

/**
 * Throws an error if the current request is not authenticated as an admin.
 * Use at the top of every server action / API route that mutates admin data.
 */
export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(8) });

type AdminSessionUser = User & {
  id?: string;
  role?: string;
};

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const user = await db.adminUser.findUnique({ where: { email: parsed.data.email } });
        if (!user || !user.isActive) return null;
        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as AdminSessionUser).role;
        token.adminUserId = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const adminUserId =
          typeof token.adminUserId === "string"
            ? token.adminUserId
            : typeof token.sub === "string"
              ? token.sub
              : undefined;
        if (adminUserId) (session.user as AdminSessionUser).id = adminUserId;
        (session.user as AdminSessionUser).role =
          typeof token.role === "string" ? token.role : undefined;
      }
      return session;
    },
  },
};
