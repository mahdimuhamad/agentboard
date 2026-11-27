import type { DefaultSession } from "next-auth";

// Augmentasi tipe NextAuth — informasi peran & perusahaan dibawa di token JWT.
declare module "next-auth" {
  interface Session {
    user?: {
      role?: string;
      company?: string;
    } & DefaultSession["user"];
  }
}
